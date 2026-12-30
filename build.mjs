import { mkdir, rm, copyFile } from 'node:fs/promises';
import { build } from 'esbuild';

const files = ["WhatsApp Image 2026-03-12 at 1.17.34 AM.jpeg", "casco-quality-dashboard-public.png", "casco-site.webp", "casco-supplier-quality.webp", "ciments-de-bizerte.png", "ieee-membership-speaker.webp", "ieee-tsyp11-pcb-challenge.webp", "ieee-tsyp12.webp", "ieee-tsyp13.webp", "ieee-wie-act.webp", "ieee-wie-vice-chair.webp", "index.html", "leo-pi-mascot.webp", "leo-pi-team-alert.webp", "leoni-production-engineer.png", "scara-mechanical-design.webp", "scara-project-infographic.webp", "script.js", "smart-greenhouse-team.webp", "stir-refinery.png", "styles.css", "tech-harvest-innovations.webp", "tech-harvest-nodered-history.webp", "tech-harvest-nodered-live.webp"];
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await Promise.all(files.map(name => copyFile(name, 'dist/' + name)));

let settings = {};
try {
  const config = JSON.parse(process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG || '{}').analytics || {};
  for (const key of ['scriptSrc', 'viewEndpoint', 'eventEndpoint']) {
    if (typeof config[key] === 'string') settings[key] = config[key];
  }
} catch {
  console.warn('Vercel Analytics configuration unavailable; using package defaults.');
}
await build({
  stdin: {
    contents: 'import { inject } from "@vercel/analytics"; inject(' + JSON.stringify({ ...settings, mode: 'production' }) + ');',
    resolveDir: process.cwd(),
    sourcefile: 'analytics-entry.js'
  },
  bundle: true,
  minify: true,
  platform: 'browser',
  format: 'iife',
  outfile: 'dist/analytics.bundle.js',
  define: { 'process.env.NODE_ENV': '"production"' }
});
console.log('Portfolio built in dist/');
