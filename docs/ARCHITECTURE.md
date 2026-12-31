# Technical architecture

## Source and production

The site uses HTML templates and Node-based rendering with esbuild. The homepage, nine case studies, crawler files and SVG marks are generated at build time. Hashed JS, CSS and fonts are immutable under the Vercel configuration. The base bundle owns theme, navigation, shared motion and project filters. The homepage bundle adds the industrial heart, experience timeline and expertise. Sparkler loads on the first eligible mouse movement.

The source data keeps project status, context, contributions and outcomes together. The page renderer makes the project index and individual case studies available as HTML. Filters and return-position restoration are progressive enhancements. The same build shares the header and footer across the project routes.

## Rendering and motion

| Rendering profile | Conditions | Sparkler budget |
| --- | --- | ---: |
| Full Cinematic | Fine pointer, suitable viewport, animation support, performance limit 0 | 40 particles, 144 × 144 CSS pixel Canvas, DPR at most 1.2 |
| Adaptive Premium | Fine pointer and smaller viewport, weaker animation support, or performance limit 1 | 24 particles, 104 × 104 CSS pixel Canvas, DPR at most 1 |
| Mobile Optimized | Touch-only, compact, constrained hardware, Save-Data or performance limit 2 | 0 particles |

A probe records 11 consecutive frame intervals during an animation or interaction. Probes begin at least 1.8 seconds apart. Two windows with at least six intervals above 28 ms lower quality by one step, with a 4.2-second cooldown after any prior switch. Four windows with at least nine intervals at or below 22 ms allow one recovery step after a 10-second cooldown. Evidence resets after 15 seconds without probing and when capabilities, reduced motion or visibility suspend sampling. Scroll, pointer and keyboard input can resume probing after a measured downgrade. The browser schedules no idle sampling loop. Media and device constraints still cap the maximum profile.

The site selects Minimal, Premium or Cinematic automatically based on the rendering profile and applies the system motion preference. Reduced motion turns off decorative effects. The processor uses CSS at a 2.3-second cadence on eligible desktop profiles and pauses when it leaves the viewport or the tab is hidden. The mobile processor is static. Sparkler reuses particles, batches filaments by color and brightness, and paints into a small Canvas that tracks the pointer. It consumes actual scroll deltas from the navigation update. The Canvas accepts no pointer events and stops requesting frames after the final fade. The [V12 technical report](SPARKLER-V12.md) describes the particle lifecycle and measurement protocol.

## Branding and assets

The full processor draws on the supplied cyan metallic processor for its package and pins and on the supplied TH circuit mark for its reduced geometry. The favicon, compact mark and hero draw the same custom monogram. The social JPEG is 1200 × 630 and comes from the editable HTML in `brand/`. The supplied portrait and other professional photographs use the existing approved files and responsive derivatives.

Company marks are stored locally for role identification. The original publication or image is linked after each item.

- LEONI official site header SVG. [LEONI](https://www.leoni.com/)
- CASCO Automotive Group white wordmark. [CASCO Automotive Group](https://www.cascoauto.com/essential_grid/link-home-01/)
- STIR header logo. [STIR](https://www.stir.com.tn/fr/)
- Les Ciments de Bizerte emblem extracted from page 2 of the company report published by the Conseil du Marché Financier. [Company report](https://www.cmf.tn/sites/default/files/pdfs/emetteurs/informations/rapports-societes/rapport_les_ciments_de_bizerte_2021.pdf#page=2)

## Privacy and deployment

The contact form builds a local email draft and the contact section also provides a mail link. There is no form backend. The default build preserves the Content Security Policy, the hashed theme bootstrap, anti-framing and MIME headers, and the existing first-party paths. Case studies preserve the existing public assets and the approved CV. The published site and the supplied business materials were not independently verified for employer clearance.
