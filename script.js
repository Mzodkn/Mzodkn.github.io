"use strict";

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const boot = document.getElementById('boot');
function endBoot(){
  boot.classList.add('done');
  setTimeout(() => boot.remove(), 600);
}
let booted = false;
try { booted = sessionStorage.getItem('booted') === '1'; } catch(e){}
if (!boot) {

} else if (reduced || booted) {
  boot.remove();
} else {
  setTimeout(endBoot, 1900);
  boot.addEventListener('click', endBoot);
  setTimeout(() => {
    try { sessionStorage.setItem('booted','1'); } catch(e){}
  }, 1900);
}

document.getElementById('year').textContent = new Date().getFullYear();

const clockEl = document.getElementById('clock');
function tick(){
  const d = new Date();
  const p = n => String(n).padStart(2,'0');
  clockEl.textContent = p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds()) + ' UTC';
}
tick();
setInterval(tick, 1000);

const roles = [
  'penetration testing student',
  'bug hunter',
  'networks & automation fan',
  'Arch user BTW'
];
const typedEl = document.getElementById('typed');
let rIdx = 0, cIdx = 0, deleting = false;

function typeLoop(){
  const word = roles[rIdx];
  if (!deleting) {
    cIdx++;
    typedEl.textContent = word.slice(0, cIdx);
    if (cIdx === word.length) { deleting = true; return setTimeout(typeLoop, 1700); }
    return setTimeout(typeLoop, 55);
  } else {
    cIdx--;
    typedEl.textContent = word.slice(0, cIdx);
    if (cIdx === 0) { deleting = false; rIdx = (rIdx + 1) % roles.length; return setTimeout(typeLoop, 320); }
    return setTimeout(typeLoop, 26);
  }
}
if (reduced) {
  typedEl.textContent = roles[0];
} else {
  setTimeout(typeLoop, 900);
}

const termBody = document.getElementById('termBody');
const termForm = document.getElementById('termForm');
const cmdInput = document.getElementById('cmd');
const termClear = document.getElementById('termClear');
const termEl   = document.getElementById('term');

let queue = Promise.resolve();

function print(text, cls, instant){
  queue = queue.then(() => new Promise(resolve => {
    const line = document.createElement('div');
    line.className = 'term-line' + (cls ? ' ' + cls : '');
    termBody.appendChild(line);
    termBody.scrollTop = termBody.scrollHeight;

    if (instant || reduced || text.length > 110) {
      line.textContent = text;
      termBody.scrollTop = termBody.scrollHeight;
      return resolve();
    }
    let i = 0;
    (function step(){
      line.textContent = text.slice(0, ++i);
      termBody.scrollTop = termBody.scrollHeight;
      if (i < text.length) setTimeout(step, 7);
      else resolve();
    })();
  }));
  return queue;
}

function echo(cmd){
  const line = document.createElement('div');
  line.className = 'term-line cmd';
  line.innerHTML = '<span class="p">moz@mzodkn</span>:<span class="b">~</span># ';
  line.appendChild(document.createTextNode(cmd));
  termBody.appendChild(line);
  termBody.scrollTop = termBody.scrollHeight;
}

const BANNER = [
  ' ███╗   ███╗███████╗',
  ' ████╗ ████║╚══███╔╝',
  ' ██╔████╔██║  ███╔╝ ',
  ' ██║╚██╔╝██║ ███╔╝  ',
  ' ██║ ╚═╝ ██║███████╗',
  ' ╚═╝     ╚═╝╚══════╝'
];

const COMMANDS = {
  help(){
    const rows = [
      ['help',      'show this list'],
      ['whoami',    'short introduction'],
      ['skills',    'what I work with'],
      ['labs',      'recent lab writeups'],
      ['certs',     'certifications'],
      ['contact',   'how to reach me'],
      ['neofetch',  'system info'],
      ['clear',     'wipe the screen'],
      ['sudo',      'try it']
    ];
    return rows.reduce((p,[c,d]) => p.then(() => print(c.padEnd(10) + d, 'dim')), queue);
  },
  whoami(){
    return print('Muaaz Yasir (Mzodkn) — IT student, Sudan.', 'ok')
      .then(() => print('Cybersecurity and penetration testing.', 'ok'));
  },
  skills(){
    return print('security   : TryHackMe (top 3%), web vulns, bug hunting', 'dim')
      .then(() => print('networks   : CCNA self-study, OSPF', 'dim'))
      .then(() => print('systems    : arch linux, windows, active directory', 'dim'))
      .then(() => print('code       : python, html, css, js, bootstrap, mysql', 'dim'));
  },
  labs(){
    return print('[1] web security lab (DVWA, OWASP Top 10)', 'dim')
      .then(() => print('[2] penetration testing lab (metasploit)', 'dim'))
      .then(() => print('[3] active directory lab', 'dim'))
      .then(() => print('[4] ospf network lab', 'dim'));
  },
  certs(){
    return print('Google Cybersecurity Professional  2026', 'dim')
      .then(() => print('Microsoft: Computers, OS & Security 2026', 'dim'))
      .then(() => print('+ 9 more in the certificates section', 'dim'))
      .then(() => print('in progress: SecOps practical, HTB CPTS', 'dim'))
      .then(() => print('planned: OSCP', 'dim'));
  },
  contact(){
    return print('github   : github.com/Mzodkn', 'dim')
      .then(() => print('linkedin : linkedin.com/in/moaz-yasir-69a819283', 'dim'));
  },
  neofetch(){
    const info = [
      'moz@mzodkn',
      '----------',
      'OS      : Arch Linux (btw)',
      'Alias   : Mzodkn',
      'Focus   : cybersecurity + pentesting',
      'Uptime  : 2+ years of learning',
      'Status  : studying for CPTS'
    ];
    BANNER.forEach((b, i) => print(b, 'ok', true));
    return info.reduce((p, line) => p.then(() => print(line, 'dim', true)), queue);
  },
  clear(){
    termBody.innerHTML = '';
    return Promise.resolve();
  },
  sudo(){
    return print('moz is not in the sudoers file. This incident will be reported.', 'err');
  }
};

const FILES = {
  'aboutme.txt': ["> I'm Muaaz Yasir (Mzodkn). I like to understand how systems break and how to secure them."],
  'passion.txt': ['> CyberSecurity & Networks', '> Programming & Automation', '> Bug Hunting & Pentesting', '> Arch user BTW']
};

function runCommand(raw){
  const cmd = raw.trim();
  if (!cmd) return;
  echo(cmd);

  const key = cmd.split(/\s+/)[0].toLowerCase();

  if (key === 'clear') { COMMANDS.clear(); return; }

  if (COMMANDS[key]) {
    COMMANDS[key]();
  } else if (key === 'ls') {
    print('AboutMe.txt  passion.txt', 'dim');
  } else if (key === 'cat') {
    const file = (cmd.split(/\s+/)[1] || '').toLowerCase();
    if (FILES[file]) FILES[file].forEach(t => print(t, 'dim'));
    else print('cat: ' + (file || '???') + ': no such file or directory', 'err');
  } else if (key === 'date') {
    print(new Date().toString(), 'dim');
  } else if (key === 'exit') {
    print('there is no exit. only more labs.', 'ok');
  } else {
    print('command not found: ' + key + ' — try \'help\'', 'err');
  }
}

termForm.addEventListener('submit', e => {
  e.preventDefault();
  const val = cmdInput.value;
  cmdInput.value = '';
  runCommand(val);
});

termClear.addEventListener('click', () => { termBody.innerHTML = ''; });

termEl.addEventListener('click', e => {
  if (e.target.closest('button')) return;
  if (window.matchMedia('(pointer:fine)').matches) cmdInput.focus();
});

function termBoot(){
  ['AboutMe.txt', 'passion.txt'].forEach(f => {
    queue = queue.then(() => echo('cat ' + f));
    FILES[f.toLowerCase()].forEach(t => print(t, 'dim'));
  });
  print("Type 'help' to see available commands.", 'ok');
}
if (booted || reduced) termBoot();
else setTimeout(termBoot, 2000);

const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
}

const counters = document.querySelectorAll('[data-count]');
function animateCounter(el){
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  if (reduced) { el.textContent = target + suffix; return; }
  const dur = 1400;
  const t0 = performance.now();
  (function frame(now){
    const p = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(frame);
  })(t0);
}
if ('IntersectionObserver' in window) {
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        cio.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));
} else {
  counters.forEach(animateCounter);
}

const filterBtns = document.querySelectorAll('.filter[data-filter]');
const labCards = document.querySelectorAll('.lab');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const f = btn.dataset.filter;
    labCards.forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('is-hidden', !show);
    });
  });
});

const certBtns = document.querySelectorAll('.cf');
certBtns.forEach(btn => btn.addEventListener('click', () => {
  certBtns.forEach(b => {
    b.classList.toggle('is-active', b === btn);
    b.setAttribute('aria-pressed', b === btn);
  });
  const g = btn.dataset.group;
  document.querySelectorAll('.cert[data-groups]').forEach(c =>
    c.classList.toggle('is-hidden', g !== 'all' && !c.dataset.groups.split(' ').includes(g)));
}));
const viewer = document.getElementById('viewer');
document.querySelectorAll('.cert-open').forEach(b => b.addEventListener('click', () => {
  const img = b.querySelector('img'), big = viewer.querySelector('img');
  big.src = img.src; big.alt = img.alt;
  viewer.showModal();
}));

const alias = document.getElementById('alias');
if (!reduced) {
  let handle = false;
  (function swap(){
    setTimeout(() => {
      handle = !handle;
      const name = handle ? 'Mzodkn' : 'Muaaz Yasir';
      alias.classList.add('swap');
      const noise = '#$%&01<>/_';
      let n = 0;
      const t = setInterval(() => {
        const txt = ++n > 8 ? name : [...name].map((c, i) => i < n * name.length / 8 || c === ' ' ? c : noise[Math.random() * noise.length | 0]).join('');
        alias.textContent = txt;
        alias.dataset.text = txt;
        if (n > 8) { clearInterval(t); alias.classList.remove('swap'); swap(); }
      }, 60);
    }, handle ? 2500 : 3500);
  })();
}

const navLinks = Array.from(document.querySelectorAll('#nav a'));
const sections = navLinks
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window) {
  const sio = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach(s => sio.observe(s));
}

if (!reduced && window.matchMedia('(pointer:fine)').matches) {
  document.querySelectorAll('.skill-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });
}

const canvas = document.getElementById('rain');
if (canvas && !reduced) {
  const ctx = canvas.getContext('2d');
  let w, h, cols, drops, raf;
  const glyphs = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ<>{}[]/\\$#%&';
  const fontSize = 14;
  let last = 0;

  function resize(){
    w = canvas.width = Math.floor(window.innerWidth * devicePixelRatio);
    h = canvas.height = Math.floor(window.innerHeight * devicePixelRatio);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    cols = Math.ceil(window.innerWidth / fontSize);
    drops = new Array(cols).fill(0).map(() => Math.random() * -80);
  }

  function draw(now){
    raf = requestAnimationFrame(draw);
    if (now - last < 55) return;
    last = now;

    ctx.fillStyle = 'rgba(5,9,11,0.14)';
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

    ctx.font = fontSize + 'px "JetBrains Mono", monospace';
    for (let i = 0; i < cols; i++) {
      const ch = glyphs[(Math.random() * glyphs.length) | 0];
      const y = drops[i] * fontSize;
      if (y > 0) {
        ctx.fillStyle = Math.random() > 0.985 ? 'rgba(0,255,156,0.85)' : 'rgba(0,255,156,0.28)';
        ctx.fillText(ch, i * fontSize, y);
      }
      if (y > window.innerHeight && Math.random() > 0.975) drops[i] = 0;
      drops[i] += 1;
    }
  }

  function start(){
    if (!raf) { last = 0; raf = requestAnimationFrame(draw); }
  }
  function stop(){
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  start();
}

document.querySelectorAll('.thm-toggle').forEach(btn => {
  const panel = btn.nextElementSibling;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    panel.hidden = open;
  });
});
