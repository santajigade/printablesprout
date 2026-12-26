/* Gigi's Crosswalk (road safety game, ages 3 to 8).
   Gigi the goose is the crossing guard at a busy corner. Help animal friends cross
   to the picnic in the park: wait for the white walking person, never start on the
   orange hand, look left, right and left again, let turning cars go first, cross at
   the crosswalk and hold a grown-up's hand. Rules checked against NHTSA, the FHWA
   MUTCD (pedestrian signals), KSDOT and the New York State Department of Health.
   Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'signal', label: '1 Walk signal' },
    { key: 'look', label: '2 Look left and right' },
    { key: 'guard', label: '3 Busy corner' },
  ];
  var ROUNDS = { signal: 8, look: 8, guard: 6 };
  var WALK = { signal: 4.6, look: 9, guard: 7 }, FLASH = 3.2, HAND = 3.4;
  var NS = 'http://www.w3.org/2000/svg', INK = '#2b2f3a';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CW_X = 400, CURB_Y = 374, FAR_Y = 168, MID_X = 690, ADULT_X = 575;
  var KINDS = [
    { n: 'Pip the duck', body: '#ffd23f', ear: 'none', beak: 1 },
    { n: 'Bo the bunny', body: '#f1f1f4', ear: 'long', in: '#ffb3c7' },
    { n: 'Pinky the piglet', body: '#ffb3c7', ear: 'tri', snout: '#ff8fb0' },
    { n: 'Kit the kitten', body: '#ffad5c', ear: 'tri', in: '#ffd8b0' },
    { n: 'Rufus the puppy', body: '#c48a4a', ear: 'flop' },
    { n: 'Bea the bear cub', body: '#9a6a45', ear: 'round', snout: '#d9b38a' },
    { n: 'Molly the mouse', body: '#b5bcc8', ear: 'big', in: '#ffb3c7' },
    { n: 'Woolly the lamb', body: '#ffffff', ear: 'flop', face: '#5a4a40', fluff: 1 },
  ];
  var L3 = [
    { mid: 1 }, { kid: 1 }, { mid: 1, turn: 1 }, { kid: 1, turn: 1 }, { late: 1 }, { mid: 1, kid: 1 },
  ];

  var f, scene, carsG, petsG, gigi, sigWalk, sigHand, sigBox, ctl, btn = {}, chips, picnicN;
  var phase = 'hand', ptime = 0, raf, last, cars = [], tweens = [], spawnT = 0;
  var round, cur, state, looks, turnPlan, busy, tok = 0, idleT, lateCut;

  function svg(tag, a, html) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (html) n.innerHTML = html; return n; }
  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 350) : ms); }

  /* ---------- Art ---------- */
  function sceneArt() {
    var o = '<rect width="800" height="470" fill="#bfe6ff"/>' +
      '<circle cx="740" cy="36" r="22" fill="#ffe27a"/>' +
      '<path d="M0 70 q120 -30 260 -6 q140 -26 280 0 q140 -22 260 4 V160 H0Z" fill="#a8dc8a"/>' +
      '<rect y="96" width="800" height="60" fill="#9ed27e"/>';
    /* houses */
    o += '<g stroke="#8a7a6a" stroke-width="3" stroke-linejoin="round"><rect x="30" y="74" width="96" height="76" fill="#ffd0a8"/><path d="M20 78 L78 34 L136 78Z" fill="#e0785a"/><rect x="66" y="110" width="24" height="40" fill="#8e6a4a"/><rect x="40" y="92" width="18" height="18" fill="#bfe6ff"/><rect x="98" y="92" width="18" height="18" fill="#bfe6ff"/>' +
      '<rect x="160" y="88" width="120" height="62" fill="#c9d8ff"/><path d="M150 92 L220 50 L290 92Z" fill="#6b8bd6"/><rect x="208" y="116" width="24" height="34" fill="#ffd23f"/><rect x="172" y="104" width="22" height="16" fill="#fff"/><rect x="246" y="104" width="22" height="16" fill="#fff"/></g>';
    o += '<circle cx="320" cy="96" r="26" fill="#5fb84a"/><circle cx="342" cy="110" r="20" fill="#4ca33c"/><rect x="326" y="118" width="8" height="32" fill="#8a6a45"/>';
    /* picnic blanket */
    o += '<g transform="translate(560 92)"><rect width="220" height="60" rx="8" fill="#fff"/>';
    for (var i = 0; i < 11; i++) o += '<rect x="' + (i * 20) + '" width="10" height="60" fill="#ff8a7a" opacity=".55"/>';
    for (var j = 0; j < 3; j++) o += '<rect y="' + (j * 20) + '" width="220" height="10" fill="#ff8a7a" opacity=".55"/>';
    o += '<rect width="220" height="60" rx="8" fill="none" stroke="#e0785a" stroke-width="3"/>' +
      '<path d="M186 -6 h28 l-4 22 h-20Z" fill="#c48a4a" stroke="#8a6a45" stroke-width="2"/><circle cx="194" cy="-8" r="6" fill="#ef4b4b"/><circle cx="206" cy="-8" r="6" fill="#5cc45a"/></g>';
    /* far sidewalk, road, near sidewalk */
    o += '<rect y="150" width="800" height="30" fill="#e8e2d6"/><rect y="176" width="800" height="5" fill="#c9c0b0"/>' +
      '<rect y="180" width="800" height="160" fill="#6b7280"/>' +
      '<path d="M0 260 H800" stroke="#ffd23f" stroke-width="4" stroke-dasharray="26 18"/>' +
      '<rect y="338" width="800" height="5" fill="#c9c0b0"/><rect y="342" width="800" height="54" fill="#e8e2d6"/>' +
      '<rect y="396" width="800" height="74" fill="#b8e39b"/>' +
      '<rect x="120" y="338" width="110" height="132" fill="#6b7280"/><path d="M175 352 V470" stroke="#ffd23f" stroke-width="3" stroke-dasharray="16 12"/>';
    for (var k = 0; k < 7; k++) o += '<rect x="340" y="' + (186 + k * 22) + '" width="120" height="13" rx="2" fill="#f7f7f2"/>';
    o += '<rect x="100" y="264" width="8" height="74" fill="#f7f7f2"/><rect x="470" y="182" width="8" height="74" fill="#f7f7f2"/>';
    o += '<g fill="#7bb661"><circle cx="40" cy="430" r="16"/><circle cx="62" cy="440" r="12"/><circle cx="290" cy="440" r="14"/><circle cx="760" cy="432" r="16"/><circle cx="736" cy="444" r="11"/></g>' +
      '<g fill="#ff8fc0"><circle cx="46" cy="424" r="4"/><circle cx="296" cy="434" r="4"/><circle cx="756" cy="426" r="4"/></g>';
    /* signal pole and head, facing the walkers */
    o += '<rect x="503" y="118" width="8" height="58" fill="#4a5060"/><rect x="497" y="172" width="20" height="8" rx="3" fill="#4a5060"/>' +
      '<g class="gk-xw-sig"><rect x="470" y="40" width="74" height="80" rx="12" fill="' + INK + '" stroke="#ffd23f" stroke-width="4"/>' +
      '<rect x="478" y="48" width="58" height="64" rx="7" fill="#11141b"/>' +
      '<g class="gk-xw-hand"><path d="M496 104 v-22 q0 -4 3 -4 q3 0 3 4 v-14 q0 -4 3.5 -4 q3.5 0 3.5 4 v-3 q0 -4 3.5 -4 q3.5 0 3.5 4 v4 q0 -4 3.5 -4 q3.5 0 3.5 4 v24 q0 12 -12 14 h-4 q-8 0 -10 -6Z" fill="#ff7a1a"/></g>' +
      '<g class="gk-xw-walk" style="display:none" fill="#ffffff"><circle cx="507" cy="58" r="5.5"/><path d="M503 66 h8 l6 14 l7 4 l-2 4 l-9 -4 l-2 -4 l-2 10 l6 10 l-4 3 l-7 -11 l-5 11 l-5 -2 l6 -14 l1 -10 l-4 4 l-2 8 l-4 -1 l2 -10Z"/></g>' +
      '</g>';
    return o;
  }
  function gigiArt() {
    var s = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';
    return '<g class="gk-xw-gbody">' +
      '<path d="M-14 0 v10 h-8 M10 0 v10 h8" stroke="#ff9f2e" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="0" cy="-26" rx="30" ry="28" fill="#fff"' + s + '/>' +
      '<path d="M-26 -36 q26 -10 52 0 v24 q-26 12 -52 0Z" fill="#ffd23f"' + s + '/>' +
      '<path d="M-26 -22 q26 8 52 0" stroke="#c9d3e0" stroke-width="5" fill="none"/>' +
      '<path d="M-6 -50 q-4 -26 6 -38" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none"/>' +
      '<path d="M-6 -50 q-4 -26 6 -38" stroke="' + INK + '" stroke-width="3" fill="none" opacity="0"/>' +
      '<circle cx="2" cy="-92" r="15" fill="#fff"' + s + '/>' +
      '<path d="M14 -94 l16 4 l-16 5Z" fill="#ff9f2e"' + s + '/>' +
      '<circle class="gk-xw-geye" cx="6" cy="-96" r="2.6" fill="' + INK + '"/>' +
      '<path d="M-14 -104 q16 -14 32 0Z" fill="#ff9f2e"' + s + '/>' +
      '<g class="gk-xw-wing"><path d="M24 -40 q20 -10 22 -40 q-14 4 -22 18Z" fill="#fff"' + s + '/>' +
      '<g transform="translate(46 -98)"><rect x="-2" y="0" width="4" height="22" fill="#8a6a45"/><circle r="14" fill="#ef4b4b"' + s + '/><circle r="9" fill="none" stroke="#fff" stroke-width="2.5"/></g></g>' +
      '<text class="gk-xw-zz" x="-36" y="-110" font-size="18" font-weight="800" fill="#6a7aa8">z z</text>' +
      '</g>';
  }
  function animalArt(k, small) {
    var s = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"', b = k.body, o = '';
    o += '<g class="gk-xw-legs"><rect class="l1" x="-12" y="-12" width="9" height="14" rx="4" fill="' + b + '"' + s + '/><rect class="l2" x="4" y="-12" width="9" height="14" rx="4" fill="' + b + '"' + s + '/></g>';
    o += '<ellipse cx="0" cy="-26" rx="20" ry="18" fill="' + b + '"' + s + '/>';
    if (k.fluff) o += '<g fill="#fff"' + s + '><circle cx="-14" cy="-34" r="8"/><circle cx="0" cy="-40" r="9"/><circle cx="14" cy="-34" r="8"/></g>';
    var hy = -58, hc = k.face || b;
    if (k.ear === 'long') o += '<path d="M-10 ' + (hy - 8) + ' q-8 -34 2 -36 q8 4 4 34Z M10 ' + (hy - 8) + ' q8 -34 -2 -36 q-8 4 -4 34Z" fill="' + b + '"' + s + '/><path d="M-6 ' + (hy - 14) + ' q-4 -20 1 -24 M6 ' + (hy - 14) + ' q4 -20 -1 -24" stroke="' + k.in + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    if (k.ear === 'tri') o += '<path d="M-17 ' + (hy - 6) + ' l2 -20 l14 10Z M17 ' + (hy - 6) + ' l-2 -20 l-14 10Z" fill="' + b + '"' + s + '/>';
    if (k.ear === 'round') o += '<circle cx="-14" cy="' + (hy - 14) + '" r="8" fill="' + b + '"' + s + '/><circle cx="14" cy="' + (hy - 14) + '" r="8" fill="' + b + '"' + s + '/>';
    if (k.ear === 'big') o += '<circle cx="-17" cy="' + (hy - 12) + '" r="12" fill="' + b + '"' + s + '/><circle cx="17" cy="' + (hy - 12) + '" r="12" fill="' + b + '"' + s + '/><circle cx="-17" cy="' + (hy - 12) + '" r="6" fill="' + k.in + '"/><circle cx="17" cy="' + (hy - 12) + '" r="6" fill="' + k.in + '"/>';
    o += '<circle cx="0" cy="' + hy + '" r="18" fill="' + hc + '"' + s + '/>';
    if (k.fluff) o += '<g fill="#fff"' + s + '><circle cx="-8" cy="' + (hy - 16) + '" r="7"/><circle cx="6" cy="' + (hy - 18) + '" r="7"/></g>';
    if (k.ear === 'flop') o += '<path d="M-16 ' + (hy - 8) + ' q-12 4 -8 22 q8 0 10 -12Z M16 ' + (hy - 8) + ' q12 4 8 22 q-8 0 -10 -12Z" fill="' + (k.face ? '#5a4a40' : '#8a5a30') + '"' + s + '/>';
    if (k.ear === 'tri' && k.in) o += '<path d="M-13 ' + (hy - 10) + ' l1 -9 l6 5Z M13 ' + (hy - 10) + ' l-1 -9 l-6 5Z" fill="' + k.in + '"/>';
    o += '<g class="gk-xw-face"><circle cx="-7" cy="' + (hy - 3) + '" r="3" fill="' + (k.face ? '#fff' : INK) + '"/><circle cx="7" cy="' + (hy - 3) + '" r="3" fill="' + (k.face ? '#fff' : INK) + '"/>';
    if (k.beak) o += '<path d="M-7 ' + (hy + 4) + ' q7 -4 14 0 q-7 8 -14 0Z" fill="#ff9f2e"' + s + '/>';
    else if (k.snout) o += '<ellipse cx="0" cy="' + (hy + 6) + '" rx="8" ry="6" fill="' + k.snout + '"' + s + '/><circle cx="-3" cy="' + (hy + 6) + '" r="1.5" fill="' + INK + '"/><circle cx="3" cy="' + (hy + 6) + '" r="1.5" fill="' + INK + '"/>';
    else o += '<circle cx="0" cy="' + (hy + 4) + '" r="3" fill="' + (k.face ? '#2b2f3a' : '#ff6f8a') + '"/><path d="M-5 ' + (hy + 9) + ' q5 4 10 0" stroke="' + INK + '" stroke-width="2" fill="none"/>';
    o += '</g>';
    if (!small) o += '<circle cx="-12" cy="' + (hy + 6) + '" r="3.5" fill="#ff8fa8" opacity=".6"/><circle cx="12" cy="' + (hy + 6) + '" r="3.5" fill="#ff8fa8" opacity=".6"/>';
    return '<g class="gk-xw-bob">' + o + '</g>';
  }
  function carArt(col, blink) {
    var s = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';
    return '<g transform="translate(-55 -24)"><rect x="4" y="14" width="104" height="30" rx="12" fill="' + col + '"' + s + '/>' +
      '<path d="M24 16 q6 -16 22 -16 h22 q14 0 22 16Z" fill="' + col + '"' + s + '/>' +
      '<path d="M32 15 q4 -10 14 -10 h8 v10Z M60 5 h8 q10 0 16 10 h-24Z" fill="#cfeaff"/>' +
      '<circle cx="28" cy="44" r="10" fill="' + INK + '"/><circle cx="28" cy="44" r="4" fill="#c9d3e0"/><circle cx="86" cy="44" r="10" fill="' + INK + '"/><circle cx="86" cy="44" r="4" fill="#c9d3e0"/>' +
      '<rect x="100" y="20" width="8" height="8" rx="2" fill="#fff4a8"/>' +
      (blink ? '<circle class="gk-xw-blink" cx="104" cy="34" r="5" fill="#ffb000"/>' : '') + '</g>';
  }

  /* ---------- Movers ---------- */
  function place(o) { o.el.setAttribute('transform', 'translate(' + o.x.toFixed(1) + ' ' + o.y.toFixed(1) + ') scale(' + (o.flip ? -o.s : o.s) + ' ' + o.s + ')'); }
  function tween(o, x, y, s, dur, done) {
    tweens = tweens.filter(function (t) { return t.o !== o; });
    tweens.push({ o: o, x0: o.x, y0: o.y, s0: o.s, x1: x, y1: y, s1: s == null ? o.s : s, d: REDUCED ? Math.min(dur, .3) : dur, t: 0, done: done });
  }
  function makePet(k, x, small) {
    var g = svg('g', { class: 'gk-xw-pet' + (small ? ' small' : '') }, animalArt(k, small));
    var o = { el: g, x: x, y: CURB_Y, s: small ? .68 : 1, k: k };
    petsG.appendChild(g); place(o); return o;
  }

  /* ---------- Loop: signal, cars, tweens ---------- */
  function setPhase(p) {
    phase = p; ptime = 0;
    sigWalk.style.display = p === 'walk' ? '' : 'none';
    sigHand.style.display = p === 'walk' ? 'none' : '';
    sigBox.classList.toggle('flash', p === 'flash');
    if (p === 'walk') {
      GK.sfx.note();
      if (cur && turnPlan) { turnPlan = 0; later(spawnTurn, 700); }
      if (state === 'wait' || state === 'ready') f.say(f.level === 'signal' ? 'The walking person is on. Cross now!' : 'Walking person! Now look left, right and left again.', 'good');
    }
    if (p === 'flash' && state === 'crossing') f.say('The hand is blinking, but ' + cur.k.n.split(' ')[0] + ' already started, so keep walking to the far side.');
    else if (p === 'flash' && state !== 'done') f.say('Blinking hand: do not start now. Wait for the next walking person.');
  }
  function crosswalkBusy() { return state === 'crossing'; }
  function spawnCar(lane) {
    var list = cars.filter(function (c) { return c.lane === lane; });
    if (list.length > 2) return;
    var col = GK.pick(['#ef4b4b', '#2f9be1', '#5cc45a', '#9b6bd6', '#ff9f2e', '#ff8fc0']);
    var g = svg('g', { class: 'gk-xw-car' }, carArt(col, false));
    var c = { el: g, lane: lane, pos: -120, v: 230 + Math.random() * 60 };
    carsG.appendChild(g); cars.push(c); drawCar(c);
  }
  function spawnTurn() {
    if (!cur || state === 'done') return;
    var g = svg('g', { class: 'gk-xw-car turn' }, carArt('#ffd23f', true));
    var c = { el: g, lane: 'turn', pos: 0, v: 190 };
    carsG.appendChild(g); cars.push(c); drawCar(c);
    if (state === 'wait' || state === 'ready') f.say('A car is turning the corner. Let it go by first.', 'bad');
  }
  function turnXY(p) { /* up the side street, a right turn, then east through the crosswalk */
    if (p < 180) return [175, 520 - p, -90];
    var a = p - 180, arc = Math.PI * 40 / 2;
    if (a < arc) { var t = a / arc, ang = Math.PI - t * Math.PI / 2; return [215 + 40 * Math.cos(ang), 340 - 40 * Math.sin(ang), -90 + t * 90]; }
    return [215 + (a - arc), 300, 0];
  }
  function drawCar(c) {
    var x, y, r = 0;
    if (c.lane === 'near') { x = c.pos; y = 300; }
    else if (c.lane === 'far') { x = 800 - c.pos; y = 220; r = 180; }
    else { var t = turnXY(c.pos); x = t[0]; y = t[1]; r = t[2]; }
    c.x = x;
    c.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + r.toFixed(1) + ')' + (c.lane === 'far' ? ' scale(1 -1)' : ''));
  }
  function turnCarComing() { return cars.some(function (c) { return c.lane === 'turn' && c.x < 470; }); }
  function step(dt) {
    ptime += dt;
    var walkLen = lateCut != null ? lateCut : WALK[f.level];
    if (phase === 'walk' && ptime > walkLen) { lateCut = null; setPhase('flash'); }
    else if (phase === 'flash' && ptime > FLASH) setPhase('hand');
    else if (phase === 'hand' && ptime > HAND && !crosswalkBusy() && state !== 'moving') setPhase('walk');
    var carsGo = phase === 'hand' && !crosswalkBusy();
    spawnT -= dt;
    if (spawnT <= 0) { spawnT = 1.3 + Math.random() * 1.2; if (phase === 'hand' || Math.random() < .5) spawnCar(Math.random() < .5 ? 'near' : 'far'); }
    ['near', 'far'].forEach(function (lane) {
      var list = cars.filter(function (c) { return c.lane === lane; }).sort(function (a, b) { return b.pos - a.pos; });
      var stop = lane === 'near' ? 40 : 255;
      list.forEach(function (c, i) {
        var lim = i ? list[i - 1].pos - 128 : 1e9;
        if (!carsGo && c.pos <= stop + 2) lim = Math.min(lim, stop);
        c.pos = Math.max(c.pos, Math.min(c.pos + c.v * dt, lim)); drawCar(c);
      });
    });
    cars.forEach(function (c) {
      if (c.lane !== 'turn') return;
      var lim = 1e9; if (crosswalkBusy() && c.pos < 180 + 63 + 40) lim = 180 + 63 + 40;
      c.pos = Math.min(c.pos + c.v * dt, lim); drawCar(c);
    });
    cars = cars.filter(function (c) { if (c.pos > 1000) { c.el.remove(); return false; } return true; });
    tweens.forEach(function (t) {
      t.t = Math.min(1, t.t + dt / t.d); var e = t.t < .5 ? 2 * t.t * t.t : 1 - Math.pow(-2 * t.t + 2, 2) / 2;
      t.o.x = t.x0 + (t.x1 - t.x0) * e; t.o.y = t.y0 + (t.y1 - t.y0) * e; t.o.s = t.s0 + (t.s1 - t.s0) * e; place(t.o);
    });
    tweens.filter(function (t) { return t.t >= 1; }).forEach(function (t) { tweens.splice(tweens.indexOf(t), 1); if (t.done) t.done(); });
  }
  function loop(ts) {
    if (!document.body.contains(scene)) { raf = null; return; }
    var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
    step(dt); raf = requestAnimationFrame(loop);
  }

  /* ---------- Gigi ---------- */
  function gReact(k) {
    gigi.classList.remove('yay', 'stop', 'nap'); void gigi.getBBox; void gigi.offsetWidth;
    if (k) gigi.classList.add(k);
    clearTimeout(idleT);
    idleT = setTimeout(function () { gigi.classList.remove('yay', 'stop'); gigi.classList.add('nap'); }, 14000);
  }
  function nope(msg) { GK.bad(); gReact('stop'); f.say(msg, 'bad'); var bob = cur && cur.el.querySelector('.gk-xw-bob'); if (bob) { bob.classList.remove('shake'); void bob.getBoundingClientRect(); bob.classList.add('shake'); } }

  /* ---------- Rounds ---------- */
  function start(level) {
    tok++; round = 0; cur = null; state = null; cars = []; tweens = []; picnicN = 0; lateCut = null;
    f.progress(0, ROUNDS[level]);
    var wrap = GK.el('div', { class: 'gk-xw-wrap' });
    var box = GK.el('div', { class: 'gk-xw-scenebox' });
    scene = svg('svg', { viewBox: '0 0 800 470', class: 'gk-xw-scene', role: 'img', 'aria-label': 'A street corner with a crosswalk, a walk signal, cars and a picnic in the park across the road' }, sceneArt());
    carsG = svg('g', {}); petsG = svg('g', {});
    scene.appendChild(carsG); scene.appendChild(petsG);
    gigi = svg('g', { class: 'gk-xw-gigi', transform: 'translate(282 388)' }, gigiArt());
    scene.appendChild(gigi);
    sigWalk = scene.querySelector('.gk-xw-walk'); sigHand = scene.querySelector('.gk-xw-hand'); sigBox = scene.querySelector('.gk-xw-sig');
    box.appendChild(scene); wrap.appendChild(box);
    ctl = GK.el('div', { class: 'gk-xw-ctl' }); wrap.appendChild(ctl);
    f.area.innerHTML = ''; f.area.appendChild(wrap);
    buildControls(level);
    setPhase('hand'); ptime = HAND - 1.2;
    newRound();
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
    gReact('');
  }
  function buildControls(level) {
    ctl.innerHTML = ''; btn = {};
    var row = GK.el('div', { class: 'gk-xw-row' });
    if (level !== 'signal') {
      btn.left = GK.el('button', { type: 'button', class: 'gk-xw-btn look', html: '<span aria-hidden="true">👀</span> Look left' });
      btn.right = GK.el('button', { type: 'button', class: 'gk-xw-btn look', html: 'Look right <span aria-hidden="true">👀</span>' });
      btn.left.addEventListener('click', function () { look('L'); });
      btn.right.addEventListener('click', function () { look('R'); });
      chips = GK.el('div', { class: 'gk-xw-chips', 'aria-label': 'Looks done' });
      ['Left', 'Right', 'Left'].forEach(function (t) { chips.appendChild(GK.el('span', { class: 'gk-xw-chip', text: t })); });
      row.appendChild(btn.left); row.appendChild(chips); row.appendChild(btn.right);
      ctl.appendChild(row);
    }
    var row2 = GK.el('div', { class: 'gk-xw-row' });
    if (level === 'guard') {
      btn.go = GK.el('button', { type: 'button', class: 'gk-xw-btn task', html: '<span aria-hidden="true">⬅️</span> Walk to the crosswalk' });
      btn.hand = GK.el('button', { type: 'button', class: 'gk-xw-btn task', html: '<span aria-hidden="true">🤝</span> Hold a grown-up\'s hand' });
      btn.go.addEventListener('click', goCrosswalk); btn.hand.addEventListener('click', holdHands);
      row2.appendChild(btn.go); row2.appendChild(btn.hand);
    }
    btn.cross = GK.el('button', { type: 'button', class: 'gk-xw-btn cross', html: '<span aria-hidden="true">🚶</span> Cross!' });
    btn.cross.addEventListener('click', tryCross);
    row2.appendChild(btn.cross);
    ctl.appendChild(row2);
  }
  function newRound() {
    if (round >= ROUNDS[f.level]) return end();
    var k = KINDS[(round + (f.level === 'look' ? 3 : f.level === 'guard' ? 5 : 0)) % KINDS.length];
    var plan = f.level === 'guard' ? L3[round] : { turn: f.level === 'look' && [1, 3, 4, 6, 7].indexOf(round) >= 0 };
    cur = { k: k, plan: plan }; looks = []; turnPlan = plan.turn ? 1 : 0; lateCut = null;
    if (plan.kid) {
      cur.adult = makePet(k, plan.mid ? MID_X + 50 : ADULT_X); cur.adult.el.classList.add('adult');
      cur.o = makePet(k, plan.mid ? MID_X : CW_X, true); cur.needHand = 1;
    } else cur.o = makePet(k, plan.mid ? MID_X : CW_X);
    cur.el = cur.o.el; cur.atMid = !!plan.mid;
    var g = cur.o; g.y = CURB_Y + 40; g.s *= .3; place(g); tween(g, g.x, CURB_Y, plan.kid ? .68 : 1, .45);
    if (cur.adult) { var a = cur.adult; a.y = CURB_Y + 40; a.s = .3; place(a); tween(a, a.x, CURB_Y, 1, .5); }
    setupDrag(cur.o);
    state = 'wait'; updateChips(); updateButtons();
    var name = k.n.split(' ')[0];
    if (f.level === 'signal') f.say(round === 0 ? name + ' wants to get to the picnic. Press Cross when the white walking person shows. Orange hand means wait.' : name + ' is next. Watch the signal!');
    else if (f.level === 'look') f.say(round === 0 ? 'Wait for the walking person. Then look left, right and left again before ' + name + ' crosses.' : name + ' is next. Walking person, then left, right, left.');
    else {
      var t = [];
      if (plan.mid) t.push(name + ' is in the middle of the block. Walk to the crosswalk first.');
      if (plan.kid) t.push('Little ' + name + ' needs to hold a grown-up\'s hand.');
      if (!t.length) t.push(name + ' is ready. Wait for the walking person, then look left, right, left.');
      f.say(t.join(' '));
    }
  }
  function updateButtons() {
    if (btn.go) btn.go.style.display = cur && cur.atMid ? '' : 'none';
    if (btn.hand) btn.hand.style.display = cur && cur.needHand && !cur.atMid ? '' : 'none';
  }
  function updateChips() {
    if (!chips) return;
    [].forEach.call(chips.children, function (c, i) { c.classList.toggle('on', i < looks.length); });
  }
  function needLooks() { return f.level !== 'signal'; }
  function petsOf() { return cur.adult && !cur.needHand ? [cur.adult, cur.o] : [cur.o]; }

  function goCrosswalk() {
    if (!cur || state !== 'wait' || !cur.atMid) return;
    state = 'moving'; GK.sfx.pop();
    cur.atMid = false; updateButtons();
    var list = [cur.o]; if (cur.adult) list.push(cur.adult);
    list.forEach(function (p) { p.el.classList.add('walking'); p.flip = true; });
    tween(cur.o, CW_X, CURB_Y, null, 1.1, function () {
      cur.o.el.classList.remove('walking'); cur.o.flip = false; place(cur.o);
      state = 'wait'; gReact('yay'); GK.sfx.good();
      f.say(cur.needHand ? 'Good, at the crosswalk. Now the little one holds a grown-up\'s hand.' : 'Good! Cross at the crosswalk or the corner, where drivers look for walkers.', 'good');
      updateButtons();
    });
    if (cur.adult) tween(cur.adult, ADULT_X, CURB_Y, null, 1.1, function () { cur.adult.el.classList.remove('walking'); cur.adult.flip = false; place(cur.adult); });
  }
  function holdHands() {
    if (!cur || state !== 'wait' || !cur.needHand) return;
    if (cur.atMid) return goCrosswalk();
    state = 'moving'; cur.needHand = 0; updateButtons(); GK.sfx.match();
    cur.adult.el.classList.add('walking'); cur.adult.flip = true;
    tween(cur.adult, CW_X - 26, CURB_Y, null, .9, function () {
      cur.adult.el.classList.remove('walking'); cur.adult.flip = false; place(cur.adult);
      state = 'wait'; gReact('yay');
      f.say('Holding hands! Young children cross with a grown-up.', 'good');
    });
    tween(cur.o, CW_X + 18, CURB_Y, null, .9);
  }
  function look(side) {
    if (!cur || state !== 'wait') return;
    if (cur.atMid || cur.needHand) return nope(cur.atMid ? 'First walk to the crosswalk.' : 'First the little one holds a grown-up\'s hand.');
    if (phase !== 'walk') { GK.sfx.bad(); gReact('stop'); f.say('Good habit! But first wait for the white walking person. Then look.', 'bad'); return; }
    var want = looks.length === 1 ? 'R' : 'L';
    if (looks.length >= 3) { GK.sfx.tap(); f.say('You already looked left, right and left. Keep looking while you cross!'); return; }
    var p = cur.o, bob = p.el.querySelector('.gk-xw-face');
    if (bob) { bob.setAttribute('transform', 'translate(' + (side === 'L' ? -5 : 5) + ' 0)'); later(function () { bob.removeAttribute('transform'); }, 700); }
    var cone = svg('path', { class: 'gk-xw-cone', d: side === 'L' ? 'M' + CW_X + ' 320 L120 230 L120 380Z' : 'M' + CW_X + ' 320 L680 230 L680 380Z' });
    scene.insertBefore(cone, carsG); later(function () { cone.remove(); }, 700);
    if (side !== want) { GK.sfx.bad(); f.say(looks.length === 1 ? 'You looked left. Now look right.' : 'Start on the left: the cars in the near lane come from the left. Then right, then left again.', 'bad'); return; }
    looks.push(side); GK.sfx.pop(); updateChips();
    var car = turnCarComing();
    if (looks.length === 3) f.say(car ? 'Left, right, left. A car is turning, so wait until it passes.' : 'Left, right, left. All clear. Cross now!', car ? 'bad' : 'good');
    else f.say(looks.length === 1 ? 'Left! Now look right.' : 'Right! Now left again.');
  }
  function tryCross() {
    if (!cur || state !== 'wait') return;
    if (cur.atMid) return nope('Not here in the middle of the block. Walk to the crosswalk first.');
    if (cur.needHand) return nope('The little one cannot cross alone. Hold a grown-up\'s hand first.');
    if (phase === 'hand') return nope('Orange hand means stop and wait. Wait for the white walking person.');
    if (phase === 'flash') return nope('The hand is blinking. Do not start now. Wait for the next walking person.');
    if (needLooks() && looks.length < 3) return nope(looks.length ? 'Finish looking: left, right and left again.' : 'Walking person, good! But first look left, right and left again.');
    if (turnCarComing()) return nope('Wait! A car is turning the corner. Let it go by first.');
    state = 'crossing'; GK.sfx.good(); gReact('yay');
    if (cur.plan && cur.plan.late) lateCut = Math.min(WALK[f.level], ptime + .6);
    var list = petsOf(), name = cur.k.n.split(' ')[0];
    f.say(name + ' is crossing. Walk, do not run, and keep looking!', 'good');
    list.forEach(function (p) { p.el.classList.add('walking'); });
    list.forEach(function (p, i) {
      tween(p, p.x, FAR_Y + 8, null, 2.4, i ? null : arrive);
    });
  }
  function arrive() {
    var list = petsOf(); state = 'moving';
    GK.sfx.match(); round++; f.progress(round, ROUNDS[f.level]);
    list.forEach(function (p, i) {
      var n = picnicN++, slot = n % 10;
      var x = 582 + (slot % 5) * 44, y = 118 + Math.floor(slot / 5) * 30;
      tween(p, x, y, .5, .9, i ? null : function () {
        list.forEach(function (q) { q.el.classList.remove('walking'); q.el.classList.add('sit'); });
        GK.burst(btn.cross);
        state = 'done';
        f.say(cur.k.n.split(' ')[0] + ' made it to the picnic!', 'good');
        later(newRound, 900);
      });
    });
  }
  function end() {
    var names = ROUNDS[f.level];
    var text = f.level === 'signal' ? 'All ' + names + ' friends crossed on the white walking person. Next, learn to look left, right and left again.'
      : f.level === 'look' ? 'You looked left, right and left every time and let the turning cars go first. Try the busy corner next.'
        : 'Crosswalk, a grown-up\'s hand, the walking person, left, right, left. You are a real crossing guard helper!';
    GK.finish(f, { title: 'Everyone is at the picnic!', text: text, sheet: root.dataset.sheet, onReplay: function () { start(f.level); } });
    var endBox = f.area.querySelector('.gk-end');
    if (endBox) {
      var o = '<rect x="10" y="70" width="' + (ROUNDS[f.level] * 64 + 20) + '" height="56" rx="10" fill="#fff" stroke="#e0785a" stroke-width="3"/>';
      for (var i = 0; i < ROUNDS[f.level] * 2 + 2; i++) o += '<rect x="' + (14 + i * 32) + '" y="72" width="16" height="52" fill="#ff8a7a" opacity=".45"/>';
      for (var j = 0; j < ROUNDS[f.level]; j++) {
        var k = KINDS[(j + (f.level === 'look' ? 3 : f.level === 'guard' ? 5 : 0)) % KINDS.length];
        o += '<g transform="translate(' + (52 + j * 64) + ' 112) scale(.8)">' + animalArt(k) + '</g>';
      }
      var w = ROUNDS[f.level] * 64 + 40;
      endBox.insertBefore(GK.el('div', { class: 'gk-xw-endpic', html: '<svg viewBox="0 0 ' + w + ' 134" aria-hidden="true">' + o + '</svg>' }), endBox.children[1]);
    }
  }

  /* drag a friend: up to cross, sideways to the crosswalk or to the grown-up */
  function setupDrag(o) {
    var d = null;
    o.el.addEventListener('pointerdown', function (e) {
      if (state !== 'wait') return; e.preventDefault();
      d = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { o.el.setPointerCapture(e.pointerId); } catch (er) { }
    });
    o.el.addEventListener('pointerup', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var k = 800 / (scene.getBoundingClientRect().width || 800), dx = (e.clientX - d.x) * k, dy = (e.clientY - d.y) * k; d = null;
      if (dy < -40 && Math.abs(dy) > Math.abs(dx)) tryCross();
      else if (cur.atMid && dx < -40) goCrosswalk();
      else if (cur.needHand && dx > 30) holdHands();
      else { GK.sfx.tap(); f.say(cur.atMid ? 'Slide me left to the crosswalk.' : cur.needHand ? 'Slide me right to my grown-up.' : 'Slide me up to cross when it is safe.'); }
    });
    o.el.addEventListener('pointercancel', function () { d = null; });
  }

  GK.solve = function () {
    if (!cur || state !== 'wait') return;
    if (cur.atMid) return goCrosswalk();
    if (cur.needHand) return holdHands();
    if (phase !== 'walk') { setPhase('walk'); return; }
    if (turnCarComing()) { cars.filter(function (c) { return c.lane === 'turn'; }).forEach(function (c) { c.pos = 2000; }); return; }
    if (needLooks() && looks.length < 3) { look(looks.length === 1 ? 'R' : 'L'); return; }
    tryCross();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 8, onLevel: start });
  start(f.level);
})();
