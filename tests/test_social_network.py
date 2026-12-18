"""R015 owner-private identity contract; only synthetic accounts and isolated DB."""
from datetime import datetime, timedelta, timezone
import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from psycopg import connect, errors

from smartploy.access import AccessPrincipal
from smartploy.api import create_app
from smartploy.identity import AuthenticatedPrincipal, PostgresIdentityRepository
from smartploy.service import SmartployService
from smartploy.storage import PostgresJobRepository
from smartploy.account_erasure import PostgresAccountErasureRepository, inspect_quarantined_account
from smartploy.social_network import PostgresSocialRepository, SocialConflict, SocialUnavailable

PATH = "/api/v1/social/profile"
DSN = os.getenv("SMARTPLOY_TEST_DATABASE_URL", "")


class SyntheticVerifier:
    def verify(self, token: str) -> AccessPrincipal:
        assert token in {"a", "b"}
        now = datetime.now(timezone.utc)
        return AccessPrincipal(
            issuer="https://example.cloudflareaccess.com", subject="r015-" + token,
            email="same@example.invalid", audience="smartploy-fixture", issued_at=now,
            expires_at=now + timedelta(minutes=5), key_id="synthetic",
        )


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setenv("SMARTPLOY_ENVIRONMENT", "production")
    monkeypatch.setenv("SMARTPLOY_AUTH_MODE", "cloudflare")
    monkeypatch.setenv("SMARTPLOY_ACCESS_ENABLED", "true")
    monkeypatch.setenv("SMARTPLOY_ACCESS_ISSUER", "https://example.cloudflareaccess.com")
    monkeypatch.setenv("SMARTPLOY_ACCESS_AUDIENCE", "smartploy-fixture")
    monkeypatch.setenv("SMARTPLOY_ACCESS_ALLOWED_EMAIL", "same@example.invalid")
    monkeypatch.delenv("SMARTPLOY_DATABASE_URL", raising=False)
    return TestClient(create_app(SmartployService(), access_verifier=SyntheticVerifier()))


def auth(api, account):
    headers = {"Cf-Access-Jwt-Assertion": account}
    session = api.get("/api/v1/session", headers=headers).json()
    return {**headers, "X-Smartploy-Expected-User-Id": session["user_id"]}


def payload(handle="data_eng", revision=""):
    return {"handle": handle, "display_name": "Synthetic Engineer", "headline": "Data engineering",
            "bio": "First line\nSecond line", "expected_revision": revision}


def test_private_profile_round_trip_revision_and_same_email_isolation(api):
    assert api.get(PATH).status_code == 401
    a, b = auth(api, "a"), auth(api, "b")
    assert a["X-Smartploy-Expected-User-Id"] != b["X-Smartploy-Expected-User-Id"]
    assert api.get(PATH, headers=a).json() == {"profile": None, "private": True}
    assert api.put(PATH, headers={"Cf-Access-Jwt-Assertion": "a"}, json=payload()).status_code == 409
    created = api.put(PATH, headers=a, json=payload("DATA_ENG"))
    assert created.status_code == 200, created.text
    assert created.headers["cache-control"] == "private, no-store"
    first = created.json()["profile"]
    assert first["handle"] == "data_eng" and first["visibility"] == "private"
    assert set(first) == {"handle", "display_name", "headline", "bio", "visibility",
                          "revision", "created_at", "updated_at"}
    assert api.get(PATH, headers=a).json()["profile"] == first
    assert api.get(PATH, headers=b).json() == {"profile": None, "private": True}
    assert api.put(PATH, headers=b, json=payload("DATA_ENG")).status_code == 409
    assert api.put(PATH, headers=a, json=payload()).status_code == 409
    stale_account = {**b, "X-Smartploy-Expected-User-Id": a["X-Smartploy-Expected-User-Id"]}
    assert api.put(PATH, headers=stale_account, json=payload("wrong")).status_code == 409
    edited = api.put(PATH, headers=a, json={**payload(revision=first["revision"]), "headline": "BI"})
    assert edited.status_code == 200, edited.text
    second = edited.json()["profile"]
    assert second["headline"] == "BI" and second["revision"] != first["revision"]
    assert second["created_at"] == first["created_at"]
    assert api.request("DELETE", PATH, headers=b, json={"expected_revision": second["revision"]}).status_code == 409
    assert api.request("DELETE", PATH, headers=a, json={"expected_revision": first["revision"]}).status_code == 409
    assert api.request("DELETE", PATH, headers=a, json={"expected_revision": second["revision"]}).json() == {
        "profile": None, "private": True,
    }
    assert api.get(PATH, headers=a).json()["profile"] is None
    recreated = api.put(PATH, headers=a, json=payload()).json()["profile"]
    assert recreated["revision"] not in {first["revision"], second["revision"]}
    assert api.put(PATH, headers=a, json=payload(revision=first["revision"])).status_code == 409
    assert api.get(PATH + "/data_eng", headers=b).status_code == 404


def test_profile_input_is_bounded_and_cannot_publish_or_set_owner(api):
    a = auth(api, "a")
    for value in ("admin", "_bad", "ab", "bad-handle", "a" * 25):
        assert api.put(PATH, headers=a, json=payload(value)).status_code == 422
    for extra in ({"user_id": "usr-b"}, {"discoverable": True}, {"visibility": "public"},
                  {"headline": "x" * 121}, {"bio": "x" * 1001},
                  {"bio": "nul\x00"}, {"display_name": "\x00bad"},
                  {"expected_revision": "invalid"}):
        assert api.put(PATH, headers=a, json={**payload(), **extra}).status_code == 422
    assert api.get(PATH, headers=a).json()["profile"] is None


@pytest.mark.skipif(not DSN, reason="isolated PostgreSQL fixture unavailable")
def test_postgres_profile_revision_uniqueness_quarantine_and_inventory():
    PostgresJobRepository(DSN).migrate()
    nonce = uuid4().hex
    ids = PostgresIdentityRepository(DSN)
    a, b = [ids.resolve_or_create(AuthenticatedPrincipal(
        issuer="https://r015.example.invalid", subject=nonce + token,
        email="same@example.invalid", auth_source="oidc",
    )) for token in ("a", "b")]
    repository = PostgresSocialRepository(DSN)
    handle = "data_" + nonce[:16]
    try:
        first = repository.save_profile(a.user_id, handle, "Synthetic Engineer", "Data", "Bio", "")["profile"]
        assert repository.me(a.user_id)["profile"] == first
        # Exercise the actual database constraints, not just Python validation.
        # Each expected failure rolls back only its own transaction.
        with connect(DSN) as conn:
            for bad_revision in ("", "a" * 31, "a" * 33, "A" * 32, "g" * 32, "a" * 32 + "\n"):
                with pytest.raises(errors.CheckViolation), conn.transaction():
                    conn.execute(
                        "UPDATE smartploy_social_profiles SET revision=%s WHERE user_id=%s",
                        (bad_revision, a.user_id),
                    )
            with pytest.raises(errors.CheckViolation), conn.transaction():
                conn.execute(
                    "UPDATE smartploy_social_profiles SET discoverable=true WHERE user_id=%s",
                    (a.user_id,),
                )
            with pytest.raises(errors.CheckViolation), conn.transaction():
                conn.execute(
                    "UPDATE smartploy_social_profiles SET handle=%s WHERE user_id=%s",
                    ("Invalid", a.user_id),
                )
        assert repository.me(a.user_id)["profile"] == first
        assert repository.me(b.user_id)["profile"] is None
        with pytest.raises(SocialConflict):
            repository.save_profile(b.user_id, handle.upper(), "Synthetic B", "", "", "")
        with pytest.raises(SocialConflict):
            repository.save_profile(a.user_id, handle, "Synthetic Engineer", "Data", "", "")
        updated = repository.save_profile(a.user_id, handle, "Synthetic Engineer", "BI", "", first["revision"])["profile"]
        assert updated["revision"] != first["revision"]
        with pytest.raises(SocialConflict):
            repository.delete_profile(a.user_id, first["revision"])
        assert repository.delete_profile(a.user_id, updated["revision"])["profile"] is None
        created = repository.save_profile(a.user_id, handle, "Synthetic Engineer", "", "", "")["profile"]
        assert created["revision"] != first["revision"]
        own_b = repository.save_profile(b.user_id, "other_" + nonce[:16], "Synthetic B", "", "", "")["profile"]
        PostgresAccountErasureRepository(DSN).quarantine(a.user_id, a.profile_id)
        with pytest.raises(SocialUnavailable):
            repository.me(a.user_id)
        with pytest.raises(SocialUnavailable):
            repository.save_profile(a.user_id, handle, "Synthetic Engineer", "", "", created["revision"])
        inventory = inspect_quarantined_account(DSN, a.user_id, a.profile_id)
        assert inventory.counts["social_profiles"] == 1
        assert inventory.unknown_owner_tables == ()
        assert repository.me(b.user_id)["profile"] == own_b
    finally:
        with connect(DSN) as conn:
            conn.execute("DELETE FROM smartploy_account_erasure_requests WHERE user_id IN (%s,%s)",
                         (a.user_id, b.user_id))
            conn.execute("DELETE FROM smartploy_users WHERE user_id IN (%s,%s)", (a.user_id, b.user_id))
