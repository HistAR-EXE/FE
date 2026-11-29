# Living World graphics handoff — 2026-11-29

The current graphics branch completes authored Chrono/character work and expands the Củ Chi surface scenes S1–S4 while preserving canonical activities, checkpoints, and guest progression.

- S1: reference-informed perimeter, sentry, vents and landscape details.
- S2: village craft/life details, grounded props, hand grips and seated participants.
- S3: moonlit field, information pavilion, tunnel work and community music.
- S4: connected community module, 40 scene participants, market/hall/stage/backstage, folklore/logistics corners and an explicitly interpretive diorama.
- S4 performance: rigid scenery batching, eight visible point lights, optional 12/24 Hz ambient pose sampling, authored player/NPC rig-only preload, hidden-tab pause and clearer texture/text sampling.
- Walker routes pause before turning and preserve facing/travel alignment; explicit movement intent avoids premature foot locks during eased stops.

## Validation before remote integration

On 2026-11-29 the local candidate passed TypeScript, scoped living-world ESLint, 72 unit/regression tests across 15 files, nine live S4 activity/NPC dialogs, full 20-second motion checks and 11 desktop studio views. The Vite/PWA build passed, with 106 precache entries. These checks must be repeated as appropriate after integrating newer shared code.

The scene uses original authored/stylized character geometry with the existing CC0 animation rig and project assets. Layouts and composite people are reconstructions, not a surveyed historical site plan. The diorama is labeled as modern interpretation.

Local browser screenshots and generated diagnostic payloads are intentionally excluded from Git to avoid committing approximately 122 MB of repeat captures. They remain on the author's machine and are backed up before synchronization. Source, runtime assets, repeatable tests and this handoff are versioned.

## Validation after team integration

Merged origin/master (3d46bdb) with both histories retained. Preserved the new journey guide, laptop HUD/Atlas, kitchen hatch, meeting and rest-room features alongside the authored surface scenes and Chrono. TypeScript, 93 focused unit/regression tests, the Vite/PWA build (107 precache entries) and all nine S4 live activity/NPC dialogs passed. The smoke test now opens Menu → Trợ năng before keyboard controls, matching the updated HUD. A read-only integration review found no important regressions in the five resolved files.
