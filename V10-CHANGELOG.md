# Electric Sparkler V10 integration
- Native pointer retained; small core at pointer coordinates, shorter sparks, bounded emission and click feedback.
- Full/adaptive/mobile particle caps 40/24/0; minimal profile has no particles.
- Wheel reaction only in cinematic mode; processor hover pulse uses shared motion system.
- No recurring idle emission or heartbeat-driven cursor wakeups. Existing visibility, blur, touch and preference safeguards retained.
- Dark/light palettes updated; persistent existing toggle retained.
- Static assets regenerated with content hashes, using unminified JS concatenation because esbuild could not be installed (npm registry DNS unavailable).
- JavaScript syntax checks passed. Production build, browser visual QA, accessibility interaction testing and comparative FPS/CPU/memory/TBT profiling remain unverified.
