# R003 release remediation — dependency drift

Authority: approved roadmap v0.1.0 R003, V4 §§10,13,14, issue #359. Base `c55fea7b3b471f94f52e0d56d79b5ccb201a02e2`. R002 remains last owner-reported production release. The owner release gate refused deployment before host mutation.

## Observed failure

- Exact successful PR tree `a7067bbf99a3a32187d4c9d70af282f10e3245bd`, candidate da10989a01f6154c6e43daade2650aafa98849d3, GitHub CI 47381302030 and native #415.
- Same exact tree on merged main: GitHub CI 47400437383 failed; native #416 failed. Backend job 145277096891: 226 failed, 1189 passed; failing test summary consistently reports `TypeError: get_logger() takes 1 positional argument but 3 positional arguments (and 1 keyword-only argument) were given`. Traceback points to installed FastAPI telemetry/_asgi.py:332, calling OpenTelemetry logs API. Compose job 145277096504 built images, applied migrations, then failed API health. Browser and web jobs passed.
- Compare complete installed package lists from successful backend job 145209839349 and failing job 145277096891. Both installed FastAPI 0.165.1; the sole changed listed version is opentelemetry-api 1.45.3 -> 1.46.0. This supports a focused dependency compatibility hypothesis. Compose also installed 1.46.0; its specific API health traceback was not captured in job output.

## Narrow correction

Pin opentelemetry-api==1.45.3 in existing pyproject.toml (already a transitive package, now explicit). Existing pip installs in GitHub CI, native CI and Docker consume the same project metadata. No runtime source, schema, application privileges or tests changed; no new package family. Existing API/health tests are the observed RED regression. Full new candidate and exact-main gates are mandatory; compatibility not yet verified by fresh rerun. Temporary pin should be removed or updated only after qualified upstream compatibility and security review. This is not a complete dependency lock.

COPIED: none. ADAPTED: existing dependency metadata at pinned base. INTEGRATED: existing install paths. NEW: explicit compatibility constraint and evidence. REA NOT_APPLICABLE: exact logs and source available. Read and applied pinned Superpowers systematic-debugging and verification-before-completion guidance; no executable skill run claimed. No user/production data accessed. Timing NOT_MEASURED.

No release or signed-in acceptance claimed. Retain R002 as previous release, preserve original deployment/rollback gates. Do not start dependent R004 until applicable R003 acceptance is reconciled.
