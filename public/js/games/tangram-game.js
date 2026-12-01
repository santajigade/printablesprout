/* Tangram Workshop: slide and turn the 7 tangram pieces to fill each shadow shape, with Pom the panda. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg', U = 40;
  var BASE = { L: [[0, 0], [4, 0], [2, 2]], M: [[0, 0], [2, 0], [0, 2]], S: [[0, 0], [2, 0], [1, 1]], Q: [[1, 0], [2, 1], [1, 2], [0, 1]], P: [[0, 0], [2, 0], [3, 1], [1, 1]] };
  var NAME = { L: 'big triangle', M: 'medium triangle', S: 'small triangle', Q: 'square', P: 'parallelogram' };
  var COLORS = { L: ['#ef5b6b', '#f59a3c'], M: ['#f7cf3d'], S: ['#55c08a', '#2fb5c4'], Q: ['#4a8fe0'], P: ['#9b6fd6'] };
  var CEN = [[0.5, 1 / 6], [5 / 6, 0.5], [0.5, 5 / 6], [1 / 6, 0.5]];

  // 8 orientations for the parallelogram (4 turns, then flipped), 4 for the rest
  var OR = {}, QS = {};
  Object.keys(BASE).forEach(function (k) {
    OR[k] = []; QS[k] = [];
    (k === 'P' ? [0, 1] : [0]).forEach(function (fl) {
      var pts = BASE[k].map(function (p) { return fl ? [-p[0], p[1]] : [p[0], p[1]]; });
      for (var o = 0; o < 4; o++) {
        var q = pts;
        for (var r = 0; r < o; r++) q = q.map(function (p) { return [-p[1], p[0]]; });
        var mx = Math.min.apply(null, q.map(function (p) { return p[0]; })), my = Math.min.apply(null, q.map(function (p) { return p[1]; }));
        q = q.map(function (p) { return [p[0] - mx, p[1] - my]; });
        OR[k].push(q); QS[k].push(quarters(q));
      }
    });
  });
  function inside(x, y, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
    }
    return c;
  }
  // a piece covers whole quarter cells (each grid square cut by both diagonals)
  function quarters(poly) {
    var out = [], w = 0, h = 0;
    poly.forEach(function (p) { w = Math.max(w, p[0]); h = Math.max(h, p[1]); });
    for (var i = 0; i < w; i++) for (var j = 0; j < h; j++) for (var k = 0; k < 4; k++)
      if (inside(i + CEN[k][0], j + CEN[k][1], poly)) out.push([i, j, k]);
    return out;
  }
  function size(k, o) { var w = 0, h = 0; OR[k][o].forEach(function (p) { w = Math.max(w, p[0]); h = Math.max(h, p[1]); }); return [w, h]; }
  function keysOf(k, o, x, y) { return QS[k][o].map(function (q) { return (q[0] + x) + ',' + (q[1] + y) + ',' + q[2]; }); }

  var LEVELS = [
    { key: 'magic', label: '1 Shape magic', puzzles: [
      { name: 'Square', sol: [['S', 1, 0, 0], ['S', 3, 1, 0]], ask: 'Make a square with the 2 small triangles.', done: 'Two small triangles make a square. They cover the same space!' },
      { name: 'Medium triangle', sol: [['S', 0, 0, 0], ['S', 3, 0, 0]], ask: 'Now make the medium triangle with 2 small triangles.', done: 'The medium triangle is the same size as 2 small triangles.' },
      { name: 'Parallelogram', sol: [['S', 0, 0, 0], ['S', 2, 1, 0]], ask: 'Make a slanted parallelogram from 2 small triangles.', done: 'Square, medium triangle and parallelogram: all three have the same area!' },
      { name: 'Big triangle', sol: [['M', 1, 0, 0], ['S', 0, 2, 0], ['S', 3, 2, 0]], ask: 'Build a big triangle from the medium triangle and 2 small ones.', done: 'A big triangle is as big as 4 small triangles.' },
      { name: 'Giant triangle', sol: [['L', 0, 0, 0], ['L', 3, 0, 0]], ask: 'Join the 2 big triangles into one giant triangle.', done: 'Two big triangles make a giant triangle. That is half of the whole tangram!' },
    ] },
    { key: 'pictures', label: '2 Picture builds', puzzles: [
      { name: 'Fish', sol: [['L', 1, 0, 0], ['L', 3, 2, 0], ['S', 0, 3, 1], ['S', 2, 3, 2]], ask: 'Build the fish. The small triangles make its tail.', done: 'Splash! The fish swims off.' },
      { name: 'Sailboat', sol: [['M', 2, 0, 2], ['P', 0, 0, 4], ['L', 3, 2, 0], ['S', 0, 2, 4]], ask: 'Build the sailboat. The parallelogram helps make the boat.', done: 'The sailboat is ready to sail.' },
      { name: 'House', sol: [['L', 1, 0, 0], ['M', 3, 0, 2], ['L', 3, 2, 0], ['S', 2, 2, 3], ['S', 1, 3, 2]], ask: 'Build the house with a pointy roof.', done: 'A cozy house, built from 5 pieces.' },
      { name: 'Arrow', sol: [['L', 0, 0, 1], ['M', 3, 0, 1], ['S', 2, 2, 2], ['S', 1, 3, 1], ['L', 3, 4, 0]], ask: 'Build the arrow. Which piece makes the point?', done: 'The arrow points the way to level 3.' },
      { name: 'Bowl', sol: [['L', 0, 0, 0], ['L', 2, 2, 0], ['S', 0, 4, 0], ['Q', 0, 5, 0], ['S', 0, 6, 0]], ask: 'Build the wide bowl. Look at the slanted sides.', done: 'A bowl for Pom\'s bamboo soup!' },
    ] },
    { key: 'master', label: '3 Master builder', puzzles: [
      { name: 'Big square', sol: [['L', 0, 0, 0], ['L', 3, 0, 0], ['S', 2, 0, 3], ['Q', 0, 1, 2], ['S', 1, 2, 1], ['M', 2, 2, 2], ['P', 1, 3, 0]], ask: 'All 7 pieces fit together into one big square. Can you put them back?', done: 'Each big triangle is 1/4 of the square, and each small triangle is 1/16.' },
      { name: 'Cat', sol: [['M', 2, 2, 2], ['S', 0, 2, 4], ['L', 0, 1, 1], ['Q', 0, 1, 2], ['P', 2, 0, 4], ['S', 2, 0, 3], ['L', 3, 0, 0]], ask: 'Build the cat with all 7 pieces. Start with the big triangles.', done: 'Meow! The cat is done.' },
      { name: 'Fox', sol: [['S', 3, 2, 2], ['Q', 0, 2, 3], ['L', 1, 2, 0], ['P', 1, 4, 0], ['M', 0, 2, 0], ['L', 1, 0, 0], ['S', 3, 0, 0]], ask: 'Build the fox face. Find the pieces for the two ears.', done: 'A clever fox with pointy ears.' },
      { name: 'Bird', sol: [['S', 0, 1, 3], ['S', 2, 1, 2], ['L', 0, 2, 2], ['Q', 1, 2, 3], ['P', 1, 5, 2], ['L', 2, 1, 0], ['M', 0, 0, 2]], ask: 'Build the flying bird. Its wings stretch out wide.', done: 'Tweet! The bird flies up.' },
      { name: 'Submarine', sol: [['P', 2, 3, 0], ['L', 0, 3, 1], ['S', 2, 2, 0], ['M', 2, 5, 1], ['L', 2, 1, 1], ['S', 0, 1, 1], ['Q', 2, 0, 1]], ask: 'Build the submarine. The tower on top is the tricky part.', done: 'The submarine dives under the waves.' },
      { name: 'Pencil', sol: [['L', 1, 1, 0], ['M', 0, 3, 0], ['S', 0, 1, 0], ['L', 3, 1, 2], ['P', 1, 2, 4], ['Q', 2, 0, 0], ['S', 1, 1, 5]], ask: 'Last one: the tall pencil. The point is at the bottom.', done: 'You built every shape. You are a master builder!' },
    ] },
  ];

  var f, lv, idx, pieces, sel, busy, target, tsize, ox, oy, svg, layers, pom, shelf, wide, W, H, board, tray, ghostT, hints;

  function s(tag, a, parent) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; }
  function pts(poly) { return poly.map(function (p) { return (p[0] * U) + ',' + (p[1] * U); }).join(' '); }
  function level() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }

  function build() {
    f.area.innerHTML = '';
    wide = f.area.clientWidth >= 620;
    W = wide ? 18 : 10; H = wide ? 11 : 17;
    board = { x: 0, y: 2, w: 10, h: wide ? 9 : 8 };
    tray = wide ? { x: 10, y: 2, w: 8, h: 9 } : { x: 0, y: 10, w: 10, h: 7 };
    var wrap = GK.el('div', { class: 'gk-tg-scene' + (wide ? '' : ' gk-tg-tall') });
    svg = s('svg', { viewBox: '0 0 ' + (W * U) + ' ' + (H * U), class: 'gk-tg-svg', role: 'img', 'aria-label': 'Tangram board' });
    var defs = s('defs', {}, svg);
    var g1 = s('radialGradient', { id: 'gk-tg-lamp', cx: '50%', cy: '35%', r: '70%' }, defs);
    s('stop', { offset: '0', 'stop-color': '#fffbea' }, g1); s('stop', { offset: '1', 'stop-color': '#f6e2b8' }, g1);
    var g2 = s('linearGradient', { id: 'gk-tg-gold', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    s('stop', { offset: '0', 'stop-color': '#ffe27a' }, g2); s('stop', { offset: '1', 'stop-color': '#f2a93b' }, g2);
    // night sky strip with a shelf for finished shapes
    s('rect', { width: W * U, height: 2 * U, fill: '#2c2f6b' }, svg);
    for (var i = 0; i < 14; i++) s('circle', { cx: (i * 53 + 31) % (W * U), cy: 10 + (i * 37) % 50, r: i % 3 ? 1.6 : 2.6, fill: '#fff6c8', class: i % 4 ? '' : 'gk-tg-twinkle' }, svg);
    s('rect', { x: 2.4 * U, y: 1.7 * U, width: (W - 2.6) * U, height: 10, rx: 5, fill: '#a8703f' }, svg);
    shelf = s('g', {}, svg);
    // paper screen board with lamp glow and grid dots
    s('rect', { x: board.x * U + 4, y: board.y * U + 4, width: board.w * U - 8, height: board.h * U - 8, rx: 18, fill: 'url(#gk-tg-lamp)', stroke: '#c79a5b', 'stroke-width': 4 }, svg);
    for (var gx = 1; gx < board.w; gx++) for (var gy = 1; gy < board.h; gy++) s('circle', { cx: (board.x + gx) * U, cy: (board.y + gy) * U, r: 1.8, fill: '#d8bf93' }, svg);
    // felt tray
    s('rect', { x: tray.x * U + 4, y: tray.y * U + 4, width: tray.w * U - 8, height: tray.h * U - 8, rx: 18, fill: '#d6efe4', stroke: '#7fbfa5', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, svg);
    layers = { shadow: s('g', {}, svg), ghost: s('g', {}, svg), pieces: s('g', {}, svg) };
    drawPom();
    wrap.appendChild(svg);
    f.area.appendChild(wrap);
    var bar = GK.el('div', { class: 'gk-tg-tools' });
    [['⟳ Turn', turnSel, 'gk-tg-turn'], ['⇋ Flip', flipSel, 'gk-tg-flip'], ['💡 Hint', hint, ''], ['↺ Restart', function () { GK.sfx.pop(); startPuzzle(); }, '']].forEach(function (b) {
      var btn = GK.el('button', { type: 'button', class: 'gk-tool ' + b[2], text: b[0] });
      btn.addEventListener('click', b[1]); bar.appendChild(btn);
    });
    f.area.appendChild(bar);
    svg.addEventListener('pointerdown', down);
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
  }

  function drawPom() {
    pom = s('g', { class: 'gk-tg-pom' }, svg);
    var c = { cx: 46, cy: 50 };
    s('circle', { cx: c.cx - 26, cy: c.cy - 24, r: 13, fill: '#2b2320' }, pom);
    s('circle', { cx: c.cx + 26, cy: c.cy - 24, r: 13, fill: '#2b2320' }, pom);
    s('ellipse', { cx: c.cx, cy: c.cy, rx: 36, ry: 32, fill: '#fff', stroke: '#2b2320', 'stroke-width': 3 }, pom);
    s('ellipse', { cx: c.cx - 14, cy: c.cy - 2, rx: 10, ry: 13, fill: '#2b2320', transform: 'rotate(25 ' + (c.cx - 14) + ' ' + (c.cy - 2) + ')' }, pom);
    s('ellipse', { cx: c.cx + 14, cy: c.cy - 2, rx: 10, ry: 13, fill: '#2b2320', transform: 'rotate(-25 ' + (c.cx + 14) + ' ' + (c.cy - 2) + ')' }, pom);
    var eyes = s('g', { class: 'gk-tg-eyes' }, pom);
    s('circle', { cx: c.cx - 13, cy: c.cy - 3, r: 4, fill: '#fff' }, eyes);
    s('circle', { cx: c.cx + 13, cy: c.cy - 3, r: 4, fill: '#fff' }, eyes);
    s('ellipse', { cx: c.cx, cy: c.cy + 10, rx: 5, ry: 3.5, fill: '#2b2320' }, pom);
    s('path', { d: 'M' + (c.cx - 8) + ' ' + (c.cy + 16) + ' q8 8 16 0', fill: 'none', stroke: '#2b2320', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, pom);
    s('circle', { cx: c.cx - 25, cy: c.cy + 12, r: 5, fill: '#f7a1b5', opacity: .8 }, pom);
    s('circle', { cx: c.cx + 25, cy: c.cy + 12, r: 5, fill: '#f7a1b5', opacity: .8 }, pom);
  }
  function react(kind) { pom.classList.remove('yay', 'hmm'); void pom.getBBox(); pom.classList.add(kind); }

  function drawShelf() {
    shelf.innerHTML = '';
    var list = level().puzzles, gap = (W - 2.8) * U / list.length;
    list.forEach(function (p, i) {
      var box = bbox(p.sol), sc = Math.min(0.9 * U / Math.max(box[2], box[3]), 13);
      var g = s('g', { transform: 'translate(' + (2.6 * U + gap * i + gap / 2 - box[2] * sc / 2) + ',' + (1.68 * U - box[3] * sc) + ') scale(' + (sc / U) + ')' }, shelf);
      p.sol.forEach(function (e) { s('polygon', { points: pts(OR[e[0]][e[1]].map(function (q) { return [q[0] + e[2], q[1] + e[3]]; })), fill: i < idx ? 'url(#gk-tg-gold)' : '#4a4f93', stroke: i < idx ? '#f2a93b' : '#4a4f93', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g); });
      if (i === idx) g.setAttribute('class', 'gk-tg-now');
    });
  }
  function bbox(sol) {
    var w = 0, h = 0;
    sol.forEach(function (e) { var z = size(e[0], e[1]); w = Math.max(w, e[2] + z[0]); h = Math.max(h, e[3] + z[1]); });
    return [0, 0, w, h];
  }

  function startLevel() { idx = 0; hints = 0; build(); startPuzzle(); }

  function startPuzzle() {
    var P = level().puzzles[idx];
    busy = false; sel = null;
    layers.shadow.innerHTML = ''; layers.ghost.innerHTML = ''; layers.pieces.innerHTML = '';
    var box = bbox(P.sol);
    ox = board.x + Math.floor((board.w - box[2]) / 2); oy = board.y + Math.floor((board.h - box[3]) / 2);
    target = {}; tsize = 0;
    var sh = s('g', { class: 'gk-tg-shadow' }, layers.shadow);
    P.sol.forEach(function (e) {
      keysOf(e[0], e[1], e[2] + ox, e[3] + oy).forEach(function (k) { target[k] = 1; tsize++; });
      s('polygon', { points: pts(OR[e[0]][e[1]].map(function (q) { return [q[0] + e[2] + ox, q[1] + e[3] + oy]; })), fill: '#463f6e', stroke: '#463f6e', 'stroke-width': 3, 'stroke-linejoin': 'round' }, sh);
    });
    // the pieces this shape needs, scattered in the tray in random turns
    var used = {};
    pieces = P.sol.map(function (e) {
      var n = used[e[0]] = (used[e[0]] || 0) + 1;
      return { k: e[0], color: COLORS[e[0]][n - 1], o: 0, x: 0, y: 0 };
    });
    pack();
    pieces.forEach(function (p, i) {
      p.el = s('g', { class: 'gk-tg-piece', tabindex: '0', role: 'button', 'data-i': i });
      p.poly = s('polygon', { fill: p.color, stroke: '#2b2320', 'stroke-width': 3, 'stroke-linejoin': 'round' }, p.el);
      p.el.addEventListener('keydown', key);
      p.el.addEventListener('focus', function () { select(p); });
      layers.pieces.appendChild(p.el);
      draw(p);
    });
    drawShelf();
    f.progress(idx, level().puzzles.length);
    tools();
    f.say((idx === 0 && f.level === 'magic' ? 'Drag a piece onto the shadow. Tap a piece to turn it. ' : '') + P.ask);
  }

  function pack() {
    for (var t = 0; t < 60; t++) {
      var gap = t < 30 ? 1 : 0, pad = t < 45 ? 1 : 0;
      var x0 = tray.x + pad, y0 = tray.y + pad, x1 = tray.x + tray.w - pad, y1 = tray.y + tray.h - pad;
      var ok = true, cx = x0, cy = y0, rowH = 0;
      var order = GK.shuffle(pieces);
      for (var i = 0; i < order.length; i++) {
        var p = order[i];
        p.o = t < 55 ? GK.rand(0, OR[p.k].length - 1) : 0;
        var z = size(p.k, p.o);
        if (cx + z[0] > x1) { cx = x0; cy += rowH + gap; rowH = 0; }
        if (cy + z[1] > y1 || cx + z[0] > x1) { ok = false; break; }
        p.x = cx; p.y = cy; cx += z[0] + gap; rowH = Math.max(rowH, z[1]);
      }
      if (ok) return;
    }
  }

  function draw(p, fx, fy) {
    p.poly.setAttribute('points', pts(OR[p.k][p.o]));
    p.el.style.transform = 'translate(' + ((fx == null ? p.x : fx) * U) + 'px,' + ((fy == null ? p.y : fy) * U) + 'px)';
    p.el.setAttribute('aria-label', NAME[p.k] + (p.inside ? ', placed on the shadow' : ''));
  }

  function select(p) {
    sel = p;
    pieces.forEach(function (q) { q.el.classList.toggle('sel', q === p); });
    tools();
  }
  function tools() {
    var flip = f.area.querySelector('.gk-tg-flip'), turn = f.area.querySelector('.gk-tg-turn');
    if (flip) flip.disabled = !(sel && sel.k === 'P');
    if (turn) turn.disabled = !sel;
  }

  /* ---------- dragging ---------- */
  var drag = null;
  function svgPt(e) { var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(m.inverse()); return { x: p.x / U, y: p.y / U }; }
  function down(e) {
    if (busy) return;
    var g = e.target.closest ? e.target.closest('.gk-tg-piece') : null; if (!g) return;
    var p = pieces[+g.getAttribute('data-i')]; if (!p) return;
    e.preventDefault();
    var pt = svgPt(e);
    drag = { p: p, dx: pt.x - p.x, dy: pt.y - p.y, sx: e.clientX, sy: e.clientY, moved: false, id: e.pointerId };
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    layers.pieces.appendChild(p.el); select(p);
    p.el.classList.add('held');
    GK.sfx.tap();
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 7) drag.moved = true;
    if (!drag.moved) return;
    var pt = svgPt(e), z = size(drag.p.k, drag.p.o);
    var x = Math.max(0, Math.min(W - z[0], pt.x - drag.dx)), y = Math.max(0, Math.min(H - z[1], pt.y - drag.dy));
    draw(drag.p, x, y); drag.fx = x; drag.fy = y;
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    d.p.el.classList.remove('held');
    if (!d.moved) { turn(d.p); return; }
    d.p.x = Math.round(d.fx); d.p.y = Math.round(d.fy);
    settle(d.p);
  }
  function key(e) {
    var p = pieces[+e.currentTarget.getAttribute('data-i')]; if (!p || busy) return;
    var m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (m) { e.preventDefault(); var z = size(p.k, p.o); p.x = Math.max(0, Math.min(W - z[0], p.x + m[0])); p.y = Math.max(0, Math.min(H - z[1], p.y + m[1])); settle(p, true); }
    else if (e.key === 'Enter' || e.key === ' ' || e.key === 'r' || e.key === 'R') { e.preventDefault(); turn(p); }
    else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); flip(p); }
  }
  function turnSel() { if (sel) turn(sel); }
  function flipSel() { if (sel) flip(sel); }
  function reorient(p, o) {
    var a = size(p.k, p.o), b = size(p.k, o);
    var cx = p.x + a[0] / 2, cy = p.y + a[1] / 2;
    p.o = o;
    p.x = Math.max(0, Math.min(W - b[0], Math.round(cx - b[0] / 2))); p.y = Math.max(0, Math.min(H - b[1], Math.round(cy - b[1] / 2)));
    p.el.classList.remove('spin'); void p.el.getBBox(); p.el.classList.add('spin');
  }
  function turn(p) {
    if (busy) return;
    select(p);
    reorient(p, (p.o % 4 + 1) % 4 + (p.o >= 4 ? 4 : 0));
    GK.sfx.flip(); settle(p, true);
  }
  function flip(p) {
    if (busy || p.k !== 'P') return;
    select(p);
    reorient(p, p.o >= 4 ? p.o - 4 : p.o + 4);
    GK.sfx.flip(); settle(p, true);
  }

  /* ---------- checking ---------- */
  function settle(p, quiet) {
    draw(p);
    var was = p.inside;
    evaluate();
    if (p.inside && !was) {
      GK.sfx.pop(); react('yay');
      p.el.classList.remove('snap'); void p.el.getBBox(); p.el.classList.add('snap');
    }
    if (checkWin()) return;
    if (p.inside) {
      if (p.overlap) { f.say('Two pieces are on top of each other. Slide one to an empty part of the shadow.', 'bad'); react('hmm'); }
      else {
        var left = pieces.filter(function (q) { return !q.inside; }).length;
        f.say('The ' + NAME[p.k] + ' fits in the shadow. ' + (left ? left + ' piece' + (left > 1 ? 's' : '') + ' to go.' : 'Some pieces need to move. Look for empty shadow.'));
      }
    } else if (onBoard(p) && !quiet) {
      GK.bad(); react('hmm');
      f.say('Part of the ' + NAME[p.k] + ' sticks out of the shadow. Try turning it or sliding it.', 'bad');
    } else if (!quiet) f.say('Tap the ' + NAME[p.k] + ' to turn it. Drag it onto the dark shadow.');
    else f.say(NAME[p.k].charAt(0).toUpperCase() + NAME[p.k].slice(1) + ' turned. Drag it to the shadow when it looks right.');
  }
  function onBoard(p) { var z = size(p.k, p.o); var cx = p.x + z[0] / 2, cy = p.y + z[1] / 2; return cx > board.x && cx < board.x + board.w && cy > board.y && cy < board.y + board.h; }
  function evaluate() {
    var count = {};
    pieces.forEach(function (p) {
      p.keys = keysOf(p.k, p.o, p.x, p.y);
      p.inside = p.keys.every(function (k) { return target[k]; });
      p.keys.forEach(function (k) { count[k] = (count[k] || 0) + 1; });
    });
    pieces.forEach(function (p) {
      p.overlap = p.keys.some(function (k) { return count[k] > 1; });
      p.el.classList.toggle('in', p.inside && !p.overlap);
      draw(p);
    });
    var filled = 0; for (var k in count) if (target[k] && count[k] === 1) filled++;
    return filled;
  }
  function checkWin() {
    var filled = evaluate();
    if (filled !== tsize || !pieces.every(function (p) { return p.inside && !p.overlap; })) return false;
    var P = level().puzzles[idx];
    busy = true; idx++;
    GK.good(svg); react('yay');
    layers.shadow.firstChild.classList.add('glow');
    pieces.forEach(function (p) { p.el.classList.add('won'); });
    f.say(P.name + ' done! ' + P.done, 'good');
    drawShelf(); f.progress(idx, level().puzzles.length);
    setTimeout(function () {
      if (idx >= level().puzzles.length) {
        var next = LEVELS[LEVELS.indexOf(level()) + 1];
        GK.finish(f, { title: level().label.slice(2) + ': all built!', text: 'You built ' + level().puzzles.map(function (q) { return q.name.toLowerCase(); }).join(', ') + '.' + (next ? ' Try ' + next.label.slice(2) + ' next.' : ' Now try making your own shapes with paper tangram pieces.'), sheet: root.dataset.sheet, onReplay: startLevel });
      } else startPuzzle();
    }, 1100);
    return true;
  }

  /* a piece position from the answer that no piece covers yet */
  function missing() {
    var P = level().puzzles[idx], out = [];
    P.sol.forEach(function (e) {
      var ks = keysOf(e[0], e[1], e[2] + ox, e[3] + oy).sort().join('|');
      var hit = pieces.some(function (p) { return p.k === e[0] && p.keys && p.keys.slice().sort().join('|') === ks; });
      if (!hit) out.push({ e: e, ks: ks });
    });
    return out;
  }
  function hint() {
    if (busy) return;
    evaluate();
    var m = missing(); if (!m.length) return;
    var e = m[0].e; hints++;
    GK.sfx.pop(); react('hmm');
    layers.ghost.innerHTML = '';
    s('polygon', { points: pts(OR[e[0]][e[1]].map(function (q) { return [q[0] + e[2] + ox, q[1] + e[3] + oy]; })), fill: 'rgba(255,255,255,.35)', stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '10 7', 'stroke-linejoin': 'round', class: 'gk-tg-ghost' }, layers.ghost);
    clearTimeout(ghostT); ghostT = setTimeout(function () { layers.ghost.innerHTML = ''; }, 3200);
    f.say('Look at the dashed outline. A ' + NAME[e[0]] + ' goes there.' + (e[0] === 'P' ? ' You may need to flip it.' : ''));
  }

  GK.solve = function () {
    if (busy) return;
    evaluate();
    var m = missing(); if (!m.length) { checkWin(); return; }
    var e = m[0].e;
    var free = pieces.filter(function (p) {
      if (p.k !== e[0]) return false;
      var ks = p.keys.slice().sort().join('|');
      return !level().puzzles[idx].sol.some(function (x) { return x[0] === p.k && keysOf(x[0], x[1], x[2] + ox, x[3] + oy).sort().join('|') === ks; });
    });
    var p = free[0]; if (!p) return;
    p.o = e[1]; p.x = e[2] + ox; p.y = e[3] + oy;
    layers.pieces.appendChild(p.el); select(p);
    settle(p, true);
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 5, onLevel: function () { GK.sfx.pop(); startLevel(); } });
  startLevel();
})();
