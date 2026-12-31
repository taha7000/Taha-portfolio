/* Resolve the first color scheme before the stylesheet is rendered. */
(() => {
  const key = 'taha-portfolio-theme';
  const systemLight = window.matchMedia?.('(prefers-color-scheme: light)');
  const names = { dark: 'Midnight Industry', light: 'Precision Laboratory', auto: 'Automatic' };
  const valid = value => typeof value === 'string' && Object.hasOwn(names, value);
  const resolve = value => value === 'auto' ? (systemLight?.matches ? 'light' : 'dark') : valid(value) ? value : 'dark';
  const readPreference = () => {
    try { return localStorage.getItem(key); } catch { return undefined; }
  };
  const root = document.documentElement;
  const scheme = document.querySelector('meta[name="color-scheme"]');
  const color = document.querySelector('meta[name="theme-color"]');
  const paint = theme => {
    root.dataset.theme = theme;
    scheme.content = theme;
    color.content = theme === 'light' ? '#f4f7fb' : '#080f1e';
  };
  const stored = readPreference();
  window.portfolioTheme = { key, names, stored, systemLight, valid, resolve, paint, readPreference };
  paint(resolve(stored));
  root.classList.add('nav-loading');
})();
