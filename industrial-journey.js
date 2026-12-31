/* Progressive enhancement: one set of experiences, with desktop tabs when space permits. */
(() => {
  const section = document.getElementById('experience');
  if (!section) return;

  const layout = section.querySelector('.journey-layout');
  const sidebar = section.querySelector('.journey-sidebar');
  const tabs = section.querySelector('.journey-tabs');
  const detail = section.querySelector('.journey-detail');
  const entries = [...section.querySelectorAll('.journey-entry')];
  const disclosures = entries.map(entry => entry.querySelector('.journey-disclosure'));
  const mobileOpen = new Set([0]);
  const desktop = matchMedia('(min-width: 900px)');
  const motion = window.portfolioMotion;
  const buttons = entries.map((entry, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'journey-tab';
    button.id = 'journey-tab-' + entry.id;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', entry.id);
    button.setAttribute('aria-selected', 'false');
    button.tabIndex = -1;
    const node = document.createElement('span');
    node.className = 'journey-tab-node';
    node.setAttribute('aria-hidden', 'true');
    button.append(node);
    for (const [source, name] of [
      ['.journey-company', 'journey-tab-name'],
      ['.journey-date', 'journey-tab-period'],
      ['.journey-role', 'journey-tab-role']
    ]) {
      const text = document.createElement('span');
      text.className = name;
      text.textContent = entry.querySelector(source).textContent.trim();
      button.append(text);
    }
    if (entry.hasAttribute('data-current')) {
      button.dataset.current = 'true';
      button.append(entry.querySelector('.journey-current').cloneNode(true));
    }
    button.addEventListener('click', () => selectEntry(index, true));
    tabs.append(button);
    return button;
  });
  const desktopNodes = buttons.map(button => button.querySelector('.journey-tab-node'));
  const mobileNodes = entries.map(entry => entry.querySelector('.journey-entry-node'));
  let selection = 0;
  let nodes = mobileNodes;
  let track = detail.querySelector('.journey-track');
  let holder = detail;
  let railHeight = 0;
  let frame = 0;
  let fadeTimeout = 0;
  let selectionAnimation;
  let panelAnimation;
  let visible = !('IntersectionObserver' in window);
  let dirty = true;

  let arrivals = [];

  function stopPulse() {
    clearTimeout(fadeTimeout);
    track.removeAttribute('data-scrolling');
  }

  function layoutRail() {
    const origin = holder.getBoundingClientRect().top;
    const first = nodes[0].getBoundingClientRect();
    const last = nodes[nodes.length - 1].getBoundingClientRect();
    const start = first.top + first.height / 2 - origin;
    railHeight = Math.max(1, last.top + last.height / 2 - origin - start);
    holder.style.setProperty('--rail-top', start + 'px');
    holder.style.setProperty('--rail-height', railHeight + 'px');
    dirty = false;
  }

  function updateRail() {
    frame = 0;
    if (dirty) layoutRail();
    const rect = track.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (window.innerHeight * .66 - rect.top) / railHeight));
    track.style.setProperty('--rail-progress', progress.toFixed(4));
    track.style.setProperty('--rail-point', (progress * railHeight - 9).toFixed(1) + 'px');
  }

  function scheduleLayout() {
    dirty = true;
    if (visible && !frame) frame = requestAnimationFrame(updateRail);
  }

  function onScroll() {
    if (!visible || document.hidden) return;
    if (!frame) frame = requestAnimationFrame(updateRail);
    if (!motion.decorative) return;
    track.dataset.scrolling = 'true';
    clearTimeout(fadeTimeout);
    fadeTimeout = setTimeout(stopPulse, 130);
  }

  function showSelectionPulse(previous, index) {
    if (!motion.decorative || !track.animate) return;
    selectionAnimation?.cancel();
    panelAnimation?.cancel();
    if (dirty) layoutRail();
    const top = track.getBoundingClientRect().top;
    const rowY = i => {
      const r = desktopNodes[i].getBoundingClientRect();
      return r.top + r.height / 2 - top - 9;
    };
    selectionAnimation = motion.animate(track.querySelector('.journey-track-selection'), [
      { opacity: 0, transform: 'translateY(' + rowY(previous) + 'px)' },
      { opacity: .96, offset: .28 },
      { opacity: .86, offset: .74 },
      { opacity: 0, transform: 'translateY(' + rowY(index) + 'px)' }
    ], { duration: motion.timings.node, easing: motion.timings.ease });
    panelAnimation = motion.animate(entries[index], [
      { opacity: .61, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: motion.timings.panel, easing: motion.timings.ease });
  }

  function selectEntry(index, animate = false) {
    const previous = selection;
    selection = index;
    if (!desktop.matches) return;
    for (const [i, entry] of entries.entries()) {
      const selected = i === index;
      entry.hidden = !selected;
      if (selected) disclosures[i].open = true;
      entry.setAttribute('role', 'tabpanel');
      entry.setAttribute('aria-labelledby', buttons[i].id);
      if (selected) entry.tabIndex = 0;
      else entry.removeAttribute('tabindex');
      buttons[i].setAttribute('aria-selected', String(selected));
      buttons[i].tabIndex = selected ? 0 : -1;
    }
    if (animate && previous !== index) showSelectionPulse(previous, index);
    scheduleLayout();
  }

  function refreshLayout() {
    const active = document.activeElement;
    const wasOnTab = tabs.contains(active);
    const previousEntry = entries.findIndex(entry => entry.contains(active));
    for (const stop of arrivals) stop();
    arrivals = [];
    selectionAnimation?.cancel();
    panelAnimation?.cancel();
    stopPulse();

    section.classList.toggle('journey-enhanced', desktop.matches);
    sidebar.hidden = !desktop.matches;
    holder = desktop.matches ? tabs : detail;
    track = holder.querySelector('.journey-track');
    nodes = desktop.matches ? desktopNodes : mobileNodes;

    if (desktop.matches) {
      selectEntry(previousEntry === -1 ? selection : previousEntry);
    } else {
      for (const [index, entry] of entries.entries()) {
        entry.hidden = false;
        disclosures[index].open = mobileOpen.has(index) || index === previousEntry;
        entry.removeAttribute('role');
        entry.removeAttribute('tabindex');
        entry.setAttribute('aria-labelledby', entry.querySelector('.journey-role').id);
      }
      if (wasOnTab) {
        const heading = entries[selection].querySelector('.journey-role');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }

    for (const node of nodes) {
      if (node.hasAttribute('data-lit')) continue;
      if (!('IntersectionObserver' in window)) {
        node.dataset.lit = 'true';
        continue;
      }
      const stop = motion.observe(node, inView => {
        if (!inView) return;
        node.dataset.lit = 'true';
        if (motion.decorative) node.dataset.pulse = 'true';
        stop();
      });
      arrivals.push(stop);
    }
    scheduleLayout();
  }

  function handleAnchor(scroll) {
    const hash = window.location.hash;
    const index = hash === '#internships' ? 1 : entries.findIndex(entry => '#' + entry.id === hash);
    if (index < 0) return;
    if (!desktop.matches) {
      disclosures[index].open = true;
      return;
    }
    selectEntry(index);
    if (scroll) layout.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  for (const [index, disclosure] of disclosures.entries()) {
    disclosure.addEventListener('toggle', () => {
      if (desktop.matches) return;
      if (disclosure.open) mobileOpen.add(index);
      else mobileOpen.delete(index);
      scheduleLayout();
    });
  }

  tabs.addEventListener('keydown', event => {
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const last = buttons.length - 1;
    let next;
    if (event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else return;
    event.preventDefault();
    buttons[index].tabIndex = -1;
    buttons[next].tabIndex = 0;
    buttons[next].focus();
  });
  tabs.addEventListener('focusout', event => {
    if (tabs.contains(event.relatedTarget)) return;
    buttons.forEach((button, i) => { button.tabIndex = i === selection ? 0 : -1; });
  });
  // Scroll illumination and viewport activation are deliberately independent of selection.
  motion.observe(section, inView => {
    visible = inView;
    if (visible) scheduleLayout();
    else {
      stopPulse();
      selectionAnimation?.cancel();
      panelAnimation?.cancel();
    }
  });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleLayout);
    observer.observe(layout);
  }
  desktop.addEventListener('change', refreshLayout);
  motion.onChange(() => {
    if (!motion.decorative) {
      stopPulse();
      panelAnimation?.cancel();
      selectionAnimation?.cancel();
    }
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', scheduleLayout, { passive: true });
  window.addEventListener('hashchange', () => handleAnchor(true));
  document.querySelectorAll('a[href="#internships"]').forEach(link => link.addEventListener('click', () => {
    if (window.location.hash === '#internships') handleAnchor(true);
  }));
  refreshLayout();
  handleAnchor(true);
})();
