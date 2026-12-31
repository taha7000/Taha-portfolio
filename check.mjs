import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, access } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { projects } from './projects.mjs';
import { absolute, casePath, site } from './seo.mjs';

const output = resolve('dist');
const read = file => readFile(resolve(output, file), 'utf8');
const configuration = JSON.parse(await readFile('vercel.json', 'utf8'));
const csp = configuration.headers.flatMap(rule => rule.headers)
  .find(header => header.key === 'Content-Security-Policy').value;
const pages = [
  { file: 'index.html', url: site.href, expected: ['ProfilePage', 'Person', 'WebSite'] },
  ...projects.map(project => ({
    file: casePath(project), url: absolute(casePath(project)), expected: ['WebPage', 'CreativeWork', 'BreadcrumbList']
  }))
];
const titles = new Set();

async function localFile(path) {
  const file = resolve(output, decodeURIComponent(path).replace(/^\//, ''));
  assert(file.startsWith(output + sep), path);
  await access(file);
}

for (const { file, url, expected } of pages) {
  const html = await read(file);
  assert.match(html, /<html lang="en"/);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, file);
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  assert(!titles.has(title), title);
  titles.add(title);
  assert(html.includes(`<link rel="canonical" href="${url}">`), file);
  assert(html.includes(`property="og:url" content="${url}"`), file);
  assert(html.includes(`property="og:image" content="${absolute('taha-haddad-social.jpg')}"`), file);
  for (const [key, content] of [['og:image:width', '1200'], ['og:image:height', '630'], ['twitter:card', 'summary_large_image']]) {
    assert(html.includes(`content="${content}"`) && html.includes(key), file);
  }
  assert.doesNotMatch(html, /name="robots" content="noindex"/);
  const script = html.match(/<script>([^]*?)<\/script>/)[1];
  assert(csp.includes("'sha256-" + createHash('sha256').update(script).digest('base64') + "'"), file);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  assert.equal(schema['@context'], 'https://schema.org');
  assert.deepEqual(schema['@graph'].map(node => node['@type']), expected, file);
  for (const node of schema['@graph']) {
    const linkedURL = node.url || node['@id'];
    assert.equal(new URL(linkedURL).origin, site.origin, file);
  }
  for (const tag of html.matchAll(/<(?:a|img|script|link)\b[^>]*>/gi)) {
    for (const match of tag[0].matchAll(/\b(?:src|href|srcset)="([^"]+)"/gi)) {
      const paths = match[0].startsWith('srcset') ? match[1].split(',').map(set => set.trim().split(/\s+/)[0]) : [match[1]];
      for (const path of paths) {
        if (path.startsWith('#')) continue;
        const ref = new URL(path.replaceAll('&amp;', '&'), url);
        if (ref.origin === site.origin && ref.pathname !== '/') await localFile(ref.pathname);
      }
    }
  }
}

const sitemap = await read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(urls, pages.map(page => page.url));
const robots = await read('robots.txt');
assert(robots.includes('Sitemap: ' + absolute('sitemap.xml')) && !/^Disallow:\s*\/$/m.test(robots));
assert.match(await read('404.html'), /name="robots" content="noindex"/);
assert.doesNotMatch(await read('index.html'), /data-project-open="[\s\S]*?javascript:/);
console.log(`Validated ${pages.length} crawlable pages, their metadata, structured data, routes, media links and bootstrap security policy.`);
