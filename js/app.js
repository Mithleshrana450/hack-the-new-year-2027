/* Page wiring: intro, clocks, logs, celebration, sharing, shortcuts. */
const App = (() => {
  // ?countdown=10 rehearses midnight ten seconds after the page opens.
  const rehearse = Number(new URLSearchParams(location.search).get('countdown'));
  const target = rehearse > 0 ? new Date(Date.now() + rehearse * 1000) : CONFIG.target;
  const started = Date.now();
  const root = document.documentElement, body = document.body;

  /* Scenes */
  new FX.Rain($('#bgRain'), { fixed: true, fps: 16 });
  new FX.Rain($('#heroRain'), { word: '2027', cell: w => Math.max(6.5, Math.min(12, w / 118)), fps: 22,
    box: w => w <= 820 ? { w: .9, y: .05, h: .36 } : { w: .86, y: .06, h: .54 } });
  new FX.Rain($('#celRain'), { word: '2027', cell: w => Math.max(8, Math.min(16, w / 90)), fps: 16, box: { w: .96, y: .08, h: .84 } });
  new FX.Rain($('#showRain'), { fps: 20 });
  const cel = new FX.Fireworks($('#celFx')), finale = new FX.Fireworks($('#showFx'));
  cel.auto = 1100; finale.auto = 520;

  /* Intro */
  let entered = false, bootTimer = 0;
  const intro = $('#intro'), site = $('#site');
  function boot() {
    body.classList.add('locked'); site.inert = true;
    const box = $('#bootLines');
    let line = 0, ch = 0, p = null;
    const finish = () => {
      clearTimeout(bootTimer);
      box.replaceChildren(...BOOT.map(([t, c]) => el('p', { textContent: t, className: c })));
      if (intro.classList.contains('ready')) return;
      intro.classList.add('ready'); $('#enterBtn').focus({ preventScroll: true });
    };
    const type = () => {
      if (line >= BOOT.length) return finish();
      const [text, cls] = BOOT[line];
      if (!p) { $$('p', box).forEach(x => x.classList.remove('typing')); p = el('p', { className: cls + ' typing' }); box.append(p); }
      p.textContent = text.slice(0, ++ch);
      if (ch < text.length) bootTimer = setTimeout(type, 17);
      else { line++; ch = 0; p = null; bootTimer = setTimeout(type, 260); }
    };
    FX.enabled ? type() : finish();
    intro.addEventListener('click', () => { if (!intro.classList.contains('ready')) finish(); });
    $('#enterBtn').addEventListener('click', e => { e.stopPropagation(); enter(); });
    addEventListener('keydown', e => {
      if (entered || (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Escape')) return;
      e.preventDefault();
      intro.classList.contains('ready') ? enter() : finish();
    });
  }
  function enter() {
    if (entered) return;
    entered = true; sound.beep(440, .2);
    body.classList.remove('locked'); site.inert = false;
    intro.classList.add('leaving');
    setTimeout(() => intro.remove(), FX.enabled ? 760 : 0);
    log('Cyber warrior authenticated', 'g');
    const there = /^#[a-z]+$/.test(location.hash) && $(location.hash);
    if (there) there.scrollIntoView();
  }
  boot();

  /* Countdown and clocks */
  const split = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; };
  const span = ms => { const [d, h, m, s] = split(ms); return `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`; };
  function digits(node, text) {
    while (node.children.length !== text.length || node.firstChild.nodeType === 3) node.replaceChildren(...[...text].map(() => el('b')));
    [...text].forEach((c, i) => {
      const b = node.children[i];
      if (b.textContent === c) return;
      b.textContent = c; b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick');
    });
  }
  let live = Date.now() >= target, zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* label stays empty */ }
  $('#clockZone').textContent = zone.replace(/_/g, ' ');

  function second() {
    const now = new Date(), left = target - now, parts = split(Math.abs(left) + (left > 0 ? 999 : 0));
    ['#cdD', '#cdH', '#cdM', '#cdS'].forEach((id, i) => digits($(id), pad(parts[i])));
    $('#countLabel').textContent = left > 0 ? 'Time until 2027 breaches your timezone' : '2027 is live. Time since the breach';
    const from = new Date(2026, 0, 1), part = Math.min(1, Math.max(0, (now - from) / (CONFIG.target - from)));
    $('#yearFill').style.width = part * 100 + '%';
    $('#yearText').textContent = part < 1 ? `2026 is ${(Math.floor(part * 10000) / 100).toFixed(2)}% overwritten` : '2026 fully overwritten';
    $('#clockTime').textContent = [now.getHours(), now.getMinutes(), now.getSeconds()].map(pad).join(':');
    $('#clockDate').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('#clockUtc').textContent = `UTC ${[now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()].map(pad).join(':')}`;
    const up = split(now - started); $('#stUptime').textContent = [up[0] * 24 + up[1], up[2], up[3]].map(pad).join(':');
    if (!live && left <= 0) { live = true; midnight(); }
    setTimeout(second, 1000 - Date.now() % 1000 + 5);
  }
  function midnight() {
    log('2027 has breached the timezone', 'p');
    if (!entered) enter();
    secret('Midnight confirmed. 2026 is offline. May your shells be stable, your scope be in writing and every flag be yours.');
  }

  /* Status */
  function link() {
    const on = navigator.onLine !== false, s = $('#linkState');
    s.textContent = on ? 'online' : 'offline'; s.classList.toggle('off', !on);
  }
  addEventListener('online', () => { link(); log('Uplink restored', 'g'); });
  addEventListener('offline', () => { link(); log('Uplink lost', 'r'); });
  link();
  bus.on('identity', d => { $('#stAlias').textContent = d.alias; $('#termUser').textContent = d.alias + '@hny2027'; $('#showName').textContent = d.alias; });
  if (Identity.owned) bus.emit('identity', Identity.data);
  bus.on('missions', s => { $('#stRank').textContent = s.rank; $('#stMissions').textContent = `${s.missions} of 10`; });
  bus.on('allMissions', () => secret('All ten missions complete. You are no longer the apprentice. Go and teach someone.'));
  Missions.render();

  // Activity trace: spikes whenever something is logged.
  const pulse = $('#pulse'), pc = pulse.getContext('2d'), trace = Array(80).fill(.1);
  let spike = 0;
  function drawPulse() {
    const w = pulse.clientWidth, h = 56;
    if (pulse.width !== w) pulse.width = w;
    trace.push(spike || .08 + Math.random() * .16); trace.shift(); spike = 0;
    pc.clearRect(0, 0, w, h); pc.beginPath();
    trace.forEach((v, i) => pc.lineTo(i / (trace.length - 1) * w, h - 4 - v * (h - 8)));
    pc.strokeStyle = '#1aff7a'; pc.lineWidth = 2; pc.stroke();
    pc.lineTo(w, h); pc.lineTo(0, h); pc.fillStyle = 'rgba(26,255,122,.12)'; pc.fill();
  }

  /* System log */
  let paused = false, lastLog = '';
  bus.on('log', ({ text, tone }) => {
    spike = .65 + Math.random() * .35;
    const list = $('#logList'), n = new Date();
    list.append(el('li', {}, el('time', { textContent: [n.getHours(), n.getMinutes(), n.getSeconds()].map(pad).join(':') }), el('span', { className: tone, textContent: text })));
    while (list.children.length > 12) list.firstChild.remove();
  });
  function chatter() {
    if (paused || document.hidden) return;
    let l; do l = pick(LOGS); while (l[1] === lastLog);
    lastLog = l[1]; log(l[1], l[0]);
  }
  for (let i = 0; i < 8; i++) chatter();
  drawPulse();
  setInterval(() => { if (FX.enabled && !document.hidden) drawPulse(); }, 160);
  setInterval(() => { if (FX.enabled) chatter(); }, 2100);
  $('#logPause').addEventListener('click', e => {
    paused = !paused; e.target.textContent = paused ? 'Resume' : 'Pause'; e.target.setAttribute('aria-pressed', paused);
  });

  /* Quotes */
  let q = -1;
  function nextQuote() {
    let n; do n = Math.floor(Math.random() * QUOTES.length); while (n === q);
    q = n; $('#quoteText').textContent = QUOTES[q][0]; $('#quoteBy').textContent = QUOTES[q][1];
    return QUOTES[q];
  }
  nextQuote();
  $('#quoteBtn').addEventListener('click', nextQuote);

  /* Celebration */
  const go = id => $(id).scrollIntoView({ behavior: FX.enabled ? 'smooth' : 'auto' });
  function fire() {
    if (!FX.enabled) return toast('Effects are off. Turn them on in the top bar to see fireworks.');
    cel.salvo(10); log('Fireworks deployed', 'p');
  }
  function celebrate() { go('#celebration'); if (FX.enabled) setTimeout(fire, 600); }
  $('#celBtn').addEventListener('click', e => { e.stopPropagation(); fire(); });
  $('#celebration').addEventListener('click', e => { const r = $('#celFx').getBoundingClientRect(); cel.launch(e.clientX - r.left, e.clientY - r.top); });

  const show = $('#show'), greeting = $('#showMsg').textContent;
  function secret(message) {
    $$('dialog[open]').forEach(d => d !== show && d.close());
    unplug();
    $('#showMsg').textContent = typeof message === 'string' ? message : greeting;
    if (!show.open) show.showModal();
    finale.fit(); finale.clear(); finale.assemble('2027'); finale.salvo(8);
    log('Secret payload executed', 'p');
  }
  $('#showAgain').addEventListener('click', e => { e.stopPropagation(); if (FX.enabled) { finale.shock(); finale.salvo(10); } else toast('Effects are off. Turn them on in the top bar.'); });
  $('#showClose').addEventListener('click', e => { e.stopPropagation(); show.close(); });
  show.addEventListener('click', e => finale.launch(e.clientX, e.clientY));
  show.addEventListener('close', () => { finale.clear(); body.append($('#toasts')); });

  let plug = 0;
  function unplug() { clearTimeout(plug); root.classList.remove('matrix'); }
  function matrix() {
    clearTimeout(plug);
    const on = root.classList.toggle('matrix');
    if (on) plug = setTimeout(unplug, 12000);
    return on;
  }

  /* Sharing */
  const url = siteUrl(), linked = $('#shLinked');
  if (isPublic()) linked.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url);
  const hint = () => { if (!isPublic()) toast('This is a preview copy. Deploy the site to get a link others can open.'); };
  async function copyLink() {
    const ok = await copyText(url);
    toast(ok ? 'Link copied.' : `Copy was blocked. The link is ${url}`, !ok); if (ok) hint();
  }
  $('#shCopy').addEventListener('click', copyLink);
  $('#shShare').addEventListener('click', async () => {
    if (!navigator.share || framed) return copyLink();
    try { await navigator.share({ title: document.title, text: CONFIG.shareText, url }); }
    catch (err) { if (err.name !== 'AbortError') copyLink(); }
  });
  $('#shCard').addEventListener('click', () => { if (!Identity.owned) toast('This is the guest card. Enter your name in Identity to make it yours.'); Identity.download(); });
  $('#shInsta').addEventListener('click', async () => {
    const ok = await copyText(`${CONFIG.shareText} ${url}`);
    toast(ok ? 'Caption and link copied. Paste them into your post or story.' : 'Copy was blocked. Paste the site link into your post by hand.', !ok);
  });
  linked.addEventListener('click', hint);

  /* Header */
  const nav = $('#nav'), menu = $('#menuBtn');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  const paintFx = () => { $('#fxBtn').setAttribute('aria-pressed', FX.enabled); $('#fxBtn span').textContent = FX.enabled ? 'on' : 'off'; };
  function toggleFx() { FX.set(!FX.enabled); if (!FX.enabled) unplug(); paintFx(); }
  function toggleSound() { const on = sound.toggle(); $('#soundBtn').setAttribute('aria-pressed', on); $('#soundBtn span').textContent = on ? 'on' : 'off'; }
  paintFx();
  $('#fxBtn').addEventListener('click', toggleFx);
  $('#soundBtn').addEventListener('click', toggleSound);

  const seen = new IntersectionObserver(es => es.forEach(e => {
    const a = $(`#nav a[href="#${e.target.id}"]`);
    if (e.isIntersecting) { $$('#nav a').forEach(x => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach(s => seen.observe(s));

  /* Keyboard */
  const keys = [
    ['1 to 5', 'Jump to a section'], ['/', 'Focus the terminal'], ['F', 'Launch fireworks'], ['N', 'Next quote'],
    ['E', 'Effects on or off'], ['S', 'Sound on or off'], ['?', 'Show this list'], ['Esc', 'Close a window or leave the terminal']
  ];
  $('#keysList').append(...keys.map(([k, t]) => el('div', {}, el('dt', {}, el('kbd', { textContent: k })), el('dd', { textContent: t }))));
  const showKeys = () => $('#keys').showModal();
  $('#keysBtn').addEventListener('click', showKeys);
  const sections = ['#dashboard', '#identity', '#missions', '#celebration', '#share'];
  addEventListener('keydown', e => {
    if (!entered || $('dialog[open]')) return;
    if (e.key === 'Escape') { document.activeElement.blur(); setMenu(false); return unplug(); }
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.matches?.('input:not([type=checkbox]), textarea')) return;
    const act = { '/': () => { go('.term'); $('#termIn').focus({ preventScroll: true }); }, f: celebrate, n: nextQuote, e: toggleFx, s: toggleSound, '?': showKeys }[e.key.toLowerCase()]
      || (sections[e.key - 1] && (() => go(sections[e.key - 1])));
    if (act) { e.preventDefault(); act(); }
  });

  // Canvas text needs the web fonts; redraw once they arrive.
  if (document.fonts) Promise.all([document.fonts.load('900 40px Tektur', '2027'), document.fonts.load('700 20px "JetBrains Mono"')])
    .then(() => { Identity.redraw(); FX.refit(); }).catch(() => { /* fallback fonts are fine */ });

  const api = { target, span, nextQuote, matrix, celebrate, secret };
  setTimeout(second, 0);
  return api;
})();
