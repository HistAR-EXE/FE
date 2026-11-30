# Bến Dược sanctuary refinement

User-requested implementation based on the three supplied interior/statue photographs and screenshot of the current scene.

- Replace the generic sphere-based portrait with a sharp identity-preserving reference illustration, preloaded only in S5, mapped to a shallow relief. It is not a scanned 360-degree statue.
- Rebuild the central red stone surround, flag and dedication, bronze relief disc, stepped carved altar, flowers, paired cranes, candles, wreaths, lit wall panels, ceiling lattice and floor inlay. Do not fabricate readable martyr names.
- Keep existing approach/collision coordinates, offerings and journal flows. Frame the hall between columns; keep the avatar and companion from obscuring the portrait while inspecting it.
- Share resources and batch static coloured geometry. Dispose scene-owned portrait clones; retain the source loader cache for revisits. Maintain desktop and small-screen routes.

Validation: TypeScript/ESLint, existing memorial/path/journal tests; independent front/close/oblique rendered captures with portrait resolution and draw-call checks; actual gameplay offerings/journal/return on 1440px and 390px; production build. Integrate only after verification and preserve remote master history.

Asset provenance and complete generation prompt: `src/features/living-world/r2/assets/art/BEN_DUOC_PORTRAIT.md`.

## Verification completed 2026-11-30

- 14 memorial/journal/navigation tests pass; 8 profile tests pass after fast-forwarding teammate commit e67598c.
- Final TypeScript and focused ESLint exit 0. Production release build exits 0.
- Studio captures: front, close and oblique; 1261 x 1247 portrait; 16 draw calls and 165,614 triangles for static architecture in the measured oblique view (excludes gameplay actors).
- Final production gameplay QA passes at 1440px and 390px, zero page errors: hall arrival and camera inside front columns, native-or-better pixel ratio, all three offerings, private journal save/edit/reload/delete, return to station and revisit from Menu.
- Fixed a follow-camera conflict: player-follow translation no longer offsets an active memorial inspection. Companion and avatar do not obscure hall inspection. S5 adaptive resolution never drops below native.
- Evidence outside the repo: workspace docs/ben-duoc-sanctuary-2026-11-30/release-qa/results.json and rendered captures.
