/* Optional, production-only first-party Vercel scripts. */
(() => {
  const redact = event => {
    if (!event?.url) return event;
    const page = new URL(event.url, location.origin);
    page.search = '';
    page.hash = '';
    return { ...event, url: page.href };
  };

  function load(path) {
    const script = document.createElement('script');
    script.setAttribute('src', path);
    script.async = true;
    document.head.append(script);
  }

  function initialize() {
    if (PORTFOLIO_ANALYTICS_SCRIPT) {
      window.va ??= function () { (window.vaq ??= []).push(arguments); };
      window.va('beforeSend', redact);
      load(PORTFOLIO_ANALYTICS_SCRIPT);
      document.addEventListener('click', event => {
        const link = event.target.closest?.('a[download="Taha_Haddad_CV.pdf"], a[data-project-open]');
        if (link) window.va('event', { name: link.hasAttribute('download') ? 'CV download' : 'Project opened' });
      }, { passive: true });
    }
    if (PORTFOLIO_SPEED_INSIGHTS_SCRIPT) {
      window.si ??= function () { (window.siq ??= []).push(arguments); };
      window.speedInsightsBeforeSend = redact;
      window.si('beforeSend', redact);
      load(PORTFOLIO_SPEED_INSIGHTS_SCRIPT);
    }
  }

  function defer() {
    if ('requestIdleCallback' in window) requestIdleCallback(initialize, { timeout: 2500 });
    else setTimeout(initialize, 900);
  }

  if (document.readyState === 'complete') defer();
  else window.addEventListener('load', defer, { once: true });
})();
