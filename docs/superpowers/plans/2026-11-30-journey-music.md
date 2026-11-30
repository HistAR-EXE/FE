# Journey background music

Use the user-provided `valiant-awakening_94553.mp3` (1,932,309 bytes) as a Vite-managed audio asset. A single player lives with LivingWorldPage and survives scene, menu, and 2D/3D changes. Music is enabled by default and attempts playback on entry. If the browser blocks autoplay, retry on the first pointer or keyboard gesture; manual mute suppresses these retries. loop without resetting position on pause/resume. Stream on demand (`preload=none`). Dispose on leaving the experience.

Default volume is 30%, stored on the device. Separate controls from scene ambience; attenuate to 25% of selected volume during dialogue and to 35% at the memorial. Pause when the document is hidden; resume when visible only if the player still requested music. Show recoverable playback errors.

Validation: controller tests cover resume/loop/disposal and attenuation/clamping. Real-browser check confirms the supplied MP3 plays, loops, continues across S5-to-S0 travel and pauses on demand. TypeScript, affected-file lint and production build required before publishing.

Verified: 2/2 controller tests passed; real Chrome MP3 playback/scene-continuity/pause check passed; TypeScript and affected-file ESLint exited 0; Vite production build and PWA generation passed. SHA-256 of bundled source MP3 matches the user's original file.


2026-11-30 update: user explicitly requested default-on playback. Keep on/off and volume controls; show a gesture hint only when the browser requires it.
Verified default-on update: Chrome autoplay/blocked-autoplay gesture recovery/cross-scene continuity/manual mute checks passed; controller tests 2/2; TypeScript, affected hook ESLint and production build exited 0.
