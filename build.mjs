import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { build, transform } from 'esbuild';
import { renderNavigation, renderBackToTop, renderFooterProcessor, renderMotionSettings } from './render-navigation.mjs';
import { renderHeart, renderProcessorMark } from './render-heart.mjs';
import { projects } from './projects.mjs';
import { renderExpertise } from './render-expertise.mjs';
import { renderHub, renderCase, siteMap } from './render-projects.mjs';
import { responsiveImage, enhanceHomeImages } from './media.mjs';
import { absolute, casePath, homeMetadata, meta } from './seo.mjs';

const output = 'dist';
const encode = data => createHash('sha256').update(data).digest('hex').slice(0, 12);
const read = path => readFile(path, 'utf8');
const save = (path, data) => writeFile(output + '/' + path, data);
const compressed = data => gzipSync(data, { level: 9 }).length;

const [home, caseTemplate, themeFile, configuration] = await Promise.all([
  read('index-template.html'), read('case-template.html'),
  read('bootstrap.js'), read('vercel.json').then(JSON.parse)
]);
const { code } = await transform(themeFile, { minify: true, legalComments: 'none' });
const bootstrap = code.trim();
const bootHash = "'sha256-" + createHash('sha256').update(bootstrap).digest('base64') + "'";
const security = configuration.headers.flatMap(rule => rule.headers).find(header => header.key === 'Content-Security-Policy');
if (process.argv.includes('--refresh-csp')) {
  security.value = security.value.replace(/script-src[^;]*/, "script-src 'self' " + bootHash);
  await writeFile('vercel.json', JSON.stringify(configuration, null, 2) + '\n');
} else if (!security.value.includes(bootHash)) {
  throw new Error('Bootstrap policy is out of date. Run npm run security:update after changing bootstrap.js.');
}
// Clear the complete generated output so old immutable bundles never leak into a release.
await rm(output, { recursive: true, force: true });
await mkdir(output + '/assets', { recursive: true });
await mkdir(output + '/media', { recursive: true });

async function emitted(name, data, extension) {
  const file = `assets/${name}-${encode(data)}.${extension}`;
  await save(file, data);
  return { file, gzip: compressed(data), bytes: Buffer.byteLength(data) };
}

const fonts = new Map();
for (const source of ['inter-latin-wght-normal.woff2', 'space-grotesk-latin-wght-normal.woff2']) {
  const font = await emitted(source.replace('.woff2', ''), await readFile(source), 'woff2');
  fonts.set(source, font);
}

async function stylesheet(name, sources) {
  const source = (await Promise.all(sources.map(read))).join('\n')
    .replace(/url\(([a-z-]+\.woff2)\)/g, (_, asset) => 'url(' + fonts.get(asset).file.split('/').at(-1) + ')');
  const { code } = await transform(source, { loader: 'css', minify: true, legalComments: 'none' });
  return emitted(name, code, 'css');
}

async function script(name, sources, options = {}) {
  const entry = sources.map(source => `import "./${source}";`).join('\n');
  const result = await build({
    stdin: { contents: entry, resolveDir: process.cwd(), sourcefile: name + '-entry.js' },
    bundle: true, minify: true, platform: 'browser', format: 'iife', legalComments: 'none',
    target: ['chrome105', 'firefox110', 'safari16.4'], write: false, ...options
  });
  return emitted(name, result.outputFiles[0].contents, 'js');
}

function monitoringPath(environmentVariable) {
  if (process.env.VERCEL_ENV !== 'production') return '';
  const path = process.env[environmentVariable] || '';
  if (path && !/^(?:\/[A-Za-z0-9_-]+)+\/script\.js$/.test(path)) {
    throw new Error(environmentVariable + ' must be the same-origin Vercel script path.');
  }
  return path;
}

const analytics = monitoringPath('PORTFOLIO_ANALYTICS_SCRIPT');
const insights = monitoringPath('PORTFOLIO_SPEED_INSIGHTS_SCRIPT');
const basicStyles = ['styles.css', 'navigation.css', 'project-hub.css', 'motion.css'];
const [baseCss, homeCss, siteJs, homeJs, sparklerJs, monitoringJs] = await Promise.all([
  stylesheet('portfolio', basicStyles),
  stylesheet('home', ['human-hero.css', 'industrial-journey.css', 'expertise.css']),
  script('portfolio', ['adaptive-rendering.js', 'motion-system.js', 'theme.js', 'script.js', 'navigation.js', 'project-hub.js', 'load-sparkler.js']),
  script('home', ['industrial-heart.js', 'industrial-journey.js', 'expertise.js']),
  script('sparkler', ['sparkler.js']),
  analytics || insights ? script('monitoring', ['monitoring.js'], {
    define: { PORTFOLIO_ANALYTICS_SCRIPT: JSON.stringify(analytics), PORTFOLIO_SPEED_INSIGHTS_SCRIPT: JSON.stringify(insights) }
  }) : null
]);

const stylesheetLink = file => `<link rel="stylesheet" href="${file}">`;
function pageAssets(homePage = false) {
  const preloadFont = fonts.get('space-grotesk-latin-wght-normal.woff2').file;
  return [
    `<link rel="preload" href="${preloadFont}" as="font" type="font/woff2" crossorigin>`,
    stylesheetLink(baseCss.file),
    homePage && stylesheetLink(homeCss.file),
    `<script src="${siteJs.file}" data-sparkler="${sparklerJs.file.split('/').at(-1)}" defer></script>`,
    homePage && `<script src="${homeJs.file}" defer></script>`,
    monitoringJs && `<script src="${monitoringJs.file}" defer></script>`
  ].filter(Boolean).join('\n  ');
}

const boot = `<script>${bootstrap}</script>`;
const common = (template, options) => template
  .replace('<!-- THEME_BOOTSTRAP -->', () => boot)
  .replace('<!-- PAGE_ASSETS -->', () => pageAssets(!options?.casePage))
  .replace('<!-- SITE_NAVIGATION -->', () => renderNavigation(options))
  .replace('<!-- BACK_TO_TOP -->', () => renderBackToTop(options))
  .replace('<!-- FOOTER_PROCESSOR -->', () => renderFooterProcessor(options))
  .replace('<!-- MOTION_SETTINGS -->', () => renderMotionSettings());

const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim() || '';
if (verification && !/^[A-Za-z0-9_-]{10,256}$/.test(verification)) throw new Error('Use only the Search Console HTML tag content value.');
const homepage = enhanceHomeImages(common(home)
  .replace('<!-- HOME_METADATA -->', () => homeMetadata(verification))
  .replace('<!-- INDUSTRIAL_HEART -->', () => renderHeart())
  .replace('<!-- PROJECT_HUB -->', () => renderHub())
  .replace('<!-- TECHNICAL_EXPERTISE -->', () => renderExpertise()));
const casePage = common(caseTemplate, { casePage: true });

const missing = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#080f1e">
  ${boot}
  ${meta('robots', 'noindex')}
  <title>Page not found | Taha Haddad</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  ${stylesheetLink('/' + baseCss.file)}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <main id="main" class="wrap section">
    <p class="eyebrow">404</p>
    <h1>Page not found</h1>
    <p class="lead">This page may have moved.</p>
    <p><a class="button primary" href="/">Return to the portfolio</a></p>
  </main>
</body>
</html>`;

const publicAsset = /\.(?:webp|png|svg|jpe?g|pdf)$/i;
const files = (await readdir('.')).filter(name => publicAsset.test(name));
const media = (await readdir('media')).filter(name => name.endsWith('.webp'));
await Promise.all([
  ...files.filter(name => name !== 'th-processor-mark.svg').map(name => copyFile(name, output + '/' + name)),
  ...media.map(name => copyFile('media/' + name, output + '/media/' + name)),
  save('favicon.svg', renderProcessorMark({ signature: true })),
  save('th-processor-mark.svg', renderProcessorMark()),
  save('index.html', homepage),
  ...projects.map((project, index) => save(casePath(project), renderCase(casePage, project, index))),
  save('404.html', missing),
  save('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${absolute('sitemap.xml')}\n`),
  save('sitemap.xml', siteMap())
]);

const portrait = responsiveImage('taha-hero.webp');
const imageSizes = await Promise.all(portrait.files.map(path => readFile(path).then(data => data.length)));
const initial = {
  'HTML gzip': compressed(homepage),
  'critical JS gzip': compressed(bootstrap) + siteJs.gzip + homeJs.gzip,
  'critical CSS gzip': baseCss.gzip + homeCss.gzip,
  'maximum hero image': Math.max(...imageSizes),
  'font bytes': Array.from(fonts.values()).reduce((sum, font) => sum + font.bytes, 0),
  'optional sparkler JS gzip': sparklerJs.gzip,
  'critical requests': 8
};
initial['critical transfer upper estimate'] = initial['HTML gzip'] + initial['critical JS gzip'] +
  initial['critical CSS gzip'] + initial['maximum hero image'] + initial['font bytes'];
const limits = {
  'critical JS gzip': 150 * 1024,
  'critical CSS gzip': 50 * 1024,
  'maximum hero image': 250 * 1024,
  'critical transfer upper estimate': 1024 * 1024,
  'font bytes': 100 * 1024,
  'optional sparkler JS gzip': 20 * 1024,
  'critical requests': 10
};
for (const [metric, limit] of Object.entries(limits)) {
  if (initial[metric] > limit) throw new Error(metric + ' exceeded the ' + limit + ' budget.');
}
console.log(JSON.stringify(initial, null, 2));
console.log('Portfolio built in dist/');
