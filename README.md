# Taha Haddad · Portfolio V12.1

Industrial Signature · Adaptive Energy Edition

Extract the ZIP and open `dist/index.html` in your browser. To preview over HTTP with Python installed, run this from the extracted directory and open [http://localhost:8000/](http://localhost:8000/).

```sh
python3 -m http.server 8000 --directory dist
```

The Electric Sparkler starts on the first mouse movement on supported desktops. The display settings let you choose a color theme. Touch-only devices and the system reduced-motion preference disable the effect.

## Edit and rebuild

Use Node.js 20 or newer and npm. The release was built with Node.js 24.

```sh
npm ci
npm run build
npm run check
```

Edit `index-template.html` for the homepage, `projects.mjs` for project content, and `expertise.mjs` for the skills catalog. Change the shared processor in `render-heart.mjs`. The HTML, SVG marks and hashed bundles in `dist/` are generated. The social image is stored at the root and has an editable source in [brand/social-card.html](brand/social-card.html).

## Vercel

Import the extracted source as the root of the existing Vercel project. The configuration runs `npm ci`, builds with `npm run build` and serves `dist/`. Run the build and checks locally before deployment. After deployment, verify the canonical origin, case routes, correct response headers and social preview on the production domain.

The approved origin is defined in `seo.mjs`. Update it only if the production domain changes. If you edit `bootstrap.js`, run `npm run security:update` and keep the updated `vercel.json` with the source. The default build makes no tracking requests. The existing optional monitoring variables should remain unset unless measurement has been approved.

For Search Console, pass the HTML verification tag's `content` value as `GOOGLE_SITE_VERIFICATION` in Vercel, then submit `sitemap.xml`. Social preview verification uses the live share URL. [Google Search Console](https://search.google.com/search-console) · [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/)

## Release documentation

- [V11-to-V12 changelog](V12-CHANGELOG.md)
- [Electric Sparkler V12 technical report](docs/SPARKLER-V12.md)
- [V10-to-V11 changelog](V11-CHANGELOG.md)
- [Technical architecture and asset sources](docs/ARCHITECTURE.md)
- [V10 and V11 validation report](docs/VALIDATION.md)
