# Readable user-supplied poem on the memorial stone

The user supplied eight lines from “Về Củ Chi”, attributed by them to Đỗ Xuân Thu, with the heading VỀ THĂM “ĐẤT THÉP” - ĐỊA ĐẠO CỦ CHI. Display every supplied line in order, with the title and attribution, on both faces of the stone. Use one shared record for the 3D texture and enlarged reader.

Identify this as added interpretive content rather than the real site's “Đời đời ghi nhớ” inscription by Viễn Phương. The link to https://vietnamtourism.vn/index.php/tourism/items/282/4 explains the original monument; it is not presented as a source for the supplied poem.

Use the existing OFL Lora font, verified to cover Vietnamese characters and loaded before drawing. Dark text on light stone; 1024 × 1536 canvas. The native modal reader supports small screens, vertical scrolling, a sticky close button, keyboard focus trapping, Escape and focus return. No journal, checkpoint, reward or backend changes.

Validation: shared-data/wrapping tests; existing memorial/journal/path tests; browser captures at 1440px and 390px, matching stone/reader text, reference link, no horizontal overflow, close control while scrolled, Escape/focus return, no page errors. Run TypeScript, lint and production build before publication.

## Verified results (2026-11-30)

- `node --import tsx --test scripts/memorial-inscription.test.mjs scripts/memorial.test.mjs scripts/memorial-experience.test.mjs scripts/memorial-journal.test.mjs`: 11 passed, zero failed.
- Browser check at 1440 × 900 and 390 × 900: passed; no page errors, matching poem/reader text, source distinction, no horizontal overflow, sticky close while scrolled, Escape and focus return.
- Manually reviewed the actual screenshots: all eight lines fit on the stone, Vietnamese accents render correctly, the enlarged mobile reader remains readable.
- Evidence: workspace `docs/memorial-inscription-2026-11-30/user-poem-final-qa/results.json` and its desktop/mobile PNG captures.
- The Node strip-types runner alone cannot resolve the existing extensionless TypeScript imports in `worldModel.ts`; the existing `tsx` loader resolves them and the full focused suite passes.
- TypeScript project build and ESLint on the affected TypeScript/React files: exit 0.
- `npm run build -- --outDir ../docs/memorial-inscription-2026-11-30/user-poem-build`: exit 0; prebuild verified 331 R2 URLs and five film assets, PWA generated. Vite reports the existing large-chunk advisory; no build errors.
- Repeated the same browser suite against the packaged production build at localhost:5454: desktop and mobile passed, zero page errors. Evidence: workspace `docs/memorial-inscription-2026-11-30/production-qa/results.json` and PNG captures.
