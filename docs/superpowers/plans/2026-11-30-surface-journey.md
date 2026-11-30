# Surface travel in the Journey panel

Make the existing Hành trình HUD action the discoverable travel hub. Open a Địa điểm tab first, list every existing surface scene (S0–S5), show current/visited/unvisited labels and a six-place visited count. Preserve the narrative journal, people and sources in their own tabs. Responsive cards follow the existing green/brass field-journal style with readable buttons and native dialog keyboard behavior.

A chosen surface destination uses the existing asynchronous transfer/asset-readiness flow with its safe spawn; it does not teleport to an underground room. During the forest search, only voluntary station return is available. Impact/return locks navigation with an explanation. Below ground, expose an approach to the actual route upstairs and the existing fast station return; other surface cards remain disabled until the player climbs out. All floor and concealed-hatch guards remain enforced.

Visited status is device-local and owner-scoped, updated only after a scene is ready and transfer has committed. It means visited, not quest completion or XP. Storage failure retains in-memory history. Validate all six direct surface destinations, owner isolation, raid restrictions, desktop/mobile layout, reload persistence and existing underground routing.

## Verified results

- 19/19 focused tests passed: surface destination coverage/safe spawns, owner-scoped visit history, raid restrictions, hatch-only entrance, adjacent underground topology, routing and journey guides.
- Full browser walkthrough on the development app visited S2→S3→S4→S5→S0→S1 using the Journey cards, verified 6/6 visited, forest-search restrictions and persistence after reload; zero page errors. Evidence: workspace `docs/surface-journey-qa/results.json` and desktop/mobile PNGs.
- TypeScript project build, targeted ESLint, Vite production build and PWA generation: exit 0. An initial React refs lint finding in the visit hook was corrected by initializing state before the ref.
- Final packaged-app browser smoke passed: direct S2→S4 navigation, visited count and current-place persistence after reload, desktop/mobile layout without horizontal overflow, zero page errors. Final captures: workspace `docs/surface-journey-production-qa/desktop.png` and `mobile.png`.
