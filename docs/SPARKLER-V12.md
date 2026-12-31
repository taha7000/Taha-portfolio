# TH Electric Sparkler V12

The benchmarks below cover V12.0. In V12.1, the Sparkler activates on the first eligible mouse movement and the portfolio picks the animation intensity automatically. Display settings contains the color theme choices. The system reduced-motion preference and touch-only safeguards still apply.

The V12 edition builds on the supplied V11 Industrial Signature archive. The archived V11 build and the compiled V12 site were served locally for the comparisons below.

## V11 baseline

V11 already used a lazily loaded Canvas 2D engine, a particle pool, a persistent switch, sensible adaptive particle limits and an idle stop. Pointer motion and scroll drove a small core and short sparks. Its Canvas covered the viewport. At 1440 × 900 and DPR 1, that meant 1,296,000 backing pixels during activity. It also drew each particle separately and ran a throttled hit test after pointer movement or scroll. The processor's CSS heartbeat and the theme transition worked independently. A local visual capture showed a compact core with diffuse short strokes, leaving room for finer splits and a brighter click response.

## V12 architecture

The existing optional bundle and pointer lifecycle now paint on a small Canvas positioned by the latest mouse coordinates. The native pointer continues to track directly. Between updates the Canvas stays fixed with a compact resting core. Each active frame integrates lightweight velocity and drag, then groups the reusable particles by color and opacity. Fine filaments, a few grains and occasional forked strokes give the click burst more texture. Particle lifetime and movement are updated using elapsed time. A particle returns to its pool when it fades or moves beyond the local surface.

| Effective mode | Active-particle maximum | Canvas size in CSS pixels | Behavior |
| --- | ---: | ---: | --- |
| Cinematic on Full | 40 | 144 × 144 | Speed-adaptive emission, branching, hover, click, scroll and TH Heart contact |
| Premium on Full or Adaptive | 24 | 104 × 104 | Lower emission frequency, shorter filaments, hover, click and lighter scroll impulses |
| Minimal on an eligible desktop | 0 | 28 × 28 | Static core rendered on input |
| Mobile Optimized, reduced motion or Sparkler OFF | 0 | Inactive | Native browser interaction |

Full uses a DPR ceiling of 1.2. Adaptive uses 1. On the measured desktop configuration at DPR 1, Cinematic reduced the backing surface from 1,296,000 to 20,736 pixels, a 98.4% reduction in Canvas area. Minimal and Premium reduce the backing area further. The backing-area ratio describes Canvas allocation.

The Dark palette uses white, cyan, teal and ice-blue accents. The Light palette uses royal blue, cyan-blue and restrained pale-blue highlights. The Heart, Sparkler and Energy Shift draw from shared CSS electrical color tokens. A theme change refreshes the Canvas palette on the same engine. The roughly 240 ms TH Heart contact animates four selected PCB paths in an independent SVG layer. The 2.3-second double heartbeat retains its running clock and the processor maintains its position.

## Events, suspension and accessibility

Pointer events supply the current element and position. The engine resolves the target only when the element changes. Scroll impulses consume the deltas already coalesced by the site's navigation update, with their own emission interval. Click feedback runs passively and leaves link and form activation to the browser. Mouse drag suspends the decoration so selection continues cleanly. Touch and pen clear the mouse state. A subsequent physical mouse movement or press can resume it on a compatible device.

The optional overlay owns one drawing loop. It finishes after its visible energy decays and starts again on relevant interaction. Leaving the viewport, window blur, page visibility, disabling the switch and a profile downgrade can cancel the drawing loop. The Canvas accepts zero pointer events and stays out of the accessibility tree. The display settings use a keyboard-operable pressed button with the existing persisted preference. Motion and capability checks continue to take precedence over decoration. The existing sustained sampling, cooldown and hysteresis determine adaptive degradation and recovery.

## Performance comparison

| Preset | Release | Performance | Accessibility | LCP (s) | TBT range (ms) | TBT median (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Desktop | V11 | 100 | 100 | 0.45–0.46 | 0.0 | 0.0 |
| Desktop | V12 | 100 | 100 | 0.45 | 0.0 | 0.0 |
| Mobile | V11 | 97–99 | 100 | 1.96–2.05 | 22.0–157.0 | 59.0 |
| Mobile | V12 | 95–98 | 100 | 1.97–2.04 | 113.0–237.0 | 170.5 |

| Scenario | Release | Mean cadence (FPS) | Frame p95 (ms) | Canvas strokes | Long tasks | Peak input (ms) | Renderer busy time | Idle renderer tasks (ms) | JS heap at end (MiB) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cinematic ON | V11 | 58.5–58.6 | 16.8 | 754–841 | 0 | 48–56 | 15.2–17.4% | 1.0–1.1 | 1.98–2.02 |
| Cinematic ON | V12 | 59.0–59.5 | 16.7–16.8 | 416–481 | 0 | 24–56 | 12.3–12.6% | 0.8–0.9 | 1.87–1.88 |
| Sparkler OFF | V11 | 57.1–58.5 | 16.7–16.8 | 0 | 0–1 | 16–24 | 10.4–13.2% | 1.5–1.8 | 1.54–1.57 |
| Sparkler OFF | V12 | 59.0–59.5 | 16.8 | 0 | 0 | 16 | 8.5–9.9% | 1.4–1.5 | 1.57 |
| Minimal | V11 | 58.4–59.0 | 16.7–16.8 | 0 | 0 | 24–32 | 9.1–9.8% | 0.9–1.0 | 1.64 |
| Minimal | V12 | 58.0–59.5 | 16.8 | 0 | 0–1 | 24–112 | 5.7–9.6% | 0.7–2.7 | 1.67–1.68 |
| Premium | V11 | 58.5–59.0 | 16.7–16.8 | 747–748 | 0 | 32 | 15.5–17.3% | 0.9–1.2 | 1.94–1.96 |
| Premium | V12 | 59.0–60.0 | 16.7–16.8 | 199–224 | 0 | 24–32 | 10.9–11.4% | 1.2–1.7 | 1.62–1.63 |
| Mobile touch | V11 | 60.0 | 16.7–16.8 | 0 | 0 | 24 | 7.8–7.9% | 0.8–1.1 | 1.55–1.58 |
| Mobile touch | V12 | 60.0 | 16.7–16.8 | 0 | 0 | 24 | 8.3–8.4% | 1.1–1.3 | 1.56–1.59 |

The Lighthouse lab used Chromium 143 and Lighthouse 12.8.2 with the same localhost server, gzip and desktop/mobile presets. There were two fresh desktop runs per version. Two initial mobile runs per version were followed by two further interleaved mobile runs after a V12 sample took 237 ms of Total Blocking Time. Its long task was attributed to the shared portfolio bundle. The mobile TBT median rose from 59.0 to 170.5 ms and one run exceeded the 200 ms target. All mobile waterfalls omitted the optional Sparkler bundle, so the active Canvas workload was absent from these navigation measurements. These page-load runs used the default preference. The build’s gzipped estimate for critical transfer moved from 142,382 to 142,837 bytes. The deferred Sparkler bundle moved from 3,310 to 4,001 bytes gzip.

The interaction lab alternated V11 and V12 for two runs of each mode. The desktop viewport was 1440 × 900 at DPR 1. The mobile viewport was 390 × 844 with touch emulation. The script moved the pointer, clicked and scrolled in a fixed sequence, then measured a 1.1-second idle interval. The mobile sequence used taps and timed scroll deltas. Frame times are browser requestAnimationFrame observations from the full page. The CDP renderer task measurements cover the scripted page interaction and fade interval. Their fraction of wall time is a main-thread utilization proxy. It excludes GPU and system CPU load. JavaScript heap samples reflect garbage-collection timing. The separate toggle-cycle test collected garbage before both reads and measured approximately 34 KiB more retained JavaScript heap after ten toggle operations. The page retained a single Canvas.

In Cinematic, V12 recorded 416–481 Canvas strokes and 59.0–59.5 FPS in this sequence. V11 recorded 754–841 strokes and 58.5–58.6 FPS. The Minimal runs included one 112 ms input. Mobile renderer busy time rose from 7.8–7.9% to 8.3–8.4% in this sample, with zero Sparkler Canvas activity in both releases.

The reported longest input duration is a local Event Timing sample. The observer's minimum threshold is 16 ms. A result of zero means no event reached that threshold. Real-user INP and field Core Web Vitals remain outside this local release validation.

## Regression coverage and browser limits

- Chromium exercised both palettes, slow and fast movement, a stationary core, radial click, scroll with a stationary pointer, TH Heart contact, theme switching and the three motion levels.
- The automated tests exercised the button by keyboard, restored its preference after reload and verified one Canvas after repeated toggling. The idle capture recorded zero Canvas strokes or clears after fade. A simulated visibility change and window blur verified suspension.
- CDP touch emulation verified the mobile fallback. Hybrid capability and pen input were simulated, including a touch-to-mouse transition. The real browser mouse resumed decoration after touch. Controlled frame cadence verified adaptive downshifts and recovery.
- Verified the production build, 10 crawlable pages and the prior portfolio interaction suite. Chromium rendered the homepage at ten widths in both themes, opened all nine project detail pages, validated CV download, filters and navigation, and reported zero violations across ten targeted axe scans. The packaged entry point also worked over `file://`.
- Chrome-class testing used Chromium on Linux. Microsoft Edge, Firefox, Safari, physical hybrid hardware, extended field memory, GPU utilization and full assistive technology coverage remain unverified.

## Browser captures

The cursor captures are magnified from the Canvas pixels captured in Chromium. The processor crop is at the rendered size.

| Midnight Industry | Precision Laboratory | TH Industrial Heart |
| --- | --- | --- |
| ![Cyan click filaments in the dark theme](screenshots/V12-Sparkler-Dark.png) | ![Blue click filaments in the light theme](screenshots/V12-Sparkler-Light.png) | ![TH Industrial Heart and its PCB contact traces](screenshots/V12-Heart-Contact.png) |
