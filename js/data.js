/* All editable content lives here. */
const CONFIG = {
  // Your deployed address, e.g. 'https://name.github.io/hack-the-new-year/'.
  // Leave empty to use whatever address the page is opened from.
  siteUrl: '',
  shareText: 'I just entered the 2027 command center. The future is yours to exploit. Ethically.',
  // Midnight, 1 January 2027, in the visitor's own timezone.
  target: new Date(2027, 0, 1)
};

const BOOT = [
  ['[ SECURE CONNECTION ESTABLISHED ]', 'ok'],
  ['INITIALIZING NEW YEAR PROTOCOL...', ''],
  ['ACCESS GRANTED.', 'ok'],
  ['WELCOME, CYBER WARRIOR.', 'big']
];

const QUOTES = [
  ['Security is a process, not a product.', 'Bruce Schneier'],
  ['Amateurs hack systems, professionals hack people.', 'Bruce Schneier'],
  ['Complexity is the worst enemy of security.', 'Bruce Schneier'],
  ['Given enough eyeballs, all bugs are shallow.', 'Eric S. Raymond'],
  ['Talk is cheap. Show me the code.', 'Linus Torvalds'],
  ['Privacy is necessary for an open society in the electronic age.', 'Eric Hughes'],
  ['Read the manual. Then read the source. Then read the logs.', 'Command center'],
  ['Get permission in writing. Everything after that is technique.', 'Command center'],
  ['A finding nobody can reproduce is a rumour.', 'Command center'],
  ['Enumerate more. The answer was in the output you skimmed.', 'Command center'],
  ['Patch the boring thing first. Attackers love boring things.', 'Command center'],
  ['The best exploit you write this year is a clear report.', 'Command center']
];

const MISSIONS = [
  { name: 'Master Linux', brief: 'Live in the shell until the mouse feels slow.',
    steps: ['Use Linux as your main system for a week', 'Finish the Bandit wargame', 'Write a Bash script that automates a daily chore'],
    link: ['OverTheWire: Bandit', 'https://overthewire.org/wargames/bandit/'] },
  { name: 'Learn Python', brief: 'The language most security tooling speaks.',
    steps: ['Work through the official tutorial', 'Parse a log file and summarise it', 'Build a port checker for your own machine'],
    link: ['The Python tutorial', 'https://docs.python.org/3/tutorial/'] },
  { name: 'Master Networking', brief: 'You cannot defend packets you cannot read.',
    steps: ['Explain the TCP handshake without notes', 'Subnet a network by hand', 'Capture and read your own traffic in Wireshark'],
    link: ["Wireshark user's guide", 'https://www.wireshark.org/docs/wsug_html_chunked/'] },
  { name: 'Complete TryHackMe labs', brief: 'Guided practice on machines built to be broken.',
    steps: ['Finish your first learning path', 'Solve ten rooms', 'Hold a 30-day streak'],
    link: ['TryHackMe', 'https://tryhackme.com/'] },
  { name: 'Learn Ethical Hacking', brief: 'Method, scope and permission before tools.',
    steps: ['Learn the phases of a penetration test', 'Build an isolated home lab', 'Write a full report on a practice machine'],
    link: ['OWASP testing guide', 'https://owasp.org/www-project-web-security-testing-guide/'] },
  { name: 'Study Web Security', brief: 'Injection, broken access control and everything between.',
    steps: ['Read the OWASP Top 10', 'Solve twenty Web Security Academy labs', 'Fix a vulnerability in your own code'],
    link: ['Web Security Academy', 'https://portswigger.net/web-security'] },
  { name: 'Build a GitHub Portfolio', brief: 'Show the work, not the certificate.',
    steps: ['Write a profile README', 'Publish three documented projects', 'Get a pull request merged upstream'],
    link: ['GitHub: get started', 'https://docs.github.com/en/get-started'] },
  { name: 'Learn Bug Bounty', brief: 'Real targets, real rules, real rewards.',
    steps: ['Read five disclosed reports', "Study one program's scope end to end", 'Submit your first valid report'],
    link: ['Hacker101', 'https://www.hacker101.com/'] },
  { name: 'Study Digital Forensics', brief: 'Reconstruct what happened from what was left behind.',
    steps: ['Examine a practice disk image in Autopsy', 'Analyse a memory capture', 'Write a timeline of an incident'],
    link: ['Autopsy', 'https://www.sleuthkit.org/autopsy/'] },
  { name: 'Become a Cybersecurity Professional', brief: 'Turn a year of practice into a career.',
    steps: ['Choose a role and list its skill gaps', 'Earn an entry-level certification', 'Apply for ten security roles'],
    link: ['ISC2 Certified in Cybersecurity', 'https://www.isc2.org/certifications/cc'] }
];

// Clearance by share of objectives completed.
const RANKS = [[0, 'Recruit'], [1, 'Script Apprentice'], [20, 'Packet Ranger'], [40, 'Shell Operator'], [60, 'Exploit Analyst'], [80, 'Red Team Specialist'], [100, 'Cyber Legend']];

const IDENTITY = {
  first: ['Null', 'Ghost', 'Cipher', 'Zero', 'Neon', 'Shadow', 'Quantum', 'Kernel', 'Binary', 'Phantom', 'Static', 'Onyx', 'Vector', 'Glitch', 'Root', 'Astral'],
  second: ['Raven', 'Specter', 'Daemon', 'Fox', 'Wraith', 'Viper', 'Oracle', 'Nomad', 'Falcon', 'Sentinel', 'Lynx', 'Hydra', 'Proxy', 'Drift', 'Pulse', 'Warden'],
  ranks: ['Packet Ranger', 'Shell Operator', 'Exploit Analyst', 'Zero-Day Scout', 'Red Team Specialist', 'Blue Team Guardian', 'Cipher Architect', 'Elite Netrunner'],
  specs: ['Web application security', 'Digital forensics', 'Reverse engineering', 'Network defense', 'Threat hunting', 'Cloud security', 'Malware analysis', 'Applied cryptography', 'Open-source intelligence', 'Social engineering defense'],
  missions: ['Earn a first valid bug bounty report', 'Capture 100 flags before December', 'Publish an open-source security tool', 'Root 50 practice machines, legally', 'Pass one certification that scares you', 'Teach five people to use a password manager', 'Automate the most boring task you own', 'Write one technical post every month', 'Find and fix a bug in open source', 'Build a home lab that survives you']
};

const LOGS = [
  ['g', 'Firewall rules synced for 2027'], ['b', 'Rotating session keys'], ['m', 'Heartbeat received from node ORION-7'],
  ['g', 'Integrity check passed: optimism.so'], ['p', 'Decrypting fireworks payload'], ['b', 'Scanning resolutions for weak passwords'],
  ['r', 'Blocked: 2026 attempted to persist'], ['m', 'Garbage collecting last year'], ['g', 'Coffee daemon restarted'],
  ['b', 'Handshake with 01.01.2027 pending'], ['p', 'Entropy pool filled with confetti'], ['g', 'Honeypot caught one bad habit'],
  ['m', 'Indexing new skills'], ['b', 'Time server agrees: almost there'], ['r', 'Procrastination signature quarantined']
];
