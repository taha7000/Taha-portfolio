/* Shared theme control and compositor-only electrical scan. */
(() => {
  const root = document.documentElement;
  const { key, valid, systemLight, readPreference, resolve, paint } = window.portfolioTheme;
  let { stored } = window.portfolioTheme;
  let preference = valid(stored) ? stored : 'dark';
  const listen = (media, callback) => {
    if (media?.addEventListener) media.addEventListener('change', callback);
    else media?.addListener(callback);
  };

  document.addEventListener('DOMContentLoaded', () => {
    root.classList.remove('nav-loading');
    const control = document.getElementById('motionToggle');
    const options = document.getElementById('themeOptions');
    const radios = [...options.querySelectorAll('input[type=radio]')];
    const impulse = control.querySelector('.theme-impulse');
    const scan = document.createElement('div');
    scan.className = 'theme-scan';
    scan.setAttribute('aria-hidden', 'true');
    document.body.append(scan);

    const motion = window.portfolioMotion;
    let finishTimer;
    let scanAnimation;
    let impulseAnimation;

    function cancelEffects() {
      scanAnimation?.cancel();
      impulseAnimation?.cancel();
    }

    function finishShift() {
      clearTimeout(finishTimer);
      cancelEffects();
      root.removeAttribute('data-theme-shift');
    }

    function energyShift() {
      if (motion.reduced || document.hidden || motion.level === 'off') {
        finishShift();
        return false;
      }
      const fullEffect = motion.decorative && typeof scan.animate === 'function';
      let origin;
      if (fullEffect) origin = control.getBoundingClientRect();
      cancelEffects();
      clearTimeout(finishTimer);
      root.setAttribute('data-theme-shift', '');
      finishTimer = setTimeout(finishShift, fullEffect ? 560 : 200);

      if (!origin) return true;
      const y = Math.round(origin.top + origin.height / 2);
      const bottom = motion.compact ? Math.min(innerHeight, y + 350) : innerHeight;
      scan.style.setProperty('--scan-origin', `${Math.round(origin.left + origin.width / 2)}px`);
      const from = `translate3d(0, ${y}px, 0)`;
      const to = `translate3d(0, ${bottom}px, 0)`;
      window.portfolioRendering.sample();
      scanAnimation = scan.animate([
        { transform: `${from} scaleX(.02)`, opacity: 0 },
        { transform: `${from} scaleX(.48)`, opacity: .86, offset: .19 },
        { transform: `translate3d(0, ${y + (bottom - y) * .38}px, 0) scaleX(1)`, opacity: .67, offset: .52 },
        { transform: `${to} scaleX(1)`, opacity: 0 }
      ], { duration: motion.compact ? 420 : 520, easing: 'ease-out', id: 'industrial-energy-shift' });
      impulseAnimation = impulse.animate([
        { opacity: .82, scale: '.88' },
        { opacity: 0, scale: '1.2' }
      ], { duration: motion.timings.quick, easing: 'ease-out' });
      return true;
    }

    function syncControl() {
      for (const radio of radios) radio.checked = radio.value === preference;

    }

    function apply(animate = false) {
      const theme = resolve(preference);
      if (theme !== root.dataset.theme) {
        if (!animate) finishShift();
        if (animate) energyShift();
        paint(theme);
      }
      syncControl();
    }

    function refreshStored(animate) {
      const current = readPreference();
      if (current !== undefined && current !== stored) {
        stored = current;
        preference = valid(stored) ? stored : 'dark';
      }
      apply(animate);
    }

    function choose(choice) {
      if (!valid(choice)) return;
      preference = choice;
      try {
        localStorage.setItem(key, choice);
        stored = choice;
      } catch {}
      apply(true);
    }

    apply();
    options.addEventListener('change', event => choose(event.target.value));

    listen(systemLight, () => {
      if (preference === 'auto') apply(true);
    });
    motion.onChange(() => { if (motion.reduced) finishShift(); });
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) refreshStored(true);
    });
    window.addEventListener('pagehide', finishShift);
    window.addEventListener('pageshow', event => {
      if (event.persisted) refreshStored(false);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) finishShift();
    });
  }, { once: true });
})();
