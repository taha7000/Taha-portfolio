import { applicationHighlights, expertisePillars } from './expertise.mjs';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

const icons = {
  industry: '<path d="M3 20V9l5 3V8l5 3V4h4v16ZM17 12h4v8h-4M6 16h2m3 0h2"/>',
  engineering: '<path d="M5 18h14M8 18v-3l5-2 3-5M9 15 5 9l4-4 4 3m3 0 3 2m0 0v3m0-3 2-2"/><circle cx="13" cy="12" r="1.5"/>',
  intelligence: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 12h4M12 10v4M3 9h4m-4 6h4m10-6h4m-4 6h4M9 3v4m6-4v4m-6 10v4m6-4v4"/>',
  link: '<path d="M6 18 18 6M8 6h10v10"/>'
};

const icon = key => `<svg aria-hidden="true" class="expertise-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const id = domain => `expertise-${domain.id}`;

function traces() {
  const routes = [
    ['industry', 'M450 0V24L435 39H165L150 54V96', 150],
    ['engineering', 'M450 0V96', 450],
    ['intelligence', 'M450 0V24L465 39H735L750 54V96', 750]
  ];
  return `<svg class="expertise-traces" viewBox="0 0 900 105" preserveAspectRatio="none" aria-hidden="true">
    ${routes.map(([pillar, route, x]) => `<g data-trace="${pillar}">
      <path class="expertise-route" d="${route}"/>
      <path class="expertise-pulse" d="${route}" pathLength="1"/>
      <circle cx="${x}" cy="98" r="3.4"/>
    </g>`).join('')}
  </svg>`;
}

function pillarLink(pillar, index) {
  return `<li><a class="expertise-pillar" href="#${id(pillar.domains[0])}" data-expertise-pillar="${pillar.id}">
    <span class="expertise-pillar-icon">${icon(pillar.id)}</span>
    <span class="expertise-pillar-text">
      <span class="expertise-pillar-number">Pillar 0${index + 1}</span>
      <strong>${pillar.title}</strong>
      <span class="expertise-pillar-subtitle">${escape(pillar.subtitle)}</span>
    </span>
  </a></li>`;
}

function domainLinks(pillar) {
  return `<ul data-expertise-list="${pillar.id}">${pillar.domains.map(domain =>
    `<li><a href="#${id(domain)}" data-expertise-domain="${domain.id}">${escape(domain.title)}${icon('link')}</a></li>`
  ).join('')}</ul>`;
}

function skillGroups(domain) {
  const linkedSkills = new Map();
  for (const application of domain.applications) {
    for (const skill of application.skills) {
      if (!linkedSkills.has(skill)) linkedSkills.set(skill, application.href);
    }
  }
  return `<dl class="expertise-matrix">
    ${Object.entries(domain.groups).map(([label, skills]) => `<div>
      <dt>${escape(label)}</dt>
      <dd><ul>${skills.map(skill => {
        const href = linkedSkills.get(skill);
        return `<li>${href ? `<a href="${escape(href)}">${escape(skill)}</a>` : escape(skill)}</li>`;
      }).join('')}</ul></dd>
    </div>`).join('')}
  </dl>`;
}

function applicationLink(application) {
  return `<a class="expertise-evidence-link" href="${escape(application.href)}">${escape(application.title)}${icon('link')}</a>`;
}

function applicationEntry(application) {
  return `<li class="expertise-application">
    <p class="expertise-context">${escape(application.context)}</p>
    <h5>${escape(application.competency)}</h5>
    <p>${escape(application.description)}</p>
    ${applicationLink(application)}
  </li>`;
}

function domainPanel(pillar, domain) {
  return `<article class="expertise-domain" id="${id(domain)}" data-expertise-panel="${pillar.id}" aria-labelledby="${id(domain)}-title" tabindex="-1">
    <header class="expertise-domain-head">
      <p class="eyebrow">${pillar.title}</p>
      <h3 id="${id(domain)}-title">${escape(domain.title)}</h3>
      <p>${escape(domain.description)}</p>
    </header>
    <details class="expertise-disclosure">
      <summary>Skills and supporting evidence</summary>
      ${skillGroups(domain)}
      <h4 class="expertise-evidence-title">Supporting experience &amp; projects</h4>
      <ul class="expertise-evidence">${domain.applications.map(applicationEntry).join('')}</ul>
    </details>
  </article>`;
}

function highlights() {
  const byId = new Map(expertisePillars.flatMap(pillar => pillar.domains).map(domain => [domain.id, domain]));
  return `<section class="expertise-highlights" aria-labelledby="expertise-highlights-title">
    <h3 id="expertise-highlights-title">From Knowledge to Application.</h3>
    <ul>${applicationHighlights.map(domainId => {
      const { applications: [application] } = byId.get(domainId);
      return `<li>
        <div>
          <p class="expertise-context">${escape(application.context)}</p>
          <h4>${escape(application.competency)}</h4>
        </div>
        <p>${escape(application.description)}</p>
        ${applicationLink(application)}
      </li>`;
    }).join('')}</ul>
  </section>`;
}

export function renderExpertise() {
  return `<section class="section section-band expertise-architecture" id="skills" aria-labelledby="expertise-title">
  <div class="wrap">
    <header class="section-head expertise-intro reveal">
      <h2 id="expertise-title">Technical expertise</h2>
      <p>Manufacturing, quality, automation and industrial digitalization.</p>
    </header>
    <div class="expertise-system">
      <div class="expertise-board">
        <div class="expertise-core">${icon('intelligence')}<span>Mechatronics Engineering</span></div>
        ${traces()}
        <nav aria-label="Engineering pillars">
          <ul class="expertise-pillar-nav">${expertisePillars.map(pillarLink).join('')}</ul>
        </nav>
      </div>
      <div class="expertise-workspace">
        <nav class="expertise-domain-nav" aria-label="Technical domains">
          <p class="expertise-domain-label">Technical domains</p>
          ${expertisePillars.map(domainLinks).join('')}
        </nav>
        <div class="expertise-detail">
          ${expertisePillars.map(pillar => pillar.domains.map(domain => domainPanel(pillar, domain)).join('')).join('')}
        </div>
      </div>
      <p class="expertise-status" id="expertise-status" role="status"></p>
    </div>
    ${highlights()}
  </div>
</section>`;
}
