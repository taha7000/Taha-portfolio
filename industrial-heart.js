/* The contact traces overlay the heartbeat and leave its clock untouched. */
(() => {
  const processor = document.querySelector('.industrial-heart');
  const energy = processor?.querySelector('.heart-energy');
  const motion = window.portfolioMotion;
  if (!energy || !motion) return;

  let inView = false;
  let lastContact = -Infinity;
  const clearContact = () => processor.removeAttribute('data-heart-contact');

  processor.addEventListener('portfolio:heart-contact', () => {
    const now = performance.now();
    if (!inView || !motion.decorative || motion.level !== 'cinematic' || startup || now - lastContact < 320) return;
    lastContact = now;
    processor.setAttribute('data-heart-contact', '');
  });
  energy.addEventListener('animationend', event => {
    if (event.animationName === 'heart-contact-envelope') clearContact();
  });
  let startup = document.documentElement.hasAttribute('data-motion-startup');

  function sync() {
    const enabled = motion.decorative && !motion.compact;
    const beating = enabled && inView && !startup;
    energy.toggleAttribute('hidden', !enabled);
    processor.dataset.beating = String(beating);
    if (!beating || motion.level !== 'cinematic') clearContact();
  }

  if (startup) setTimeout(() => {
    startup = false;
    sync();
  }, 150);

  motion.observe(processor, visible => {
    inView = visible;
    sync();
  });
  motion.onChange(sync);
  sync();
})();
