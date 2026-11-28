// ---------- helpers ----------
const $ = s => document.querySelector(s);
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
function fmt(n) {
  if (n < 1000) return n % 1 ? String(+n.toFixed(n < 10 ? 2 : 1)) : String(n);
  const i = Math.floor(Math.log10(n) / 3);
  if (i >= SUF.length) return n.toExponential(2);
  return (n / Math.pow(1000, i)).toFixed(2) + SUF[i];
}
const time = s => s < 60 ? Math.floor(s) + 's' : s < 3600 ? Math.floor(s / 60) + 'm ' + Math.floor(s % 60) + 's' : Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm';
const pl = (n, w) => fmt(n) + ' ' + w + (n === 1 ? '' : 's');
const R = ['I', 'II', 'III', 'IV', 'V'];
const GROW = 1.15;

// ---------- game data ----------
const GENS = [
  { n: 'Auto-Clicker',   d: 'A tiny script that clicks for you.',      c: 10,    p: 1 },
  { n: 'Script Kiddie',  d: 'Runs copy-pasted exploits all night.',    c: 100,   p: 8 },
  { n: 'Botnet',         d: 'Hijacked toasters, working for you.',     c: 1100,  p: 47 },
  { n: 'Rogue Process',  d: 'Eats CPU cycles and makes glitches.',     c: 12e3,  p: 260 },
  { n: 'Zero-Day',       d: 'A bug nobody has found yet.',             c: 130e3, p: 1400 },
  { n: 'Quantum Core',   d: 'Glitches in every state at once.',        c: 1.4e6, p: 7800 },
  { n: 'Neural Worm',    d: 'Teaches itself to glitch better.',        c: 20e6,  p: 44e3 },
  { n: 'Mainframe Breach', d: 'You are in. Everything is yours.',      c: 330e6, p: 260e3 }
];

const UPS = [];
const TIERS = [1, 10, 25, 50, 100], MULT = [10, 100, 1e3, 1e4, 1e5];
GENS.forEach((g, i) => TIERS.forEach((t, j) => UPS.push({
  id: 'g' + i + '_' + j, n: g.n + ' Overclock ' + R[j], d: g.n + ' output x2', c: g.c * MULT[j],
  ok: () => S.own[i] >= t, hint: 'Own ' + t + ' ' + g.n
})));
[[10, 25], [50, 500], [250, 1e4], [1000, 250e3], [5000, 5e6]].forEach(([t, c], j) => UPS.push({
  id: 'c' + j, n: 'Finger Overclock ' + R[j], d: 'Click power x2', c, ok: () => S.clicks >= t, hint: t + ' clicks'
}));
[[100, 1e4], [1000, 1e6], [10000, 1e8]].forEach(([t, c], j) => UPS.push({
  id: 'p' + j, n: 'Auto-Tap ' + R[j], d: 'Each click also gives +2% of your glitches per second', c, ok: () => S.clicks >= t, hint: t + ' clicks'
}));

const ACH = [];
[[1, 'First Glitch'], [1e3, 'Kilobyte'], [1e5, 'Memory Leak'], [1e7, 'Megabyte Mess'], [1e9, 'Gigabyte Gone'], [1e11, 'Terabyte Terror']]
  .forEach(([t, n]) => ACH.push([n, 'Make ' + pl(t, 'glitch').replace('glitchs','glitches') + ' in total', () => S.all >= t]));
[[100, 'Warm Fingers'], [1e3, 'Click Machine'], [1e4, 'Carpal Tunnel'], [5e4, 'Mouse Destroyer']]
  .forEach(([t, n]) => ACH.push([n, 'Click ' + fmt(t) + ' times', () => S.clicks >= t]));
GENS.forEach((g, i) => {
  ACH.push(['Hello, ' + g.n, 'Own your first ' + g.n, () => S.own[i] >= 1]);
  ACH.push([g.n + ' Army', 'Own 25 ' + g.n, () => S.own[i] >= 25]);
});
[[10, 'Idle Hands'], [1e3, 'Running Hot'], [1e5, 'Overclocked'], [1e7, 'Meltdown']]
  .forEach(([t, n]) => ACH.push([n, 'Reach ' + fmt(t) + ' glitches per second', () => gps() >= t]));
[[1, 'Shopper'], [10, 'Tinkerer'], [25, 'Modder']]
  .forEach(([t, n]) => ACH.push([n, 'Buy ' + pl(t, 'upgrade'), () => Object.keys(S.up).length >= t]));
[[1, 'Bug Hunter'], [10, 'Exterminator'], [50, 'Entomologist']]
  .forEach(([t, n]) => ACH.push([n, 'Catch ' + pl(t, 'golden bug'), () => S.bugs >= t]));
[[1, 'Have You Tried Turning It Off?'], [5, 'Kernel Panic']]
  .forEach(([t, n]) => ACH.push([n, 'Reboot ' + t + (t > 1 ? ' times' : ' time'), () => S.reboots >= t]));

const PERKS = [
  { id: 'cheap',  n: 'Cheap Hardware', d: 'Generators cost 10% less', c: 2 },
  { id: 'start',  n: 'Head Start',     d: 'Begin every run with 1K glitches', c: 2 },
  { id: 'away',   n: 'Night Shift',    d: 'Earn full production while you are away, not half', c: 2 },
  { id: 'magnet', n: 'Bug Magnet',     d: 'Golden bugs appear twice as often', c: 3 },
  { id: 'frenzy', n: 'Long Frenzy',    d: 'Frenzy lasts 40 seconds instead of 20', c: 3 },
  { id: 'power',  n: 'Overdrive',      d: 'All production x1.5', c: 5 }
];
const SKINS = [[0, '🦠'], [5, '👾'], [12, '🧠'], [20, '💾'], [30, '👁️']];
ACH.push(['Poke the Title', 'Click the title 10 times', () => S.title >= 10, 1]);
ACH.push(['Gambler', 'Place 50 casino bets', () => S.gam.plays >= 50]);
ACH.push(['Lucky Seven', 'Hit triple 7 on the slots', () => S.gam.jackpots >= 1]);
ACH.push(['High Roller', 'Win 1M glitches in a single bet', () => S.gam.big >= 1e6]);
ACH.push(['Rock Bottom', 'Lose 100 or more glitches in a bet and end up with none', () => S.gam.broke >= 1]);
ACH.push(['Night Owl', 'Play between midnight and 5am', () => new Date().getHours() < 5, 1]);

// ---------- state ----------
const KEY = 'byteclicker_save_v2';
const fresh = () => ({ g: 0, run: 0, all: 0, clicks: 0, own: GENS.map(() => 0), up: {}, ach: {}, gam: { plays: 0, net: 0, jackpots: 0, broke: 0, big: 0 }, kp: 0, spent: 0, perk: {}, title: 0, reboots: 0, bugs: 0, mute: 0, t: Date.now(), start: Date.now() });
let S = fresh();
let qty = '1', buff = { until: 0, label: '' }, bugAt = Date.now() + 45e3 + Math.random() * 60e3, tab = 'gens', lastUpKey = '', lastAch = -1, achSeen = 0;

function load(raw) {
  try {
    const d = JSON.parse(raw || localStorage.getItem(KEY));
    if (!d || typeof d.g !== 'number') return false;
    S = Object.assign(fresh(), d);
    while (S.own.length < GENS.length) S.own.push(0);
    return true;
  } catch (e) { return false; }
}
function save() { try { S.t = Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

// ---------- calculations ----------
const achCount = () => Object.keys(S.ach).length;
const globalMult = () => (1 + 0.02 * achCount()) * (1 + 0.05 * S.kp) * (S.perk.power ? 1.5 : 1);
const genMult = i => Math.pow(2, TIERS.filter((t, j) => S.up['g' + i + '_' + j]).length);
function baseGps() { return GENS.reduce((a, g, i) => a + S.own[i] * g.p * genMult(i), 0) * globalMult(); }
function gps() { return baseGps() * (Date.now() < buff.until ? 7 : 1); }
function clickVal() {
  const ups = [0, 1, 2, 3, 4].filter(j => S.up['c' + j]).length;
  const pct = 0.02 * [0, 1, 2].filter(j => S.up['p' + j]).length;
  return Math.pow(2, ups) * globalMult() + gps() * pct;
}
const cm = () => S.perk.cheap ? 0.9 : 1;
const cost = (i, n) => GENS[i].c * cm() * Math.pow(GROW, S.own[i]) * (Math.pow(GROW, n) - 1) / (GROW - 1);
function buyCount(i) {
  if (qty !== 'max') return +qty;
  const n = Math.floor(Math.log(S.g * (GROW - 1) / (GENS[i].c * cm() * Math.pow(GROW, S.own[i])) + 1) / Math.log(GROW));
  return Math.max(1, n || 1);
}
const kpGain = () => Math.floor(Math.sqrt(S.run / 1e6));

// ---------- sound ----------
let ac;
function beep(f, len, vol) {
  if (S.mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = f; g.gain.value = vol || 0.03;
    o.connect(g); g.connect(ac.destination);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + len);
    o.start(); o.stop(ac.currentTime + len);
  } catch (e) {}
}

// ---------- actions ----------
function toast(t, d) {
  const el = document.createElement('div');
  el.className = 'toast'; el.innerHTML = '<b></b><span></span>';
  el.firstChild.textContent = '🏆 ' + t; el.lastChild.textContent = d;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 4500);
}
function add(n) { S.g += n; S.run += n; S.all += n; }
function floatText(txt, x, y) {
  const el = document.createElement('span');
  el.className = 'float'; el.textContent = txt; el.style.left = x + 'px'; el.style.top = y + 'px';
  $('#zone').appendChild(el);
  setTimeout(() => el.remove(), 900);
}
$('#clickBtn').addEventListener('click', e => {
  const v = clickVal(); add(v); S.clicks++;
  const r = $('#zone').getBoundingClientRect();
  const x = e.clientX ? e.clientX - r.left : r.width / 2, y = e.clientY ? e.clientY - r.top : r.height / 2;
  floatText('+' + fmt(v), x - 14 + (Math.random() * 30 - 15), y - 20);
  beep(380 + Math.random() * 120, 0.06);
});
function buyGen(i) {
  const n = buyCount(i), c = cost(i, n);
  if (S.g >= c) { S.g -= c; S.own[i] += n; beep(520, 0.09); }
}
function buyUp(id) {
  const u = UPS.find(x => x.id === id);
  if (u && !S.up[id] && S.g >= u.c) { S.g -= u.c; S.up[id] = 1; beep(700, 0.12); lastUpKey = ''; }
}
function spawnBug() {
  if ($('#bug')) return;
  const b = document.createElement('button');
  b.id = 'bug'; b.textContent = '🐞'; b.setAttribute('aria-label', 'Golden bug, click to catch');
  b.style.left = 8 + Math.random() * 80 + 'vw'; b.style.top = 12 + Math.random() * 70 + 'vh';
  b.onclick = () => {
    S.bugs++; b.remove(); beep(900, 0.2, 0.05);
    if (Math.random() < 0.5) {
      const secs = S.perk.frenzy ? 40 : 20;
      buff = { until: Date.now() + secs * 1e3, label: '⚡ Frenzy: glitches per second x7' };
      toast('Frenzy!', 'x7 glitches per second for ' + secs + ' seconds');
    } else {
      const bonus = Math.max(50, baseGps() * 600);
      add(bonus); toast('Data dump!', '+' + fmt(bonus) + ' glitches (10 minutes of production)');
    }
  };
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 12e3);
}
function reboot() {
  const gain = kpGain();
  if (gain < 1) return;
  ask('Reboot?', 'You will gain ' + gain + ' Kernel Points. This resets your glitches, generators and upgrades.', 'Reboot', doReboot);
}
function doReboot() {
  const gain = kpGain();
  if (gain < 1) return;
  const keep = { ach: S.ach, kp: S.kp + gain, reboots: S.reboots + 1, bugs: S.bugs, mute: S.mute, clicks: S.clicks, all: S.all, start: S.start, spent: S.spent, perk: S.perk, title: S.title, gam: S.gam };
  S = Object.assign(fresh(), keep); lastUpKey = '';
  if (S.perk.start) S.g = 1000;
  save();
}

// ---------- UI ----------
document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
  tab = b.dataset.tab;
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.id === 'p-' + tab));
});
document.querySelectorAll('.qty button').forEach(b => b.onclick = () => {
  qty = b.dataset.q;
  document.querySelectorAll('.qty button').forEach(x => x.classList.toggle('on', x === b));
});
$('#bootBtn').onclick = reboot;
$('#muteBtn').onclick = () => { S.mute = S.mute ? 0 : 1; save(); };
// in-page dialogs (browser prompt/confirm are blocked in some embeds and phones)
function openModal(o) {
  $('#mTitle').textContent = o.title; $('#mText').textContent = o.text || '';
  const a = $('#mArea'); a.hidden = !o.area; a.value = o.value || ''; a.readOnly = !!o.readonly;
  $('#mOk').textContent = o.ok; $('#mOk').onclick = () => { if (o.onOk(a.value) !== false) closeModal(); };
  $('#mCopy').hidden = !o.copy; $('#mMsg').textContent = '';
  $('#modal').hidden = false;
  (o.area ? a : $('#mOk')).focus(); if (o.readonly) a.select();
}
function closeModal() { $('#modal').hidden = true; }
const ask = (title, text, ok, fn) => openModal({ title, text, ok, onOk: () => { fn(); } });
$('#mCancel').onclick = closeModal;
$('#modal').addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('#mCopy').onclick = () => {
  const a = $('#mArea'); a.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) {}
  if (!ok && navigator.clipboard) navigator.clipboard.writeText(a.value).then(() => $('#mMsg').textContent = 'Copied!', () => {});
  else $('#mMsg').textContent = ok ? 'Copied!' : 'Select the text and copy it manually.';
};
$('#exportBtn').onclick = () => {
  save();
  openModal({ title: 'Export save', text: 'Copy this text and keep it somewhere safe. Paste it into Import save to restore your progress.', area: 1, readonly: 1, copy: 1, value: btoa(localStorage.getItem(KEY) || JSON.stringify(S)), ok: 'Done', onOk: () => true });
};
$('#importBtn').onclick = () => openModal({
  title: 'Import save', text: 'Paste your save text below. This replaces your current progress.', area: 1, ok: 'Load save',
  onOk: v => {
    try { if (load(atob(v.trim()))) { lastUpKey = ''; lastAch = -1; save(); return true; } } catch (e) {}
    $('#mMsg').textContent = 'That save text is not valid.'; return false;
  }
});
$('#resetBtn').onclick = () => ask('Delete save?', 'This permanently deletes all your progress, including achievements and Kernel Points.', 'Delete everything', () => {
  S = fresh(); localStorage.removeItem(KEY); lastUpKey = ''; lastAch = -1;
});

const genEls = GENS.map((g, i) => {
  const b = document.createElement('button');
  b.className = 'item';
  b.innerHTML = '<span class="n"></span><span class="own"></span><span class="d"></span><span class="cost"></span>';
  b.onclick = () => buyGen(i);
  $('#gens').appendChild(b);
  return b;
});
const achEls = ACH.map(a => {
  const d = document.createElement('div'); d.className = 'a'; d.innerHTML = '<b></b><span></span>';
  $('#achs').appendChild(d);
  return d;
});

function render() {
  $('#glitchCount').textContent = fmt(Math.floor(S.g));
  $('#gps').textContent = fmt(gps());
  $('#cpc').textContent = fmt(clickVal());
  if (!$('#casino').hidden) $('#cGlitch').textContent = fmt(Math.floor(S.g));
  $('.rates').title = 'Bonus from achievements and Kernel Points: +' + Math.round((globalMult() - 1) * 100) + '%';
  const left = buff.until - Date.now();
  $('#buff').hidden = left <= 0;
  if (left > 0) $('#buff').textContent = buff.label + ' (' + Math.ceil(left / 1000) + 's)';

  // generators: always visible once the previous one is owned (dynamic reveal)
  GENS.forEach((g, i) => {
    const el = genEls[i], shown = i === 0 || S.own[i - 1] > 0 || S.own[i] > 0 || S.g >= g.c * 0.6;
    el.style.display = shown ? '' : 'none';
    if (!shown) return;
    const n = buyCount(i), c = cost(i, n);
    el.classList.toggle('can', S.g >= c); el.disabled = S.g < c;
    el.children[0].textContent = g.n + (n > 1 ? ' x' + n : '');
    el.children[1].textContent = S.own[i];
    el.children[2].textContent = g.d + ' ' + fmt(g.p * genMult(i) * globalMult()) + '/s each';
    el.children[3].textContent = 'Cost: ' + fmt(c);
  });

  // upgrades: only the ones you have unlocked and not yet bought
  const avail = UPS.filter(u => !S.up[u.id] && u.ok());
  const key = avail.map(u => u.id).join(',') + '|' + avail.map(u => S.g >= u.c ? 1 : 0).join('');
  const nb = avail.filter(u => S.g >= u.c).length;
  $('#upBadge').hidden = !nb; $('#upBadge').textContent = nb;
  if (key !== lastUpKey) {
    lastUpKey = key;
    const box = $('#ups'); box.innerHTML = '';
    avail.sort((a, b) => a.c - b.c).forEach(u => {
      const b = document.createElement('button');
      b.className = 'item upitem' + (S.g >= u.c ? ' can' : ''); b.disabled = S.g < u.c;
      b.innerHTML = '<span class="n"></span><span class="own"></span><span class="d"></span><span class="cost"></span>';
      b.children[0].textContent = u.n; b.children[2].textContent = u.d; b.children[3].textContent = 'Cost: ' + fmt(u.c);
      b.onclick = () => buyUp(u.id);
      box.appendChild(b);
    });
    const locked = UPS.filter(u => !S.up[u.id] && !u.ok()).length;
    const p = document.createElement('p'); p.className = 'muted';
    p.textContent = (avail.length ? '' : 'No upgrades available right now. ') + locked + ' more upgrades are locked. Keep buying generators and clicking to unlock them.';
    box.appendChild(p);
  }

  // achievements
  const won = [];
  ACH.forEach((a, i) => { if (!S.ach[i] && a[2]()) { S.ach[i] = 1; won.push(a); } });
  if (won.length > 3) toast(won.length + ' achievements unlocked', 'Open the Achievements tab to see them.');
  else won.forEach(a => toast(a[0], a[1]));
  if (won.length) beep(1000, 0.25, 0.04);
  const ac2 = achCount();
  if (ac2 !== lastAch) {
    lastAch = ac2;
    ACH.forEach((a, i) => {
      achEls[i].className = 'a' + (S.ach[i] ? ' got' : '');
      achEls[i].children[0].textContent = S.ach[i] ? a[0] : '???';
      achEls[i].children[1].textContent = !S.ach[i] && a[3] ? 'Secret achievement' : a[1];
    });
    $('#achSum').textContent = ac2 + ' / ' + ACH.length + ' unlocked. Each one gives +2% to everything (currently +' + (ac2 * 2) + '%).';
  }

  PERKS.forEach((p, i) => {
    const e = perkEls[i], got = S.perk[p.id];
    e.disabled = got || kpFree() < p.c; e.classList.toggle('can', !got && kpFree() >= p.c);
    e.children[1].textContent = got ? '✔' : '';
    e.children[3].textContent = got ? 'Owned' : 'Cost: ' + p.c + ' Kernel Points';
  });
  $('#kpAvail').textContent = kpFree();
  const skin = SKINS.filter(k => achCount() >= k[0]).pop()[1];
  if ($('#clickBtn').textContent !== skin) $('#clickBtn').textContent = skin;
  document.title = fmt(S.g) + ' glitches - Byte Clicker';

  // reboot + stats + settings
  const kg = kpGain();
  $('#kpGain').textContent = kg; $('#bootBtn').disabled = kg < 1;
  $('#muteBtn').textContent = 'Sound: ' + (S.mute ? 'off' : 'on');
  if (tab === 'set') {
    const rows = [['Total glitches made', fmt(S.all)], ['This run', fmt(S.run)], ['Total clicks', fmt(S.clicks)],
      ['Generators owned', fmt(S.own.reduce((a, b) => a + b, 0))], ['Upgrades bought', Object.keys(S.up).length + ' / ' + UPS.length],
      ['Golden bugs caught', S.bugs], ['Casino bets', S.gam.plays], ['Casino net', (S.gam.net < 0 ? '-' : '+') + fmt(Math.abs(S.gam.net))], ['Kernel Points', S.kp + ' (+' + S.kp * 5 + '%)'], ['Reboots', S.reboots],
      ['Time played', time((Date.now() - S.start) / 1000)]];
    $('#stats').innerHTML = rows.map(r => '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>').join('');
  }
}

const kpFree = () => S.kp - S.spent;
const perkEls = PERKS.map(p => {
  const b = document.createElement('button');
  b.className = 'item upitem';
  b.innerHTML = '<span class="n"></span><span class="own"></span><span class="d"></span><span class="cost"></span>';
  b.children[0].textContent = p.n; b.children[2].textContent = p.d;
  b.onclick = () => { if (!S.perk[p.id] && kpFree() >= p.c) { S.perk[p.id] = 1; S.spent += p.c; beep(800, 0.15); } };
  $('#perks').appendChild(b);
  return b;
});
$('#buyAll').onclick = () => UPS.filter(u => !S.up[u.id] && u.ok()).sort((a, b) => a.c - b.c).forEach(u => buyUp(u.id));
$('h1').onclick = () => { S.title++; };

// ---------- casino (uses glitches only; winnings are not counted as production) ----------
let busy = false;
const SYM = ['🦠', '👾', '🧠', '💾', '👁️', '7️⃣'];
const bet = () => Math.floor(+$('#bet').value) || 0;
function say(t, cls) { const m = $('#cMsg'); m.textContent = t; m.className = 'cmsg ' + (cls || ''); }
function stake() {
  const b = bet();
  if (busy) return 0;
  if (b < 1 || b > S.g) { say('Enter a bet between 1 and ' + fmt(Math.floor(S.g)) + '.', 'lose'); return 0; }
  S.g -= b; return b;
}
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dur = ms => RM ? ms * 0.2 : ms;
const pick = () => SYM[Math.floor(Math.random() * SYM.length)];
const lock = on => document.querySelectorAll('.gcard button').forEach(x => x.disabled = on);
function burst(card, n) {
  const cols = ['#00ffcc', '#ff2bd6', '#ffd23f', '#fff'];
  for (let k = 0; k < n; k++) {
    const p = document.createElement('span'); p.className = 'conf';
    p.style.background = cols[k % 4]; card.appendChild(p);
    const a = Math.random() * 6.28, d = 60 + Math.random() * 110;
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d - 40) + 'px) rotate(' + Math.random() * 720 + 'deg)', opacity: 0 }], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
function fx(card, kind, mult) {
  const g = $('#cGlitch');
  if (kind === 'win') {
    card.classList.add('winfx'); setTimeout(() => card.classList.remove('winfx'), 1400);
    if (!RM) burst(card, mult >= 15 ? 45 : 18);
    if (mult >= 50) { const j = document.createElement('div'); j.className = 'jack'; j.textContent = 'JACKPOT'; card.appendChild(j); setTimeout(() => j.remove(), 1800); }
  } else if (kind === 'lose') { card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 450); }
  if (kind !== 'push') { g.classList.remove('up', 'down'); void g.offsetWidth; g.classList.add(kind === 'win' ? 'up' : 'down'); }
}
function settle(b, mult, what, card) {
  const win = Math.floor(b * mult);
  S.g += win; S.gam.plays++; S.gam.net += win - b;
  if (win - b > S.gam.big) S.gam.big = win - b;
  if (win === 0 && b >= 100 && S.g < 1) S.gam.broke = 1;
  if (win > b) { say(what + ' You win ' + fmt(win - b) + ' glitches!', 'win'); beep(900, 0.25, 0.05); fx(card, 'win', mult); }
  else if (win === b) { say(what + ' You get your bet back.', ''); fx(card, 'push'); }
  else { say(what + ' You lose ' + fmt(b) + ' glitches.', 'lose'); beep(180, 0.25, 0.05); fx(card, 'lose'); }
}
function flip(call) {
  const b = stake(); if (!b) return;
  busy = true; lock(true); say('Flipping...', '');
  const heads = Math.random() < 0.5, c = $('#coin'), end = heads ? 0 : 180;
  const a = c.animate([{ transform: 'translateY(0) rotateY(0deg)' }, { transform: 'translateY(-70px) rotateY(' + (900 + end / 2) + 'deg)', offset: 0.5 }, { transform: 'translateY(0) rotateY(' + (1800 + end) + 'deg)' }], { duration: dur(1300), easing: 'ease-in-out' });
  a.onfinish = () => {
    c.style.transform = 'rotateY(' + end + 'deg)'; busy = false; lock(false); beep(500, 0.08);
    settle(b, (heads ? 'h' : 't') === call ? 2 : 0, 'It landed ' + (heads ? 'heads' : 'tails') + '.', c.closest('.gcard'));
  };
}
function spin() {
  const b = stake(); if (!b) return;
  busy = true; lock(true); say('Spinning...', '');
  const reels = [...$('#slotOut').children], r = [pick(), pick(), pick()], card = $('#slotOut').closest('.gcard');
  reels.forEach(el => el.classList.remove('hit'));
  reels.forEach((el, i) => {
    el.classList.add('spinning');
    const t = setInterval(() => el.textContent = pick(), 70);
    setTimeout(() => {
      clearInterval(t); el.classList.remove('spinning'); el.textContent = r[i]; beep(300 + i * 120, 0.06);
      el.animate([{ transform: 'translateY(-16px)' }, { transform: 'translateY(0)' }], { duration: 200 });
      if (i === 2) finish();
    }, dur(700 + i * 450));
  });
  function finish() {
    const same = new Set(r).size; let mult = 0, what = 'No match.';
    if (same === 1) { mult = r[0] === '7️⃣' ? 50 : 15; what = r[0] === '7️⃣' ? 'JACKPOT! Triple 7!' : 'Three of a kind!'; if (r[0] === '7️⃣') S.gam.jackpots++; }
    else if (same === 2) { mult = 1; what = 'A pair.'; }
    if (mult) reels.forEach((el, i) => { if (r.filter(x => x === r[i]).length > 1) el.classList.add('hit'); });
    busy = false; lock(false); settle(b, mult, what, card);
  }
}
function roll() {
  const b = stake(); if (!b) return;
  busy = true; lock(true); say('Rolling...', '');
  const chance = +$('#chance').value, r = Math.random() * 100, out = $('#diceOut'), mark = $('#dmark');
  out.className = 'gout tumble';
  const t = setInterval(() => out.textContent = (Math.random() * 100).toFixed(2), 50);
  mark.style.transition = 'left ' + dur(1100) + 'ms cubic-bezier(.2,.8,.2,1)'; mark.style.left = r + '%';
  setTimeout(() => {
    clearInterval(t); out.textContent = r.toFixed(2); out.className = 'gout ' + (r < chance ? 'ok' : 'bad'); beep(420, 0.08);
    busy = false; lock(false);
    settle(b, r < chance ? 97 / chance : 0, 'You rolled ' + r.toFixed(2) + ' (needed under ' + chance + ').', out.closest('.gcard'));
  }, dur(1100));
}
$('#heads').onclick = () => flip('h');
$('#tails').onclick = () => flip('t');
$('#spin').onclick = spin;
$('#roll').onclick = roll;
$('#chance').oninput = () => { const c = +$('#chance').value; $('#chanceV').textContent = c; $('#payV').textContent = (97 / c).toFixed(2); $('#dzone').style.width = c + '%'; $('#roll').textContent = 'Roll under ' + c; };
document.querySelectorAll('[data-b]').forEach(x => x.onclick = () => {
  const b = bet(), m = x.dataset.b;
  $('#bet').value = m === 'min' ? 1 : m === 'half' ? Math.max(1, Math.floor(b / 2)) : m === 'dbl' ? Math.min(Math.floor(S.g), b * 2) : Math.floor(S.g);
});
$('#casinoBtn').onclick = () => { $('.game').hidden = true; $('#casino').hidden = false; say('Place a bet and pick a game.', ''); };
$('#backBtn').onclick = () => { $('.game').hidden = false; $('#casino').hidden = true; };

// ---------- main loop ----------
let last = Date.now();
setInterval(() => {
  const now = Date.now(), dt = Math.min((now - last) / 1000, 5); last = now;
  add(gps() * dt);
  if (now > bugAt) { spawnBug(); bugAt = now + (60e3 + Math.random() * 90e3) / (S.perk.magnet ? 2 : 1); }
  render();
}, 100);
setInterval(save, 10e3);
addEventListener('beforeunload', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

// ---------- start ----------
if (load()) {
  const away = Math.min((Date.now() - S.t) / 1000, 8 * 3600);
  if (away > 60 && baseGps() > 0) {
    const gain = baseGps() * away * (S.perk.away ? 1 : 0.5); add(gain);
    setTimeout(() => toast('Welcome back!', 'While you were away (' + time(away) + ') you made ' + fmt(gain) + ' glitches.'), 400);
  }
}
render();
