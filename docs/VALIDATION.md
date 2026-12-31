# V10 and V11 validation

The baseline was the saved V10 Sparkler archive. Both versions were rebuilt with the same locked esbuild version. The V10 archive's earlier npm registry issue did not recur here. Measurements below apply to that rebuilt V10 and to V11.

## Performance

| Preset | Version | Performance | Accessibility | Best practices | SEO | LCP (s) | TBT (ms) | CLS max | Transfer (kB) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | V10 | 100 | 100 | 100 | 100 | 0.45 | 0 | 0.0062 | 388.1 |
| Desktop | V11 | 100 | 100 | 100 | 100 | 0.45 | 0 | 0.0003 | 378.6 |
| Mobile | V10 | 97–98 | 100 | 100 | 100 | 1.96 | 118–174 | 0.0004 | 211.0 |
| Mobile | V11 | 98–99 | 100 | 100 | 100 | 2.04 | 87–132 | 0.0004 | 210.5 |

Lighthouse 12.8.2 ran on the local gzip server with Chromium 143, fresh browser contexts, standard simulated desktop and mobile presets, the default dark theme and two runs per combination. Score, LCP and TBT are shown as observed ranges. CLS uses the highest of the two runs. Transfer includes the requests captured by Lighthouse.

The build's gzip estimate for critical transfer moved from 146,714 to 142,382 bytes. Critical CSS changed from 18,732 to 17,043 bytes, critical JS from 11,878 to 11,323 bytes and the optional Sparkler bundle from 3,891 to 3,310 bytes. The largest hero image and font bytes stayed at 20,444 and 74,008 bytes respectively. The build retained eight critical requests.

A separate unthrottled Chromium sample switched theme, searched the gallery and filtered projects using browser input. The longest Event Timing duration observed at 1440 px was 128 ms in V10 and 120 ms in V11. At 390 px it was 48 ms in V10 and 40 ms in V11. These small samples use different theme controls in each release. Field INP and 75th-percentile field Core Web Vitals require production traffic.

The previously reported mobile TBT of 1,000 ms did not reproduce with this baseline and environment. The code audit found an immediate improvement opportunity in the gallery's before-and-after layout reads and overlapping homepage effects. V11 filters by updating visibility and search state without the layout-movement animation. It also omits decorative photo reveals on compact screens. The mobile Lighthouse traces attributed 472–705 ms of main-thread work to style and layout in V10 and 287–385 ms in V11. Trace categories measure the whole page, so this comparison does not isolate the gallery or any single change. The available tests did not attribute the historical 1,000 ms result to a specific task.

## Accessibility and browser regression

- Chromium checked the homepage at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 px in both themes. All nine case studies opened directly at 390 px in both themes. The audit checked page width, image loading and interaction controls.
- Ten axe scans found zero violations after fixes to the Sparkler button name and minimum expertise-link target size. The scans covered the homepage and the Digital Incoming Quality Control case study at 390 and 1440 px in both themes and the open settings dialog in both themes. Rules covered applicable WCAG 2.0, 2.1 and 2.2 A and AA tags.
- Keyboard tests covered opening and closing the mobile nav, opening settings, Escape returning focus, and native radio controls. Theme and Sparkler state survived reloads. A preference change to reduced motion stopped decoration. The 2.3-second desktop heartbeat ran in view and paused out of view.
- The Sparkler rendered on real movement and page scroll from a stationary pointer, then stopped rendering at rest. A controlled timing test exercised rendering degradation, recovery, cooldown, Save-Data, reduced motion and tab visibility.
- Browser tests covered CV download, project filtering, case navigation, return-state restoration, the portfolio image viewer, the contact form's built-in validation and an HTTP 404. Email delivery was outside the local test.
- The homepage exposes the CV, navigation and gallery when JavaScript is disabled. The approved CV's SHA-256 matched the V10 download.

## SEO and security

- The build checker passed ten crawlable pages, unique page titles, canonical URLs, Open Graph dimensions and image paths, Schema.org graphs, sitemap, robots file, links and the CSP bootstrap digest.
- Static verification found no duplicate IDs or unresolved intra-site fragments across generated pages. The new 1200 × 630 share image is 44,455 bytes.
- Local HTTP tests used the release CSP and related headers and reported no page errors. The npm audit at validation time reported zero known vulnerabilities in the production dependency tree.
- The Vercel output is `dist/`. The existing public deployment, real Vercel redirects, Google indexing, rich-result eligibility and LinkedIn share cache were outside the local test.

## Design and engineering review

| Area | V10 observation | V11 delivery and evidence | Remaining limitation |
| --- | --- | --- | --- |
| UI and UX | Settings were spread across the header. | One display dialog with native controls. Tested by keyboard and pointer. | Screen-reader walkthroughs remain open. |
| Visual composition | Circuitry and affiliation links occupied a large share of the first screen. | A framed portrait, quieter background and fewer secondary labels. Compare screenshots below. | Visual assessment is editorial judgment. |
| Personal branding | Related processor, monogram and share artwork used different treatments. | Shared T⚡H geometry across hero, navigation and favicon. The share image uses the same mark. | Live social previews can cache earlier artwork. |
| Professional credibility | The role was identified but the main page included prominent brand language. | The copy names LEONI and shows sourced company marks alongside the supplied role and project details. | Employment details and photos are sourced from the portfolio materials. |
| Recruiter experience | Affiliations and a full About section preceded experience. | Experience follows the hero and includes the preserved About copy. CV, LinkedIn and contact are visible in the hero. | Recruiter comprehension was assessed from layout, without a timed user study. |
| Hero | The processor overlapped the portrait composition. | A separate placement in the photo frame keeps it clear of the face. Verified at desktop and mobile sizes. | The supplied portrait has a transparent fade at the bottom. |
| Industrial Heart | The board used many traces, decorative lands and an additional backdrop pulse. | Simplified SVG with four-sided pins, a geometric bolt and timed electrical paths. Verified on both themes. | Compact devices display the static effect. |
| Project presentation | The lead project shared its row with a supporting card. | Full-width lead, matched Tech Harvest and SCARA entries, then six supporting projects. All nine links and filter restoration passed. | Outcomes remain qualitative where the project source gives no measurements. |
| Architecture | Rendering quality could only decrease after slow frames. | Bounded two-way profile transitions with tested hysteresis and cooldown. | Synthetic cadence checks establish the transition logic. Hardware under sustained load can behave differently. |
| Maintainability | Cursor source contained idle and guided-particle code with no active callers. | Removed unused paths and consolidated the processor geometry in one renderer. The clean build carries hashed minified assets. | The original modular CSS remains split by feature. |
| Desktop performance | Rebuilt baseline was already strong in Lighthouse. | See matched lab runs above, including the smaller optional cursor. | Brief lab runs do not characterize all hardware. |
| Mobile performance | Earlier historical blocking figures were higher than the rebuilt baseline. | Disabled compact decorative photo reveals and measured with Lighthouse's mobile preset. | Field data is pending. |
| Accessibility | Theme, cursor and motion controls used separate surfaces. | Tested grouped settings, focus management, reduced motion, no-script access and ten clean axe scans. | Full WCAG conformance and assistive-technology coverage require a separate audit. |
| SEO | V10 already provided crawlable HTML and metadata. | All existing project URLs and canonical tags validated. New share artwork matches the visual identity. | Search engine processing is outside this release test. |
| Responsive design | The processor occupied more of the upper mobile portrait composition. | A smaller mark and photo frame keep the face clear. Tested all ten target widths. | Browser testing used Chromium. |
| Animation | Wheel inputs and Canvas code handled several separate cases. | Actual scroll controls the cursor effect, and the processor pulse pauses outside the viewport. | The logo's visual character is subjective. |
| Security | The static build used a strict CSP and included an unused original photo. | Retained the verified CSP and excluded the unreferenced photo from the release. | Independent review of employer publication clearance was outside scope. |
| Deployment | The earlier V10 handoff lacked a verified production build. | Clean build verified with the Vercel output structure and a local HTTP preview. | The public site has not been deployed from this package. |

## Screenshots

| Desktop | Mobile |
| --- | --- |
| [V10, dark, 1440 px](screenshots/V10-desktop.png) | [V10, dark, 390 px](screenshots/V10-mobile.png) |
| [V11, dark, 1440 px](screenshots/V11-desktop-dark.png) | [V11, dark, 390 px](screenshots/V11-mobile-dark.png) |
| [V11, light, 1440 px](screenshots/V11-desktop-light.png) | [V11, light, 390 px](screenshots/V11-mobile-light.png) |

The screenshots use reduced motion to capture a stable layout.

## Known limitations

The browser checks cover Chromium and six representative viewport/theme screenshots. Safari, Firefox, screen-reader testing and real-device checks remain separate. Local performance timing cannot establish field INP, live Vercel behavior or Google indexing. The email draft workflow relies on the visitor having a mail application. The supplied project images, role details and completed CV were kept, with publication clearance outside the engineering validation.
