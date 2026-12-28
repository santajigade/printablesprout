/* Ruby's Traffic Jam (traffic jam puzzle game, ages 6 to 10).
   Ruby the little red car is stuck in a busy parking lot. Slide the other cars
   and trucks forward and back along their lanes to open a path to the exit.
   Every solved lot adds a scoop to Ruby's ice cream cone. All puzzles were made
   for this game and checked with a solver. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'a', label: '1 Driveway' },
    { key: 'b', label: '2 Parking lot' },
    { key: 'c', label: '3 Busy street' },
    { key: 'd', label: '4 Gridlock' },
  ];
  /* each puzzle: v = [row, col, length, horizontal(1) or vertical(0)], first is Ruby; m = fewest moves */
  var PUZ = {
    a: [
      { v: [[2,0,2,1],[4,0,2,1],[1,4,2,0],[2,3,2,0]], m: 3 },
      { v: [[2,2,2,1],[5,4,2,1],[1,5,3,0]], m: 3 },
      { v: [[2,0,2,1],[0,3,3,1],[1,2,3,0],[1,3,2,1],[0,0,2,1],[4,2,3,1]], m: 3 },
      { v: [[2,2,2,1],[4,3,2,0],[1,4,2,0],[3,4,2,1],[4,1,2,1],[0,2,3,1]], m: 3 }
    ],
    b: [
      { v: [[2,0,2,1],[3,1,2,0],[0,3,3,0],[4,0,2,0],[3,2,2,1],[5,3,3,1],[0,4,2,0],[3,4,2,0],[1,2,2,0]], m: 7 },
      { v: [[2,2,2,1],[2,5,2,0],[1,4,3,0],[5,3,3,1],[0,0,3,0],[4,2,2,0],[3,1,2,0],[3,2,2,1]], m: 7 },
      { v: [[2,0,2,1],[0,3,3,1],[1,4,2,1],[4,3,2,0],[2,3,2,0],[4,1,2,1],[0,2,3,0],[3,0,2,0]], m: 8 },
      { v: [[2,0,2,1],[2,4,2,0],[3,2,2,0],[0,2,2,1],[4,3,2,1],[1,2,2,0],[4,5,2,0],[1,3,2,0],[0,0,2,1]], m: 8 }
    ],
    c: [
      { v: [[2,0,2,1],[2,3,2,0],[3,5,2,0],[0,5,2,0],[4,2,2,0],[0,1,3,1],[1,0,2,1],[5,4,2,1],[1,2,3,1],[3,4,2,0],[2,2,2,0]], m: 13 },
      { v: [[2,0,2,1],[4,4,2,0],[2,4,2,0],[2,3,3,0],[5,2,2,1],[2,2,2,0],[0,3,3,1],[1,0,2,1],[4,5,2,0],[3,0,2,0],[4,1,2,1]], m: 13 },
      { v: [[2,0,2,1],[4,0,2,0],[0,4,2,1],[0,2,3,0],[1,4,2,0],[2,5,3,0],[4,2,3,1],[3,0,2,1],[5,3,3,1],[5,1,2,1],[0,0,2,1]], m: 14 },
      { v: [[2,0,2,1],[1,2,3,0],[1,3,2,0],[0,2,2,1],[4,3,2,1],[1,4,2,0],[0,5,3,0],[5,4,2,1],[4,1,2,0],[4,0,2,0],[0,0,2,1]], m: 19 }
    ],
    d: [
      { v: [[2,0,2,1],[4,1,2,1],[4,3,2,0],[3,2,3,1],[0,1,3,1],[3,0,2,0],[1,2,2,0],[0,5,2,0],[1,3,2,0],[3,5,2,0],[5,4,2,1]], m: 20 },
      { v: [[2,1,2,1],[1,5,2,0],[1,4,2,0],[0,4,2,1],[4,2,3,1],[4,0,2,1],[0,0,3,0],[4,5,2,0],[3,0,2,1],[3,2,2,1],[0,2,2,0],[0,3,2,0]], m: 21 },
      { v: [[2,0,2,1],[2,2,3,0],[4,4,2,1],[0,5,2,0],[0,2,3,1],[5,2,2,1],[1,4,2,0],[2,5,2,0],[1,3,2,0],[4,0,2,0],[0,0,2,1]], m: 21 }
    ]
  };
  var N = 6, ER = 2, C = 96, OX = 24, OY = 24, NS = 'http://www.w3.org/2000/svg';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLS = ['#2f7fd8', '#f2a541', '#7bb661', '#9b6bd6', '#18a3a3', '#f06fa8', '#f2c14e', '#5b6b8a', '#ff8a3d', '#3fb36a', '#c58a4a', '#6aa9e9'];
  var FLAV = ['#ffb6d0', '#fff1c1', '#a8e6a1', '#c9a27a', '#b9d7ff', '#ffd27a', '#e3b7ff', '#ff9f9f'];
  var f, pz, pi, st, hist, moves, hints, busy, tok = 0, svg, carsG, ruby, cone, countEl, bestEl, idleT, scoops = [], sel = 0;

  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 250) : ms); }
  function mk(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function mood(c) {
    if (!ruby) return; ruby.classList.remove('yay', 'hmm', 'nap'); void ruby.offsetWidth; if (c) ruby.classList.add(c);
    clearTimeout(idleT); idleT = setTimeout(function () { if (ruby) { ruby.classList.remove('yay', 'hmm'); ruby.classList.add('nap'); } }, 16000);
  }

  /* ---------- solver (breadth first search, one move = one vehicle slid any distance) ---------- */
  function grid(s) {
    var g = [], i, k;
    for (i = 0; i < N * N; i++) g.push(-1);
    for (i = 0; i < s.length; i++) for (k = 0; k < pz.v[i][2]; k++) g[pz.v[i][3] ? s[i][0] * N + s[i][1] + k : (s[i][0] + k) * N + s[i][1]] = i;
    return g;
  }
  function range(s, i, g) { /* how far vehicle i can slide back (negative) and forward */
    var v = pz.v[i], r = s[i][0], c = s[i][1], l = v[2], lo = 0, hi = 0;
    if (v[3]) { while (c + lo - 1 >= 0 && g[r * N + c + lo - 1] === -1) lo--; while (c + l + hi < N && g[r * N + c + l + hi] === -1) hi++; }
    else { while (r + lo - 1 >= 0 && g[(r + lo - 1) * N + c] === -1) lo--; while (r + l + hi < N && g[(r + l + hi) * N + c] === -1) hi++; }
    return [lo, hi];
  }
  function key(s) { var o = ''; for (var i = 0; i < s.length; i++) o += s[i][0] + '' + s[i][1]; return o; }
  function solve(s0) {
    var start = key(s0), prev = {}, q = [s0], h = 0; prev[start] = null;
    while (h < q.length) {
      var s = q[h++];
      if (s[0][1] === N - 2) { var path = [], k = key(s); while (prev[k]) { path.unshift(prev[k].mv); k = prev[k].from; } return path; }
      var g = grid(s), ks = key(s);
      for (var i = 0; i < s.length; i++) {
        var rg = range(s, i, g);
        for (var d = rg[0]; d <= rg[1]; d++) {
          if (!d) continue;
          var n = s.slice(); n[i] = pz.v[i][3] ? [s[i][0], s[i][1] + d] : [s[i][0] + d, s[i][1]];
          var nk = key(n);
          if (!(nk in prev)) { prev[nk] = { from: ks, mv: [i, d] }; q.push(n); }
        }
      }
    }
    return null;
  }

  /* ---------- art ---------- */
  function rubySvg() {
    return '<svg viewBox="0 0 150 120" class="gk-tj-ruby" aria-hidden="true"><g class="gk-tj-rbody">' +
      '<ellipse cx="75" cy="112" rx="62" ry="7" fill="#000" opacity=".15"/>' +
      '<path d="M14 82 q0 -22 22 -26 l14 -24 q4 -8 14 -8 h30 q10 0 15 8 l14 24 q20 4 20 26 v10 q0 8 -8 8 H22 q-8 0 -8 -8Z" fill="#e8443a" stroke="#8c1f1a" stroke-width="3.5"/>' +
      '<path d="M56 34 h36 q6 0 9 6 l9 16 H46 l7 -16 q2 -6 3 -6Z" fill="#cfefff" stroke="#8c1f1a" stroke-width="3"/>' +
      '<g class="gk-tj-eyes"><ellipse cx="66" cy="46" rx="6" ry="7" fill="#2b2f3a"/><ellipse cx="88" cy="46" rx="6" ry="7" fill="#2b2f3a"/><circle cx="68" cy="43.5" r="2" fill="#fff"/><circle cx="90" cy="43.5" r="2" fill="#fff"/></g>' +
      '<path class="gk-tj-mouth" d="M60 80 q17 12 34 0" fill="#fff" stroke="#8c1f1a" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="30" cy="74" r="6" fill="#fff3a8" stroke="#8c1f1a" stroke-width="2"/><circle cx="122" cy="74" r="6" fill="#fff3a8" stroke="#8c1f1a" stroke-width="2"/>' +
      '<circle cx="42" cy="100" r="13" fill="#2b2f3a"/><circle cx="42" cy="100" r="5" fill="#c9ced8"/><circle cx="110" cy="100" r="13" fill="#2b2f3a"/><circle cx="110" cy="100" r="5" fill="#c9ced8"/>' +
      '<text class="gk-tj-zz" x="112" y="22" font-size="18" font-weight="800" fill="#6a7aa8">z z</text></g></svg>';
  }
  function coneSvg() {
    var o = '<svg viewBox="0 0 120 200" aria-hidden="true"><path d="M38 128 L60 196 L82 128Z" fill="#e8b25a" stroke="#a8712a" stroke-width="3"/><path d="M44 140 l30 10 M48 156 l22 8 M42 132 l36 28" stroke="#a8712a" stroke-width="2" opacity=".6"/>';
    for (var i = 0; i < scoops.length; i++) {
      var y = 120 - i * 24;
      o += '<g class="' + (i === scoops.length - 1 && scoops.fresh ? 'gk-tj-scoop fresh' : 'gk-tj-scoop') + '"><circle cx="60" cy="' + y + '" r="22" fill="' + scoops[i] + '" stroke="#fff" stroke-width="3"/><circle cx="52" cy="' + (y - 8) + '" r="4" fill="#fff" opacity=".7"/></g>';
    }
    if (!scoops.length) o += '<text x="60" y="112" text-anchor="middle" font-size="16" font-weight="800" fill="#b7a58a">0</text>';
    return o + '</svg>';
  }
  function boardBg() {
    var w = OX * 2 + N * C, o = '<rect x="0" y="0" width="' + (w + 110) + '" height="' + w + '" fill="#9fd88a"/>' +
      '<rect x="6" y="6" width="' + (w - 12) + '" height="' + (w - 12) + '" rx="22" fill="#5d6577"/>' +
      '<rect x="' + (w - 20) + '" y="' + (OY + ER * C + 6) + '" width="134" height="' + (C - 12) + '" fill="#5d6577"/>' +
      '<path d="M' + (w - 4) + ' ' + (OY + ER * C + C / 2) + ' h110" stroke="#fff" stroke-width="5" stroke-dasharray="16 12"/>' +
      '<rect x="' + OX + '" y="' + OY + '" width="' + N * C + '" height="' + N * C + '" rx="10" fill="#6b7386"/>';
    for (var i = 1; i < N; i++) {
      o += '<path d="M' + (OX + i * C) + ' ' + (OY + 8) + ' v' + (N * C - 16) + '" stroke="#8790a3" stroke-width="2" stroke-dasharray="8 10"/>';
      o += '<path d="M' + (OX + 8) + ' ' + (OY + i * C) + ' h' + (N * C - 16) + '" stroke="#8790a3" stroke-width="2" stroke-dasharray="8 10"/>';
    }
    /* exit gate with arrow, and the ice cream stand beyond */
    o += '<path d="M' + (OX + N * C + 4) + ' ' + (OY + ER * C + 18) + ' l16 30 l-16 30" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" class="gk-tj-arrow"/>';
    o += '<g transform="translate(' + (w + 20) + ',' + (OY + ER * C - 120) + ')"><rect x="0" y="40" width="80" height="70" rx="8" fill="#fff4e0" stroke="#a8712a" stroke-width="3"/><path d="M-6 44 h92 l-8 -26 h-76Z" fill="#f06fa8" stroke="#a8712a" stroke-width="3"/><path d="M8 18 v26 M24 18 v26 M40 18 v26 M56 18 v26 M72 18 v26" stroke="#fff" stroke-width="6"/><path d="M30 64 l10 30 l10 -30Z" fill="#e8b25a"/><circle cx="40" cy="60" r="11" fill="#ffb6d0"/></g>';
    o += '<g opacity=".9"><circle cx="' + (w + 40) + '" cy="' + (w - 60) + '" r="26" fill="#6fbf5a"/><circle cx="' + (w + 70) + '" cy="' + (w - 40) + '" r="20" fill="#5aa84a"/><circle cx="' + (w + 50) + '" cy="40" r="22" fill="#6fbf5a"/></g>';
    return o;
  }
  function carSvg(i) {
    var v = pz.v[i], hz = v[3], L = v[2] * C - 12, W = C - 14, col = i ? COLS[(i - 1) % COLS.length] : '#e8443a', dk = 'rgba(0,0,0,.28)', o = '';
    /* drawn pointing right, then rotated for vertical cars */
    o += '<rect x="0" y="0" width="' + L + '" height="' + W + '" rx="18" fill="' + col + '" stroke="' + dk + '" stroke-width="3"/>';
    if (v[2] === 3) { /* truck: cab and a cargo box */
      o += '<rect x="8" y="8" width="' + (L - 92) + '" height="' + (W - 16) + '" rx="8" fill="#fff" opacity=".85"/><path d="M' + (L - 80) + ' 6 v' + (W - 12) + '" stroke="' + dk + '" stroke-width="4"/>';
      o += '<rect x="' + (L - 56) + '" y="12" width="22" height="' + (W - 24) + '" rx="6" fill="#cfefff" stroke="' + dk + '" stroke-width="2"/>';
    } else {
      o += '<rect x="' + (L * .26) + '" y="12" width="' + (L * .42) + '" height="' + (W - 24) + '" rx="12" fill="' + (i ? 'rgba(255,255,255,.35)' : '#ff6b5e') + '"/>';
      o += '<path d="M' + (L * .68) + ' 14 q14 ' + ((W - 28) / 2) + ' 0 ' + (W - 28) + '" fill="#cfefff" stroke="' + dk + '" stroke-width="2"/>';
      o += '<path d="M' + (L * .24) + ' 16 q-9 ' + ((W - 32) / 2) + ' 0 ' + (W - 32) + '" fill="#cfefff" stroke="' + dk + '" stroke-width="2" opacity=".8"/>';
    }
    o += '<rect x="' + (L - 9) + '" y="10" width="7" height="14" rx="3" fill="#fff3a8"/><rect x="' + (L - 9) + '" y="' + (W - 24) + '" width="7" height="14" rx="3" fill="#fff3a8"/>';
    if (!i) o += '<g class="gk-tj-face"><circle cx="' + (L * .52) + '" cy="' + (W * .36) + '" r="7" fill="#fff"/><circle cx="' + (L * .52) + '" cy="' + (W * .64) + '" r="7" fill="#fff"/><circle cx="' + (L * .52 + 2) + '" cy="' + (W * .36) + '" r="3.6" fill="#2b2f3a"/><circle cx="' + (L * .52 + 2) + '" cy="' + (W * .64) + '" r="3.6" fill="#2b2f3a"/><path d="M' + (L * .62) + ' ' + (W * .38) + ' q8 ' + (W * .12) + ' 0 ' + (W * .24) + '" fill="none" stroke="#8c1f1a" stroke-width="3" stroke-linecap="round"/></g>';
    var tr = hz ? '' : ' transform="translate(' + W + ' 0) rotate(90)"';
    return '<g' + tr + '>' + o + '</g>';
  }
  function place(i, dx) {
    var s = st[i], v = pz.v[i], x = OX + s[1] * C + (v[3] ? 6 + (dx || 0) * C : 7), y = OY + s[0] * C + (v[3] ? 7 : 6 + (dx || 0) * C);
    carsG.children[i].setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
  }

  /* ---------- level and puzzle flow ---------- */
  function start(level) {
    tok++; pi = 0; busy = false; scoops = [];
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-tj-wrap' });
    var side = GK.el('div', { class: 'gk-tj-side' });
    var rb = GK.el('div', { class: 'gk-tj-rubybox', html: rubySvg() }); ruby = rb.firstChild;
    cone = GK.el('div', { class: 'gk-tj-cone', title: 'Ruby\'s ice cream cone' });
    var stats = GK.el('div', { class: 'gk-tj-stats' });
    countEl = GK.el('div', { class: 'gk-tj-stat' }); bestEl = GK.el('div', { class: 'gk-tj-stat best' });
    stats.appendChild(countEl); stats.appendChild(bestEl);
    side.appendChild(rb); side.appendChild(stats); side.appendChild(cone);
    var bb = GK.el('div', { class: 'gk-tj-boardbox' });
    var w = OX * 2 + N * C;
    svg = mk('svg', { class: 'gk-tj-board', viewBox: '0 0 ' + (w + 110) + ' ' + w, role: 'application', 'aria-label': 'Parking lot. Tab to a car, then use the arrow keys to slide it.' });
    bb.appendChild(svg);
    var tools = GK.el('div', { class: 'gk-tj-tools' });
    tools.appendChild(GK.el('button', { type: 'button', class: 'gk-tool', text: '↩ Undo', onclick: undo }));
    tools.appendChild(GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint', onclick: hint }));
    tools.appendChild(GK.el('button', { type: 'button', class: 'gk-tool', text: '🔄 Start over', onclick: function () { GK.sfx.flip(); loadPuzzle(); f.say('The lot is back the way it started. Fresh try!'); } }));
    wrap.appendChild(bb); wrap.appendChild(side); wrap.appendChild(tools);
    f.area.appendChild(wrap);
    loadPuzzle();
  }

  function loadPuzzle() {
    tok++; busy = false;
    pz = PUZ[f.level][pi];
    st = pz.v.map(function (v) { return [v[0], v[1]]; });
    hist = []; moves = 0; hints = 0; sel = 0;
    svg.innerHTML = boardBg();
    carsG = mk('g', { class: 'gk-tj-cars' }); svg.appendChild(carsG);
    pz.v.forEach(function (v, i) {
      var g = mk('g', { class: 'gk-tj-car' + (i ? '' : ' ruby'), tabindex: '0', role: 'button', 'aria-label': (i ? (v[2] === 3 ? 'Truck ' : 'Car ') + i : 'Ruby, the red car') + (v[3] ? ', slides left and right' : ', slides up and down') });
      g.innerHTML = carSvg(i);
      carsG.appendChild(g); place(i); bind(g, i);
    });
    f.progress(pi, PUZ[f.level].length);
    cone.innerHTML = coneSvg(); scoops.fresh = false;
    stats();
    mood('');
    f.say(pi === 0 ? intro() : 'Lot ' + (pi + 1) + '. Can Ruby get out in ' + pz.m + ' moves?');
  }
  function intro() {
    return { a: 'Help Ruby reach the ice cream stand! Drag a car along its lane to clear Ruby\'s row.', b: 'Long trucks join the lot. Trucks take up 3 spaces, so plan where they can go.', c: 'A busy street! Think backward: what is in Ruby\'s way, and what blocks that car?', d: 'Gridlock! These lots need 20 moves or more. Take your time, and use Undo freely.' }[f.level];
  }
  function stats() {
    countEl.innerHTML = '<span>Moves</span><b>' + moves + '</b>';
    bestEl.innerHTML = '<span>Best</span><b>' + pz.m + '</b>';
  }

  function bind(g, i) {
    var drag = null;
    function pt(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
    g.addEventListener('pointerdown', function (e) {
      if (busy) return;
      e.preventDefault(); sel = i;
      var p = pt(e), rg = range(st, i, grid(st));
      drag = { x: p.x, y: p.y, lo: rg[0], hi: rg[1], d: 0, id: e.pointerId };
      try { g.setPointerCapture(e.pointerId); } catch (x) {}
      g.classList.add('lift'); GK.sfx.tap(); mood('');
    });
    g.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var p = pt(e), d = (pz.v[i][3] ? p.x - drag.x : p.y - drag.y) / C;
      drag.d = Math.max(drag.lo - .12, Math.min(drag.hi + .12, d));
      place(i, drag.d);
    });
    function up() {
      if (!drag) return;
      var d = Math.round(Math.max(drag.lo, Math.min(drag.hi, drag.d))); drag = null;
      g.classList.remove('lift');
      if (d) commit(i, d);
      else { place(i); blocked(i); }
    }
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', function (e) {
      var hz = pz.v[i][3], k = e.key, d = 0;
      if (hz && k === 'ArrowLeft') d = -1; else if (hz && k === 'ArrowRight') d = 1;
      else if (!hz && k === 'ArrowUp') d = -1; else if (!hz && k === 'ArrowDown') d = 1;
      else return;
      e.preventDefault(); if (busy) return;
      var rg = range(st, i, grid(st));
      if (d < rg[0] || d > rg[1]) { blocked(i); return; }
      commit(i, d);
    });
    g.addEventListener('focus', function () { sel = i; });
  }

  function blocked(i) {
    var rg = range(st, i, grid(st));
    if (!rg[0] && !rg[1]) {
      var el = carsG.children[i]; el.classList.remove('bump'); void el.getBoundingClientRect(); el.classList.add('bump');
      GK.bad(); mood('hmm');
      f.say(i ? 'That one is boxed in. Move a car that blocks it first.' : 'Ruby is boxed in! Clear a space in front of her first.', 'no');
    }
  }

  function commit(i, d) {
    hist.push(st.map(function (s) { return s.slice(); }));
    st[i] = pz.v[i][3] ? [st[i][0], st[i][1] + d] : [st[i][0] + d, st[i][1]];
    moves++; place(i); stats();
    GK.sfx.vroom();
    clearHint();
    if (st[0][1] === N - 2) return escape();
    var free = true, g = grid(st);
    for (var c = st[0][1] + 2; c < N; c++) if (g[ER * N + c] !== -1) free = false;
    if (free) { f.say('The road is clear! Slide Ruby to the exit.', 'ok'); mood('yay'); }
    else if (i === 0) f.say('Vroom! Ruby moved. Keep clearing her row.');
    else f.say(moves === 1 ? 'One move. Every slide counts as one, however far it goes.' : moves + ' moves so far.');
  }

  function undo() {
    if (busy || !hist.length) { GK.sfx.tap(); return; }
    st = hist.pop(); moves = Math.max(0, moves - 1);
    st.forEach(function (s, i) { place(i); }); stats(); clearHint();
    GK.sfx.flip(); f.say('Back one move.');
  }

  function clearHint() { var h = svg && svg.querySelector('.gk-tj-hint'); if (h) h.remove(); carsG && [].forEach.call(carsG.children, function (c) { c.classList.remove('glow'); }); }
  function hint() {
    if (busy) return;
    var path = solve(st);
    if (!path || !path.length) return;
    clearHint(); hints++;
    var mv = path[0], i = mv[0], v = pz.v[i], el = carsG.children[i];
    el.classList.add('glow');
    var s = st[i], len = v[2] * C, off = (len / 2 - 34) * (mv[1] > 0 ? 1 : -1);
    var cx = OX + s[1] * C + (v[3] ? len / 2 + off : C / 2), cy = OY + s[0] * C + (v[3] ? C / 2 : len / 2 + off);
    var rot = v[3] ? (mv[1] > 0 ? 0 : 180) : (mv[1] > 0 ? 90 : -90);
    var a = mk('g', { class: 'gk-tj-hint', transform: 'translate(' + cx + ' ' + cy + ') rotate(' + rot + ')' });
    a.innerHTML = '<circle r="26" fill="#ffd23f" stroke="#a8712a" stroke-width="3"/><path d="M-11 -10 L9 0 L-11 10Z" fill="#a8712a"/>';
    svg.appendChild(a);
    GK.sfx.pop();
    var dir = v[3] ? (mv[1] > 0 ? 'right' : 'left') : (mv[1] > 0 ? 'down' : 'up');
    f.say('Try sliding the glowing ' + (i ? (v[2] === 3 ? 'truck' : 'car') : 'red car') + ' ' + dir + (Math.abs(mv[1]) > 1 ? ' ' + Math.abs(mv[1]) + ' spaces.' : ' one space.') + ' ' + path.length + ' moves from here.');
  }

  function escape() {
    busy = true; mood('yay');
    var el = carsG.children[0]; el.classList.add('zoom');
    GK.sfx.vroom(); later(function () { GK.good(el); }, 200);
    var x0 = OX + st[0][1] * C + 6, y = OY + ER * C + 7, t0 = performance.now(), dur = REDUCED ? 1 : 700;
    (function run(t) {
      var k = Math.min(1, (t - t0) / dur), x = x0 + k * k * 300;
      el.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      if (k < 1) requestAnimationFrame(run);
    })(t0);
    var perfect = moves <= pz.m;
    scoops.push(FLAV[(scoops.length + pi) % FLAV.length]); scoops.fresh = true; cone.innerHTML = coneSvg();
    f.progress(pi + 1, PUZ[f.level].length);
    f.say(perfect ? 'Perfect! ' + moves + ' moves, the fewest possible. A big scoop for Ruby!' : 'Ruby is out in ' + moves + ' moves! The fewest is ' + pz.m + '. Can you find a shorter way next time?', 'ok');
    later(function () {
      pi++;
      if (pi >= PUZ[f.level].length) return end();
      loadPuzzle();
    }, 2200);
  }

  function end() {
    var lv = f.level, n = PUZ[lv].length;
    GK.finish(f, {
      title: { a: 'Ruby got her ice cream!', b: 'Parking lot cleared!', c: 'Street master!', d: 'Gridlock champion!' }[lv],
      text: 'You freed Ruby from ' + n + ' lots and stacked ' + n + ' scoops on her cone. ' + (lv === 'd' ? 'These were the hardest lots in the game.' : 'Ready for the next level?'),
      sheet: root.dataset.sheet,
      onReplay: function () { start(f.level); },
    });
    var e = f.area.querySelector('.gk-end');
    if (e) { scoops.fresh = false; e.insertBefore(GK.el('div', { class: 'gk-tj-endrow', html: '<div class="gk-tj-endruby">' + rubySvg() + '</div><div class="gk-tj-endcone">' + coneSvg() + '</div>' }), e.children[1]); }
  }

  /* Test hook: finish the current lot by playing the shortest solution. */
  GK.solve = function () {
    if (busy || !pz) return;
    var path = solve(st); if (!path) return;
    path.forEach(function (mv) { hist.push(st.map(function (s) { return s.slice(); })); var i = mv[0]; st[i] = pz.v[i][3] ? [st[i][0], st[i][1] + mv[1]] : [st[i][0] + mv[1], st[i][1]]; moves++; place(i); });
    stats(); escape();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 4, onLevel: start });
  start(f.level);
})();
