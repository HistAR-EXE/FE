# Lane1 graphics checkpoint — 27 November 2026

Branch `feat/world-3d-perf`, based on FE `d470b76`. User review runs in the existing application at `http://127.0.0.1:5173/quests`; guest scene preview is `/living-world`, API is local port 8081. Local DB was backed up before applying the standard migrations through V115. No production deployment is part of this slice.

## Implemented

- A renderer-owned neutral PMREM cache replaces environment regeneration by each scene. Scene Kits release leases; renderer cleanup disposes the GPU target. Cache entries also invalidate on WebGL context loss/restoration, including a rebuild while context is lost, and detach their listeners on disposal. Lazy R2 loading, PMREM sigma/resolution, scene intensity and shadow settings are preserved.
- The S2 cook and all six S2 person roles use the existing authored character system. Clothing, accessories, animation/IK adapters and non-S2 selection remain unchanged. Art retains its review-pending provenance labels.
- Graphics checks have their own `tests/world-3d-perf` folder. The scene-depth desktop adaptation removes only the phone viewport pass from the existing suite; teammate-owned scripts remain untouched.

## Verified

One fresh combined run passed **24/24** tests: renderer resource ownership/retry/disposal, S2 selection/costume/rig/contact, existing authored-character, rig-motion and shader-warmup regressions. The subsequent context-reset regression failed as expected before the fix, then the current cache suite passed **6/6**, covering listener cleanup as well. Red/green evidence is saved in the machine-local workspace evidence folder. Independent static spec and final quality reviews passed, including re-review of the context-reset fix.

## Gates still open

After stopping overloaded concurrent validation runs and retrying, full-project TypeScript, graphics-only strict TypeScript, targeted ESLint and diff whitespace checks all passed. Full frontend ESLint also exited successfully with 0 errors and 15 warnings in unchanged files. The final production build exited successfully: Vite 25.95s plus PWA generation (151 precache entries). Earlier interrupted attempts are not counted as successful builds.

The actual local guest S0 reached `ready` without page errors and was photographed. The owner also confirmed `/quests` opens. Its initial diagnostic `prepareMs=32837` is a raw preparation value, not an accepted startup/FPS benchmark. The local product remains at port 5173 in dev mode for owner feedback; no preview switch was made.

GPU checks passed on real Intel UHD at 1440×900: desktop rig/depth 12 checks; costume/lamp/source-panel 6 checks; four same-renderer S2↔L1-B transitions kept generations=1 and reached reuses=4. All 18 zones were photographed. Default underground views were recaptured using production enterZone spawns after the first test fixture's generic [0,0] position produced misleading wall-facing views. Test fixture changes do not modify product navigation.

Machine-local evidence is in workspace docs/world-3d-perf-2026-11-27: manifest.json, desktop-contact-sheet.jpg, desktop-cache-final/results.json (final cache cycles and zone-correct render counters), desktop-tour-canonical/results.json (correct default spawns), scene-depth/results.json and costume-visual/results.json. Their pinned build index hashes match. The final cache-only run followed a helper fix selecting s2Render versus zoneRender by the current zone; the reused canvas can retain both keys. Cache reuse assertions and canonical per-zone samples were unaffected by that diagnostic fix.

The S2 sample in the canonical capture was about 24.55 FPS, with 271 reported calls, 464358 triangles, 222 geometries, 91 textures and adaptive pixel ratio 0.70. Another same-candidate sample was lower. These are informational samples under current desktop load while the owner was reviewing the app, not a controlled before/after or idle-machine performance acceptance. The machine previously showed about 1.3 GB free out of 16 GB RAM; that observation does not establish the cause of low FPS.

Visual review found S5 still schematic in materials/landscaping compared with the other scenes. It needs a dedicated art/lighting pass. Authored characters remain stylized review candidates. Captured images and functional passes do not close art or historical/costume approval.

No claim is made that shader long tasks or the Intel UHD FPS target are resolved. No natural-account 24-activity/8-chain acceptance, historical/costume approval, A17/C06 source unlock or A24 licensed media unlock is implied. These belong to separate review gates and the teammate's UI/E2E/content lane.

## Reproduce focused checks

From `FE`:

```
node --import tsx --test tests/world-3d-perf/environment-cache.test.mjs tests/world-3d-perf/s2-authored-characters.test.mjs scripts/authored-character.test.mjs scripts/rig-motion.test.mjs scripts/world-shader-warmup.test.mjs
node node_modules/typescript/bin/tsc -b
node node_modules/eslint/bin/eslint.js src/features/living-world/WorldScene.tsx src/features/living-world/r2/r2Assets.ts src/features/living-world/r2/r2Runtime.ts src/features/living-world/r2/rendererEnvironmentCache.ts src/features/living-world/r2/r2Village.ts
```

For the GPU scripts, pass an evidence folder and a completed production-build folder as the two arguments. Use `LW_QA_STATIC_PREVIEW=false`, `NODE_DISABLE_COMPILE_CACHE=1`, and `PW_TEST_SCREENSHOT_NO_FONTS_READY=1`. Run serially on real Chrome/desktop GPU:

```
node tests/world-3d-perf/scene-depth.desktop.mjs <evidence> <build>
node scripts/costume-lamp-visual.browser.mjs <evidence> <build>
node --import tsx tests/world-3d-perf/desktop-tour.mjs <evidence> <build>
```

Guest navigation fixtures isolate scene rendering. They do not exercise signed-in progress persistence. Inspect the resulting images before making visual acceptance claims.
