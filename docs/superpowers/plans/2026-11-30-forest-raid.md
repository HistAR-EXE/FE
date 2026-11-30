# Surface destinations and forest shelter challenge

User design: select a surface destination in one click, with no era or confirm step. List S1–S5 (S5 is explicitly contemporary). Only FOREST_ENTRANCE crosses from surface underground, through discovery/sweep/open/descent. Remove deep-to-first-floor callback travel; intermediate floors must be traversed. Knowledge/model views remain views, not teleportation.

Each new S1 visit has 10 active calm seconds, then a 60-second search. At expiry play a non-graphic, non-flashing impact veil and supplied explosion, then return to S0 after 2.5 seconds. Preserve login, verified facts and other completed work; reset the visit and machine selection. Menus, modal journals, loading/transfer and hidden tabs pause the clock. Once hatch descent is accepted, stop the raid; canceled entry resumes the clock. Expiry blocks a late hatch animation from rescuing the player. During the search, surface paths into the village/fields are blocked; voluntary return to S0 remains available.

The original journey music continues during calm. During search duck it and layer the supplied epic/war/cannon tracks with a synthesized aircraft approach; volumes rise gradually and remain controllable. On impact use the supplied explosion once. No historical recording claim, bodily harm imagery, flashing or account sign-out. Effects can be muted independently, and all captions remain readable.

Speech is intentionally pending user-provided recordings. `docs/forest-raid-narration-vi.txt` gives eight filenames, exact Vietnamese scripts, timing, voice direction and priority rules. Until recordings arrive, captions provide the event/goal information; no claim that AI speech has shipped.

Verification: pure time boundaries/pause/shelter, route graph/adjacent-floor restrictions, audio ramp/mute/single impact/disposal; browser machine selection, timed failure/retry, real MP3 decode and successful hatch entry; desktop/mobile captures; TypeScript/lint/build.

Existing QA fixtures were updated for the one-screen selector and shared MACHINE target. The layer-layout uniqueness fingerprint now includes rooms/ceiling geometry, and the former L2D_NICHE assertion follows the existing separate L2-D model room.

Asset mapping (user-supplied MP3 files copied without modification):
- maksymmalko-epic-background-music-484342.mp3 → assets/forest-epic.mp3
- dennish18-modern-war-129016.mp3 → assets/forest-war.mp3
- lordsonny-cannon-fire-161072.mp3 → assets/forest-cannon.mp3
- u_xg7ssi08yr-bomb-explosion-1-381972.mp3 → assets/forest-impact.mp3

## Verification results

- 21/21 focused tests: raid boundaries, pause/shelter, recorded audio ramp/mute/one-shot/disposal, selector, adjacent route graph, reachable approaches, passage topology and journey music.
- 23/23 broader tests: journey guides, station journey, memorial and existing atmosphere behavior.
- TypeScript project build, ESLint on all affected TS/TSX files, Vite production build and PWA generation: exit 0. Build retains the application's existing large-chunk advisory.
- Full production browser run at 1440×900 and responsive captures at 390×844: PASS, zero page errors. Real recorded `playing` events confirmed all four MP3s. Verified calm/search, menu pause, impact/station return, fresh retry and physical hatch descent into L1-A. Evidence: workspace `docs/forest-raid-release-qa/results.json` and PNG captures.
- A prior test had an mm:ss subtraction error at the 01:00→00:59 boundary; fixed the test to compare total seconds. One earlier full run timed out on arrival; the isolated hatch trace completed both departure and arrival, and the final full run passed. Diagnostic evidence remains under workspace docs, outside the FE deliverable.
- All four bundled MP3 SHA-256 digests match the user-provided originals.
