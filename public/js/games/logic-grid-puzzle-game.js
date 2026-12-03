(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  /* Logic Grid Detective: read the clues, stamp X and check marks on the grid and solve who has what.
     Every case is made fresh and checked so it has exactly one answer. */
  var NS = 'http://www.w3.org/2000/svg';
  var PEOPLE = [
    { n: 'Fern', a: 'fox', c: '#f08a3c', e: '#fff' },
    { n: 'Ollie', a: 'owl', c: '#9a7be0', e: '#fff' },
    { n: 'Bruno', a: 'bear', c: '#a8743f', e: '#e7c9a0' },
    { n: 'Rosie', a: 'rabbit', c: '#e9a7c3', e: '#fff' },
    { n: 'Mia', a: 'cat', c: '#8fa3b5', e: '#fff' },
  ];
  var CASES = [
    { t: 'The Bake Sale Mix-up', s: 'The labels fell off the bake sale treats. Who baked what?', has: 'baked', not: 'did not bake', by: 'was baked by',
      it: [['pie', '🥧'], ['cupcake', '🧁'], ['cookie', '🍪'], ['bread', '🍞'], ['donut', '🍩']] },
    { t: 'The Lunchbox Puzzle', s: 'Every lunchbox has one fruit inside, and nobody wrote names on them.', has: 'packed', not: 'did not pack', by: 'was packed by',
      it: [['apple', '🍎'], ['banana', '🍌'], ['grapes', '🍇'], ['pear', '🍐'], ['cherries', '🍒']] },
    { t: 'The Band Practice', s: 'The band is ready to play, but who plays which instrument?', has: 'plays', not: 'does not play', by: 'is played by',
      it: [['drum', '🥁'], ['guitar', '🎸'], ['trumpet', '🎺'], ['violin', '🎻'], ['piano', '🎹']] },
    { t: 'The Garden Show', s: 'Each friend grew one prize flower. The judges need to know whose is whose.', has: 'grew', not: 'did not grow', by: 'was grown by',
      it: [['sunflower', '🌻'], ['tulip', '🌷'], ['rose', '🌹'], ['cactus', '🌵'], ['daisy', '🌼']] },
    { t: 'The Sports Day Bags', s: 'The balls rolled out of the sports bags. Whose ball is whose?', has: 'brought', not: 'did not bring', by: 'was brought by',
      it: [['soccer ball', '⚽'], ['basketball', '🏀'], ['tennis ball', '🎾'], ['baseball', '⚾'], ['volleyball', '🏐']] },
    { t: 'The Kite Festival', s: 'The kites are flying high. Who is holding each string?', has: 'flies', not: 'does not fly', by: 'is flown by',
      it: [['red kite', '#e0574a'], ['blue kite', '#3f86d6'], ['green kite', '#5cb85c'], ['yellow kite', '#f2c230'], ['purple kite', '#9a5fd0']] },
  ];
  var LV = {
    rookie: { n: 3, cases: 3, types: ['no', 'no', 'either', 'yes'], maxYes: 1 },
    detective: { n: 4, cases: 3, types: ['no', 'either', 'either', 'byEither', 'neither'], maxYes: 0 },
    chief: { n: 5, cases: 3, types: ['either', 'byEither', 'neither', 'neither', 'no'], maxYes: 0 },
  };
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var f, cfg, done, cs, P, I, sol, clues, marks, auto, tool, busy, grid, cells, clueEls, dog, board, caseOrder, idleT;

  function E(t, a, k) { return GK.el(t, a, k); }

  /* ---------- Art ---------- */
  function face(p, size) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 60 60'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('aria-hidden', 'true');
    var c = p.c, k = '#2a2522', ears = '';
    if (p.a === 'fox') ears = '<path d="M10 24 L12 4 L26 16 Z M50 24 L48 4 L34 16 Z" fill="' + c + '" stroke="' + k + '" stroke-width="3" stroke-linejoin="round"/>';
    if (p.a === 'cat') ears = '<path d="M11 24 L14 6 L27 16 Z M49 24 L46 6 L33 16 Z" fill="' + c + '" stroke="' + k + '" stroke-width="3" stroke-linejoin="round"/><path d="M15 12 L17 20 M45 12 L43 20" stroke="#f5b5c5" stroke-width="3"/>';
    if (p.a === 'bear') ears = '<circle cx="13" cy="14" r="8" fill="' + c + '" stroke="' + k + '" stroke-width="3"/><circle cx="47" cy="14" r="8" fill="' + c + '" stroke="' + k + '" stroke-width="3"/>';
    if (p.a === 'rabbit') ears = '<ellipse cx="20" cy="10" rx="6" ry="14" fill="' + c + '" stroke="' + k + '" stroke-width="3"/><ellipse cx="40" cy="10" rx="6" ry="14" fill="' + c + '" stroke="' + k + '" stroke-width="3"/><ellipse cx="20" cy="10" rx="2.5" ry="9" fill="#fff"/><ellipse cx="40" cy="10" rx="2.5" ry="9" fill="#fff"/>';
    if (p.a === 'owl') ears = '<path d="M12 18 L10 6 L22 12 Z M48 18 L50 6 L38 12 Z" fill="' + c + '" stroke="' + k + '" stroke-width="3" stroke-linejoin="round"/>';
    var muzzle = p.a === 'owl'
      ? '<circle cx="22" cy="32" r="9" fill="#fff" stroke="' + k + '" stroke-width="2.5"/><circle cx="38" cy="32" r="9" fill="#fff" stroke="' + k + '" stroke-width="2.5"/><circle cx="22" cy="32" r="4" fill="' + k + '"/><circle cx="38" cy="32" r="4" fill="' + k + '"/><path d="M27 40 L30 46 L33 40 Z" fill="#f2c230" stroke="' + k + '" stroke-width="2" stroke-linejoin="round"/>'
      : '<ellipse cx="30" cy="42" rx="12" ry="9" fill="' + p.e + '"/><circle cx="22" cy="31" r="3.4" fill="' + k + '"/><circle cx="38" cy="31" r="3.4" fill="' + k + '"/><ellipse cx="30" cy="38" rx="4" ry="3" fill="' + k + '"/><path d="M25 44 Q30 48 35 44" fill="none" stroke="' + k + '" stroke-width="2.2" stroke-linecap="round"/>';
    s.innerHTML = ears + '<circle cx="30" cy="34" r="20" fill="' + c + '" stroke="' + k + '" stroke-width="3"/>' + muzzle +
      '<circle cx="15" cy="40" r="3.5" fill="#f59a9a" opacity=".7"/><circle cx="45" cy="40" r="3.5" fill="#f59a9a" opacity=".7"/>';
    return s;
  }
  function icon(it) {
    if (it[1].charAt(0) === '#') {
      var s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', '0 0 40 44'); s.setAttribute('width', 30); s.setAttribute('height', 33); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<path d="M20 2 L36 18 L20 34 L4 18 Z" fill="' + it[1] + '" stroke="#2a2522" stroke-width="3" stroke-linejoin="round"/><path d="M20 2 V34 M4 18 H36" stroke="#2a2522" stroke-width="1.5"/><path d="M20 34 Q14 38 20 40 Q26 42 20 44" fill="none" stroke="#2a2522" stroke-width="2"/>';
      return s;
    }
    return E('span', { class: 'gk-lg-emo', 'aria-hidden': 'true', text: it[1] });
  }
  function dogSvg() {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('class', 'gk-lg-dog'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<g class="gk-lg-dogbody">' +
      '<path class="gk-lg-tail" d="M84 92 Q104 84 102 66" fill="none" stroke="#2a2522" stroke-width="9" stroke-linecap="round"/><path class="gk-lg-tail" d="M84 92 Q104 84 102 66" fill="none" stroke="#d99a4e" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="62" cy="96" rx="28" ry="20" fill="#d99a4e" stroke="#2a2522" stroke-width="3.5"/>' +
      '<ellipse cx="62" cy="100" rx="14" ry="12" fill="#fff4e0"/>' +
      '<path d="M26 34 Q12 44 18 70 Q30 70 34 50 Z" fill="#7a4a22" stroke="#2a2522" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M82 34 Q96 44 90 70 Q78 70 74 50 Z" fill="#7a4a22" stroke="#2a2522" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<ellipse cx="54" cy="50" rx="27" ry="25" fill="#d99a4e" stroke="#2a2522" stroke-width="3.5"/>' +
      '<ellipse cx="54" cy="62" rx="15" ry="11" fill="#fff4e0"/>' +
      '<g class="gk-lg-eyes"><circle cx="44" cy="46" r="4.2" fill="#2a2522"/><circle cx="64" cy="46" r="4.2" fill="#2a2522"/><circle cx="45.5" cy="44.5" r="1.4" fill="#fff"/><circle cx="65.5" cy="44.5" r="1.4" fill="#fff"/></g>' +
      '<ellipse cx="54" cy="56" rx="5" ry="3.6" fill="#2a2522"/><path d="M48 63 Q54 68 60 63" fill="none" stroke="#2a2522" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M26 30 Q54 6 82 30 Z" fill="#3f8f5a" stroke="#2a2522" stroke-width="3.5" stroke-linejoin="round"/><path d="M76 28 Q92 26 96 32 Q86 34 78 32 Z" fill="#3f8f5a" stroke="#2a2522" stroke-width="3" stroke-linejoin="round"/>' +
      '<g class="gk-lg-glass"><line x1="96" y1="102" x2="108" y2="116" stroke="#6b4a2b" stroke-width="6" stroke-linecap="round"/><circle cx="88" cy="92" r="13" fill="#e6f4ff" fill-opacity=".7" stroke="#2a2522" stroke-width="4"/><path d="M82 87 Q86 83 91 84" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
      '</g><text class="gk-lg-zz" x="86" y="22" font-size="18" font-weight="800" fill="#2f5d8a">z z</text>';
    return s;
  }
  function deskSvg() {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 800 200'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); s.setAttribute('class', 'gk-lg-bg'); s.setAttribute('aria-hidden', 'true');
    var w = '';
    for (var i = 0; i < 14; i++) w += '<rect x="' + (470 + (i % 7) * 22) + '" y="' + (70 + Math.floor(i / 7) * 34) + '" width="10" height="16" fill="' + (i % 3 ? '#ffe17a' : '#3a4a78') + '"/>';
    s.innerHTML = '<rect width="800" height="200" fill="#f3e3c8"/>' +
      '<g opacity=".25" fill="#c9a77a">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<rect x="' + i * 80 + '" y="0" width="4" height="200"/>'; }).join('') + '</g>' +
      '<rect x="440" y="24" width="200" height="130" rx="8" fill="#26315a" stroke="#6b4a2b" stroke-width="10"/>' +
      '<circle cx="600" cy="54" r="14" fill="#fff8d8"/><circle cx="607" cy="49" r="12" fill="#26315a"/>' +
      '<g fill="#fff8d8"><circle cx="470" cy="44" r="2"/><circle cx="520" cy="36" r="1.6"/><circle cx="560" cy="58" r="1.8"/></g>' +
      '<rect x="460" y="60" width="160" height="94" fill="#1c2546"/>' + w +
      '<path d="M540 24 V154 M440 89 H640" stroke="#6b4a2b" stroke-width="6"/>' +
      '<rect x="0" y="160" width="800" height="40" fill="#8a5a22"/><rect x="0" y="160" width="800" height="7" fill="#a87436"/>' +
      '<g transform="translate(380 120)"><rect x="-8" y="0" width="34" height="40" rx="4" fill="#e0574a" stroke="#2a2522" stroke-width="3"/><path d="M26 10 Q40 14 26 28" fill="none" stroke="#2a2522" stroke-width="3"/><path d="M0 -6 Q4 -14 0 -20 M12 -6 Q16 -14 12 -22" stroke="#bbb" stroke-width="2.5" fill="none"/></g>';
    return s;
  }

  /* ---------- Puzzle maker ---------- */
  function perms(n) {
    var out = [];
    var base = []; for (var i = 0; i < n; i++) base.push(i);
    (function go(a, rest) { if (!rest.length) { out.push(a); return; } rest.forEach(function (x, j) { go(a.concat([x]), rest.slice(0, j).concat(rest.slice(j + 1))); }); })([], base);
    return out;
  }
  function holds(c, pm) {
    if (c.t === 'yes') return pm[c.p] === c.x;
    if (c.t === 'no') return pm[c.p] !== c.x;
    if (c.t === 'either') return pm[c.p] === c.x || pm[c.p] === c.y;
    if (c.t === 'neither') return pm[c.p] !== c.x && pm[c.q] !== c.x;
    if (c.t === 'byEither') return pm[c.p] === c.x || pm[c.q] === c.x;
  }
  function candidates(n, s, types) {
    var out = [], p, q, x;
    for (p = 0; p < n; p++) for (x = 0; x < n; x++) {
      if (types.indexOf('yes') >= 0 && s[p] === x) out.push({ t: 'yes', p: p, x: x });
      if (s[p] !== x) {
        out.push({ t: 'no', p: p, x: x });
        if (s[p] !== x) out.push(Math.random() < .5 ? { t: 'either', p: p, x: s[p], y: x } : { t: 'either', p: p, x: x, y: s[p] });
      }
    }
    for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) for (x = 0; x < n; x++) {
      if (s[p] !== x && s[q] !== x) out.push({ t: 'neither', p: p, q: q, x: x });
      if (s[p] === x || s[q] === x) out.push(Math.random() < .5 ? { t: 'byEither', x: x, p: p, q: q } : { t: 'byEither', x: x, p: q, q: p });
    }
    return out.filter(function (c) { return types.indexOf(c.t) >= 0; });
  }
  function makeCase(n) {
    var all = perms(n), best = null;
    for (var tries = 0; tries < 40; tries++) {
      var s = GK.shuffle(all[0]), cand = candidates(n, s, cfg.types);
      cand.forEach(function (c) { var w = cfg.types.filter(function (t) { return t === c.t; }).length; c.k = Math.random() * w; });
      cand.sort(function (a, b) { return b.k - a.k; });
      var left = all, cl = [], used = { yes: 0, no: 0, either: 0, neither: 0, byEither: 0 }, cap = n === 5 ? 3 : 2;
      for (var pass = 0; pass < 2; pass++) for (var i = 0; i < cand.length && left.length > 1; i++) {
        var c = cand[i];
        if (cl.indexOf(c) >= 0 || (c.t === 'yes' && used.yes >= cfg.maxYes) || (pass === 0 && used[c.t] >= cap)) continue;
        var nl = left.filter(function (pm) { return holds(c, pm); });
        if (nl.length < left.length) { left = nl; cl.push(c); used[c.t]++; }
      }
      if (left.length !== 1) continue;
      GK.shuffle(cl.map(function (_, i) { return i; })).forEach(function (i) {
        var trial = cl.filter(function (c, j) { return j !== i && c; });
        var ok = all.filter(function (pm) { return trial.every(function (c) { return holds(c, pm); }); }).length === 1;
        if (ok) cl[i] = null;
      });
      cl = cl.filter(Boolean);
      if (!best || cl.length < best.cl.length) best = { s: s, cl: cl };
      if (cl.length <= n + 1) break;
    }
    return best;
  }
  function clueText(c) {
    var N = function (i) { return P[i].n; }, T = function (i) { return 'the ' + I[i][0]; };
    if (c.t === 'yes') return N(c.p) + ' ' + cs.has + ' ' + T(c.x) + '.';
    if (c.t === 'no') return N(c.p) + ' ' + cs.not + ' ' + T(c.x) + '.';
    if (c.t === 'either') return N(c.p) + ' ' + cs.has + ' ' + T(c.x) + ' or ' + T(c.y) + '.';
    if (c.t === 'neither') return 'Neither ' + N(c.p) + ' nor ' + N(c.q) + ' ' + cs.has + ' ' + T(c.x) + '.';
    var t = T(c.x); return t.charAt(0).toUpperCase() + t.slice(1) + ' ' + cs.by + ' ' + N(c.p) + ' or ' + N(c.q) + '.';
  }
  /* does clue c, on its own, say cell (p, x) must be X ('n') or check ('y')? */
  function forced(c, p, x) {
    if (c.t === 'yes') return c.p === p && c.x === x ? 'y' : (c.p === p || c.x === x) ? 'n' : null;
    if (c.t === 'no') return c.p === p && c.x === x ? 'n' : null;
    if (c.t === 'either') return c.p === p && x !== c.x && x !== c.y ? 'n' : null;
    if (c.t === 'neither') return (c.p === p || c.q === p) && c.x === x ? 'n' : null;
    if (c.t === 'byEither') return c.x === x && p !== c.p && p !== c.q ? 'n' : null;
    return null;
  }

  /* ---------- Grid ---------- */
  function setMark(p, x, m, isAuto) {
    marks[p][x] = m; auto[p][x] = !!isAuto;
    var b = cells[p][x];
    b.className = 'gk-lg-cell' + (m === 'y' ? ' y' : m === 'n' ? ' n' : '') + (isAuto ? ' auto' : '');
    b.textContent = m === 'y' ? '✓' : m === 'n' ? '✗' : '';
    b.setAttribute('aria-label', P[p].n + ', ' + I[x][0] + ': ' + (m === 'y' ? 'yes' : m === 'n' ? 'no' : 'not marked'));
    if (m && !still) { b.classList.add('stamp'); }
  }
  function tapCell(p, x) {
    if (busy) return;
    wake();
    var cur = marks[p][x], b = cells[p][x];
    if (cur === tool && !auto[p][x]) { setMark(p, x, '', false); GK.sfx.flip(); recalcAuto(); f.say('Mark wiped off.'); return; }
    if (tool === 'y') {
      for (var k = 0; k < cfg.n; k++) {
        if (k !== x && marks[p][k] === 'y') return nope(b, P[p].n + ' already has a check. Each friend has just one ' + kind() + '.');
        if (k !== p && marks[k][x] === 'y') return nope(b, P[k].n + ' already has the ' + I[x][0] + '. Only one friend can have it.');
      }
    }
    for (var i = 0; i < clues.length; i++) {
      var fo = forced(clues[i], p, x);
      if (fo && fo !== tool) { clueEls[i].classList.remove('gk-lg-glow'); void clueEls[i].offsetWidth; clueEls[i].classList.add('gk-lg-glow'); return nope(b, 'Look at clue ' + (i + 1) + ': ' + clueText(clues[i])); }
    }
    GK.sfx.tap(); setTimeout(GK.sfx.pop, 60);
    setMark(p, x, tool, false);
    if (tool === 'y') {
      for (k = 0; k < cfg.n; k++) { if (k !== x && !marks[p][k]) setMark(p, k, 'n', true); if (k !== p && !marks[k][x]) setMark(k, x, 'n', true); }
      f.say('Check! ' + P[p].n + ' ' + cs.has + ' the ' + I[x][0] + '. The rest of that row and column get an X.', 'good');
      dogMood('gk-lg-sniff');
    } else f.say('X stamped: ' + P[p].n + ' ' + cs.not + ' the ' + I[x][0] + '.');
    checkDone();
  }
  function kind() { return cs.t === 'The Kite Festival' ? 'kite' : cs.t === 'The Band Practice' ? 'instrument' : 'item'; }
  function recalcAuto() {
    for (var p = 0; p < cfg.n; p++) for (var x = 0; x < cfg.n; x++) if (auto[p][x]) setMark(p, x, '', false);
    for (p = 0; p < cfg.n; p++) for (x = 0; x < cfg.n; x++) if (marks[p][x] === 'y') {
      for (var k = 0; k < cfg.n; k++) { if (k !== x && !marks[p][k]) setMark(p, k, 'n', true); if (k !== p && !marks[k][x]) setMark(k, x, 'n', true); }
    }
  }
  function nope(b, t) {
    GK.bad(); GK.flash(b, false); dogMood('gk-lg-hmm'); f.say(t, 'bad');
  }
  function rowOf(p) { for (var x = 0; x < cfg.n; x++) if (marks[p][x] === 'y') return x; return -1; }
  function checkDone() {
    var pm = [];
    for (var p = 0; p < cfg.n; p++) { var x = rowOf(p); if (x < 0) return; pm.push(x); }
    for (var i = 0; i < clues.length; i++) if (!holds(clues[i], pm)) {
      clueEls[i].classList.add('gk-lg-glow'); GK.bad(); dogMood('gk-lg-hmm');
      f.say('Every row has a check, but clue ' + (i + 1) + ' does not fit. Wipe a check and try again.', 'bad');
      return;
    }
    solved();
  }
  function hint() {
    if (busy) return;
    wake(); GK.sfx.pop();
    var p, x, i, fo;
    for (i = 0; i < clues.length; i++) for (p = 0; p < cfg.n; p++) for (x = 0; x < cfg.n; x++) {
      fo = forced(clues[i], p, x);
      if (fo && marks[p][x] !== fo && !(fo === 'n' && marks[p][x] === 'n')) {
        if (fo === 'n' && marks[p][x] === 'y') continue;
        point(p, x); clueEls[i].classList.remove('gk-lg-glow'); void clueEls[i].offsetWidth; clueEls[i].classList.add('gk-lg-glow');
        return f.say('Clue ' + (i + 1) + ' tells you ' + P[p].n + (fo === 'y' ? ' ' + cs.has : ' ' + cs.not) + ' the ' + I[x][0] + '. Stamp ' + (fo === 'y' ? 'a check' : 'an X') + ' there.');
      }
    }
    for (p = 0; p < cfg.n; p++) if (rowOf(p) < 0) {
      var open = []; for (x = 0; x < cfg.n; x++) if (marks[p][x] !== 'n') open.push(x);
      if (open.length === 1) { point(p, open[0]); return f.say('Only one empty box is left in ' + P[p].n + '\'s row, so it must be a check.'); }
    }
    for (x = 0; x < cfg.n; x++) {
      var openR = [], has = false;
      for (p = 0; p < cfg.n; p++) { if (marks[p][x] === 'y') has = true; if (marks[p][x] !== 'n') openR.push(p); }
      if (!has && openR.length === 1) { point(openR[0], x); return f.say('Only one friend can still have the ' + I[x][0] + '. Stamp a check there.'); }
    }
    for (p = 0; p < cfg.n; p++) if (rowOf(p) !== sol[p]) { point(p, sol[p]); return f.say('Detective tip: think about what ' + P[p].n + ' ' + cs.has + '. The glowing box is the answer.'); }
  }
  function point(p, x) { var b = cells[p][x]; b.classList.remove('gk-lg-point'); void b.offsetWidth; b.classList.add('gk-lg-point'); }

  /* ---------- Story ---------- */
  function dogMood(cls) {
    dog.classList.remove('gk-lg-sniff', 'gk-lg-hmm', 'gk-lg-yay', 'gk-lg-sleep'); void dog.getBoundingClientRect();
    if (cls) dog.classList.add(cls);
  }
  function wake() {
    if (dog.classList.contains('gk-lg-sleep')) { dog.classList.remove('gk-lg-sleep'); f.say('Detective Biscuit wakes up. Back to the case!'); }
    clearTimeout(idleT); idleT = setTimeout(function () { if (!busy) dogMood('gk-lg-sleep'); }, 20000);
  }
  function solved() {
    busy = true; done++;
    GK.good(grid); dogMood('gk-lg-yay');
    var st = E('div', { class: 'gk-lg-solved', 'aria-hidden': 'true', text: 'SOLVED' });
    grid.parentNode.appendChild(st);
    setTimeout(GK.sfx.coin, 300);
    var pin = board.children[done - 1]; if (pin) { pin.classList.add('on'); pin.innerHTML = ''; pin.appendChild(icon(I[sol[0]])); }
    f.progress(done, cfg.cases);
    var who = P.map(function (p, i) { return p.n + ': ' + I[sol[i]][0]; }).join(', ');
    f.say('Case closed! ' + who + '.', 'good');
    setTimeout(function () { if (done >= cfg.cases) end(); else newCase(); }, 2000);
  }
  function end() {
    var lv = f.level, names = { rookie: 'Rookie', detective: 'Detective', chief: 'Chief Detective' };
    GK.finish(f, { title: names[lv] + ' badge earned!', text: 'You cracked ' + cfg.cases + ' cases on ' + cfg.n + ' by ' + cfg.n + ' grids using only the clues. Biscuit is very proud.', sheet: root.dataset.sheet, onReplay: start });
    var box = f.area.querySelector('.gk-end');
    var badge = E('div', { class: 'gk-lg-badge', 'aria-hidden': 'true' }, [dogSvg(), E('span', { text: names[lv] })]);
    box.insertBefore(badge, box.querySelector('h2'));
  }

  /* ---------- Build ---------- */
  function newCase() {
    var n = cfg.n;
    cs = CASES[caseOrder[done % CASES.length]];
    P = GK.shuffle(PEOPLE).slice(0, n);
    I = cs.it.slice(0, n);
    var made = makeCase(n);
    sol = made.s; clues = GK.shuffle(made.cl);
    marks = []; auto = []; cells = [];
    var wrapEl = f.area.querySelector('.gk-lg-work');
    wrapEl.innerHTML = '';
    var file = E('div', { class: 'gk-lg-file' }, [
      E('p', { class: 'gk-lg-case', text: 'Case ' + (done + 1) + ' of ' + cfg.cases }),
      E('h3', { text: cs.t }),
      E('p', { class: 'gk-lg-story', text: cs.s + ' Each friend has exactly one, and no two have the same.' }),
    ]);
    var list = E('ol', { class: 'gk-lg-clues' });
    clueEls = clues.map(function (c, i) {
      var li = E('li', {}, [E('button', { type: 'button', class: 'gk-lg-clue', 'aria-pressed': 'false', text: clueText(c) })]);
      var b = li.firstChild;
      b.addEventListener('click', function () { var on = !b.classList.contains('used'); b.classList.toggle('used', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); GK.sfx.scratch(); wake(); });
      list.appendChild(li); return b;
    });
    file.appendChild(list);
    file.appendChild(E('p', { class: 'gk-lg-tip', text: 'Tap a clue to cross it off when you have used it.' }));
    var g = E('div', { class: 'gk-lg-grid', role: 'grid', 'aria-label': 'Logic grid' });
    g.style.setProperty('--n', n);
    g.appendChild(E('div', { class: 'gk-lg-corner', 'aria-hidden': 'true' }));
    I.forEach(function (it) { g.appendChild(E('div', { class: 'gk-lg-head', role: 'columnheader' }, [icon(it), E('span', { text: it[0] })])); });
    P.forEach(function (p, pi) {
      marks.push([]); auto.push([]); cells.push([]);
      g.appendChild(E('div', { class: 'gk-lg-who', role: 'rowheader' }, [face(p, 34), E('span', { text: p.n })]));
      I.forEach(function (it, xi) {
        marks[pi].push(''); auto[pi].push(false);
        var b = E('button', { type: 'button', class: 'gk-lg-cell', 'aria-label': p.n + ', ' + it[0] + ': not marked' });
        b.addEventListener('click', function () { tapCell(pi, xi); });
        b.addEventListener('animationend', function () { b.classList.remove('stamp', 'gk-lg-point'); });
        cells[pi].push(b); g.appendChild(b);
      });
    });
    grid = g;
    var gw = E('div', { class: 'gk-lg-gridwrap' }, [g]);
    wrapEl.appendChild(file); wrapEl.appendChild(gw);
    wrapEl.classList.remove('gk-lg-in'); void wrapEl.offsetWidth; wrapEl.classList.add('gk-lg-in');
    busy = false;
    f.say(done === 0 && f.level === 'rookie' ? 'Pick a stamp, then tap a box. X means no, a check means yes.' : 'New case! Read every clue first.');
  }
  function setTool(t, bx, by) {
    tool = t; bx.classList.toggle('on', t === 'n'); by.classList.toggle('on', t === 'y');
    bx.setAttribute('aria-pressed', t === 'n' ? 'true' : 'false'); by.setAttribute('aria-pressed', t === 'y' ? 'true' : 'false');
    GK.sfx.pop();
  }
  function start() {
    cfg = LV[f.level]; done = 0; busy = true; tool = 'n';
    caseOrder = GK.shuffle([0, 1, 2, 3, 4, 5]);
    f.progress(0, cfg.cases);
    f.area.innerHTML = '';
    var top = E('div', { class: 'gk-lg-office' });
    top.appendChild(deskSvg());
    dog = E('div', { class: 'gk-lg-dogwrap' }, [dogSvg()]);
    board = E('div', { class: 'gk-lg-board', 'aria-label': 'Solved cases' });
    for (var i = 0; i < cfg.cases; i++) board.appendChild(E('span', { class: 'gk-lg-pin', text: '?' }));
    top.appendChild(dog);
    top.appendChild(E('div', { class: 'gk-lg-boardwrap' }, [E('span', { class: 'gk-lg-boardlbl', text: 'Case board' }), board]));
    var bx = E('button', { type: 'button', class: 'gk-lg-tool on', 'aria-pressed': 'true', html: '<b>✗</b> No stamp' });
    var by = E('button', { type: 'button', class: 'gk-lg-tool', 'aria-pressed': 'false', html: '<b>✓</b> Yes stamp' });
    var hb = E('button', { type: 'button', class: 'gk-lg-tool gk-lg-hint', html: '<span aria-hidden="true">🔍</span> Hint' });
    bx.addEventListener('click', function () { setTool('n', bx, by); });
    by.addEventListener('click', function () { setTool('y', bx, by); });
    hb.addEventListener('click', hint);
    f.area.appendChild(top);
    f.area.appendChild(E('div', { class: 'gk-lg-tools' }, [bx, by, hb]));
    f.area.appendChild(E('div', { class: 'gk-lg-work' }));
    newCase();
    wake();
  }

  f = GK.frame({ root: root, rounds: 3, levels: [
    { key: 'rookie', label: 'Rookie 3x3' }, { key: 'detective', label: 'Detective 4x4' }, { key: 'chief', label: 'Chief 5x5' }
  ], onLevel: start });
  GK.solve = function () {
    if (busy) return;
    for (var p = 0; p < cfg.n; p++) if (rowOf(p) !== sol[p]) {
      var x = sol[p], k;
      for (k = 0; k < cfg.n; k++) { setMark(p, k, '', false); setMark(k, x, '', false); }
      recalcAuto();
      var keep = tool; tool = 'y'; tapCell(p, x); tool = keep;
      return;
    }
  };
  start();
})();
