"""R003 bounded General search; shared current ledger only, no applicant data.

The cursor is a versioned query-bound continuation, not a permission token or
a snapshot. New/changed postings may move; clients deduplicate canonical keys.
"""
from __future__ import annotations

import base64
import binascii
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from hashlib import sha256
import json
from typing import Any, Protocol

from .career_scope import (
    _IT_TITLE, _PLANNING_TITLE, _REJECT_TRANSPORT_TITLE, _TRANSPORT_COMPOUND,
    _SENIOR, _INTERNSHIP, _TRAINEESHIP, _GRADUATE,
)
from .domain import JobCandidate
from .search_preferences import general_job_card

Anchor = tuple[datetime, datetime, str]


@dataclass(frozen=True)
class GeneralJobQuery:
    query: str = ""
    location: str = ""
    sector: str = "all"
    career: str = "all"
    experience: str = "all"
    kind: str = "all"
    limit: int = 25

    def __post_init__(self) -> None:
        for field in ("query", "location"):
            value = getattr(self, field)
            if not isinstance(value, str) or len(value) > 120 or any(ord(char) < 32 or ord(char) == 127 for char in value):
                raise ValueError("Invalid General search text")
            object.__setattr__(self, field, value.strip())
        for field, allowed in (
            ("sector", {"all", "public", "private", "unknown"}),
            ("career", {"all", "it_planning"}),
            ("experience", {"all", "junior_unspecified"}),
            ("kind", {"all", "early_career", "jobs"}),
        ):
            if getattr(self, field) not in allowed:
                raise ValueError("Invalid General search filter")
        if type(self.limit) is not int or not 1 <= self.limit <= 50:
            raise ValueError("General page size must be 1–50")

    def fingerprint(self) -> str:
        value = json.dumps(asdict(self), ensure_ascii=False, sort_keys=True, separators=(",", ":"))
        return sha256(value.encode()).hexdigest()


def _date(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    return parsed.replace(tzinfo=timezone.utc) if parsed.tzinfo is None else parsed.astimezone(timezone.utc)


def candidate_anchor(candidate: JobCandidate) -> Anchor:
    return (_date(candidate.posted_at or candidate.first_seen_at),
            _date(candidate.first_seen_at), candidate.canonical_key)


def _encode_cursor(query: GeneralJobQuery, anchor: Anchor) -> str:
    payload = [1, query.fingerprint(), anchor[0].astimezone(timezone.utc).isoformat(), anchor[1].astimezone(timezone.utc).isoformat(), anchor[2]]
    return base64.urlsafe_b64encode(json.dumps(payload, separators=(",", ":")).encode()).decode().rstrip("=")


def _decode_cursor(query: GeneralJobQuery, cursor: str) -> Anchor | None:
    if cursor == "":
        return None
    try:
        if len(cursor) > 2048 or any(char not in "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" for char in cursor):
            raise ValueError
        data = json.loads(base64.b64decode(cursor + "=" * (-len(cursor) % 4), altchars=b"-_", validate=True))
        if (not isinstance(data, list) or len(data) != 5 or type(data[0]) is not int
                or data[0] != 1 or data[1] != query.fingerprint()
                or not all(isinstance(value, str) for value in data[2:])):
            raise ValueError
        if not 1 <= len(data[4]) <= 160 or any(ord(char) < 32 for char in data[4]):
            raise ValueError
        first, second = (_date(data[2]), _date(data[3]))
        if first.isoformat() != data[2] or second.isoformat() != data[3]:
            raise ValueError
        return first, second, data[4]
    except (ValueError, TypeError, OverflowError, UnicodeError, binascii.Error):
        raise ValueError("Invalid or changed General search cursor") from None


def memory_matches(candidate: JobCandidate, query: GeneralJobQuery) -> bool:
    if not candidate.source_current:
        return False
    job = general_job_card(candidate)["job"]
    if query.sector != "all" and job["employer_sector"] != query.sector:
        return False
    if query.career != "all" and job["career_area"] not in {"it_data", "planning"}:
        return False
    if query.experience != "all" and job["title_experience"] == "senior":
        return False
    if query.kind == "early_career" and job["opportunity_kind"] == "job":
        return False
    if query.kind == "jobs" and job["opportunity_kind"] != "job":
        return False
    return (not query.location or query.location.lower() in job["location"].lower()) and (
        not query.query or any(query.query.lower() in job[field].lower()
                               for field in ("role_title", "company", "location")))


def general_query_sql(query: GeneralJobQuery, anchor: Anchor | None) -> tuple[str, list[Any]]:
    """SQL uses static predicates and bound inputs; same title regex sources as Python.

    PostgreSQL 17 ARE supports the lookaround and word escapes used here.
    Case/word classes follow DB collation; bilingual parity is tested.
    Only the requested page + one lookahead crosses the DB boundary.
    """
    clauses = ["source_current"]
    params: list[Any] = []
    location = "COALESCE(candidate #>> '{job,location}', '')"
    if query.query:
        clauses.append(f"(strpos(lower(role_title),lower(%s)) > 0 OR strpos(lower(company),lower(%s)) > 0 OR strpos(lower({location}),lower(%s)) > 0)")
        params.extend([query.query] * 3)
    if query.location:
        clauses.append(f"strpos(lower({location}),lower(%s)) > 0")
        params.append(query.location)
    if query.sector != "all":
        clauses.append("COALESCE(NULLIF(candidate #>> '{job,raw,employer_sector}', ''), 'unknown') = %s")
        params.append(query.sector)
    if query.career != "all":
        clauses.append("NOT (role_title ~* %s OR role_title ~* %s) AND (role_title ~* %s OR role_title ~* %s)")
        params.extend([_REJECT_TRANSPORT_TITLE, _TRANSPORT_COMPOUND, _IT_TITLE, _PLANNING_TITLE])
    if query.experience != "all":
        clauses.append("NOT (role_title ~* %s)")
        params.append(_SENIOR)
    if query.kind != "all":
        early = "(lower(btrim(COALESCE(candidate #>> '{job,raw,source_details,employment_type}', ''))) IN ('intern','internship') OR role_title ~* %s OR role_title ~* %s OR role_title ~* %s)"
        clauses.append(early if query.kind == "early_career" else "NOT " + early)
        params.extend([_INTERNSHIP, _TRAINEESHIP, _GRADUATE])
    order = 'COALESCE(posted_at, first_seen_at), first_seen_at, canonical_key COLLATE "C"'
    if anchor is not None:
        clauses.append(f'({order}) < (%s::timestamptz, %s::timestamptz, %s COLLATE "C")')
        params.extend(anchor)
    params.append(query.limit + 1)
    sql = (
        "SELECT candidate, COALESCE(posted_at, first_seen_at), first_seen_at, canonical_key "
        "FROM smartploy_jobs WHERE " + " AND ".join(f"({clause})" for clause in clauses)
        + ' ORDER BY COALESCE(posted_at, first_seen_at) DESC, first_seen_at DESC, canonical_key COLLATE "C" DESC LIMIT %s'
    )
    return sql, params


class GeneralPageRepository(Protocol):
    def general_job_rows(self, query: GeneralJobQuery, anchor: Anchor | None) -> list[tuple[JobCandidate, Anchor]]: ...


def general_job_page(repository: GeneralPageRepository, query: GeneralJobQuery, cursor: str = "") -> dict[str, Any]:
    rows = repository.general_job_rows(query, _decode_cursor(query, cursor))
    visible = rows[:query.limit]
    more = len(rows) > query.limit
    return {
        "mode": "general", "items": [general_job_card(candidate) for candidate, _ in visible],
        "next_cursor": _encode_cursor(query, visible[-1][1]) if more else None,
        "has_more": more, "external_actions_authorized": False,
    }
