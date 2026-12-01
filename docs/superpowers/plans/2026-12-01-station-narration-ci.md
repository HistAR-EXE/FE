# Station narration and frontend quality gate — 2026-12-01

## Recording cues

The eight supplied recordings are preserved byte-for-byte in `assets/station-voice`.
`recordings.json` records their SHA-256 digests. The duplicated `.mp3.mp3`
extension on recording 02 is normalized. Vite emits hashed MP3 URLs; recordings
are loaded on demand rather than added to the service worker precache.

| Recording | Trigger |
| --- | --- |
| 01 | First station arrival in the current account session |
| 02 | Near An Miên |
| 03 | First movement away from the arrival position |
| 04 | Near the time machine |
| 05 | Opening its destination selector |
| 06 | Before departure to the forest edge |
| 07 | Before departure to Bến Dược |
| 08 | Normal return to the station |

One channel queues guidance without overlap. Destination briefings supersede
onboarding; users can depart immediately or cancel and stay at the station.
Leaving, changing account, or unmounting releases audio and cancels stale travel
callbacks. Menu/background pauses preserve playback position. Browser autoplay
restrictions are retried on a user gesture. Playback failure cannot trap travel.
Background music ducks while narration plays. Text alternatives and a narration
mute control are available. The forest's existing danger/retry recordings retain
priority; a failed forest attempt does not play the normal cheerful return cue.

## GitHub Actions diagnosis

Run 46592536586 passed lint, production build, and source contracts, then failed
at `npm audit --audit-level=high`. Vercel deployment had already succeeded.
Compatible lockfile upgrades patch critical cross-spawn and high react-router
advisories, preserving the security gate and all browser gates. No force update,
breaking PWA downgrade, ignored advisory, or reduced audit threshold is used.
Four moderate transitive advisories remain in workbox-build/glob/minimatch;
the configured high/critical gate passes. These are not reported as zero risk.

Admin browser fixtures abort third-party Google font requests so screenshots
exercise supported fallback fonts without waiting indefinitely for external
font downloads. Application navigation and visual assertions remain unchanged.
The all-pages visual sweep is parameterized into one test per viewport, keeping
all 27 page/viewport combinations and assertions while giving each case its own
timeout and failure report.

## Verification entry points

- `npm run test:station-narration`: cue policy, queue priority, cleanup, mute,
  cancellation, existing forest narration, exact MP3 integrity.
- `node scripts/station-narration.browser.mjs`: actual MP3 decoding/playback,
  music ducking, pause/resume, contextual cues, travel cancellation and return.
- `node scripts/station-briefing-cancel.browser.mjs`: closing the machine via
  safe-position recovery cancels the trip and ignores late audio ended events.
- `npm run ci`, `npm run test:admin`, `npm audit --audit-level=high`.
- Playwright projects `admin-ui`, `admin-e2e`, and `heritage-studio`.

Local browser evidence is written outside the FE source checkout to
`../docs/station-narration-2026-12-01/`.
