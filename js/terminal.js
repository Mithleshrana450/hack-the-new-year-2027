/* Interactive terminal. A line is a string, or [text, colour class]. */
const Terminal = (() => {
  const out = $('#termOut'), input = $('#termIn'), history = [];
  let at = 0, draft = '';

  function print(...lines) {
    lines.forEach((l, i) => {
      const [text, cls] = Array.isArray(l) ? l : [l, ''];
      const p = el('p', { textContent: text, className: cls || '' });
      p.style.animationDelay = Math.min(i * 28, 500) + 'ms';
      out.append(p);
    });
    while (out.children.length > 300) out.firstChild.remove();
    out.scrollTop = out.scrollHeight;
  }
  const bar = (n, of, w = 12) => '█'.repeat(Math.round(n / of * w)).padEnd(w, '░');

  const commands = {
    help: ['List commands', () => {
      print(['Available commands', 'g'], ...Object.entries(commands).filter(([, c]) => c[0]).map(([n, c]) => `  ${n.padEnd(11)} ${c[0]}`),
        ['Tab completes, up and down recall history, Ctrl+L clears.', 'm'], ['Some commands are not on this list. Real hackers enumerate.', 'p']);
    }],
    whoami: ['Reveal your identity', () => {
      const d = Identity.data;
      if (!Identity.owned) return print(['guest', 'w'], 'uid=2027(guest) gid=2027(cyber-warriors)', ['No identity on file. Forge one in the Identity section.', 'm']);
      print([d.alias, 'g'], `Name        ${d.name}`, `Hacker ID   ${d.id}`, `Rank        ${d.rank}`, `Speciality  ${d.spec}`, `Mission     ${d.mission}`);
    }],
    date: ['Current time and time to 2027', () => {
      const now = new Date(), left = App.target - now;
      print([now.toString(), 'w'], left > 0 ? `2027 lands in ${App.span(left)}` : ['2027 is live. Happy New Year.', 'g']);
    }],
    about: ['About this system', () => print(['HACK THE NEW YEAR 2027', 'g'], 'The future is yours to exploit. Ethically.',
      'A command center for people who plan to spend 2027 learning security the right way.', ['Created by Mithlesh Rana', 'b'], 'Cybersecurity Enthusiast | Linux Lover | Future Security Researcher')],
    missions: ['Your 2027 mission progress', args => {
      const n = +args[1];
      if (args[0] === 'done' && MISSIONS[n - 1]) { Missions.setAll(n - 1, true); return print([`Mission ${n} complete: ${MISSIONS[n - 1].name}`, 'g']); }
      const s = Missions.stats();
      print(...MISSIONS.map((m, i) => [`${String(i + 1).padStart(2)}  ${bar(Missions.count(i), 3, 6)}  ${m.name}`, Missions.complete(i) ? 'g' : '']),
        [`${s.pct}% overall. Clearance: ${s.rank}.`, 'b'], ['Finish one from here with: missions done 1', 'm']);
    }],
    skills: ['Skill tree to level up in 2027', () => {
      const tree = [['Linux', 0], ['Python', 1], ['Networking', 2], ['Labs', 3], ['Ethical hacking', 4], ['Web security', 5], ['Portfolio', 6], ['Bug bounty', 7], ['Forensics', 8], ['Career', 9]];
      print(['Skill levels, unlocked by missions', 'g'], ...tree.map(([n, i]) => `${n.padEnd(16)} ${bar(Missions.count(i), 3)}  Lv ${Missions.count(i)}`));
    }],
    quote: ['Random cybersecurity quote', () => { const [q, by] = App.nextQuote(); print([`"${q}"`, 'w'], ['  ' + by, 'p']); }],
    matrix: ['Flood the screen with digital rain', () => {
      if (!FX.enabled) return print(['Effects are off. Turn them on in the top bar, then try again.', 'r']);
      const on = App.matrix();
      print([on ? 'Wake up, Neo... run matrix again to unplug.' : 'Unplugged. Welcome back to the real world.', 'g']);
    }],
    clear: ['Clear the terminal', () => out.replaceChildren()],
    celebrate: ['Launch the New Year celebration', () => {
      print(['Launching celebration sequence. Look up.', 'g'], ['Hint: some payloads need higher privileges.', 'm']);
      App.celebrate();
    }],

    // Hidden commands have no description.
    sudo: ['', args => {
      const c = args.join(' ').toLowerCase();
      if (c === 'celebrate') {
        print(['[sudo] privilege escalation accepted', 'g'], ['Decrypting secret_2027.payload ... done', 'p']);
        return setTimeout(App.secret, FX.enabled ? 700 : 0);
      }
      if (c === 'make me a sandwich') return print(['Okay.', 'g']);
      if (!c) return print('usage: sudo <command>', ['One command here is worth elevating. It already makes noise without root.', 'm']);
      print([`guest is not allowed to run '${c}' as root. This incident will be reported to 2026.`, 'r']);
    }],
    ls: ['', args => print(args.some(a => /a/.test(a)) ? '.  ..  .flag  missions.txt  readme.md  secret_2027.payload' : 'missions.txt  readme.md  secret_2027.payload')],
    cat: ['', args => {
      const files = { 'readme.md': ['Think like a hacker. Act like a professional. Stay ethical.', 'w'], 'missions.txt': ['Try the missions command.', 'm'],
        '.flag': ['HNY{3num3r4t3_4ll_th3_th1ngs_2027}', 'g'], 'secret_2027.payload': ['Permission denied. Try celebrating with sudo.', 'r'] };
      print(!args[0] ? 'usage: cat <file>' : Object.hasOwn(files, args[0]) ? files[args[0]] : [`cat: ${args[0]}: No such file or directory`, 'r']);
    }],
    neofetch: ['', () => print(
      ['██  ██ ██  ██ ██  ██   ▄▀▀▀▄ ▀▀▀█\n██████ ███ ██  ▀██▀     ▄▄▀  ▄▀ \n██  ██ ██ ███   ██    ▄█▄▄▄ █', 'art'],
      'OS       New Year OS 2027', `Browser  ${navigator.platform || 'unknown'}, ${navigator.language}`, `Display  ${innerWidth} x ${innerHeight}`,
      `Cores    ${navigator.hardwareConcurrency || 'unknown'}`, `Uptime   ${$('#stUptime').textContent}`)],
    nmap: ['', () => print('Scanning 2027 (simulated) ...', ['  22/tcp    open   discipline', 'g'], ['  80/tcp    open   opportunity', 'g'], ['  443/tcp   open   secure-future', 'g'], ['  1337/tcp  open   you', 'p'], ['  2026/tcp  closed regrets', 'r'])],
    hack: ['', () => print(['Got written permission? Then proceed.', 'g'], 'If not, try a lab. Mission 4 has you covered.')],
    rm: ['', () => print(['Nice try. Only 2026 was deleted.', 'r'])],
    coffee: ['', () => print("   ( (\n    ) )\n  ........\n  |      |]\n  \\      /\n   `----'", ['Brewed. Productivity +27.', 'g'])],
    exit: ['', () => { print(['There is no exit from 2027.', 'p']); }]
  };

  function run(raw) {
    const line = raw.trim();
    print([`guest@2027:~$ ${line}`, 'b']);
    if (!line) return;
    if (history[history.length - 1] !== line) history.push(line);
    at = history.length;
    const [name, ...args] = line.split(/\s+/), key = name.toLowerCase();
    sound.beep();
    if (!Object.hasOwn(commands, key)) return print([`${name}: command not found`, 'r'], ['Type help to see what works here.', 'm']);
    log('Terminal: ' + line.slice(0, 40), 'b');
    try { commands[key][1](args); }
    catch (err) { console.error(err); print(['Segmentation fault. That command hit a bug.', 'r']); }
  }

  $('#termForm').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; draft = ''; run(v); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (at === history.length) draft = input.value;
      at = Math.max(0, Math.min(history.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[at] ?? draft;
      input.setSelectionRange(input.value.length, input.value.length);
    } else if (e.key === 'Tab' && !e.shiftKey && input.value.trim()) {
      const hits = Object.keys(commands).filter(c => commands[c][0] && c.startsWith(input.value.trim().toLowerCase()));
      if (hits.length === 1 && hits[0] !== input.value) { e.preventDefault(); input.value = hits[0]; }
      else if (hits.length > 1) { e.preventDefault(); print([hits.join('  '), 'm']); }
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); out.replaceChildren(); }
  });
  out.addEventListener('click', () => { if (!String(getSelection())) input.focus({ preventScroll: true }); });

  $('#termChips').append(...['help', 'whoami', 'date', 'missions', 'quote', 'matrix', 'celebrate'].map(c => {
    const b = el('button', { type: 'button', textContent: c });
    b.addEventListener('click', () => run(c));
    return b;
  }));

  print(['Command center online. Session encrypted with good intentions.', 'g'], 'Type help for commands, or tap one below.', ['A payload is hidden in this system.', 'p']);
  return { run, focus: () => input.focus() };
})();
