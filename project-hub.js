(() => {
  const grid = document.querySelector('#projectGrid');
  const storageKey = 'taha-project-explorer';
  const returnMarker = 'project-explorer';
  const url = new URL(location.href);

  function readReturnPoint() {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey));
    } catch {
      return null;
    }
  }

  function saveReturnPoint(point) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(point));
      return true;
    } catch {
      return false;
    }
  }

  if (!grid) {
    if (url.searchParams.get('from') !== returnMarker || !readReturnPoint()) return;
    for (const link of document.querySelectorAll('[data-case-step], [data-case-return], .nav-link[data-section="projects"]')) {
      const target = new URL(link.href);
      if (link.hasAttribute('data-case-step')) target.searchParams.set('from', returnMarker);
      else target.searchParams.set('return', returnMarker);
      link.href = target.href;
    }
    return;
  }

  const controls = document.querySelector('#projectControls');
  const search = document.querySelector('#projectSearch');
  const categorySelect = document.querySelector('#projectCategory');
  const count = document.querySelector('#projectCount');
  const empty = document.querySelector('#projectEmpty');
  const reset = document.querySelector('#projectReset');
  const filters = [...controls.querySelectorAll('[data-filter]')];
  const cards = [...grid.querySelectorAll('.project-card')];
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const entries = cards.map(card => ({
    card,
    categories: card.dataset.categories.split(' '),
    text: normalize(card.textContent + ' ' + card.dataset.search)
  }));
  const returning = url.searchParams.get('return') === returnMarker;
  const saved = returning ? readReturnPoint() : history.state?.projectExplorer;
  let category = filters.some(button => button.dataset.filter === saved?.category) ? saved.category : 'all';
  let restoreAllowed = true;
  search.value = typeof saved?.query === 'string' ? saved.query : '';

  function remember(state, target = location.href) {
    try {
      history.replaceState({ ...history.state, projectExplorer: state }, '', target);
    } catch {}
  }

  function render() {
    const query = normalize(search.value.trim());
    const terms = query ? query.split(/\s+/) : [];
    let matches = 0;
    for (const entry of entries) {
      entry.card.hidden = (category !== 'all' && !entry.categories.includes(category))
        || !terms.every(term => entry.text.includes(term));
      if (!entry.card.hidden) matches++;
    }
    grid.toggleAttribute('data-filtered', category !== 'all' || Boolean(query));
    grid.dataset.matches = String(matches);
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
    categorySelect.value = category;
    count.textContent = matches === cards.length ? `${matches} projects` : `${matches} of ${cards.length} projects`;
    empty.hidden = matches !== 0;
    document.dispatchEvent(new Event('projectlayoutchange'));

  }

  function update() {
    render();
    remember({ category, query: search.value });
  }

  function revealAnchor() {
    const card = cards.find(item => '#' + item.id === location.hash);
    if (!card?.hidden) return;
    category = 'all';
    search.value = '';
    render();
    remember({ category, query: '' });
    card.scrollIntoView({ behavior: 'instant' });
  }

  for (const filter of filters) {
    filter.addEventListener('click', () => {
      category = filter.dataset.filter;
      update();
    });
  }
  categorySelect.addEventListener('change', () => {
    category = categorySelect.value;
    update();
  });
  search.addEventListener('input', () => update());
  function clearFilters() {
    category = 'all';
    search.value = '';
    update();
  }
  reset.addEventListener('click', () => {
    clearFilters();
    search.focus({ preventScroll: true });
  });
  document.querySelector('#exploreAllProjects').addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    clearFilters();
    grid.focus({ preventScroll: true });
  });

  grid.addEventListener('click', event => {
    const link = event.target.closest('[data-project-open]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const card = link.closest('.project-card');
    restoreAllowed = true;
    const point = {
      category, query: search.value, top: scrollY, card: card.id,
      offset: card.querySelector('.project-link').getBoundingClientRect().top
    };
    history.scrollRestoration = 'manual';
    remember(point);
    if (!saveReturnPoint(point)) return;
    event.preventDefault();
    const target = new URL(link.href);
    target.searchParams.set('from', returnMarker);
    location.assign(target);
  });

  render();
  controls.hidden = false;
  revealAnchor();
  window.addEventListener('hashchange', revealAnchor);

  if (returning) {
    const cleanReturnAddress = () => {
      const current = new URL(location.href);
      if (current.searchParams.get('return') !== returnMarker) return;
      current.searchParams.delete('return');
      remember(history.state?.projectExplorer ?? saved, current.href);
    };
    window.addEventListener('pageshow', cleanReturnAddress, { once: true });
  }

  let pendingReturn = returning ? saved : null;
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // An explicit in-page destination takes priority over a delayed return from a case study.
    restoreAllowed = false;
    pendingReturn = null;
    history.scrollRestoration = 'auto';
  }, { capture: true });

  window.addEventListener('pageshow', async event => {
    const backForward = event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    if (!restoreAllowed || (!pendingReturn && !backForward)) return;
    const restoreHash = pendingReturn ? url.hash : location.hash;
    const point = pendingReturn || history.state?.projectExplorer;
    pendingReturn = null;
    if (!Number.isFinite(point?.top)) return;
    await document.fonts?.ready;
    // Let the restored entry settle before measuring the card against the viewport.
    await new Promise(requestAnimationFrame);
    requestAnimationFrame(() => {
      history.scrollRestoration = 'auto';
      if (!restoreAllowed || location.hash !== restoreHash || category !== point.category || search.value !== point.query) return;
      const action = document.getElementById(point.card)?.querySelector('.project-link');
      const active = document.activeElement;
      if (active && active !== action && active !== document.body && active !== document.documentElement) return;
      action?.focus({ preventScroll: true });
      const top = action && Number.isFinite(point.offset)
        ? scrollY + action.getBoundingClientRect().top - point.offset
        : point.top;
      scrollTo({ top, behavior: 'instant' });
    });
  });
})();
