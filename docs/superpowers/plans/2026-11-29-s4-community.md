# S4 Community Scene Implementation Plan

> **For agentic workers:** Use subagent-driven-development for the isolated rendering-budget task and independent reviews. The controller integrates the scene and verifies the application.

**Goal:** Make S4 visibly populated and active, using the attached baseline DOCX and museum references, while preserving current activity and navigation contracts.

**Architecture:** Integrate the existing, currently disconnected `s4CommunityNightZone.ts` into `buildCommunity`. Keep A07/A09/A11/A23 interactions in their existing owners. Batch only rigid scenery and cap visible point lights; retain animated actors, tool anchors, lamp flames and smoke as independent objects.

**Tech Stack:** TypeScript, Three.js, current authored rigs and CC0 environment assets, Node test runner, headless Chrome/Playwright.

## Reference and design decisions

- Baseline DOCX extracted to `../../../../docs/s4-community-2026-11-29/baseline-extracted.txt`: S4 definition, A07/A09/A11/A23, ambient CALM/ALERT/RECOVERY and reconstruction labels.
- Create coherent groups: performers and listeners, family farewell, market conversations, refreshments, food parcels and pottery, folk storytelling, and interpretive diorama observers. The existing enrichment module supplies 34 extra actors.
- Keep the entrance center clear by shifting the hawker group to the side. Move queued people outside the hall wall and the backstage roof away from the diorama pavilion.
- The diorama is an interpretive museum layer, with schematic geography and a reconstruction label. This does not establish a market or concert at a specific moment of Cedar Falls.
- Preserve existing quest, reward and activity IDs. Do not expose the module's unregistered exhibit proxies as new activities.
- Reuse the current `feat/world-3d-perf` checkout and existing authored assets. Preserve other pending S1/S2/S3/Chrono work.

## Task 1 Rendering budget

- [x] Create `src/features/living-world/r2/s4RenderBudget.ts` and `tests/world-3d-perf/s4-render-budget.test.mjs`.
- [x] First run tests that fail because the module is absent, then implement:

```ts
batchCommunityScenery(roots: readonly THREE.Object3D[], kit: Kit, protectedObjects: readonly THREE.Object3D[]): {sourceMeshes:number; batches:number}
limitCommunityPointLights(scene: THREE.Scene, maximum: number): {total:number; visible:number}
```

- [x] Geometry merging must preserve world positions, materials, UV attributes, shadow flags and layers. Skip invisible meshes/ancestors, transparent surfaces, skinned/instanced meshes and descendants of protected objects. Keep originals when a geometry set cannot merge.
- [x] Point-light selection uses descending numeric `userData.communityLightPriority`, stable creation order for ties, and leaves other light classes intact.
- [x] Verify with `node --import tsx --test tests/world-3d-perf/s4-render-budget.test.mjs`.

## Task 2 Scene integration and placement

- [x] Replace `buildS4NightCultureEnhancements` with `buildS4CommunityNightWorld` in `r2Village.ts`; use `sculptS4CourtyardTerrain` before stations are placed and return its height function.
- [x] Fix the two wrong `createBambooRootMound` signatures. Hide the old coplanar stage platform. Move the east queue beyond the wall, backstage westward, and the hawker off the entrance axis.
- [x] Remove unregistered exhibit proxies from this visual-only layer. Keep all existing interactive station groups and actors.
- [x] Initialize lighting priorities for the three main scene lights, then cap scene point lights to eight. Batch the seven new scenic roots, excluding actor wrappers, lamp flames and smoke plumes.
- [x] Freeze optional motion/flicker during ALERT/reduced motion, and skip layer updates while hidden. Use `updateWorldMatrix(true,false)` for rigid hand-goal wrappers.
- [x] Use the returned height function for the S4 camera clamp in `WorldScene.tsx`.
- [x] Add two adult supply walkers in `s4CommunityWalkers.ts`, using separated lanes behind the entrance, with eased travel and stationary turns, with time accumulated from clamped dt. Freeze their route clock during hidden/ALERT/reduced motion and resume continuously. Keep their hands on a carried parcel. Unit-test route separation, paused behavior and continuous resumption in `s4-community-walkers.test.mjs`.

- [x] Use a rig-only S4 preload together with authored S4 player/NPC bodies; improve texture sampling, protect readable resolution, and skip hidden S4 rendering.

## Task 3 Visual and behavioral verification

- [x] Add an isolated S4 studio helper and browser test under `tests/world-3d-perf`.
- [x] Establish the missing-integration failure, then verify actual constructed scene roots, actor population, original interaction IDs, the eight-light cap, protected entrance/approach space, reduced/alert behavior, renderer diagnostics and absence of runtime errors.
- [x] Capture entrance, courtyard, stage front/back, family hall, market wings, diorama and overhead views at desktop resolution. Inspect all captures for intersections, occlusion, grounding and readable activities before final CPU checks.
- [x] Complete independent specification and code-quality reviews; resolve important findings.

## Task 4 Final checks and evidence

- [x] Run TypeScript, scoped ESLint, meaningful current world unit tests and Vite/PWA build on the frozen implementation.
- [x] Store source hashes, commands/results, source register and PNGs in `../../../../docs/s4-community-2026-11-29`.
- [x] Report actual checks and measured limits; do not infer a universal FPS guarantee from a studio capture.
