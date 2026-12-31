/* The profile limits decoration without changing the visitor's stored preference. */
(() => {
  const root = document.documentElement;
  const reducedQuery = '(prefers-reduced-motion: reduce)';
  let reduced = matchMedia(reducedQuery);
  const fineInput = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const compact = matchMedia('(max-width: 740px)');
  const wide = matchMedia('(min-width: 1100px) and (min-height: 600px)');
  const connection = navigator.connection;
  const constrained = (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 4) <= 2;
  const enhanced = 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function';
  const budgets = {
    full: { name: 'Full Cinematic', reveals: 5, particles: 40, sparkSize: 144, dpr: 1.2 },
    adaptive: { name: 'Adaptive Premium', reveals: 3, particles: 24, sparkSize: 104, dpr: 1 },
    mobile: { name: 'Mobile Optimized', reveals: 2, particles: 0, sparkSize: 0, dpr: 1 }
  };
  const changes = new EventTarget();
  const mobileByCapability = () => !fineInput.matches || compact.matches || constrained || connection?.saveData;
  let profile;
  let frame = 0;
  let measuredLimit = 0;
  let slowWindows = 0;
  let stableWindows = 0;
  let lastProbe = -Infinity;
  let lastTransition = -Infinity;

  function resetEvidence() {
    slowWindows = stableWindows = 0;
  }

  function refresh() {
    const capabilityLimit = mobileByCapability();
    if (document.hidden || reduced.matches || capabilityLimit) {
      cancelAnimationFrame(frame);
      frame = 0;
      resetEvidence();
    }
    profile = capabilityLimit || measuredLimit === 2 ? 'mobile' : wide.matches && enhanced && measuredLimit === 0 ? 'full' : 'adaptive';
    if (root.dataset.renderProfile !== profile) root.dataset.renderProfile = profile;
    changes.dispatchEvent(new Event('change'));
  }

  function refreshPreferences() {
    reduced.removeEventListener('change', refresh);
    reduced = matchMedia(reducedQuery);
    reduced.addEventListener('change', refresh);
    refresh();
  }

  function assess(intervals, time) {
    const slow = intervals.filter(interval => interval > 28).length;
    const stable = intervals.filter(interval => interval <= 22).length;
    slowWindows = slow >= 6 ? slowWindows + 1 : 0;
    stableWindows = stable >= 9 ? stableWindows + 1 : 0;
    const elapsed = time - lastTransition;
    if (measuredLimit < 2 && slowWindows >= 2 && elapsed >= 4200) {
      measuredLimit++;
    } else if (measuredLimit > 0 && stableWindows >= 4 && elapsed >= 10000) {
      measuredLimit--;
    } else {
      return;
    }
    resetEvidence();
    lastTransition = time;
    refresh();
  }

  // Probe during interaction or animation. There is no timer or idle loop.
  function sample() {
    const now = performance.now();
    if (frame || reduced.matches || mobileByCapability() || document.hidden || now - lastProbe < 1800) return;
    if (now - lastProbe > 15000) resetEvidence();
    lastProbe = now;
    let previous;
    const intervals = [];
    const collect = time => {
      frame = 0;
      if (document.hidden || reduced.matches || mobileByCapability()) return;
      if (previous != null) intervals.push(time - previous);
      previous = time;
      if (intervals.length < 11) {
        frame = requestAnimationFrame(collect);
      } else {
        assess(intervals, time);
      }
    };
    frame = requestAnimationFrame(collect);
  }

  function sampleForRecovery() {
    if (measuredLimit > 0) sample();
  }

  window.portfolioRendering = {
    get profile() { return profile; },
    get budget() { return budgets[profile]; },
    get reduced() { return reduced.matches; },
    get compact() { return profile === 'mobile'; },
    get saveWork() { return constrained || connection?.saveData || measuredLimit >= 2; },
    get pointer() { return fineInput.matches; },
    sample,
    refreshPreferences,
    onChange(callback, options) { changes.addEventListener('change', callback, options); }
  };

  function watchMedia() {
    for (const query of [fineInput, compact, wide]) query.addEventListener('change', refresh);
    refreshPreferences();
  }
  document.addEventListener('DOMContentLoaded', watchMedia, { once: true });
  window.addEventListener('pageshow', event => { if (event.persisted) refreshPreferences(); });
  connection?.addEventListener?.('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('scroll', sampleForRecovery, { passive: true });
  window.addEventListener('pointerdown', sampleForRecovery, { passive: true });
  window.addEventListener('keydown', sampleForRecovery);
  refresh();
})();
