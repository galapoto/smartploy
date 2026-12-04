import os

import pytest
from psycopg import connect

from smartploy.domain import SourceObservation, SourcePolicy
from smartploy.service import SmartployService
from smartploy.storage import PostgresJobRepository


DSN = os.getenv("SMARTPLOY_TEST_DATABASE_URL", "")
pytestmark = pytest.mark.skipif(not DSN, reason="SMARTPLOY_TEST_DATABASE_URL not configured")


@pytest.fixture()
def repository():
    repo = PostgresJobRepository(DSN)
    repo.migrate()
    with connect(DSN) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                TRUNCATE smartploy_application_events,
                         smartploy_applications,
                         smartploy_application_preparations,
                         smartploy_source_observations,
                         smartploy_source_health,
                         smartploy_jobs
                RESTART IDENTITY
                """
            )
        conn.commit()
    return repo


def policy():
    return SourcePolicy(
        source_id="test-feed",
        display_name="Test Feed",
        source_class="test",
        allowed_modes=("feed",),
    )


def observation(observed_at, suffix=""):
    return SourceObservation(
        source_id="test-feed",
        source_mode="feed",
        source_url=f"https://jobs.example.fi/roles/42?utm_source={suffix or 'first'}",
        raw_text="Example Oy Junior Data Analyst Python SQL",
        payload={
            "company": "Example Oy",
            "role_title": "Junior Data Analyst",
            "description": "Python SQL analytics",
            "location": "Helsinki",
            "work_mode": "hybrid",
            "application_url": "https://jobs.example.fi/roles/42",
        },
        observed_at=observed_at,
        posted_at="2026-10-09T12:00:00+00:00",
        source_external_id="42",
    )


def test_postgres_upsert_preserves_first_seen_and_persists_observations(repository):
    service = SmartployService(repository=repository)
    service.register_source(policy())

    first = service.ingest(observation("2026-10-10T00:00:00+00:00", "a"))
    second = service.ingest(observation("2026-10-10T02:00:00+00:00", "b"))

    assert first.candidate is not None
    assert second.candidate is not None
    assert first.candidate.canonical_key == second.candidate.canonical_key
    assert second.candidate.first_seen_at == "2026-10-10T00:00:00+00:00"
    assert second.candidate.last_seen_at == "2026-10-10T02:00:00+00:00"
    assert len(repository.values()) == 1
    assert repository.storage_status() == {"mode": "postgres", "ready": True}

    with connect(DSN) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT count(*) FROM smartploy_source_observations")
            assert cur.fetchone()[0] == 2


def test_source_health_survives_repository_recreation(repository):
    first = repository.record_source_attempt(
        "kuntarekry",
        status="failed",
        item_count=0,
        parser_version="v1",
        attempted_at="2026-10-10T01:00:00+00:00",
        error="network failed",
    )
    assert first.consecutive_failures == 1

    second_repo = PostgresJobRepository(DSN)
    loaded = second_repo.get_source_health("kuntarekry")
    assert loaded is not None
    assert loaded.status == "failed"
    assert loaded.consecutive_failures == 1
    assert loaded.last_failure_at.startswith("2026-10-10T01:00:00")

    recovered = second_repo.record_source_attempt(
        "kuntarekry",
        status="healthy",
        item_count=0,
        parser_version="v1",
        attempted_at="2026-10-10T02:00:00+00:00",
    )
    assert recovered.status == "healthy"
    assert recovered.last_item_count == 0
    assert recovered.consecutive_failures == 0
    assert recovered.last_success_at.startswith("2026-10-10T02:00:00")

def test_r003_general_keyset_pagination_and_real_query_plan(repository):
    """Fixed 1200-current + 12-retired fixture, equal dates and mixed browse labels."""
    import json
    from dataclasses import replace
    from time import perf_counter
    from psycopg.types.json import Jsonb
    from smartploy.domain import normalize_observation
    from smartploy.job_discovery import GeneralJobQuery, general_job_page, general_query_sql
    from smartploy.storage import MemoryJobRepository

    seed = normalize_observation(observation("2026-10-10T00:00:00+00:00"), policy()).candidate
    assert seed is not None
    fixtures = []
    for i in range(1212):
        title = f"Junior Data Analyst {i:04d}"
        if i % 13 == 0:
            title = f"Senior Software Developer {i:04d}"
        elif i % 17 == 0:
            title = f"IT-suunnittelija {i:04d}"
        elif i % 19 == 0:
            title = f"Kuljettaja Data Engineer {i:04d}"
        elif i % 23 == 0:
            title = f"Ohjelmistoharjoittelija {i:04d}"
        if i == 1199:
            title = "Rare needle Data Analyst 1199"
        job = replace(seed.job, role_title=title, job_id=f"job-{i}", location="Helsinki" if i % 2 else "Espoo",
                      raw={**seed.job.raw, "employer_sector": "public" if i % 2 else "private"})
        fixtures.append(replace(seed, job=job, canonical_key=f"r003-{1212-i:04d}", source_current=i < 1200))
    with connect(DSN) as conn:
        with conn.cursor() as cur:
            cur.executemany(
                """INSERT INTO smartploy_jobs (canonical_key, job_id, company, role_title, candidate,
                       first_seen_at, last_seen_at, posted_at, source_current)
                   VALUES (%s,%s,%s,%s,%s,%s::timestamptz,%s::timestamptz,%s::timestamptz,%s)""",
                [(j.canonical_key,j.job.job_id,j.job.company,j.job.role_title,Jsonb(j.to_dict()),
                  j.first_seen_at,j.last_seen_at,j.posted_at,j.source_current) for j in fixtures],
            )
            cur.execute("ANALYZE smartploy_jobs")
        conn.commit()

    memory = MemoryJobRepository()
    for item in fixtures:
        memory.upsert(item)
    assert repository.current_job_count() == 1200
    q = GeneralJobQuery()
    started = perf_counter()
    first = general_job_page(repository,q)
    elapsed = (perf_counter()-started)*1000
    assert len(first["items"]) == 25 and first["has_more"]
    assert first["items"] == general_job_page(memory,q)["items"]
    assert len(json.dumps(first, ensure_ascii=False).encode()) < 100_000

    def collect(repo, query):
        cursor = ""
        keys = []
        while True:
            result = general_job_page(repo,query,cursor)
            assert len(result["items"]) <= query.limit
            keys.extend(item["canonical_key"] for item in result["items"])
            if not result["has_more"]:
                assert result["next_cursor"] is None
                return keys
            cursor = result["next_cursor"]
            assert cursor and len(keys) <= 1200

    keys = collect(repository,q)
    assert len(keys) == len(set(keys)) == 1200
    assert keys == sorted(keys,reverse=True)
    late = general_job_page(repository,GeneralJobQuery(query="needle", location="HELSINKI"))
    assert [row["job"]["role_title"] for row in late["items"]] == ["Rare needle Data Analyst 1199"]
    for query in (
        GeneralJobQuery(career="it_planning",experience="junior_unspecified",sector="public",limit=50),
        GeneralJobQuery(career="it_planning",kind="early_career",limit=50),
        GeneralJobQuery(kind="jobs",location="Espoo",limit=50),
        GeneralJobQuery(query="%",limit=25),
    ):
        assert collect(repository,query) == collect(memory,query)
    with pytest.raises(ValueError):
        general_job_page(repository,GeneralJobQuery(query="changed"),first["next_cursor"])

    sql, params = general_query_sql(q, None)
    with connect(DSN) as conn:
        with conn.cursor() as cur:
            cur.execute("EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + sql, params)
            plan = cur.fetchone()[0][0]
    assert plan["Plan"]["Node Type"] == "Limit"
    assert plan["Plan"]["Actual Rows"] <= 26
    print("R003_QUERY_EVIDENCE=" + json.dumps({
        "fixture_current":1200,"fixture_retired":12,"page_items":25,
        "json_bytes":len(json.dumps(first,ensure_ascii=False).encode()),
        "first_page_python_ms":round(elapsed,2),
        "postgres_execution_ms":plan["Execution Time"],"plan":plan["Plan"],
    },default=str))
