import { renderProcessorMark } from './render-heart.mjs';

const destinations = [
  ['hero', 'Home'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Expertise'],
  ['education', 'Education'],
  ['community', 'Leadership'],
  ['contact', 'Contact']
];

const icons = {
  motion: '<path d="M3 12h4l3-6 4 12 3-6h4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sun: '<g class="nav-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g>',
  moon: '<path class="nav-moon" d="M20.5 15.3A8.8 8.8 0 0 1 8.7 3.5 9 9 0 1 0 20.5 15.3Z"/>',
  automatic: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4m-4 0h8"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/>',
  menu: '<path class="nav-menu-glyph" d="M4 6h16M4 12h16M4 18h16"/><path class="nav-close-glyph" d="m6 6 12 12M18 6 6 18"/>',
  up: '<path d="M12 19V5m-6 6 6-6 6 6"/>'
};
icons.theme = icons.moon + icons.sun;

const icon = name => `<svg class="nav-icon" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;

function renderThemeOptions() {
  const options = [
    ['dark', 'Midnight Industry', 'moon'],
    ['light', 'Precision Laboratory', 'sun'],
    ['auto', 'Automatic', 'automatic']
  ];
  return `<fieldset id="themeOptions">
    <legend>Color theme</legend>
    ${options.map(([value, name, glyph]) => `<label class="appearance-option">
      <input type="radio" name="color-theme" value="${value}"${value === 'dark' ? ' checked' : ''}>
      ${icon(glyph)}<span>${name}</span>
    </label>`).join('')}
  </fieldset>`;
}

export function renderFooterProcessor({ casePage = false } = {}) {
  const destination = casePage ? 'index.html#hero' : '#hero';
  return `<a class="footer-processor" href="${destination}" aria-label="Taha Haddad — Home">${renderProcessorMark()}</a>`;
}

export function renderMotionSettings() {
  return `<dialog class="motion-settings" id="motionSettings" aria-labelledby="motionTitle">
    <form method="dialog">
      <div class="motion-settings-head">
        <h2 id="motionTitle">Display settings</h2>
        <button class="icon-button" type="submit" aria-label="Close display settings">${icon('close')}</button>
      </div>
      ${renderThemeOptions()}
    </form>
  </dialog>`;
}

export function renderNavigation({ casePage = false } = {}) {
  const prefix = casePage ? 'index.html' : '';
  const mark = renderProcessorMark();
  const navLinks = destinations.map(([id, label]) => `<li><a class="nav-link" href="${prefix}#${id}" data-section="${id}"${casePage && id === 'projects' ? ' aria-current="location"' : ''}>${label}</a></li>`);
  return `<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" id="navbar">
    <div class="nav-backdrop" data-nav-dismiss hidden></div>
    <div class="nav-shell">
      <div class="nav-identity">
        <a class="brand" href="${prefix}#hero" aria-label="Taha Haddad — Home">
          ${mark}<span class="nav-brand-name">Taha Haddad</span>
        </a>
        <span class="nav-context" id="nav-context" aria-hidden="true">${casePage ? 'Case study' : 'Home'}</span>
      </div>
      <div class="nav-panel" id="nav-panel">
        <nav id="navigation" aria-label="Main navigation">
          <ul class="nav-links" id="navLinks">${navLinks.join('')}</ul>
        </nav>
      </div>
      <div class="nav-actions">
        <button class="icon-button nav-control nav-motion" type="button" id="motionToggle" aria-haspopup="dialog" aria-controls="motionSettings" aria-label="Display settings" title="Display settings" hidden>
          ${icon('motion')}<span class="theme-impulse" aria-hidden="true"></span>
        </button>
        <a class="button primary nav-cv" href="Taha_Haddad_CV.pdf?v=6b5bc748fb55" download="Taha_Haddad_CV.pdf">${icon('download')}<span>Download CV</span></a>
        <button type="button" class="icon-button nav-control nav-toggle" id="navToggle" aria-controls="nav-panel" aria-expanded="false" aria-label="Open navigation" hidden>${icon('menu')}</button>
      </div>
      <div class="nav-signal" id="scrollProgress" role="progressbar" aria-label="Electric Scroll Signal — page progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden>
        <span class="nav-signal-pin"></span><span class="nav-signal-pin"></span><span class="nav-signal-pin"></span>
        <span class="nav-signal-fill"></span><span class="nav-signal-core"></span>
      </div>
    </div>
  </header>
  ${casePage ? '' : `<nav class="nav-rail" id="nav-rail" aria-label="Section navigator">
    <ol>${destinations.map(([id, label]) => `<li><a href="#${id}" data-section="${id}" aria-label="${label}" title="${label}"><span class="nav-node" aria-hidden="true"><span class="nav-node-signal"></span></span></a></li>`).join('')}</ol>
  </nav>`}`;
}

export function renderBackToTop({ casePage = false } = {}) {
  return `<a href="#${casePage ? 'main' : 'hero'}" id="backToTop" class="icon-button back-top" aria-label="Back to top" hidden>${icon('up')}</a>`;
}
