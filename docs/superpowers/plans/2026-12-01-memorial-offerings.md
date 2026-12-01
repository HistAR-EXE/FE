# Bến Dược offering ceremonies

The former scene rendered only the current choice and immediately marked it offered. Selecting another rite or leaving therefore hid existing gifts.

## Behavior

- A ten-second sequence takes incense from its supply, touches the tips to a visible flame, presents it before the statue, bows, then plants it in the censer. Embers and restrained smoke remain afterward.
- Lotus stems are arranged in a glazed ceramic vase; fruit is presented on a separate tray. Two-hand targets and a waist bow drive the existing male/female rigs. The camera includes both visitor and shrine.
- Completion is recorded only after placement. Canceling leaves the selection unfinished and preserves older gifts. Hidden pages and menus pause the 3D sequence. Reduced motion shortens the same sequence; the 2D fallback retains a timed accessible presentation.
- Completed gifts are independent of the selected rite. Guest navigation storage and the account checkpoint carry a cumulative `offerings` list; the backend merges it without changing XP, historical evidence, or epilogue access. Old offered checkpoints remain readable. Repeating a rite keeps the earlier placed object visible; it does not create unlimited scene objects.
- These are voluntarily chosen interpretive gestures in a compressed scene, not a claimed official liturgical protocol.

## Verification

- 15 frontend memorial/state/inscription/journal tests passed; TypeScript, targeted ESLint and production build passed.
- Desktop male and mobile female/reduced-motion browser runs passed all three ceremonies, lighting-before-bowing-before-placement, cancellation, accumulation and reload. The production build was exercised locally. Screenshots and results: workspace `docs/memorial-ritual-2026-12-01/`.
- Backend `MemorialOfferingsTest` (2 tests) and the focused WorldCore service persistence/replay/no-reward contract (1 test) passed against isolated H2. No production database was used. Re-ran the same three checks after fast-forwarding the ten teammate commits on master.

The ceremony clock uses monotonic elapsed time rather than the movement delta capped by the renderer. A slow-renderer regression covers four frames per second; menu/visibility revisions reset the clock anchor to avoid hidden-time catch-up.

Frontend browser regression: `BEN_DUOC_URL=http://127.0.0.1:<port> node scripts/memorial-ritual.browser.mjs`.
Account persistence requires the companion BE update to `MemorialOfferings` and `WorldService`; deploy both repositories.
