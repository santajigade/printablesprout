/* Otto's Box Packer (volume game, ages 9 to 10).
   Otto the octopus packs toy blocks for the ship at his dock. Level 1: drag to
   build a row, a layer and the stack of layers, then find the volume. Level 2:
   build a box that fits an order. Level 3: saw odd crates into two boxes and
   add their volumes. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'fill', label: '1 Fill the box' },
    { key: 'order', label: '2 Build to order' },
    { key: 'crate', label: '3 Odd crates' },
  ];
  var ROUNDS = { fill: 6, order: 6, crate: 5 };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg', VW = 600, VH = 430;
  var AX = { l: { c: '#e8443a', name: 'length' }, w: { c: '#2f7fd8', name: 'width' }, h: { c: '#2f9b4a', name: 'height' } };
  var LAYER = ['#ffb547', '#ff7a7a', '#7cc8ff', '#9ad66b', '#c79bff', '#ffd84d'];
  var f, rd, ri, busy, tok = 0, otto, scene, svg, task, ctl, tray, sums, idleT, shipped, q, step, dim, prev, cut, wrong;

  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 250) : ms); }
  function mood(c) {
    if (!otto) return; otto.classList.remove('yay', 'hmm', 'nap'); void otto.offsetWidth; if (c) otto.classList.add(c);
    clearTimeout(idleT); idleT = setTimeout(function () { if (otto) { otto.classList.remove('yay', 'hmm'); otto.classList.add('nap'); } }, 16000);
  }
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  }

  /* ---------- art ---------- */
  function ottoSvg() {
    var legs = '';
    for (var i = 0; i < 6; i++) { var x = 30 + i * 14; legs += '<path d="M' + x + ' 92 q' + (i % 2 ? 8 : -8) + ' 16 ' + (i < 3 ? -6 : 6) + ' 26" stroke="#e86a9a" stroke-width="10" fill="none" stroke-linecap="round"/>'; }
    return '<svg viewBox="0 0 130 130" class="gk-vb-otto" aria-hidden="true"><ellipse cx="65" cy="124" rx="50" ry="6" fill="#000" opacity=".12"/><g class="gk-vb-obody">' + legs +
      '<path d="M22 84 q-4 -62 43 -64 q47 2 43 64 q-43 14 -86 0Z" fill="#ff8fb8" stroke="#b83a6a" stroke-width="3"/>' +
      '<g class="gk-vb-eyes"><ellipse cx="50" cy="58" rx="8" ry="10" fill="#fff"/><ellipse cx="80" cy="58" rx="8" ry="10" fill="#fff"/><circle cx="52" cy="60" r="4.5" fill="#2b2f3a"/><circle cx="82" cy="60" r="4.5" fill="#2b2f3a"/></g>' +
      '<path d="M55 76 q10 8 20 0" fill="none" stroke="#b83a6a" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="40" cy="74" r="5" fill="#ff5f95" opacity=".6"/><circle cx="90" cy="74" r="5" fill="#ff5f95" opacity=".6"/>' +
      '<path d="M40 24 q25 -18 50 0 v6 h-50Z" fill="#2f7fd8" stroke="#1d4f8a" stroke-width="3"/><path d="M86 30 h20" stroke="#1d4f8a" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="gk-vb-arm"><path d="M106 80 q18 -4 16 -26" stroke="#e86a9a" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="112" y="34" width="20" height="18" rx="3" fill="#e8b25a" stroke="#a8712a" stroke-width="2.5"/></g>' +
      '<text class="gk-vb-zz" x="4" y="22" font-size="18" font-weight="800" fill="#6a7aa8">z z</text></g></svg>';
  }
  function drawScene() {
    var n = ROUNDS[f.level], o = '<svg viewBox="0 0 520 120" aria-hidden="true"><rect width="520" height="120" fill="#bfe6ff"/><circle cx="470" cy="26" r="16" fill="#ffd23f"/>' +
      '<path d="M0 78 Q60 70 130 78 T260 78 T390 78 T520 78 V120 H0Z" fill="#3fa7d6"/><path d="M0 92 Q80 86 160 92 T320 92 T520 92 V120 H0Z" fill="#2f8ec0"/>' +
      '<rect x="0" y="70" width="70" height="50" fill="#a8714a"/><path d="M0 70 h70 M10 70 v50 M35 70 v50 M60 70 v50" stroke="#7a4f32" stroke-width="3"/>';
    o += '<g class="gk-vb-ship' + (busy === 'sail' ? ' sail' : '') + '"><path d="M110 76 h360 l-26 34 H140Z" fill="#e8443a" stroke="#8c1f1a" stroke-width="3"/><path d="M118 84 h344" stroke="#fff" stroke-width="4"/>' +
      '<rect x="400" y="40" width="44" height="36" rx="4" fill="#fff4e0" stroke="#8c1f1a" stroke-width="3"/><rect x="408" y="48" width="12" height="10" rx="2" fill="#7cc8ff"/><rect x="424" y="48" width="12" height="10" rx="2" fill="#7cc8ff"/><rect x="414" y="22" width="12" height="18" fill="#5b6b8a"/>';
    var w = 34, gap = 8, x0 = 130;
    for (var i = 0; i < n; i++) {
      var x = x0 + i * (w + gap), done = i < shipped, fresh = i === shipped - 1 && busy === 'sail';
      o += '<g class="' + (fresh ? 'gk-vb-crate fresh' : 'gk-vb-crate') + '"><rect x="' + x + '" y="' + (76 - w) + '" width="' + w + '" height="' + w + '" rx="3" fill="' + (done ? '#e8b25a' : 'none') + '" stroke="' + (done ? '#a8712a' : '#ffffff') + '" stroke-width="3"' + (done ? '' : ' stroke-dasharray="5 4" opacity=".8"') + '/>' +
        (done ? '<path d="M' + (x + w / 2) + ' ' + (76 - w) + ' v' + w + '" stroke="#c48a4a" stroke-width="6"/>' : '') + '</g>';
    }
    scene.innerHTML = o + '</g></svg>';
  }

  /* ---------- isometric drawing ---------- */
  var s, ox, oy, XV = [0.88, 0.34], YV = [-0.66, 0.46], ZV = 0.92;
  /* a gentle two point view (not pure isometric) so front and back corners never line up */
  function fit(L, W, H) {
    s = 1; ox = 0; oy = 0;
    var xs = [], ys = [];
    [[0, 0, 0], [L, 0, 0], [0, W, 0], [L, W, 0], [0, 0, H], [L, 0, H], [0, W, H], [L, W, H]].forEach(function (c) { var p = P(c[0], c[1], c[2]); xs.push(p[0]); ys.push(p[1]); });
    var w = Math.max.apply(0, xs) - Math.min.apply(0, xs), h = Math.max.apply(0, ys) - Math.min.apply(0, ys);
    s = Math.min(58, (VW - (VW < 600 ? 90 : 130)) / w, (VH - 100) / h);
    ox = (VW - w * s) / 2 - Math.min.apply(0, xs) * s; oy = (VH - h * s) / 2 - Math.min.apply(0, ys) * s + 8;
  }
  function P(x, y, z) { return [ox + (x * XV[0] + y * YV[0]) * s, oy + (x * XV[1] + y * YV[1]) * s - z * s * ZV]; }
  function poly(pts, a) { return '<path d="M' + pts.map(function (p) { var q = P(p[0], p[1], p[2]); return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + 'Z"' + (a || '') + '/>'; }
  function cube(x, y, z, col, cls) {
    return '<g' + (cls ? ' class="' + cls + '"' : '') + '>' +
      poly([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], ' fill="' + shade(col, .35) + '" stroke="' + shade(col, -.45) + '" stroke-width="1.5"') +
      poly([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], ' fill="' + col + '" stroke="' + shade(col, -.45) + '" stroke-width="1.5"') +
      poly([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], ' fill="' + shade(col, -.2) + '" stroke="' + shade(col, -.45) + '" stroke-width="1.5"') + '</g>';
  }
  function T(p, dx, dy, t, col, size) { return '<text x="' + (p[0] + dx).toFixed(1) + '" y="' + (p[1] + dy).toFixed(1) + '" text-anchor="middle" font-size="' + (size || 24) + '" fill="' + col + '" class="gk-vb-lab">' + t + '</text>'; }
  function boxBack(L, W, H) {
    var o = poly([[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0]], ' fill="#f3dcb5" stroke="#a8712a" stroke-width="2.5"');
    o += poly([[0, 0, 0], [0, W, 0], [0, W, H], [0, 0, H]], ' fill="#e8c48e" stroke="#a8712a" stroke-width="2.5"');
    o += poly([[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]], ' fill="#dcb47a" stroke="#a8712a" stroke-width="2.5"');
    for (var i = 1; i < L; i++) o += poly([[i, 0, 0], [i, W, 0]], ' fill="none" stroke="#c9a06a" stroke-width="1.2"');
    for (var j = 1; j < W; j++) o += poly([[0, j, 0], [L, j, 0]], ' fill="none" stroke="#c9a06a" stroke-width="1.2"');
    return o;
  }
  function boxFront(L, W, H) {
    var a = ' fill="none" stroke="#a8712a" stroke-width="3" stroke-dasharray="9 6"';
    return poly([[L, 0, 0], [L, W, 0], [0, W, 0], [0, W, H], [L, W, H], [L, 0, H]], a) + poly([[L, W, 0], [L, W, H]], a) + poly([[L, 0, 0], [L, 0, H]], a) +
      poly([[0, 0, H], [-.15, -.5, H + .55], [L - .15, -.5, H + .55], [L, 0, H]], ' fill="#e8c48e" stroke="#a8712a" stroke-width="2.5" opacity=".9"');
  }
  function knob(k, p) {
    var c = AX[k].c, arrow = k === 'h' ? 'M0 -12 L0 12 M-6 -6 L0 -13 L6 -6 M-6 6 L0 13 L6 6' : (k === 'l' ? 'M-10 -6 L10 6 M2 7 L11 6 L7 -2 M-2 -7 L-11 -6 L-7 2' : 'M10 -6 L-10 6 M-2 7 L-11 6 L-7 -2 M2 -7 L11 -6 L7 2');
    return '<g class="gk-vb-knob" data-k="' + k + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')"><circle r="30" class="hit"/><circle r="19" fill="' + c + '" stroke="#fff" stroke-width="4"/><path d="' + arrow + '" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
  }

  /* ---------- rounds ---------- */
  function makeRounds(level) {
    var out = [], used = {}, guard = 0;
    while (out.length < ROUNDS[level] && guard++ < 500) {
      var r;
      if (level === 'fill') { var a = [[2, 4], [2, 3], [2, 3]]; if (out.length > 2) a = [[3, 5], [2, 4], [2, 4]]; r = { L: GK.rand(a[0][0], a[0][1]), W: GK.rand(a[1][0], a[1][1]), H: GK.rand(a[2][0], a[2][1]) }; r.k = r.L + 'x' + r.W + 'x' + r.H; }
      else if (level === 'order') {
        var type = ['tall', 'base', 'long', 'tall', 'cube', 'base'][out.length];
        var l = GK.rand(2, 6), w = GK.rand(2, 5), h = GK.rand(2, 5);
        if (type === 'cube') { l = w = h = GK.rand(2, 4); }
        if (l * w * h < 12 && type !== 'cube') continue;
        r = { type: type, V: l * w * h, l: l, w: w, h: h, base: l * w, k: type + l * w * h };
      } else {
        var W = GK.rand(2, 4), l1 = GK.rand(2, 4), l2 = GK.rand(2, 4), h1 = GK.rand(3, 5), h2 = GK.rand(1, h1 - 1);
        if (out.length < 2) { W = GK.rand(2, 3); h1 = GK.rand(3, 4); h2 = GK.rand(1, h1 - 1); }
        r = { W: W, l1: l1, l2: l2, h1: h1, h2: h2, L: l1 + l2, A: l1 * W * h1, B: l2 * W * h2, k: [W, l1, l2, h1, h2].join() };
      }
      if (!used[r.k]) { used[r.k] = 1; out.push(r); }
    }
    return out;
  }

  function start(level) {
    tok++; ri = 0; busy = false; shipped = 0;
    rd = makeRounds(level);
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-vb-wrap' });
    var top = GK.el('div', { class: 'gk-vb-top' });
    scene = GK.el('div', { class: 'gk-vb-scene' });
    var ob = GK.el('div', { class: 'gk-vb-ottobox', html: ottoSvg() }); otto = ob.firstChild;
    top.appendChild(scene); top.appendChild(ob); wrap.appendChild(top);
    task = GK.el('p', { class: 'gk-vb-task' }); wrap.appendChild(task);
    var bb = GK.el('div', { class: 'gk-vb-boxbox' });
    var narrow = (root.clientWidth || 800) < 600; VW = narrow ? 470 : 600; VH = narrow ? 370 : 430;
    svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'gk-vb-svg'); svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Packing box made of unit cubes');
    bb.appendChild(svg); wrap.appendChild(bb);
    sums = GK.el('div', { class: 'gk-vb-sums', 'aria-live': 'polite' }); wrap.appendChild(sums);
    ctl = GK.el('div', { class: 'gk-vb-ctl' }); wrap.appendChild(ctl);
    tray = GK.el('div', { class: 'gk-vb-tray' }); wrap.appendChild(tray);
    f.area.appendChild(wrap);
    svg.addEventListener('pointerdown', down);
    drawScene(); mood('');
    loadRound();
  }

  function loadRound() {
    busy = false; q = rd[ri]; step = 0; wrong = 0; cut = 1; tray.innerHTML = ''; ctl.innerHTML = '';
    f.progress(ri, ROUNDS[f.level]);
    if (f.level === 'fill') { dim = { l: 1, w: 1, h: 1 }; prev = { l: 0, w: 0, h: 0 }; steppers(); setTask(); }
    else if (f.level === 'order') { dim = { l: 2, w: 2, h: 2 }; prev = { l: 0, w: 0, h: 0 }; steppers(); ctl.appendChild(GK.el('button', { type: 'button', class: 'gk-big gk-vb-tape', text: '📦 Tape it and ship', onclick: tapeIt })); setTask(); }
    else { crateUI(); setTask(); }
    draw();
    if (ri === 0) f.say({ fill: 'Help Otto pack toy blocks! Drag the colored knobs to fill the box with cubes.', order: 'Orders are coming in! Build a box that holds exactly the right number of blocks.', crate: 'These crates are odd shapes. Saw each one into two boxes, then add their volumes.' }[f.level]);
    else f.say('Box ' + (ri + 1) + ' of ' + ROUNDS[f.level] + '.');
  }

  function setTask() {
    if (f.level === 'fill') {
      var t = ['Drag the red knob to build a <b style="color:#e8443a">row</b> along the length of the box.', 'Drag the blue knob to add rows until the floor is one full <b style="color:#2f7fd8">layer</b>.', 'Drag the green knob up to stack <b style="color:#2f9b4a">layers</b> to the top.', 'The box is full. How many cubes are inside? That number is the <b>volume</b>.'];
      task.innerHTML = t[step];
    } else if (f.level === 'order') {
      var o = 'Order: <b>' + q.V + ' blocks</b>, no gaps. ';
      o += { tall: 'The box must be exactly <b style="color:#2f9b4a">' + q.h + ' cubes tall</b>.', base: 'The bottom layer must hold exactly <b style="color:#2f7fd8">' + q.base + ' cubes</b>.', long: 'The box must be exactly <b style="color:#e8443a">' + q.l + ' cubes long</b>.', cube: 'Make it a <b>cube</b>: length, width and height all the same.' }[q.type];
      task.innerHTML = o;
    } else {
      var c = ['This crate is not a box shape. Drag the <b style="color:#e8443a">saw</b> to cut it into two boxes.', 'What is the volume of the <b style="color:#2f7fd8">tall part</b>?', 'What is the volume of the <b style="color:#2f9b4a">short part</b>?', 'Add the two parts. What is the <b>volume of the whole crate</b>?'];
      task.innerHTML = c[Math.min(step, 3)];
    }
    showSums();
  }

  function showSums() {
    if (f.level === 'fill') {
      var row = dim.l, lay = dim.l * dim.w;
      sums.innerHTML = '<span class="r">Row: ' + row + (row === 1 ? ' cube' : ' cubes') + '</span><span class="b">Layer: ' + dim.l + ' \u00d7 ' + dim.w + ' = ' + lay + '</span><span class="g">Layers: ' + dim.h + '</span>' + (step >= 3 && q.done ? '<span class="v">Volume: ' + q.L * q.W * q.H + ' cubic units</span>' : '');
    } else if (f.level === 'order') {
      sums.innerHTML = '<span class="r">' + dim.l + '</span> \u00d7 <span class="b">' + dim.w + '</span> \u00d7 <span class="g">' + dim.h + '</span> = <span class="v">' + dim.l * dim.w * dim.h + ' blocks</span>';
    } else {
      var o = '';
      if (step > 1) o += '<span class="b">Tall part: ' + q.l1 + ' \u00d7 ' + q.W + ' \u00d7 ' + q.h1 + ' = ' + q.A + '</span>';
      if (step > 2) o += '<span class="g">Short part: ' + q.l2 + ' \u00d7 ' + q.W + ' \u00d7 ' + q.h2 + ' = ' + q.B + '</span>';
      if (step > 3) o += '<span class="v">' + q.A + ' + ' + q.B + ' = ' + (q.A + q.B) + ' cubic units</span>';
      sums.innerHTML = o;
    }
  }

  function steppers() {
    ['l', 'w', 'h'].forEach(function (k) {
      var g = GK.el('div', { class: 'gk-vb-step', style: '--c:' + AX[k].c });
      g.appendChild(GK.el('button', { type: 'button', class: 'gk-vb-pm', 'aria-label': 'Less ' + AX[k].name, text: '\u2212', onclick: function () { bump(k, -1); } }));
      g.appendChild(GK.el('span', { class: 'gk-vb-val', 'data-k': k }));
      g.appendChild(GK.el('button', { type: 'button', class: 'gk-vb-pm', 'aria-label': 'More ' + AX[k].name, text: '+', onclick: function () { bump(k, 1); } }));
      ctl.appendChild(g);
    });
  }
  function maxOf(k) {
    if (f.level === 'fill') return { l: q.L, w: q.W, h: q.H }[k];
    return { l: 6, w: 5, h: 5 }[k];
  }
  function allowed(k) { return f.level !== 'fill' || ['l', 'w', 'h'].indexOf(k) === step; }
  function bump(k, d) {
    if (busy || step > 2 && f.level === 'fill') return;
    if (!allowed(k)) { GK.sfx.tap(); f.say('Now it is time for the ' + AX[['l', 'w', 'h'][step]].name + '. Use the bright control.'); return; }
    setDim(k, dim[k] + d);
  }
  function setDim(k, v) {
    v = Math.max(1, Math.min(maxOf(k), v));
    if (v === dim[k]) { if (f.level === 'fill') { GK.sfx.tap(); } return; }
    prev = { l: dim.l, w: dim.w, h: dim.h };
    dim[k] = v; GK.sfx.count(dim.l * dim.w * dim.h % 24); draw(); showSums();
    if (f.level === 'fill') checkFill();
  }
  function checkFill() {
    var full = [dim.l === q.L, dim.w === q.W, dim.h === q.H];
    if (step < 3 && full[step]) {
      step++; GK.sfx.match(); mood('yay');
      f.say(['A row of ' + q.L + ' cubes. Now fill the floor.', 'One layer holds ' + q.L + ' \u00d7 ' + q.W + ' = ' + q.L * q.W + ' cubes. Now stack the layers.', q.H + ' layers of ' + q.L * q.W + '. The box is full!'][step - 1], 'ok');
      setTask(); draw();
      if (step === 3) choices(q.L * q.W * q.H, [q.L * q.W, q.L + q.W + q.H, q.L * q.W * (q.H + 1), q.L * q.W * q.H - q.L, 2 * (q.L * q.W + q.L * q.H + q.W * q.H)]);
    }
  }

  function choices(right, wrongs) {
    tray.innerHTML = '';
    var seen = {}, opts = [right]; seen[right] = 1;
    wrongs.forEach(function (w) { if (w > 0 && !seen[w] && opts.length < 4) { seen[w] = 1; opts.push(w); } });
    var k = 1; while (opts.length < 4) { var x = right + k * (k % 2 ? 1 : -1) * 2; k++; if (x > 0 && !seen[x]) { seen[x] = 1; opts.push(x); } }
    GK.shuffle(opts).forEach(function (v) {
      var b = GK.el('button', { type: 'button', class: 'gk-choice gk-vb-pick', text: String(v) });
      b.addEventListener('click', function () { pick(b, v, right); });
      tray.appendChild(b);
    });
  }
  function pick(b, v, right) {
    if (busy) return;
    if (v === right) {
      GK.flash(b, true); GK.good(b); mood('yay'); tray.innerHTML = '';
      if (f.level === 'fill') { q.done = true; showSums(); f.say(q.L + ' \u00d7 ' + q.W + ' \u00d7 ' + q.H + ' = ' + right + ' cubic units. Taping the box!', 'ok'); return ship(); }
      step++; setTask(); draw();
      if (step === 2) { f.say('Yes! ' + q.l1 + ' \u00d7 ' + q.W + ' \u00d7 ' + q.h1 + ' = ' + q.A + '.', 'ok'); crateChoices(); }
      else if (step === 3) { f.say('Right, ' + q.l2 + ' \u00d7 ' + q.W + ' \u00d7 ' + q.h2 + ' = ' + q.B + '.', 'ok'); crateChoices(); }
      else { f.say(q.A + ' + ' + q.B + ' = ' + right + '. Crate sealed!', 'ok'); ship(); }
      return;
    }
    GK.flash(b, false); GK.bad(); mood('hmm'); b.disabled = true; wrong++;
    var msg;
    if (f.level === 'fill') {
      if (v === q.L * q.W) msg = 'That is just one layer. There are ' + q.H + ' layers.';
      else if (v === q.L + q.W + q.H) msg = 'That adds the sides. Volume multiplies: length \u00d7 width \u00d7 height.';
      else msg = 'Not quite. One layer is ' + q.L * q.W + ' cubes. How many layers?';
    } else {
      var part = step === 1 ? [q.l1, q.h1] : [q.l2, q.h2];
      if (step < 3 && v === part[0] * part[1]) msg = 'That is only the front face. The crate is ' + q.W + ' cubes deep, so multiply by ' + q.W + ' too.';
      else if (step === 3 && v === q.L * q.W * q.h1) msg = 'That would be a full box with no step cut out. Add the two parts instead.';
      else msg = step === 3 ? 'Add the two parts: ' + q.A + ' + ' + q.B + '.' : 'Multiply length \u00d7 width \u00d7 height of just this part.';
    }
    f.say(msg, 'no');
  }

  function tapeIt() {
    if (busy) return;
    var V = dim.l * dim.w * dim.h, ok = V === q.V, why = '';
    if (q.type === 'tall' && dim.h !== q.h) why = 'The order says ' + q.h + ' tall, and this box is ' + dim.h + ' tall.';
    if (q.type === 'base' && dim.l * dim.w !== q.base) why = 'The bottom layer holds ' + dim.l + ' \u00d7 ' + dim.w + ' = ' + dim.l * dim.w + ', and it must hold ' + q.base + '.';
    if (q.type === 'long' && dim.l !== q.l) why = 'The box must be ' + q.l + ' long, and this one is ' + dim.l + ' long.';
    if (q.type === 'cube' && !(dim.l === dim.w && dim.w === dim.h)) why = 'A cube has all three sides the same.';
    if (ok && !why) {
      GK.good(ctl.querySelector('.gk-vb-tape')); mood('yay');
      f.say(dim.l + ' \u00d7 ' + dim.w + ' \u00d7 ' + dim.h + ' = ' + V + '. Perfect fit, ship it!', 'ok');
      return ship();
    }
    GK.bad(); mood('hmm'); wrong++;
    if (!why) why = 'This box holds ' + V + ' blocks. The order needs ' + q.V + ', so it is ' + Math.abs(V - q.V) + (V < q.V ? ' short.' : ' too many.');
    if (wrong >= 2) why += ' ' + orderHint();
    f.say(why, 'no');
  }
  function orderHint() {
    return { tall: 'Tip: ' + q.V + ' \u00f7 ' + q.h + ' = ' + q.V / q.h + ', so the floor must hold ' + q.V / q.h + '.', base: 'Tip: ' + q.V + ' \u00f7 ' + q.base + ' = ' + q.h + ' layers.', long: 'Tip: ' + q.V + ' \u00f7 ' + q.l + ' = ' + q.V / q.l + ', so width \u00d7 height must be ' + q.V / q.l + '.', cube: 'Tip: try the same number three times, like 3 \u00d7 3 \u00d7 3.' }[q.type];
  }

  /* level 3: the saw */
  function crateUI() {
    ctl.innerHTML = '';
    var g = GK.el('div', { class: 'gk-vb-step', style: '--c:#e8443a' });
    g.appendChild(GK.el('button', { type: 'button', class: 'gk-vb-pm', 'aria-label': 'Move the saw left', text: '\u2190', onclick: function () { moveSaw(cut - 1); } }));
    g.appendChild(GK.el('span', { class: 'gk-vb-val saw', text: '🪚' }));
    g.appendChild(GK.el('button', { type: 'button', class: 'gk-vb-pm', 'aria-label': 'Move the saw right', text: '\u2192', onclick: function () { moveSaw(cut + 1); } }));
    ctl.appendChild(g);
    ctl.appendChild(GK.el('button', { type: 'button', class: 'gk-big gk-vb-tape', text: 'Cut here', onclick: sawCut }));
  }
  function moveSaw(v) { if (busy || step) return; v = Math.max(1, Math.min(q.L - 1, v)); if (v !== cut) { cut = v; GK.sfx.scratch(); draw(); } }
  function sawCut() {
    if (busy || step) return;
    if (cut === q.l1) {
      step = 1; GK.sfx.flip(); GK.good(ctl.querySelector('.gk-vb-tape')); mood('yay'); ctl.innerHTML = '';
      f.say('Clean cut! Now there are two box shapes.', 'ok'); setTask(); draw(); crateChoices();
      return;
    }
    GK.bad(); mood('hmm'); wrong++;
    f.say(cut < q.l1 ? 'That cut leaves a part with a step in it. Slide the saw right, to where the crate gets shorter.' : 'That cut leaves a part with a step in it. Slide the saw left, to where the crate gets shorter.', 'no');
  }
  function crateChoices() {
    var W = q.W;
    if (step === 1) choices(q.A, [q.l1 * q.h1, q.l1 + W + q.h1, q.A + q.l1 * W, q.l1 * W]);
    else if (step === 2) choices(q.B, [q.l2 * q.h2, q.l2 + W + q.h2, q.B + q.l2 * W, q.l2 * W]);
    else choices(q.A + q.B, [q.L * W * q.h1, q.A + q.B + W, q.A + q.B - q.l2 * W, q.L * W * q.h2]);
  }

  /* ---------- draw ---------- */
  function draw() {
    var o = '', x, y, z;
    if (f.level === 'crate') {
      var gap = step ? 0.9 : 0;
      fit(q.L + gap, q.W, q.h1 + 1); oy += 14;
      o += poly([[-.3, -.3, 0], [q.L + gap + .3, -.3, 0], [q.L + gap + .3, q.W + .3, 0], [-.3, q.W + .3, 0]], ' fill="#cfe9f7" stroke="#9cc9e2" stroke-width="2"');
      for (x = 0; x < q.L; x++) for (y = 0; y < q.W; y++) for (z = 0; z < (x < q.l1 ? q.h1 : q.h2); z++) {
        var col = !step ? '#e0b070' : (x < q.l1 ? (step > 1 ? '#7cc8ff' : '#4a9fe6') : (step > 2 ? '#9ad66b' : '#62b84a'));
        o += cube(x + (x >= q.l1 ? gap : 0), y, z, col);
      }
      var lc = '#6b4a2a';
      o += T(P(q.l1 / 2, q.W, 0), -16, 30, q.l1, '#e8443a') + T(P(q.l1 + gap + q.l2 / 2, q.W, 0), -16, 30, q.l2, '#e8443a');
      o += T(P(q.L + gap, q.W / 2, 0), 18, 30, q.W, '#2f7fd8') + T(P(0, q.W, q.h1 / 2), -24, 8, q.h1, '#2f9b4a') + T(P(q.L + gap, 0, q.h2 / 2), 24, 8, q.h2, '#2f9b4a');
      if (!step) {
        o += poly([[cut, -.4, 0], [cut, q.W + .4, 0], [cut, q.W + .4, q.h1 + .5], [cut, -.4, q.h1 + .5]], ' fill="rgba(232,68,58,.22)" stroke="#e8443a" stroke-width="3" stroke-dasharray="8 6"');
        var kp = P(cut, -.4, q.h1 + .5);
        o += '<g class="gk-vb-knob saw" data-k="s" transform="translate(' + kp[0].toFixed(1) + ' ' + (kp[1] - 14).toFixed(1) + ')"><circle r="30" class="hit"/><circle r="20" fill="#e8443a" stroke="#fff" stroke-width="4"/><path d="M-9 -3 L9 3 M-9 3 L9 -3" stroke="#fff" stroke-width="3"/></g>';
      }
      svg.innerHTML = o + '<text x="16" y="30" font-size="18" fill="' + lc + '" class="gk-vb-lab">' + (step ? 'Volume = length \u00d7 width \u00d7 height for each part' : 'Find the spot where the height changes') + '</text>';
      return;
    }
    var L = f.level === 'fill' ? q.L : 6, W = f.level === 'fill' ? q.W : 5, H = f.level === 'fill' ? q.H : 5;
    fit(L, W, H);
    if (f.level === 'fill') o += boxBack(q.L, q.W, q.H);
    else o += poly([[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0]], ' fill="#e6f1fb" stroke="#b9d3ea" stroke-width="2"');
    var hz = f.level === 'fill' ? (step >= 2 ? dim.h : (step >= 1 ? 1 : 1)) : dim.h;
    for (x = 0; x < dim.l; x++) for (y = 0; y < dim.w; y++) for (z = 0; z < hz; z++) {
      var fresh = (x >= prev.l || y >= prev.w || z >= prev.h) && prev.l;
      o += cube(x, y, z, LAYER[z % LAYER.length], fresh && !REDUCED ? 'gk-vb-new' : '');
    }
    if (f.level === 'fill') {
      o += boxFront(q.L, q.W, q.H);
      o += T(P(q.L / 2, q.W, 0), -16, 32, q.L, AX.l.c) + T(P(q.L, q.W / 2, 0), 18, 32, q.W, AX.w.c) + T(P(q.L, 0, q.H / 2), 26, 8, q.H, AX.h.c);
    } else {
      o += T(P(dim.l / 2, dim.w, 0), -16, 32, dim.l, AX.l.c) + T(P(dim.l, dim.w / 2, 0), 18, 32, dim.w, AX.w.c) + T(P(dim.l, 0, dim.h / 2), 26, 8, dim.h, AX.h.c);
    }
    var show = f.level === 'fill' ? Math.min(step, 2) : 2;
    if (!busy && step < 3) {
      if (show >= 0 && (f.level !== 'fill' || step === 0)) o += knob('l', P(dim.l + .7, dim.w / 2, 0));
      if (show >= 1 && (f.level !== 'fill' || step === 1)) o += knob('w', P(dim.l / 2, dim.w + .7, 0));
      if (show >= 2 && (f.level !== 'fill' || step === 2)) { var hp = P(0, dim.w, hz); o += knob('h', [hp[0] - 34, hp[1] - 8]); }
    }
    svg.innerHTML = o;
    prev = { l: dim.l, w: dim.w, h: hz };
    [].forEach.call(ctl.querySelectorAll('.gk-vb-val'), function (e) { var k = e.getAttribute('data-k'); if (k) e.textContent = AX[k].name + ' ' + dim[k]; });
    [].forEach.call(ctl.querySelectorAll('.gk-vb-step'), function (e, i) { e.classList.toggle('off', f.level === 'fill' && i !== step); });
  }

  /* dragging the knobs */
  var drag = null;
  function pt(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  function down(e) {
    var kn = e.target.closest && e.target.closest('.gk-vb-knob'); if (!kn || busy) return;
    e.preventDefault();
    var k = kn.getAttribute('data-k'), p = pt(e);
    drag = { k: k, x: p.x, y: p.y, v0: k === 's' ? cut : dim[k] };
    try { svg.setPointerCapture(e.pointerId); } catch (x) {}
    GK.sfx.tap(); mood('');
  }
  svgMove();
  function svgMove() {
    document.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var p = pt(e), dx = p.x - drag.x, dy = p.y - drag.y, u;
      var a = drag.k === 'h' ? [0, -ZV] : (drag.k === 'w' ? YV : XV);
      u = (dx * a[0] + dy * a[1]) / ((a[0] * a[0] + a[1] * a[1]) * s);
      var v = Math.round(drag.v0 + u);
      if (drag.k === 's') moveSaw(v); else if (allowed(drag.k)) setDim(drag.k, v);
    });
    document.addEventListener('pointerup', function () { drag = null; });
    document.addEventListener('pointercancel', function () { drag = null; });
  }

  function ship() {
    busy = 'sail'; shipped++;
    if (f.level !== 'crate') draw();
    svg.classList.add('gk-vb-seal');
    later(function () { svg.classList.remove('gk-vb-seal'); GK.sfx.coin(); drawScene(); f.progress(ri + 1, ROUNDS[f.level]); }, 700);
    later(function () {
      ri++; busy = false;
      if (ri >= ROUNDS[f.level]) return end();
      drawScene(); loadRound();
    }, 2300);
  }

  function end() {
    var n = ROUNDS[f.level];
    GK.finish(f, {
      title: { fill: 'Box packing pro!', order: 'Every order filled!', crate: 'Crate master!' }[f.level],
      text: 'Otto\'s ship sails with ' + n + ' boxes on board. ' + { fill: 'You found each volume as length \u00d7 width \u00d7 height.', order: 'You built boxes to fit every order, using division to find the missing side.', crate: 'You split odd crates into boxes and added the volumes.' }[f.level],
      sheet: root.dataset.sheet,
      onReplay: function () { start(f.level); },
    });
    var e = f.area.querySelector('.gk-end');
    if (e) { var sc = GK.el('div', { class: 'gk-vb-endscene' }); e.insertBefore(sc, e.children[1]); var keep = scene; scene = sc; busy = false; drawScene(); scene = keep; }
  }

  /* Test hook: make one correct move. */
  GK.solve = function () {
    if (busy || !q) return;
    if (f.level === 'fill') {
      if (step < 3) { var k = ['l', 'w', 'h'][step]; setDim(k, { l: q.L, w: q.W, h: q.H }[k]); return; }
      var r = q.L * q.W * q.H;
    } else if (f.level === 'order') {
      var sol = { l: q.l, w: q.w, h: q.h };
      dim = sol; draw(); showSums(); tapeIt(); return;
    } else {
      if (!step) { cut = q.l1; draw(); sawCut(); return; }
      r = step === 1 ? q.A : step === 2 ? q.B : q.A + q.B;
    }
    [].some.call(tray.querySelectorAll('.gk-vb-pick'), function (b) { if (b.textContent === String(r)) { b.click(); return true; } });
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS.fill, onLevel: start });
  start(f.level);
})();
