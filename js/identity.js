/* Hacker identity generator and downloadable ID card. */
const Identity = (() => {
  const canvas = $('#idCard'), ctx = canvas.getContext('2d');
  const DISPLAY = 'Tektur, "Arial Narrow", sans-serif', MONO = '"JetBrains Mono", Consolas, monospace';
  let current = null;

  // String to a repeatable stream of random numbers (FNV-1a feeding mulberry32).
  function stream(text) {
    let h = 2166136261;
    for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return () => {
      h = h + 0x6D2B79F5 | 0;
      let t = Math.imul(h ^ h >>> 15, 1 | h);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function newSalt() {
    try { return [...crypto.getRandomValues(new Uint32Array(2))].map(n => n.toString(36)).join(''); }
    catch { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
  }

  function make(name, salt) {
    const next = stream(name.toLowerCase() + '|' + salt), from = list => list[Math.floor(next() * list.length)];
    const block = () => Array.from({ length: 4 }, () => '0123456789ABCDEF'[Math.floor(next() * 16)]).join('');
    return {
      name, salt,
      alias: from(IDENTITY.first) + from(IDENTITY.second) + '_' + pad(Math.floor(next() * 100)),
      id: `HNY27-${block()}-${block()}-${block()}`,
      rank: from(IDENTITY.ranks), spec: from(IDENTITY.specs), mission: from(IDENTITY.missions)
    };
  }

  function fitText(text, x, y, max, size, weight, family) {
    do ctx.font = `${weight} ${size}px ${family}`; while (ctx.measureText(text).width > max && --size > 14);
    ctx.fillText(text, x, y);
  }

  function draw(d) {
    const W = 1200, H = 750, next = stream(d.id);
    const edge = ctx.createLinearGradient(0, 0, W, H);
    edge.addColorStop(0, '#1aff7a'); edge.addColorStop(.5, '#29a9ff'); edge.addColorStop(1, '#a566ff');
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#020806'; ctx.fillRect(0, 0, W, H);

    // Digital rain texture
    ctx.font = `700 18px ${MONO}`;
    for (let x = 0; x < W; x += 22) {
      const len = 4 + Math.floor(next() * 18), top = Math.floor(next() * 36);
      for (let i = 0; i < len; i++) {
        ctx.fillStyle = `rgba(${x < 500 ? '26,255,122' : '130,110,255'},${.17 * i / len})`;
        ctx.fillText('01<>/#$%=+'[Math.floor(next() * 10)], x, (top + i) * 21);
      }
    }
    // Giant year behind the data
    ctx.save();
    ctx.font = `900 400px ${DISPLAY}`; ctx.textAlign = 'right'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(165,102,255,.3)';
    ctx.strokeText('27', W - 40, 600);
    ctx.restore();

    // Header band
    ctx.fillStyle = edge; ctx.fillRect(0, 0, W, 104);
    ctx.fillStyle = '#000';
    ctx.font = `900 46px ${DISPLAY}`; ctx.fillText('Hack the New Year 2027', 56, 68);
    ctx.font = `700 22px ${MONO}`; ctx.textAlign = 'right'; ctx.fillText('Cyber operative', W - 56, 62); ctx.textAlign = 'left';

    // Portrait: a symmetrical mask generated from the ID
    const px = 56, py = 150, n = 9, s = 30;
    ctx.fillStyle = '#000'; ctx.fillRect(px, py, n * s, n * s);
    for (let y = 0; y < n; y++) for (let x = 0; x < 5; x++) {
      const face = Math.hypot((x - 4) / 4.6, (y - 4) / 5) < 1, eye = y === 3 && (x === 2 || x === 3), v = next();
      if (!face || (!eye && v < .3)) continue;
      ctx.fillStyle = eye ? '#fff' : v > .82 ? '#a566ff' : v > .62 ? '#29a9ff' : '#1aff7a';
      for (const cx of [x, n - 1 - x]) ctx.fillRect(px + cx * s + 1.5, py + y * s + 1.5, s - 3, s - 3);
    }
    ctx.strokeStyle = edge; ctx.lineWidth = 4; ctx.strokeRect(px - 8, py - 8, n * s + 16, n * s + 16);

    // Alias and name
    const lx = 380, max = W - lx - 56;
    ctx.fillStyle = '#fff'; fitText(d.alias, lx, 208, max, 76, 900, DISPLAY);
    ctx.fillStyle = '#1aff7a'; fitText(d.name, lx, 256, max, 32, 700, MONO);
    [['Rank', d.rank], ['Speciality', d.spec]].forEach(([k, v], i) => {
      const y = 316 + i * 82;
      ctx.fillStyle = '#86ab95'; ctx.font = `400 21px ${MONO}`; ctx.fillText(k, lx, y);
      ctx.fillStyle = '#dcf7e6'; fitText(v, lx, y + 36, max, 32, 700, MONO);
    });

    ctx.fillStyle = '#86ab95'; ctx.font = `400 21px ${MONO}`; ctx.fillText('2027 mission', 56, 492);
    ctx.fillStyle = '#fff'; fitText(d.mission, 56, 540, W - 112, 40, 700, DISPLAY);

    // ID and barcode
    ctx.fillStyle = edge; ctx.fillRect(56, 578, W - 112, 3);
    ctx.fillStyle = '#86ab95'; ctx.font = `400 21px ${MONO}`; ctx.fillText('Hacker ID', 56, 622);
    ctx.fillStyle = '#29a9ff'; fitText(d.id, 56, 666, 560, 38, 700, MONO);
    ctx.fillStyle = '#dcf7e6';
    for (let x = W - 420; x < W - 60;) { const w = 2 + Math.floor(next() * 4) * 2; ctx.fillRect(x, 606, Math.min(w, W - 56 - x), 62); x += w + 3 + Math.floor(next() * 3) * 2; }
    ctx.fillStyle = '#86ab95'; ctx.font = `400 18px ${MONO}`;
    ctx.fillText('Think like a hacker. Act like a professional. Stay ethical.', 56, 714);
    ctx.textAlign = 'right'; ctx.fillText('Novelty card', W - 56, 714); ctx.textAlign = 'left';
  }

  function show(d, animate) {
    current = d; draw(d);
    canvas.setAttribute('aria-label', `Hacker ID card for ${d.name}: ${d.alias}, ${d.rank}`);
    $('#idFacts').replaceChildren(...[['Alias', d.alias], ['Hacker ID', d.id], ['Rank', d.rank], ['Speciality', d.spec], ['2027 mission', d.mission]]
      .map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
    if (animate) { canvas.classList.remove('scan'); void canvas.offsetWidth; canvas.classList.add('scan'); }
  }

  function generate(name, salt = newSalt()) {
    const d = make(name, salt);
    show(d, true);
    store.set('identity', { name, salt });
    sound.beep(880, .15);
    log('Identity issued: ' + d.alias, 'p');
    bus.emit('identity', d);
  }

  function readName() {
    const input = $('#idName'), name = input.value.replace(/\s+/g, ' ').trim(), bad = !name;
    $('#idError').textContent = bad ? 'Enter a name first. Any name works.' : '';
    input.setAttribute('aria-invalid', bad);
    if (bad) input.focus();
    return name;
  }

  function download() {
    const file = `hacker-id-${current.alias}.png`;
    const view = url => { $('#cardImg').src = url; if (!$('#cardView').open) $('#cardView').showModal(); };
    try {
      // Embedded previews block downloads, so offer the image to save by hand.
      if (framed) return view(canvas.toDataURL('image/png'));
      canvas.toBlob(blob => {
        if (!blob) return toast('The card could not be exported. Try another browser.', true);
        const url = URL.createObjectURL(blob);
        const a = el('a', { href: url, download: file });
        document.body.append(a); a.click(); a.remove();
        // Instagram and similar in-app browsers ignore downloads.
        if (/Instagram|FBAN|FBAV|LinkedInApp/i.test(navigator.userAgent)) view(canvas.toDataURL('image/png'));
        else toast('ID card downloaded: ' + file);
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      }, 'image/png');
      log('ID card exported', 'b');
    } catch { toast('The card could not be exported. Try another browser.', true); }
  }

  $('#idForm').addEventListener('submit', e => { e.preventDefault(); const n = readName(); if (n) generate(n); });
  $('#idReroll').addEventListener('click', () => { const n = readName(); if (n) generate(n); });
  $('#idName').addEventListener('input', () => { $('#idError').textContent = ''; $('#idName').removeAttribute('aria-invalid'); });
  $('#idDownload').addEventListener('click', download);

  const stage = $('#cardStage');
  stage.addEventListener('pointermove', e => {
    if (!FX.enabled || e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    canvas.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
  stage.addEventListener('pointerleave', () => { canvas.style.transform = ''; });

  // Restore the last card, or show a specimen.
  const saved = store.get('identity', null);
  const known = saved && typeof saved.name === 'string' && typeof saved.salt === 'string' && saved.name.trim();
  if (known) $('#idName').value = saved.name.slice(0, 28);
  show(known ? make(saved.name.slice(0, 28), saved.salt) : make('Guest Operator', 'specimen'));

  return { download, generate, redraw: () => draw(current), get data() { return current; }, get owned() { return !!store.get('identity', null) || current.name !== 'Guest Operator'; } };
})();
