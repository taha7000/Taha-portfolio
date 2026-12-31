/* The native pointer remains in control. The local canvas only paints light. */
(() => {
  const rendering = window.portfolioRendering;
  const motion = window.portfolioMotion;
  const root = document.documentElement;
  const INTERACTIVE = 'a[href], button:enabled, summary, input:enabled, textarea:enabled, select:enabled, [role="button"], .project-card, .industrial-heart, .motion-settings label';
  const COLORS = ['--energy-primary', '--energy-secondary', '--energy-deep', '--energy-highlight'];
  const FADE_LEVELS = [.19, .43, .73];
  const CORE_OFFSET = 4;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const random = (low, high) => low + Math.random() * (high - low);
  function paintDisc(ctx, x, y, radius, color, alpha) {
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  class ElectricSparklerCursor {
    constructor(canvas) {
      this.canvas = canvas;
      this.settings = document.getElementById('motionSettings');
      this.heart = document.querySelector('.industrial-heart');
      this.drawFrame = time => this.draw(time);
      this.batches = COLORS.map(() => FADE_LEVELS.map(() => []));
      this.live = [];
      this.pool = [];
      this.frame = 0;
    }

    mount() {
      if (this.controls) return;
      this.controls = new AbortController();
      const signal = this.controls.signal;
      motion.onChange(() => this.refresh(), { signal });
      document.addEventListener('toggle', event => {
        if (event.target instanceof HTMLDialogElement) this.refresh();
      }, { signal, capture: true });
      window.addEventListener('portfolio:sparkler-start', event => {
        if (!this.activity) return;
        this.move(event.detail);
        if (this.positionKnown && this.cap) {
          this.emit(2, .52, 0, 0);
          this.charge = .22;
        }
      }, { signal });
      this.refresh();
    }

    unmount() {
      this.deactivate();
      this.controls?.abort();
      this.controls = null;
    }

    refresh() {
      const budget = rendering.budget;
      const level = motion.level;
      const supported = rendering.pointer && !motion.reduced && level !== 'off' && budget.particles > 0;
      if (supported && !this.context) {
        try { this.context = this.canvas.getContext('2d', { alpha: true }); } catch {}
      }

      const dialog = document.querySelector('dialog[open]');
      if (!supported || !this.context || document.hidden || (dialog && dialog !== this.settings)) {
        this.deactivate();
        return;
      }
      const parent = dialog || document.body;
      if (this.budget !== budget || this.level !== level) {
        this.deactivate();
        this.budget = budget;
        this.level = level;
        this.cinematic = level === 'cinematic';
        this.cap = level === 'minimal' ? 0 : this.cinematic ? budget.particles : Math.min(budget.particles, 24);
        this.size = level === 'minimal' ? 28 : this.cinematic ? budget.sparkSize : Math.min(budget.sparkSize, 104);
        this.pool = Array.from({ length: this.cap }, () => ({}));
      }
      if (this.canvas.parentElement !== parent) {
        this.reset();
        parent.append(this.canvas);
      }
      this.activate();
    }

    activate() {
      if (this.activity) return;
      this.activity = new AbortController();
      const signal = this.activity.signal;
      const passive = { signal, passive: true };
      this.canvas.hidden = false;
      this.reset();
      this.updatePalette();
      this.resize();
      window.addEventListener('pointermove', event => this.move(event), passive);
      window.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'mouse' || event.sourceCapabilities?.firesTouchEvents) {
          this.waitForMouse = true;
          this.reset();
        } else {
          this.waitForMouse = false;
          this.mouseInput = true;
        }
      }, passive);
      window.addEventListener('click', event => this.click(event), { ...passive, capture: true });
      if (this.cap) {
        const unsubscribe = window.portfolioScroll.subscribe((dx, dy, time) => this.scroll(dx, dy, time));
        signal.addEventListener('abort', unsubscribe, { once: true });
      }
      window.addEventListener('resize', () => {
        this.resizing = true;
        this.queueFrame();
      }, passive);
      document.documentElement.addEventListener('pointerleave', () => this.reset(), passive);
      window.addEventListener('blur', () => this.reset(), { signal });

      this.observer = new MutationObserver(() => {
        this.updatePalette();
        if (this.positionKnown) this.queueFrame();
      });
      this.observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    }

    updatePalette() {
      const tokens = getComputedStyle(root);
      this.palette = COLORS.map(token => tokens.getPropertyValue(token).trim());
      this.core = tokens.getPropertyValue('--energy-core').trim();
      this.glow = Number(tokens.getPropertyValue('--energy-glow'));
      this.contactSeconds = Number.parseFloat(tokens.getPropertyValue('--energy-contact')) / 1000;
    }

    deactivate() {
      if (this.activity) {
        this.activity.abort();
        this.activity = null;
        this.observer.disconnect();
        this.observer = null;
        this.reset();
      }
      this.canvas.hidden = true;
      if (this.canvas.width !== 1) this.canvas.width = 1;
      if (this.canvas.height !== 1) this.canvas.height = 1;
    }

    reset() {
      if (this.frame) cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.clear();
      while (this.live.length) this.pool.push(this.live.pop());
      this.positionKnown = this.mouseInput = this.resizing = false;
      this.target = this.hit = this.contact = null;
      this.contactX = this.contactY = 0;
      this.lastFrame = 0;
      this.lastMove = this.lastScroll = this.lastMoveEmission = this.lastScrollEmission = -Infinity;
      this.speed = this.scrollSpeed = 0;
      this.moveDX = this.moveDY = this.scrollDX = this.scrollDY = 0;
      this.clicks = this.charge = 0;
    }

    resize() {
      const pixels = Math.max(1, Math.floor(this.size * Math.min(window.devicePixelRatio || 1, this.budget.dpr)));
      this.canvas.style.setProperty('--spark-size', `${this.size}px`);
      if (this.canvas.width !== pixels || this.canvas.height !== pixels) {
        this.canvas.width = this.canvas.height = pixels;
        this.context.setTransform(pixels / this.size, 0, 0, pixels / this.size, 0, 0);
        this.context.lineCap = 'round';
        this.painted = false;
      }
      if (this.positionKnown && (this.x >= innerWidth || this.y >= innerHeight)) this.reset();
    }

    move(event) {
      if (event.pointerType !== 'mouse' || event.sourceCapabilities?.firesTouchEvents) {
        this.waitForMouse = true;
        if (this.positionKnown) this.reset();
        return;
      }
      if (event.buttons) {
        if (this.positionKnown) this.reset();
        return;
      }
      // Layout and compatibility events can arrive at stationary mouse coordinates after touch.
      if (this.waitForMouse && !event.movementX && !event.movementY) return;
      this.waitForMouse = false;
      this.mouseInput = true;
      const { clientX: x, clientY: y } = event;
      const known = this.positionKnown;
      const dx = known ? x - this.x : 0;
      const dy = known ? y - this.y : 0;
      if (known && !dx && !dy && this.target === event.target) return;
      if (this.cap && (dx || dy || !known)) {
        const now = performance.now();
        const elapsed = clamp(now - this.lastMove, 5, 90);
        const speed = Math.min(2.6, Math.hypot(dx, dy) / elapsed);
        this.speed = elapsed >= 80 ? speed : this.speed + (speed - this.speed) * (1 - Math.exp(-elapsed / 22));
        this.lastMove = now;
        this.moveDX += dx;
        this.moveDY += dy;
      }
      this.pointTo(x, y, event.target);
    }

    pointTo(x, y, target) {
      this.x = x;
      this.y = y;
      this.target = target;
      this.positionKnown = true;
      this.queueFrame();
    }

    scroll(dx, dy, time) {
      if (!this.positionKnown || !this.mouseInput) return;
      const elapsed = clamp(time - this.lastScroll, 10, 85);
      this.lastScroll = time;
      this.scrollSpeed = Math.min(1, Math.hypot(dx, dy) / (elapsed * 3.4));
      this.scrollDX += dx;
      this.scrollDY += dy;
      this.queueFrame();
    }

    click(event) {
      if (!this.cap || !event.detail || !this.mouseInput || (event.pointerType && event.pointerType !== 'mouse')
        || event.sourceCapabilities?.firesTouchEvents) return;
      this.clicks = Math.min(this.clicks + 1, 2);
      this.pointTo(event.clientX, event.clientY, event.target);
    }

    updateTarget() {
      if (this.hit === this.target) return;
      this.hit = this.target;
      const contact = this.hit?.closest?.(INTERACTIVE);
      if (this.contact === contact) return;
      this.contact = contact;
      this.contactX = this.contactY = 0;
      if (!contact || !this.cap) return;

      if (this.cinematic && contact === this.heart) {
        const area = this.heart.getBoundingClientRect();
        const dx = area.left + area.width / 2 - this.x;
        const dy = area.top + area.height * .42 - this.y;
        const distance = Math.hypot(dx, dy) || 1;
        this.contactX = dx / distance * 25;
        this.contactY = dy / distance * 25;
        this.heart.dispatchEvent(new Event('portfolio:heart-contact'));
      }
      this.emit(2, .54, this.contactX, this.contactY);
      this.charge = Math.max(this.charge, this.contact === this.heart ? .43 : .24);
    }

    emit(count, energy, driftX, driftY, discharge = false) {
      for (let i = 0; i < count && this.pool.length; i++) {
        const p = this.pool.pop();
        const angle = random(0, Math.PI * 2);
        const speed = (discharge ? random(68, 167) : random(29, 122)) * energy;
        p.x = this.x + CORE_OFFSET + random(-1.4, 1.4);
        p.y = this.y + CORE_OFFSET + random(-1.4, 1.4);
        p.vx = Math.cos(angle) * speed + driftX;
        p.vy = Math.sin(angle) * speed + driftY;
        const roll = Math.random();
        p.color = roll < .48 ? 0 : roll < .73 ? 1 : roll < .84 ? 2 : 3;
        p.kind = p.color === 3 && Math.random() < .45 ? 'grain'
          : this.cinematic && energy > .85 && Math.random() < .23 ? 'fork' : 'filament';
        p.duration = p.life = discharge ? random(.15, this.contactSeconds + .025)
          : (this.cinematic ? random(.096, .21) : random(.075, .155)) * (.82 + Math.min(1, energy) * .18);
        p.trail = random(.039, .097) * (this.cinematic ? 1 : .76);
        p.turn = random(-.36, .36);
        this.live.push(p);
      }
    }

    collect(now) {
      const moveInterval = this.cinematic ? 30 : 43;
      if ((this.moveDX || this.moveDY) && now - this.lastMoveEmission >= moveInterval) {
        const speed = this.speed / 2.6;
        const distance = Math.hypot(this.moveDX, this.moveDY) || 1;
        const drift = speed * (this.cinematic ? 63 : 42);
        const hover = this.contact ? 1 : 0;
        this.emit(1 + Math.round(speed * (this.cinematic ? 3 : 2)) + hover, .43 + speed * .57 + hover * .09,
          -this.moveDX / distance * drift + this.contactX, -this.moveDY / distance * drift + this.contactY);
        this.charge = Math.max(this.charge, .10 + speed * .28 + hover * .12);
        this.moveDX = this.moveDY = 0;
        this.lastMoveEmission = now;
      }
      if ((this.scrollDX || this.scrollDY) && now - this.lastScrollEmission >= (this.cinematic ? 70 : 100)) {
        const speed = this.scrollSpeed;
        this.emit(1 + Math.round(speed * (this.cinematic ? 3 : 1)), .49 + speed * .46,
          clamp(-this.scrollDX * 1.5, -32, 32), clamp(-this.scrollDY * 1.5, -52, 52));
        this.charge = Math.max(this.charge, .16 + speed * .20);
        this.scrollDX = this.scrollDY = 0;
        this.lastScrollEmission = now;
      }
      if (this.clicks) {
        this.emit(this.clicks === 2 ? 10 : this.cinematic ? 8 : 6, 1.03, 0, 0, true);
        this.clicks = 0;
        this.charge = .72;
        if (this.cinematic && this.contact === this.heart) this.heart.dispatchEvent(new Event('portfolio:heart-contact'));
      }
    }

    queueFrame() {
      if (!this.frame && this.activity && !document.hidden) this.frame = requestAnimationFrame(this.drawFrame);
    }

    clear() {
      if (!this.painted) return;
      this.context.clearRect(0, 0, this.size, this.size);
      this.painted = false;
    }

    updateParticles(age, dt) {
      const drag = Math.exp(-4.7 * dt);
      const limit = this.size / 2 + 8;
      for (let i = this.live.length - 1; i >= 0; i--) {
        const p = this.live[i];
        p.life -= age;
        p.vx *= drag;
        p.vy = p.vy * drag + 50 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0 || Math.abs(p.x - this.x) > limit || Math.abs(p.y - this.y) > limit) {
          this.pool.push(p);
          const last = this.live.pop();
          if (i < this.live.length) this.live[i] = last;
          continue;
        }
        const fade = p.life / p.duration;
        const level = fade > .63 ? 2 : fade > .31 ? 1 : 0;
        this.batches[p.color][level].push(p);
      }
    }

    drawParticles(left, top) {
      const ctx = this.context;
      for (let color = 0; color < this.batches.length; color++) {
        for (let level = 0; level < FADE_LEVELS.length; level++) {
          const batch = this.batches[color][level];
          if (!batch.length) continue;
          ctx.strokeStyle = this.palette[color];
          ctx.globalAlpha = FADE_LEVELS[level] * this.glow;
          ctx.lineWidth = .52 + level * .23;
          ctx.beginPath();
          for (const p of batch) {
            const x = p.x - left;
            const y = p.y - top;
            const length = p.kind === 'grain' ? .012 : Math.min(p.trail, p.duration - p.life + .01);
            const dx = clamp(p.vx * length, -19, 19);
            const dy = clamp(p.vy * length, -19, 19);
            ctx.moveTo(x - dx, y - dy);
            if (p.kind === 'fork') {
              const splitX = x - dx * .47 - dy * p.turn * .36;
              const splitY = y - dy * .47 + dx * p.turn * .36;
              ctx.lineTo(splitX, splitY);
              ctx.lineTo(x, y);
              ctx.moveTo(splitX, splitY);
              ctx.lineTo(x - dx * .12 - dy * p.turn, y - dy * .12 + dx * p.turn);
            } else ctx.lineTo(x + .18, y);
          }
          ctx.stroke();
          batch.length = 0;
        }
      }
    }

    drawCore(x, y) {
      const ctx = this.context;
      const charge = this.charge;
      const active = this.cap > 0;
      const rim = (active && this.contact ? 2.9 : 2.45) + charge * 1.35;
      const halo = rim + 2.65 + charge;
      if (active) paintDisc(ctx, x, y, halo, this.palette[0], this.glow * (.07 + charge * .13));
      paintDisc(ctx, x, y, active ? rim : 2.1, this.palette[0], this.glow * (.48 + charge * .31));
      paintDisc(ctx, x, y, 1.12 + charge * .65, this.core, .88 + charge * .12);
      ctx.globalAlpha = 1;
    }

    draw(time) {
      this.frame = 0;
      if (!this.activity || document.hidden) return;
      if (this.resizing) {
        this.resizing = false;
        this.resize();
      }
      if (!this.positionKnown) return;

      const age = this.lastFrame ? Math.max(0, (time - this.lastFrame) / 1000) : 1 / 60;
      const dt = Math.min(age, .046);
      this.lastFrame = time;
      this.charge *= Math.exp(-15 * dt);
      if (this.charge < .022) this.charge = 0;
      this.updateTarget();
      if (this.cap) this.collect(time);
      if (this.live.length) this.updateParticles(age, dt);

      this.clear();
      const left = Math.round(this.x + CORE_OFFSET - this.size / 2);
      const top = Math.round(this.y + CORE_OFFSET - this.size / 2);
      if (left !== this.left || top !== this.top) {
        this.canvas.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        this.left = left;
        this.top = top;
      }
      if (this.live.length) this.drawParticles(left, top);
      this.drawCore(this.x + CORE_OFFSET - left, this.y + CORE_OFFSET - top);
      this.painted = true;

      if (this.cap && (this.live.length || this.charge || this.moveDX || this.moveDY || this.scrollDX || this.scrollDY)) {
        rendering.sample();
        this.queueFrame();
      } else this.lastFrame = 0;
    }
  }

  const canvas = document.getElementById('sparklerCanvas');
  if (!canvas) return;
  const sparkler = new ElectricSparklerCursor(canvas);
  sparkler.mount();
  window.addEventListener('pagehide', () => sparkler.unmount());
  window.addEventListener('pageshow', event => {
    if (event.persisted) sparkler.mount();
  });
})();
