# SmartPloy execution cards | human-readable index

**75 proposed runs.** Each JSON card includes scope, dependencies, ordered steps, specific acceptance and negative tests, donor leads, release and evidence. No run has been executed. First-wave detailed cards await approval and real preflight; later cards require spec refinement. See PLAN and queue.

## Wave A — Jobs and AutoApply

| Run | User outcome | Needs | Depends on | Status |
|---|---|---|---|---|
| [R001](runs/R001.json) | Open a coherent white-first workspace and retain the user's chosen dark theme | N01, N16 | — | SPECIFIED_PENDING_GATES |
| [R002](runs/R002.json) | Browse and inspect a real job without losing the results list | N01, N02, N04 | R001 | SPECIFIED_PENDING_GATES |
| [R003](runs/R003.json) | Search all current general vacancies with bounded server-side pages | N01, N02 | R002 | SPECIFIED_PENDING_GATES |
| [R004](runs/R004.json) | Receive paged personalized matches without blocking Home | N01, N02, N11 | R003 | SPECIFIED_PENDING_GATES |
| [R005](runs/R005.json) | Save and reopen a specific listing privately | N02, N05 | R002 | SPECIFIED_PENDING_GATES |
| [R006](runs/R006.json) | Recognize duplicates, old ads and current source observations | N02, N03 | R003 | SPECIFIED_PENDING_GATES |
| [R007](runs/R007.json) | Find jobs meeting explicit pay and working-arrangement requirements | N02, N03 | R003, R006 | SPECIFIED_PENDING_GATES |
| [R008](runs/R008.json) | Hide unwanted employers or repeated postings and undo | N02, N03 | R004, R006 | SPECIFIED_PENDING_GATES |
| [R009](runs/R009.json) | Save a query and receive an in-app alert for newly matching real openings | N02, N05 | R004, R008 | SPECIFIED_PENDING_GATES |
| [R010](runs/R010.json) | Open Home and navigate to Jobs/Applications promptly even with stalled discovery/AI | N01, N02 | R002, R003, R004 | SPECIFIED_PENDING_GATES |
| [R011](runs/R011.json) | Complete one approved real supported employer form to review using Chrome companion | N04, N05, N14 | — | SPECIFIED_PENDING_GATES |
| [R012](runs/R012.json) | Complete the same review-ready case via existing visible Playwright executor | N04, N14 | R011 | SPECIFIED_PENDING_GATES |
| [R013](runs/R013.json) | Reconcile an independently authorized actual employer submission without duplicate sends | N04, N05, N14 | R011 | SPEC_REQUIRED |
| [R014](runs/R014.json) | See real application status and create a private follow-up reminder | N05, N04 | — | SPECIFIED_PENDING_GATES |

## Wave B — Professional identity and social network

| Run | User outcome | Needs | Depends on | Status |
|---|---|---|---|---|
| [R015](runs/R015.json) | Create and edit a separate professional identity and preview it privately | N06, N14 | — | SPECIFIED_PENDING_GATES |
| [R016](runs/R016.json) | Deliberately publish profile to signed-in pilot members, withdraw it and report/block abuse | N06, N14 | R015 | SPECIFIED_PENDING_GATES |
| [R017](runs/R017.json) | Publish one real project as professional evidence without sharing private applicant data | N06, N12, N14 | R016 | SPECIFIED_PENDING_GATES |
| [R018](runs/R018.json) | Find opted-in professionals by handle/name and open their profile | N06, N08, N14 | R016 | SPECIFIED_PENDING_GATES |
| [R019](runs/R019.json) | Follow or unfollow a consenting visible professional | N08, N14 | R016 | SPEC_REQUIRED |
| [R020](runs/R020.json) | Create, publish, edit and delete an actual professional text update | N07, N06, N14 | R016 | SPEC_REQUIRED |
| [R021](runs/R021.json) | Read a paginated chronological feed of followed members | N07, N08, N01 | R019, R020 | SPEC_REQUIRED |
| [R022](runs/R022.json) | Appreciate or undo appreciation of a visible post | N07, N08 | R021 | SPEC_REQUIRED |
| [R023](runs/R023.json) | Hold a useful moderated discussion on a post | N07, N08, N14 | R021 | SPEC_REQUIRED |
| [R024](runs/R024.json) | Privately bookmark and revisit useful professional content | N07, N12 | R021 | SPEC_REQUIRED |
| [R025](runs/R025.json) | Exchange real private messages with a mutual connection and report/block abuse | N09, N08, N14 | R019, R016 | SPEC_REQUIRED |
| [R026](runs/R026.json) | Know about actual incoming private messages without repeated refresh | N09, N08, N05 | R025 | SPEC_REQUIRED |
| [R027](runs/R027.json) | Hide an unwanted post or mute an author and restore it | N07, N14 | R021 | SPEC_REQUIRED |
| [R028](runs/R028.json) | Follow a professional topic and browse relevant posts | N07, N12 | R021, R027 | SPEC_REQUIRED |
| [R029](runs/R029.json) | Choose a professional avatar and remove it | N06, N01, N14 | R016 | SPEC_REQUIRED |
| [R030](runs/R030.json) | Attach a deliberately shared image to a portfolio project | N06, N12, N01 | R017, R029 | SPEC_REQUIRED |
| [R031](runs/R031.json) | Share a stable internal link to an intentionally visible post or project | N07, N06, N08 | R020, R017 | SPEC_REQUIRED |
| [R032](runs/R032.json) | Open a real content-first professional Home while keeping Jobs and Apply accessible | N01, N07, N12 | R021, R001 | SPEC_REQUIRED |
| [R074](runs/R074.json) | Publish a professional image with an existing text post and accessible description | N07, N06, N01 | R020, R029 | SPEC_REQUIRED |
| [R075](runs/R075.json) | Receive a real in-app notification of a comment on own post | N07, N08, N09 | R023, R026 | SPEC_REQUIRED |

## Wave C — Companies and recruitment

| Run | User outcome | Needs | Depends on | Status |
|---|---|---|---|---|
| [R033](runs/R033.json) | A verified employer creates an editable company page with truthful verification status | N10, N03, N14 | R016 | SPEC_REQUIRED |
| [R034](runs/R034.json) | Publish, edit and close a native job as a verified employer | N10, N03, N02 | R033, R003, R006 | SPEC_REQUIRED |
| [R035](runs/R035.json) | Candidate explicitly sends a reviewed current application packet to a verified company's in-app hiring inbox | N04, N10, N14 | R034 | SPEC_REQUIRED |
| [R036](runs/R036.json) | Employer records candidate-visible application status and candidate sees it accurately | N05, N10, N14 | R035 | SPEC_REQUIRED |
| [R037](runs/R037.json) | An authorized company publishes and withdraws a professional update | N07, N10, N14 | R033, R020 | SPEC_REQUIRED |
| [R038](runs/R038.json) | Follow verified companies and see their updates in Following | N07, N08, N10 | R037, R021 | SPEC_REQUIRED |
| [R039](runs/R039.json) | Invite and revoke a named teammate's limited recruiting access | N10, N14 | R033, R035 | SPEC_REQUIRED |
| [R040](runs/R040.json) | Control whether verified recruiters may request contact about work | N08, N09, N14 | R025, R033 | SPEC_REQUIRED |
| [R041](runs/R041.json) | Request a specific professional introduction or referral consensually | N08, N09, N10 | R019, R025 | SPEC_REQUIRED |
| [R042](runs/R042.json) | Agree an interview time in-app with an actual employer | N05, N10, N09 | R036 | SPEC_REQUIRED |
| [R043](runs/R043.json) | Organize received applications manually by explicit workflow stage | N10, N14 | R039, R036 | SPEC_REQUIRED |
| [R044](runs/R044.json) | Search jobs, visible people, companies and posts from one purposeful entry point | N01, N02, N06, N07, N10 | R018, R021, R034 | SPEC_REQUIRED |

## Wave D — Intelligence and career retention

| Run | User outcome | Needs | Depends on | Status |
|---|---|---|---|---|
| [R045](runs/R045.json) | Get an editable professional headline or project description suggestion from selected facts | N06, N11, N14 | R017 | SPEC_REQUIRED |
| [R046](runs/R046.json) | Set a career goal and receive a factual actionable private plan | N11, N12, N04 | — | SPEC_REQUIRED |
| [R047](runs/R047.json) | Receive an opt-in bounded digest of relevant new opportunities | N11, N02, N12 | R046, R009 | SPEC_REQUIRED |
| [R048](runs/R048.json) | Draft a meaningful professional post with AI and retain full human publishing control | N07, N11, N14 | R020, R045 | SPEC_REQUIRED |
| [R049](runs/R049.json) | Understand why a job matches and which stated requirements remain unknown | N02, N11, N04 | R004 | SPEC_REQUIRED |
| [R050](runs/R050.json) | Practice one job-specific interview with feedback grounded in the posting and chosen facts | N11, N12 | R049 | SPEC_REQUIRED |
| [R051](runs/R051.json) | Discover and save a relevant learning resource for a stated skill gap | N12, N11 | R049 | SPEC_REQUIRED |
| [R052](runs/R052.json) | Request a specific skill/project attestation and distinguish it from self-asserted claims | N06, N10, N14 | R017, R019 | SPEC_REQUIRED |
| [R053](runs/R053.json) | Choose an explained relevant feed while retaining chronological Following | N07, N11, N14 | R028, R027, R021 | SPEC_REQUIRED |
| [R054](runs/R054.json) | Review own career progress and choose next action from actual recorded outcomes | N05, N11, N12, N15 | R014, R046 | SPEC_REQUIRED |
| [R055](runs/R055.json) | Request a usable export of own social data and see deletion controls | N14, N06, N09 | R025, R020 | SPEC_REQUIRED |

## Wave E — Work ecosystem

| Run | User outcome | Needs | Depends on | Status |
|---|---|---|---|---|
| [R056](runs/R056.json) | Employer requests a paid pilot plan and sees an actual service entitlement | N15, N10 | R036, R043 | SPEC_REQUIRED |
| [R057](runs/R057.json) | Manage an approved employer subscription and cancellation with truthful billing state | N15, N10 | R056 | SPEC_REQUIRED |
| [R058](runs/R058.json) | Publish and discover a legitimate scoped freelance opportunity | N13, N02, N10 | R034, R033 | SPEC_REQUIRED |
| [R059](runs/R059.json) | Send an explicit proposal for a freelance project and track response | N13, N09, N14 | R058, R035 | SPEC_REQUIRED |
| [R060](runs/R060.json) | Post a professional collaboration request and accept a genuine interested response | N12, N13, N08 | R020, R025, R017 | SPEC_REQUIRED |
| [R061](runs/R061.json) | Join a moderated professional community and participate in its real discussion | N07, N08, N12, N14 | R023, R026, R028 | SPEC_REQUIRED |
| [R062](runs/R062.json) | Create or RSVP to a real professional event in an authorized community | N12, N08, N13 | R061, R026 | SPEC_REQUIRED |
| [R063](runs/R063.json) | Publish a structured professional article with reliable readable layout | N07, N06, N12 | R020, R030 | SPEC_REQUIRED |
| [R064](runs/R064.json) | Switch the supported professional interface between Finnish and English | N16, N07, N02 | R044, R020 | SPEC_REQUIRED |
| [R073](runs/R073.json) | Read an explicitly requested labelled Finnish or English translation of a visible post | N16, N07, N11 | R064, R020 | SPEC_REQUIRED |

## Wave F — Scaling and broader capabilities

| Run | User outcome | Needs | Depends on | Status |
|---|---|---|---|---|
| [R065](runs/R065.json) | Share a bounded professional demo clip with accessible playback | N06, N07, N01, N14 | R074 | SPEC_REQUIRED |
| [R066](runs/R066.json) | Complete an observable release without confusing silent backup or risking existing service | N01, N14 | — | SPEC_REQUIRED |
| [R067](runs/R067.json) | Find real new vacancies from one additional authorized source | N02, N03 | R006, R003 | SPEC_REQUIRED |
| [R068](runs/R068.json) | Install a lightweight mobile web app and reopen the same functional route | N01, N16 | R010 | SPEC_REQUIRED |
| [R069](runs/R069.json) | Receive new messages promptly without wasteful polling | N09, N01 | R025 | SPEC_REQUIRED |
| [R070](runs/R070.json) | Complete one useful localized job discovery/application journey in a second approved market | N16, N02, N10 | R064, R067, R036 | SPEC_REQUIRED |
| [R071](runs/R071.json) | Help authorized recruiter review factual applicant-provided evidence without automated hiring decisions | N10, N11, N14 | R043, R052, R054 | SPEC_REQUIRED |
| [R072](runs/R072.json) | Keep useful job and feed navigation fast as genuine usage grows | N01, N02, N07, N15 | R010, R021 | SPEC_REQUIRED |

# Detailed run cards

## R001 — Open a coherent white-first workspace and retain the user's chosen dark theme
**Module:** design-shell · **Need:** N01, N16 · **Dependencies:** None · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Saved smartploy-ui-theme-v1 = light/dark/absent; storage denied; existing session/theme bootstrap.
**Outputs:** White default on absence, persisted choice retained, one selected real navigation, consistent tokens.
**Contract/reuse:** D1 theme initialSmartployTheme + HTML bootstrap and existing style cascade; inspect theme tests and change only needed selectors. Donors: D1, D8 (see SOURCES.md).

**Implementation sequence**
1. Audit theme bootstrap and current CSS cascade
2. switch only first-visit default to light and consolidate neutral shell tokens with actual active state and link contrast
3. keep real navigation and task intact

**Acceptance**
- Fresh storage renders white canvas before React hydration
- saved dark survives reload and cross-tab change
- exactly one aria-current page, keyboard sidebar and readable controls at 320/390/1440

**Negative tests**
- Blocked localStorage does not crash
- no inaccessible text, flash, hidden Stop/Review or forced theme reset

**Focused tests:** `cd web && npm run test -- src/theme.test.tsx src/App.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** No new social tab, redesign of application executor, new dependency or blanket dark-mode removal.
**Handoff:** `R001` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R001.json`](runs/R001.json).

## R002 — Browse and inspect a real job without losing the results list
**Module:** jobs-browser · **Need:** N01, N02, N04 · **Dependencies:** R001 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Existing SearchJobCard[] including canonical_key, current/source fields, selected key, existing filters; 75 synthetic rows, keyboard and mobile.
**Outputs:** Exact selected detail and currently available apply/source actions (canonical save added in R005); preserved search and back; no raw profile fields.
**Contract/reuse:** D1 JobCard, D2 get_job, D4 startApplyFlow; choose allowlisted detail projection rather than dumping whole candidate object. Existing 30-card cap preserved until paging; no placeholder Save button before R005. Donors: D1, D2, D4 (see SOURCES.md).

**Implementation sequence**
1. Reuse existing SearchResultsPanel and exact canonical key
2. Introduce compact selectable rows and selected detail using existing allowlisted job fields or safe detail fetch
3. Preserve current filter, scroll, mobile back and existing Manual/Assisted/AutoApply callbacks via one primary Apply menu; only show currently functional source actions, canonical Save is R005.

**Acceptance**
- Given 75 jobs select item 42 after Load more, detail shows exact title/company/key/source and returns to same list/scroll
- select Assisted and existing flow receives key 42
- keyboard and mobile list-detail-back work

**Negative tests**
- Stale listing or unsafe URL cannot initiate AutoApply
- late detail from previous selection/account discarded
- loading/retry/no matches visible
- no missing CV bypass

**Focused tests:** `cd web && npm run test -- src/SearchResultsPanel.test.tsx src/App.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** Do not change score semantics or submit actions; first run may retain bounded DOM and existing payload until R003/R004.
**Handoff:** `R002` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R002.json`](runs/R002.json).

## R003 — Search all current general vacancies with bounded server-side pages
**Module:** jobs-query · **Need:** N01, N02 · **Dependencies:** R002 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Proposed GET /api/v1/job-discovery?mode=general&query=&location=&sector=&limit=25&cursor=; max query 120, limit 1..50, cursor opaque/versioned, explicit general mode. Fixture 1200 + retired rows.
**Outputs:** {items:[SearchJobCard], next_cursor|null, has_more, optional exact count only if measured, mode:general, external_actions_authorized:false}; stable ordering and strict current/source scope.
**Contract/reuse:** Reuse current _job_card and paged CV matching contract; freeze query/index on actual schema/EXPLAIN; no new DB service. Compatibility for legacy /search-results. Donors: D2, D1, D5 (see SOURCES.md).

**Implementation sequence**
1. Inspect existing storage/query plans and paged CV matching
2. add general query contract default 25 max 50 with keyword/location/sector and stable ordering, database filtering and bounded projection
3. switch general Jobs route to cursor query and load-more, cancel stale reads
4. keep legacy API for callers

**Acceptance**
- Synthetic 1200 current rows plus retired rows: unique 25-row pages, filter applied before slicing, job 1199 can be found
- stable equal timestamps tie by canonical key
- <=50 items response, exact selected job retained

**Negative tests**
- Reject limit 0/51, malformed cursor/overlong query
- changed query invalidates prior cursor
- expired/private saved jobs not leaked
- no profile ranking in General

**Focused tests:** `pytest -q tests/test_storage_postgres.py tests/test_search_preferences.py tests/test_api.py; cd web && npm run test -- src/SearchResultsPanel.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** No full-table payload on General UI; do not claim no scan until EXPLAIN verifies; additive endpoint compatibility.
**Handoff:** `R003` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R003.json`](runs/R003.json).

## R004 — Receive paged personalized matches without blocking Home
**Module:** jobs-query · **Need:** N01, N02, N11 · **Dependencies:** R003 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Existing preference revision, mode personalized, recommended/broader lane, query and cursor, 1..50 limit; fixture tied scores, 1200 records.
**Outputs:** Bounded SearchJobCard items, explanation/unknown/mismatch fields, cursor revision, real count/unknown; no rank on Home critical path.
**Contract/reuse:** Reuse search_jobs scoring and _published_order; agree snapshot/version invalidation and server-side ranking projection; retain original API and CV match lane. Donors: D2, D1, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse original search_jobs ranking and preferences revision, bounded recommended/broader projections and snapshot/cursor
2. query/rank entire eligible set once per snapshot not per card, verify score parity on fixtures
3. load on Jobs or independent recommendation panel, reset when criteria changes

**Acceptance**
- 1200-row mixed role fixture: top/broader order and reasons match legacy scorer, page 25, no duplicates, change criteria invalidates old results
- stalled search leaves CV task usable

**Negative tests**
- Unknown experience not verified
- same-email switch clears pages and cache
- no global private query cache
- no stale results used for external action

**Focused tests:** `pytest -q tests/test_search_preferences.py tests/test_api.py; cd web && npm run test -- src/App.test.tsx src/SearchResultsPanel.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** Preserve existing CV-specific endpoint and AutoDraft scoring; no external recommendation engine.
**Handoff:** `R004` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R004.json`](runs/R004.json).

## R005 — Save and reopen a specific listing privately
**Module:** saved-jobs · **Need:** N02, N05 · **Dependencies:** R002 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Verified initiating user, canonical current job key J1, existing private bookmark; save/remove expected revision or idempotency key.
**Outputs:** Owner-only saved item; unique canonical key per owner, current/stale status and exact link.
**Contract/reuse:** Inspect private_saved_jobs.py and existing manual bookmark schema; choose compatible addition, retain manually entered private jobs. Donors: D3, D2, D5 (see SOURCES.md).

**Implementation sequence**
1. Inspect private_saved_jobs repository
2. add canonical-key bookmark semantics if missing while retaining manual bookmark type
3. Save/Unsave in detail and private Saved view with durable state and explicit retired status

**Acceptance**
- A saves current key J1 twice, sees exactly one saved item after reload, opens same job, removes it
- B has no A bookmark

**Negative tests**
- No private link becomes public
- stale listing shows unavailable
- duplicate request idempotent and cross-account denied

**Focused tests:** `pytest -q tests/test_private_saved_jobs.py; cd web && npm run test -- src/App.test.tsx src/SearchResultsPanel.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** Preserve existing manual private URLs and provenance; no public bookmark or automatic application.
**Handoff:** `R005` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R005.json`](runs/R005.json).

## R006 — Recognize duplicates, old ads and current source observations
**Module:** job-trust · **Need:** N02, N03 · **Dependencies:** R003 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Canonical source observation: source ID, provider external ID, observed_at, published_at optional, status/expiry; two equal titles distinct IDs.
**Outputs:** One exact-source deduped listing with observed publication/last checked separate, unknown/closed labels and original source evidence.
**Contract/reuse:** Reuse canonical identity and source policy in domain/storage; avoid broad fuzzy merging; require exact IDs or reviewed mapping. Donors: D2, D4 (see SOURCES.md).

**Implementation sequence**
1. Review existing canonical matching and observation fields
2. show source published/first seen/last checked/expiry distinctly
3. merge only proven same employer posting ID/source mapping, keep evidence history and show closed or unknown state

**Acceptance**
- Same source external ID repeated yields one card with two observations
- unrelated equal-title jobs stay distinct
- missing posted date shows unknown, stale source not fresh

**Negative tests**
- Unverified job not labelled verified/closed without evidence
- expired job cannot enter automatic flow
- no raw source secrets

**Focused tests:** `pytest -q tests/test_storage_postgres.py tests/test_dashboard_metadata.py; cd web && npm run test -- src/SearchResultsPanel.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** No speculative fuzzy merge or unauthorized employer fetch; report stale separately from scam.
**Handoff:** `R006` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R006.json`](runs/R006.json).

## R007 — Find jobs meeting explicit pay and working-arrangement requirements
**Module:** job-filters · **Need:** N02, N03 · **Dependencies:** R003, R006 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Published numeric min/max (nullable), ISO currency, period enum hourly/monthly/yearly, work_mode enum, user threshold; sample 3000-4000 EUR/mo, 20 EUR/h, unknown.
**Outputs:** Only comparable range filter; unknown explicitly selectable, labels exact period and source.
**Contract/reuse:** Map source fields only where actual source supplies them, no guesses; freeze missing/interval semantics and index. Donors: D2, D1 (see SOURCES.md).

**Implementation sequence**
1. Map published pay min/max/currency/period and work mode with unknown preserved
2. add actual server filters and compact detail labels
3. expose unknown-pay option and reset

**Acceptance**
- Fixture EUR monthly 3000-4000, hourly 20, missing pay and remote/hybrid: monthly threshold filters only comparable values with explicit unknown toggle
- all arrangements reset correctly

**Negative tests**
- No guessed salary, no mixing units or inferring remote
- unsupported currency/period reported unknown

**Focused tests:** `pytest -q tests/test_search_preferences.py tests/test_storage_postgres.py; cd web && npm run test -- src/SearchResultsPanel.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** No salary prediction/negotiation automation; no filtering on protected traits.
**Handoff:** `R007` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R007.json`](runs/R007.json).

## R008 — Hide unwanted employers or repeated postings and undo
**Module:** job-filters · **Need:** N02, N03 · **Dependencies:** R004, R006 · **State:** SPECIFIED_PENDING_GATES · **Size:** S · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Owner and exact canonical key or stable reviewed employer identity, preference revision, add/remove; A/B synthetic users.
**Outputs:** Private exclusion list and filtered query across complete pages, undo, no shared catalog mutation.
**Contract/reuse:** Reuse search preference revise and conflict semantics; avoid guessed company grouping. Donors: D2, D5 (see SOURCES.md).

**Implementation sequence**
1. Add owner-scoped exact canonical employer/post exclusion using current preferences
2. apply before both general and personalized page
3. provide hidden list and undo with revision guards

**Acceptance**
- A hides J1/company C, refresh and next page exclude them
- undo restores eligible results
- B unaffected

**Negative tests**
- No global deletion
- no fuzzy company exclusion without explicit label
- stale save conflict handled

**Focused tests:** `pytest -q tests/test_search_preferences.py tests/test_api.py; cd web && npm run test -- src/SearchResultsPanel.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** No external outreach or recruiter blacklists; owner preference only.
**Handoff:** `R008` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R008.json`](runs/R008.json).

## R009 — Save a query and receive an in-app alert for newly matching real openings
**Module:** job-alerts · **Need:** N02, N05 · **Dependencies:** R004, R008 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Saved query revision, explicit enabled flag, synthetic worker new/old canonical keys, signed-in owner.
**Outputs:** One durable owner alert per new matching key/query, read/open and disable; truthful worker state.
**Contract/reuse:** Use current worker task registry and cadence; per-account idempotency and no body in logs. Donors: D2, D9, D5 (see SOURCES.md).

**Implementation sequence**
1. Persist explicit saved query and alert opt-in with revision
2. reuse worker scheduler for bounded owner-scoped new canonical matches, deduplicate alerts
3. show alerts list, open job, disable

**Acceptance**
- Saved search Data Engineer Finland finds new J2 once after worker cycle, old J1 not re-alerted
- unsubscribe stops subsequent events

**Negative tests**
- No email/push without later consent
- stale/retired not alert
- cross-account and retry dedupe

**Focused tests:** `pytest -q tests/test_job_alerts.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** In-app only; worker registration and real scheduled run verified; no speculative generic notification framework.
**Handoff:** `R009` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R009.json`](runs/R009.json).

## R010 — Open Home and navigate to Jobs/Applications promptly even with stalled discovery/AI
**Module:** performance · **Need:** N01, N02 · **Dependencies:** R002, R003, R004 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Same device/network, current main baseline and candidate, 1200 or measured synthetic rows; stalled 10s job/AI request, A/B sessions.
**Outputs:** Before/after p50/p75/p95 time to usable task, initial payload/JS transfer/request count; independently usable routes, correct account.
**Contract/reuse:** Inspect existing PR353 guards, app bootstrap and CI. Profile before selective route split; no unconditional new dependency. Freeze reproducible benchmark command and target at readiness. Donors: D1, D2, D5, D10 (see SOURCES.md).

**Implementation sequence**
1. Capture baseline cold/warm request timings with synthetic production-sized fixture and exact signed-in release
2. route-lazy heavy modules and defer optional reads, dedupe account-scoped in-flight requests using existing guards
3. test controlled delays, bundle and payload budgets

**Acceptance**
- Stall search/AI 10s
- Home and saved CV usable, Jobs route loads independently with explicit loading
- 25-row initial page
- report p50/p75/p95 and JS bytes before/after
- target <=2s p75 controlled usable task

**Negative tests**
- Account flip/cancel discards private data
- unknown CV stays gated
- no hidden errors, duplicate save or private CDN cache

**Focused tests:** `cd web && npm run test -- src/App.test.tsx && npm run build && npm run test:e2e -- --grep 'PERF'` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** Measure rather than rewrite in Rust or add Redis; benchmark budget and environment pinned before claim.
**Handoff:** `R010` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R010.json`](runs/R010.json).

## R011 — Complete one approved real supported employer form to review using Chrome companion
**Module:** autoapply-extension · **Need:** N04, N05, N14 · **Dependencies:** None · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** AUTHORIZED_REAL_FORM_REVIEW

**Inputs:** One exact authorized supported live job, verified applicant, current CV/letter revision/hashes, approved ordinary answers, separate upload approval, test employer fixture.
**Outputs:** Observed real field values/required uploads/unknown prompt/pause and review-ready evidence; NOT submitted; safe manual fallback.
**Contract/reuse:** D4 V4 2026-11-13 directive and original companion actions; select one exact real form with authority; fix smallest failure rather than new framework. Donors: D4, D5, D10 (see SOURCES.md).

**Implementation sequence**
1. Reconcile V4 live/source and one owner-authorized exact vacancy
2. reuse profile answers, revisioned CV/letter, four exports and reviewed browser packet
3. inspect supported actual form, fill safe approved values and attach exact current PDFs/letter as applicable, prompt for changed/unknown question, pause and observe review-ready state
4. fix only first failed step and verify

**Acceptance**
- Synthetic real Chromium + actual authorized supported form: exact current CV/letter hashes, visible upload acknowledgment, approved ordinary answer, new question prompt, durable case after pause/resume
- record no send

**Negative tests**
- Wrong origin/job, stale packet, missing/changed or protected answer, CAPTCHA, unavailable upload stop
- no blind retry or employer submission

**Focused tests:** `pytest -q tests/test_autoapply_e2e_contract.py tests/test_browser_handoff.py; cd web && npm run test:e2e` (verify on pinned base; full CI required).
**Risk/release:** One authorized real supported employer form to review; no final send. Synthetic contract/browser plus observed real review, otherwise FIELD_VALIDATION_BLOCKED.
**Excluded:** Exact real form-to-review is mandatory for FIELD_VALIDATED, independent final send never authorized by this card; use existing supported site/permissions and preserve V4.
**Handoff:** `R011` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R011.json`](runs/R011.json).

## R012 — Complete the same review-ready case via existing visible Playwright executor
**Module:** autoapply-playwright · **Need:** N04, N14 · **Dependencies:** R011 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** AUTHORIZED_REAL_FORM_REVIEW

**Inputs:** Same reviewed packet/case, visible authorized Playwright session, same fixture corpus and exact supported real target.
**Outputs:** Observed matching field/upload and review-ready, safe resume; compare extension vs Playwright separately.
**Contract/reuse:** D4 existing obumbrowser_handoff, inspected prior branch leads #315-337; authorized sibling code pinned before copy. Donors: D4, D5 (see SOURCES.md).

**Implementation sequence**
1. Inspect existing ObumBrowser/Playwright and V4 corpus
2. use same case/packet/observed field and upload tests, close minimal unsupported approved control
3. verify user can watch, pause, reconnect and review on authorized real form

**Acceptance**
- Same allowed job or approved equivalent fixture and live path: correct text/options/documents, exact evidence, disconnect/resume re-observes
- extension parity fixture

**Negative tests**
- Unknown controls/manual login stop
- no background impersonation or bypass
- cannot restore stale case or send

**Focused tests:** `pytest -q tests/test_autoapply_e2e_contract.py tests/test_browser_handoff.py; cd web && npm run test:e2e` (verify on pinned base; full CI required).
**Risk/release:** One authorized real supported employer form to review; no final send. Synthetic contract/browser plus observed real review, otherwise FIELD_VALIDATION_BLOCKED.
**Excluded:** No competing executor; if external access unavailable mark field validation blocked, do not claim live employer success.
**Handoff:** `R012` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R012.json`](runs/R012.json).

## R013 — Reconcile an independently authorized actual employer submission without duplicate sends
**Module:** application-receipt · **Need:** N04, N05, N14 · **Dependencies:** R011 · **State:** SPEC_REQUIRED · **Size:** L · **Mode:** LIVE_GATED

**Inputs:** Separate independent employer authority, explicit current applicant final approval, current exact-job packet and one-use claim; synthetic lost response fixture.
**Outputs:** One observed reference-bearing receipt or explicit unknown + reconciliation; no retry or inflated submitted count.
**Contract/reuse:** Existing V4 final-action/claim/review/receipt contract; never let roadmap approval stand in for consent. Donors: D4, D5 (see SOURCES.md).

**Implementation sequence**
1. Review original V4 final action rights, user intent/packet and one-use claim
2. test wrong/stale/revoked/uncertain cases first
3. only on separate current exact employer permission + explicit user final approval perform approved path and reconcile observed reference or unknown
4. preserve receipt/history

**Acceptance**
- Two repeated attempts on synthetic fixture issue at most one external action
- lost response becomes unknown and requires reconciliation
- only observed reference counted submitted

**Negative tests**
- No permission or ambiguous receipt -> blocked/unknown
- no CAPTCHA bypass, hidden send, auto-resubmit or fabricated confirmation

**Focused tests:** `pytest -q tests/test_autoapply_e2e_contract.py tests/test_browser_attempt_lock_contract.py` (verify on pinned base; full CI required).
**Risk/release:** Separate explicit operational/legal/vendor/employer authority appropriate to this exact action; fail closed. No LIVE_VERIFIED or FIELD_VALIDATED without actual evidence.
**Excluded:** External action gate independent of roadmap approval. Split if necessary; synthetic evidence is not actual employer receipt.
**Handoff:** `R013` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R013.json`](runs/R013.json).

## R014 — See real application status and create a private follow-up reminder
**Module:** application-tracker · **Need:** N05, N04 · **Dependencies:** None · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Owner case id, source-tagged observed or self-reported status, user-entered ISO date and reminder action.
**Outputs:** Durable private status timeline and one reminder completion, no external communication.
**Contract/reuse:** Reuse application_agents/application_followups; test status semantics, actual live user path. Donors: D4, D5, D9 (see SOURCES.md).

**Implementation sequence**
1. Reuse application workspace/agent and followup store
2. show distinct draft/review/submitted observed or self-reported/unknown and user-entered next follow-up
3. persist reminder, mark complete, link exact case

**Acceptance**
- Draft stays not sent
- observed receipt displays proof state
- user sets reminder date and completes it after reload
- missing response remains unknown

**Negative tests**
- No inferred employer reply, no email access/send, wrong owner denied, reminder date invalid handled

**Focused tests:** `pytest -q tests/test_application_followups.py tests/test_autoapply_e2e_contract.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** Do not treat user-entered status as verified receipt; no new outbound integration.
**Handoff:** `R014` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R014.json`](runs/R014.json).

## R015 — Create and edit a separate professional identity and preview it privately
**Module:** social-profile · **Need:** N06, N14 · **Dependencies:** None · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** Proposed owner /social/profile GET/PUT/DELETE, handle normalized 3-24 chars ^[a-z][a-z0-9_]{2,23}$, name 2-60, headline <=120, bio <=1000, expected revision; all plain text.
**Outputs:** Owner-only preview/private record with revision and timestamps, no user_id/email/CV in future viewer DTO.
**Contract/reuse:** D6 save_profile/clean_handle/clean_name and profile part of migration 031; split out only profile table and keep existing current identity + erasure. No other tables. Donors: D6, D5, D1 (see SOURCES.md).

**Implementation sequence**
1. Extract only profile validation/save/owner read from D6, reserve migration centrally
2. create owner-only handle/display name/headline/bio with private default and revision
3. show real preview and delete
4. update erasure and account switch tests

**Acceptance**
- A saves handle data_eng and display name, headline, reload shows identical profile
- edit revision and preview
- delete removes own profile
- B cannot read it

**Negative tests**
- Duplicate/case-equivalent handle 409, invalid chars/overlength 422, stale revision, same-email B cannot see A
- no email/CV or private profile import

**Focused tests:** `pytest -q tests/test_social_network.py tests/test_identity_postgres.py tests/test_account_erasure_postgres.py; cd web && npm run test -- src/ProfessionalProfile.test.tsx && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** No follow/DM tables yet, no default public profile, no social indexing or automatic copy of CV. Proposed handle regex from D6: ^[a-z][a-z0-9_]{2,23}$; display 2-60, headline <=120, bio <=1000 plain text.
**Handoff:** `R015` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R015.json`](runs/R015.json).

## R016 — Deliberately publish profile to signed-in pilot members, withdraw it and report/block abuse
**Module:** social-trust · **Need:** N06, N14 · **Dependencies:** R015 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** A/B/C invited verified accounts, explicit member-visible boolean/expected revision, exact handle, reason enum/<=500 note, named operator stable ID.
**Outputs:** Allowlisted profile DTO only when visible and not blocked; block/report receipt, authorized operator disposition/appeal contact, withdraw removes access.
**Contract/reuse:** D6 lookup/block, D7 report and operator guard; freeze privacy retention and moderation process; no broad profile list yet. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Adapt D6 exact handle lookup/block and D7 restricted report workflow to profiles
2. add explicit audience preview/publish/withdraw and server permission
3. real report receipt, operator review/action/appeal contact, block
4. approve retention/erasure and named moderator coverage before exposure

**Acceptance**
- A opts in and B exact-handle lookup sees only approved public fields
- B blocks/reports A, operator sees minimal authorized report and records disposition
- A withdraws and C gets not found

**Negative tests**
- Private/blocked/deactivated profile cannot be fetched/search-indexed
- no raw CV/login email, stranger/operator role denial, XSS, rate-limit and races
- absence of moderation prevents rollout

**Focused tests:** `pytest -q tests/test_social_network.py tests/test_social_reports.py tests/test_identity_postgres.py tests/test_account_erasure_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Member-only, invited cohort; no public indexing, no messaging, no unused follow table; operational legal/data rights gate must pass. Split profile exposure and safety only as private test slices if too broad.
**Handoff:** `R016` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R016.json`](runs/R016.json).

## R017 — Publish one real project as professional evidence without sharing private applicant data
**Module:** portfolio · **Need:** N06, N12, N14 · **Dependencies:** R016 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Owner and project title 1..120, description 1..2000, role <=120, up to 10 skill tags, optional validated HTTPS URL, revision and audience.
**Outputs:** Project DTO with self-asserted label, visible only after deliberate publish; edit/delete, safe link and report.
**Contract/reuse:** Adapt profile visibility and owner data store, no CV extraction; exact input constraints frozen at READY. Donors: D5, D6, D7 (see SOURCES.md).

**Implementation sequence**
1. Add owner-scoped project title/description/role/skills/optional safe HTTPS reference and explicit visibility
2. render on profile with self-asserted label, edit/delete and report reuse
3. preview before publish

**Acceptance**
- A adds Data Quality Pipeline with 3 skills and safe link
- B sees it only after publish
- edit updates and delete removes it everywhere

**Negative tests**
- Unsafe URL/script, private project/blocked viewer rejected, no automatic verified skill claim or raw CV attachment

**Focused tests:** `pytest -q tests/test_social_portfolio.py tests/test_account_erasure_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Text and link only; media later; no unauthorized third-party project/credential verification.
**Handoff:** `R017` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R017.json`](runs/R017.json).

## R018 — Find opted-in professionals by handle/name and open their profile
**Module:** people-discovery · **Need:** N06, N08, N14 · **Dependencies:** R016 · **State:** SPECIFIED_PENDING_GATES · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Member-only query 2..80 chars, explicit name/handle prefix, cursor, default 25 max 50; A/B/C private/blocked test.
**Outputs:** Minimal visible member projection, stable pagination, no email/profile facts, exact profile link.
**Contract/reuse:** D6 exact lookup and D2 cursor principles, DB index/prefix collation review before READY. Donors: D6, D5, D2 (see SOURCES.md).

**Implementation sequence**
1. Reuse D6 exact lookup
2. add bounded opted-in directory projection and index for handle/name, filter blocks/visibility at query and detail, debounce/cancel and show result/empty
3. no exposing login email

**Acceptance**
- A searches data_eng/name prefix and receives at most 25 member results
- open B profile, back keeps query
- C private excluded
- equal names distinct IDs

**Negative tests**
- No enumeration of private/blocked accounts, 422 invalid query/limit, rate cap, no cross-session cached profiles

**Focused tests:** `pytest -q tests/test_social_network.py tests/test_identity_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Do not expose directory outside approved cohort, no email or CV search, no people recommendation yet.
**Handoff:** `R018` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R018.json`](runs/R018.json).

## R019 — Follow or unfollow a consenting visible professional
**Module:** social-graph · **Need:** N08, N14 · **Dependencies:** R016 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Initiating member ID, visible target handle/profile ID, follow/unfollow, relationship revision.
**Outputs:** One unique directed edge or removal, follower/following bounded list and mutual flag.
**Contract/reuse:** Use D6 directional key and transaction with block precedence; no client-supplied actor. Donors: D6, D5 (see SOURCES.md).

**Implementation sequence**
1. Adapt D6 directed follows, exclusive migration and transactional block checks
2. render actual followers/following bounded list and button
3. define mutual relationship truthfully

**Acceptance**
- A follows B, repeated follow yields one edge, B follow-back creates mutual state
- unfollow removes edge
- block removes both

**Negative tests**
- No self follow, hidden/blocked account, spoofed owner or stale race
- no fake counts

**Focused tests:** `pytest -q tests/test_social_network.py tests/test_account_erasure_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No contact imports, forced invitations or DMs yet.
**Handoff:** `R019` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R019.json`](runs/R019.json).

## R020 — Create, publish, edit and delete an actual professional text update
**Module:** posts · **Need:** N07, N06, N14 · **Dependencies:** R016 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Actor, plain text 1..3000, member audience, revision, idempotency key, explicit publish/withdraw.
**Outputs:** Post ID, status, timestamps, authorized body, author projection; edit/delete/reports.
**Contract/reuse:** Store plain text, escape at render, allowlist links; enforce audience/moderation at every read. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Implement owner-authored plain text post with audience/revision and owner timeline
2. explicit publish/preview, edit/delete and member-visible detail
3. extend report/operator coverage to posts and erasure

**Acceptance**
- A creates 120-char update, previews, publishes, B can read if visible, edit revision and delete remove from feed/detail
- report leads to real operator queue

**Negative tests**
- Reject >3000 chars, blank, script, blocked viewer, stale revision, duplicate request
- no AI auto publish

**Focused tests:** `pytest -q tests/test_social_posts.py tests/test_account_erasure_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Plain text and member visibility only, no images/comments/reactions until actual slices. Public content moderation must be staffed.
**Handoff:** `R020` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R020.json`](runs/R020.json).

## R021 — Read a paginated chronological feed of followed members
**Module:** feed · **Need:** N07, N08, N01 · **Dependencies:** R019, R020 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Actor, opaque cursor, limit 20 default/30 max, Following selection, snapshot.
**Outputs:** Chronological authorized posts, next_cursor, has_more.
**Contract/reuse:** Keyset by published_at + post_id; exclude hidden/blocked/deleted at query before limit. Donors: D6, D7, D2 (see SOURCES.md).

**Implementation sequence**
1. Reuse existing graph/author ACL and post projection
2. cursor newest-first (published_at,id), initial 20 max 30
3. render list, load more, explicit empty state and owner actions

**Acceptance**
- A follows B not C
- sees B and own published posts in order across two pages, no duplicate
- unfollow/delete/block removes relevant cards

**Negative tests**
- No private/deleted/moderated content, forged cursor or stale account
- no fake posts, no expensive job/CV reads

**Focused tests:** `pytest -q tests/test_social_feed.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Chronological only, no personalized ranking, no replacement of Home until R032.
**Handoff:** `R021` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R021.json`](runs/R021.json).

## R022 — Appreciate or undo appreciation of a visible post
**Module:** reactions · **Need:** N07, N08 · **Dependencies:** R021 · **State:** SPEC_REQUIRED · **Size:** S · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Actor, visible post ID, appreciate/undo, idempotency key.
**Outputs:** One user reaction, authoritative count and selected state.
**Contract/reuse:** Unique (actor,post); transactional idempotent write, cap spam. Donors: D6, D5, D7 (see SOURCES.md).

**Implementation sequence**
1. Persist unique member/post reaction with server authorization
2. optimistic state reconciled after response
3. expose truthful count and undo

**Acceptance**
- A reacts twice -> count increases once, B sees actual count
- undo returns count and persists

**Negative tests**
- Private/blocked/deleted post and spam rate cap, retry no double reaction

**Focused tests:** `pytest -q tests/test_social_reactions.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** One reaction type initially, no gamification or automated likes.
**Handoff:** `R022` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R022.json`](runs/R022.json).

## R023 — Hold a useful moderated discussion on a post
**Module:** comments · **Need:** N07, N08, N14 · **Dependencies:** R021 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Visible post, actor, plain text <=1000, revision, cursor, report reason.
**Outputs:** Comment ID and body/author/time, page, edit/delete, report reference.
**Contract/reuse:** One-level comments, parent ACL/block check, revision and safe render. Donors: D7, D6, D5 (see SOURCES.md).

**Implementation sequence**
1. Implement bounded plain-text one-level comments with author edit/delete, paged order
2. reuse report/notice and block ACL, accessible composer and reply list

**Acceptance**
- B adds comment on A post, A sees it after refresh, B edits/deletes, valid report becomes operator item

**Negative tests**
- No comments on hidden/deleted posts, XSS, spam, spoofed author, unbounded threads
- operator least privilege

**Focused tests:** `pytest -q tests/test_social_comments.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No automatic comments or public unmoderated exposure; one level, no rich HTML.
**Handoff:** `R023` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R023.json`](runs/R023.json).

## R024 — Privately bookmark and revisit useful professional content
**Module:** post-bookmarks · **Need:** N07, N12 · **Dependencies:** R021 · **State:** SPEC_REQUIRED · **Size:** S · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Actor, visible post ID, save/remove.
**Outputs:** Private list of authorized references; removed items unavailable.
**Contract/reuse:** Unique (owner,post); current visibility checked on dereference. Donors: D3, D5, D6 (see SOURCES.md).

**Implementation sequence**
1. Reuse private saved job pattern
2. add owner-only post bookmark, list and remove
3. dereference current ACL at read

**Acceptance**
- A saves B post then reloads saved view and opens it, remove works
- C cannot see bookmark

**Negative tests**
- Deleted or withdrawn post unavailable without leaking text
- duplicate save idempotent

**Focused tests:** `pytest -q tests/test_social_bookmarks.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No cross-member bookmark counts or recommendations.
**Handoff:** `R024` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R024.json`](runs/R024.json).

## R025 — Exchange real private messages with a mutual connection and report/block abuse
**Module:** messages · **Need:** N09, N08, N14 · **Dependencies:** R019, R016 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Mutual members A/B, body 1..2000 chars, client idempotency token, cursor default 25/max50, report reason.
**Outputs:** Durable message ID, timestamp, sent status or retry, bounded authorized thread, report reference.
**Contract/reuse:** Use D6/D7; 12/min proposed cap subject to policy; block overrides send; restrict moderator report evidence. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Extract D6 send/messages and D7 recipient-only report
2. integrate exact peer authorization, idempotency, bounded paging and 12/min proposed cap, active-view polling
3. real conversation UI with send/retry/report/blocked states and operator handling

**Acceptance**
- A/B mutual follow, A sends msg once, B sees it and replies, refresh retains both
- B reports received msg, operator reviews scoped preview, block stops subsequent send

**Negative tests**
- C cannot access thread, sender cannot report own as received, rate-limit/duplicate/revoked/hidden peer fail closed
- no raw private content logs

**Focused tests:** `pytest -q tests/test_social_network.py tests/test_social_reports.py tests/test_identity_postgres.py tests/test_account_erasure_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Plain text 1-2000 chars, no group chat/media/E2EE/realtime claim. Real two-account pilot and moderator coverage required; separate spec if old donor too broad.
**Handoff:** `R025` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R025.json`](runs/R025.json).

## R026 — Know about actual incoming private messages without repeated refresh
**Module:** notifications · **Need:** N09, N08, N05 · **Dependencies:** R025 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Durable recipient+message ID, read/mute action and cursor.
**Outputs:** One notification per incoming authorized message, unread count and route.
**Contract/reuse:** Unique event key; no raw message text in global notification/cache, recheck ACL. Donors: D6, D7, D9, D5 (see SOURCES.md).

**Implementation sequence**
1. Use durable per-recipient notification events with idempotent message event key, bounded unread/read list and open exact permitted thread
2. Use privacy-safe previews, mark read and mute; discussion notifications are separate R075.

**Acceptance**
- Incoming B DM produces one event for A, unread changes only after read, opens correct thread

**Negative tests**
- No unauthorized recipient, no preview after revoked ACL, no fake count or duplicate retries

**Focused tests:** `pytest -q tests/test_social_notifications.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** In-app only, no push/email until separate opt-in; no global polling on startup.
**Handoff:** `R026` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R026.json`](runs/R026.json).

## R027 — Hide an unwanted post or mute an author and restore it
**Module:** feed-controls · **Need:** N07, N14 · **Dependencies:** R021 · **State:** SPEC_REQUIRED · **Size:** S · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Actor, target post/author ID, hide/mute/remove, cursor revision.
**Outputs:** Private preferences and filtered feed, undo.
**Contract/reuse:** Apply before feed page; owner preference never changes other members' visibility. Donors: D6, D5 (see SOURCES.md).

**Implementation sequence**
1. Persist owner-scoped hide/mute and undo list
2. apply in all feed pages and detail behavior as declared
3. preserve explicit Following and block meaning

**Acceptance**
- A hides J post then reloads and next page excludes it
- mute author excludes their posts, undo restores
- B unaffected

**Negative tests**
- No deletion for other users, blocked not silently unblocked, stale cursor reset

**Focused tests:** `pytest -q tests/test_social_feed.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No inferred sensitive interest or algorithmic ranking.
**Handoff:** `R027` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R027.json`](runs/R027.json).

## R028 — Follow a professional topic and browse relevant posts
**Module:** topics · **Need:** N07, N12 · **Dependencies:** R021, R027 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Normalized topic slug, approved explicit tag on post, follow/remove, cursor.
**Outputs:** Member topic preference and chronological topic result page.
**Contract/reuse:** Cap tags, owner selection, block and audience enforced; not inferred sensitive categories. Donors: D6, D2, D7 (see SOURCES.md).

**Implementation sequence**
1. Add bounded explicit topic tags approved on posts, normalized terms and indexes
2. member chooses topic and views chronological authorized results
3. unfollow/reset

**Acceptance**
- A follows data-engineering, sees tagged B post and no unrelated C post
- remove topic persists
- filter/page stable

**Negative tests**
- Spam tags capped, private/blocked posts excluded, no hidden sensitive classification

**Focused tests:** `pytest -q tests/test_social_topics.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Explicit tags only, no ML ranking or automated topics.
**Handoff:** `R028` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R028.json`](runs/R028.json).

## R029 — Choose a professional avatar and remove it
**Module:** profile-media · **Need:** N06, N01, N14 · **Dependencies:** R016 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Owner, JPEG/PNG/WebP bytes, declared size, explicit publish, alt label.
**Outputs:** Safe stripped thumbnail, authorized asset ID and preview/removal.
**Contract/reuse:** Freeze limits and media processing; MIME sniff, decode/reencode, remove EXIF, ACL and cleanup. Donors: D5, D6 (see SOURCES.md).

**Implementation sequence**
1. Approve storage, limits and scanner
2. accept only bounded decoded JPEG/PNG/WebP with metadata strip and thumbnail, explicit publish/withdraw, ACL and cleanup
3. provide preview/alt label

**Acceptance**
- A uploads image, B sees approved thumbnail only after visibility, delete removes asset/link
- invalidation after withdrawal

**Negative tests**
- Reject oversize, spoofed MIME, SVG/script, EXIF leak, private asset access and report abuse

**Focused tests:** `pytest -q tests/test_social_media.py tests/test_account_erasure_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Storage/scanner/license/retention approval required, no remote URL fetch, CV storage separate.
**Handoff:** `R029` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R029.json`](runs/R029.json).

## R030 — Attach a deliberately shared image to a portfolio project
**Module:** portfolio-media · **Need:** N06, N12, N01 · **Dependencies:** R017, R029 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Project ID, approved owner image asset ID, alt text, revision.
**Outputs:** Updated project with image/alt and removal state.
**Contract/reuse:** Reuse R029 validated media, exact owner binding and visibility; no arbitrary links. Donors: D5, D6, D7 (see SOURCES.md).

**Implementation sequence**
1. Reuse approved media service and ownership
2. attach one image with alt text and preview, render aspect-ratio thumbnail/lazy load and remove
3. maintain report/ACL cleanup

**Acceptance**
- A attaches diagram to project, B sees rendered alt/thumbnail, owner removes it and old access fails

**Negative tests**
- No raw CV/doc sharing, XSS, cross-owner media claim, private/withdrawn image leak

**Focused tests:** `pytest -q tests/test_social_media.py tests/test_social_portfolio.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** One bounded image; no video/file arbitrary uploads.
**Handoff:** `R030` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R030.json`](runs/R030.json).

## R031 — Share a stable internal link to an intentionally visible post or project
**Module:** share-link · **Need:** N07, N06, N08 · **Dependencies:** R020, R017 · **State:** SPEC_REQUIRED · **Size:** S · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Stable authorized post/project ID, same-origin return route.
**Outputs:** Copyable internal permalink and exact detail or unavailable.
**Contract/reuse:** Server checks on open; no content in URL/metadata, reject open redirects. Donors: D1, D5, D6 (see SOURCES.md).

**Implementation sequence**
1. Add stable deep link and copy action with signed-in audience check
2. restore route after auth only same origin
3. handle deleted/withdrawn state

**Acceptance**
- A copies post URL, B opens exact authorized item after login, back restores nav
- removed content returns unavailable

**Negative tests**
- Private post not leaked in URL/preview, no open redirect, blocked C denied

**Focused tests:** `pytest -q tests/test_social_posts.py; cd web && npm run test:e2e` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Internal share only, no external social API or public indexing.
**Handoff:** `R031` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R031.json`](runs/R031.json).

## R032 — Open a real content-first professional Home while keeping Jobs and Apply accessible
**Module:** network-home · **Need:** N01, N07, N12 · **Dependencies:** R021, R001 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Enrolled member vs existing nonmember, released feed/composer and existing career routes.
**Outputs:** Functional content-first Home for cohort; nonmember existing Home, preserved navigation.
**Contract/reuse:** Conditional nav only if live capability; lazy feed, no full-job load; no fake counts. Donors: D1, D8, D6, D5 (see SOURCES.md).

**Implementation sequence**
1. Use DESIGN.md and D8 approach to consolidate primary navigation
2. Mount real composer/following feed for enrolled members, one action link to Jobs/application; mobile <=5 nav items and route/history/focus
3. Keep nonmembers on existing private Home; Messages/Notifications only if their runs have already released, not required to release Home.

**Acceptance**
- Enrolled A can publish/read actual feed then Jobs and exact Apply
- nonmember retains existing CV-first task
- 320/390/1440 light/dark and stalled feed navigation remains usable

**Negative tests**
- No dormant nav, no fabricated feed, no automatic profile publication, private route unchanged, only one selected destination

**Focused tests:** `cd web && npm run test -- src/App.test.tsx && npm run build && npm run test:e2e` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Do not replace V4 application workspace or force all users into pilot; preserve speed budget.
**Handoff:** `R032` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R032.json`](runs/R032.json).

## R033 — A verified employer creates an editable company page with truthful verification status
**Module:** company-profile · **Need:** N10, N03, N14 · **Dependencies:** R016 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Company name, jurisdiction, identifier/control evidence through approved private process, owner ID and role, page revision.
**Outputs:** Draft/approved/withdrawn company page and truthful verification reason/status.
**Contract/reuse:** Operator verifies identity/control; least privilege; no raw verification docs in public DTO. Donors: D5, D7, D6 (see SOURCES.md).

**Implementation sequence**
1. Freeze operator verification criteria and organization/role model
2. create draft company page then explicit operator-approved publication, member-visible company identity and report/withdraw
3. audit role and erasure

**Acceptance**
- Org A authorized owner submits evidence via approved process, operator approves, member sees real page and status
- owner edits and withdraws

**Negative tests**
- Domain/email alone not verification
- B cannot claim A, operator role default deny, no public confidential verification docs

**Focused tests:** `pytest -q tests/test_companies.py tests/test_identity_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** Manual verified pilot, no automatic government lookups, no native posting until next run.
**Handoff:** `R033` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R033.json`](runs/R033.json).

## R034 — Publish, edit and close a native job as a verified employer
**Module:** native-jobs · **Need:** N10, N03, N02 · **Dependencies:** R033, R003, R006 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Company ID/authorized poster, job title/description/location/type/work mode/pay nullable/period/currency/deadline, HTTPS apply link, revision.
**Outputs:** Native listing ID/version/status, public/member projection, exact search and close.
**Contract/reuse:** Native source type distinct; reuse current eligibility/expiry filters, never publish without verified owner. Donors: D2, D5, D7 (see SOURCES.md).

**Implementation sequence**
1. Create native job draft with title/location/work mode/type/description/pay if stated, deadline and authorized external apply link
2. validate poster role and explicit publish
3. integrate bounded Jobs search + report/close and source attribution

**Acceptance**
- Org A publishes J1, candidate finds it marked native with true pay/unknown, edit revision, close removes open listing and existing saved view shows closed

**Negative tests**
- Nonmember or revoked role 403, unsafe link, expired job, duplicate publish, fake verification rejected

**Focused tests:** `pytest -q tests/test_native_jobs.py tests/test_storage_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** External apply link only where authorized, native application packet separate; do not mark posting as guaranteed vacancy.
**Handoff:** `R034` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R034.json`](runs/R034.json).

## R035 — Candidate explicitly sends a reviewed current application packet to a verified company's in-app hiring inbox
**Module:** native-apply · **Need:** N04, N10, N14 · **Dependencies:** R034 · **State:** SPEC_REQUIRED · **Size:** L · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Exact native job/version, authorized company, candidate-selected current document hashes/fields, explicit review and idempotency token.
**Outputs:** Owner-scoped in-app received reference, employer inbox entry, candidate withdrawal state.
**Contract/reuse:** Transactional receive; role and consent at commit; no external ATS claim, minimal shared data. Donors: D4, D5 (see SOURCES.md).

**Implementation sequence**
1. Freeze native consent/packet contract and lawful data basis
2. reuse exact documents and existing application state
3. candidate previews exact employer/job/fields then explicit send, durable idempotency receipt, employer owner inbox and candidate withdraw per policy

**Acceptance**
- A chooses CV/letter revision for org J1, consents once, org authorized owner sees exact packet and candidate sees native received reference
- duplicate request yields same receipt

**Negative tests**
- Wrong org/revoked role/stale/closed job/unapproved fields/withdrawn permission denied
- no auto sending or shared CV

**Focused tests:** `pytest -q tests/test_native_applications.py tests/test_autoapply_e2e_contract.py tests/test_account_erasure_postgres.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** Distinct in-app receipt, not external ATS confirmation; legal/retention, employer authorization and full two-account role tests before real pilot; split if necessary.
**Handoff:** `R035` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R035.json`](runs/R035.json).

## R036 — Employer records candidate-visible application status and candidate sees it accurately
**Module:** employer-status · **Need:** N05, N10, N14 · **Dependencies:** R035 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Native application ID, authorized hiring actor, target allowed status, revision and optional approved reason.
**Outputs:** Append-only status event, candidate-visible timeline.
**Contract/reuse:** Server transition matrix; distinguish actual received from self-reported, role/withdrawal checks. Donors: D4, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse native application state and role
2. append status transition with actor/time/reason and show candidate timeline, acknowledgement
3. distinguish submitted, reviewed, interview, declined, withdrawn

**Acceptance**
- Employer moves one received J1 to reviewed and interview, candidate sees exact event and no other applicant data
- duplicate transition idempotent

**Negative tests**
- Unapproved role, impossible transition, stale update and post-withdrawal access fail

**Focused tests:** `pytest -q tests/test_native_applications.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** No automated screening or inferred decision; employer owns truthful status.
**Handoff:** `R036` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R036.json`](runs/R036.json).

## R037 — An authorized company publishes and withdraws a professional update
**Module:** company-posts · **Need:** N07, N10, N14 · **Dependencies:** R033, R020 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Company actor/role, bounded plain post, audience, publish revision.
**Outputs:** Company-authored post and page timeline with edit/withdraw.
**Contract/reuse:** Reuse post lifecycle with typed actor; role verified per mutation, not client-supplied label. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse post lifecycle with organization actor verified role and explicit attribution
2. company timeline and report/withdraw
3. member-facing label

**Acceptance**
- Org owner publishes update, B sees company author and opens page, close/deletion removes post

**Negative tests**
- No member impersonating org, role revocation, hidden or reported content leak

**Focused tests:** `pytest -q tests/test_company_posts.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** Text only; no promoted posts or recruiter advertising yet.
**Handoff:** `R037` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R037.json`](runs/R037.json).

## R038 — Follow verified companies and see their updates in Following
**Module:** company-follow · **Need:** N07, N08, N10 · **Dependencies:** R037, R021 · **State:** SPEC_REQUIRED · **Size:** S · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Actor, verified company ID, follow/remove.
**Outputs:** Unique typed edge and chronological company updates.
**Contract/reuse:** No person/company collision; current visibility in feed query. Donors: D6, D5, D2 (see SOURCES.md).

**Implementation sequence**
1. Add typed company follow edge and authorized query inclusion
2. display actual follow/unfollow and chronological updates

**Acceptance**
- A follows company C sees its post once, unfollow removes
- company deletion removes follow-visible content

**Negative tests**
- No follow hidden company, no person/company ID confusion, no private data

**Focused tests:** `pytest -q tests/test_social_feed.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No automatic subscription or tracking of employees.
**Handoff:** `R038` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R038.json`](runs/R038.json).

## R039 — Invite and revoke a named teammate's limited recruiting access
**Module:** employer-roles · **Need:** N10, N14 · **Dependencies:** R033, R035 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Verified company owner, stable invitee ID, limited role, expiry, acceptance/revoke.
**Outputs:** Membership and exact scoped inbox access, audit.
**Contract/reuse:** Least privilege, recheck active role every request, revocation invalidates stale session. Donors: D5, D4 (see SOURCES.md).

**Implementation sequence**
1. Use verified stable user ID and explicit invitation/acceptance, scoped recruiter vs owner permissions, audit and role removal
2. expose actual member list

**Acceptance**
- Owner invites recruiter R for org A, R accepts and sees authorized inbox
- revoke removes access immediately

**Negative tests**
- No cross-org leakage, stale session access, self-escalation, email-derived role or broad admin

**Focused tests:** `pytest -q tests/test_company_roles.py tests/test_native_applications.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** No broad org administrator rights or automated invitation spam.
**Handoff:** `R039` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R039.json`](runs/R039.json).

## R040 — Control whether verified recruiters may request contact about work
**Module:** contact-controls · **Need:** N08, N09, N14 · **Dependencies:** R025, R033 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Member opt-in, verified recruiter and exact job/purpose, bounded request, recipient decision.
**Outputs:** Pending/accepted/declined request and scoped thread permission.
**Contract/reuse:** Explicit two-sided authorization, rate/blocks; no direct unsolicited DM. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Persist explicit availability/contact audience and scoped request consent
2. recipient approve/decline/block, limited reason and real notification
3. no direct DM until approved

**Acceptance**
- A opts into verified recruiter requests, approved R requests J1, A accepts one thread
- decline/revoke prevents new messages

**Negative tests**
- Nonverified requester, spam rate, private job-search status leakage, unsolicited direct DM denied

**Focused tests:** `pytest -q tests/test_contact_requests.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No contact reveal/email harvest, no recruiter bulk search/targeting.
**Handoff:** `R040` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R040.json`](runs/R040.json).

## R041 — Request a specific professional introduction or referral consensually
**Module:** introductions · **Need:** N08, N09, N10 · **Dependencies:** R019, R025 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Requester, visible intermediary and intended member or job, bounded purpose, third-party approval.
**Outputs:** Request status, consented introduction/thread or refusal.
**Contract/reuse:** No contact share before each required consent; rate and block check. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Add one-to-one purpose/request tied to visible opportunity or member, recipient can accept/decline, optional third-person approval before sharing
2. status and block/report

**Acceptance**
- A asks B for intro to C/J1, B declines or accepts
- C approves before shared contact/thread
- each sees only authorized stage

**Negative tests**
- No auto referrals, spam/rate cap, blocked/private user, contact leakage or false endorsement

**Focused tests:** `pytest -q tests/test_introductions.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No automated external messages, recommendations or referral guarantee.
**Handoff:** `R041` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R041.json`](runs/R041.json).

## R042 — Agree an interview time in-app with an actual employer
**Module:** interview-scheduling · **Need:** N05, N10, N09 · **Dependencies:** R036 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Exact case/role, ISO time+timezone, duration, accept/decline/counter/cancel.
**Outputs:** Durable interview schedule proposal and confirmed time, in-app alerts.
**Contract/reuse:** Normalize UTC, retain zone; idempotency/version and withdrawn case check. Donors: D4, D5, D9 (see SOURCES.md).

**Implementation sequence**
1. Employer proposes time slot/timezone on exact native case
2. candidate accept/decline/counter with status, notifications and cancellation
3. show confirmed schedule

**Acceptance**
- Employer offers Helsinki date/time, candidate accepts once, both see equivalent UTC/local time, cancel updates both

**Negative tests**
- Wrong case/role, past or overlapping duplicate, withdrawn case and timezone ambiguity denied

**Focused tests:** `pytest -q tests/test_native_interviews.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** No external calendar/email or video meeting creation unless separately approved.
**Handoff:** `R042` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R042.json`](runs/R042.json).

## R043 — Organize received applications manually by explicit workflow stage
**Module:** employer-organization · **Need:** N10, N14 · **Dependencies:** R039, R036 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Authorized org/job filter, manual note/tag, application ID, revision.
**Outputs:** Bounded inbox and private notes/tags, separate visible stage.
**Contract/reuse:** No automated screening; role+org checks for every read/write. Donors: D4, D5, D2 (see SOURCES.md).

**Implementation sequence**
1. Use authorized inbox, manual tags/notes and job filters, bounded paging
2. role and audit each change
3. maintain candidate-visible stage separately

**Acceptance**
- R filters J1 received apps, adds private role note and manual tag, pagination stable
- candidate sees only agreed status

**Negative tests**
- No employer-private note leakage, automated ranking, cross-org or protected attribute filters

**Focused tests:** `pytest -q tests/test_native_applications.py tests/test_company_roles.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** Manual only, no automatic accept/reject/candidate scoring.
**Handoff:** `R043` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R043.json`](runs/R043.json).

## R044 — Search jobs, visible people, companies and posts from one purposeful entry point
**Module:** unified-search · **Need:** N01, N02, N06, N07, N10 · **Dependencies:** R018, R021, R034 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Query <=120 chars, selected type, cursor/limit per type.
**Outputs:** Jobs/people/company/post projections only for authorized domains and exact links.
**Contract/reuse:** Use existing bounded endpoints; no global private index or mixed ACL cache. Donors: D2, D5, D6 (see SOURCES.md).

**Implementation sequence**
1. Reuse bounded per-type queries and common search shell
2. show typed tabs only for real available domains, separate result counts and cursor
3. preserve query in route and account guard

**Acceptance**
- Query data returns matching jobs/person/company/post in correct typed views, back retains query, each opens exact item

**Negative tests**
- No private CV/message/full applicant index, block/withdraw invalidates, no broad unbounded search

**Focused tests:** `pytest -q tests/test_unified_search.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Do not introduce a separate search service until measured need; no private data indexing.
**Handoff:** `R044` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R044.json`](runs/R044.json).

## R045 — Get an editable professional headline or project description suggestion from selected facts
**Module:** ai-profile · **Need:** N06, N11, N14 · **Dependencies:** R017 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** Explicitly selected approved facts or project text, prompt purpose and model consent, revision.
**Outputs:** Editable draft with source references/uncertainty; user-saved private revision.
**Contract/reuse:** Bound model and prompt; treat output as untrusted, publish separately. Donors: D9, D4, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse local/approved ObumAI bridge and explicit purpose consent
2. user chooses evidence, generate bounded draft with referenced inputs, edit/accept then separate publish

**Acceptance**
- A selects approved Python project, draft uses only chosen evidence, rejected draft never persists publicly
- accept saves private revision

**Negative tests**
- Model unavailable, unsupported claims flagged, no hallucinated qualifications or automatic CV transfer/publication

**Focused tests:** `pytest -q tests/test_social_ai.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** Reviewable suggestion only, explicit processor permission, no public model exposure.
**Handoff:** `R045` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R045.json`](runs/R045.json).

## R046 — Set a career goal and receive a factual actionable private plan
**Module:** career-agent · **Need:** N11, N12, N04 · **Dependencies:** None · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** Owner-declared role goal, approved optional facts, chosen language/model consent.
**Outputs:** Private actionable goal/tasks, source labels and editable completion.
**Contract/reuse:** Reuse evidence and existing routes, bounded suggestions; no autonomous external action. Donors: D9, D4, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse approved profile facts and local model
2. store explicit goal and actionable next tasks linked to real Jobs/profile/training, user edits/completes
3. explain sources and uncertainty

**Acceptance**
- A sets junior data engineer goal, receives editable tasks tied to known skills and real routes
- completion/reload persists
- pause/clear works

**Negative tests**
- No invented past work, external actions, autonomous publishing or sensitive inference
- model timeout recoverable

**Focused tests:** `pytest -q tests/test_career_agent.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** No background external outreach; only actionable private plans.
**Handoff:** `R046` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R046.json`](runs/R046.json).

## R047 — Receive an opt-in bounded digest of relevant new opportunities
**Module:** career-digest · **Need:** N11, N02, N12 · **Dependencies:** R046, R009 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** Owner opt-in goal/search revision, current authorized match keys and observation timestamp.
**Outputs:** Bounded new-job digest, deduplicated and link to real listing, opt-out.
**Contract/reuse:** Use worker and deterministic matching; no stale or invented posting. Donors: D9, D2, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse saved search alerts and explicit goals, scheduled worker summarizes verified actual openings with source/time, in-app digest and opt-out
2. use no model if rules sufficient

**Acceptance**
- Two new current matches appear once in digest, each opens exact job, opt-out disables next cycle

**Negative tests**
- No ghost/expired job, private data cross-account, model unavailable fallback, no inferred employer contact

**Focused tests:** `pytest -q tests/test_career_digest.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** No email/push without explicit later gate; no unattended applications.
**Handoff:** `R047` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R047.json`](runs/R047.json).

## R048 — Draft a meaningful professional post with AI and retain full human publishing control
**Module:** ai-post-draft · **Need:** N07, N11, N14 · **Dependencies:** R020, R045 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Selected project/evidence, post draft purpose, explicit AI consent.
**Outputs:** Editable private post draft, AI-assisted label on deliberate publish.
**Contract/reuse:** No automatic interactions or personal data not selected; reuse existing composer publish gate. Donors: D9, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse bounded model and selected evidence
2. return editable text with factual source references and AI-assisted disclosure, user explicit publish through existing composer

**Acceptance**
- A requests draft from project, edits, publishes only on separate action
- cancelling leaves feed unchanged

**Negative tests**
- No auto comment/like/post, no false achievement, prompt injection, raw CV or other member data

**Focused tests:** `pytest -q tests/test_social_ai.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No engagement automation or bulk content generation.
**Handoff:** `R048` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R048.json`](runs/R048.json).

## R049 — Understand why a job matches and which stated requirements remain unknown
**Module:** match-explanation · **Need:** N02, N11, N04 · **Dependencies:** R004 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** Exact current job and posted requirements, explicitly approved CV facts or no CV.
**Outputs:** Aligned/unknown/mismatched requirements with reasons and sources.
**Contract/reuse:** No fabricated qualification/eligibility; show exact evidence only. Donors: D2, D4, D9 (see SOURCES.md).

**Implementation sequence**
1. Reuse existing CV matching and score reasons, map explicit approved evidence vs published requirement
2. present reasons, unknowns, mismatches and manual correction
3. no new eligibility inference

**Acceptance**
- Known Python evidence vs SQL required missing shows Python aligned and SQL unknown, exact source and current job revision
- no CV mode no personalized claim

**Negative tests**
- No invented skills, protected data scoring, qualification guarantee or recruiter ranking

**Focused tests:** `pytest -q tests/test_search_preferences.py tests/test_scoring.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** Candidate guidance only, not hiring or eligibility decision.
**Handoff:** `R049` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R049.json`](runs/R049.json).

## R050 — Practice one job-specific interview with feedback grounded in the posting and chosen facts
**Module:** interview-prep · **Need:** N11, N12 · **Dependencies:** R049 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** Exact job, optional approved facts, typed practice answer, consent.
**Outputs:** Simulated question/feedback with uncertainty and owner-only notes.
**Contract/reuse:** Bound practice session, delete/retry; not employer assessment. Donors: D9, D4, D5 (see SOURCES.md).

**Implementation sequence**
1. Generate bounded practice question set from exact job and optional approved evidence
2. user answers, receives labelled model feedback, can edit/delete notes
3. clear simulated role

**Acceptance**
- A practices 3 questions, feedback cites answer and job, saves private notes
- deleting removes history

**Negative tests**
- No impersonation of employer, discriminatory assessment, fabricated evaluation or model transfer without permission

**Focused tests:** `pytest -q tests/test_interview_practice.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** Text practice, no audio recording or real hiring decision.
**Handoff:** `R050` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R050.json`](runs/R050.json).

## R051 — Discover and save a relevant learning resource for a stated skill gap
**Module:** learning · **Need:** N12, N11 · **Dependencies:** R049 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** User-selected skill gap, language/location, reviewed provider entry.
**Outputs:** Relevant sourced resource, private saved/self-reported progress.
**Contract/reuse:** No fabricated credential or automatic enrollment; reverify provider link. Donors: D9, D2, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse training_directory with verified source/locale/status, filter by chosen gap and show external provider link
2. save action and completion self-report

**Acceptance**
- Missing SQL skill yields reviewed provider resource with scope/link, A saves and marks self-reported complete

**Negative tests**
- No fabricated credentials, expired links marked uncertain, no automatic enrollment/payments

**Focused tests:** `pytest -q tests/test_learning_path.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** Curated links only, no provider account integration or guarantee of accreditation.
**Handoff:** `R051` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R051.json`](runs/R051.json).

## R052 — Request a specific skill/project attestation and distinguish it from self-asserted claims
**Module:** evidence-verification · **Need:** N06, N10, N14 · **Dependencies:** R017, R019 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Owner project/skill ID, visible consenting attester, limited claim, request/decision/revoke.
**Outputs:** Attributed bounded attestation, status/revocation, distinction from official credential.
**Contract/reuse:** No self-endorsement or identity proof from claim; consent/audit/report. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Require named consenting attester and scope, create signed-in request/accept/decline, display attributed limited attestation with revocation/report
2. audit evidence

**Acceptance**
- A requests B attest project contribution
- B confirms stated scope, visible label shows B attestation, revoke removes badge

**Negative tests**
- No fake verified qualification, self-endorsement, mass requests, unverified institution claims

**Focused tests:** `pytest -q tests/test_attestations.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Peer attestations only; formal credentials require issuer validation separate.
**Handoff:** `R052` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R052.json`](runs/R052.json).

## R053 — Choose an explained relevant feed while retaining chronological Following
**Module:** feed-relevance · **Need:** N07, N11, N14 · **Dependencies:** R028, R027, R021 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Explicit topic/follow/hide preferences, opt-in mode, cursor, reset.
**Outputs:** Ranked eligible feed and reason per card; chronological alternative.
**Contract/reuse:** Deterministic baseline and explainable ranking; never use private/protected data. Donors: D2, D6, D7 (see SOURCES.md).

**Implementation sequence**
1. Use explicit topic/follow and hide preferences with transparent deterministic ranking baseline
2. opt-in For you, explain why and reset, cap sources and preserve ACL
3. evaluate against relevance fixture

**Acceptance**
- A follows data and hides company C, For you prioritizes eligible relevant topics, explains reason
- Following untouched
- reset clears inferred preference

**Negative tests**
- No protected/private applicant data, paid undisclosed rank, engagement bait or hidden/blocked content

**Focused tests:** `pytest -q tests/test_social_feed_ranking.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Start non-ML; compare with chronological/user feedback; AI model only after separate evidence/approval.
**Handoff:** `R053` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R053.json`](runs/R053.json).

## R054 — Review own career progress and choose next action from actual recorded outcomes
**Module:** career-outcomes · **Need:** N05, N11, N12, N15 · **Dependencies:** R014, R046 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** Owner case events and self-reported outcomes/goals, selected timeframe.
**Outputs:** Private actual counts by source and useful next action, correction.
**Contract/reuse:** No false submitted counts or employer-wide scoring; native status only when released. Donors: D4, D5, D9 (see SOURCES.md).

**Implementation sequence**
1. Aggregate owner case statuses, self-reported interviews/collaboration and goals with clear source labels; include native status only if already released
2. Private dashboard with actual denominators and next action links; allow correction.

**Acceptance**
- A has 3 drafts, 1 observed application, 1 self-reported interview
- dashboard distinguishes and totals correctly
- correction persists

**Negative tests**
- No invented conversion rates, exposure to other users or employer scoring
- unknown stays unknown

**Focused tests:** `pytest -q tests/test_career_outcomes.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** No shared analytics of private content; aggregate pilot metrics only after consent/lawful review.
**Handoff:** `R054` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R054.json`](runs/R054.json).

## R055 — Request a usable export of own social data and see deletion controls
**Module:** data-rights · **Need:** N14, N06, N09 · **Dependencies:** R025, R020 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** OWNER_PRIVATE

**Inputs:** Authenticated fresh owner export/delete request, verified inventory and approved retention.
**Outputs:** Bounded versioned export/status and deletion receipt or legal retention explanation.
**Contract/reuse:** Respect other participants' rights, revoke derived views, approved backup lifecycle; no raw moderation evidence. Donors: D5, D6, D7 (see SOURCES.md).

**Implementation sequence**
1. Extend existing erasure inventory and owner-scoped export of approved profile/posts/relationship/message data respecting other party rights
2. preview what deletion affects, require fresh approval, status and retention explanation

**Acceptance**
- A exports permitted own data, private B content excluded/redacted per approved policy
- deletion removes profile/feed and future access, records limited retention status

**Negative tests**
- No cross-account export, raw operator report evidence or secret, no undeclared backup retention or irreversible action without confirmation

**Focused tests:** `pytest -q tests/test_account_erasure_postgres.py tests/test_social_export.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Owner-only verified identity and no-store; explicit data purpose, data rights, account-switch and deletion tests.
**Excluded:** Earlier runs must already support required rights and erasure; this enhances self-service, legal review of third-party message data required.
**Handoff:** `R055` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R055.json`](runs/R055.json).

## R056 — Employer requests a paid pilot plan and sees an actual service entitlement
**Module:** employer-pilot-billing · **Need:** N15, N10 · **Dependencies:** R036, R043 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Verified employer plan request, agreed terms, operator approval and verified external payment evidence if required.
**Outputs:** Entitlement status/start/end, plan details and cancellation contact.
**Contract/reuse:** Manual invoicing outside product; no agent money movement; actual payment state only. Donors: D5, D4 (see SOURCES.md).

**Implementation sequence**
1. Validate willingness-to-pay and proposed offering, create operator-approved entitlement with start/end and transparent price terms
2. manual invoicing outside product with explicit receipt/activation
3. show plan/cancel contact

**Acceptance**
- Org A requests plan, operator approves after verified payment evidence, entitlement active until end
- B remains free

**Negative tests**
- No automatic charge, fake payment or role escalation
- expiry enforced
- basic candidate access unaffected

**Focused tests:** `pytest -q tests/test_employer_entitlements.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** Manual authorized billing only; no tax/legal/payment claim, no pay-per-application.
**Handoff:** `R056` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R056.json`](runs/R056.json).

## R057 — Manage an approved employer subscription and cancellation with truthful billing state
**Module:** subscription · **Need:** N15, N10 · **Dependencies:** R056 · **State:** SPEC_REQUIRED · **Size:** L · **Mode:** LIVE_GATED

**Inputs:** Approved plan/vendor checkout session, signed webhook event, cancellation request.
**Outputs:** Idempotent subscription entitlement, receipt/status and cancellation.
**Contract/reuse:** Test sandbox first; signature/reconciliation; explicit real billing authorization. Donors: D5, D4 (see SOURCES.md).

**Implementation sequence**
1. Verify provider contract, consent, prices/tax and sandbox
2. integrate minimal checkout/portal, signed idempotent webhook and entitlement reconciliation
3. actual cancellation flow and receipt

**Acceptance**
- Sandbox purchase and duplicate webhook produce one entitlement
- cancellation updates access on agreed date
- real approved pilot billing only when authorized

**Negative tests**
- No raw card data, forged webhook, duplicate charge, silent renewals or fake payments

**Focused tests:** `pytest -q tests/test_billing.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Separate explicit operational/legal/vendor/employer authority appropriate to this exact action; fail closed. No LIVE_VERIFIED or FIELD_VALIDATED without actual evidence.
**Excluded:** Separate vendor/payment and Finnish/EU tax/terms approval; no escrow or money movement by agent.
**Handoff:** `R057` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R057.json`](runs/R057.json).

## R058 — Publish and discover a legitimate scoped freelance opportunity
**Module:** freelance-opportunities · **Need:** N13, N02, N10 · **Dependencies:** R034, R033 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Verified company, contract deliverable, duration, rate/budget currency/period and scope.
**Outputs:** Native freelance listing, searchable type and close status.
**Contract/reuse:** No binding legal agreement or payment; source/verification controls identical to native jobs. Donors: D2, D5, D7 (see SOURCES.md).

**Implementation sequence**
1. Reuse native posting lifecycle with separate contract kind, budget/currency/period and deliverables, verification and report
2. searchable type

**Acceptance**
- Org posts 2-week SQL contract with budget, candidate filters contracts and opens it, employer closes

**Negative tests**
- No employment status inference, fake pay, unsafe links, unverified poster

**Focused tests:** `pytest -q tests/test_native_jobs.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** No contractual acceptance, payment or escrow; clarify employment vs contracting terms.
**Handoff:** `R058` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R058.json`](runs/R058.json).

## R059 — Send an explicit proposal for a freelance project and track response
**Module:** freelance-proposal · **Need:** N13, N09, N14 · **Dependencies:** R058, R035 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** Exact freelance listing/version, user-authored scope/rate, selected evidence and explicit share.
**Outputs:** One durable proposal and authorized employer response/withdrawal.
**Contract/reuse:** Reuse native packet permission and idempotency; nonbinding until separate agreement. Donors: D4, D5, D6 (see SOURCES.md).

**Implementation sequence**
1. Reuse native packet/consent with bounded proposal text, declared rate and selected evidence
2. org receives in authorized inbox and responds, user withdraws

**Acceptance**
- A sends proposal once, org receives exact scope/rate, responds, candidate sees status and can withdraw

**Negative tests**
- No unauthorized share, auto bidding, price invention, charge or duplicate send

**Focused tests:** `pytest -q tests/test_freelance_proposals.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** Nonbinding proposal only; contract/payment handled outside approved scope.
**Handoff:** `R059` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R059.json`](runs/R059.json).

## R060 — Post a professional collaboration request and accept a genuine interested response
**Module:** collaboration · **Need:** N12, N13, N08 · **Dependencies:** R020, R025, R017 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Visible professional collaboration goal, requested skills, timeline, bounded interest response.
**Outputs:** Open/closed collaboration and accepted/declined interest, consented thread.
**Contract/reuse:** No unsolicited messages; reuse consent request, author moderation and visibility. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse post and scoped introduction/contact request with goal, skills wanted, optional timeline
2. author accepts/declines, approved thread and close request

**Acceptance**
- A posts open-source collaboration, B expresses interest, A accepts creates consented thread, close stops new requests

**Negative tests**
- No fake collaborators, unsolicited messages, hidden content or automatic acceptance

**Focused tests:** `pytest -q tests/test_collaborations.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No legal contract, pay or external repository access automatically.
**Handoff:** `R060` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R060.json`](runs/R060.json).

## R061 — Join a moderated professional community and participate in its real discussion
**Module:** groups · **Need:** N07, N08, N12, N14 · **Dependencies:** R023, R026, R028 · **State:** SPEC_REQUIRED · **Size:** L · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Named community/moderator, scope/audience, join/leave and bounded post/comment.
**Outputs:** Membership and moderated group timeline, report decision.
**Contract/reuse:** Policy before release; group ACL at every read; split creation vs participation if needed. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Approve community moderator role and visibility, membership/leave, bounded feed using posts/comments scoped to group, report/escalation and remove member

**Acceptance**
- A joins Data Engineering group, reads and posts, B nonmember denied in restricted group
- moderator handles report
- leave revokes access

**Negative tests**
- No unmoderated group, role escalation, private post leak, spam or fake membership counts

**Focused tests:** `pytest -q tests/test_social_groups.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Start one moderated cohort; split creation and participation into complete approved pilot slices if too broad.
**Handoff:** `R061` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R061.json`](runs/R061.json).

## R062 — Create or RSVP to a real professional event in an authorized community
**Module:** events · **Need:** N12, N08, N13 · **Dependencies:** R061, R026 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Community organizer, event title/timezone/capacity/link, RSVP/cancel.
**Outputs:** Event ID, real RSVP, cancellation/notification and expired state.
**Contract/reuse:** Atomic capacity, UTC normalization, safe links, authorized attendee visibility. Donors: D6, D7, D9, D5 (see SOURCES.md).

**Implementation sequence**
1. Add event title/timezone/location or safe external link, organizer role and capacity, RSVP/cancel/notify, moderation and expired status

**Acceptance**
- Organizer posts event, A RSVPs once, capacity updates, cancellation informs A
- event closes

**Negative tests**
- No fake attendance, unsafe links, timezone error, overcapacity race or private attendee exposure

**Focused tests:** `pytest -q tests/test_social_events.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No ticketing/payment or external calendars unless authorized.
**Handoff:** `R062` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R062.json`](runs/R062.json).

## R063 — Publish a structured professional article with reliable readable layout
**Module:** articles · **Need:** N07, N06, N12 · **Dependencies:** R020, R030 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Owner, structured document blocks (headings/paragraphs/safe links/approved images), revision.
**Outputs:** Accessible article preview/publish/read/edit/delete and report.
**Contract/reuse:** Strict schema; no arbitrary HTML/embed, editor donor/license check. Donors: D6, D7, D5 (see SOURCES.md).

**Implementation sequence**
1. Assess editor donor/license
2. add bounded structured headings/paragraphs/links/images through safe schema, preview/publish/edit/delete, source references and report

**Acceptance**
- A creates article with heading, paragraphs and safe diagram, B reads on mobile, revision/delete works

**Negative tests**
- No raw HTML scripts, link SSRF, unsafe embeds, inaccessible structure or copied proprietary content

**Focused tests:** `pytest -q tests/test_social_articles.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No arbitrary embeds/video; editor dependency only after approval and size/security review.
**Handoff:** `R063` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R063.json`](runs/R063.json).

## R064 — Switch the supported professional interface between Finnish and English
**Module:** language · **Need:** N16, N07, N02 · **Dependencies:** R044, R020 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Supported locale fi/en, frozen string catalog and explicit selection.
**Outputs:** Localized real routes, form/validation labels and persisted setting.
**Contract/reuse:** Fallback and native language review, no consent text lost; split by complete route. Donors: D1, D5 (see SOURCES.md).

**Implementation sequence**
1. Inventory released route copy, reuse i18n if present or scoped dictionary with missing fallback
2. localize dates, labels and validation
3. persist explicit language selection, review Finnish wording with native reviewer

**Acceptance**
- A selects Finnish, Jobs/feed/profile supported controls translated, toggle English persists, validation and mobile layout remain usable

**Negative tests**
- No untranslated active controls claimed translated, private data unchanged, no broken layout or hidden consent text

**Focused tests:** `cd web && npm run test && npm run build && npm run test:e2e` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Freeze supported routes and labels at readiness; split by complete route if necessary; content translation separately R073.
**Handoff:** `R064` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R064.json`](runs/R064.json).

## R065 — Share a bounded professional demo clip with accessible playback
**Module:** professional-video · **Need:** N06, N07, N01, N14 · **Dependencies:** R074 · **State:** SPEC_REQUIRED · **Size:** L · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Approved video bytes, size/duration, caption/transcript, audience, upload/remove.
**Outputs:** Safe transcode/thumbnail, bounded accessible playback and revoke.
**Contract/reuse:** Storage/scanner/transcode budget/licensing, no autoplay or unrestricted streams. Donors: D5, D7 (see SOURCES.md).

**Implementation sequence**
1. Approve media processing storage/scan/transcode/cost and licensing
2. upload limited duration/size video, captions or transcript, thumbnail, stream/lazy play on explicit action, report/delete cleanup

**Acceptance**
- A uploads approved demo, B plays/captions, mobile no autoplay, delete revokes stream
- quota and failure visible

**Negative tests**
- Reject executable/spoofed media, oversize, abuse, private video URL leak, copyright report
- no autoplay bandwidth abuse

**Focused tests:** `pytest -q tests/test_social_media.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No livestream, facial inference, arbitrary uploads or new paid storage without approval.
**Handoff:** `R065` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R065.json`](runs/R065.json).

## R066 — Complete an observable release without confusing silent backup or risking existing service
**Module:** release-reliability · **Need:** N01, N14 · **Dependencies:** None · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** Pinned release SHA, measured current backup size/throughput, lock and stage states.
**Outputs:** Visible safe progress/stage and correct final success/failure, existing recovery receipt.
**Contract/reuse:** Preserve backup and atomic publication; timeout based on measurements; never skip or expose secrets. Donors: D10, D5 (see SOURCES.md).

**Implementation sequence**
1. Reuse deploy/backup scripts
2. add explicit stage messages and safe byte/time progress while preserving recovery, bounded lock wait and measured timeout policy, cleanup/rollback on failure
3. test backup interruption and existing deployment contract, deploy via exact gate

**Acceptance**
- Synthetic slow backup shows increasing byte progress and stage
- timeout/failure leaves old deployed state and no bad final dump
- exact real release confirms health/manifest

**Negative tests**
- No skipped backup, credential printing, destructive restart, manual state forgery or deleting valid dumps
- no timeout too short for measured size

**Focused tests:** `pytest -q tests/test_ovh_deploy_contract.py tests/test_deploy_source_gate.py` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** Operational user need: reliable uninterrupted qualified releases; no unrelated CI/host change. Can move earlier by explicit coordinator approval if release failure blocks work.
**Handoff:** `R066` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R066.json`](runs/R066.json).

## R067 — Find real new vacancies from one additional authorized source
**Module:** job-source-expansion · **Need:** N02, N03 · **Dependencies:** R006, R003 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** EXISTING_SIGNED_IN

**Inputs:** One approved source endpoint/terms, external ID/observed data and bounded import fixture.
**Outputs:** Canonical real job observation, current/source fields and deduped listing.
**Contract/reuse:** Reuse existing source worker; approved terms and data retention, no prohibited scraping. Donors: D2, D9, D5 (see SOURCES.md).

**Implementation sequence**
1. Choose actual licensed/public authorized employer feed and source policy
2. reuse adapters/worker, normalized canonical IDs, freshness and attribution, bounded import and dedupe
3. show source and open exact job

**Acceptance**
- Synthetic source fixture imports new and update once, actual authorized feed sample proves real current vacancy and source label
- failure not treated fresh

**Negative tests**
- No scraping prohibited pages, credential leaks, duplicate keys, invented posting dates or automatic apply unsupported

**Focused tests:** `pytest -q tests/test_<approved_source>.py tests/test_storage_postgres.py; cd web && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Existing authenticated production cohort, preserve V4 and prior live user actions.
**Excluded:** One source per run, terms/API access and permitted retention verified before READY.
**Handoff:** `R067` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R067.json`](runs/R067.json).

## R068 — Install a lightweight mobile web app and reopen the same functional route
**Module:** mobile-pwa · **Need:** N01, N16 · **Dependencies:** R010 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Supported mobile browser, approved manifest/version, auth state and offline transition.
**Outputs:** Installable actual routes, safe offline fallback and exact update.
**Contract/reuse:** Static asset caching only; never cache private API/session data. Donors: D1, D5, D10 (see SOURCES.md).

**Implementation sequence**
1. Use existing Vite shell and manifest/installable requirements
2. static assets only service-worker cache, versioned updates and offline explicit state, mobile navigation/focus and auth handoff
3. test install/reopen

**Acceptance**
- Supported device installs app, opens Jobs/feed online, offline shows safe offline state, update reaches exact revision
- sign out clears private session view

**Negative tests**
- No private CV/message/API caching, unsupported install labelled honestly, no false push/background activity

**Focused tests:** `cd web && npm run test && npm run build && npm run test:e2e` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No native app store or push notification permission assumed; no offline private storage.
**Handoff:** `R068` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R068.json`](runs/R068.json).

## R069 — Receive new messages promptly without wasteful polling
**Module:** message-latency · **Need:** N09, N01 · **Dependencies:** R025 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Authorized active conversation, last seen event ID, reconnect and fallback.
**Outputs:** One bounded real event and resume, p95 delivery metric.
**Contract/reuse:** Only introduce SSE/WebSocket after measured need; participant and rate checks, durable source unchanged. Donors: D6, D7, D5, D9 (see SOURCES.md).

**Implementation sequence**
1. Measure active-view polling p95/cost
2. only if justified implement bounded same-origin SSE or WebSocket with participant checks, reconnect/resume and fallback
3. preserve idempotent storage

**Acceptance**
- A sends, B active thread receives one event within benchmark target (proposed p95 <=2s) and reconnect resumes missed event
- baseline comparison

**Negative tests**
- No unauthorized stream, unbounded connection, leaked body in logs, fake presence or dropped durable message

**Focused tests:** `pytest -q tests/test_message_stream.py tests/test_social_network.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Do not add realtime service if measured polling meets need; rate and connection limit approved first.
**Handoff:** `R069` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R069.json`](runs/R069.json).

## R070 — Complete one useful localized job discovery/application journey in a second approved market
**Module:** regional-expansion · **Need:** N16, N02, N10 · **Dependencies:** R064, R067, R036 · **State:** SPEC_REQUIRED · **Size:** L · **Mode:** VERIFIED_EMPLOYER_PILOT

**Inputs:** One validated second market, approved source/language, exact authorized employer fixture.
**Outputs:** Localized real browse and review-ready journey with limitations.
**Contract/reuse:** Separate region review and source rights; split locale/source/executor runs if required. Donors: D2, D4, D5, D9 (see SOURCES.md).

**Implementation sequence**
1. Select market from actual demand, verify source rights, languages/currency/timezone, local employment/legal requirements and native UX
2. reuse existing adapters and real supported case review

**Acceptance**
- One named market's real authorized source and localized 5-task pilot, actual verified review path, source and language limitations visible

**Negative tests**
- No assumed cross-border eligibility, guessed salary, foreign legal answers or unsupported country marketing

**Focused tests:** `pytest -q tests/test_<market>_pilot.py tests/test_autoapply_e2e_contract.py; cd web && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Named verified employer and approved limited roles/cohort, lawful data basis, consent/retention, exact candidate/company ACL, abuse reporting/operations; no unapproved external action.
**Excluded:** Market choice, legal and employer approvals unresolved; split source, locale and authorized form into independent outcomes before assignment.
**Handoff:** `R070` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R070.json`](runs/R070.json).

## R071 — Help authorized recruiter review factual applicant-provided evidence without automated hiring decisions
**Module:** employer-ai · **Need:** N10, N11, N14 · **Dependencies:** R043, R052, R054 · **State:** SPEC_REQUIRED · **Size:** L · **Mode:** LIVE_GATED

**Inputs:** Separate documented approved intended use, exact authorized applicant-provided packet, recruiter role and processor consent.
**Outputs:** Reviewable factual source-linked summary and audit; no decision or rank.
**Contract/reuse:** Legal classification and fairness test gate before code; human review not blanket exemption. Donors: D9, D4, D5 (see SOURCES.md).

**Implementation sequence**
1. Obtain documented intended-use classification, applicable AI Act/privacy/fairness assessment and independent legal approval
2. only then implement bounded human-reviewed evidence summary with exact candidate shared facts, provenance/uncertainty and opt-out
3. evaluate disparate errors and audit

**Acceptance**
- Synthetic fairness and source fixtures show accurate traceable summary, recruiter edits/rejects
- no effect on stage without human action
- release only if approved pilot

**Negative tests**
- No ranking/filtering/auto-reject, protected inference, emotion analysis, covert target ads, fabricated facts or cross-org data
- unapproved classification blocks

**Focused tests:** `pytest -q tests/test_employer_evidence_assist.py tests/test_native_applications.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Separate explicit operational/legal/vendor/employer authority appropriate to this exact action; fail closed. No LIVE_VERIFIED or FIELD_VALIDATED without actual evidence.
**Excluded:** Separate regulatory gate; may be high-risk even with human review depending intended use. No implementation or production AI selection authority inferred.
**Handoff:** `R071` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R071.json`](runs/R071.json).

## R072 — Keep useful job and feed navigation fast as genuine usage grows
**Module:** scale · **Need:** N01, N02, N07, N15 · **Dependencies:** R010, R021 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Pinned synthetic 10k/100k fixture, measured device/network, selected bottleneck and current budgets.
**Outputs:** Measured before/after route latency/payload/cost and correctness, exact live canary.
**Contract/reuse:** Choose one bottleneck and optimize in place, no unbounded/private shared cache. Donors: D2, D5, D9, D10 (see SOURCES.md).

**Implementation sequence**
1. Measure p95 query/response, storage and worker contention on synthetic representative scale and opt-in field aggregate
2. optimize proven bottleneck with indexes/projections/lazy loads or measured bounded cache
3. compare cost and correctness, canary rollback

**Acceptance**
- Pinned 10k/100k fixture and device benchmark shows target initial 25 rows, p95 improvement and no relevance/ACL regression
- report before/after with sample and cost

**Negative tests**
- No shared private cache, unbounded memory, unmeasured Rust rewrite, fake field data or degraded accessibility

**Focused tests:** `pytest -q tests/test_storage_postgres.py tests/test_social_feed.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** Choose one measured bottleneck per refined run; new technology requires controlled benchmark and owner approval.
**Handoff:** `R072` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R072.json`](runs/R072.json).

## R073 — Read an explicitly requested labelled Finnish or English translation of a visible post
**Module:** content-translation · **Need:** N16, N07, N11 · **Dependencies:** R064, R020 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Authorized visible post, explicit requested target fi/en, approved processor and bounded text.
**Outputs:** Labelled translation with original toggle, retry/failure and withdrawal safe.
**Contract/reuse:** No private message/CV translation; recheck ACL at response, no auto publication. Donors: D9, D5, D7 (see SOURCES.md).

**Implementation sequence**
1. Use approved translation processor and explicit action on visible content only
2. preserve original and label translation, bounded text and timeout
3. recheck ACL at response and allow dismiss

**Acceptance**
- B requests Finnish translation of English post, original remains selectable
- failure shows original and retry
- removed post response discarded

**Negative tests**
- No private CV/message translation, no external processor without permission, no automatic rewrite/publication, no stale ACL

**Focused tests:** `pytest -q tests/test_social_ai.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** No bulk translation, new provider approval or hidden model transfer.
**Handoff:** `R073` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R073.json`](runs/R073.json).

## R074 — Publish a professional image with an existing text post and accessible description
**Module:** post-images · **Need:** N07, N06, N01 · **Dependencies:** R020, R029 · **State:** SPEC_REQUIRED · **Size:** M · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Visible post ID, approved owner image asset ID, alt text and revision.
**Outputs:** Post with one thumbnail/alt, removal and ACL revoke.
**Contract/reuse:** Reuse R029 validated media, no arbitrary file transfer; cleanup on deletion. Donors: D5, D6, D7 (see SOURCES.md).

**Implementation sequence**
1. Reuse approved media service, attach one authorized image with alt text and preview, render correctly sized thumbnail in post/detail and remove
2. preserve report and ACL cleanup

**Acceptance**
- A attaches diagram to real post, B sees thumbnail and alt, A removes image and prior restricted URL no longer accessible

**Negative tests**
- No raw CV/doc sharing, XSS, cross-owner media claim, private/withdrawn image leak
- rate/size cap

**Focused tests:** `pytest -q tests/test_social_media.py tests/test_social_posts.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** One image per post, no arbitrary file uploads, video separate.
**Handoff:** `R074` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R074.json`](runs/R074.json).

## R075 — Receive a real in-app notification of a comment on own post
**Module:** discussion-notifications · **Need:** N07, N08, N09 · **Dependencies:** R023, R026 · **State:** SPEC_REQUIRED · **Size:** S · **Mode:** MODERATED_MEMBER_PILOT

**Inputs:** Authorized comment event ID and recipient post owner, mark read/mute.
**Outputs:** One in-app reply notification, correct authorized discussion link.
**Contract/reuse:** Reuse R026 event idempotency, no raw body preview or external push. Donors: D7, D5, D9 (see SOURCES.md).

**Implementation sequence**
1. Reuse durable recipient notifications, add one authorized post-comment event per comment, open exact permitted discussion, mute/mark read and revoke preview on delete

**Acceptance**
- B comments on A post, A receives exactly one event, opens exact discussion
- deleted or blocked comment inaccessible

**Negative tests**
- No notification to wrong owner, duplicate event, private text preview or unsolicited push/email

**Focused tests:** `pytest -q tests/test_social_notifications.py; cd web && npm run test && npm run build` (verify on pinned base; full CI required).
**Risk/release:** Invited, opt-in authenticated cohort only; approved visibility, block/report, actual operator coverage, privacy/retention/erasure and two/three-account security tests. Do not expose public indexing.
**Excluded:** In-app only, no automatic replies or external alerts.
**Handoff:** `R075` evidence, exact approved SHA and signed-in verification; do not advance status without proof. Proposed file scopes, shared leases, readiness blockers and full ordered steps are in [`runs/R075.json`](runs/R075.json).

