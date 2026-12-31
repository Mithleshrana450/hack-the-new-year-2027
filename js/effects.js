/* Canvas effects. One animation loop drives every scene, and scenes that are off screen do no work. */
const FX = (() => {
  const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモ0123456789<>/{}[]#$%&*+='.split('');
  const STOPS = [[26, 255, 122], [31, 217, 192], [41, 169, 255], [165, 102, 255]];
  const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const saved = store.get('effects', null);
  let enabled = saved === null ? !calmQuery.matches : saved;
  const scenes = [];

  // Green to blue to purple, t from 0 to 1.
  function hue(t) {
    const x = Math.min(.9999, Math.max(0, t)) * (STOPS.length - 1), i = Math.floor(x), f = x - i;
    return STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * f));
  }

  // Samples a word into a list of [column, row] cells.
  function wordCells(word, cols, rows, box) {
    const q = 4, c = document.createElement('canvas');
    c.width = cols * q; c.height = rows * q;
    const g = c.getContext('2d', { willReadFrequently: true });
    let size = 200;
    const font = s => `900 ${s}px Tektur, Impact, sans-serif`;
    g.font = font(size);
    const m = g.measureText(word), h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    size *= Math.min(box.w * c.width / m.width, box.h * c.height / h);
    g.font = font(size);
    const n = g.measureText(word), nh = n.actualBoundingBoxAscent + n.actualBoundingBoxDescent;
    g.fillText(word, (c.width - n.width) / 2, box.y * c.height + (box.h * c.height - nh) / 2 + n.actualBoundingBoxAscent);
    const d = g.getImageData(0, 0, c.width, c.height).data, out = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (d[((y * q + 2) * c.width + x * q + 2) * 4 + 3] > 110) out.push([x, y]);
    }
    return out;
  }

  class Scene {
    constructor(canvas) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.visible = false; this.w = 0; this.h = 0;
      new IntersectionObserver(e => { this.visible = e[e.length - 1].isIntersecting; }).observe(canvas);
      new ResizeObserver(() => this.fit()).observe(canvas);
      scenes.push(this);
    }
    fit() {
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
      if (!w || !h || (w === this.w && h === this.h)) return;
      // Mobile address bars change the height slightly; do not restart for that.
      if (w === this.w && Math.abs(h - this.h) < 90 && this.fixed) return;
      const r = Math.min(window.devicePixelRatio || 1, 1.5);
      this.w = w; this.h = h;
      this.canvas.width = w * r; this.canvas.height = h * r;
      this.ctx.setTransform(r, 0, 0, r, 0, 0);
      this.setup();
    }
    setup() {}
    tick() {}
  }

  class Rain extends Scene {
    constructor(canvas, { cell = w => Math.max(12, Math.min(18, w / 70)), word = '', box = null, fps = 20, fixed = false } = {}) {
      super(canvas);
      Object.assign(this, { cellFor: cell, word, box, gap: 1000 / fps, last: 0, fixed, mouse: null });
      if (word) canvas.parentElement.addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect(); this.mouse = [e.clientX - r.left, e.clientY - r.top];
      });
    }
    setup() {
      const s = this.cell = this.cellFor(this.w);
      this.cols = Math.ceil(this.w / s); this.rows = Math.ceil(this.h / s);
      this.drops = Array.from({ length: this.cols }, () => ({ y: Math.random() * this.rows * 1.6 - this.rows * .6, v: .35 + Math.random() * .75 }));
      this.colors = Array.from({ length: this.cols }, (_, x) => `rgb(${hue(x / this.cols)})`);
      this.mask = this.word ? wordCells(this.word, this.cols, this.rows, typeof this.box === 'function' ? this.box(this.w, this.h) : this.box) : [];
      this.ctx.fillStyle = '#000'; this.ctx.fillRect(0, 0, this.w, this.h);
      for (let i = 0; i < 36; i++) this.step();
      if (!enabled) this.mask.forEach(c => this.lit(c, true));
    }
    lit([x, y], still) {
      const { ctx, cell: s } = this, near = this.mouse && Math.hypot(x * s - this.mouse[0], y * s - this.mouse[1]) < 90;
      ctx.fillStyle = '#000'; ctx.fillRect(x * s, y * s, s, s);
      ctx.fillStyle = near || (!still && Math.random() < .05) ? '#fff' : this.colors[x];
      ctx.fillText(pick(GLYPHS), x * s, y * s + s * .86);
    }
    step() {
      const { ctx, cell: s, mask } = this;
      ctx.fillStyle = 'rgba(0,0,0,.085)'; ctx.fillRect(0, 0, this.w, this.h);
      ctx.font = `700 ${s}px 'JetBrains Mono', monospace`;
      this.drops.forEach((d, x) => {
        const y = Math.floor(d.y);
        d.y += d.v;
        if (Math.floor(d.y) !== y && y >= 0) {
          ctx.fillStyle = Math.random() < .12 ? '#eafff2' : this.colors[x];
          ctx.fillText(pick(GLYPHS), x * s, y * s + s * .86);
        }
        if (d.y > this.rows) { d.y = -Math.random() * this.rows * .5; d.v = .35 + Math.random() * .75; }
      });
      for (let i = mask.length * .32; i > 0; i--) this.lit(mask[Math.floor(Math.random() * mask.length)]);
    }
    tick(now) {
      if (now - this.last < this.gap) return;
      this.last = now; this.step();
    }
  }

  // Pre-rendered glows are far cheaper than shadowBlur on every particle.
  const TINTS = [[26, 255, 122], [41, 169, 255], [165, 102, 255], [240, 255, 246], [64, 240, 230]];
  const glows = TINTS.map(c => {
    const g = document.createElement('canvas'); g.width = g.height = 32;
    const x = g.getContext('2d'), r = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, '#fff'); r.addColorStop(.2, `rgba(${c},.95)`); r.addColorStop(.5, `rgba(${c},.25)`); r.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = r; x.fillRect(0, 0, 32, 32);
    return g;
  });

  class Fireworks extends Scene {
    constructor(canvas) { super(canvas); this.sparks = []; this.rockets = []; this.points = []; this.auto = 0; this.next = 0; this.then = 0; }
    setup() { if (this.word) this.assemble(this.word); }
    clear() { this.sparks = []; this.rockets = []; this.points = []; this.word = ''; this.ctx.clearRect(0, 0, this.w, this.h); }
    launch(x = this.w * (.1 + Math.random() * .8), y = this.h * (.1 + Math.random() * .4)) {
      if (!enabled || !this.w || this.rockets.length > 12) return;
      this.rockets.push({ x: x + (Math.random() - .5) * 90, y: this.h, tx: x, ty: y, t: 0, tint: Math.floor(Math.random() * TINTS.length) });
    }
    salvo(n = 7) { for (let i = 0; i < n; i++) setTimeout(() => this.launch(), i * 170); }
    burst(x, y, tint) {
      const count = this.w < 700 ? 60 : 105, power = 2.6 + Math.random() * 3.2, ring = Math.random() < .3, digital = Math.random() < .45;
      for (let i = 0; i < count && this.sparks.length < 1100; i++) {
        const a = Math.PI * 2 * i / count, v = ring ? power : power * Math.sqrt(Math.random()) * 1.25;
        this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: .009 + Math.random() * .012,
          size: 5 + Math.random() * 8, tint: Math.random() < .2 ? 3 : tint, bit: digital && i % 2 ? pick(['0', '1']) : '' });
      }
      sound.boom();
    }
    // Pulls particles together until they spell a word.
    assemble(word) {
      this.word = word;
      if (!this.w) return;
      const s = Math.max(5, this.w / 118);
      let cells = wordCells(word, Math.ceil(this.w / s), Math.ceil(this.h / s), { w: .88, y: .08, h: .46 });
      const cap = this.w < 700 ? 1200 : 2600;
      if (cells.length > cap) cells = cells.filter(() => Math.random() < cap / cells.length);
      this.points = cells.map(([x, y]) => {
        const a = Math.random() * 6.28, r = Math.max(this.w, this.h) * (.5 + Math.random() * .5);
        return { x: enabled ? this.w / 2 + Math.cos(a) * r : x * s, y: enabled ? this.h / 2 + Math.sin(a) * r : y * s, tx: x * s, ty: y * s,
          vx: 0, vy: 0, pull: .008 + Math.random() * .012, color: `rgb(${hue(x * s / this.w)})`, size: s * .8, phase: Math.random() * 6.28 };
      });
      if (!enabled) this.drawPoints(0);
    }
    drawPoints(now) {
      const { ctx } = this;
      for (const p of this.points) {
        const lit = Math.sin(now / 260 + p.phase) > .93;
        ctx.fillStyle = lit ? '#fff' : p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    }
    tick(now) {
      const { ctx } = this, dt = Math.min(2.5, (now - this.then) / 16.7 || 1);
      this.then = now;
      if (this.auto && now > this.next) { this.next = now + this.auto * (.5 + Math.random()); this.launch(); }
      if (!this.sparks.length && !this.rockets.length && !this.points.length) {
        if (this.dirty) { ctx.clearRect(0, 0, this.w, this.h); this.dirty = false; }
        return;
      }
      this.dirty = true;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, 0, this.w, this.h);
      ctx.globalCompositeOperation = 'lighter';

      this.rockets = this.rockets.filter(r => {
        r.t += .017 * dt;
        const e = 1 - (1 - Math.min(1, r.t)) ** 2.4;
        const x = r.x + (r.tx - r.x) * e, y = this.h + (r.ty - this.h) * e;
        ctx.drawImage(glows[r.tint], x - 7, y - 7, 14, 14);
        if (r.t < 1) return true;
        this.burst(r.tx, r.ty, r.tint);
        return false;
      });

      ctx.font = "700 14px 'JetBrains Mono', monospace";
      const drag = .975 ** dt;
      this.sparks = this.sparks.filter(p => {
        p.vx *= drag; p.vy = p.vy * drag + .035 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.fade * dt;
        if (p.life <= 0) return false;
        ctx.globalAlpha = p.life;
        if (p.bit) { ctx.fillStyle = `rgb(${TINTS[p.tint]})`; ctx.fillText(p.bit, p.x, p.y); }
        else ctx.drawImage(glows[p.tint], p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
        return true;
      });
      ctx.globalAlpha = 1;

      if (this.points.length) {
        ctx.globalCompositeOperation = 'source-over';
        for (const p of this.points) {
          p.vx = (p.vx + (p.tx - p.x) * p.pull * dt) * .87 ** dt; p.vy = (p.vy + (p.ty - p.y) * p.pull * dt) * .87 ** dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        this.drawPoints(now);
      }
    }
    // Knocks the assembled word apart; it pulls itself back together.
    shock() {
      for (const p of this.points) {
        const a = Math.atan2(p.y - this.h * .3, p.x - this.w / 2) + (Math.random() - .5), f = 14 + Math.random() * 34;
        p.vx += Math.cos(a) * f; p.vy += Math.sin(a) * f;
      }
    }
  }

  function loop(now) {
    if (enabled) for (const s of scenes) if (s.visible && s.w) s.tick(now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  function apply() {
    document.documentElement.classList.toggle('calm', !enabled);
    if (!enabled) for (const s of scenes) if (s.w) { if (s instanceof Fireworks) { const w = s.word; s.clear(); if (w) s.assemble(w); } else s.setup(); }
  }
  apply();
  const set = on => { enabled = on; store.set('effects', on); apply(); };

  return { Rain, Fireworks, set, get enabled() { return enabled; }, refit() { scenes.forEach(s => s.w && s.setup()); } };
})();
