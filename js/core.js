/* Shared helpers: DOM, storage, events, toasts, sound. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Builds an element. Text always goes in as text, never as markup.
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in n ? (n[k] = v) : n.setAttribute(k, v);
  n.append(...kids);
  return n;
}

const pick = list => list[Math.floor(Math.random() * list.length)];
const pad = n => String(n).padStart(2, '0');

const store = {
  warned: false,
  get(key, fallback) {
    try { const v = localStorage.getItem('hny27.' + key); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('hny27.' + key, JSON.stringify(value)); return true; }
    catch {
      if (!this.warned) { this.warned = true; toast('Your browser is blocking storage, so progress will not be saved.', true); }
      return false;
    }
  }
};

// Small event bus so modules stay independent.
const bus = {
  map: {},
  on(name, fn) { (this.map[name] ||= []).push(fn); },
  emit(name, data) { (this.map[name] || []).forEach(fn => fn(data)); }
};
const log = (text, tone = 'g') => bus.emit('log', { text, tone });

function toast(text, bad = false) {
  const t = el('p', { textContent: text, className: bad ? 'bad' : '' });
  // A modal dialog covers the page, so show the message inside it.
  const open = $$('dialog[open]').pop();
  (open || document.body).append($('#toasts'));
  $('#toasts').append(t);
  while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove();
  setTimeout(() => t.remove(), 4200);
}

// Tiny synth. Off until the visitor turns it on.
const sound = {
  on: false, ctx: null,
  toggle() {
    this.on = !this.on;
    if (this.on) {
      try { this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); this.beep(660); }
      catch { this.on = false; toast('Sound is not available in this browser.', true); }
    }
    return this.on;
  },
  beep(freq = 520, len = .06) {
    if (!this.on) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(.035, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + len);
  },
  boom() {
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime, len = .9;
    if (!this.noise) {
      this.noise = c.createBuffer(1, c.sampleRate * len, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'lowpass'; f.frequency.value = 300 + Math.random() * 700; g.gain.value = .3;
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
};

const framed = window.self !== window.top;
const isPublic = () => !!CONFIG.siteUrl || (!framed && location.protocol === 'https:');
const siteUrl = () => CONFIG.siteUrl || location.href.split(/[?#]/)[0];

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const t = el('textarea', { value: text });
    t.style.cssText = 'position:fixed;opacity:0';
    document.body.append(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* reported by the caller */ }
    t.remove();
    return ok;
  }
}
