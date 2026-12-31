/* Load the optional canvas on the first eligible mouse movement. */
(() => {
  const script = document.currentScript;
  const path = script?.dataset.sparkler;
  const motion = window.portfolioMotion;
  const rendering = window.portfolioRendering;
  if (!path || !motion || !rendering) return;

  let listening;
  let requested = false;
  let pointer;
  const eligible = () => !document.hidden && rendering.pointer && rendering.budget.particles > 0
    && !motion.reduced && motion.level !== 'off';
  const clearPointer = () => { pointer = undefined; };

  function start(event) {
    if (event.pointerType !== 'mouse' || event.buttons || event.sourceCapabilities?.firesTouchEvents) {
      clearPointer();
      return;
    }
    if (!eligible()) return;

    pointer = event;
    if (requested) return;
    requested = true;
    const engine = document.createElement('script');
    engine.src = new URL(path, script.src).href;
    engine.addEventListener('load', () => {
      listening?.abort();
      if (pointer && eligible()) {
        window.dispatchEvent(new CustomEvent('portfolio:sparkler-start', { detail: pointer }));
      }
      clearPointer();
    }, { once: true });
    engine.addEventListener('error', () => {
      listening?.abort();
      clearPointer();
    }, { once: true });
    document.head.append(engine);
  }

  function watch() {
    if (!eligible()) {
      listening?.abort();
      listening = undefined;
      clearPointer();
    } else if (!requested && !listening) {
      listening = new AbortController();
      const options = { signal: listening.signal, passive: true };
      window.addEventListener('pointermove', start, options);
      window.addEventListener('pointerdown', clearPointer, options);
      window.addEventListener('blur', clearPointer, options);
      document.documentElement.addEventListener('pointerleave', clearPointer, options);
    }
  }

  motion.onChange(watch);
  watch();
})();
