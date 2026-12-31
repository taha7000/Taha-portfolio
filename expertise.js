(() => {
  const section = document.querySelector('.expertise-architecture');
  if (!section) return;

  const board = section.querySelector('.expertise-board');
  const system = section.querySelector('.expertise-system');
  const pillars = [...section.querySelectorAll('[data-expertise-pillar]')];
  const lists = [...section.querySelectorAll('[data-expertise-list]')];
  const links = [...section.querySelectorAll('[data-expertise-domain]')];
  const panels = [...section.querySelectorAll('[data-expertise-panel]')];
  const status = section.querySelector('#expertise-status');
  const motion = window.portfolioMotion;
  const phone = matchMedia('(max-width: 720px)');
  const panelsByHash = new Map(panels.map(panel => ['#' + panel.id, panel]));
  const selectedDomains = new Map(pillars.map(link => [link.dataset.expertisePillar, panelsByHash.get(link.hash)]));
  let inView = false;
  let current;
  let pulse;

  function playPulse(pillar, activePillar) {
    pulse?.cancel();
    if (!inView || !motion.decorative || typeof board.animate !== 'function') return;
    const path = board.querySelector(`[data-trace="${pillar}"] .expertise-pulse`);
    if (phone.matches) {
      pulse = motion.animate(activePillar.querySelector('.expertise-pillar-icon'),
        [{ opacity: .62, outlineColor: 'var(--signal)' }, { opacity: 1, outlineColor: 'transparent' }],
        { duration: motion.timings.node, easing: motion.timings.ease }
      );
    } else {
      pulse = motion.animate(path,
        [{ strokeDashoffset: '1', opacity: 1 }, { strokeDashoffset: '-.28', opacity: .15 }],
        { duration: motion.timings.impulse, easing: motion.timings.ease }
      );
    }
  }

  function activate(panel, animate = false) {
    if (!panel || current === panel) return;
    const pillar = panel.dataset.expertisePanel;
    const activePillar = pillars.find(link => link.dataset.expertisePillar === pillar);
    current = panel;
    if (!phone.matches) panel.querySelector('.expertise-disclosure').open = true;
    selectedDomains.set(pillar, panel);
    system.dataset.expertiseActive = pillar;
    for (const link of pillars) {
      if (link === activePillar) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const link of links) {
      if (link.hash === '#' + panel.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const list of lists) list.hidden = list.dataset.expertiseList !== pillar;
    for (const item of panels) item.hidden = item !== panel;
    if (animate) {
      playPulse(pillar, activePillar);
      status.textContent = panel.querySelector('h3').textContent + ' selected.';
      if (motion.decorative) {
        motion.animate(panel, [{ opacity: .74, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }],
          { duration: motion.timings.panel, easing: motion.timings.ease });
      }
    }
  }

  function openPanel(panel, focus) {
    activate(panel, true);
    panel.querySelector('.expertise-disclosure').open = true;
    try {
      history.replaceState(history.state, '', '#' + panel.id);
    } catch {}
    if (focus) {
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ behavior: motion.level === 'off' ? 'instant' : 'smooth', block: 'start' });
    }
  }

  system.addEventListener('click', event => {
    const link = event.target.closest('[data-expertise-pillar], [data-expertise-domain]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const pillar = link.dataset.expertisePillar;
    const panel = pillar ? selectedDomains.get(pillar) : panelsByHash.get(link.hash);
    if (!panel) return;
    event.preventDefault();
    openPanel(panel, !pillar && phone.matches);
  });

  const initial = panelsByHash.get(location.hash);
  activate(initial || panels[0]);
  if (initial) {
    initial.querySelector('.expertise-disclosure').open = true;
    // The HTML includes every domain. Restore the anchor after inactive panels collapse.
    initial.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  window.addEventListener('hashchange', () => {
    const panel = panelsByHash.get(location.hash);
    if (!panel) return;
    activate(panel, true);
    panel.querySelector('.expertise-disclosure').open = true;
    panel.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  phone.addEventListener('change', () => {
    if (!phone.matches && current) current.querySelector('.expertise-disclosure').open = true;
  });

  let wired = false;
  motion.observe(board, visible => {
    inView = visible;
    if (!inView) {
      pulse?.cancel();
      board.classList.remove('is-wired');
    } else if (!wired && motion.decorative) {
      wired = true;
      board.classList.add('is-wired');
    }
  });
})();
