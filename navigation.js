/* Floating navigation and the Electric Scroll Signal. Anchors use browser history. */
(() => {
  const root = document.documentElement;
  const header = document.querySelector('#navbar');
  const shell = header.querySelector('.nav-shell');
  const panel = header.querySelector('#nav-panel');
  const menu = header.querySelector('#navToggle');
  const backdrop = header.querySelector('[data-nav-dismiss]');
  const rail = document.querySelector('#nav-rail');
  const main = document.querySelector('#main');
  const back = document.querySelector('#backToTop');
  const context = header.querySelector('#nav-context');
  const progress = header.querySelector('#scrollProgress');
  const core = progress.querySelector('.nav-signal-core');
  const compact = matchMedia('(max-width: 1110px)');
  const motion = window.portfolioMotion;
  const mainLinks = [...header.querySelectorAll('.nav-link[data-section]')];
  const railLinks = rail ? [...rail.querySelectorAll('a[data-section]')] : [];
  const destinations = mainLinks.map(link => ({
    link,
    target: link.hash === link.getAttribute('href') ? document.querySelector(link.hash) : null,
    railLink: railLinks.find(item => item.dataset.section === link.dataset.section)
  })).filter(item => item.target);

  const outside = [document.querySelector('.skip-link'), main, document.querySelector('.site-footer'), rail, back].filter(Boolean);
  const inertOutside = new Set();
  let open = false;
  let backVisible;
  let pendingFocus;

  function setMenu(next, restoreFocus = false) {
    open = next && compact.matches;
    header.toggleAttribute('data-nav-open', open);
    root.classList.toggle('nav-menu-open', open);
    backdrop.hidden = !open;
    panel.inert = compact.matches && !open;
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (open) {
      for (const item of outside) {
        if (item.inert) continue;
        item.inert = true;
        inertOutside.add(item);
      }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (open) (panel.querySelector('.nav-link[aria-current]') || mainLinks[0]).focus();
      }));
    } else {
      for (const item of inertOutside) item.inert = false;
      inertOutside.clear();
      back.inert = !backVisible;
      if (restoreFocus) menu.focus({ preventScroll: true });
    }
  }

  menu.addEventListener('click', () => setMenu(!open, open));
  backdrop.addEventListener('click', () => setMenu(false, true));
  header.addEventListener('portfolio:settingsopen', () => {
    if (open) setMenu(false);
  });
  compact.addEventListener('change', () => {
    const focusInPanel = panel.contains(document.activeElement);
    const focusOnMenu = document.activeElement === menu;
    setMenu(false);
    if (compact.matches && focusInPanel) menu.focus({ preventScroll: true });
    else if (!compact.matches && focusOnMenu) (mainLinks.find(link => link.hasAttribute('aria-current')) || mainLinks[0]).focus({ preventScroll: true });
    invalidate();
  });

  document.addEventListener('keydown', event => {
    if (!open || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
    } else if (event.key === 'Tab') {
      const focusable = [...shell.querySelectorAll('a[href], button:not([disabled])')]
        .filter(item => item.getClientRects().length && !item.closest('[inert]'));
      const index = focusable.indexOf(document.activeElement);
      if (index === -1 || (event.shiftKey ? index === 0 : index === focusable.length - 1)) {
        event.preventDefault();
        focusable[event.shiftKey ? focusable.length - 1 : 0]?.focus();
      }
    }
  });

  for (const link of [...mainLinks, ...railLinks, header.querySelector('.brand'), back]) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const closingMenu = open;
      if (closingMenu) setMenu(false);
      if (link.getAttribute('href') !== link.hash) return;
      const target = document.querySelector(link.hash);
      const focus = target?.matches('h1, h2, h3') ? target : target?.querySelector('h1, h2') || target;
      if (!focus) return;
      focus.tabIndex = -1;
      if (closingMenu) {
        if (location.hash === link.hash) {
          requestAnimationFrame(() => focus.focus({ preventScroll: true }));
        } else {
          pendingFocus = { hash: link.hash, focus };
        }
      } else {
        focus.focus({ preventScroll: true });
      }
    });
  }

  let frame = 0;
  let dirty = true;
  let max = 0;
  let readingOffset = 110;
  let active = -1;
  let lastPercent = -1;
  let endSignal = 0;
  let impulses = [];
  let lastScrollX = 0;
  let lastScrollY = 0;
  const scrollListeners = new Set();
  window.portfolioScroll = {
    subscribe(listener) {
      if (!scrollListeners.size) {
        lastScrollX = window.scrollX;
        lastScrollY = window.scrollY;
      }
      scrollListeners.add(listener);
      return () => scrollListeners.delete(listener);
    }
  };

  function measure(y) {
    max = Math.max(0, root.scrollHeight - root.clientHeight);
    readingOffset = Math.max(header.offsetHeight + 36, Math.min(240, root.clientHeight * .24));
    for (const item of destinations) item.start = item.target.getBoundingClientRect().top + y;
    dirty = false;
  }

  function currentSection(y) {
    if (!destinations.length) return -1;
    if (y <= 4) return 0;
    if (max > 0 && y >= max - 5) return destinations.length - 1;
    const readingLine = y + readingOffset;
    let current = 0;
    for (let i = 1; i < destinations.length; i++) {
      if (destinations[i].start <= readingLine) current = i;
    }
    if (active >= 0 && Math.abs(current - active) === 1) {
      const boundary = destinations[Math.max(current, active)].start;
      if (Math.abs(readingLine - boundary) < 7) return active;
    }
    return current;
  }

  function sectionSignal(item) {
    for (const impulse of impulses) impulse?.cancel();
    impulses = [];
    if (!motion.decorative || typeof core.animate !== 'function') return;
    impulses.push(motion.animate(core, [{ opacity: .58 }, { opacity: 1 }, { opacity: .82 }],
      { duration: motion.timings.node, easing: motion.timings.ease }));
    if (item.railLink?.getClientRects().length) {
      const node = item.railLink.querySelector('.nav-node');
      const signal = node.querySelector('.nav-node-signal');
      impulses.push(motion.animate(signal, [
        { scale: '1', opacity: .75 }, { scale: '2.7', opacity: 0 }
      ], { duration: motion.timings.node, easing: motion.timings.ease }));
    }
  }

  function updateSection(current) {
    if (current === active || current < 0) return;
    const wasActive = active >= 0;
    active = current;
    for (const [index, item] of destinations.entries()) {
      for (const link of [item.link, item.railLink].filter(Boolean)) {
        if (index === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
    const item = destinations[active];
    context.textContent = item.link.textContent.trim();
    if (wasActive) sectionSignal(item);
  }

  function update(time = performance.now()) {
    frame = 0;
    const scrollY = window.scrollY;
    const y = Math.max(0, scrollY);
    if (scrollListeners.size) {
      const x = window.scrollX;
      const dx = x - lastScrollX;
      const dy = scrollY - lastScrollY;
      lastScrollX = x;
      lastScrollY = scrollY;
      if (dx || dy) {
        for (const listener of scrollListeners) listener(dx, dy, time);
      }
    }
    if (dirty) measure(y);
    shell.toggleAttribute('data-nav-compact', y > 42);
    const showBack = y > Math.min(540, Math.max(220, max * .32));
    if (showBack !== backVisible) {
      backVisible = showBack;
      if (!open) back.inert = !showBack;
      back.toggleAttribute('data-visible', showBack);
    }
    const ratio = max ? Math.min(1, y / max) : 0;
    progress.style.setProperty('--nav-progress', String(ratio));
    const percent = Math.round(ratio * 100);
    if (percent !== lastPercent) {
      lastPercent = percent;
      progress.setAttribute('aria-valuenow', String(percent));
    }
    updateSection(currentSection(y));
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(update);
  }

  function invalidate() {
    dirty = true;
    schedule();
  }

  function stopSignal() {
    clearTimeout(endSignal);
    progress.removeAttribute('data-scrolling');
  }

  window.addEventListener('scroll', () => {
    schedule();
    if (!motion.decorative) return;
    progress.setAttribute('data-scrolling', '');
    clearTimeout(endSignal);
    endSignal = setTimeout(stopSignal, 140);
  }, { passive: true });
  window.addEventListener('resize', invalidate, { passive: true });
  window.addEventListener('hashchange', () => {
    const point = pendingFocus;
    pendingFocus = null;
    if (point?.hash === location.hash) {
      // Firefox may reset focus while resolving the new fragment.
      requestAnimationFrame(() => {
        if (!open && location.hash === point.hash) point.focus.focus({ preventScroll: true });
      });
    }
    invalidate();
  });
  window.addEventListener('load', invalidate, { once: true });
  window.addEventListener('pageshow', invalidate);
  window.addEventListener('pagehide', () => {
    if (open) setMenu(false);
    stopSignal();
  });
  document.addEventListener('projectlayoutchange', invalidate);
  document.addEventListener('toggle', invalidate, true);
  document.fonts?.ready.then(invalidate);

  function cancelImpulses() {
    stopSignal();
    for (const impulse of impulses) impulse?.cancel();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelImpulses();
    else invalidate();
  });
  motion.onChange(() => {
    if (!motion.decorative) cancelImpulses();
  });

  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(invalidate);
    for (const element of [document.body, main, ...destinations.map(item => item.target)]) sizes.observe(element);
  }
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(invalidate, { rootMargin: '0px 0px 15% 0px' });
    for (const { target } of destinations) visibility.observe(target);
  }

  root.classList.add('nav-ready');
  menu.hidden = false;
  progress.hidden = false;
  back.hidden = false;
  setMenu(false);
  update();
})();
