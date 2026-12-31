import { categories, projects } from './projects.mjs';

import { absolute, caseMetadata, casePath as href, escape, site } from './seo.mjs';
import { responsiveImage } from './media.mjs';
const number = index => String(index + 1).padStart(2, '0');
const arrow = `<svg class="project-arrow" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const tags = tools => `<ul class="tags" aria-label="Technologies and methods">${tools.map(tool => `<li>${escape(tool)}</li>`).join('')}</ul>`;
const list = (values, className = 'checklist', type = 'ul') =>
  `<${type} class="${className}">${values.map(value => `<li>${escape(value)}</li>`).join('')}</${type}>`;
const copy = value => Array.isArray(value) ? list(value) : `<p>${escape(value)}</p>`;

function image(asset, sizes, eager = false) {
  const { attributes } = responsiveImage(asset.src, sizes, asset.variants);
  return `<img src="${escape(asset.src)}"${attributes} alt="${escape(asset.alt)}" width="${asset.width}" height="${asset.height}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function media(project, { casePage = false } = {}) {
  const asset = project.cover;
  if (asset) {
    const sizes = casePage
      ? '(max-width: 760px) calc(100vw - 70px), (max-width: 1430px) 43vw, 620px'
      : project.layout === 'lead'
        ? '(max-width: 1060px) calc(100vw - 38px), (max-width: 1430px) 62vw, 840px'
        : '(max-width: 670px) calc(100vw - 30px), (max-width: 1060px) 47vw, 620px';
    const picture = image(asset, sizes, casePage);
    const framed = casePage ? picture : `<a href="${href(project)}" class="project-cover-link" tabindex="-1" data-project-open aria-label="Explore ${escape(project.title)}">${picture}</a>`;
    return `<figure class="project-media project-media-photo">
      <div class="project-image">${framed}</div>
      <figcaption>${escape(asset.caption)}</figcaption>
    </figure>`;
  }
  const { style, labels, caption } = project.diagram;
  return `<figure class="project-media project-media-diagram">
    <div class="project-diagram diagram-${style}">${list(labels, 'diagram-nodes', style === 'flow' || style === 'pcb' ? 'ol' : 'ul')}</div>
    <figcaption>${escape(caption)}</figcaption>
  </figure>`;
}

function card(project, index) {
  const searchText = [project.description, project.contribution, ...project.tools,
    ...project.categories.map(category => categories[category])].filter(Boolean).join(' ');
  return `<article class="project-card" id="${project.id}" data-layout="${project.layout}" data-categories="${project.categories.join(' ')}" data-search="${escape(searchText)}" aria-labelledby="${project.id}-title">
    ${media(project)}
    <div class="project-card-content">
      <div class="project-card-meta"><span class="project-number">${number(index)}</span><p class="eyebrow">${escape(project.domain)}</p></div>
      <h3 id="${project.id}-title">${escape(project.title)}</h3>
      <p class="project-status">${escape(project.status)}</p>
      <p class="project-description">${escape(project.excerpt || project.description)}</p>
      ${project.layout === 'lead' ? `
        <dl class="project-evidence">
          <div><dt>My contribution</dt><dd>${escape(project.contribution)}</dd></div>
          <div><dt>Delivered</dt><dd>${escape(project.results)}</dd></div>
        </dl>` : ''}
      ${tags(project.tools.slice(0, project.cardToolCount ?? (project.layout === 'lead' ? 5 : 3)))}
      <a class="project-link" data-project-open href="${href(project)}" aria-label="Explore case study for ${escape(project.title)}">Explore Case Study ${arrow}</a>
    </div>
  </article>`;
}

export function renderHub() {
  const buttons = Object.entries(categories).map(([key, title]) =>
    `<button type="button" data-filter="${key}" aria-pressed="${key === 'all'}" aria-controls="projectGrid">${escape(title)}</button>`).join('\n        ');
  const options = Object.entries(categories).map(([key, title]) =>
    `<option value="${key}">${escape(title)}</option>`).join('');
  return `<section class="section project-hub" id="projects" aria-labelledby="project-hub-title">
  <div class="wrap">
    <header class="project-intro reveal">
      <h2 id="project-hub-title">Engineering projects</h2>
      <a class="inline-link project-all" id="exploreAllProjects" href="#projectGrid">Explore All 9 Projects ${arrow}</a>
    </header>
    <div class="project-explorer" id="projectControls" hidden>
      <div class="project-explorer-row">
        <label for="projectSearch">Find a project</label>
        <input id="projectSearch" type="search" placeholder="Search projects or tools" autocomplete="off" maxlength="120" aria-controls="projectGrid">
        <p id="projectCount" role="status" aria-atomic="true">${projects.length} projects</p>
      </div>
      <div class="project-filter-select">
        <label for="projectCategory">Category</label>
        <select id="projectCategory" aria-controls="projectGrid">${options}</select>
      </div>
      <div class="project-filters" role="group" aria-label="Filter by project category">
        ${buttons}
      </div>
    </div>
    <div class="project-grid" id="projectGrid" tabindex="-1">
      ${projects.map(card).join('\n      ')}
    </div>
    <p class="project-empty" id="projectEmpty" hidden>No projects match your search or category. <button type="button" id="projectReset">Clear filters</button></p>
  </div>
</section>`;
}

function gallery(assets) {
  return `<div class="gallery-grid project-gallery">
    ${assets.map(asset => `<figure class="gallery-item${asset.wide ? ' gallery-wide' : ''}">
      <a href="${escape(asset.full || asset.src)}" data-gallery target="_blank" rel="noopener">${image(asset, asset.wide
        ? '(max-width: 760px) 92vw, (max-width: 1430px) 70vw, 900px'
        : '(max-width: 760px) 92vw, (max-width: 1430px) 39vw, 440px')}</a>
      <figcaption>${escape(asset.caption)}</figcaption>
    </figure>`).join('\n    ')}
  </div>`;
}

function caseSections(project) {
  return [
    ['overview', 'Project Overview', copy(project.description) + (project.objectives ? copy(project.objectives) : '')],
    ['challenge', 'Engineering Challenge', project.challenge && copy(project.challenge)],
    ['solution', 'Proposed Solution', project.solution && copy(project.solution)],
    ['architecture', 'System Architecture', project.architecture && list(project.architecture, 'case-flow', 'ol')],
    ['technologies', 'Technologies & Tools', tags(project.tools)],
    ['implementation', 'Implementation', project.implementation && list(project.implementation)],
    ['contribution', 'My Contribution', project.contribution && copy(project.contribution)],
    ['results', 'Results & Impact', project.results && copy(project.results)],
    ['lessons', 'Lessons Learned', project.lessons && copy(project.lessons)],
    ['future', 'Future Improvements', project.future && copy(project.future)]
  ].map(([id, title, html]) => ({
    id, title, html: (html || '') + (project.gallery && id === (project.gallerySection || 'implementation') ? gallery(project.gallery) : '')
  })).filter(section => section.html);
}

export function renderCase(template, project, index) {
  const sections = caseSections(project);
  const previous = projects.at(index - 1);
  const next = projects[(index + 1) % projects.length];
  const adjacent = (label, item, rel) => `<a href="${href(item)}" data-case-step rel="${rel}">
    <span>${label} ${arrow}</span><strong>${escape(item.title)}</strong>
  </a>`;
  const content = `<article class="section case-page" aria-labelledby="case-title">
  <div class="wrap">
    <nav class="case-breadcrumb" aria-label="Breadcrumb">
      <a href="index.html">Home</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">${escape(project.title)}</span>
    </nav>
    <a class="case-back" href="index.html#projects" data-case-return>${arrow} Back to Projects</a>
    <header class="case-hero">
      <div class="case-heading">
        <div class="project-card-meta"><span class="project-number">${number(index)}</span><p class="eyebrow">${escape(project.domain)}</p></div>
        <h1 id="case-title">${escape(project.title)}</h1>
        <p class="project-status">${escape(project.status)}</p>
        ${project.context ? `<p class="case-context">${escape(project.context)}</p>` : ''}
      </div>
      ${media(project, { casePage: true })}
    </header>
    <div class="case-content">
      <nav class="case-index" aria-label="Case study sections">
        <p>On this page</p>
        <ul>${sections.map(section => `<li><a href="#${section.id}">${escape(section.title)}</a></li>`).join('')}</ul>
      </nav>
      <div class="case-document">
        ${sections.map(section => `<section class="case-block" id="${section.id}" aria-labelledby="${section.id}-title">
          <h2 id="${section.id}-title">${escape(section.title)}</h2>
          ${section.html}
        </section>`).join('\n        ')}
      </div>
    </div>
    <nav class="case-pagination" aria-label="Project navigation">
      ${adjacent('Previous project', previous, 'prev')}
      ${adjacent('Next project', next, 'next')}
    </nav>
  </div>
</article>`;
  return template.replace('<!-- CASE_METADATA -->', () => caseMetadata(project))
    .replace('<!-- CASE_STUDY -->', () => content);
}

export function siteMap() {
  const urls = [site.href, ...projects.map(project => absolute(href(project)))];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`;
}
