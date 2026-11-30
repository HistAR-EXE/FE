# Recorded aircraft layer

Use the supplied freesound_community-plane-fly-over-34636.mp3 as `forest-plane.mp3`. The supplied dennish18-modern-war-129016.mp3 already equals the existing `forest-war.mp3` (SHA-256 checked), so reuse that single layer.

Replace the synthetic oscillator/noise aircraft with the recorded flyover. Keep the ten calm seconds, loop the recording during SEARCH, ramp from distant to near, and share existing speech ducking, volume/mute, pause and cleanup. Stop the flyover at IMPACT and when leaving the forest. Preload none; do not load sound during the calm opening.

Verified: 7/7 focused audio/raid/narration tests; real Chrome playback of both recorded tracks after the calm period, mute and zero page errors; TypeScript, targeted ESLint, Vite build and PWA generation exited 0. Both source files match supplied originals by SHA-256. The modern-war layer is reused without duplicating its asset or playback.
