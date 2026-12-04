# R015 — owner-private professional identity

Status: SOURCE CANDIDATE ONLY; NOT READY, NOT MERGED, NOT DEPLOYED.

- Approved roadmap v0.1.0; R015 card blob `3115766c5abf90913090cdb4e9f09c697857b373`.
- Source preparation lease: [#362](https://github.com/galapoto/smartploy/issues/362); independent scoped preparation authorized in roadmap approval. No production lease.
- Exact baseline: `0c6b9e6882d5bd8b1843238f18bbe02724168699`. R003 is main-CI-qualified; public production still R002 at `76eb428a48e6`. R004 remains dependency-held. R011 real employer target and packet/upload authorization not established.
- Scope: authenticated owner can create, load, preview, edit and delete their independent professional profile. Fields handle/display_name/headline/bio, private visibility only. No public visibility, lookup, follow, messaging, AI, automatic CV import or employer operation.

## Reuse evidence
Donor: [SmartPloy PR #295](https://github.com/galapoto/smartploy/pull/295), exact `305d072abaefe901fb569d9c92f26d25295f2ea5`, owner-authorized internal source. No independent external license grant asserted; no external runtime source/assets copied.
- COPIED unchanged: `smartploy/social_network.py` HANDLE, RESERVED, SocialError, SocialConflict, clean_handle, _now → same destination.
- SANITIZED: clean_name rejects raw control characters; no discovery, follow, DM or publication methods adopted.
- ADAPTED: repository pattern and first profile table from `migrations/031_social_connections_messages.sql` → `smartploy/social_network.py`, `migrations/031_social_profiles.sql`. Private-only database constraint, strict DTO, opaque revision, separate identity.
- INTEGRATED: main tenant binding, existing request/mutation and CSRF controls, account quarantine and erasure inventory, workspace navigation/tokens.
- NEW: headline/bio, owner revision checking, row serialization against account quarantine, preview and explicit CRUD UI, regressions. No new dependencies.
- REA not applicable: authorized readable donor; no reconstruction needed. Related repository inspected for applicability; no better matching reusable donor identified. No external runtime code copied.

## Verification
Test-first source commit `7cea7e16289080dfe2bd6b6e43b26a2442ec1134`. Tests cover unauthenticated/other-owner requests, normalized duplicates, invalid input, stale revision, delete/recreate, PG persistence and quarantine, UI stale-account read, retry, actual browser save/reload/edit/delete with synthetic data. Responsive screenshots at 320/390/768/1440 light and dark. Separate local RED not observed; network/PG/installed frontend dependencies unavailable. UI guidance applied; actual executable tooling, candidate CI and native verification pending. No claim of measured speed or savings.

## Release / rollback
Do not merge or deploy before exact candidate qualification and current release handoff/approved gates. Additive migration only, no destructive rollback or new data exposure. Before release verify prior R003 live handoff, account-specific signed-in acceptance and rollback procedure; no real user profile touched during preparation. Preserve R003 as release candidate; existing application paths unchanged.

## Recovery after observed RED

Exact prior candidate 5f30e26706541f5b58df424a6bd5f595a0daa44b CI 47410449819: web/browser passed, backend and Compose failed on unreleased migration 031 (malformed revision regex, duplicated timestamp lines); native #420 failed. Actual UI tooling 47410408849 passed. This correction replaces only invalid SQL text using the same anchored hex pattern as main 0c6b9e6882d5bd8b1843238f18bbe02724168699 migration 029; adds real DB negative CHECK assertions; no weaker constraint. Fresh full exact CI required.

The prior assembly substituted the JavaScript replacement token `$'` in the SQL regex and inserted the suffix of the donor table. Repair uses a literal full migration, retaining the anchored regex plus explicit 32-character bound. Existing migration runner and all original tests remain unchanged. The actual PostgreSQL fixture now also attempts invalid revision values, publication and invalid handle writes, expects CHECK violations and verifies the record remains unchanged. No production migration has run. Copied in this recovery: none; adapted existing first-party SQL constraint pattern. No new dependencies. Direct technical review of the narrow correction completed; fresh CI and release acceptance remain pending.

## Follow-up fixture integration

Observed exact previous candidate 6b0e8934be64e36d52c847bfdf4e02622c2d3efb GitHub #47417885411: 1411 passed, 7 fixture setup errors (5 identity, 2 OIDC), all due explicit TRUNCATE excluding new FK child smartploy_social_profiles. R015 own API/PG tests passed; Compose, frontend and Chromium passed; native #421 failed. Updated only two existing isolated test reset lists, no CASCADE, no assertion or production schema changes. Fresh exact candidate CI required.

The R003 production deployment at 0c6b9e6882d5bd8b1843238f18bbe02724168699 is now confirmed by the operator's deploy output and independent public release/health reads; signed-in acceptance and separate release-evidence output still outstanding (issue #359). R015 remains source candidate, not READY or deployed. Reused the current first-party explicit test-table reset pattern. The new table is added only to existing synthetic test fixtures, not a production cleanup command. No external code copied, new dependency or application changes. Exact candidate requalification is required; release gate preserved.
