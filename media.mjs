import { readFileSync } from 'node:fs';
import { escape } from './seo.mjs';

const variants = JSON.parse(readFileSync(new URL('image-variants.json', import.meta.url)));

export function responsiveImage(source, sizes, existing = []) {
  const alternatives = new Map(existing.map(value => {
    const [file, width] = value.split(/\s+/);
    return [Number.parseInt(width, 10), file];
  }));
  for (const [file, width] of variants[source] || []) alternatives.set(width, file);
  const sources = [...alternatives].sort(([a], [b]) => a - b);
  const srcset = sources.map(([width, file]) => file + ' ' + width + 'w').join(', ');
  return {
    attributes: srcset && sizes ? ` srcset="${escape(srcset)}" sizes="${escape(sizes)}"` : '',
    files: [...new Set([source, ...sources.map(([, file]) => file)])]
  };
}

export function enhanceHomeImages(html) {
  return html.replace(/<img src="([^"]+)"/g, (match, source) => {
    const portrait = source === 'taha-hero.webp';
    const sizes = portrait
      ? '(max-width: 590px) 74vw, (max-width: 740px) 375px, (max-width: 1450px) 36vw, 505px'
      : '(max-width: 680px) calc(100vw - 56px), (max-width: 1330px) 49vw, 780px';
    return match + responsiveImage(source, sizes).attributes;
  });
}
