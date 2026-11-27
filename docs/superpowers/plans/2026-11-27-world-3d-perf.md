# Desktop 3D performance and look-development plan

> Execute the user-approved Lane1 scope. FE branch: feat/world-3d-perf, base d470b76. Keep UI/HUD, FE/scripts and backend source untouched for Phát. Reproducible graphics checks live in tests/world-3d-perf; machine-local runtime/evidence live in workspace docs/world-3d-perf-2026-11-27.

**Goal:** Keep the real local product available for owner review, reduce repeated environment generation and finish S2 authored people; inspect the remaining desktop camera/light views.

**Architecture:** One neutral PMREM resource belongs to each WorldScene renderer, not each scene Kit. Scene leases expose the same texture and a harmless scene-release method. Renderer unmount explicitly disposes the cached target before renderer.dispose. Lazy R2 loading is retained. S2 uses the existing authored character implementation and CC0 rig; no narrative/backend action changes.

**Tech:** Existing React/Three, node:test+tsx, Playwright/Chrome and current local Spring/Postgres.

- [x] Verify clean/latest FE master and create feat/world-3d-perf; preserve other repositories.
- [x] Back up local-db before standard V110–V115 migrations; start current BE8081 and FE5173 bound to loopback.
- [x] Red/green environment-cache tests: one generation across scene changes, distinct renderer ownership, scene disposal cannot invalidate a later scene, explicit renderer disposal exactly once, failed factory retry.
- [x] Integrate cache in r2Assets/r2Runtime/WorldScene; expose cache counts only in canvas diagnostic data; full-project TypeScript and targeted lint pass.
- [x] Finish S2 authored bodies/accessories with existing role/clothing settings; CPU checks retain rig, clothing and hand-contact contracts. Visual A04 review remains in the desktop GPU gate below.
- [x] Build a pinned production/PWA candidate. Local guest S0 reached ready without page errors; owner confirmed the product UI opens.
- [x] Desktop rig/depth 12 checks, costume/lamp 6 checks and all 18 zone photographs captured; underground defaults use production enterZone spawns. Teammate-owned scripts unchanged.
- [x] Four same-renderer S2↔L1-B transitions reused one environment (final reuses=4); inspect screenshots and record actual pass/fail limits and local review links. No historical/costume approval implied.
- [ ] Close S2 idle-machine FPS/shader long-task gate after CPU/GPU profiling; current samples remain informational.
- [ ] Refine S5 materials/landscape/lighting and close character art review with the owner. Current graphics are review candidates.

Design selection: renderer-owned deterministic environment caching is preferred over timed/global cache (ambiguous cleanup/cross-context resources) or lower-resolution lighting (visual change before measurement). Keep original PMREM dimensions, sigma, materials and scene intensity. Character changes reuse authoredCharacter rather than replacing animation contracts. Unopened source gates remain unchanged. User has authorized implementation and local review; no extra design approval loop is needed.
