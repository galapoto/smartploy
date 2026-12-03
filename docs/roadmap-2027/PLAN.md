# SmartPloy 2027-2030
## Professional network for the AI era | execution specification v0.1.0

**Prepared:** 2026-12-03. **State:** proposed for owner approval; not an approved replacement for V4. **Repository:** `galapoto/smartploy`. **Inspected main:** `a338335e006bc0f2f3c0e7db90ab6cc2b1d8cbac`. **Production target:** https://smartploy.komplyint.fi/ on the existing authorized OVH/obum-core-01 deployment. Reconcile live release evidence before each dispatch; no server or product changes were made to prepare this plan.

> Build the deepest useful professional system possible, presented through an exceptionally beautiful, fast, simple interface. Every run must finish a real user action, not merely add a component, screen, data model, plan, or unused control.

### How to use this package

1. Owner approves this direction and any choices marked PROPOSED. Current V4 and stricter repository governance remain binding, particularly the separate employer authorization and private data controls. This plan extends, not replaces, those rules.
2. Coordinator reads `AGENTS.md` (addendum), `queue/index.json`, `NEEDS.md`, `DESIGN.md`, `CONTRACTS.md`, `SOURCES.md`, and exactly ONE selected `runs/<ID>.json`. `RUNS.md` is the human-readable complete run catalog. `RUNBOOK.md` gives exact dispatch/release procedures and commands. `evidence/TEMPLATE.md` is the receipt. `validate_plan.py` verifies plan structure, not software.
3. Reconcile live/main, predecessors and competing PRs; freeze a fresh base, approved card, donor evidence, fixtures, leases, target and applicable privacy/operational review. Only coordinator-certified READY cards are dispatchable. No card is READY at document creation; first-wave cards are scoped in detail and await these gates. Later cards are scoped user outcomes, not permission to improvise or estimate compliance.
4. Execute one card from test-first to verified release. Start the next ready card only after evidence/handoff. Run independent lanes concurrently when their write scopes and contracts do not collide. Promote completed slices serially on the shared production host.

## 1. Product decision and market focus

Positioning: **The intelligent professional network for the future of work.** A candidate should find relevant, trustworthy opportunities; demonstrate competence; form useful relationships; and apply without repeated paperwork. A professional should have reasons to return when not job seeking. An employer should receive relevant, truthful applications and communicate outcomes, not face a flood of low-quality AI submissions.

Proposed first market: Finland, Finnish/English, ICT/data/engineering and adjacent early-career professionals, students, freelancers and small employers. Validate the specific cohort with interviews, usability tasks and real employer pilots. Broader industries/geographies follow verified language, sources, laws, employers and user demand. Do not equate imported vacancies with participating employers. Do not try to win a global network-size contest on day one.

**North star:** candidate-confirmed useful opportunities (qualified interviews, genuine employer/professional conversations, paid projects, collaborations) per active hour of user effort, reported by cohort, with clear definition and denominator. Keep interview/collaboration measures separate rather than conflating likes with career outcomes. Secondary metrics: time to relevant opening, search precision, stale/duplicate share, response and follow-up rates, weekly returning professionals, real two-way interactions, cost per useful outcome, successful application completion, and user-rated design quality. No invented outcomes; no tracking private content by default.

### What we are solving

The needs registry (`NEEDS.md`) ties each feature to research or a testable hypothesis. 2026 evidence includes iHire's US employer/candidate survey (1,054 candidates, 318 employers; 57.5% cite no employer response and 39.3% cite fraudulent/ghost jobs among frustrations), LinkedIn's March 2026 announcement about reducing synthetic engagement and generic posts, and the owner's actual SmartPloy screenshot and speed observations. These are not Finnish prevalence estimates. LinkedIn already supports AI search, filters, saved jobs and job tracking; our differentiation is better execution, not claiming those functions are absent. Finland-specific demand, price willingness and social use are unverified. Run user research during preflight/pilot; do not make a months-long research project a blocker for obvious existing Jobs improvements.

## 2. Scope boundaries and product depth

| Domain | Long-term capability | First useful release |
|---|---|---|
| Jobs | Fast search, rich filters, freshness, source provenance, saved jobs, alerts, salary transparency, native opportunities | Compact list/detail browsing, no full-catalogue startup |
| Applications | One profile, truthful CV/letter, supported real form assistance, exact receipt and follow-up | Existing V4 journey through observed review-ready on real authorized site |
| Identity | Deliberate professional identity, projects, evidence, qualifications, portable profile | Own profile and private preview, then opt-in member-visible handle |
| Social | Text/project/opportunity posts, following feed, comments, reactions, bookmarks, topics, controlled recommendations | Real scoped post lifecycle; member safety from first exposure |
| Network | Relationships, referral requests, meaningful introductions, discoverability controls | Opt-in exact-handle follow and block |
| Messaging | Mutual messaging, report, notifications, conversation controls; optional realtime | Two members can send and receive genuine private messages |
| Employers | Verified companies, native jobs, applications, status, recruiting workspace, recruiter roles | Review-authorized employer page and job with exact lifecycle |
| Career AI | User-controlled assistance, skills gaps, interview prep, learning, professional writing | Reviewable suggestions based on user-approved evidence |
| Work ecosystem | Contracts, freelance proposals, collaborations, events, industry groups | One legitimate opportunity at a time; no payment/escrow until separately approved |
| Trust and growth | Safety, data controls, moderation, responsible ranking, governance, performance, localization, subscriptions | Mandatory safety checks in every vertical slice; dedicated improvements only when they solve real user pain |

**Not in scope:** indiscriminate copying of proprietary interfaces, social scraping or automation, fake users/posts, forced public CVs, mass auto-submits, automatic recruiter decisions, unsupervised outreach, unauthorized employer actions, gambling with identities, new microservices solely for prestige, or speculative disabled UI. No claim to outperform LinkedIn globally until comparable usability/outcome evidence supports a specific claim.

## 3. Architecture: depth without unnecessary complexity

Retain current React 18/Vite/TypeScript, FastAPI/Python 3.12, PostgreSQL 17, Caddy, existing OIDC, Docker, native Woodpecker/GitHub CI, browser companion, existing ObumAI bridge and Playwright path. Use a modular monolith, explicit server-side permissions, bounded projections, tenant-safe caches if proven necessary, additive migrations and consistent UI. Route modules can split lazily; use explicit response contracts and indexes. Shared API router, migrations, auth, account erasure, theme, shell and CI are protected integration surfaces. No new framework, graph database, event bus, Redis/Valkey, vector DB or Rust service by default. Measure before change; selective Rust only with meaningful end-to-end benefit over optimized SQL/Python. Reuse-first in every run.

The platform is not an assembly of Komplasku-style static independent sites: it shares identity, data and deployment. Maintain independently testable feature modules and narrow PRs, but never claim independent production deployment if shared release is serialized. No repeated copies of shared auth or design tokens. See `CONTRACTS.md` for identities, ACLs, data lifecycle, feed, search, employer and AI boundaries.

### Integration with what exists

Main already includes private profile/CV editing, a search/preferences/ranking layer, private saved jobs, application workspaces, document exports, browser handoff/receipts, source worker, and an OIDC bridge. Source and test files were inspected; real coverage still must be proven per run. Current general search still obtains the whole catalogue in `/api/v1/search-results`; the new startup only defers it and caps rendered job cards. Reuse the paged CV matching endpoint and existing job metadata before adding a competing search engine. The prior performance build and container health passed per operator log; exact signed-in screenshot shows compact Home. Final public release receipt must be refreshed before a new deploy. Do not mislabel source functionality as live or assume real employer AutoApply acceptance.

Important first-party donor discovery: **PR #295** contains real social profile/follow/block/mutual-message models, PostgreSQL migration, React panel and tests. **PR #296** adds recipient-only message reporting and restricted moderation. They are open old candidates, not current main, not assumed safe to merge. Extract only the required part, reconcile schema numbers and tenant rules with current main, and extend erasure/retention. PR #350 contains a one-action Home design candidate; never merge its broader old branch merely to use a component. Existing UI skill CLI workflow is real and should be reused, not cited as an unexecuted brand claim. Exact paths/pins in `SOURCES.md`.

## 4. Aesthetics and interaction standard

Light mode is the primary visual identity; preserve explicitly saved dark preferences. Native white canvas, gentle gray surfaces, near-black text, restrained teal/cyan brand. No brown/yellow/orange decorative colors, strong competing blue fills, oversized application tiles or redundant page titles. Use one consistent component language, not successive style overrides. The site should feel like a modern social product with recognizable navigation and excellent content density. Design complexity belongs under the surface. Full layout, color, typography, screen state, responsive and accessibility specification in `DESIGN.md`.

Benchmarks: LinkedIn job browsing (filters, job details, saves, tracker), Facebook content composition and community flows, Instagram media/portfolio and Following control, X compact timeline/filter control, Apple HIG layout/accessibility, Linear responsiveness. Use independent original design; proprietary assets and source code are not donors. Benchmark measured tasks, not aesthetic copying. Every new route must have working loading, success, empty, retry, stale and permission-denied states; no mock engagement stats, fabricated success, inactive navigation or feature flags that masquerade as shipped capabilities.

## 5. Waves, milestones and sequencing

These are target planning windows from approval, not promises, dates of completion or authorization to widen scope. The queue is a dependency graph, not a calendar. Start ready independent work in parallel only under coordinator leases. Critical AutoApply remains a P0 lane; a visual or social task must not postpone it. Early social pilot is restricted to opted-in test members with assigned moderation and privacy approval. Each individual run releases as soon as qualified, not at wave end.

| Wave | Target window | Exit outcome | Run IDs (exact predecessors in queue) |
|---|---|---|---|
| A: jobs and core experience | First 1-3 weeks | White-first coherent Jobs, split pane, bounded query, usable private application journey; speed baseline | R001-R014 |
| B: identity and professional network | Weeks 2-8 | Editable opt-in identities, discoverable member profiles, real posts/chronological feed, mutual messages with reporting | R015-R032, R074-R075 |
| C: employers and opportunities | Months 2-4 | Real verified company, posted vacancy, consented candidate packet, status and communications | R033-R044 |
| D: intelligence and career retention | Months 3-6 | User-controlled AI, evidence, learning, interview prep and trustworthy recommendations | R045-R055 |
| E: work ecosystem | Months 5-12 | Projects/freelance/events/communities, employer pilot revenue, focused expansion | R056-R064, R073 |
| F: proven scaling | 2027-2030, evidence gated | Broader languages/markets, media/realtime where needed, trust controls and scalable operations | R065-R072 |

Wave ranges group product outcomes only; dependencies are authoritative. Some later safety/scale cards may become necessary earlier; approve an explicit reorder or insert a smaller run, never bypass a gate. No forced migration of all current private candidate users into a social network.

### Immediate dispatch order (after approval)

- **Jobs/UI lane:** R001 then R002 then R003/R004, using existing search UI and API. R003 is genuine server-side general pagination; R004 retains personalized ranking semantics. R010 addresses performance on proven bottlenecks. R005-R009 build directly on these rather than expanding into unrelated job-board features.
- **AutoApply lane:** R011 can start from existing V4 main alongside R001. R012 validates the other supported executor; R013 actual submission/reconciliation only with separately authorized exact employer/application. R014 independently keeps candidate-visible follow-up honest. Do not wait for social network or rewrite the executor.
- **Identity/trust lane:** R015 profile owner-only can start independently of the Jobs/UI and AutoApply lanes, R016 discoverability/withdrawal/reporting, R017 project evidence, R018 search; claim only when shared API/migration lease permits. Existing PR295/296 are examined for exact reusable pieces in each card. R019 follow, R020 first real posts, R021 chronological following feed, R022/R023 interactions; R025 genuine mutual messages can run once follow/safety ready. R032 real feed Home can release once chronological feed and coherent shell are ready, without waiting for DMs, media or notifications. Keep first network use to a moderated invited cohort. Home becomes feed only with released real feed and clear Jobs/Apply route.

### Adoption gates (targets, not predictions)

Pilot A: propose 10 candidate task sessions + 5 employer interviews; record recruitment and prototype issues. Compare existing vs new Jobs flows on same synthetic/authorized vacancies (5 tasks, measure completion/time/errors; no fabricated job/ATS activity). Aim >=90% task completion and >=30% median improvement in time to open a relevant posting; investigate failures, not declare victory from small samples. Production performance: usable signed-in task <=2s p75 (excluding intentional external IdP challenge), LCP <=2.5s, INP <=200ms, CLS <=0.1 p75 by device; controlled benchmark and field numbers separate.

Pilot B: invited opt-in participants; propose 100 active professionals, 10 real participating employers, evidence of meaningful replies or collaboration, not signups alone. Track 4-week retention and conversation quality by cohort; no mass invitations or fake content. Expand only with functioning reports, operator coverage, abuse testing and data rights. Treat targets as hypotheses and recalibrate with pilot evidence.

Pilot C: willingness-to-pay interviews + actual paying employer pilot; validate employer response SLA as a product target before public commitments. Native applications must be visible to authorized roles only, status history auditable, candidate may withdraw. No autonomous hiring decisions. Keep consumer basics free initially; no payment integration until scope and authorization clear.

## 6. Run execution and governance (Komplasku pattern adapted)

The package contains 75 run cards. R001-R018 have detailed contracts and fixtures, except R013 (separate real submission authority and decomposition gate). That means 17 `SPECIFIED_PENDING_GATES`, 58 `SPEC_REQUIRED`, zero `READY`. Late-numbered R066, R073-R075 are explicitly scoped follow-on/independent outcomes; dependency IDs, not numbering, control readiness.

Each JSON card identifies a user need, concrete action, inputs/outputs, intended module, dependency IDs, code boundaries, donor leads, exclusions, ordered steps, positive/negative fixtures, candidate tests, release target, risk gate and handoff. Cards have two specification levels: `SPECIFIED_PENDING_GATES` (first-wave exact action/fixtures/path/test proposals, still need current source, skill and operator approval) and `SPEC_REQUIRED` (precise outcome and acceptance but missing implementation-level choices; refine one card before dispatch, split if needed). No card is claimed as executed. Later estimates are deliberately not blanket five-minute promises. Maintain one human/agent owner per run and exclusive leases for shared files. Integration owner alone edits queue/contract/lease status, coordinates migrations and serializes release. No automated dispatcher is assumed. Manual coordination is sufficient for initial runs.

Run sizing: small S (about one focused work session, e.g. 30-90 engineering minutes if pre-provisioned), M (1-3 hours engineering effort), L (requires decomposition or external/operational approval before dispatch). Time windows are planning estimates, not elapsed CI/deploy promises. Allocate >=40% of run capacity to tests, security, evidence and release, not all code. If a run cannot fit, split before assignment into a smaller complete user outcome or mark blocked and choose independent ready work. Do not accumulate feature code in mega-branches. Never weaken a safety gate to fit a time target. CI and operator deployment may take longer than implementation.

States: `SPEC_REQUIRED` -> `SPECIFIED_PENDING_GATES` -> `READY` -> `IN_PROGRESS` -> `LOCAL_TESTED` -> `COMMITTED` -> `CI_QUALIFIED` -> `STAGED_ACCEPTED` -> `DEPLOYED` -> `SIGNED_IN_VERIFIED` -> `LIVE_VERIFIED`; `FIELD_VALIDATED` for required external user/employer acceptance. `BLOCKED` with exact cause/next action may be entered from any state. Use current V4 ledger mapping; no tests/CI/live claim without exact evidence. An internal pilot is a real qualified feature for its named cohort, not broad release. Publicly visible external actions always require the actual permission gates.

### Tests/release and evidence

Every change gets exact-head GitHub and native Woodpecker CI, actual applicable skill receipts, focused and full regressions; after qualified merge to main, exact-main CI, authorized immutable-SHA production promotion, existing backup/migration/health/image/API/public parity/extension/worker/live acceptance, signed-in route action on target cohort, evidence and rollback. Existing optional-review supersession remains: direct technical review required, no separate independent peer approval unless a separate current safety/legal rule requires it. Record source, sanitized/adapted code and donor provenance, test output and limitations. No raw CV, email, cookies, tokens, private messages or applicant answers in logs/receipts. If authorized server access unavailable, provide qualified command to owner and keep status `CI_QUALIFIED` / `DEPLOYMENT_BLOCKED` until output arrives. Read `RUNBOOK.md`.

## 7. Implementation economics and future decisions

Proposed business model: free professional profile, basic social networking and basic job search/applications; employer tools/verified recruitment features subscriptions; optional premium candidate AI after usefulness and cost validated; transparent promoted posts only when advertising controls and product demand justify them. No pay-per-spam, sell applicant data, autonomous AI outreach or covert targeting. Manual pilot invoicing may precede billing system. No paid resource creation or new vendor without approval. Job market, subscription willingness and platform participation are hypotheses, not financial forecasts.

Keep private candidate and public/member profile data separate. Moderation is an operating responsibility, not only UI: named trained coverage, clear standards, notice/action, review, appeals, escalation, data retention and response targets before release. EU GDPR and DSA applicability requires review, and AI recruitment/targeted employment use may be high-risk under AI Act Annex III; legal classification, regional labour law, safety and data protection gates precede affected capabilities. No compliance guarantees from plan.

## 8. Success and stop rules

No run starts without a user need ID, action, acceptance and useful independently exposed outcome. A worker cannot add "future architecture" unless it is required to complete the selected action. If user research disproves a need, defer/remove that card and dependencies through explicit controlled change. Security/privacy defects, data leak, unusable interaction, false external receipt, unmoderated exposure or significant performance regression stop promotion. Leave previous working version live and record rollback. If a dependent feature is blocked, continue independent ready lane; do not repeatedly plan the same thing. Feature breadth follows real usage, and complexity/depth should be measured by completed workflows, not number of files or services.

**Proposed authority:** once approved, save this package under `docs/roadmap-2027/`, add link to `docs/v4/START_HERE.md` and root `AGENTS.md` without overriding V4 safety. The owner approves substantive scope changes; the coordinator updates run readiness/evidence. This package is a planning artifact only. No product implementation or deployment is claimed.
