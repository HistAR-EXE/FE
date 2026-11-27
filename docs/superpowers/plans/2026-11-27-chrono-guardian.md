# S0 chrono guardian — owner review checkpoint

User request: redesign Kha as a futuristic, epic portal guardian with a distinct face and correct the broken arm gestures shown in the supplied station close-ups.

## Design and scope

Original obsidian/navy armor, bronze-gold trim, cyan visor and compass core, crowned temporal halo, segmented shoulder/forearm/leg protection, closed gloves and boots. A fully masked visage and taller authored body distinguish Kha from the visiting avatar. This is a fictional station identity, not historical costume. The matching original SVG portrait replaces only the Kha artwork branch; dialogue, HUD layout and story logic remain unchanged.

Armor is merged per bone/material and attached at the real rig's bind placement. Kit owns materials and geometry. No new light, texture download, dependency, postprocessing or cloth simulation is introduced. The authored base retains its existing CC0 skeleton/animation provenance.

## Gesture correction

The former station controller repeatedly sent both hands to the same distant console position, outside the guide's reach. The S0 rig now clears both reach and grip targets, plays the supplied conversational clip, uses shortest-arc yaw when facing the player, and stays grounded. Shared workbench/ladder IK and the visitor are unchanged.

## Verification

- Two focused regression checks failed before implementation, then passed: gesture ownership/turning; bone-linked identity/resource and geometry budget. Boot attachment is included.
- Final focused guardian + existing rig-motion run passed (3 tests).
- Full frontend TypeScript, scoped ESLint and production/PWA build passed.
- Live local Chrome at 1440×900 passed Kha conversation without shared-hand IK, reduced motion, and MACHINE conversation without remote hand IK; no page errors.
- Real-rig screenshots manually inspected: helmet/halo/armor placement, gloved hands, grounded boots and matching dialogue portrait. Static code review approved.

Machine-local evidence: workspace `docs/guardian-2026-11-27/accepted/`, with `guardian-angle.png`, `guardian-talking.png`, `guardian-reduced.png` and `result.json`. Build/logs are in the parent evidence folder. Local product remains `http://127.0.0.1:5173/quests`; refresh the page to replace an already mounted old station model.

This closes the requested guardian implementation checkpoint for owner review. It does not close the earlier module-wide FPS/long-task, S5 art or historical/source acceptance gates.
