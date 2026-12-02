/* Treasure Island Coordinates: help Coco the crab dig up treasure by reading and plotting (x, y) points. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg', INK = '#3b2a20', FONT = 'Trebuchet MS, Arial, sans-serif';
  var XC = '#1f6fd1', YC = '#d9541e';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LEVELS = [
    { key: 'plot', label: '1 Dig at the point', min: 0, max: 6 },
    { key: 'read', label: '2 Read the map', min: 0, max: 10 },
    { key: 'trail', label: '3 Clue trail', min: 0, max: 10 },
    { key: 'four', label: '4 Four quadrants', min: -6, max: 6 },
  ];
  var ROUNDS = 8;
  var MARKS = [
    { key: 'palm', name: 'palm tree' }, { key: 'rock', name: 'big rock' }, { key: 'well', name: 'well' },
    { key: 'hut', name: 'hut' }, { key: 'light', name: 'lighthouse' },
  ];
  var LOOT = ['gem', 'coin', 'crown', 'pearl', 'ruby', 'star', 'coin', 'gem'];

  var f, L, round, tries, busy, cur, map, layer, coco, flag, marksG, trailG, fx, bar, clue, ctrl, xv, yv, pos, hintG;
  var X0 = 84, Y0 = 52, S = 464;

  function s(tag, a, parent) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; }
  function st(o) { o.stroke = o.stroke || INK; o['stroke-width'] = o['stroke-width'] || 3; o['stroke-linejoin'] = 'round'; o['stroke-linecap'] = 'round'; return o; }
  function P(g, d, fill, x) { return s('path', st(Object.assign({ d: d, fill: fill || 'none' }, x || {})), g); }
  function C(g, cx, cy, r, fill, x) { return s('circle', st(Object.assign({ cx: cx, cy: cy, r: r, fill: fill }, x || {})), g); }
  function T(g, x, y, size, fill, t, extra) { var n = s('text', Object.assign({ x: x, y: y, 'font-size': size, 'font-weight': 800, fill: fill, 'font-family': FONT, 'text-anchor': 'middle' }, extra || {}), g); n.textContent = t; return n; }
  function level() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function cell() { return S / (L.max - L.min); }
  function px(x) { return X0 + (x - L.min) * cell(); }
  function py(y) { return Y0 + S - (y - L.min) * cell(); }
  function pair(x, y) { return '<b class="gk-ct-pair">(<span class="gx">' + x + '</span>, <span class="gy">' + y + '</span>)</b>'; }
  function plain(x, y) { return '(' + x + ', ' + y + ')'; }
  function rnd(a, b) { return GK.rand(a, b); }

  /* ---------- art ---------- */
  function markArt(g, k) {
    if (k === 'palm') { P(g, 'M0 0 Q-4 -20 2 -40', null, { stroke: '#8d5a3b', 'stroke-width': 6 }); [[-26, -36], [26, -34], [-18, -52], [20, -52]].forEach(function (p) { P(g, 'M2 -40 Q' + (p[0] / 2) + ' ' + (p[1] - 14) + ' ' + p[0] + ' ' + p[1], '#4caf50', { 'stroke-width': 2.5 }); }); C(g, -3, -38, 4, '#8d5a3b', { 'stroke-width': 2 }); C(g, 5, -38, 4, '#8d5a3b', { 'stroke-width': 2 }); }
    else if (k === 'rock') P(g, 'M-20 0 Q-22 -18 -8 -24 Q6 -32 16 -20 Q24 -10 20 0 Z', '#a7a9b4');
    else if (k === 'well') { P(g, 'M-15 0 V-16 H15 V0 Z', '#c98a5a'); P(g, 'M-15 -10 H15 M-12 -16 V-34 M12 -16 V-34'); P(g, 'M-18 -32 L0 -42 L18 -32 Z', '#e4573d'); }
    else if (k === 'hut') { P(g, 'M-16 0 V-18 H16 V0 Z', '#f2c27b'); P(g, 'M-22 -16 L0 -38 L22 -16 Z', '#c9a45a'); P(g, 'M-4 0 V-10 H4 V0'); }
    else { P(g, 'M-9 0 L-6 -40 H6 L9 0 Z', '#fff'); P(g, 'M-8 -14 H8 M-7 -28 H7', null, { stroke: '#e4573d', 'stroke-width': 5 }); P(g, 'M-8 -40 H8 L0 -52 Z', '#e4573d'); C(g, 0, -44, 3, '#ffd23f', { 'stroke-width': 1.5 }); }
    s('circle', { cx: 0, cy: 0, r: 4.5, fill: INK }, g);
  }
  function lootArt(g, k) {
    if (k === 'gem') P(g, 'M-12 -4 L-6 -12 H6 L12 -4 L0 12 Z M-12 -4 H12 M-6 -12 L0 12 L6 -12', '#58c4f0', { 'stroke-width': 2 });
    else if (k === 'ruby') P(g, 'M-12 -4 L-6 -12 H6 L12 -4 L0 12 Z M-12 -4 H12', '#e4307a', { 'stroke-width': 2 });
    else if (k === 'coin') { C(g, 0, 0, 12, '#ffd23f', { 'stroke-width': 2 }); C(g, 0, 0, 7, 'none', { 'stroke-width': 1.5 }); }
    else if (k === 'crown') P(g, 'M-13 8 L-13 -8 L-6 0 L0 -12 L6 0 L13 -8 L13 8 Z', '#ffd23f', { 'stroke-width': 2 });
    else if (k === 'pearl') { P(g, 'M-14 6 Q0 -18 14 6 Z', '#ff9ed1', { 'stroke-width': 2 }); C(g, 0, 0, 6, '#fff', { 'stroke-width': 2 }); }
    else { var pt = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 13; pt.push((r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1)); } P(g, 'M' + pt.join(' L') + 'Z', '#ffb347', { 'stroke-width': 2 }); }
  }
  function drawCoco(g) {
    var b = s('g', { class: 'gk-ct-cocobody' }, g);
    P(b, 'M-16 -8 L-28 2 M-14 -4 L-24 8 M16 -8 L28 2 M14 -4 L24 8');
    s('ellipse', st({ cx: 0, cy: -14, rx: 22, ry: 14, fill: '#ff6f4f' }), b);
    var cl = s('g', { class: 'gk-ct-claws' }, b);
    P(cl, 'M-20 -18 L-30 -30', null); P(cl, 'M20 -18 L30 -30', null);
    P(cl, 'M-36 -32 Q-34 -46 -24 -40 L-30 -34 Z', '#ff6f4f'); P(cl, 'M36 -32 Q34 -46 24 -40 L30 -34 Z', '#ff6f4f');
    P(b, 'M-7 -26 V-34 M7 -26 V-34');
    var e = s('g', { class: 'gk-ct-eyes' }, b);
    C(e, -7, -37, 5, '#fff', { 'stroke-width': 2 }); C(e, 7, -37, 5, '#fff', { 'stroke-width': 2 });
    s('circle', { cx: -6, cy: -37, r: 2.2, fill: INK }, e); s('circle', { cx: 8, cy: -37, r: 2.2, fill: INK }, e);
    P(b, 'M-6 -12 Q0 -6 6 -12', null, { 'stroke-width': 2.5 });
    P(b, 'M-12 -44 Q0 -56 12 -44 Z', '#4caf50', { 'stroke-width': 2.5 }); P(b, 'M-16 -44 H16', null, { 'stroke-width': 3 });
  }

  function buildMap() {
    map = s('svg', { viewBox: '0 0 640 560', class: 'gk-ct-map', tabindex: '0', role: 'img', 'aria-label': 'Treasure island map with a coordinate grid. Arrow keys move the flag, Enter digs.' });
    s('rect', { width: 640, height: 560, fill: '#5ec8e5' }, map);
    for (var i = 0; i < 9; i++) P(map, 'M' + (20 + (i * 137) % 600) + ' ' + (20 + (i * 89) % 520) + ' q8 -6 16 0 t16 0', null, { stroke: '#bfeeff', 'stroke-width': 2.5, class: 'gk-ct-wave' });
    P(map, 'M' + (X0 - 40) + ' ' + (Y0 + 20) + ' Q' + (X0 - 50) + ' ' + (Y0 - 24) + ' ' + (X0 + 60) + ' ' + (Y0 - 22) + ' L' + (X0 + S - 40) + ' ' + (Y0 - 26) + ' Q' + (X0 + S + 40) + ' ' + (Y0 - 20) + ' ' + (X0 + S + 34) + ' ' + (Y0 + 60) + ' L' + (X0 + S + 40) + ' ' + (Y0 + S - 40) + ' Q' + (X0 + S + 44) + ' ' + (Y0 + S + 46) + ' ' + (X0 + S - 60) + ' ' + (Y0 + S + 44) + ' L' + (X0 + 30) + ' ' + (Y0 + S + 50) + ' Q' + (X0 - 70) + ' ' + (Y0 + S + 50) + ' ' + (X0 - 64) + ' ' + (Y0 + S - 50) + ' Z', '#f5d99a', { stroke: '#e0b86c', 'stroke-width': 8 });
    // boat in the water
    var boat = s('g', { class: 'gk-ct-boat' }, s('g', { transform: 'translate(600 515)' }, map));
    P(boat, 'M-24 0 H24 L16 12 H-16 Z', '#a8673b'); P(boat, 'M0 0 V-34'); P(boat, 'M2 -32 L22 -6 H2 Z', '#fff');
    layer = s('g', {}, map);
    var g = s('g', {}, layer), c = cell(), v;
    for (v = L.min; v <= L.max; v++) {
      var major = v === 0;
      s('line', { x1: px(v), y1: py(L.min), x2: px(v), y2: py(L.max), stroke: major ? '#6b3f22' : '#d4ad6a', 'stroke-width': major ? 4 : 2 }, g);
      s('line', { x1: px(L.min), y1: py(v), x2: px(L.max), y2: py(v), stroke: major ? '#6b3f22' : '#d4ad6a', 'stroke-width': major ? 4 : 2 }, g);
    }
    var ax = L.min < 0 ? py(0) : py(L.min), ay = L.min < 0 ? px(0) : px(L.min);
    P(g, 'M' + (px(L.max) + 4) + ' ' + (ax - 8) + ' l12 8 l-12 8', '#6b3f22', { stroke: '#6b3f22' });
    P(g, 'M' + (ay - 8) + ' ' + (py(L.max) - 4) + ' l8 -12 l8 12', '#6b3f22', { stroke: '#6b3f22' });
    T(g, px(L.max) + 32, ax + 7, 24, XC, 'x'); T(g, ay, py(L.max) - 22, 24, YC, 'y');
    for (v = L.min; v <= L.max; v++) {
      if (L.min < 0 && v === 0) { T(g, px(0) - 12, py(0) + 20, 15, INK, '0'); continue; }
      if (L.min < 0 && v % 2) continue;
      T(g, px(v), ax + 26, 20, XC, String(v));
      T(g, ay - (L.min < 0 ? 16 : 22), py(v) + 7, 20, YC, String(v));
    }
    s('circle', { cx: px(Math.max(0, L.min)), cy: py(Math.max(0, L.min)), r: 6, fill: '#6b3f22' }, g);
    hintG = s('g', {}, layer); trailG = s('g', {}, layer); marksG = s('g', {}, layer); fx = s('g', {}, layer);
    flag = s('g', { class: 'gk-ct-flag', style: 'display:none' }, layer);
    P(flag, 'M-10 -10 L10 10 M10 -10 L-10 10', null, { stroke: '#e4307a', 'stroke-width': 6 });
    P(flag, 'M0 0 V-46', null, { 'stroke-width': 3 }); P(flag, 'M0 -46 L24 -38 L0 -30 Z', '#e4307a');
    coco = s('g', { class: 'gk-ct-coco' }, layer); drawCoco(coco);
    map.addEventListener('pointerdown', function (e) { if (canFlag()) { e.preventDefault(); placeFrom(e); map.setPointerCapture && map.setPointerCapture(e.pointerId); map._drag = true; } });
    map.addEventListener('pointermove', function (e) { if (map._drag && canFlag()) placeFrom(e); });
    map.addEventListener('pointerup', function () { map._drag = false; });
    map.addEventListener('keydown', function (e) {
      if (!canFlag()) return;
      var mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (mv) { e.preventDefault(); var p = cur.flag || { x: pos.x, y: pos.y }; setFlag(p.x + mv[0], p.y + mv[1]); }
      else if ((e.key === 'Enter' || e.key === ' ') && cur.flag) { e.preventDefault(); dig(cur.flag.x, cur.flag.y); }
    });
  }
  function canFlag() { return !busy && L.key !== 'read'; }
  function placeFrom(e) {
    var m = map.getScreenCTM(); if (!m) return;
    var p = map.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(m.inverse());
    setFlag(Math.round((p.x - X0) / cell()) + L.min, Math.round((Y0 + S - p.y) / cell()) + L.min);
  }
  function clamp(v) { return Math.max(L.min, Math.min(L.max, v)); }
  function setFlag(x, y) {
    x = clamp(x); y = clamp(y);
    var first = !cur.flag;
    cur.flag = { x: x, y: y };
    flag.style.display = ''; flag.setAttribute('transform', 'translate(' + px(x) + ' ' + py(y) + ')');
    GK.sfx.tap();
    if (first) f.say('Flag down. Drag it to move it, then press Dig here.');
  }
  function putCoco(x, y) { pos = { x: x, y: y }; coco.setAttribute('transform', 'translate(' + px(x) + ' ' + py(y) + ')'); }
  function cocoFeel(k) { coco.classList.remove('yay', 'hmm', 'dig'); void coco.getBBox(); if (k) coco.classList.add(k); }

  /* ---------- clue makers ---------- */
  function freePoint(taken, lo, hi) {
    for (var t = 0; t < 200; t++) {
      var p = { x: rnd(lo, hi), y: rnd(lo, hi) }, ok = true;
      taken.forEach(function (q) { if (Math.abs(q.x - p.x) + Math.abs(q.y - p.y) < 3) ok = false; });
      if (ok) return p;
    }
    return { x: rnd(lo, hi), y: rnd(lo, hi) };
  }
  function placeMarks(fixed, n) {
    var marks = GK.shuffle(MARKS).slice(0, n), pts = fixed.slice();
    while (pts.length < n) pts.push(freePoint(pts, L.min + 1, L.max - 1));
    return marks.map(function (m, i) { return { key: m.key, name: m.name, x: pts[i].x, y: pts[i].y }; });
  }
  function dir(d, a, b) { return Math.abs(d) + ' ' + (d > 0 ? a : b); }
  function makeRound() {
    var r = { marks: [] }, k = L.key, kinds;
    if (k === 'plot') {
      do { r.x = rnd(0, 6); r.y = rnd(0, 6); } while (r.x === r.y || r.x * r.y === 0 && round < 5);
      r.html = round < 3 ? 'Dig at ' + pair(r.x, r.y) + '. Go <span class="gx">' + r.x + ' across</span>, then <span class="gy">' + r.y + ' up</span>.' : 'Dig at ' + pair(r.x, r.y) + '.';
      return r;
    }
    if (k === 'read') {
      do { r.x = rnd(round < 4 ? 1 : 0, 10); r.y = rnd(round < 4 ? 1 : 0, 10); } while (r.x === r.y);
      r.html = 'The red X marks the treasure. Read its coordinates, set <span class="gx">x</span> and <span class="gy">y</span>, then send Coco.';
      return r;
    }
    kinds = k === 'trail' ? ['step', 'step', 'match', 'half', 'multi', 'match', 'half', 'multi'] : ['point', 'point', 'step', 'point', 'mirror', 'step', 'point', 'mirror'];
    var kind = kinds[round % 8], lo = L.min, hi = L.max, a, b, t;
    for (t = 0; t < 400; t++) {
      if (kind === 'point') {
        r.x = rnd(lo, hi); r.y = rnd(lo, hi);
        if (r.x === 0 || r.y === 0 || (round < 4 && (r.x > 0 && r.y > 0))) continue;
        r.marks = placeMarks([], 2);
        r.html = 'Dig at ' + pair(r.x, r.y) + '. Negative x is left of the y-axis. Negative y is below the x-axis.';
        break;
      }
      if (kind === 'step' || kind === 'multi') {
        r.marks = placeMarks([], 3); a = r.marks[0];
        var steps = kind === 'step' ? [[rnd(2, 5) * GK.pick([1, -1]), 0], [0, rnd(2, 5) * GK.pick([1, -1])]] : [[rnd(2, 5) * GK.pick([1, -1]), 0], [0, rnd(2, 4) * GK.pick([1, -1])], [rnd(1, 4) * GK.pick([1, -1]), 0]];
        r.x = a.x; r.y = a.y;
        steps.forEach(function (sp) { r.x += sp[0]; r.y += sp[1]; });
        if (r.x < lo || r.x > hi || r.y < lo || r.y > hi) continue;
        if (r.marks.some(function (m) { return m.x === r.x && m.y === r.y; })) continue;
        r.start = { x: a.x, y: a.y };
        r.html = 'Start at the <b>' + a.name + '</b>. ' + steps.map(function (sp, i) { return (i ? 'Then walk ' : 'Walk ') + (sp[0] ? dir(sp[0], 'right', 'left') : dir(sp[1], 'up', 'down')) + '.'; }).join(' ');
        break;
      }
      if (kind === 'match') {
        r.marks = placeMarks([], 3); a = r.marks[0]; b = r.marks[1];
        if (a.x === b.x || a.y === b.y) continue;
        r.x = a.x; r.y = b.y;
        if (r.marks.some(function (m) { return m.x === r.x && m.y === r.y; })) continue;
        r.html = 'The treasure has the same <span class="gx">x</span> as the <b>' + a.name + '</b> and the same <span class="gy">y</span> as the <b>' + b.name + '</b>.';
        break;
      }
      if (kind === 'half') {
        var gap = GK.pick([4, 6, 8]), horiz = Math.random() < .5;
        a = { x: rnd(lo + 1, hi - 1), y: rnd(lo + 1, hi - 1) };
        b = horiz ? { x: a.x + gap, y: a.y } : { x: a.x, y: a.y + gap };
        if (b.x > hi || b.y > hi) continue;
        r.marks = placeMarks([a, b], 3);
        r.x = (a.x + b.x) / 2; r.y = (a.y + b.y) / 2;
        r.html = 'The treasure is buried exactly halfway between the <b>' + r.marks[0].name + '</b> and the <b>' + r.marks[1].name + '</b>.';
        break;
      }
      if (kind === 'mirror') {
        r.marks = placeMarks([], 3); a = r.marks[0];
        var acrossY = Math.random() < .5;
        r.x = acrossY ? -a.x : a.x; r.y = acrossY ? a.y : -a.y;
        if (a.x === 0 || a.y === 0) continue;
        if (r.marks.some(function (m) { return m.x === r.x && m.y === r.y; })) continue;
        r.html = 'Mirror trick! The treasure is the reflection of the <b>' + a.name + '</b> across the <b>' + (acrossY ? 'y-axis' : 'x-axis') + '</b>. Keep the ' + (acrossY ? '<span class="gy">y</span>, flip the sign of <span class="gx">x</span>.' : '<span class="gx">x</span>, flip the sign of <span class="gy">y</span>.');
        break;
      }
    }
    if (r.x == null) { r.x = 1; r.y = 2; r.html = 'Dig at ' + pair(1, 2) + '.'; }
    return r;
  }

  /* ---------- play ---------- */
  function startLevel() {
    L = level(); round = 0;
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-ct-wrap' });
    clue = GK.el('div', { class: 'gk-ct-clue', 'aria-live': 'polite' });
    bar = GK.el('div', { class: 'gk-ct-bar', 'aria-hidden': 'true' });
    for (var i = 0; i < ROUNDS; i++) bar.appendChild(GK.el('span', { class: 'gk-ct-slot' }));
    buildMap();
    var mw = GK.el('div', { class: 'gk-ct-mapwrap' }); mw.appendChild(map);
    ctrl = GK.el('div', { class: 'gk-ct-ctrl' });
    wrap.appendChild(clue); wrap.appendChild(bar); wrap.appendChild(mw); wrap.appendChild(ctrl);
    f.area.appendChild(wrap);
    putCoco(Math.max(0, L.min), Math.max(0, L.min));
    next();
  }
  function stepper(label, cls, get, set) {
    var box = GK.el('div', { class: 'gk-ct-step ' + cls });
    var val = GK.el('span', { class: 'gk-ct-val', text: String(get()) });
    function mk(t, d, a) { var b = GK.el('button', { type: 'button', class: 'gk-ct-pm', text: t, 'aria-label': a }); b.addEventListener('click', function () { if (busy) return; set(Math.max(L.min, Math.min(L.max, get() + d))); val.textContent = String(get()); GK.sfx.tap(); }); return b; }
    box.appendChild(GK.el('span', { class: 'gk-ct-lab', text: label }));
    box.appendChild(mk('−', -1, label + ' minus 1')); box.appendChild(val); box.appendChild(mk('+', 1, label + ' plus 1'));
    box._val = val; return box;
  }
  function next() {
    if (round >= ROUNDS) {
      var t = { plot: 'You plotted every point: across first, then up.', read: 'You read every X on the map like a real navigator.', trail: 'You followed every clue trail, step by step.', four: 'You dug in all four quadrants, negatives and mirrors too.' }[L.key];
      GK.finish(f, { title: 'Treasure chest full!', text: t + ' Coco found ' + ROUNDS + ' treasures with your help.', sheet: root.dataset.sheet, onReplay: startLevel });
      return;
    }
    cur = makeRound(); tries = 0; busy = false;
    f.progress(round, ROUNDS);
    marksG.innerHTML = ''; fx.innerHTML = ''; hintG.innerHTML = ''; trailG.innerHTML = '';
    flag.style.display = 'none'; cur.flag = null;
    cur.marks.forEach(function (m) { markArt(s('g', { class: 'gk-ct-pop' }, s('g', { transform: 'translate(' + px(m.x) + ' ' + py(m.y) + ')' }, marksG)), m.key); });
    if (L.key === 'read') {
      var xg = s('g', { class: 'gk-ct-x' }, s('g', { transform: 'translate(' + px(cur.x) + ' ' + py(cur.y) + ')' }, marksG));
      P(xg, 'M-13 -13 L13 13 M13 -13 L-13 13', null, { stroke: '#c8102e', 'stroke-width': 8 });
    }
    if (cur.start) putCoco(cur.start.x, cur.start.y);
    clue.innerHTML = '<span class="gk-ct-num">Clue ' + (round + 1) + '</span> ' + cur.html;
    ctrl.innerHTML = '';
    if (L.key === 'read') {
      var vx = 0, vy = 0;
      xv = stepper('x', 'gx', function () { return vx; }, function (v) { vx = v; });
      yv = stepper('y', 'gy', function () { return vy; }, function (v) { vy = v; });
      var go = GK.el('button', { type: 'button', class: 'gk-ct-go', text: '🦀 Send Coco' });
      go.addEventListener('click', function () { if (!busy) dig(vx, vy); });
      ctrl.appendChild(xv); ctrl.appendChild(yv); ctrl.appendChild(go);
      ctrl._set = function (x, y) { vx = x; vy = y; xv._val.textContent = x; yv._val.textContent = y; };
      f.say('Find the red X. Count across for x, then up for y.');
    } else {
      var d = GK.el('button', { type: 'button', class: 'gk-ct-go', text: '⛏️ Dig here' });
      d.addEventListener('click', function () { if (busy) return; if (!cur.flag) { GK.bad(); f.say('Tap a point on the map first to plant the flag.', 'bad'); return; } dig(cur.flag.x, cur.flag.y); });
      ctrl.appendChild(d);
      f.say(L.key === 'plot' ? 'Tap the map to plant the flag where the clue says.' : 'Read the clue, work it out, then plant the flag and dig.');
    }
  }

  function walk(to, done) {
    var from = { x: pos.x, y: pos.y }, legs = [];
    if (to.x !== from.x) legs.push({ x: to.x, y: from.y });
    if (to.y !== from.y) legs.push({ x: to.x, y: to.y });
    if (REDUCED || !legs.length) { putCoco(to.x, to.y); done(); return; }
    coco.classList.add('walk');
    (function leg(i) {
      if (i >= legs.length) { coco.classList.remove('walk'); done(); return; }
      var a = { x: pos.x, y: pos.y }, b = legs[i], dist = Math.abs(b.x - a.x) + Math.abs(b.y - a.y), dur = 150 * dist + 120, t0 = performance.now(), lastStep = -1;
      (function frame(t) {
        var k = Math.min(1, (t - t0) / dur), x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
        coco.setAttribute('transform', 'translate(' + px(x) + ' ' + py(y) + ')');
        var step = Math.floor(k * dist);
        if (step !== lastStep && k < 1) { lastStep = step; s('circle', { cx: px(x), cy: py(y) + 4, r: 3.5, fill: '#c9a45a' }, trailG); GK.sfx.scratch(); }
        if (k < 1) requestAnimationFrame(frame); else { pos = { x: b.x, y: b.y }; leg(i + 1); }
      })(t0);
    })(0);
  }
  function sand(x, y) {
    if (REDUCED) return;
    for (var i = 0; i < 10; i++) {
      var c = s('circle', { cx: px(x), cy: py(y), r: 4, fill: '#e0b86c', class: 'gk-ct-sand' }, fx);
      c.style.setProperty('--dx', (Math.random() * 70 - 35) + 'px'); c.style.setProperty('--dy', (-20 - Math.random() * 40) + 'px');
    }
  }
  function dig(x, y) {
    busy = true; flag.style.display = 'none'; GK.sfx.pop();
    f.say('Coco scuttles ' + (L.key === 'trail' || L.key === 'four' ? 'over' : 'across, then up') + '...');
    walk({ x: x, y: y }, function () {
      cocoFeel('dig'); sand(x, y); GK.sfx.flip();
      setTimeout(function () { (x === cur.x && y === cur.y ? found : nope)(x, y); }, REDUCED ? 100 : 650);
    });
  }
  function found(x, y) {
    cocoFeel('yay'); GK.sfx.good(); setTimeout(GK.sfx.coin, 250);
    var k = LOOT[round % LOOT.length];
    var chest = s('g', { transform: 'translate(' + px(x) + ' ' + (py(y) - 8) + ')' }, fx), cg = s('g', { class: 'gk-ct-chest' }, chest);
    s('rect', st({ x: -20, y: -10, width: 40, height: 24, rx: 4, fill: '#a8673b' }), cg);
    P(cg, 'M-20 -2 H20', null, { stroke: '#ffd23f', 'stroke-width': 4 });
    lootArt(s('g', { class: 'gk-ct-loot' }, s('g', { transform: 'translate(0 -26)' }, cg)), k);
    var slot = bar.children[round];
    if (slot) { slot.innerHTML = ''; var v = s('svg', { viewBox: '-16 -16 32 32', class: 'gk-ct-pop' }); lootArt(v, k); slot.appendChild(v); slot.classList.add('on'); }
    f.say('Treasure! It was at ' + plain(cur.x, cur.y) + ': x = ' + cur.x + ', y = ' + cur.y + '.' + (L.key === 'four' ? ' ' + quad(cur.x, cur.y) : ''), 'good');
    round++; f.progress(round, ROUNDS);
    setTimeout(function () { if (L.key !== 'trail' && L.key !== 'four') putCoco(Math.max(0, L.min), Math.max(0, L.min)); next(); }, REDUCED ? 900 : 2000);
  }
  function quad(x, y) {
    if (!x || !y) return 'It sits on an axis.';
    return 'That is in quadrant ' + (x > 0 ? (y > 0 ? 'I' : 'IV') : (y > 0 ? 'II' : 'III')) + '.';
  }
  function nope(x, y) {
    tries++; cocoFeel('hmm'); GK.bad();
    var tag = s('g', { class: 'gk-ct-pop' }, s('g', { transform: 'translate(' + px(x) + ' ' + py(y) + ')' }, fx));
    P(tag, 'M-10 4 Q0 -14 10 4 Z', '#ffe1c4', { 'stroke-width': 2 });
    s('rect', { x: -26, y: 8, width: 52, height: 20, rx: 8, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }, tag);
    T(tag, 0, 23, 13, INK, plain(x, y));
    var msg = 'Just a shell at ' + plain(x, y) + '. ';
    if (x === cur.y && y === cur.x && x !== y) msg += 'So close: the numbers are swapped! x comes first, then y.';
    else if (x !== cur.x && y === cur.y) msg += 'The y is right. Check how far across: x.';
    else if (x === cur.x) msg += 'The x is right. Now check how far ' + (L.min < 0 ? 'up or down' : 'up') + ': y.';
    else msg += L.key === 'read' ? 'Count across the bottom for x, then up the side for y.' : 'Read the clue again, one step at a time.';
    if (tries >= 2) {
      s('line', { x1: px(cur.x), y1: py(L.min), x2: px(cur.x), y2: py(L.max), stroke: XC, 'stroke-width': 7, opacity: .45, class: 'gk-ct-hint' }, hintG);
      msg += ' Hint: the treasure is on the blue line.';
    }
    f.say(msg, 'bad');
    setTimeout(function () { busy = false; }, 500);
  }

  GK.solve = function () {
    if (busy || !cur) return;
    if (L.key === 'read') { ctrl._set(cur.x, cur.y); dig(cur.x, cur.y); }
    else { setFlag(cur.x, cur.y); dig(cur.x, cur.y); }
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: ROUNDS, onLevel: function () { startLevel(); } });
  startLevel();
})();
