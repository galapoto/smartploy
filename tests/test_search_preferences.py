"""First-use job discovery is private, editable, and general-mode unprofiled."""
from __future__ import annotations

from dataclasses import replace
import os

from fastapi.testclient import TestClient
import pytest

from smartploy.api import create_app
from smartploy.domain import SourceObservation, SourcePolicy, normalize_observation
from smartploy.search_preferences import (
    SearchPreferenceError, SearchPreferenceConflict,
    SearchPreferences, revise_preferences, search_jobs,
)
from smartploy.search_preference_storage import (
    MemorySearchPreferenceRepository, PostgresSearchPreferenceRepository,
)
from smartploy.service import SmartployService
from smartploy.storage import PostgresJobRepository


SOURCE = SourcePolicy("manual-import", "Manual", "manual", ("manual",))


def job(title, location="Helsinki", language="", work_mode="review", company="Example Oy"):
    result = normalize_observation(
        SourceObservation(
            source_id="manual-import", source_mode="manual",
            source_url="https://careers.example.fi/jobs/" + title.casefold().replace(" ", "-"),
            raw_text=title + " vacancy",
            observed_at="2026-10-11T10:00:00+00:00",
            payload={
                "company": company, "role_title": title,
                "description": "Work with data and Python",
                "location": location, "language": language, "work_mode": work_mode,
                "application_url": "https://careers.example.fi/jobs/" + title.casefold().replace(" ", "-"),
            },
        ),
        SOURCE,
    )
    assert result.candidate
    return result.candidate


def search_settings(**overrides):
    values = {
        "mode": "personalized",
        "roles": ["Data analyst", "Software tester"],
        "locations": ["Helsinki"],
        "languages": ["english"],
        "work_modes": ["remote", "hybrid"],
        "keywords": [],
        "skills": ["Python"],
        "seniority": "entry",
    }
    values.update(overrides)
    return values


def test_default_first_use_requires_choice_and_no_profile():
    blank = SearchPreferences(profile_id="new-user")
    assert blank.completed is False
    assert blank.mode == "personalized"
    assert blank.revision == 0
    results = search_jobs([job("Data Analyst")], blank)
    assert results["mode"] == "setup_required"
    assert results["available_count"] == 1
    assert results["recommendations"] == []
    assert results["all_jobs"] == []


def test_personalized_ranks_matching_titles_with_explanations_not_fake_qualification():
    selected = revise_preferences("one", search_settings(), revision=0)
    matches = search_jobs([
        job("Junior Data Analyst", location="Helsinki", language="English", work_mode="remote"),
        job("Senior Nurse", location="Turku", language="Finnish", work_mode="onsite"),
        job("Software Tester", location="Espoo", language="", work_mode="review"),
    ], selected)
    assert matches["mode"] == "personalized"
    assert matches["score_kind"] == "preference_alignment_not_verified_qualification"
    assert len(matches["recommendations"]) == 2
    best = matches["recommendations"][0]
    assert best["job"]["role_title"] == "Junior Data Analyst"
    assert best["preference_score"] > 50
    assert any("title" in text.casefold() for text in best["reasons"])
    assert all(row["job"]["role_title"] != "Senior Nurse" for row in matches["recommendations"])
    tester = next(row for row in matches["recommendations"] if "Tester" in row["job"]["role_title"])
    assert "Job language not specified" in tester["unknown_fields"]
    assert "Work arrangement not stated" in tester["unknown_fields"]
    assert len(matches["broader"]) == 1
    assert "experience" not in str(best["reasons"]).casefold() or best["preference_score"] <= 100


def test_declared_skills_help_rank_jobs_but_are_not_automatically_approved_cv_facts():
    pref = revise_preferences("candidate", search_settings(
        roles=["Data analyst"], skills=["Python", "Power BI"],
    ), revision=0)
    result = search_jobs([
        job("Junior Data Analyst"),
        job("General Store Manager", company="Unrelated Employer"),
    ], pref)
    first = result["recommendations"][0]
    assert first["preference_score"] > 0
    assert any("Your stated skills mentioned" in reason for reason in first["reasons"])
    assert "approved" not in first["reasons"][0].casefold()
    assert result["score_kind"] == "preference_alignment_not_verified_qualification"


def test_unknown_job_metadata_does_not_gain_full_match_credit():
    pref = revise_preferences("p", search_settings(roles=["Data Analyst"]), revision=0)
    incomplete = search_jobs([job("Data Analyst", location="", language="", work_mode="review")], pref)
    item = incomplete["recommendations"][0]
    assert item["preference_score"] < 100
    assert "Location not provided" in item["unknown_fields"]
    assert "Job language not specified" in item["unknown_fields"]
    assert "Work arrangement not stated" in item["unknown_fields"]


def test_general_and_equally_scored_searches_sort_by_posting_date_not_source_poll():
    original = job("Older Data Analyst")
    recent = job("Newer Data Analyst")
    older = replace(
        original, posted_at="2025-01-01T08:00:00Z",
        first_seen_at="2026-10-11T10:00:00Z", last_seen_at="2026-10-11T15:10:00Z",
    )
    newer = replace(
        recent, posted_at="2026-10-10T12:00:00+00:00",
        first_seen_at="2026-10-10T12:10:00Z", last_seen_at="2026-10-11T15:00:00Z",
    )
    general = revise_preferences("p", {"mode": "general"}, revision=0)
    result = search_jobs([older, newer], general)
    assert [entry["job"]["role_title"] for entry in result["all_jobs"]] == [
        "Newer Data Analyst", "Older Data Analyst",
    ]
    personal = revise_preferences("p", {
        "mode": "personalized", "roles": ["Data Analyst"],
    }, revision=0)
    result = search_jobs([older, newer], personal)
    assert result["recommendations"][0]["job"]["role_title"] == "Newer Data Analyst"



def test_keyword_matches_are_recommended_even_if_saved_titles_differ():
    pref = revise_preferences("p", search_settings(
        roles=["Software tester"], keywords=["Python"], seniority="any",
        skills=[], locations=[], languages=[], work_modes=[],
    ), revision=0)
    result = search_jobs([job("Data Analyst")], pref)
    assert len(result["recommendations"]) == 1
    assert result["recommendations"][0]["job"]["role_title"] == "Data Analyst"
    assert any("Keywords: Python" in reason for reason in result["recommendations"][0]["reasons"])


def test_explicit_seniority_conflicts_are_visible_in_explore_more():
    pref = revise_preferences("p", search_settings(
        roles=["Data Analyst"], seniority="entry",
    ), revision=0)
    result = search_jobs([
        job("Senior Data Analyst", language="Finnish", work_mode="onsite"),
        job("Junior Data Analyst", language="English", work_mode="remote"),
    ], pref)
    assert [item["job"]["role_title"] for item in result["recommendations"]] == ["Junior Data Analyst"]
    senior = result["broader"][0]
    assert senior["job"]["role_title"] == "Senior Data Analyst"
    assert "Listed senior role differs from your entry experience preference" in senior["mismatched_fields"]
    assert "Advertised language differs from preferred languages" in senior["mismatched_fields"]
    assert "Work arrangement differs from preferred arrangements" in senior["mismatched_fields"]
    assert senior["preference_score"] < 100


def test_unknown_job_seniority_remains_discoverable_not_falsely_matched():
    pref = revise_preferences("p", search_settings(roles=["Data Analyst"], seniority="entry"), revision=0)
    result = search_jobs([job("Data Analyst")], pref)
    assert len(result["recommendations"]) == 1
    assert "Experience level not specified" in result["recommendations"][0]["unknown_fields"]
    assert result["recommendations"][0]["mismatched_fields"] == []



def test_keyword_matching_rejects_substrings_and_accepts_full_words():
    pref = revise_preferences("p", search_settings(
        roles=[], keywords=["AI"], skills=[], locations=[], languages=[],
        work_modes=[], seniority="any",
    ), revision=0)
    unrelated = job("Paid Marketing Specialist")
    result = search_jobs([unrelated], pref)
    assert result["recommendations"] == []
    assert len(result["broader"]) == 1
    assert result["broader"][0]["preference_score"] == 0
    true_match = job("AI Engineer")
    assert len(search_jobs([true_match], pref)["recommendations"]) == 1


def test_skill_matching_rejects_incidental_substrings():
    pref = revise_preferences("p", search_settings(
        roles=["Data Analyst"], keywords=[], skills=["SQL"], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    no_sql = job("Data Analyst NoSQL")
    scored = search_jobs([no_sql], pref)["recommendations"][0]
    assert not any("Your stated skills mentioned" in reason for reason in scored["reasons"])
    assert scored["preference_score"] < 100


def test_phrase_matching_supports_common_job_title_separators():
    from smartploy.search_preferences import _mentions_phrase
    assert _mentions_phrase("Senior data-engineer", "data engineer")
    assert _mentions_phrase("Senior data_engineer", "data engineer")
    assert _mentions_phrase("Cloud/data engineer", "data engineer")
    assert _mentions_phrase("C++ experience", "C++")
    assert _mentions_phrase("Node.js / Python", "Node.js")
    assert not _mentions_phrase("ongoing", "Go")
    assert not _mentions_phrase("NoSQL developer", "SQL")
    assert not _mentions_phrase("paid media", "AI")



def test_role_titles_do_not_match_inside_unrelated_words():
    preferences = revise_preferences("p", search_settings(
        roles=["AI", "Go"], keywords=[], skills=[], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([
        job("Paid Marketing Specialist"),
        job("Ongoing Project Manager"),
    ], preferences)
    assert result["recommendations"] == []
    assert len(result["broader"]) == 2
    assert all(item["preference_score"] == 0 for item in result["broader"])
    assert all(item["reasons"] == [] for item in result["broader"])


def test_multiword_role_single_token_overlap_is_broader_not_recommended():
    pref = revise_preferences("p", search_settings(
        roles=["Data Analyst"], keywords=[], skills=[], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([
        job("Database Analyst"),
        job("Junior Data Analyst"),
    ], pref)
    assert [item["job"]["role_title"] for item in result["recommendations"]] == [
        "Junior Data Analyst",
    ]
    weak_match = result["broader"][0]
    assert weak_match["job"]["role_title"] == "Database Analyst"
    assert weak_match["preference_score"] == 50
    assert weak_match["reasons"] == ["Job title overlaps with Data Analyst"]


def test_exact_special_character_roles_and_title_separators_are_supported():
    for title, target in (
        ("Senior Data-Analyst", "Data Analyst"),
        ("C++ Developer", "C++"),
        ("Node.js Engineer", "Node.js"),
    ):
        pref = revise_preferences("p", search_settings(
            roles=[target], keywords=[], skills=[], locations=[],
            languages=[], work_modes=[], seniority="any",
        ), revision=0)
        result = search_jobs([job(title)], pref)
        assert len(result["recommendations"]) == 1, (title, target)
        assert result["recommendations"][0]["preference_score"] == 100


def test_explicit_keyword_can_promote_role_from_broader_lane():
    pref = revise_preferences("p", search_settings(
        roles=["Data Analyst"], keywords=["Python"], skills=[],
        locations=[], languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([job("Database Analyst")], pref)
    assert len(result["recommendations"]) == 1
    assert "Keywords: Python" in result["recommendations"][0]["reasons"]



@pytest.mark.parametrize(
    ("target_role", "advertised_title"),
    [
        ("Data Analyst", "Data-analyytikko"),
        ("Data-analyytikko", "Data Analyst"),
        ("Business Analyst", "Liiketoiminta-analyytikko"),
        ("Software Tester", "Ohjelmistotestaaja"),
        ("Project Coordinator", "Projektikoordinaattori"),
        ("Projektikoordinaattori", "Project Coordinator"),
    ],
)
def test_explicit_finnish_english_title_equivalents_are_discoverable(
    target_role, advertised_title,
):
    pref = revise_preferences("p", search_settings(
        roles=[target_role], keywords=[], skills=[], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([job(advertised_title)], pref)
    assert [row["job"]["role_title"] for row in result["recommendations"]] == [
        advertised_title,
    ]
    assert result["recommendations"][0]["preference_score"] == 100
    assert "English/Finnish equivalent" in result["recommendations"][0]["reasons"][0]
    assert result["score_kind"] == "preference_alignment_not_verified_qualification"


@pytest.mark.parametrize(("target", "title"), [
    ("Data Engineer", "Data-insinööri"),
    ("Data Engineer", "Datainsinööri"),
    ("Data-insinööri", "Junior Data Engineer"),
    ("Software Developer", "Ohjelmistokehittäjä"),
    ("IT Support Specialist", "IT-tukihenkilö"),
    ("Project Planner", "Projektisuunnittelija"),
    ("Suunnittelija", "Hankesuunnittelija"),
    ("Suunnittelija", "Junior Projektisuunnittelija"),
    ("Suunnittelija", "Ohjelmistosuunnittelija"),
])
def test_finnish_data_engineering_and_compound_suunnittelija_matches(target, title):
    pref = revise_preferences("fi-nationwide", search_settings(
        roles=[target], locations=[], languages=[], work_modes=[],
        skills=[], keywords=[], seniority="any",
    ), revision=0)
    result = search_jobs([job(title, location="Rovaniemi")], pref)
    assert [card["job"]["role_title"] for card in result["recommendations"]] == [title]
    assert any("Job title matches" in line for line in result["recommendations"][0]["reasons"])


@pytest.mark.parametrize("unrelated", [
    "Kuljettaja", "Driver", "Suunnittelijamyymäläkuljettaja",
    "Marketing Strategist", "Principal Data Engineer Manager",
])
def test_suunnittelija_title_scope_does_not_promote_unrelated_postings(unrelated):
    pref = revise_preferences("fi-nationwide", search_settings(
        roles=["Suunnittelija"], locations=[], languages=[], work_modes=[],
        skills=[], keywords=[], seniority="entry",
    ), revision=0)
    result = search_jobs([job(unrelated, location="Rovaniemi")], pref)
    assert result["recommendations"] == []
    assert result["broader"]


def test_translations_do_not_discard_extra_manager_or_specialist_qualifiers():
    pref = revise_preferences("p", search_settings(
        roles=["Data Analyst Manager"], keywords=[], skills=[], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([job("Data-analyytikko")], pref)
    assert result["recommendations"] == []
    assert len(result["broader"]) == 1
    assert result["broader"][0]["preference_score"] < 100


def test_finnish_seniority_markers_do_not_recommend_known_senior_conflicts():
    pref = revise_preferences("p", search_settings(
        roles=["Data Analyst"], keywords=[], skills=[], locations=[],
        languages=[], work_modes=[], seniority="entry",
    ), revision=0)
    result = search_jobs([job("Vanhempi data-analyytikko"), job("Nuorempi data-analyytikko")], pref)
    assert [row["job"]["role_title"] for row in result["recommendations"]] == [
        "Nuorempi data-analyytikko",
    ]
    senior = result["broader"][0]
    assert senior["job"]["role_title"] == "Vanhempi data-analyytikko"
    assert any("senior role differs from your entry" in x for x in senior["mismatched_fields"])


@pytest.mark.parametrize(
    ("language_label", "preference", "expected_state"),
    [
        ("FI", "finnish", "matched"),
        ("fi-FI", "finnish", "matched"),
        ("suomenkielinen", "finnish", "matched"),
        ("EN-GB", "english", "matched"),
        ("englanniksi", "english", "matched"),
        ("SV", "swedish", "matched"),
        ("ruotsinkielinen", "swedish", "matched"),
        ("FI", "english", "mismatch"),
        ("language pending", "finnish", "unknown"),
    ],
)
def test_structured_job_languages_match_codes_and_retain_unknown_labels(
    language_label, preference, expected_state,
):
    pref = revise_preferences("p", search_settings(
        roles=["Data Analyst"], keywords=[], skills=[], locations=[],
        languages=[preference], work_modes=[], seniority="any",
    ), revision=0)
    item = search_jobs([job("Data Analyst", language=language_label)], pref)["recommendations"][0]
    if expected_state == "matched":
        assert "Preferred job language" in item["reasons"]
        assert not item["mismatched_fields"]
    elif expected_state == "mismatch":
        assert "Advertised language differs from preferred languages" in item["mismatched_fields"]
    else:
        assert "Job language label not recognized" in item["unknown_fields"]
        assert not item["mismatched_fields"]


def test_location_name_boundaries_and_remote_location_uncertainty():
    pref = revise_preferences("p", search_settings(
        roles=["Data Analyst"], keywords=[], skills=[], locations=["Helsinki"],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    matched = search_jobs([job("Data Analyst", location="Helsinki, Finland")], pref)["recommendations"][0]
    assert "Preferred location" in matched["reasons"]
    false_match = search_jobs([job("Data Analyst", location="Helsinkiesque")], pref)["recommendations"][0]
    assert "Preferred location" not in false_match["reasons"]
    assert "Location differs from preferred locations" in false_match["mismatched_fields"]
    remote = search_jobs([job("Data Analyst", location="Remote")], pref)["recommendations"][0]
    assert "Location not provided" in remote["unknown_fields"]
    assert not remote["mismatched_fields"]



def test_explicit_junior_role_target_demotes_senior_even_with_any_level_setting():
    pref = revise_preferences("p", search_settings(
        roles=["Junior Data Analyst"], keywords=["Python"], skills=[], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([job("Senior Data Analyst"), job("Junior Data Analyst")], pref)
    assert [row["job"]["role_title"] for row in result["recommendations"]] == [
        "Junior Data Analyst",
    ]
    senior = result["broader"][0]
    assert senior["job"]["role_title"] == "Senior Data Analyst"
    assert any("target job title" in detail for detail in senior["mismatched_fields"])
    assert result["score_kind"] == "preference_alignment_not_verified_qualification"


def test_unstated_job_level_is_uncertain_not_excluded_by_junior_target():
    pref = revise_preferences("p", search_settings(
        roles=["Junior Data Analyst"], keywords=[], skills=[], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([job("Data Analyst")], pref)
    assert len(result["recommendations"]) == 1
    assert "Experience level not specified" in result["recommendations"][0]["unknown_fields"]
    assert not result["recommendations"][0]["mismatched_fields"]


@pytest.mark.parametrize(
    "targets",
    [
        ["Junior Data Analyst", "Senior Data Analyst"],
        ["Junior Data Analyst", "Data Analyst"],
    ],
)
def test_multiple_overlapping_targets_do_not_create_hidden_seniority_restrictions(targets):
    pref = revise_preferences("p", search_settings(
        roles=targets, keywords=[], skills=[], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([job("Senior Data Analyst"), job("Junior Data Analyst")], pref)
    assert len(result["recommendations"]) == 2
    assert result["broader"] == []
    assert all(not row["mismatched_fields"] for row in result["recommendations"])


def test_finnish_junior_title_target_rejects_explicit_senior_translation():
    pref = revise_preferences("p", search_settings(
        roles=["Nuorempi data-analyytikko"], keywords=[], skills=[], locations=[],
        languages=[], work_modes=[], seniority="any",
    ), revision=0)
    result = search_jobs([job("Senior Data Analyst"), job("Junior Data Analyst")], pref)
    assert len(result["recommendations"]) == 1
    assert result["recommendations"][0]["job"]["role_title"] == "Junior Data Analyst"
    assert len(result["broader"]) == 1


def test_general_mode_ignores_saved_personal_criteria():
    prefs = revise_preferences("p", search_settings(
        mode="general", roles=["Data Analyst"], keywords=["python"],
        locations=["Helsinki"], languages=["english"]), revision=0)
    source = [
        job("Senior Nurse", location="Turku"),
        job("Data Analyst", location="Helsinki"),
    ]
    output = search_jobs(source, prefs)
    assert output["mode"] == "general"
    assert output["available_count"] == 2
    assert len(output["all_jobs"]) == 2
    assert output["recommendations"] == []
    assert output["broader"] == []
    assert all(row["preference_score"] is None and not row["reasons"]
               for row in output["all_jobs"])
    assert all("raw" not in row["job"] and "description" not in row["job"]
               for row in output["all_jobs"])


def test_preference_validation_limits_bad_inputs():
    for changes in (
        {"mode": "automatic_apply"},
        {"roles": []},
        {"roles": ["bad\x00job"]},
        {"roles": ["x" * 91]},
        {"roles": ["data"] * 13},
        {"languages": ["Portuguese"]},
        {"work_modes": ["maybe"]},
        {"seniority": "superexpert"},
        {"auto_draft_enabled": "yes"},
        {"auto_draft_enabled": 1},
        {"auto_agent_tracking_enabled": "true"},
        {"auto_agent_tracking_enabled": 1},
        {"auto_agent_tracking_enabled": True},
        {"auto_draft_enabled": False, "auto_agent_tracking_enabled": True},
        {"mode": "general", "auto_draft_enabled": True},
        {"roles": [], "keywords": ["Python"], "auto_draft_enabled": True},
        {"keywords": ["one"] * 13},
        {"skills": ["one"] * 17},
        {"locations": ["x" * 100]},
    ):
        with pytest.raises(SearchPreferenceError):
            revise_preferences("user", search_settings(**changes), revision=0)
    chosen = revise_preferences("user", search_settings(
        roles=["Data Analyst", "data analyst", "Software tester"],
        languages=["ENGLISH", "finnish"]), revision=0)
    assert chosen.roles == ("Data Analyst", "Software tester")
    assert chosen.languages == ("english", "finnish")


def test_memory_preferences_stay_isolated_and_switch_modes_in_place():
    store = MemorySearchPreferenceRepository()
    assert store.get("alice").completed is False
    alice = store.save("alice", search_settings(), expected_revision=0)
    assert alice.mode == "personalized"
    assert alice.revision == 1
    assert store.get("bob").completed is False
    with pytest.raises(SearchPreferenceConflict):
        store.save("alice", search_settings(mode="general"), expected_revision=0)
    general = store.save("alice", search_settings(mode="general"), expected_revision=1)
    assert general.mode == "general"
    assert general.roles == alice.roles  # kept for a later return to personalized mode
    restored = store.save("alice", search_settings(), expected_revision=2)
    assert restored.mode == "personalized"
    assert store.get("bob").revision == 0


def test_authenticated_api_first_use_to_personalized_and_back_to_general():
    service = SmartployService()
    service.register_source(SOURCE)
    client = TestClient(create_app(service))
    source = client.post("/api/v1/jobs/ingest", json={
        "observation": {
            "source_id": "manual-import", "source_mode": "manual",
            "raw_text": "Junior data analyst",
            "payload": {
                "company": "Example Oy", "role_title": "Junior Data Analyst",
                "description": "Python and SQL", "location": "Helsinki",
                "language": "English", "work_mode": "remote",
            },
        }
    })
    assert source.status_code == 200, source.text
    initial = client.get("/api/v1/search-preferences")
    assert initial.status_code == 200
    assert initial.json()["completed"] is False
    assert client.get("/api/v1/search-results").json()["mode"] == "setup_required"
    failed = client.put("/api/v1/search-preferences", json={
        **search_settings(), "expected_revision": 0, "profile_id": "victim"
    })
    assert failed.status_code == 422
    set_personalized = client.put("/api/v1/search-preferences", json={
        **search_settings(), "expected_revision": 0,
    })
    assert set_personalized.status_code == 200, set_personalized.text
    assert set_personalized.json()["completed"] is True
    assert set_personalized.json()["revision"] == 1
    results = client.get("/api/v1/search-results").json()
    assert results["mode"] == "personalized"
    assert len(results["recommendations"]) == 1
    assert results["recommendations"][0]["preference_score"] > 50
    stale = client.put("/api/v1/search-preferences", json={
        **search_settings(mode="general"), "expected_revision": 0,
    })
    assert stale.status_code == 409
    general = client.put("/api/v1/search-preferences", json={
        "mode": "general", "expected_revision": 1,
    })
    assert general.status_code == 200, general.text
    assert general.json()["revision"] == 2
    all_jobs = client.get("/api/v1/search-results").json()
    assert all_jobs["mode"] == "general"
    assert len(all_jobs["all_jobs"]) == 1
    assert all_jobs["all_jobs"][0]["preference_score"] is None
    assert all_jobs["external_actions_authorized"] is False
    assert client.get("/api/v1/applications/summary").json()["actually_submitted"] == 0


@pytest.mark.skipif(not os.getenv("SMARTPLOY_TEST_DATABASE_URL"), reason="requires PostgreSQL test database")
def test_postgres_preferences_persist_and_concurrent_edit_is_rejected():
    dsn = os.environ["SMARTPLOY_TEST_DATABASE_URL"]
    PostgresJobRepository(dsn).migrate()
    from psycopg import connect
    with connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM smartploy_search_preferences WHERE profile_id LIKE 'search-test-%'")
    repo = PostgresSearchPreferenceRepository(dsn)
    assert repo.get("search-test-alice").completed is False
    alice = repo.save("search-test-alice", search_settings(), expected_revision=0)
    assert alice.revision == 1
    assert repo.get("search-test-bob").completed is False
    assert PostgresSearchPreferenceRepository(dsn).get("search-test-alice").roles == alice.roles
    with pytest.raises(SearchPreferenceConflict):
        repo.save("search-test-alice", search_settings(mode="general"), expected_revision=0)
    general = repo.save("search-test-alice", search_settings(mode="general"), expected_revision=1)
    assert general.mode == "general" and general.revision == 2
    with connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM smartploy_search_preferences WHERE profile_id LIKE 'search-test-%'")


def test_inline_brand_mark_and_favicon_have_separate_static_assets():
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]
    icon = (root / "web/public/smartploy-mark-v2.svg").read_text(encoding="utf-8")
    app = (root / "web/src/App.tsx").read_text(encoding="utf-8")
    brand = (root / "web/src/BrandMark.tsx").read_text(encoding="utf-8")
    html = (root / "web/index.html").read_text(encoding="utf-8")
    assert 'viewBox="0 0 192 192"' in icon
    assert "#06D9E8" in icon and "#021E3D" in icon
    assert "BrandMark className" in app
    assert "smartploy-mark-v2.svg?v=2" in html
    assert "src=\"/smartploy-mark.png\"" not in app
    assert "<svg" in brand



def test_background_agent_consent_is_independent_owner_scoped_and_default_off():
    from smartploy.api import SearchPreferencesPayload
    from pydantic import ValidationError

    repo = MemorySearchPreferenceRepository()
    old = repo.save("first", search_settings(
        auto_draft_enabled=True,
    ), expected_revision=0)
    assert old.auto_draft_enabled is True
    assert old.auto_agent_tracking_enabled is False
    assert old.to_dict()["auto_agent_tracking_enabled"] is False
    assert old.to_dict()["auto_agent_external_actions_authorized"] is False
    assert repo.get("other").auto_agent_tracking_enabled is False

    new = repo.save("first", search_settings(
        auto_draft_enabled=True, auto_agent_tracking_enabled=True,
    ), expected_revision=old.revision)
    assert new.auto_agent_tracking_enabled is True
    assert new.to_dict()["auto_agent_tracking_enabled"] is True
    assert repo.get("other").auto_agent_tracking_enabled is False
    with repo.auto_draft_guard("first", new.revision) as allowed:
        assert allowed

    # Independent revocation leaves ordinary local draft permission in place.
    stopped = repo.save("first", search_settings(
        auto_draft_enabled=True, auto_agent_tracking_enabled=False,
    ), expected_revision=new.revision)
    assert stopped.auto_draft_enabled is True
    assert stopped.auto_agent_tracking_enabled is False
    with repo.auto_draft_guard("first", new.revision) as allowed:
        assert not allowed

    # API payload uses Pydantic strict bool: no truthy string/int coercion.
    for wrong in ("true", 1, "false", 0):
        with pytest.raises(ValidationError):
            SearchPreferencesPayload(
                mode="personalized", roles=["Data Analyst"],
                auto_draft_enabled=True,
                auto_agent_tracking_enabled=wrong,
                expected_revision=0,
            )


def test_auto_draft_opt_in_is_profile_scoped_and_revocable_at_next_revision():
    repo=MemorySearchPreferenceRepository()
    original=repo.save("p1",search_settings(auto_draft_enabled=True),expected_revision=0)
    assert original.auto_draft_enabled is True
    assert original.to_dict()["auto_draft_enabled"] is True
    assert original.to_dict()["auto_draft_external_actions_authorized"] is False
    assert repo.get("p2").auto_draft_enabled is False
    with repo.auto_draft_guard("p1",original.revision) as allowed:
        assert allowed
    stopped=repo.save("p1",search_settings(auto_draft_enabled=False),expected_revision=1)
    assert stopped.auto_draft_enabled is False
    with repo.auto_draft_guard("p1",original.revision) as allowed:
        assert not allowed

def test_r003_general_page_and_metadata_do_not_call_full_ledger(monkeypatch):
    from smartploy.job_discovery import GeneralJobQuery, general_job_page
    from smartploy.storage import MemoryJobRepository

    repository = MemoryJobRepository()
    repository.upsert(job("Junior Data Analyst"))
    repository.upsert(job("Senior Software Tester"))
    retired = replace(job("Retired Software Developer"), source_current=False)
    repository.upsert(retired)
    service = SmartployService(repository=repository)
    client = TestClient(create_app(service))
    assert client.put("/api/v1/search-preferences",json={"mode":"general","expected_revision":0}).status_code == 200
    legacy = client.get("/api/v1/search-results").json()
    assert len(legacy["all_jobs"]) == 2

    def forbidden(*args, **kwargs):
        raise AssertionError("bounded General must never call full-ledger values or ranking")

    monkeypatch.setattr(repository,"values",forbidden)
    monkeypatch.setattr("smartploy.api.search_jobs",forbidden)
    metadata = client.get("/api/v1/search-results?bounded_general=true")
    assert metadata.status_code == 200
    assert metadata.json()["general_paged"] is True
    assert metadata.json()["available_count"] == 2
    assert metadata.json()["all_jobs"] == []
    assert metadata.headers["cache-control"] == "private, no-store"
    first = client.get("/api/v1/job-discovery?limit=1")
    assert first.status_code == 200
    assert first.headers["cache-control"] == "private, no-store"
    body = first.json()
    assert body["mode"] == "general" and body["external_actions_authorized"] is False
    assert len(body["items"]) == 1 and body["has_more"]
    assert body["items"][0]["preference_score"] is None
    assert "raw" not in body["items"][0]["job"]
    cursor = body["next_cursor"]
    following = client.get("/api/v1/job-discovery",params={"limit":1,"cursor":cursor}).json()
    assert len(following["items"]) == 1 and not following["has_more"]
    assert following["items"][0]["canonical_key"] != body["items"][0]["canonical_key"]
    for params in ({"limit":0},{"limit":51},{"cursor":"bad!"},{"query":"x"*121},
                   {"mode":"personalized"},{"cursor":cursor,"query":"changed","limit":1}):
        assert client.get("/api/v1/job-discovery",params=params).status_code == 422
    result = general_job_page(repository,GeneralJobQuery(experience="junior_unspecified"))
    assert [item["job"]["role_title"] for item in result["items"]] == ["Junior Data Analyst"]
