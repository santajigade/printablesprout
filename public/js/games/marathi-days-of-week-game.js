/* Tara's Sky Week: a Marathi days of the week game for ages 6 to 8.
   Each Marathi day name starts with the name of a sky friend: रवि (Sun) in रविवार,
   सोम (Moon) in सोमवार and so on. Aim Tara the bush baby's telescope at the right one.
   Spellings checked in two sources in the run. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'meet', label: '1 Meet the sky' },
    { key: 'dark', label: '2 Dark sky' },
    { key: 'next', label: '3 Next day' },
  ];
  var ROUNDS = { meet: 7, dark: 8, next: 8 };
  var DAYS = [
    { m: 'रविवार', r: 'रवि', tr: 'Ravivar', en: 'Sunday', b: 'Sun', t: 'the Sun' },
    { m: 'सोमवार', r: 'सोम', tr: 'Somvar', en: 'Monday', b: 'Moon', t: 'the Moon' },
    { m: 'मंगळवार', r: 'मंगळ', tr: 'Mangalvar', en: 'Tuesday', b: 'Mars', t: 'the planet Mars' },
    { m: 'बुधवार', r: 'बुध', tr: 'Budhvar', en: 'Wednesday', b: 'Mercury', t: 'the planet Mercury' },
    { m: 'गुरुवार', r: 'गुरु', tr: 'Guruvar', en: 'Thursday', b: 'Jupiter', t: 'the planet Jupiter' },
    { m: 'शुक्रवार', r: 'शुक्र', tr: 'Shukravar', en: 'Friday', b: 'Venus', t: 'the planet Venus' },
    { m: 'शनिवार', r: 'शनि', tr: 'Shanivar', en: 'Saturday', b: 'Saturn', t: 'the planet Saturn' },
  ];
  var SLOTS = [-70, -47, -23, 0, 23, 47, 70];
  var PX = 400, PY = 520;

  var f, lv, round, target, pos, ang = 0, busy, tok = 0, svg, scope, beam, card, tara, journal, found, last, q;

  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 500) : ms); }
  function slotXY(i) { var a = SLOTS[i] * Math.PI / 180; return { x: PX + 335 * Math.sin(a), y: PY - 300 * Math.cos(a) }; }

  /* ---------- art ---------- */
  function face(dy, s) {
    s = s || 1;
    return '<g class="gk-md-face" transform="translate(0 ' + dy + ') scale(' + s + ')"><ellipse cx="-10" cy="-4" rx="4" ry="5" fill="#2b2140"/><ellipse cx="10" cy="-4" rx="4" ry="5" fill="#2b2140"/><circle cx="-8.5" cy="-6" r="1.6" fill="#fff"/><circle cx="11.5" cy="-6" r="1.6" fill="#fff"/><path d="M-7 6 q7 7 14 0" fill="none" stroke="#2b2140" stroke-width="3" stroke-linecap="round"/><circle cx="-17" cy="5" r="4" fill="#ff8fa3" opacity=".5"/><circle cx="17" cy="5" r="4" fill="#ff8fa3" opacity=".5"/></g>';
  }
  function body(i) {
    var s = '';
    if (i === 0) { for (var k = 0; k < 12; k++) s += '<path d="M-7 -38 L0 -52 L7 -38z" fill="#ffb21e" transform="rotate(' + k * 30 + ')"/>'; return s + '<circle r="36" fill="#ffd23f" stroke="#f29a1d" stroke-width="4"/>' + face(2); }
    if (i === 1) return '<circle r="33" fill="#eef1f8" stroke="#b9c2d6" stroke-width="4"/><circle cx="-14" cy="-16" r="6" fill="#d7dcea"/><circle cx="16" cy="14" r="8" fill="#d7dcea"/><circle cx="12" cy="-20" r="4" fill="#d7dcea"/>' + face(4);
    if (i === 2) return '<circle r="31" fill="#e0603a" stroke="#a83a20" stroke-width="4"/><path d="M-22 -14 q10 -6 18 0 q-8 8 -18 0z M8 16 q10 -4 16 4 q-10 6 -16 -4z" fill="#b8452a"/>' + face(4);
    if (i === 3) return '<circle r="24" fill="#bdb6ab" stroke="#857d72" stroke-width="4"/><circle cx="-10" cy="-12" r="4" fill="#a39b8f"/><circle cx="12" cy="12" r="3" fill="#a39b8f"/>' + face(3, .8);
    if (i === 4) return '<clipPath id="gk-md-jc"><circle r="42"/></clipPath><circle r="42" fill="#f0c08a"/><g clip-path="url(#gk-md-jc)"><rect x="-44" y="-26" width="88" height="9" fill="#c98a55"/><rect x="-44" y="-6" width="88" height="7" fill="#e3a56b"/><rect x="-44" y="22" width="88" height="10" fill="#c98a55"/></g><ellipse cx="18" cy="24" rx="9" ry="5" fill="#d0603e"/><circle r="42" fill="none" stroke="#a8693a" stroke-width="4"/>' + face(-2);
    if (i === 5) return '<circle r="31" fill="#f8e7a6" stroke="#d7b45a" stroke-width="4"/><path d="M-24 -10 q12 -8 24 0 t22 0 M-20 16 q10 -6 20 0 t18 0" fill="none" stroke="#efcf73" stroke-width="5" stroke-linecap="round"/>' + face(4);
    return '<ellipse rx="58" ry="14" fill="none" stroke="#c9a24a" stroke-width="7" transform="rotate(-14)"/><circle r="29" fill="#eccb72" stroke="#b78f34" stroke-width="4"/>' + face(3) + '<path d="M-56 -3 A58 14 0 0 0 56 3" transform="rotate(-14)" fill="none" stroke="#c9a24a" stroke-width="7"/>';
  }
  function taraSVG() {
    return '<g class="gk-md-tara"><g class="gk-md-bob">' +
      '<path d="M30 10 q60 10 70 -40 q4 -20 -8 -26" fill="none" stroke="#9c7b60" stroke-width="12" stroke-linecap="round"/><path d="M96 -40 l8 6 M92 -24 l10 2 M70 4 l6 8" stroke="#6b513e" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="8" rx="38" ry="44" fill="#b99474" stroke="#6b513e" stroke-width="4"/><ellipse cx="0" cy="18" rx="22" ry="28" fill="#ead6bf"/>' +
      '<g class="gk-md-head"><ellipse cx="-34" cy="-74" rx="20" ry="26" fill="#b99474" stroke="#6b513e" stroke-width="4" transform="rotate(-25 -34 -74)"/><ellipse cx="34" cy="-74" rx="20" ry="26" fill="#b99474" stroke="#6b513e" stroke-width="4" transform="rotate(25 34 -74)"/><ellipse cx="-34" cy="-72" rx="10" ry="15" fill="#f2a7b4" transform="rotate(-25 -34 -72)"/><ellipse cx="34" cy="-72" rx="10" ry="15" fill="#f2a7b4" transform="rotate(25 34 -72)"/>' +
      '<circle cx="0" cy="-40" r="36" fill="#c8a383" stroke="#6b513e" stroke-width="4"/><circle cx="-15" cy="-44" r="15" fill="#fff8e8" stroke="#6b513e" stroke-width="3"/><circle cx="15" cy="-44" r="15" fill="#fff8e8" stroke="#6b513e" stroke-width="3"/>' +
      '<g class="gk-md-eyes"><circle cx="-13" cy="-43" r="10" fill="#2b2140"/><circle cx="17" cy="-43" r="10" fill="#2b2140"/><circle cx="-9" cy="-47" r="3.5" fill="#fff"/><circle cx="21" cy="-47" r="3.5" fill="#fff"/></g>' +
      '<ellipse cx="1" cy="-24" rx="5" ry="3.5" fill="#5a3a2a"/><path d="M-6 -17 q7 6 14 0" fill="none" stroke="#5a3a2a" stroke-width="3" stroke-linecap="round"/></g>' +
      '<ellipse cx="-26" cy="48" rx="14" ry="8" fill="#b99474" stroke="#6b513e" stroke-width="3"/><ellipse cx="26" cy="48" rx="14" ry="8" fill="#b99474" stroke="#6b513e" stroke-width="3"/>' +
      '</g></g>';
  }
  function stars() {
    var s = '', seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 60; i++) { var x = rnd() * 800, y = rnd() * 420, r = rnd() * 1.8 + .6; s += '<circle class="gk-md-tw" style="animation-delay:' + (rnd() * 3).toFixed(2) + 's" cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + r.toFixed(1) + '" fill="#fff"/>'; }
    return s;
  }
  function scene() {
    var w = GK.el('div', { class: 'gk-md-world' });
    var pl = '';
    for (var k = 0; k < 7; k++) {
      var i = pos[k], p = slotXY(k), d = DAYS[i];
      var lab = lv === 'dark' ? '' : '<text class="gk-md-lab" y="62">' + d.r + (lv === 'meet' ? ' · ' + d.b : '') + '</text>';
      pl += '<g class="gk-md-pl" data-i="' + i + '" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')"><circle class="gk-md-glow" r="54"/><g class="gk-md-in">' + body(i) + '</g>' + lab + '</g>';
    }
    w.innerHTML = '<svg class="gk-md-scene" viewBox="0 0 800 560" role="img" aria-label="A night sky with the Sun, Moon and five planets in an arc, and Tara the bush baby beside a telescope">' +
      '<defs><linearGradient id="gk-md-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1b4f"/><stop offset=".7" stop-color="#3b3a8c"/><stop offset="1" stop-color="#6a58b0"/></linearGradient>' +
      '<linearGradient id="gk-md-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6b0" stop-opacity=".55"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></linearGradient></defs>' +
      '<rect width="800" height="560" fill="url(#gk-md-sky)"/>' + stars() +
      '<path d="M0 470 q120 -40 230 -8 q110 30 200 -10 q120 -46 370 10 V560 H0z" fill="#2c6b55"/><path d="M0 505 q200 -30 400 0 t400 -6 V560 H0z" fill="#3f8a63"/>' +
      '<rect x="160" y="22" width="480" height="96" rx="26" fill="#fff8e8" stroke="#f2b84b" stroke-width="5"/><g class="gk-md-card"></g>' +
      '<polygon class="gk-md-beam" points="-12,-150 12,-150 70,-470 -70,-470" fill="url(#gk-md-beam)"/>' +
      pl +
      '<g class="gk-md-scope"><rect x="-17" y="-150" width="34" height="120" rx="10" fill="#e8f0ff" stroke="#2b2140" stroke-width="5"/><rect x="-23" y="-158" width="46" height="22" rx="8" fill="#5b8def" stroke="#2b2140" stroke-width="5"/><rect x="-14" y="-96" width="28" height="12" fill="#ffd23f"/></g>' +
      '<path d="M372 556 L400 ' + (PY - 6) + ' L428 556" fill="none" stroke="#2b2140" stroke-width="7" stroke-linejoin="round"/><circle cx="' + PX + '" cy="' + PY + '" r="15" fill="#5b8def" stroke="#2b2140" stroke-width="5"/>' +
      '<g transform="translate(180 470) scale(.85)">' + taraSVG() + '</g>' +
      '</svg>';
    svg = w.firstChild; scope = svg.querySelector('.gk-md-scope'); beam = svg.querySelector('.gk-md-beam');
    card = svg.querySelector('.gk-md-card'); tara = svg.querySelector('.gk-md-tara');
    var down = false;
    function aimAt(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var m = svg.getScreenCTM(); if (!m) return; var p = pt.matrixTransform(m.inverse());
      var a = Math.atan2(p.x - PX, PY - p.y) * 180 / Math.PI;
      setAng(Math.max(-80, Math.min(80, a)));
    }
    svg.addEventListener('pointerdown', function (e) { if (busy) return; down = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} aimAt(e); });
    svg.addEventListener('pointermove', function (e) { if (down) aimAt(e); });
    function up() { if (!down) return; down = false; snapTo(nearest()); }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    return w;
  }

  /* ---------- aiming ---------- */
  function nearest() { var b = 0; for (var k = 1; k < 7; k++) if (Math.abs(SLOTS[k] - ang) < Math.abs(SLOTS[b] - ang)) b = k; return b; }
  function setAng(a) {
    ang = a;
    var t = 'rotate(' + a.toFixed(2) + ' ' + PX + ' ' + PY + ') translate(' + PX + ' ' + PY + ')';
    scope.setAttribute('transform', t); beam.setAttribute('transform', t);
    var n = nearest(), on = Math.abs(SLOTS[n] - a) < 9;
    svg.querySelectorAll('.gk-md-pl').forEach(function (g, k) { g.classList.toggle('aim', on && k === n); });
  }
  function snapTo(k, done) {
    var from = ang, to = SLOTS[k], t0 = performance.now(), dur = REDUCED ? 1 : 260;
    if (Math.abs(to - from) > 0.3) GK.sfx.tap();
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur); p = 1 - Math.pow(1 - p, 3);
      setAng(from + (to - from) * p);
      if (p < 1) requestAnimationFrame(step); else if (done) done();
    })(t0);
  }
  function nudge(dir) { if (busy) return; snapTo(Math.max(0, Math.min(6, nearest() + dir))); }

  /* ---------- rounds ---------- */
  function setCard(top, main, sub) {
    card.innerHTML = '<text class="gk-md-top" x="400" y="50">' + top + '</text><text class="gk-md-day" x="400" y="92">' + main + '</text>' + (sub ? '<text class="gk-md-sub" x="400" y="112">' + sub + '</text>' : '');
  }
  function dayHTML(i) { return '<tspan class="gk-md-root">' + DAYS[i].r + '</tspan>वार'; }
  function react(cls) { tara.classList.remove('hop', 'tilt'); void tara.getBoundingClientRect(); tara.classList.add(cls); }

  function newRound() {
    busy = false;
    f.progress(round);
    var i;
    do { i = GK.rand(0, 6); } while (i === last);
    if (lv === 'meet') { i = q[round]; }
    last = i;
    if (lv === 'next') {
      var kinds = [{ k: 1, w: 'the NEXT day' }, { k: -1, w: 'the day BEFORE' }, { k: 2, w: '2 days AFTER' }];
      var kd = round < 3 ? kinds[0] : round < 5 ? kinds[1] : GK.pick(kinds);
      var today = i; target = (today + kd.k + 7) % 7;
      setCard('Today is', dayHTML(today) + ' → ?', 'Aim at the friend for ' + kd.w);
      f.say('Use the week list below. Which day comes ' + (kd.k === -1 ? 'just before ' : kd.k === 2 ? 'two days after ' : 'right after ') + DAYS[today].m + '?');
    } else {
      target = i;
      setCard(lv === 'meet' ? 'Find the sky friend of this day' : 'Dark sky! No name tags. Find the friend of', dayHTML(i), lv === 'meet' ? DAYS[i].tr + ' (' + DAYS[i].en + ')' : '');
      f.say(lv === 'meet' ? 'The first part, ' + DAYS[i].r + ', is a sky friend. Drag to aim the telescope, then tap Look.' : 'Remember who is who. Aim, then tap Look.');
    }
    svg.querySelectorAll('.gk-md-pl').forEach(function (g) { g.classList.remove('yes', 'no'); });
  }

  function look() {
    if (busy) return;
    var k = nearest(), i = pos[k], g = svg.querySelectorAll('.gk-md-pl')[k];
    if (Math.abs(SLOTS[k] - ang) > 0.5) { snapTo(k, look); return; }
    if (i === target) {
      busy = true; GK.good(lookBtn); g.classList.add('yes'); react('hop');
      var d = DAYS[i];
      f.say(lv === 'next' ? 'Yes! ' + d.m + ' (' + d.en + ') is the day of ' + d.r + ', ' + d.t + '.' : 'Yes! ' + d.r + ' is ' + d.t + ', so ' + d.m + ' (' + d.tr + ') is ' + d.en + '.', 'good');
      sticker(i);
      round++;
      later(function () { if (round >= ROUNDS[lv]) end(); else newRound(); }, 1500);
    } else {
      GK.bad(); g.classList.remove('no'); void g.getBoundingClientRect(); g.classList.add('no'); react('tilt');
      var w = DAYS[i];
      f.say('That is ' + w.r + ', ' + w.t + '. Its day is ' + w.m + '. Try another friend!', 'bad');
    }
  }

  function sticker(i) {
    var c = journal.children[i];
    found[i] = true;
    c.classList.add('got'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  }
  function buildJournal() {
    journal = GK.el('div', { class: 'gk-md-journal', 'aria-label': 'Tara\'s week journal, Sunday to Saturday' });
    DAYS.forEach(function (d, i) {
      var s = '<svg viewBox="-60 -60 120 120" aria-hidden="true"><g class="gk-md-mini">' + body(i).replace(/gk-md-jc/g, 'gk-md-jc' + i) + '</g></svg>';
      journal.appendChild(GK.el('div', { class: 'gk-md-chip' + (found[i] ? ' got' : ''), html: s + '<b>' + d.m + '</b><small>' + d.en + '</small>' }));
    });
    return journal;
  }

  var lookBtn;
  function start(key) {
    tok++; lv = key; round = 0; busy = false; last = -1; found = [];
    pos = lv === 'meet' ? [0, 1, 2, 3, 4, 5, 6] : GK.shuffle([0, 1, 2, 3, 4, 5, 6]);
    q = GK.shuffle([0, 1, 2, 3, 4, 5, 6]);
    f.area.innerHTML = '';
    var w = scene();
    f.area.appendChild(w);
    var left = GK.el('button', { type: 'button', class: 'gk-tool gk-md-turn', 'aria-label': 'Turn the telescope left', text: '◀', onclick: function () { nudge(-1); } });
    var right = GK.el('button', { type: 'button', class: 'gk-tool gk-md-turn', 'aria-label': 'Turn the telescope right', text: '▶', onclick: function () { nudge(1); } });
    lookBtn = GK.el('button', { type: 'button', class: 'gk-big gk-md-look', text: '🔭 Look', onclick: look });
    f.area.appendChild(GK.el('div', { class: 'gk-md-ctrl' }, [left, lookBtn, right]));
    f.area.appendChild(buildJournal());
    if (lv === 'next') journal.classList.add('ref');
    setAng(0);
    newRound();
  }
  function end() {
    var names = DAYS.map(function (d) { return d.m; }).join(', ');
    GK.finish(f, {
      title: lv === 'next' ? 'Week master!' : lv === 'dark' ? 'Sky expert!' : 'You met the whole sky!',
      text: (lv === 'meet' ? 'Tara\'s journal is full. ' : 'Super star spotting! ') + 'The seven Marathi days are ' + names + '. Each one starts with its sky friend.',
      sheet: root.dataset.sheet,
      onReplay: function () { start(lv); },
    });
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 7, onLevel: start });
  f.progress = (function (p) { return function (d, t) { p(d, t == null ? ROUNDS[lv] : t); }; })(f.progress);
  document.addEventListener('keydown', function (e) {
    if (!svg || !document.body.contains(svg) || !root.contains(document.activeElement)) return;
    if (e.key === 'ArrowLeft') { nudge(-1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { nudge(1); e.preventDefault(); }
  });
  start('meet');

  GK.solve = function () {
    if (busy || !svg || !document.body.contains(svg)) return;
    var k = pos.indexOf(target);
    setAng(SLOTS[k]); look();
  };
})();
