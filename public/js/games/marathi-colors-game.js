/* Rangu's Marathi Color Studio (ages 3 to 5).
   Rangu the chameleon holds up a Marathi color word. Drag the matching paint pot onto
   the gray picture to paint it, and Rangu turns that color too. Words checked in two
   sources for this run. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'meet', label: '1 Meet the colors' },
    { key: 'read', label: '2 Read the word' },
    { key: 'paint', label: '3 Paint a picture' },
  ];
  var COLS = [
    { m: '\u0932\u093e\u0932', s: 'laal', en: 'red', c: '#e53935' },
    { m: '\u092a\u093f\u0935\u0933\u093e', s: 'pivla', en: 'yellow', c: '#ffd23f' },
    { m: '\u0928\u093f\u0933\u093e', s: 'nila', en: 'blue', c: '#2f7de1' },
    { m: '\u0939\u093f\u0930\u0935\u093e', s: 'hirva', en: 'green', c: '#43b047' },
    { m: '\u0915\u093e\u0933\u093e', s: 'kaala', en: 'black', c: '#2e2b33' },
    { m: '\u0917\u0941\u0932\u093e\u092c\u0940', s: 'gulabi', en: 'pink', c: '#ff8fc1' },
    { m: '\u091c\u093e\u0902\u092d\u0933\u093e', s: 'jambhla', en: 'purple', c: '#8e4fc9' },
    { m: '\u0924\u092a\u0915\u093f\u0930\u0940', s: 'tapkiri', en: 'brown', c: '#8b5a2b' },
    { m: '\u0930\u093e\u0916\u093e\u0921\u0940', s: 'rakhadi', en: 'gray', c: '#9aa0a8' },
  ];
  var GRAY = '#ecebf1', INK = '#3a3446';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function P(d) { return '<path class="gk-mc-p" d="' + d + '"/>'; }
  function C(x, y, r) { return '<circle class="gk-mc-p" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  var LN = ' fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"';
  function face(x, y) { return '<circle cx="' + (x - 14) + '" cy="' + y + '" r="5" fill="' + INK + '"/><circle cx="' + (x + 14) + '" cy="' + y + '" r="5" fill="' + INK + '"/><path d="M' + (x - 12) + ' ' + (y + 16) + ' q12 12 24 0"' + LN + '/>'; }
  /* each picture: name, the color it should be, paint shapes, then outline details (240 x 240 box) */
  var ART = [
    { n: 'apple', k: 0, a: P('M120 76 C84 52 42 80 46 134 C50 188 92 214 120 198 C148 214 190 188 194 134 C198 80 156 52 120 76Z') + '<path d="M120 76 q-2 -26 10 -40"' + LN + '/><path d="M126 56 q28 -26 50 -8 q-24 20 -50 8Z" fill="#fff" stroke="' + INK + '" stroke-width="4"/><path d="M76 118 q4 -24 22 -32" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>' },
    { n: 'sun', k: 1, a: (function () { var s = ''; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a), b = .32; s += P('M' + (120 + 66 * Math.cos(a - b)) + ' ' + (120 + 66 * Math.sin(a - b)) + ' L' + (120 + 106 * c) + ' ' + (120 + 106 * sn) + ' L' + (120 + 66 * Math.cos(a + b)) + ' ' + (120 + 66 * Math.sin(a + b)) + 'Z'); } return s; })() + C(120, 120, 58) + face(120, 112) },
    { n: 'water drop', k: 2, a: P('M120 24 C112 40 58 108 58 152 A62 62 0 0 0 182 152 C182 108 128 40 120 24Z') + face(120, 148) + '<path d="M82 146 q0 -26 16 -46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>' },
    { n: 'leaf', k: 3, a: P('M44 196 C34 112 98 40 198 42 C204 140 140 204 44 196Z') + '<path d="M44 196 L176 64 M92 148 l-6 -40 M118 122 l-4 -42 M144 96 l-2 -34 M92 148 l42 4 M118 122 l44 2 M144 96 l36 0"' + LN + '/>' },
    { n: 'umbrella', k: 4, a: P('M26 128 Q120 6 214 128 Q190 112 167 128 Q143 112 120 128 Q97 112 73 128 Q50 112 26 128Z') + '<path d="M120 22 v-10 M120 128 V198 q0 20 -20 20 q-16 0 -16 -14"' + LN + '/><path d="M73 128 Q86 60 120 26 Q154 60 167 128" fill="none" stroke="' + INK + '" stroke-width="3"/>' },
    { n: 'flower', k: 5, a: [0, 1, 2, 3, 4].map(function (i) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; return C(120 + 42 * Math.cos(a), 100 + 42 * Math.sin(a), 32); }).join('') + '<circle cx="120" cy="100" r="24" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/>' + face(120, 96).replace(/r="5"/g, 'r="3"').replace(/q12 12 24 0/, 'q6 6 12 0').replace(/M108 112/, 'M114 106') + '<path d="M120 172 V230 M120 206 q-26 -4 -34 -22 q24 -2 34 22"' + LN + '/>' },
    { n: 'grapes', k: 6, a: [[100, 78], [140, 78], [80, 112], [120, 112], [160, 112], [100, 146], [140, 146], [120, 180]].map(function (p) { return C(p[0], p[1], 22); }).join('') + '<path d="M120 58 q0 -22 14 -34"' + LN + '/><path d="M128 46 q30 -24 58 -6 q-28 22 -58 6Z" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' },
    { n: 'teddy bear', k: 7, a: C(70, 76, 26) + C(170, 76, 26) + C(120, 132, 70) + '<ellipse cx="120" cy="156" rx="32" ry="24" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle cx="70" cy="76" r="11" fill="#fff"/><circle cx="170" cy="76" r="11" fill="#fff"/><circle cx="96" cy="118" r="6" fill="' + INK + '"/><circle cx="144" cy="118" r="6" fill="' + INK + '"/><ellipse cx="120" cy="146" rx="10" ry="7" fill="' + INK + '"/><path d="M110 164 q10 9 20 0"' + LN + '/>' },
    { n: 'elephant', k: 8, a: P('M80 150 h22 v52 h-22Z M150 150 h22 v52 h-22Z') + '<ellipse class="gk-mc-p" cx="140" cy="140" rx="70" ry="50"/>' + P('M64 120 C40 140 34 178 46 200 q8 10 16 0 C54 180 60 160 80 146Z') + C(78, 110, 44) + '<ellipse class="gk-mc-p" cx="108" cy="108" rx="26" ry="36"/><circle cx="66" cy="100" r="6" fill="' + INK + '"/><path d="M206 132 q16 4 14 22"' + LN + '/><circle cx="56" cy="118" r="6" fill="#ffb3c8" opacity=".9"/>' },
  ];
  var SLOT = [[210, 80], [370, 80], [530, 80], [290, 228], [450, 228]];
  var SCENES = [
    { name: 'garden', bg: '#dff3ff', ground: '#cdeeb4', parts: [1, 8, 5, 3, 2] },
    { name: 'picnic', bg: '#fff0dc', ground: '#ffe2b8', parts: [4, 7, 6, 0, 3] },
    { name: 'rainy day', bg: '#e6e8f6', ground: '#d8e9c8', parts: [2, 4, 5, 8, 0] },
  ];

  var f, sc = {}, order, ri, busy, tries, sel, painted, misses, tok = 0, idleT, gal;
  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 700) : ms); }
  function L() { return f.level; }

  /* ---------- Rangu the chameleon ---------- */
  function rangu() {
    return '<g class="gk-mc-rg"><path d="M-10 -26 C-70 -30 -86 -80 -60 -96 C-40 -108 -24 -88 -40 -76 C-52 -68 -60 -84 -50 -88" fill="none" class="gk-mc-tail" stroke-width="15" stroke-linecap="round"/>' +
      '<path class="gk-mc-skin" d="M-30 -30 C-30 -72 30 -84 66 -66 C96 -52 100 -18 76 -8 C50 2 -30 4 -30 -30Z" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M-6 -60 q10 -14 20 0 q10 -14 20 0 q10 -14 20 0" fill="none" stroke="' + INK + '" stroke-width="3" opacity=".45"/>' +
      '<path class="gk-mc-skin" d="M50 -64 C66 -94 112 -96 124 -62 C130 -42 112 -26 86 -28 C66 -30 48 -44 50 -64Z" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="96" cy="-70" r="17" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle class="gk-mc-eye" cx="99" cy="-69" r="7" fill="' + INK + '"/>' +
      '<path class="gk-mc-shut" d="M82 -70 q14 8 28 0" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
      '<path class="gk-mc-smile" d="M100 -44 q12 8 22 -4" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="gk-mc-oh" d="M104 -40 q8 -8 16 0" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M-14 -8 l-8 20 M8 -6 l0 20 M44 -6 l6 20 M64 -10 l12 18" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
      '<text class="gk-mc-zz" x="110" y="-104" font-size="22" font-weight="800" fill="#6a7aa8">z z</text></g>';
  }
  function skin(c) { sc.svg.querySelectorAll('.gk-mc-skin').forEach(function (e) { e.style.fill = c; }); var t = sc.svg.querySelector('.gk-mc-tail'); if (t) t.style.stroke = c; }
  function mood(c) { var r = sc.rg; r.classList.remove('hop', 'no', 'nap'); void r.getBoundingClientRect(); if (c) r.classList.add(c); }
  function wake() { clearTimeout(idleT); if (sc.rg && sc.rg.classList.contains('nap')) mood(''); var my = tok; idleT = setTimeout(function () { if (my === tok) mood('nap'); }, 12000); }

  /* ---------- Studio scene ---------- */
  function studio() {
    var big = L() === 'paint';
    return '<svg class="gk-mc-scene" viewBox="0 0 600 380" role="img" aria-label="Rangu the chameleon in a painting studio">' +
      '<rect width="600" height="380" fill="#fdf3e7"/><g opacity=".5">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<circle cx="' + (40 + i * 104) + '" cy="' + (i % 2 ? 30 : 16) + '" r="10" fill="' + COLS[i].c + '"/>'; }).join('') + '</g>' +
      '<rect x="0" y="330" width="600" height="50" fill="#e8c9a0"/><path d="M0 330 H600" stroke="#b98d5a" stroke-width="4"/>' +
      (big ? '<g class="gk-mc-canvas"></g>' :
        '<path d="M232 330 L262 60 M368 330 L338 60 M300 60 V340" stroke="#8a5a2a" stroke-width="9" stroke-linecap="round"/>' +
        '<rect x="180" y="36" width="240" height="252" rx="10" fill="#fff" stroke="#8a5a2a" stroke-width="6"/><rect x="170" y="284" width="260" height="14" rx="5" fill="#b07a3c"/>' +
        '<g class="gk-mc-easel" data-drop="1"><rect x="186" y="42" width="228" height="240" fill="#fff" opacity="0"/><g class="gk-mc-pic" transform="translate(196 50) scale(.93)"></g><g class="gk-mc-splash"></g></g>' +
        '<g class="gk-mc-card"></g><g class="gk-mc-gal"></g>') +
      '<path d="M' + (big ? 6 : 10) + ' 348 q90 -14 170 4" stroke="#7a5230" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(' + (big ? 52 : 80) + ' 344) scale(' + (big ? .62 : .85) + ')"><g class="gk-mc-rgw">' + rangu() + '</g></g></svg>';
  }
  function card(c) {
    var lv = L(), o = '<g class="gk-mc-pop"><path d="M14 40 h146 a14 14 0 0 1 14 14 v' + (lv === 'meet' ? 150 : 104) + ' a14 14 0 0 1 -14 14 h-80 l-22 26 l-4 -26 h-40 a14 14 0 0 1 -14 -14 v-' + (lv === 'meet' ? 150 : 104) + ' a14 14 0 0 1 14 -14Z" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' +
      '<text x="87" y="102" text-anchor="middle" class="gk-mc-word">' + c.m + '</text>' +
      '<text x="87" y="138" text-anchor="middle" class="gk-mc-say">' + c.s + '</text>';
    if (lv === 'meet') o += '<rect x="44" y="148" width="86" height="26" rx="14" fill="' + c.c + '" stroke="' + INK + '" stroke-width="3"/><text x="87" y="202" text-anchor="middle" class="gk-mc-en">' + c.en + '</text>';
    sc.card.innerHTML = o + '</g>';
  }
  function gallery() {
    var o = '', tot = order.length;
    for (var i = 0; i < tot; i++) {
      var x = 446 + (i % 3) * 48, y = 60 + Math.floor(i / 3) * 56, dn = i < ri, c = dn ? COLS[ART[order[i]].k].c : '#fff';
      o += '<g' + (dn && i === ri - 1 ? ' class="gk-mc-pop"' : '') + '><rect x="' + x + '" y="' + y + '" width="40" height="46" rx="5" fill="#c48a4a" stroke="#6a4520" stroke-width="2.5"/><rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="30" height="36" fill="#fff"/>' +
        (dn ? '<circle cx="' + (x + 20) + '" cy="' + (y + 23) + '" r="11" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/>' : '<text x="' + (x + 20) + '" y="' + (y + 30) + '" text-anchor="middle" font-size="18" fill="#c9c4d4">?</text>') + '</g>';
    }
    sc.gal.innerHTML = o;
  }
  function paintShapes(g, c) { g.querySelectorAll('.gk-mc-p').forEach(function (e) { e.style.fill = c; }); }
  function splash(host, x, y, c) {
    var o = ''; for (var i = 0; i < 9; i++) { var a = i * 0.7, r = 40 + (i % 3) * 22; o += '<circle class="gk-mc-dot" cx="' + x + '" cy="' + y + '" r="' + (6 + i % 4 * 3) + '" fill="' + c + '" style="--dx:' + Math.round(Math.cos(a) * r) + 'px;--dy:' + Math.round(Math.sin(a) * r) + 'px"/>'; }
    host.insertAdjacentHTML('beforeend', '<g>' + o + '</g>');
    var g = host.lastChild; setTimeout(function () { if (g.parentNode) g.remove(); }, 900);
  }

  /* ---------- Paint pots ---------- */
  function potSvg(c) {
    return '<svg viewBox="0 0 60 64" aria-hidden="true"><path d="M10 22 h40 l-4 34 q-1 6 -7 6 h-18 q-6 0 -7 -6Z" fill="#f4f1ea" stroke="' + INK + '" stroke-width="3"/><ellipse cx="30" cy="22" rx="20" ry="7" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/><path d="M16 26 q4 14 2 22" stroke="' + c + '" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="34" y="2" width="6" height="22" rx="3" fill="#c48a4a" stroke="' + INK + '" stroke-width="2" transform="rotate(14 37 13)"/></svg>';
  }
  function pots(ids) {
    sc.pots.innerHTML = ''; sel = null;
    GK.shuffle(ids).forEach(function (k) {
      var b = GK.el('button', { type: 'button', class: 'gk-mc-pot', 'aria-label': 'Paint pot ' + COLS[k].en, html: potSvg(COLS[k].c) });
      b.dataset.k = k; sc.pots.appendChild(b); dragPot(b, k);
    });
  }
  function dragPot(b, k) {
    var st = null, ghost = null, moved = false;
    b.addEventListener('pointerdown', function (e) { if (busy) return; st = { x: e.clientX, y: e.clientY }; moved = false; try { b.setPointerCapture(e.pointerId); } catch (er) {} });
    b.addEventListener('pointermove', function (e) {
      if (!st) return;
      if (!moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 10) {
        moved = true; GK.sfx.pop(); ghost = GK.el('div', { class: 'gk-mc-ghost', html: potSvg(COLS[k].c) }); document.body.appendChild(ghost); b.classList.add('lift');
      }
      if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
    });
    function up(e) {
      if (!st) return; st = null;
      if (!moved) return;
      b.classList.remove('lift'); b.dataset.drag = '1'; setTimeout(function () { delete b.dataset.drag; }, 60);
      if (ghost) { ghost.remove(); ghost = null; }
      var t = document.elementFromPoint(e.clientX, e.clientY), part = t && t.closest && t.closest('[data-part],[data-drop]');
      if (part) drop(k, part, b); else f.say('Drop the paint on the picture.');
    }
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', function () { st = null; if (ghost) { ghost.remove(); ghost = null; } b.classList.remove('lift'); });
    b.addEventListener('click', function () {
      if (b.dataset.drag) { delete b.dataset.drag; return; }
      if (busy) return;
      if (L() === 'paint') {
        sel = k; GK.sfx.tap(); wake();
        sc.pots.querySelectorAll('.gk-mc-pot').forEach(function (x) { x.classList.toggle('on', x === b); });
        f.say('Now tap the picture with the word ' + COLS[k].m + ' if this is its color.');
      } else drop(k, sc.svg.querySelector('[data-drop]'), b);
    });
  }

  /* ---------- Painting ---------- */
  function drop(k, target, btn) {
    if (busy) return; wake();
    if (L() !== 'paint') return paintOne(k, btn);
    var pi = +target.dataset.part;
    if (isNaN(pi) || painted[pi]) return;
    paintPart(k, pi, btn);
  }
  function paintOne(k, btn) {
    var a = ART[order[ri]], want = COLS[a.k];
    if (k !== a.k) return wrong(k, want, btn, sc.svg.querySelector('.gk-mc-splash'), 300, 170);
    busy = true;
    paintShapes(sc.pic, want.c); splash(sc.svg.querySelector('.gk-mc-splash'), 300, 170, want.c);
    yay(want, a.n);
    ri++; f.progress(ri, order.length); gallery();
    later(function () { if (ri >= order.length) end(); else round(); }, 1500);
  }
  function paintPart(k, pi, btn) {
    var sp = SLOT[pi], a = ART[SCENES[sc.sn].parts[pi]], want = COLS[a.k], g = sc.svg.querySelector('[data-part="' + pi + '"]');
    if (k !== a.k) return wrong(k, want, btn, sc.svg.querySelector('.gk-mc-canvas'), sp[0], sp[1]);
    painted[pi] = 1; busy = true;
    paintShapes(g, want.c); g.classList.add('done'); splash(sc.svg.querySelector('.gk-mc-canvas'), sp[0], sp[1], want.c);
    yay(want, a.n);
    sc.dn++; f.progress(sc.dn, 15);
    if (painted.every(Boolean)) {
      later(function () {
        sc.sn++; GK.sfx.match();
        if (sc.sn >= SCENES.length) return end();
        f.say('The ' + SCENES[sc.sn - 1].name + ' is finished! Here comes a new picture.', 'good');
        later(scene3, 900);
      }, 1200);
    } else later(function () { busy = false; }, 700);
  }
  function yay(c, name) {
    tries = 0; skin(c.c); mood('hop'); GK.good(sc.rg);
    f.say(c.m + ' (' + c.s + ') means ' + c.en + '. A ' + c.en + ' ' + name + '!', 'good');
  }
  function wrong(k, want, btn, host, x, y) {
    misses++; tries++; GK.bad(); mood('no'); if (btn) GK.flash(btn, false);
    var dr = '<g class="gk-mc-drip"><path d="M' + (x - 8) + ' ' + y + ' q8 -16 16 0 q0 12 -8 12 q-8 0 -8 -12Z" fill="' + COLS[k].c + '"/></g>';
    host.insertAdjacentHTML('beforeend', dr); var g = host.lastChild; setTimeout(function () { if (g.parentNode) g.remove(); }, 1000);
    var t = 'Oops, that is ' + COLS[k].m + ' (' + COLS[k].s + '), ' + COLS[k].en + '. ';
    t += L() === 'paint' ? 'This word says ' + want.m + '.' : 'Rangu asked for ' + want.m + '.';
    if (tries >= 2) t += ' It is the ' + want.en + ' pot!';
    if (tries >= 2) sc.pots.querySelectorAll('.gk-mc-pot').forEach(function (p) { p.classList.toggle('hint', +p.dataset.k === COLS.indexOf(want)); });
    f.say(t, 'bad');
  }

  /* ---------- Rounds ---------- */
  function round() {
    busy = false; tries = 0;
    var a = ART[order[ri]], c = COLS[a.k];
    sc.pic.innerHTML = '<g fill="' + GRAY + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round">' + a.a + '</g>';
    paintShapes(sc.pic, GRAY);
    card(c);
    var others = GK.shuffle(COLS.map(function (_, i) { return i; }).filter(function (i) { return i !== a.k; })).slice(0, L() === 'meet' ? 2 : 3);
    pots(others.concat([a.k]));
    f.say(ri === 0 ? 'Rangu wants to paint the ' + a.n + '. Find the color ' + c.m + ' and drag it onto the picture!' : 'Next picture: paint it ' + c.m + '.');
    wake();
  }
  function scene3() {
    busy = false; tries = 0;
    var S = SCENES[sc.sn], o = '<rect x="150" y="20" width="440" height="300" rx="18" fill="' + S.bg + '" stroke="#8a5a2a" stroke-width="6"/><path d="M153 250 q120 -30 220 0 t214 -6 V317 H153Z" fill="' + S.ground + '"/>';
    painted = S.parts.map(function () { return 0; });
    S.parts.forEach(function (p, i) {
      var a = ART[p], x = SLOT[i][0], y = SLOT[i][1], s = .43;
      o += '<g class="gk-mc-part" data-part="' + i + '" tabindex="0" role="button" aria-label="' + a.n + ', paint it ' + COLS[a.k].en + '"><g transform="translate(' + (x - 120 * s) + ' ' + (y - 120 * s) + ') scale(' + s + ')"><rect width="240" height="240" fill="#fff" opacity="0"/><g fill="' + GRAY + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round">' + a.a + '</g></g>' +
        '<g class="gk-mc-tag"><rect x="' + (x - 46) + '" y="' + (y + 120 * s + 2) + '" width="92" height="36" rx="12" fill="#fff" stroke="' + INK + '" stroke-width="3"/><text x="' + x + '" y="' + (y + 120 * s + 30) + '" text-anchor="middle" class="gk-mc-tagw">' + COLS[a.k].m + '</text></g></g>';
    });
    var cv = sc.svg.querySelector('.gk-mc-canvas'); cv.innerHTML = o;
    cv.querySelectorAll('.gk-mc-part').forEach(function (g) {
      paintShapes(g, GRAY);
      function hit() { if (busy) return; if (sel == null) { f.say('First pick a paint pot, or drag one here.'); GK.sfx.tap(); return; } drop(sel, g, sc.pots.querySelector('.on')); }
      g.addEventListener('click', hit);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
    });
    var need = S.parts.map(function (p) { return ART[p].k; }), extra = GK.shuffle(COLS.map(function (_, i) { return i; }).filter(function (i) { return need.indexOf(i) < 0; })).slice(0, 2);
    need = need.filter(function (k, i) { return need.indexOf(k) === i; });
    pots(need.concat(extra));
    f.say(sc.sn === 0 ? 'Read each word tag and paint that picture with the right color!' : 'A new ' + S.name + ' picture. Read the tags and paint!');
    wake();
  }
  function begin() {
    tok++; clearTimeout(idleT); f.area.innerHTML = ''; sc = {}; ri = 0; misses = 0; busy = false;
    var w = GK.el('div', { class: 'gk-mc-world', html: studio() });
    f.area.appendChild(w); sc.svg = w.firstChild;
    sc.rg = sc.svg.querySelector('.gk-mc-rg'); skin('#9ad47a');
    sc.pots = GK.el('div', { class: 'gk-mc-pots', role: 'group', 'aria-label': 'Paint pots' });
    f.area.appendChild(sc.pots);
    if (L() === 'paint') {
      sc.sn = 0; sc.dn = 0; f.progress(0, 15);
      scene3();
    } else {
      order = GK.shuffle(ART.map(function (_, i) { return i; }));
      sc.pic = sc.svg.querySelector('.gk-mc-pic'); sc.card = sc.svg.querySelector('.gk-mc-card'); sc.gal = sc.svg.querySelector('.gk-mc-gal');
      f.progress(0, order.length); gallery(); round();
    }
  }
  function end() {
    tok++; clearTimeout(idleT); busy = true;
    var dots = COLS.map(function (c, i) { return '<circle cx="' + (30 + i * 35) + '" cy="' + (30 + (i % 2) * 14) + '" r="14" fill="' + c.c + '" stroke="' + INK + '" stroke-width="2.5"/>'; }).join('');
    GK.finish(f, {
      title: L() === 'paint' ? 'Three pictures, all painted!' : 'All 9 pictures are painted!',
      text: 'You read ' + (L() === 'paint' ? 'every word tag' : 'nine Marathi color words') + ' and Rangu wore every color. ' + (misses <= 2 ? 'Wonderful reading!' : 'Play again to learn the tricky ones.'),
      sheet: root.dataset.sheet, onReplay: begin,
    });
    f.area.querySelector('.gk-end').prepend(GK.el('div', { class: 'gk-mc-endpic', html: '<svg viewBox="0 0 340 170" aria-hidden="true">' + dots + '<g transform="translate(110 162) scale(.8)"><g class="gk-mc-rg hop">' + rangu() + '</g></g></svg>' }));
    var sv = f.area.querySelector('.gk-mc-endpic svg'), i = 0;
    sv.querySelectorAll('.gk-mc-skin').forEach(function (e) { e.style.fill = '#ff8fc1'; });
    var t = sv.querySelector('.gk-mc-tail'); if (t) t.style.stroke = '#ffd23f';
    var my = tok, iv = setInterval(function () { if (my !== tok || !sv.isConnected) return clearInterval(iv); i = (i + 1) % COLS.length; sv.querySelectorAll('.gk-mc-skin').forEach(function (e) { e.style.fill = COLS[i].c; }); }, 700);
  }

  /* ---------- Test hook: one correct move ---------- */
  GK.solve = function () {
    if (busy) return;
    if (L() !== 'paint') return paintOne(ART[order[ri]].k);
    for (var i = 0; i < painted.length; i++) if (!painted[i]) return paintPart(ART[SCENES[sc.sn].parts[i]].k, i);
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 9, onLevel: begin });
  begin();
})();
