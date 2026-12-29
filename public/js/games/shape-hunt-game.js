/* Pip's Shape Hunt (shape hunt game, ages 3 to 5).
   The rain washed the colors out of town. Pip the puppy paints them back:
   every shape the child finds in the picture gets its color again.
   Level 1 Main Street: find all the circles, squares, triangles, rectangles.
   Level 2 The Park: find them, then count them and tap the number.
   Level 3 Night Fair: tipped squares, upside down triangles and hexagons.
   Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'street', label: '1 Main Street' },
    { key: 'park', label: '2 Count in the park' },
    { key: 'fair', label: '3 Night fair' },
  ];
  var NAME = { circle: 'circle', square: 'square', triangle: 'triangle', rect: 'rectangle', hex: 'hexagon' };
  var PLURAL = { circle: 'circles', square: 'squares', triangle: 'triangles', rect: 'rectangles', hex: 'hexagons' };
  var TIP = {
    circle: 'A circle is round all the way around. It has no corners.',
    square: 'A square has 4 sides that are all the same, and 4 corners. A tipped square is still a square.',
    triangle: 'A triangle has 3 sides and 3 corners. It can point up, down or sideways.',
    rect: 'A rectangle has 4 sides and 4 corners, 2 long sides and 2 short sides.',
    hex: 'A hexagon has 6 sides and 6 corners, like a honeycomb cell.',
  };
  var WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];

  /* ---------- scenes: every shape a child might tap is listed here ---------- */
  // c: circle {x,y,r}; s: square {x,y,w,rot}; r: rectangle {x,y,w,h,rot}; t: triangle {p:[x1,y1,x2,y2,x3,y3]}; h: hexagon {x,y,r}
  var SCENES = {
    street: {
      sky: ['#bfe6ff', '#e6f6ff'], ground: '#9bd36b', road: true,
      missions: ['circle', 'square', 'triangle', 'rect'],
      items: [
        { t: 'circle', x: 572, y: 72, r: 40, c: '#ffd23f' },
        { t: 'rect', x: 40, y: 200, w: 180, h: 130, c: '#ff9f6b' },
        { t: 'triangle', p: [26, 204, 130, 118, 234, 204], c: '#d9534f' },
        { t: 'square', x: 58, y: 218, w: 48, c: '#7cc8ff' },
        { t: 'square', x: 154, y: 218, w: 48, c: '#7cc8ff' },
        { t: 'rect', x: 108, y: 268, w: 44, h: 62, c: '#8a5a3c' },
        { t: 'square', x: 268, y: 196, w: 134, c: '#ffe08a' },
        { t: 'triangle', p: [254, 200, 335, 128, 416, 200], c: '#6a6fd8' },
        { t: 'circle', x: 335, y: 244, r: 28, c: '#7cc8ff' },
        { t: 'rect', x: 316, y: 282, w: 38, h: 48, c: '#2f9b4a' },
        { t: 'rect', x: 462, y: 252, w: 28, h: 78, c: '#9a6a44' },
        { t: 'circle', x: 476, y: 212, r: 50, c: '#4caf50' },
        { t: 'rect', x: 532, y: 238, w: 92, h: 92, c: '#c79bff', rot: 0, sq: true },
        { t: 'triangle', p: [574, 160, 574, 204, 626, 182], c: '#ff5f95' },
        { t: 'rect', x: 92, y: 362, w: 156, h: 42, c: '#e8443a' },
        { t: 'square', x: 140, y: 318, w: 46, c: '#bfe6ff' },
        { t: 'circle', x: 128, y: 408, r: 22, c: '#3a3f4a' },
        { t: 'circle', x: 212, y: 408, r: 22, c: '#3a3f4a' },
      ],
      decor: '<path d="M574 160 V330" stroke="#6b6f7a" stroke-width="5"/>' +
        '<path d="M60 70 q14 -26 40 -14 q20 -20 40 4 q22 -2 20 22 H56 q-12 -2 4 -12Z" fill="#fff" opacity=".9"/>' +
        '<path d="M250 50 q14 -22 36 -10 q18 -16 34 4 q18 0 16 18 H246 q-10 -2 4 -12Z" fill="#fff" opacity=".85"/>',
    },
    park: {
      sky: ['#c9ecff', '#f2fbff'], ground: '#8fd16a',
      missions: ['triangle', 'circle', 'square', 'rect'],
      items: [
        { t: 'triangle', p: [40, 300, 135, 170, 230, 300], c: '#f2a541', b: [92, 278] },
        { t: 'triangle', p: [108, 300, 135, 246, 162, 300], c: '#8a4b1c' },
        { t: 'triangle', p: [252, 250, 292, 150, 332, 250], c: '#2f9b4a' },
        { t: 'triangle', p: [556, 236, 588, 150, 620, 236], c: '#2f9b4a' },
        { t: 'circle', x: 440, y: 96, r: 28, c: '#e8443a' },
        { t: 'circle', x: 494, y: 76, r: 28, c: '#ffd23f' },
        { t: 'circle', x: 546, y: 104, r: 28, c: '#2f7fd8' },
        { t: 'circle', x: 286, y: 392, r: 24, c: '#ff5f95' },
        { t: 'circle', x: 70, y: 70, r: 36, c: '#ffd23f' },
        { t: 'square', x: 478, y: 332, w: 100, c: '#f3dca0' },
        { t: 'square', x: 340, y: 360, w: 72, c: '#7cc8ff' },
        { t: 'square', x: 34, y: 336, w: 56, c: '#ff9f6b' },
        { t: 'triangle', p: [26, 340, 62, 306, 98, 340], c: '#c2541b' },
        { t: 'rect', x: 350, y: 238, w: 150, h: 22, c: '#c48a4a' },
        { t: 'rect', x: 350, y: 270, w: 150, h: 24, c: '#a8712a' },
        { t: 'rect', x: 150, y: 352, w: 96, h: 56, c: '#c79bff' },
      ],
      decor: '<path d="M440 124 q6 40 -14 80 M494 104 q-6 44 0 100 M546 132 q-8 36 -30 72" stroke="#6b6f7a" stroke-width="2.5" fill="none"/>' +
        '<path d="M588 236 v30 M292 250 v34 M62 392 v-2 M366 294 v24 M484 294 v24 M168 408 v14 M228 408 v14" stroke="#7a4f32" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M62 392 V440" stroke="#7a4f32" stroke-width="7"/>',
    },
    fair: {
      sky: ['#1d2a5a', '#3a4a8a'], ground: '#2f5d3a', night: true,
      missions: ['hex', 'square', 'triangle', 'rect', 'circle'],
      items: [
        { t: 'circle', x: 586, y: 62, r: 34, c: '#fff4c2' },
        { t: 'circle', x: 196, y: 186, r: 104, c: '#ff8fb8', ring: true },
        { t: 'square', x: 172, y: 50, w: 48, c: '#ffd23f', rot: 18 },
        { t: 'square', x: 280, y: 160, w: 48, c: '#7cc8ff', rot: -12 },
        { t: 'square', x: 64, y: 160, w: 48, c: '#9ad66b', rot: 30 },
        { t: 'square', x: 452, y: 66, w: 46, c: '#ff5f95', rot: 45 },
        { t: 'triangle', p: [338, 330, 408, 150, 478, 330], c: '#e8443a' },
        { t: 'triangle', p: [500, 140, 540, 140, 520, 186], c: '#ffd23f' },
        { t: 'triangle', p: [548, 140, 588, 140, 568, 186], c: '#7cc8ff' },
        { t: 'triangle', p: [596, 140, 636, 140, 616, 186], c: '#9ad66b' },
        { t: 'hex', x: 560, y: 262, r: 34, c: '#ffb547' },
        { t: 'hex', x: 600, y: 330, r: 30, c: '#ffd23f' },
        { t: 'hex', x: 50, y: 372, r: 30, c: '#ffb547' },
        { t: 'rect', x: 504, y: 220, w: 22, h: 128, c: '#c79bff' },
        { t: 'rect', x: 120, y: 330, w: 150, h: 48, c: '#2f7fd8', rot: -6 },
        { t: 'rect', x: 380, y: 360, w: 120, h: 40, c: '#ff9f6b', rot: 8 },
        { t: 'circle', x: 338, y: 62, r: 22, c: '#ffd23f' },
        { t: 'circle', x: 300, y: 92, r: 22, c: '#ff5f95' },
      ],
      decor: '<g stroke="#ffffff" stroke-width="3" opacity=".75"><path d="M196 186 L196 82 M196 186 L304 184 M196 186 L88 186 M196 186 L124 112 M196 186 L270 112"/></g>' +
        '<path d="M196 186 L150 330 M196 186 L242 330" stroke="#c9d2f0" stroke-width="7"/>' +
        '<path d="M338 40 V84 M300 70 V114" stroke="#c9d2f0" stroke-width="2"/>' +
        '<path d="M496 140 Q568 154 640 140" stroke="#c9d2f0" stroke-width="2" fill="none"/>' +
        '<g fill="#fff4c2"><circle cx="40" cy="40" r="2.5"/><circle cx="120" cy="22" r="2"/><circle cx="420" cy="30" r="2.5"/><circle cx="640" cy="120" r="2"/><circle cx="380" cy="120" r="2"/></g>',
    },
  };

  var f, scene, svg, board, nums, pip, idleT, tok = 0, busy, items, mi, found, picked, doneList;

  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 200) : ms); }
  function mood(c) {
    if (!pip) return; pip.classList.remove('yay', 'hmm', 'nap'); void pip.getBoundingClientRect(); if (c) pip.classList.add(c);
    clearTimeout(idleT); idleT = setTimeout(function () { if (pip) { pip.classList.remove('yay', 'hmm'); pip.classList.add('nap'); } }, 15000);
  }

  /* ---------- art ---------- */
  function pipSvg() {
    return '<svg viewBox="0 0 130 140" class="gk-sh-pip" aria-hidden="true"><ellipse cx="62" cy="134" rx="44" ry="5" fill="#000" opacity=".13"/><g class="gk-sh-pbody">' +
      '<path d="M28 132 q-4 -44 34 -48 q38 4 34 48Z" fill="#f2c48a" stroke="#9a6a3c" stroke-width="3"/>' +
      '<ellipse cx="62" cy="112" rx="18" ry="16" fill="#fff4e0"/>' +
      '<g class="gk-sh-head"><path d="M22 34 q-14 18 -4 44 q10 6 14 -8Z" fill="#9a6a3c"/><path d="M102 34 q14 18 4 44 q-10 6 -14 -8Z" fill="#9a6a3c"/>' +
      '<ellipse cx="62" cy="54" rx="38" ry="34" fill="#f2c48a" stroke="#9a6a3c" stroke-width="3"/>' +
      '<ellipse cx="62" cy="68" rx="18" ry="13" fill="#fff4e0"/><ellipse cx="62" cy="61" rx="7" ry="5" fill="#3a2a20"/>' +
      '<path d="M54 74 q8 7 16 0" fill="none" stroke="#3a2a20" stroke-width="2.5" stroke-linecap="round"/>' +
      '<g class="gk-sh-eyes"><circle cx="48" cy="46" r="5.5" fill="#3a2a20"/><circle cx="76" cy="46" r="5.5" fill="#3a2a20"/><circle cx="50" cy="44" r="1.8" fill="#fff"/><circle cx="78" cy="44" r="1.8" fill="#fff"/></g>' +
      '<path d="M30 30 q30 -30 64 -6 q-4 -14 -26 -18 q-30 -4 -38 24Z" fill="#e8443a" stroke="#8c1f1a" stroke-width="2.5"/><circle cx="70" cy="6" r="5" fill="#e8443a"/></g>' +
      '<g class="gk-sh-arm"><path d="M90 104 q16 -8 20 -30" stroke="#f2c48a" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      '<path d="M108 76 L120 30" stroke="#a8712a" stroke-width="5" stroke-linecap="round"/><path d="M116 32 q6 -16 8 -22 q4 8 2 24Z" class="gk-sh-tip" fill="#2f7fd8" stroke="#1d4f8a" stroke-width="2"/></g>' +
      '<text class="gk-sh-zz" x="96" y="20" font-size="18" font-weight="800" fill="#6a7aa8">z z</text></g></svg>';
  }
  function hexPts(x, y, r) {
    var o = [];
    for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i; o.push((x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1)); }
    return o.join(' ');
  }
  function shapeEl(it, i) {
    var e, cx, cy;
    if (it.t === 'circle') { e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', it.x); e.setAttribute('cy', it.y); e.setAttribute('r', it.r); cx = it.x; cy = it.y; }
    else if (it.t === 'square' || it.t === 'rect') {
      var w = it.w, h = it.t === 'square' ? it.w : it.h;
      cx = it.x + w / 2; cy = it.y + h / 2;
      if (it.rot) { // rotated: plain polygon points (CSS transform-origin would fight a transform attribute)
        var a = it.rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
        e = document.createElementNS(NS, 'polygon'); e.setAttribute('stroke-linejoin', 'round');
        e.setAttribute('points', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) { var dx = q[0] * w / 2, dy = q[1] * h / 2; return (cx + dx * ca - dy * sa).toFixed(1) + ',' + (cy + dx * sa + dy * ca).toFixed(1); }).join(' '));
      } else { e = document.createElementNS(NS, 'rect'); e.setAttribute('x', it.x); e.setAttribute('y', it.y); e.setAttribute('width', w); e.setAttribute('height', h); e.setAttribute('rx', 3); }
    } else if (it.t === 'triangle') {
      e = document.createElementNS(NS, 'polygon'); var p = it.p; e.setAttribute('points', p[0] + ',' + p[1] + ' ' + p[2] + ',' + p[3] + ' ' + p[4] + ',' + p[5]);
      e.setAttribute('stroke-linejoin', 'round'); cx = (p[0] + p[2] + p[4]) / 3; cy = (p[1] + p[3] + p[5]) / 3;
    } else { e = document.createElementNS(NS, 'polygon'); e.setAttribute('points', hexPts(it.x, it.y, it.r)); e.setAttribute('stroke-linejoin', 'round'); cx = it.x; cy = it.y; }
    e.setAttribute('class', 'gk-sh-s' + (it.ring ? ' ring' : ''));
    e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Shape ' + (i + 1));
    if (it.b) { cx = it.b[0]; cy = it.b[1]; }
    it.cx = cx; it.cy = cy; it.el = e; it.i = i;
    paint(it, false);
    return e;
  }
  function paint(it, on) {
    var night = SCENES[f.level].night;
    it.el.setAttribute('fill', on ? it.c : (night ? '#4a5684' : '#f3f1ec'));
    it.el.setAttribute('stroke', on ? '#2b2f3a' : (night ? '#a9b4dd' : '#a0a6b0'));
    it.el.setAttribute('stroke-width', it.ring ? (on ? 10 : 8) : 3);
    if (it.ring) { it.el.setAttribute('fill', 'none'); it.el.setAttribute('stroke', on ? it.c : (night ? '#a9b4dd' : '#a0a6b0')); }
  }
  function backdrop(sc) {
    var o = '<defs><linearGradient id="gk-sh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sc.sky[0] + '"/><stop offset="1" stop-color="' + sc.sky[1] + '"/></linearGradient></defs>' +
      '<rect width="640" height="440" fill="url(#gk-sh-sky)"/><path d="M0 300 Q160 284 320 300 T640 296 V440 H0Z" fill="' + sc.ground + '"/>';
    if (sc.road) o += '<rect x="0" y="352" width="640" height="88" fill="#6b6f7a"/><path d="M0 396 H640" stroke="#fff" stroke-width="5" stroke-dasharray="26 22"/><rect x="0" y="344" width="640" height="10" fill="#c9ccd4"/>';
    if (sc.night) o += '<path d="M0 300 H640" stroke="#ffd23f" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>';
    return o;
  }

  /* ---------- play ---------- */
  function start(level) {
    tok++; busy = false; mi = 0; doneList = [];
    var sc = SCENES[level];
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-sh-wrap' + (sc.night ? ' night' : '') });
    board = GK.el('div', { class: 'gk-sh-board' });
    var pb = GK.el('div', { class: 'gk-sh-pipbox', html: pipSvg() }); pip = pb.firstChild;
    var top = GK.el('div', { class: 'gk-sh-top' }, [pb, board]);
    scene = GK.el('div', { class: 'gk-sh-scene' });
    svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 640 440'); svg.setAttribute('class', 'gk-sh-svg');
    svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Town picture full of shapes');
    var bg = document.createElementNS(NS, 'g'); bg.setAttribute('class', 'gk-sh-deco'); bg.innerHTML = backdrop(sc); svg.appendChild(bg);
    var sg = document.createElementNS(NS, 'g'); svg.appendChild(sg);
    items = sc.items.map(function (it) { var c = {}; for (var k in it) c[k] = it[k]; if (c.sq) c.t = 'square'; return c; });
    items.forEach(function (it, i) { sg.appendChild(shapeEl(it, i)); });
    var fg = document.createElementNS(NS, 'g'); fg.setAttribute('class', 'gk-sh-deco'); fg.innerHTML = sc.decor; svg.insertBefore(fg, sg);
    var badges = document.createElementNS(NS, 'g'); badges.setAttribute('class', 'gk-sh-badges'); svg.appendChild(badges);
    scene.appendChild(svg);
    nums = GK.el('div', { class: 'gk-sh-nums', role: 'group', 'aria-label': 'How many did you find?' });
    for (var n = 1; n <= 6; n++) (function (n) { nums.appendChild(GK.el('button', { type: 'button', class: 'gk-sh-num', text: String(n), onclick: function () { pickNum(n, this); } })); })(n);
    wrap.appendChild(top); wrap.appendChild(scene); wrap.appendChild(nums);
    f.area.appendChild(wrap);
    svg.addEventListener('pointerdown', onTap);
    svg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.__it) { e.preventDefault(); tap(e.target.__it); } });
    items.forEach(function (it) { it.el.__it = it; });
    f.progress(0, sc.missions.length);
    mood('');
    loadMission();
  }

  function counting() { return f.level === 'park'; }
  function want() { return SCENES[f.level].missions[mi]; }
  function targets() { var w = want(); return items.filter(function (it) { return it.t === w; }); }

  function loadMission() {
    found = 0; picked = false; busy = false;
    var w = want(), total = targets().length;
    svg.querySelector('.gk-sh-badges').innerHTML = '';
    board.innerHTML = '';
    var icon = '<svg viewBox="0 0 60 60" aria-hidden="true" class="gk-sh-icon">' + iconShape(w, '#fff', '#2b2f3a') + '</svg>';
    board.appendChild(GK.el('div', { class: 'gk-sh-card' }, [
      GK.el('span', { class: 'gk-sh-cardicon', html: icon }),
      GK.el('span', { class: 'gk-sh-cardtext', text: counting() ? 'How many ' + PLURAL[w] + '?' : 'Find all the ' + PLURAL[w] }),
    ]));
    var slots = GK.el('div', { class: 'gk-sh-slots', 'aria-hidden': 'true' });
    if (!counting()) for (var i = 0; i < total; i++) slots.appendChild(GK.el('span', { class: 'gk-sh-slot', html: '<svg viewBox="0 0 60 60">' + iconShape(w, 'none', '#b8bfcc') + '</svg>' }));
    else slots.appendChild(GK.el('span', { class: 'gk-sh-count', text: '0' }));
    board.appendChild(slots);
    nums.classList.toggle('show', counting());
    nums.querySelectorAll('button').forEach(function (b) { b.disabled = false; b.classList.remove('gk-no', 'gk-ok'); });
    if (counting()) f.say('Tap every ' + NAME[w] + ' in the park. Count as you go, then tap the number!');
    else f.say((mi === 0 ? 'Pip is painting the town! ' : '') + 'Find all ' + total + ' ' + PLURAL[w] + '. Each one gets its color back.');
  }
  function iconShape(t, fill, stroke) {
    var a = ' fill="' + fill + '" stroke="' + stroke + '" stroke-width="4" stroke-linejoin="round"';
    if (t === 'circle') return '<circle cx="30" cy="30" r="22"' + a + '/>';
    if (t === 'square') return '<rect x="9" y="9" width="42" height="42" rx="2"' + a + '/>';
    if (t === 'rect') return '<rect x="4" y="16" width="52" height="28" rx="2"' + a + '/>';
    if (t === 'triangle') return '<polygon points="30,7 54,51 6,51"' + a + '/>';
    return '<polygon points="' + hexPts(30, 30, 24) + '"' + a + '/>';
  }

  function onTap(e) {
    if (busy) return;
    var t = e.target.__it;
    if (!t) { // forgiving taps for small fingers: pick the nearest shape edge close by
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var m = svg.getScreenCTM(); if (!m) return; var p = pt.matrixTransform(m.inverse()), best = null, bd = 26;
      items.forEach(function (it) { var b = it.el.getBBox(), dx = Math.max(b.x - p.x, 0, p.x - b.x - b.width), dy = Math.max(b.y - p.y, 0, p.y - b.y - b.height), d = Math.sqrt(dx * dx + dy * dy); if (d < bd) { bd = d; best = it; } });
      t = best;
    }
    if (t) tap(t);
  }

  function tap(it) {
    if (busy) return;
    var w = want();
    if (it.done) { GK.sfx.tap(); f.say('That ' + NAME[it.t] + ' already has its color. Look for another ' + NAME[w] + '!'); wiggle(it); return; }
    if (it.t !== w) {
      GK.bad(); mood('hmm'); wiggle(it);
      var extra = (w === 'rect' && it.t === 'square') ? ' Its sides are all the same. Look for one with 2 long sides and 2 short sides.' : ' ' + TIP[w];
      f.say('That one is a ' + NAME[it.t] + '.' + extra, 'no');
      return;
    }
    it.done = true; found++;
    paint(it, true);
    it.el.classList.remove('gk-sh-pop'); void it.el.getBoundingClientRect(); it.el.classList.add('gk-sh-pop');
    GK.sfx.count(found); mood('yay'); sparkle(it);
    var total = targets().length;
    if (counting()) {
      var b = document.createElementNS(NS, 'g'); b.setAttribute('class', 'gk-sh-badge');
      b.innerHTML = '<circle cx="' + it.cx + '" cy="' + it.cy + '" r="15" fill="#fff" stroke="#2b2f3a" stroke-width="3"/><text x="' + it.cx + '" y="' + (it.cy + 6) + '" text-anchor="middle" font-size="18" font-weight="800" fill="#2b2f3a">' + found + '</text>';
      svg.querySelector('.gk-sh-badges').appendChild(b);
      board.querySelector('.gk-sh-count').textContent = String(found);
      f.say(found + '! ' + (found === total ? 'Is that all of them? Tap the number you counted.' : 'Keep looking for ' + PLURAL[w] + '.'), 'ok');
    } else {
      var slot = board.querySelectorAll('.gk-sh-slot')[found - 1];
      if (slot) { slot.innerHTML = '<svg viewBox="0 0 60 60">' + iconShape(w, it.c, '#2b2f3a') + '</svg>'; slot.classList.add('on'); }
      if (found === total) missionDone();
      else f.say(cap(WORDS[found] || String(found)) + ' ' + (found === 1 ? NAME[w] : PLURAL[w]) + '! ' + (total - found) + ' more to find.', 'ok');
    }
  }
  function pickNum(n, btn) {
    if (busy || !counting()) return;
    var total = targets().length, w = want();
    if (n === total && found === total) { GK.flash(btn, true); GK.good(btn); missionDone(); return; }
    GK.flash(btn, false); GK.bad(); mood('hmm');
    if (n === total) { f.say('Yes, there are ' + n + '! Now tap each ' + NAME[w] + ' so Pip can paint it.', 'no'); return; }
    if (found < total) f.say('Hmm, some ' + PLURAL[w] + ' are still hiding. Look all over the park, even up high.', 'no');
    else f.say('Count the number badges again: touch each one and say the numbers out loud.', 'no');
  }
  function missionDone() {
    busy = true; var w = want(), total = targets().length;
    GK.sfx.match(); mood('yay');
    doneList.push(total + ' ' + (total === 1 ? NAME[w] : PLURAL[w]));
    f.progress(mi + 1, SCENES[f.level].missions.length);
    f.say('You found all ' + total + ' ' + PLURAL[w] + '! ' + TIP[w], 'ok');
    targets().forEach(function (it, k) { later(function () { it.el.classList.remove('gk-sh-pop'); void it.el.getBoundingClientRect(); it.el.classList.add('gk-sh-pop'); }, 120 * k); });
    later(function () {
      mi++;
      if (mi < SCENES[f.level].missions.length) { loadMission(); return; }
      levelDone();
    }, 2400);
  }
  function levelDone() {
    var place = { street: 'Main Street', park: 'the park', fair: 'the night fair' }[f.level];
    svg.classList.add('gk-sh-all');
    f.say('All the color is back in ' + place + '!', 'ok'); GK.sfx.win();
    later(function () {
      var copy = svg.cloneNode(true); copy.removeAttribute('role'); copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('[tabindex]').forEach(function (n) { n.removeAttribute('tabindex'); n.removeAttribute('role'); n.removeAttribute('aria-label'); });
      GK.finish(f, {
        title: 'You painted ' + place + '!',
        text: 'Pip says thank you. You found ' + doneList.join(', ') + '.',
        sheet: root.dataset.sheet, onReplay: function () { start(f.level); },
      });
      var end = f.area.querySelector('.gk-end'), h = end && end.querySelector('h2');
      if (h) { var box = GK.el('div', { class: 'gk-sh-endscene' }); box.appendChild(copy); h.parentNode.insertBefore(box, h); }
    }, 1300);
  }
  function wiggle(it) { it.el.classList.remove('gk-sh-wig'); void it.el.getBoundingClientRect(); it.el.classList.add('gk-sh-wig'); }
  function sparkle(it) {
    if (REDUCED) return;
    var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'gk-sh-spark');
    var s = '';
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; s += '<circle cx="' + (it.cx + Math.cos(a) * 10) + '" cy="' + (it.cy + Math.sin(a) * 10) + '" r="4" fill="' + ['#ffd23f', '#ff5f95', '#7cc8ff'][i % 3] + '" style="--dx:' + (Math.cos(a) * 34).toFixed(0) + 'px;--dy:' + (Math.sin(a) * 34).toFixed(0) + 'px"/>'; }
    g.innerHTML = s; svg.appendChild(g);
    setTimeout(function () { g.remove(); }, 700);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  GK.solve = function () {
    if (busy) return;
    var left = targets().filter(function (it) { return !it.done; });
    if (left.length) { tap(left[0]); return; }
    if (counting()) { var n = targets().length; pickNum(n, nums.querySelectorAll('button')[n - 1]); }
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 4, onLevel: start });
  start(f.level);
})();
