-- R003 keyset ordering matches published/discovered date, never poll time.
-- Additive index; older application versions need no new columns or writes.
CREATE INDEX IF NOT EXISTS smartploy_jobs_current_published_idx
    ON smartploy_jobs ((COALESCE(posted_at, first_seen_at)) DESC,
                       first_seen_at DESC, canonical_key COLLATE "C" DESC)
    WHERE source_current;
