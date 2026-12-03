# Coordinator and worker runbook (proposed)

## 0. First dispatch after approval

1. Read root repository AGENTS.md, V4 binding docs, then approved roadmap/version and exact selected card. Check actual production manifest, authorized server access and evidence. Record current main SHA, last deployed SHA, existing PRs, clean checkout and allowed paths. Do not confuse base vs production.
2. Coordinator freezes card hash and current base, owner, lease, predecessor receipts, fixtures, target, donor/source/skills and required security/legal/operator approvals. Check exact test names, current command options, migration numbers and API DTOs. A SPEC_REQUIRED card cannot be dispatched until its implementation choices are pinned; a SPECIFIED_PENDING_GATES card still needs actual gates. `READY` set only after checks. No automatically assigned agents. Use issue or agreed registry with lease holder, expiry, SHA, card hash and shared surfaces; release on handoff. If conflict, wait for that shared lease or pick independent ready work; never force another worker's branch.
3. Assign `run/Rxxx-shortname` from pinned base. Before implementation write regression fixtures. Inspect exact first-party, sibling, OSS sources/licenses; actual skills and REA where applicable. Record what reused and why. Use smallest complete user path, include actual error/retry and rollback.
4. Check `git diff --name-only <frozen-base>...HEAD` against allowed paths, tests and scoped receipt. Do not change roadmap/queue in implementation branch to claim success. Shared integration owner reviews and coordinates additive migration, types/router, theme, auth, erasure, CI. Use explicit compatible migration/version; a new table must have current user action and lifecycle. No destructive schema rollback or force checkout.

## 1. Test commands (verified from current package.json and CI)

Run from repository root with installed approved toolchain; set up isolated synthetic PostgreSQL 17 and fixture DSN per `.github/workflows/ci.yml` (never production DB). Current Python 3.12, Node 22, npm 10.9.2, locked packages.

```bash
python -m pip install -e '.[dev]'
python -m compileall smartploy scripts tests
pytest -q
pytest -q tests/test_autoapply_e2e_contract.py
python -m scripts.evaluate_search_quality
python -m scripts.evaluate_human_relevance
ruff check smartploy scripts tests
(cd web && npm ci --no-audit --no-fund && npm run test && npm run build)
# Isolated test API/Chromium as configured in repository CI, no employer side effects.
(cd web && npx playwright install chromium && npm run test:e2e)
# Applicable companion/local executor commands from current CI/README.
python scripts/check_component_skill_gate.py --base "$BASE_SHA" --head HEAD
```

Run focused commands in card first; newly proposed test file paths must be created/verified before dispatch completion. Exact head GitHub CI and Woodpecker PR pipeline required, actual UI skills workflow where UI changed (verify scope and supported workflow trigger; coordinate update if necessary). Full existing regressions preserved. Record synthetic PostgreSQL two-account, browser, accessibility, safety and performance evidence. No mock-as-live. Confirm CI success for exact commit tree and main after merge; check run ID, head SHA, event/branch, native context and actual conclusion. Current native contexts `ci/woodpecker/pr/smartploy`, `ci/woodpecker/push/smartploy`; recheck at dispatch. Never merge merely on PR build of older SHA. Direct technical review; root owner review optional policy, separate legal/employer gates still apply.

## 2. Production promotion (only after exact-main CI and authorization)

Use original deploy policy, verified host and immutable full SHA. Production deployment is shared and serialized. No direct server access is assumed for agents. A human with authorized access may run exact command; record actual output. This is a template, NOT authorization to deploy unspecified revision.

```bash
cd /srv/obum/stacks/smartploy
# Coordinator supplies reviewed, qualified EXACT_MAIN_SHA as environment variable.
: "${EXACT_MAIN_SHA:?Set reviewed full SHA after exact-main qualification}"
SHA="$EXACT_MAIN_SHA"
test "$(hostname -s)" = obum-core-01
[[ "$SHA" =~ ^[0-9a-f]{40}$ ]]
sudo env SMARTPLOY_PRODUCTION_IDENTITY_MODE=oidc \
  SMARTPLOY_RELEASE_APPROVED_SHA="$SHA" \
  bash deploy/personal/scripts/deploy.sh "$SHA"
sudo env SMARTPLOY_PRODUCTION_IDENTITY_MODE=oidc \
  bash deploy/personal/scripts/release-evidence.sh --online
sudo env SMARTPLOY_PRODUCTION_IDENTITY_MODE=oidc \
  bash deploy/personal/scripts/assert-web-release.sh "$SHA" --public
curl -fsS --max-time 15 https://smartploy.komplyint.fi/release.json
```

Verify current identity mode before use. Never print env credentials. Script already verifies source/production policy, builds images, backup before migration, healthy postgres/api/worker/web, bridge, image and web/companion parity, scheduled tasks, public signed-out acceptance. Prior backup about 1.4 GB and took minutes silently; do not interrupt growing backup. Diagnose via read-only active processes, temporary dump size, locks, container versions, deployed-sha and public manifest. Do not restart shared Docker or skip recovery point. If new application healthy but final evidence missing, verify instead of redeploying blindly. R066 improves explicit stage/progress within approved scope. Rollback: use existing reviewed rollback scripts and exact previous SHA after checking backward-compatible migrations; if not safe, disable feature/restore using approved database recovery procedure, verify previous live; preserve application evidence and no unrelated destructive actions.

## 3. Live acceptance, handoff and continuation

Test exact route/action using intended signed-in authorized account(s), compare manifest/version/API, record stage and scope. Social requires A/B/C cohort checks with block/private/permission, report queue actual operator coverage, no external outreach; employer requires verified employer role and separate transfer/final permissions. Real authorized employer form review observation distinct from synthetic. Never click final submit on test or real site without actual independent permission. If no access, record `DEPLOYMENT_BLOCKED` or `FIELD_VALIDATION_BLOCKED` as appropriate; no LIVE_VERIFIED label. Collect design screenshots without applicant content and baseline/post metrics separately; record failures. Record evidence/<ID>/record.md, update coordinator ledger with verified states, release leases and stop after accepted outcome. Next card from queue whose dependencies are actually satisfied; no arbitrary additions.

## Resume instruction for next agent

"Use SmartPloy roadmap v0.1.0 once owner approves. Read root AGENTS, V4, docs/roadmap-2027/PLAN.md, queue/index.json, and one selected card; reconcile current production and main. Freeze lease and exact scope. Execute the chosen user outcome from existing reuse through tests, exact CI, authorized deployment and live verification. Report exact code provenance, skill/REA output, tests, release evidence, limitations and next ready card. Do not claim work that did not run. Do not add unrelated features."
