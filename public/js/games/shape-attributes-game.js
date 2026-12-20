/* Pim's Shape Gate: a shape attributes game for ages 6 to 8.
   Pim the panda keeps the gate to Shape Park. A rule hangs on the gate
   (only shapes with 4 sides, only shapes with a right angle). The child drags
   each shape through the gate or onto the bench, counting sides, corners and
   right angles. The last level hides the rule and the child works it out.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var el = GK.el;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LEVELS = [
    { key: 'sides', label: '1 Count sides' },
    { key: 'corners', label: '2 Corners and right angles' },
    { key: 'two', label: '3 Two clues' },
    { key: 'secret', label: '4 Secret rule' },
  ];
  var ROUNDS = 8, PER = 4;

  /* ---------- Shapes (points in a 100 x 100 box) ---------- */
  var CAT = [
    { id: 'tri', name: 'triangle', reg: 3 },
    { id: 'tri2', name: 'triangle', p: [[22, 18], [92, 78], [8, 88]] },
    { id: 'rtri', name: 'right triangle', p: [[12, 10], [12, 88], [90, 88]] },
    { id: 'rtri2', name: 'right triangle', p: [[20, 12], [20, 88], [66, 88]] },
    { id: 'square', name: 'square', p: [[15, 15], [85, 15], [85, 85], [15, 85]] },
    { id: 'rect', name: 'rectangle', p: [[6, 28], [94, 28], [94, 72], [6, 72]] },
    { id: 'rhombus', name: 'rhombus', p: [[50, 4], [84, 50], [50, 96], [16, 50]] },
    { id: 'para', name: 'parallelogram', p: [[28, 24], [96, 24], [72, 76], [4, 76]] },
    { id: 'trap', name: 'trapezoid', p: [[30, 22], [70, 22], [94, 78], [6, 78]] },
    { id: 'rtrap', name: 'trapezoid', p: [[10, 20], [60, 20], [92, 80], [10, 80]] },
    { id: 'kite', name: 'kite', p: [[50, 2], [80, 38], [50, 94], [20, 38]] },
    { id: 'quad1', name: 'four sided shape', p: [[10, 10], [92, 24], [64, 90], [10, 90]] },
    { id: 'quad', name: 'four sided shape', p: [[8, 30], [84, 8], [92, 80], [36, 94]] },
    { id: 'pent', name: 'pentagon', reg: 5 },
    { id: 'house', name: 'pentagon', p: [[15, 45], [50, 10], [85, 45], [85, 90], [15, 90]] },
    { id: 'hex', name: 'hexagon', reg: 6 },
    { id: 'lhex', name: 'hexagon', p: [[15, 10], [45, 10], [45, 58], [88, 58], [88, 90], [15, 90]], fc: [34, 72] },
    { id: 'oct', name: 'octagon', reg: 8 },
    { id: 'circle', name: 'circle', round: [40, 40] },
    { id: 'oval', name: 'oval', round: [44, 28] },
  ];
  var COLORS = [['#ffd6e0', '#c2416b'], ['#cfe8ff', '#2f6fb0'], ['#d7f5c8', '#3f8a2a'], ['#fff0b3', '#b07d10'], ['#e8dcff', '#6a4cb5'], ['#ffdcc2', '#c2541b'], ['#c9f2ec', '#1f8a7a']];
  CAT.forEach(function (s) {
    if (s.reg) { s.p = []; for (var i = 0; i < s.reg; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / s.reg; s.p.push([50 + 44 * Math.cos(a), 50 + 44 * Math.sin(a)]); } }
    s.a = attrs(s);
  });
  function attrs(s) {
    if (s.round) return { n: 0, ra: 0, eq: false, round: true };
    var p = s.p, n = p.length, area = 0, i;
    for (i = 0; i < n; i++) { var q = p[(i + 1) % n]; area += p[i][0] * q[1] - q[0] * p[i][1]; }
    var ra = 0, lens = [];
    for (i = 0; i < n; i++) {
      var A = p[(i + n - 1) % n], B = p[i], C = p[(i + 1) % n];
      var ux = A[0] - B[0], uy = A[1] - B[1], vx = C[0] - B[0], vy = C[1] - B[1];
      var cos = (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy));
      var cross = (B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]);
      if (Math.abs(cos) < 0.04 && cross * area > 0) ra++;
      lens.push(Math.hypot(vx, vy));
    }
    var m = lens.reduce(function (x, y) { return x + y; }, 0) / n;
    return { n: n, ra: ra, eq: lens.every(function (l) { return Math.abs(l - m) / m < 0.04; }), round: false };
  }

  /* ---------- Rules ---------- */
  var RULES = {
    sides: [
      { t: 'have 3 sides', f: function (a) { return a.n === 3; } },
      { t: 'have 4 sides', f: function (a) { return a.n === 4; } },
      { t: 'have 5 sides', f: function (a) { return a.n === 5; } },
      { t: 'have 6 sides', f: function (a) { return a.n === 6; } },
      { t: 'have more than 4 sides', f: function (a) { return a.n > 4; } },
      { t: 'are round, with no straight sides', f: function (a) { return a.round; } },
      { t: 'have fewer than 5 sides', f: function (a) { return a.n > 0 && a.n < 5; } },
    ],
    corners: [
      { t: 'have no corners', f: function (a) { return a.n === 0; } },
      { t: 'have exactly 4 corners', f: function (a) { return a.n === 4; } },
      { t: 'have at least 1 right angle', f: function (a) { return a.ra > 0; } },
      { t: 'have no right angles', f: function (a) { return a.ra === 0; } },
      { t: 'have 4 right angles', f: function (a) { return a.ra === 4; } },
      { t: 'have exactly 1 right angle', f: function (a) { return a.ra === 1; } },
      { t: 'have 6 or more corners', f: function (a) { return a.n >= 6; } },
    ],
    two: [
      { t: 'have 4 sides AND at least 1 right angle', f: function (a) { return a.n === 4 && a.ra > 0; } },
      { t: 'have 4 sides AND no right angles', f: function (a) { return a.n === 4 && a.ra === 0; } },
      { t: 'have 3 sides AND a right angle', f: function (a) { return a.n === 3 && a.ra > 0; } },
      { t: 'have 3 sides AND no right angle', f: function (a) { return a.n === 3 && a.ra === 0; } },
      { t: 'have more than 4 sides AND a right angle', f: function (a) { return a.n > 4 && a.ra > 0; } },
      { t: 'have 4 sides AND all sides the same length', f: function (a) { return a.n === 4 && a.eq; } },
      { t: 'have more than 4 corners AND no right angles', f: function (a) { return a.n > 4 && a.ra === 0; } },
      { t: 'have all sides the same length AND no right angles', f: function (a) { return a.n > 0 && a.eq && a.ra === 0; } },
    ],
  };
  var ALL = RULES.sides.concat(RULES.corners, RULES.two);

  /* ---------- Drawing ---------- */
  function placed(s) {
    // turn the shape, then fit it back in the box
    var t = s.turn * Math.PI / 180, c = Math.cos(t), si = Math.sin(t);
    var r = s.p.map(function (q) { var x = q[0] - 50, y = q[1] - 50; return [x * c - y * si, x * si + y * c]; });
    var xs = r.map(function (q) { return q[0]; }), ys = r.map(function (q) { return q[1]; });
    var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
    var k = 76 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    var out = r.map(function (q) { return [50 + (q[0] - cx) * k, 52 + (q[1] - cy) * k]; });
    if (s.fc) { var fx = s.fc[0] - 50, fy = s.fc[1] - 50; out.fc = [50 + (fx * c - fy * si - cx) * k, 52 + (fx * si + fy * c - cy) * k]; }
    return out;
  }
  function face(x, y, k) {
    k = k || 1;
    return '<g class="gk-sd-face"><circle cx="' + (x - 7 * k) + '" cy="' + y + '" r="' + 3.2 * k + '" fill="#2a2020"/><circle cx="' + (x + 7 * k) + '" cy="' + y + '" r="' + 3.2 * k + '" fill="#2a2020"/><circle cx="' + (x - 6 * k) + '" cy="' + (y - 1.2 * k) + '" r="' + 1.1 * k + '" fill="#fff"/><circle cx="' + (x + 8 * k) + '" cy="' + (y - 1.2 * k) + '" r="' + 1.1 * k + '" fill="#fff"/><path d="M' + (x - 4 * k) + ' ' + (y + 6 * k) + ' Q' + x + ' ' + (y + 10 * k) + ' ' + (x + 4 * k) + ' ' + (y + 6 * k) + '" fill="none" stroke="#2a2020" stroke-width="' + 2 * k + '" stroke-linecap="round"/></g>';
  }
  function shapeSVG(s, hint) {
    var col = s.col, out = '<svg viewBox="0 0 100 104" aria-hidden="true">';
    if (s.round) {
      var rx = s.round[0], ry = s.round[1], sw = s.turn % 180 >= 45 && s.turn % 180 < 135;
      if (sw) { var tmp = rx; rx = ry; ry = tmp; }
      out += '<ellipse cx="50" cy="52" rx="' + rx + '" ry="' + ry + '" fill="' + col[0] + '" stroke="' + col[1] + '" stroke-width="4"/>' + face(50, 50);
      if (hint) out += '<ellipse cx="50" cy="52" rx="' + (rx + 5) + '" ry="' + (ry + 5) + '" fill="none" stroke="#ff8a00" stroke-width="2.5" stroke-dasharray="5 5"/>';
      return out + '</svg>';
    }
    var p = placed(s), n = p.length, cx = 0, cy = 0;
    p.forEach(function (q) { cx += q[0] / n; cy += q[1] / n; });
    if (p.fc) { cx = p.fc[0]; cy = p.fc[1]; }
    out += '<polygon points="' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="' + col[0] + '" stroke="' + col[1] + '" stroke-width="4" stroke-linejoin="round"/>' + face(cx, cy - 2, s.id === 'lhex' ? 0.8 : 1);
    if (hint) {
      var area = 0, i;
      for (i = 0; i < n; i++) { var q2 = p[(i + 1) % n]; area += p[i][0] * q2[1] - q2[0] * p[i][1]; }
      for (i = 0; i < n; i++) {
        var A = p[(i + n - 1) % n], B = p[i], C = p[(i + 1) % n];
        var ux = A[0] - B[0], uy = A[1] - B[1], vx = C[0] - B[0], vy = C[1] - B[1], lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
        ux /= lu; uy /= lu; vx /= lv; vy /= lv;
        var cross = (B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]);
        if (Math.abs(ux * vx + uy * vy) < 0.04 && cross * area > 0) {
          var d = 9;
          out += '<path d="M' + (B[0] + ux * d) + ' ' + (B[1] + uy * d) + ' L' + (B[0] + ux * d + vx * d) + ' ' + (B[1] + uy * d + vy * d) + ' L' + (B[0] + vx * d) + ' ' + (B[1] + vy * d) + '" fill="none" stroke="#ff8a00" stroke-width="3"/>';
        }
      }
      p.forEach(function (q, j) {
        var C2 = p[(j + 1) % n], mx = (q[0] + C2[0]) / 2, my = (q[1] + C2[1]) / 2;
        out += '<circle class="gk-sd-dot" cx="' + q[0] + '" cy="' + q[1] + '" r="4.5" fill="#ff8a00" stroke="#fff" stroke-width="1.5"/>';
        out += '<g class="gk-sd-num"><circle cx="' + mx + '" cy="' + my + '" r="7" fill="#fff" stroke="#2f6fb0" stroke-width="2"/><text x="' + mx + '" y="' + (my + 4) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#2f6fb0">' + (j + 1) + '</text></g>';
      });
    }
    return out + '</svg>';
  }
  var PIM = '<svg viewBox="0 0 120 130" aria-hidden="true">' +
    '<ellipse cx="60" cy="124" rx="36" ry="5" fill="rgba(0,0,0,.18)"/>' +
    '<ellipse cx="60" cy="94" rx="32" ry="30" fill="#fff" stroke="#2a2a33" stroke-width="3"/>' +
    '<path d="M32 84 Q20 96 30 106" fill="#2a2a33" stroke="#2a2a33" stroke-width="10" stroke-linecap="round"/>' +
    '<g class="gk-sd-arm"><path d="M88 84 Q104 74 100 60" fill="none" stroke="#2a2a33" stroke-width="11" stroke-linecap="round"/></g>' +
    '<ellipse cx="44" cy="120" rx="11" ry="7" fill="#2a2a33"/><ellipse cx="76" cy="120" rx="11" ry="7" fill="#2a2a33"/>' +
    '<rect x="44" y="82" width="32" height="20" rx="4" fill="#ff8a00" stroke="#a85400" stroke-width="2"/><path d="M50 92 H70" stroke="#fff" stroke-width="3"/>' +
    '<g class="gk-sd-head"><circle cx="34" cy="22" r="11" fill="#2a2a33"/><circle cx="86" cy="22" r="11" fill="#2a2a33"/>' +
    '<circle cx="60" cy="44" r="30" fill="#fff" stroke="#2a2a33" stroke-width="3"/>' +
    '<ellipse cx="48" cy="44" rx="8" ry="10" fill="#2a2a33" transform="rotate(-20 48 44)"/><ellipse cx="72" cy="44" rx="8" ry="10" fill="#2a2a33" transform="rotate(20 72 44)"/>' +
    '<g class="gk-sd-eyes"><circle cx="49" cy="44" r="3.6" fill="#fff"/><circle cx="71" cy="44" r="3.6" fill="#fff"/><circle cx="49.5" cy="44.5" r="2" fill="#111"/><circle cx="70.5" cy="44.5" r="2" fill="#111"/></g>' +
    '<path class="gk-sd-shut" d="M43 45 Q49 49 55 45 M65 45 Q71 49 77 45" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
    '<ellipse cx="60" cy="56" rx="5" ry="3.5" fill="#2a2a33"/><path class="gk-sd-mouth" d="M53 62 Q60 69 67 62" fill="none" stroke="#2a2a33" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="40" cy="58" r="4" fill="#ffb0c0" opacity=".8"/><circle cx="80" cy="58" r="4" fill="#ffb0c0" opacity=".8"/>' +
    '<path d="M32 22 Q60 2 88 22 L84 28 Q60 16 36 28Z" fill="#2f6fb0" stroke="#1d4a7a" stroke-width="2"/><rect x="54" y="8" width="12" height="9" rx="2" fill="#ffd34d" stroke="#b07d10" stroke-width="1.5"/></g>' +
    '<text class="gk-sd-z" x="92" y="20" font-size="14" font-weight="800" fill="#2f6fb0">z z</text>' +
    '</svg>';
  var BG = '<svg class="gk-sd-bg" viewBox="0 0 800 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gkSdSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad8ff"/><stop offset="1" stop-color="#eaf8ff"/></linearGradient></defs><rect width="800" height="460" fill="url(#gkSdSky)"/><circle cx="90" cy="60" r="30" fill="#ffe27a"/><g fill="#fff"><ellipse cx="300" cy="56" rx="50" ry="15"/><ellipse cx="330" cy="46" rx="30" ry="14"/><ellipse cx="620" cy="78" rx="44" ry="13"/></g><path d="M0 250 Q160 200 330 240 Q520 190 800 232 V460 H0Z" fill="#a6dc86"/><path d="M0 330 Q200 300 400 330 T800 320 V460 H0Z" fill="#8ccb6c"/><path d="M-10 420 Q200 380 400 410 T810 400" fill="none" stroke="#e8d3a8" stroke-width="40" stroke-linecap="round"/><g fill="#ff8fa8"><circle cx="560" cy="300" r="6"/><circle cx="700" cy="350" r="6"/><circle cx="120" cy="340" r="6"/></g><g fill="#ffd34d"><circle cx="600" cy="330" r="5"/><circle cx="740" cy="300" r="5"/><circle cx="60" cy="300" r="5"/></g></svg>';
  var GATE = '<svg class="gk-sd-gatesvg" viewBox="0 0 120 150" preserveAspectRatio="none" aria-hidden="true"><path d="M8 150 V48 Q60 -8 112 48 V150" fill="none" stroke="#7a4a1c" stroke-width="12" stroke-linejoin="round"/><path d="M8 48 Q60 -8 112 48" fill="none" stroke="#7bb661" stroke-width="7" stroke-dasharray="2 10" stroke-linecap="round"/><g fill="#ff8fa8"><circle cx="20" cy="34" r="5"/><circle cx="60" cy="10" r="5"/><circle cx="100" cy="34" r="5"/></g></svg>';
  var BENCH = '<svg class="gk-sd-benchsvg" viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true"><rect x="4" y="10" width="112" height="10" rx="4" fill="#c98a4b" stroke="#7a4a1c" stroke-width="2"/><rect x="4" y="26" width="112" height="10" rx="4" fill="#c98a4b" stroke="#7a4a1c" stroke-width="2"/><rect x="14" y="36" width="8" height="24" fill="#7a4a1c"/><rect x="98" y="36" width="8" height="24" fill="#7a4a1c"/></svg>';

  /* ---------- State ---------- */
  var f, round, rules, S = {}, busy, gen = 0, idle;
  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function make(base) {
    var s = { id: base.id, name: base.name, p: base.p, fc: base.fc, round: base.round, a: base.a, turn: GK.pick([0, 0, 15, 30, 45, 90, 135, 200, 270, 330]), col: GK.pick(COLORS) };
    if (base.id === 'circle') s.turn = 0;
    return s;
  }
  function pickShapes(rule, nIn, nOut) {
    var ins = GK.shuffle(CAT.filter(function (s) { return rule.f(s.a); })), outs = GK.shuffle(CAT.filter(function (s) { return !rule.f(s.a); }));
    return GK.shuffle(ins.slice(0, nIn).concat(outs.slice(0, nOut))).map(make);
  }
  function describe(s) {
    var a = s.a;
    if (a.round) return 'This ' + s.name + ' has a curved edge, no straight sides and no corners, so no right angles.';
    return 'This ' + s.name + ' has ' + a.n + ' sides and ' + a.n + ' corners, with ' + (a.ra === 0 ? 'no right angles' : a.ra === 1 ? '1 right angle' : a.ra + ' right angles') + (a.eq ? ', and all its sides are the same length.' : '.');
  }
  function pim(c) {
    S.pim.classList.remove('cheer', 'hmm', 'sleep'); void S.pim.offsetWidth; if (c) S.pim.classList.add(c);
    clearTimeout(idle); var g = gen; idle = setTimeout(function () { if (g === gen && S.pim) S.pim.classList.add('sleep'); }, 16000);
  }

  /* ---------- Build a round ---------- */
  function build() {
    f.area.innerHTML = ''; f.progress(round, ROUNDS); busy = false;
    var secret = f.level === 'secret';
    var rule = rules[round % rules.length];
    S.rule = rule; S.hint = false;
    var w = el('div', { class: 'gk-sd-world' }); w.innerHTML = BG;
    var sign = el('div', { class: 'gk-sd-sign' }, [el('span', { class: 'gk-sd-st', text: secret ? 'Secret rule' : 'Gate rule: only shapes that' }), el('strong', { text: secret ? '? ? ?' : rule.t })]);
    w.appendChild(sign); S.sign = sign;
    var bench = el('div', { class: 'gk-sd-bench' }, [el('div', { class: 'gk-sd-lab', text: 'Bench' })]); bench.insertAdjacentHTML('beforeend', BENCH);
    var bseat = el('div', { class: 'gk-sd-seat' }); bench.appendChild(bseat);
    var park = el('div', { class: 'gk-sd-park' }, [el('div', { class: 'gk-sd-lab', text: 'Shape Park' })]); park.insertAdjacentHTML('beforeend', GATE);
    var pseat = el('div', { class: 'gk-sd-seat' }); park.appendChild(pseat);
    var mid = el('div', { class: 'gk-sd-mid' });
    var spot = el('div', { class: 'gk-sd-spot' }); mid.appendChild(spot);
    var pimEl = el('div', { class: 'gk-sd-pim', html: PIM }); mid.appendChild(pimEl);
    var stage = el('div', { class: 'gk-sd-stage' }, [bench, mid, park]);
    w.appendChild(stage);
    var queue = el('div', { class: 'gk-sd-queue', 'aria-hidden': 'true' }); w.appendChild(queue);
    f.area.appendChild(w);
    var ctr = el('div', { class: 'gk-sd-ctr' }); f.area.appendChild(ctr);
    S.world = w; S.bseat = bseat; S.pseat = pseat; S.spot = spot; S.pim = pimEl; S.queue = queue; S.ctr = ctr; S.park = park; S.bench = bench;
    pim();
    if (secret) return buildSecret(rule);
    var nIn = GK.rand(1, 2); S.list = pickShapes(rule, nIn, PER - nIn);
    if (!S.list.some(function (s) { return rule.f(s.a); })) S.list[0] = pickShapes(rule, 1, 0)[0];
    S.i = 0;
    var bBench = el('button', { type: 'button', class: 'gk-sd-go bench', text: '◀ Bench' });
    var bHint = el('button', { type: 'button', class: 'gk-tool', text: '🔍 Count' });
    var bGate = el('button', { type: 'button', class: 'gk-sd-go gate', text: 'Gate ▶' });
    bBench.addEventListener('click', function () { choose(false); });
    bGate.addEventListener('click', function () { choose(true); });
    bHint.addEventListener('click', function () { if (busy) return; GK.sfx.flip(); S.hint = true; drawCur(); f.say(describe(S.cur)); pim(); });
    ctr.appendChild(bBench); ctr.appendChild(bHint); ctr.appendChild(bGate);
    nextShape(true);
  }
  function drawQueue() {
    S.queue.innerHTML = '';
    S.list.slice(S.i + 1).forEach(function (s, k) { var q = el('span', { class: 'gk-sd-q', html: shapeSVG(s) }); q.style.animationDelay = (k * 0.15) + 's'; S.queue.appendChild(q); });
  }
  function drawCur() {
    S.spot.innerHTML = '';
    var c = el('div', { class: 'gk-sd-cur' + (RM ? '' : ' walk'), html: shapeSVG(S.cur, S.hint), role: 'img', 'aria-label': 'A ' + S.cur.name });
    S.spot.appendChild(c); S.curEl = c; drag(c);
  }
  function nextShape(first) {
    if (S.i >= S.list.length) { roundDone(); return; }
    S.cur = S.list[S.i]; S.hint = false; S.miss = false; drawCur(); drawQueue(); busy = false;
    var lead = first ? 'Only shapes that ' + S.rule.t + ' may go in. ' : '';
    f.say(lead + 'Drag the shape to the gate or the bench.');
  }
  function drag(c) {
    var x0 = null, dx = 0, id = null;
    c.addEventListener('pointerdown', function (e) { if (busy) return; x0 = e.clientX; dx = 0; id = e.pointerId; c.setPointerCapture(id); c.classList.add('held'); GK.sfx.tap(); });
    c.addEventListener('pointermove', function (e) { if (x0 === null) return; dx = e.clientX - x0; c.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 12 + 'deg)'; S.park.classList.toggle('glow', dx > 50); S.bench.classList.toggle('glow', dx < -50); });
    function up() {
      if (x0 === null) return; x0 = null; c.classList.remove('held'); S.park.classList.remove('glow'); S.bench.classList.remove('glow');
      if (dx > 50) choose(true, dx); else if (dx < -50) choose(false, dx); else c.style.transform = '';
    }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }
  function choose(toPark) {
    if (busy || !S.cur) return;
    var s = S.cur, fits = S.rule.f(s.a);
    if (toPark === fits) {
      busy = true; GK.good(S.curEl); pim('cheer');
      S.hint = true; drawCur(); S.curEl.classList.remove('walk');
      f.say((fits ? 'In you go! ' : 'Bench it! ') + describe(s), 'good');
      if (fits) S.park.classList.add('open');
      later(function () {
        S.curEl.classList.add(toPark ? 'to-park' : 'to-bench');
        later(function () {
          var m = el('span', { class: 'gk-sd-mini land', html: shapeSVG(s) });
          (toPark ? S.pseat : S.bseat).appendChild(m); S.park.classList.remove('open');
          GK.sfx.pop(); if (toPark) (S.inPark = S.inPark || []).push(s);
          S.i++; nextShape(false);
        }, RM ? 120 : 520);
      }, 700);
    } else {
      GK.bad(); pim('hmm'); S.curEl.style.transform = ''; GK.flash(S.curEl, false);
      S.hint = true; drawCur();
      f.say('Hmm, let us count. ' + describe(s) + ' The rule: only shapes that ' + S.rule.t + '. So it goes ' + (fits ? 'through the gate.' : 'on the bench.'), 'bad');
    }
  }
  function roundDone() {
    busy = true; GK.sfx.match(); pim('cheer');
    f.progress(round + 1, ROUNDS);
    later(function () { round++; if (round >= ROUNDS) end(); else build(); }, 900);
  }

  /* ---------- Level 4: the secret rule ---------- */
  function buildSecret(rule) {
    var list = null, opts, tries = 0;
    while (!list && tries++ < 60) {
      var ins = pickShapes(rule, 3, 0), outs = pickShapes(rule, 0, 3);
      if (ins.length < 3 || outs.length < 3) { rule = GK.pick(ALL); continue; }
      var six = ins.concat(outs);
      var others = GK.shuffle(ALL.filter(function (r) { return r !== rule && six.some(function (s) { return r.f(s.a) !== rule.f(s.a); }); }));
      if (others.length < 2) { rule = GK.pick(ALL); continue; }
      list = { ins: ins, outs: outs }; opts = GK.shuffle([rule, others[0], others[1]]);
    }
    S.rule = rule;
    list.ins.forEach(function (s) { S.pseat.appendChild(el('span', { class: 'gk-sd-mini', html: shapeSVG(s, true) })); });
    list.outs.forEach(function (s) { S.bseat.appendChild(el('span', { class: 'gk-sd-mini', html: shapeSVG(s, true) })); });
    S.spot.appendChild(el('div', { class: 'gk-sd-ask', text: '?' }));
    S.six = list.ins.concat(list.outs); S.ins = list.ins;
    var box = el('div', { class: 'gk-sd-cards', role: 'group', 'aria-label': 'Pick the secret rule' });
    opts.forEach(function (r) {
      var b = el('button', { type: 'button', class: 'gk-sd-card', html: '<small>Only shapes that</small>' + r.t });
      b.addEventListener('click', function () { guess(r, b); });
      box.appendChild(b);
    });
    S.ctr.appendChild(box); S.opts = opts; S.cards = box;
    f.say('Pim let these 3 into the park and sent these 3 to the bench. Which rule is on the gate?');
  }
  function guess(r, b) {
    if (busy) return;
    if (r === S.rule) {
      busy = true; GK.good(b); GK.flash(b, true); pim('cheer');
      S.sign.querySelector('strong').textContent = r.t; S.sign.classList.add('flip');
      (S.inPark = S.inPark || []).push(S.ins[0]);
      f.say('You cracked it! Every park shape and no bench shape ' + r.t.replace('have', 'has').replace(/^are/, 'is') + '.', 'good');
      later(roundDone, 1400);
    } else {
      GK.bad(); GK.flash(b, false); pim('hmm'); b.disabled = true;
      var rr = S.rule, bad = S.six.filter(function (s) { return r.f(s.a) !== rr.f(s.a); })[0];
      var inPark = rr.f(bad.a);
      f.say('Not that one. Look at the ' + bad.name + (inPark ? ' in the park. ' : ' on the bench. ') + describe(bad) + ' That rule would ' + (inPark ? 'keep it out.' : 'let it in.'), 'bad');
    }
  }

  /* ---------- End ---------- */
  function end() {
    var txt = { sides: 'You counted the sides of every shape at the gate.', corners: 'Corners and right angles, spotted and sorted!', two: 'Two clues at once. That is real detective work!', secret: 'Eight secret rules cracked. You think like a mathematician!' }[f.level];
    GK.finish(f, { title: 'Shape Park is full!', text: txt, sheet: root.dataset.sheet, onReplay: start });
    var e = f.area.querySelector('.gk-end');
    if (e) {
      var pk = el('div', { class: 'gk-sd-endpark', 'aria-hidden': 'true' });
      (S.inPark || []).slice(0, 16).forEach(function (s, i) { var m = el('span', { class: 'gk-sd-mini land', html: shapeSVG(s) }); m.style.animationDelay = (i * 0.08) + 's'; pk.appendChild(m); });
      var p = el('div', { class: 'gk-sd-pim cheer', html: PIM }); pk.appendChild(p);
      e.insertBefore(pk, e.children[1]);
    }
  }
  function start() {
    gen++; round = 0; busy = false; S = {};
    var src = f.level === 'secret' ? ALL : RULES[f.level];
    rules = GK.shuffle(src); while (rules.length < ROUNDS) rules = rules.concat(GK.shuffle(src));
    build();
  }

  GK.solve = function () {
    if (busy || !S.world || !document.body.contains(S.world)) return;
    if (f.level === 'secret') { var i = S.opts.indexOf(S.rule); guess(S.rule, S.cards.children[i]); return; }
    if (S.cur) choose(S.rule.f(S.cur.a));
  };

  f = GK.frame({ root: root, rounds: ROUNDS, levels: LEVELS, onLevel: start });
  start();
})();
