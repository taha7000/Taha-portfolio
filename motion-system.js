/* Automatic motion profiles, viewport observation and animation lifecycle. */
(() => {
  const root = document.documentElement;
  const rendering = window.portfolioRendering;
  const updates = new EventTarget();
  const effects = new Set();
  const subscriptions = new Map();
  let effective = 'off';
  let startupTimer = 0;

  function selectLevel() {
    if (rendering.reduced) return 'off';
    if (rendering.saveWork) return 'minimal';
    return rendering.profile === 'full' ? 'cinematic' : 'premium';
  }

  function finishStartup() {
    clearTimeout(startupTimer);
    root.removeAttribute('data-motion-startup');
  }

  function sync() {
    const next = selectLevel();
    if (effective !== next || document.hidden) {
      for (const animation of effects) animation.cancel();
      finishStartup();
    }
    effective = next;
    if (root.dataset.motion !== next) root.dataset.motion = next;
    root.toggleAttribute('data-motion-compact', rendering.compact);
    root.toggleAttribute('data-motion-paused', document.hidden);
    updates.dispatchEvent(new Event('change'));
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(records => {
    for (const { target, isIntersecting } of records) {
      for (const callback of subscriptions.get(target) || []) callback(isIntersecting);
    }
  }, { threshold: 0 }) : null;

  function observe(target, callback) {
    if (!observer) {
      const { top, bottom } = target.getBoundingClientRect();
      callback(bottom > 0 && top < innerHeight);
      return () => {};
    }
    if (!subscriptions.has(target)) {
      subscriptions.set(target, new Set());
      observer.observe(target);
    }
    subscriptions.get(target).add(callback);
    return () => {
      const callbacks = subscriptions.get(target);
      if (!callbacks) return;
      callbacks.delete(callback);
      if (!callbacks.size) {
        subscriptions.delete(target);
        observer.unobserve(target);
      }
    };
  }

  const motion = {
    get level() { return rendering.reduced ? 'off' : effective; },
    get reduced() { return rendering.reduced; },
    get compact() { return rendering.compact; },
    get decorative() { return !document.hidden && !rendering.reduced && (effective === 'premium' || effective === 'cinematic'); },
    timings: { quick: 150, node: 390, panel: 240, impulse: 540, ease: 'cubic-bezier(.22,1,.36,1)' },
    observe,
    onChange(listener, options) { updates.addEventListener('change', listener, options); },
    animate(element, keyframes, options) {
      if (!motion.decorative || typeof element?.animate !== 'function') return;
      rendering.sample();
      const timing = motion.compact ? { ...options, duration: Math.min(options.duration, 290) } : options;
      const animation = element.animate(keyframes, timing);
      effects.add(animation);
      const release = () => effects.delete(animation);
      animation.finished.then(release, release);
      return animation;
    }
  };
  window.portfolioMotion = motion;

  rendering.onChange(sync);
  window.addEventListener('pagehide', finishStartup);
  sync();

  const hero = document.querySelector('.hero-human');
  const canStart = hero && (effective === 'premium' || effective === 'cinematic') && !rendering.compact && (!location.hash || location.hash === '#hero') && !location.search
    && scrollY < innerHeight * .45 && !document.hidden;
  if (canStart) {
    let seen = false;
    try {
      seen = sessionStorage.getItem('taha-portfolio-started') === 'yes';
      sessionStorage.setItem('taha-portfolio-started', 'yes');
    } catch {
      seen = performance.getEntriesByType('navigation')[0]?.type !== 'navigate';
    }
    if (!seen) {
      root.setAttribute('data-motion-startup', '');
      startupTimer = setTimeout(finishStartup, rendering.compact ? 440 : 660);
    }
  }

  // Always render the final content. Observation only adds short movements to what is visible.
  function observeReveals() {
    if (!observer) return;
    const entering = new Map();
    const groups = [
      ['#about .section-head, #experience .journey-heading, #projects .project-intro, #skills .expertise-intro, #education .section-head, #community .section-head, #contact .section-head', 'headline'],
      ['#about .about-copy > p, #about .about-copy .actions, .edu-card, .contact-list > div, #contactForm, .leadership-role', 'detail'],
      ['.project-grid .project-card[data-layout="lead"], .community-card', 'card'],
      ['.project-media-photo .project-image, .community-card .gallery-item a, .journey-photo a, .project-gallery .gallery-item a', 'photo']
    ];

    for (const [selector, type] of groups) {
      for (const [index, element] of [...document.querySelectorAll(selector)].entries()) {
        if (type === 'photo' && (rendering.compact || element.querySelector('img[src*="casco-dashboard"]'))) continue;
        const stop = observe(element, visible => {
          if (!visible) {
            entering.get(element)?.();
            return;
          }
          if (entering.has(element)) return;
          if (document.hidden) return;
          const concurrency = effective === 'minimal' ? 2 : rendering.budget.reveals;
          if (effective === 'off' || ((effective === 'minimal' || rendering.compact) && type === 'photo')
            || entering.size >= concurrency || element.matches(':focus-within')) {
            stop();
            return;
          }
          function finish(event) {
            if (event && event.target !== element) return;
            element.removeEventListener('animationend', finish);
            element.removeEventListener('animationcancel', finish);
            entering.delete(element);
            element.removeAttribute('data-motion-enter');
            element.style.removeProperty('--motion-order');
            stop();
          }
          entering.set(element, finish);
          element.addEventListener('animationend', finish);
          element.addEventListener('animationcancel', finish);
          element.style.setProperty('--motion-order', String(index % 3));
          element.dataset.motionEnter = type;
        });
      }
    }
    motion.onChange(() => {
      if (document.hidden || effective === 'off' || effective === 'minimal') {
        for (const finish of entering.values()) finish();
      }
    });
    document.addEventListener('focusin', event => {
      entering.get(event.target.closest('[data-motion-enter]'))?.();
    });
  }
  window.addEventListener('load', () => {
    if ('requestIdleCallback' in window) requestIdleCallback(observeReveals, { timeout: 1500 });
    else setTimeout(observeReveals, 250);
  }, { once: true });

  const dialog = document.querySelector('#motionSettings');
  const button = document.querySelector('#motionToggle');
  if (typeof dialog?.showModal === 'function' && button) {
    button.hidden = false;
    button.addEventListener('click', () => {
      document.querySelector('#navbar').dispatchEvent(new Event('portfolio:settingsopen'));
      dialog.showModal();
      dialog.querySelector('#themeOptions input:checked')?.focus({ preventScroll: true });
    });
    dialog.addEventListener('close', () => button.focus({ preventScroll: true }));
  }
})();
