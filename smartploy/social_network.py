"""R015 owner-private professional identity; no publication or CV import.

Profile-only extraction of first-party SP127 PR #295. All writes serialize
with account quarantine and require the current opaque record revision.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import re
from threading import Lock
from uuid import uuid4

from psycopg import connect, errors


HANDLE = re.compile(r"[a-z][a-z0-9_]{2,23}\Z")
RESERVED = frozenset({"admin", "administrator", "support", "smartploy",
                      "system", "moderator", "security", "helpdesk"})


class SocialError(ValueError):
    """A user-controlled social action was invalid or not permitted."""


class SocialConflict(SocialError):
    """Handle already used or incompatible profile state."""


class SocialUnavailable(SocialError):
    """The verified owner no longer has active account access."""


def clean_handle(value: str) -> str:
    if not isinstance(value, str):
        raise SocialError("A valid handle is required")
    handle = value.strip().casefold()
    if not HANDLE.fullmatch(handle) or handle in RESERVED:
        raise SocialError("Handle must be 3–24 characters: letters, digits, underscore")
    return handle


def clean_name(value: str) -> str:
    if not isinstance(value, str):
        raise SocialError("Display name must be text")
    if any(ord(c) < 32 or ord(c) == 127 for c in value):
        raise SocialError("Display name must be printable text")
    name = " ".join(value.split())
    if not 2 <= len(name) <= 60 or any(ord(c) < 32 or ord(c) == 127 for c in name):
        raise SocialError("Display name must be 2–60 printable characters")
    return name


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _plain(value: str, limit: int, multiline: bool = False) -> str:
    if not isinstance(value, str) or len(value) > limit or any(
        (ord(c) < 32 and not (multiline and c in "\n\t")) or ord(c) == 127 for c in value
    ):
        raise SocialError(f"Enter plain text of at most {limit} characters")
    return value.strip() if multiline else " ".join(value.split())


@dataclass(frozen=True)
class SocialPerson:
    handle: str
    display_name: str
    headline: str
    bio: str
    revision: str
    created_at: datetime
    updated_at: datetime

    def private(self) -> dict[str, object]:
        return {
            "handle": self.handle, "display_name": self.display_name,
            "headline": self.headline, "bio": self.bio, "visibility": "private",
            "revision": self.revision, "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }


def _result(person: SocialPerson | None) -> dict[str, object]:
    return {"profile": person.private() if person else None, "private": True}


def _verify_revision(person: SocialPerson | None, expected: str) -> None:
    if not isinstance(expected, str) or not re.fullmatch(r"(?:[a-f0-9]{32})?", expected):
        raise SocialError("Invalid profile revision")
    if expected != (person.revision if person else ""):
        raise SocialConflict("Your profile changed. Reload before saving or deleting.")


def _require_owner(owner: str) -> None:
    if not isinstance(owner, str) or not owner:
        raise SocialUnavailable("Verified account required")


class MemorySocialRepository:
    """Isolated test/development backend; production uses PostgreSQL."""

    def __init__(self) -> None:
        self._lock = Lock()
        self._profiles: dict[str, SocialPerson] = {}
        self._handles: dict[str, str] = {}

    def me(self, owner: str) -> dict[str, object]:
        _require_owner(owner)
        with self._lock:
            return _result(self._profiles.get(owner))

    def save_profile(self, owner: str, handle: str, display_name: str,
                     headline: str, bio: str, expected_revision: str) -> dict[str, object]:
        _require_owner(owner)
        handle, name = clean_handle(handle), clean_name(display_name)
        headline, bio = _plain(headline, 120), _plain(bio, 1000, True)
        with self._lock:
            previous = self._profiles.get(owner)
            _verify_revision(previous, expected_revision)
            claimed = self._handles.get(handle)
            if claimed is not None and claimed != owner:
                raise SocialConflict("This handle is unavailable")
            if previous is not None and previous.handle != handle:
                self._handles.pop(previous.handle, None)
            now = _now()
            person = SocialPerson(handle, name, headline, bio, uuid4().hex,
                                  previous.created_at if previous else now, now)
            self._profiles[owner] = person
            self._handles[handle] = owner
            return _result(person)

    def delete_profile(self, owner: str, expected_revision: str) -> dict[str, object]:
        _require_owner(owner)
        with self._lock:
            previous = self._profiles.get(owner)
            _verify_revision(previous, expected_revision)
            if previous is None:
                raise SocialConflict("No saved profile to delete")
            self._profiles.pop(owner)
            self._handles.pop(previous.handle, None)
            return _result(None)


class PostgresSocialRepository:
    """Durable private profile, with owner-bound parameterized SQL."""

    def __init__(self, dsn: str) -> None:
        self.dsn = dsn

    @staticmethod
    def _active_owner(cur, owner: str, *, write: bool) -> None:
        _require_owner(owner)
        cur.execute("SELECT set_config('lock_timeout', '5000ms', true)")
        # The same user row is locked by account quarantine. No late write
        # can recreate or modify an identity after that owner is disabled.
        statement = (
            "SELECT status FROM smartploy_users WHERE user_id=%s FOR UPDATE" if write
            else "SELECT status FROM smartploy_users WHERE user_id=%s FOR SHARE"
        )
        cur.execute(statement, (owner,))
        row = cur.fetchone()
        if row is None or row[0] != "active":
            raise SocialUnavailable("Verified active account required")

    @staticmethod
    def _profile(cur, owner: str) -> SocialPerson | None:
        cur.execute(
            "SELECT handle,display_name,headline,bio,revision,created_at,updated_at "
            "FROM smartploy_social_profiles WHERE user_id=%s",
            (owner,),
        )
        row = cur.fetchone()
        return SocialPerson(*row) if row else None

    def me(self, owner: str) -> dict[str, object]:
        with connect(self.dsn) as conn, conn.cursor() as cur:
            self._active_owner(cur, owner, write=False)
            return _result(self._profile(cur, owner))

    def save_profile(self, owner: str, handle: str, display_name: str,
                     headline: str, bio: str, expected_revision: str) -> dict[str, object]:
        handle, name = clean_handle(handle), clean_name(display_name)
        headline, bio = _plain(headline, 120), _plain(bio, 1000, True)
        try:
            with connect(self.dsn) as conn, conn.cursor() as cur:
                self._active_owner(cur, owner, write=True)
                _verify_revision(self._profile(cur, owner), expected_revision)
                cur.execute(
                    """INSERT INTO smartploy_social_profiles
                         (user_id,handle,display_name,headline,bio,revision)
                       VALUES (%s,%s,%s,%s,%s,%s)
                       ON CONFLICT (user_id) DO UPDATE SET
                         handle=excluded.handle,display_name=excluded.display_name,
                         headline=excluded.headline,bio=excluded.bio,
                         revision=excluded.revision,updated_at=now()
                       RETURNING handle,display_name,headline,bio,revision,created_at,updated_at""",
                    (owner, handle, name, headline, bio, uuid4().hex),
                )
                return _result(SocialPerson(*cur.fetchone()))
        except errors.UniqueViolation as exc:
            raise SocialConflict("This handle is unavailable") from exc

    def delete_profile(self, owner: str, expected_revision: str) -> dict[str, object]:
        with connect(self.dsn) as conn, conn.cursor() as cur:
            self._active_owner(cur, owner, write=True)
            previous = self._profile(cur, owner)
            _verify_revision(previous, expected_revision)
            if previous is None:
                raise SocialConflict("No saved profile to delete")
            cur.execute("DELETE FROM smartploy_social_profiles WHERE user_id=%s", (owner,))
            return _result(None)
