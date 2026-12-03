# Design contract | proposed white-first original visual system

## A. Product quality and visual philosophy

Aesthetics is a release criterion, not decoration. Sophisticated logic, simple surface. Benchmark interactions from LinkedIn (dense list/detail and persistent search context), Facebook (composer/audience and community workflows), Instagram (media, visual profiles and mobile feed controls), X (compact conversation/timeline and Following), Apple HIG (hierarchy/spacing/accessibility), Linear (quick navigation). Do not reproduce protected assets, layouts pixel-for-pixel or branding; make a distinctive SmartPloy system. Compare actual tasks and accessibility across devices. The latest owner screenshot shows oversized method cards, too much vertical gap, bright blue state blocks, low contrast blue links, multiple selected-looking sidebar items; those are regressions to remove, not design references to preserve.

## B. Token proposals (freeze after R001 prototype and contrast check)

| Semantic role | Light primary | Dark optional |
|---|---|---|
| Canvas | #FFFFFF | #0B0B0D |
| Quiet canvas/panel | #F5F5F7 | #18181B |
| Raised surface | #FFFFFF | #202024 |
| Subtle divider | #E5E5E7 | #303036 |
| Interactive boundary | #76767A | #85858B |
| Primary text | #1D1D1F | #F5F5F7 |
| Secondary text | #52525B | #B9B9C1 |
| Link/accent text | #006B77 | #55DAE3 |
| Primary action fill/text | #111113 / #FFFFFF | #F5F5F7 / #111113 |
| Focus | #006B77 | #55DAE3 |
| Error (text + icon/message) | #A62334 | #FF9CA8 |
| Success (text + icon/message) | #12633C | #8CE0AD |

Palette is proposed; check actual combinations incl hover, disabled, focus and selected. Decorative divider not the sole interactive boundary. No brown/yellow/orange decorative use. Retain accessible error/safety semantics even if brand palette restrained. Brand logo unchanged unless separately approved. One accent; no ornamental gradients or heavy colored blocks. White default only when no saved preference; preserve explicit dark/light, update first-paint HTML/meta/theme bootstrap, no flash. Do not silently override saved theme. OS preference may be offered as a third option only when working end to end and approved.

Type: system stack `-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`, 14px metadata, 15-16px body, 18-20px section, 24-30px primary title, 600 weight title, 400-500 body. Responsive clamp only where needed. Existing local fonts not removed globally until measured/verified. No remote font blocking or artificial tiny type. Spacing base 4,8,12,16,24,32; 8-12px radii, thin separators, minimal shadows, no thick borders. Desktop controls min 36-40px where feasible, touch targets >=44px; keyboard focus visible, contrast ordinary text >=4.5:1 (large >=3:1), nontext controls >=3:1 as applicable, no state by color only. Respect reduced motion; no spinning logo/splash as fake progress. WCAG 2.2 AA target, verified per route not blanket conformance claim.

## C. Layout and navigation

Before social feed: real existing Home and Jobs/Apply/Applications/CV routes; quiet header, no repeated heading or fake feed. After R032: desktop header (logo, global search only for real available types, notifications if functional, account menu), side nav (approx 200-240px, collapsible) Home, Jobs, Network, Messages, profile accessible by avatar, applications accessible from Jobs/Career. Keep actual tools in More. Mobile <=5 primary destinations (Home, Jobs, Network, Messages, Profile or More), no dead tabs, separate search and detail views with history/back/focus restore. Layout max content width ~1440; feed centered 560-720px, optional right context 260-300px on wide displays only if useful. No nested independent scrollbar when avoidable; preserve scroll position. Top navigation height ~56-64px. Use flexible content not device-specific brittle pixels. At 320, 390, 768, 1024, 1440 widths and 200% zoom no horizontal scroll or hidden action; 400% reflow per applicable WCAG. Default light screenshots plus dark parity.

Jobs: one compact filter/search toolbar; 320-420px result list and flexible detail area on wide screens; mobile list -> detail -> back retains filter/scroll. Show title/company/location/work arrangement, verified publication vs last-observed separately, salary only if sourced, trust/source indicator, short snippet. Selected card semantic aria-current/pressed with clear focus. List initially 20-30; server bounded query, no raw private payload in list. Details include responsibilities, requirements, original source, application URL, expiry/status and match explanation only where appropriate. One primary Apply action with existing review modes disclosed; Save and source link as secondary. Keep currently supported Manual/Assisted/Automatic actions and exact selected key/CV gates. Unknown or stale data explicit, no automatic employer submission. Header search preserves context and explicit filters. Empty states actionable. No competing 3 huge buttons per result; do not collapse into inaccessible menus.

Home/feed after actual social capability: composer (only implemented media/project/opportunity actions), chronological Following feed and real posts; For you/topic filters only after working. Feed card: author/avatar/name, explicit visibility, timestamp, content, media with alt text, linked real evidence, concise actions. Clear edit/delete/report and owner visibility. Avoid vanity metrics and engagement bait, use honest zero and no manufactured content. Feed is paged, no forced infinite scroll, no private drafts/CVs. Cold-start empty feed offers real opt-in discovery and existing Jobs utility; never seed fake posts. Profile layout: header name/headline/availability, evidence and projects first, About, timeline, verified vs self-asserted; preview/visibility, no raw applicant data. Company page distinct from user, role/verification clear. Messaging: two-pane desktop conversation list/active thread, mobile back, pending/failed/retry without duplicates, no fake presence/read receipts or E2EE claims. Report/block available; only real notification count.

Career workspace: quiet one-task action; separate CV editing, manual/assisted/auto flow and application case status. Preserve V4 scope/permissions. Application review, pause, Stop, attachment evidence and final consent prominent, not decorative. Employer workspace separate authorized role, no candidate CV exposure unless explicitly shared. Form labels, inline validation, durable confirmed states and useful empty actions. General settings grouped by audience/privacy, account, search, theme and safety.

## D. Interaction and quality gate per run

- Sketch exact current screen, compare real reference interaction, produce actual component screenshot (not illustrative only), verify rendered 320/390/768/1440 light and dark; 200% zoom, keyboard tab/Enter/Escape/back, focus restoration, screen reader semantic roles and relevant RTL/localization edge cases. Verify no dead links, default selections are truthful, reduced motion and error recovery. Use actual user task and all states.
- Before/after benchmark same fixture and device/network; collect LCP/INP/CLS, useful action timing, request count, JS transfer, query/response p50/p95. Proposed budgets: warm interaction feedback <=100ms, signed-in usable p75 <=2s, p75 LCP<=2.5s/INP<=200ms/CLS<=0.1. Initial Jobs/feed <=30 rows, payload budgets in cards; distinguish benchmark fixture vs field data. No production performance claim from CI.
- Existing workflow `.github/workflows/smartploy-ui-skill-tooling.yml` executes pinned UI/UX Pro Max CLI, Taste real SSR copy lint, Impeccable detector; review actual pin and commands at dispatch; update real rendered fixtures for changed routes under explicit CI lease only if needed. Read Apple HIG and Apple Design skill; apply guidance, no fictitious CLI for text-only skills. Record exact commands/output/finding->change, before/after screenshots, actual browser tests. If tooling inaccessible, record blocker, no pretend execution. See SOURCES.md.
- User comparison task: locate relevant vacancy, inspect description without losing context, save, apply path; publish/edit/withdraw profile/post; follow, message, report; employer posts/updates. Test only released paths. Target >=90% completion on small pilot tasks, measure task time/SE errors; capture visual score 1-5 and qualitative reasons. User research needed before superiority claim. Accessibility defects, misleading states, privacy/consent regressions and major performance regressions block release.

## E. Screen blueprints (original conceptual structures, not screenshots or implemented controls)

Desktop Jobs — first priority R002/R003:

```text
┌ SmartPloy  ── Search jobs ────────────────  Account ┐
│ Home  │ Role / keyword    Location     Filters     │
│ Jobs  ├──────────────────┬─────────────────────────┤
│ Apply │ 25 results       │ Data Engineer           │
│ Apps  │ title / company  │ Company · Helsinki      │
│ CV    │ location / mode  │ Posted / checked / pay  │
│       │ source / date    │ Apply   Save*   Source  │
│ More  │ ──────────────   │ Responsibilities        │
│       │ [selected row]   │ Requirements            │
│       │ ... Load more    │ Why shown / unknowns    │
└───────┴──────────────────┴─────────────────────────┘
* Save shown when canonical save run R005 is live.
```

Desktop Home — only after real feed and shell R032 (other actions appear only when their runs are released):

```text
┌ Logo  ── Search available types ─────────  Account ┐
│ Home     │ Share a professional update            │
│ Jobs     │ [real composer]                        │
│ Network  │ Following    [other real views only]   │
│ Messages*│ ┌ Author · time · audience ────────┐    │
│ Profile  │ │ Meaningful post / project        │    │
│          │ │ Existing real actions            │    │
│ Career   │ └─────────────────────────────────┘    │
│ More     │ [load more]            Optional useful │
│          │                        context on wide │
└──────────┴────────────────────────────────────────┘
* Messages only when R025 is live. No placeholder tab.
```

Mobile: one scroll container, header with logo/search/account; real bottom destinations only (max five). Jobs filters via accessible sheet, list -> selected detail, Back restores query and selected row. Feed one-column, compose full screen on small widths, audience visible before publish. Messages list -> thread with durable send status, report/block and back. Profile preview -> deliberate publish/withdraw; no private CV on member view. Apply review controls stay visible at zoom and during browser handoff.

### Visual acceptance scorecard

For each new screen compare before/after at matching widths/theme using a 1-5 review rubric for hierarchy/scanability, spacing/alignment, coherent typography, color/contrast, interaction consistency, responsive layout, and clarity of loading/error states. Aesthetic target >=4/5 per dimension from owner/design review plus actual user task outcomes; subjective score is not a replacement for accessibility or tests. Record screenshot and one actionable finding per weakness, including before/after measured task time. No claim to beat competitor until comparative users evaluate same task. Keep component inventory to real uses: Button, IconButton, Input, Filter, Select, Dialog, Menu, Tabs, ListRow, DetailPane, Composer, PostCard, ProfileHeader, Avatar, NotificationRow, StatusText and Error/Empty/Loading. Adopt each primitive in first real feature that needs it, no isolated component-library sprint.
