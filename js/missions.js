/* Ten missions with three objectives each. Progress is kept in localStorage. */
const Missions = (() => {
  const saved = store.get('missions', {});
  const done = MISSIONS.map((m, i) => m.steps.map((_, k) => !!(saved && Array.isArray(saved[i]) && saved[i][k])));
  let filter = 'all', armed = 0;

  const count = i => done[i].filter(Boolean).length;
  const complete = i => done[i].every(Boolean);
  function stats() {
    const total = done.flat().length, hit = done.flat().filter(Boolean).length, pct = Math.round(hit / total * 100);
    return { total, hit, pct, missions: done.filter((_, i) => complete(i)).length, rank: RANKS.filter(([min]) => pct >= min).pop()[1] };
  }
  const save = () => store.set('missions', Object.fromEntries(done.map((d, i) => [i, d])));

  const rows = MISSIONS.map((m, i) => {
    const boxes = m.steps.map((s, k) => {
      const box = el('input', { type: 'checkbox', id: `m${i}s${k}`, checked: done[i][k] });
      box.addEventListener('change', () => set(i, k, box.checked));
      return box;
    });
    const num = el('span', { className: 'ms-count' }), bar = el('i'), all = el('button', { type: 'button' });
    all.addEventListener('click', () => setAll(i, !complete(i)));
    const link = el('a', { href: m.link[1], target: '_blank', rel: 'noopener noreferrer', textContent: m.link[0] });
    const li = el('li', {}, el('details', { open: i === 0 },
      el('summary', {}, el('span', { className: 'ms-num', textContent: i + 1 }), el('span', { className: 'ms-name', textContent: m.name }), num, el('span', { className: 'ms-bar' }, bar)),
      el('div', { className: 'ms-body' }, el('p', { textContent: m.brief }),
        ...boxes.map((b, k) => el('label', { htmlFor: b.id }, b, el('span', { textContent: m.steps[k] }))),
        el('div', { className: 'ms-act' }, all, link))));
    return { li, boxes, num, bar, all };
  });
  $('#msList').append(...rows.map(r => r.li));

  function render() {
    rows.forEach((r, i) => {
      const n = count(i);
      r.boxes.forEach((b, k) => { b.checked = done[i][k]; });
      r.num.textContent = complete(i) ? 'Complete' : `${n} of ${done[i].length}`;
      r.bar.style.width = n / done[i].length * 100 + '%';
      r.all.textContent = complete(i) ? 'Reopen mission' : 'Mark mission complete';
      r.li.classList.toggle('ms-done', complete(i));
      r.li.hidden = filter === 'open' ? complete(i) : filter === 'done' ? !complete(i) : false;
    });
    const s = stats(), next = done.findIndex(d => !d.every(Boolean));
    $('#msPct').textContent = s.pct;
    $('#msMeter').setAttribute('aria-valuenow', s.pct);
    $('#msMeter i').style.width = s.pct + '%';
    $('#msSummary').textContent = `${s.missions} of 10 missions complete. Clearance: ${s.rank}.`;
    $('#msNext').textContent = next < 0 ? 'Every mission is complete. Outstanding work.' : 'Up next: ' + MISSIONS[next].name;
    const empty = rows.every(r => r.li.hidden);
    $('#msEmpty').hidden = !empty;
    $('#msEmpty').textContent = filter === 'done' ? 'No missions complete yet. Tick three objectives to finish your first.' : 'Nothing left in progress. You finished them all.';
    bus.emit('missions', s);
  }

  function changed(i, was) {
    save(); render();
    if (complete(i) && !was) {
      sound.beep(990, .2);
      log(`Mission complete: ${MISSIONS[i].name}`, 'g');
      if (stats().pct === 100) bus.emit('allMissions');
      else toast(`Mission complete: ${MISSIONS[i].name}`);
    }
  }
  function set(i, k, on) { const was = complete(i); done[i][k] = on; sound.beep(on ? 720 : 360); changed(i, was); }
  function setAll(i, on) { const was = complete(i); done[i].fill(on); changed(i, was); }

  $('#msFilter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.f;
    $$('#msFilter button').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  });
  $('#msReset').addEventListener('click', e => {
    const label = $('span', e.currentTarget);
    if (!armed) { label.textContent = 'Press again to erase'; armed = setTimeout(() => { armed = 0; label.textContent = 'Reset progress'; }, 3500); return; }
    clearTimeout(armed); armed = 0; label.textContent = 'Reset progress';
    done.forEach(d => d.fill(false)); save(); render();
    toast('Mission progress reset.'); log('Mission progress reset', 'r');
  });

  return { render, stats, setAll, complete, count };
})();
