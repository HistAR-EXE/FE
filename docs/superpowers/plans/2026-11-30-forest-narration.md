# Recorded forest narration integration

Files 1.mp3 through 8.mp3 supplied by the user map directly to arrival, warning/search start, 30 seconds remaining, 10 seconds remaining, hatch discovery/sweep, committed arrival at L1-A, timeout, and station retry. Bundled source hashes match all eight originals.

A single voice controller preempts lower-priority cues. The station retry is the only queued clip: it waits for timeout narration to finish even after S0 has loaded. Successful descent cancels forest warnings; the safe clip plays only after the passage finishes. Reentering S1 starts a new visit. Other exits cancel stale speech; unmount and owner change dispose media and listeners. Menu/hidden-tab pauses retain position, autoplay recovery retries on a user gesture, and the existing raid mute/volume applies to speech. Background music and raid effects duck while speech is active.

Validation: priority, queue ordering, mute/pause, source disposal and stale-ended-event tests; existing raid/time/audio tests; browser run on packaged assets verifies all eight real playing events across failure/retry/success, plus TypeScript, targeted lint and production build.

Verified results: 7/7 narration and raid model/audio tests passed. The real browser run covered failure, timeout-to-retry queue, and successful descent; native playing events confirmed IDs 1–8, zero page errors. Evidence: workspace `docs/forest-voice-qa/results.json`. TypeScript, targeted ESLint and production build exited 0. SHA-256 checks confirmed every packaged production MP3 equals its supplied original.
