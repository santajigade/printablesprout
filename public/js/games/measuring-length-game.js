/* Longer or Shorter: Inchy's Measuring Garden.
   Compare lengths, compare heights, put things in order and measure with cubes.
   Inchy the inchworm helps. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var ROUNDS = 8, U = 56, START = 104;
  var LEVELS = [
    { key: 'long', label: 'Longer or shorter' },
    { key: 'tall', label: 'Taller or shorter' },
    { key: 'order', label: 'Line them up' },
    { key: 'cubes', label: 'Measure with cubes' },
  ];
  var f, done, task, busy = false, scene, play, items = [], sel = null, drag = null, idle = null, misses = 0, cubes = 0, phase = '';
  var NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#e2574c', '#f2a541', '#4a9fd8', '#8e6cc8', '#3fae7a', '#e86fa2'];
  var HKINDS = ['pencil', 'snake', 'ribbon', 'train', 'carrot'];
  var VKINDS = ['sunflower', 'cactus', 'tower', 'tree'];
  var NAMES = { pencil: 'pencil', snake: 'snake', ribbon: 'ribbon', train: 'train', carrot: 'carrot', sunflower: 'sunflower', cactus: 'cactus', tower: 'block tower', tree: 'tree' };

  function R(a, b) { return GK.rand(a, b); }
  function q(s) { return scene.querySelector(s); }
  function svgEl(tag, attrs) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }

  /* ---------- Drawing the things to measure ---------- */
  function hDraw(kind, L, c) {
    var s = '';
    if (kind === 'pencil') {
      var tip = 42;
      s += '<rect x="0" y="-20" width="22" height="40" rx="8" fill="#f6a6b8" stroke="#333" stroke-width="3"/>' +
        '<rect x="18" y="-20" width="16" height="40" fill="#c9c9cf" stroke="#333" stroke-width="3"/>' +
        '<rect x="34" y="-20" width="' + (L - 34 - tip) + '" height="40" fill="' + c + '" stroke="#333" stroke-width="3"/>' +
        '<path d="M34 -7 H' + (L - tip) + '" stroke="#fff" stroke-width="4" opacity=".35"/>' +
        '<path d="M' + (L - tip) + ' -20 L' + L + ' 0 L' + (L - tip) + ' 20 Z" fill="#f3d3a2" stroke="#333" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M' + (L - 14) + ' -7 L' + L + ' 0 L' + (L - 14) + ' 7 Z" fill="#333"/>';
    } else if (kind === 'snake') {
      s += '<rect x="0" y="-19" width="' + L + '" height="38" rx="19" fill="' + c + '" stroke="#333" stroke-width="3"/>';
      for (var x = 26; x < L - 40; x += 34) s += '<path d="M' + x + ' -17 q8 17 0 34" stroke="#fff" stroke-width="5" fill="none" opacity=".55"/>';
      s += '<circle cx="' + (L - 16) + '" cy="-6" r="6" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="' + (L - 14) + '" cy="-6" r="3" fill="#222"/>' +
        '<path d="M' + (L - 10) + ' 8 q-6 5 -12 0" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    } else if (kind === 'ribbon') {
      s += '<path d="M0 -18 H' + L + ' L' + (L - 14) + ' 0 L' + L + ' 18 H0 L14 0 Z" fill="' + c + '" stroke="#333" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M16 -10 H' + (L - 16) + ' M16 10 H' + (L - 16) + '" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6" opacity=".8"/>';
    } else if (kind === 'train') {
      var n = Math.max(1, Math.round(L / U)), w = L / n;
      for (var i = 0; i < n; i++) {
        var x0 = i * w + 2, last = i === n - 1;
        s += '<rect x="' + x0 + '" y="-20" width="' + (w - 4) + '" height="30" rx="' + (last ? 10 : 6) + '" fill="' + (last ? c : COLORS[(i + 2) % 6]) + '" stroke="#333" stroke-width="3"/>' +
          '<rect x="' + (x0 + 8) + '" y="-13" width="' + (w - 20) + '" height="11" rx="3" fill="#dff3ff" stroke="#333" stroke-width="2"/>' +
          '<circle cx="' + (x0 + 12) + '" cy="14" r="7" fill="#555" stroke="#222" stroke-width="2"/><circle cx="' + (x0 + w - 16) + '" cy="14" r="7" fill="#555" stroke="#222" stroke-width="2"/>';
      }
    } else { // carrot
      s += '<path d="M0 -12 q-14 -14 -2 -14 q6 6 10 14 M0 12 q-14 14 -2 14 q6 -6 10 -14" fill="#5bab4f" stroke="#2f6b2a" stroke-width="2.5"/>' +
        '<path d="M2 -18 Q' + (L * 0.5) + ' -16 ' + L + ' 0 Q' + (L * 0.5) + ' 16 2 18 Q-2 0 2 -18 Z" fill="#f28c28" stroke="#333" stroke-width="3" stroke-linejoin="round"/>';
      for (var k = 1; k < 4; k++) s += '<path d="M' + (L * k / 4) + ' ' + (-14 + k * 2) + ' l10 5" stroke="#b85a10" stroke-width="2.5" stroke-linecap="round"/>';
    }
    return s;
  }
  function vDraw(kind, H, c) { // drawn upward from y=0 to y=-H, centered on x=0
    var s = '';
    if (kind === 'sunflower') {
      s += '<path d="M0 0 V' + (-H + 30) + '" stroke="#3d8a35" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M0 ' + (-H * 0.35) + ' q22 -18 34 -2 q-18 12 -34 2 M0 ' + (-H * 0.55) + ' q-22 -18 -34 -2 q18 12 34 2" fill="#5bab4f" stroke="#2f6b2a" stroke-width="2.5"/>';
      for (var p = 0; p < 10; p++) s += '<ellipse cx="0" cy="' + (-H + 30) + '" rx="8" ry="16" fill="#f6c934" stroke="#b8860b" stroke-width="2" transform="rotate(' + p * 36 + ' 0 ' + (-H + 30) + ') translate(0 -16)"/>';
      s += '<circle cx="0" cy="' + (-H + 30) + '" r="14" fill="#7a4a20" stroke="#4a2c10" stroke-width="2"/>';
    } else if (kind === 'cactus') {
      s += '<rect x="-17" y="' + (-H) + '" width="34" height="' + H + '" rx="17" fill="#4fae6a" stroke="#2c6b3d" stroke-width="3"/>' +
        '<path d="M-17 ' + (-H * 0.45) + ' h-12 q-8 0 -8 -10 v-' + Math.min(30, H * 0.2) + '" fill="none" stroke="#2c6b3d" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M-17 ' + (-H * 0.45) + ' h-12 q-8 0 -8 -10 v-' + Math.min(30, H * 0.2) + '" fill="none" stroke="#4fae6a" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M-5 ' + (-H + 16) + ' V-10 M7 ' + (-H + 22) + ' V-14" stroke="#2c6b3d" stroke-width="2" opacity=".6"/>' +
        '<circle cx="0" cy="' + (-H + 2) + '" r="7" fill="#f27aa8" stroke="#b33f6e" stroke-width="2"/>';
    } else if (kind === 'tower') {
      var n = Math.max(1, Math.round(H / 28)), bh = H / n;
      for (var i = 0; i < n; i++) s += '<rect x="-26" y="' + (-(i + 1) * bh) + '" width="52" height="' + bh + '" rx="5" fill="' + COLORS[(i + c.length) % 6] + '" stroke="#333" stroke-width="3"/>';
    } else { // tree
      var crown = Math.min(56, H * 0.42);
      s += '<rect x="-9" y="' + (-H + crown) + '" width="18" height="' + (H - crown) + '" fill="#9a6232" stroke="#5e3a18" stroke-width="3"/>' +
        '<ellipse cx="0" cy="' + (-H + crown * 0.62) + '" rx="40" ry="' + (crown * 0.62) + '" fill="#62b456" stroke="#2f6b2a" stroke-width="3"/>' +
        '<circle cx="-14" cy="' + (-H + crown * 0.6) + '" r="5" fill="#e2574c"/><circle cx="12" cy="' + (-H + crown * 0.42) + '" r="5" fill="#e2574c"/>';
    }
    return s;
  }

  /* ---------- The garden ---------- */
  function svgScene() {
    var berries = '';
    for (var i = 0; i < ROUNDS; i++) berries += '<g class="gk-ms-berry" data-i="' + i + '" transform="translate(' + (150 + i * 58) + ' 440)"><path d="M0 -14 l-6 -8 l6 3 l6 -3 z" fill="#3d8a35"/><path class="gk-ms-fruit" d="M0 -14 q16 0 14 12 q-4 14 -14 18 q-10 -4 -14 -18 q-2 -12 14 -12z" fill="#cfe8b0" stroke="#5a8a3a" stroke-width="2"/></g>';
    return '<svg class="gk-ms-svg" viewBox="0 0 800 470" role="img" aria-label="A garden with a measuring area and a green inchworm named Inchy">' +
      '<defs><linearGradient id="msSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdeafe"/><stop offset="1" stop-color="#f4fbf2"/></linearGradient></defs>' +
      '<rect width="800" height="470" fill="url(#msSky)"/>' +
      '<circle cx="740" cy="52" r="30" fill="#ffd95c"/><circle cx="740" cy="52" r="42" fill="#ffd95c" opacity=".25"/>' +
      '<g fill="#fff" opacity=".9"><ellipse cx="120" cy="44" rx="40" ry="14"/><ellipse cx="150" cy="36" rx="26" ry="14"/><ellipse cx="520" cy="30" rx="34" ry="12"/></g>' +
      '<path d="M0 120 Q120 92 260 112 T560 104 T800 110 V410 H0Z" fill="#e3f4d6"/>' +
      '<g stroke="#d7b98e" stroke-width="5">' + fence() + '</g>' +
      '<rect y="404" width="800" height="66" fill="#8fcf72"/><path d="M0 404 H800" stroke="#5f9f48" stroke-width="4"/>' +
      '<g class="gk-ms-sign" transform="translate(400 70)"><rect x="-190" y="-26" width="380" height="50" rx="14" fill="#fff8e8" stroke="#c98a3a" stroke-width="4"/>' +
      '<text class="gk-ms-signt" x="0" y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#7a4a20"></text></g>' +
      '<g class="gk-ms-startline"><path d="M' + START + ' 104 V398" stroke="#c2541b" stroke-width="4" stroke-dasharray="10 8"/>' +
      '<path d="M' + START + ' 104 l26 8 l-26 8z" fill="#c2541b"/><text x="' + (START - 8) + ' " y="396" text-anchor="end" font-size="15" font-weight="800" fill="#c2541b">start</text></g>' +
      '<g class="gk-ms-play"></g>' + berries +
      '<g transform="translate(700 440)"><g class="gk-ms-inchy">' +
        '<ellipse cx="0" cy="18" rx="70" ry="7" fill="#5f9f48" opacity=".5"/>' +
        '<path class="gk-ms-hump" d="M-58 12 Q-40 -34 -18 12" fill="none" stroke="#3f8f3a" stroke-width="22" stroke-linecap="round"/>' +
        '<path class="gk-ms-hump" d="M-58 12 Q-40 -34 -18 12" fill="none" stroke="#7cc66a" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M-18 12 H10" stroke="#3f8f3a" stroke-width="22" stroke-linecap="round"/><path d="M-18 12 H10" stroke="#7cc66a" stroke-width="14" stroke-linecap="round"/>' +
        '<g class="gk-ms-head"><circle cx="26" cy="0" r="22" fill="#8fd27c" stroke="#3f8f3a" stroke-width="4"/>' +
        '<path d="M18 -20 q-6 -14 -14 -16 M32 -20 q4 -14 12 -16" stroke="#3f8f3a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="4" cy="-36" r="4" fill="#f2a541"/><circle cx="44" cy="-36" r="4" fill="#f2a541"/>' +
        '<g class="gk-ms-eyes"><circle cx="20" cy="-4" r="4" fill="#233"/><circle cx="34" cy="-4" r="4" fill="#233"/><circle cx="21" cy="-6" r="1.4" fill="#fff"/><circle cx="35" cy="-6" r="1.4" fill="#fff"/></g>' +
        '<path class="gk-ms-shut" d="M15 -4 h10 M29 -4 h10" stroke="#233" stroke-width="3" stroke-linecap="round"/>' +
        '<path class="gk-ms-mouth" d="M20 7 q7 7 14 0" stroke="#233" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="14" cy="6" r="4" fill="#f59fae" opacity=".7"/><circle cx="40" cy="6" r="4" fill="#f59fae" opacity=".7"/></g>' +
        '<text class="gk-ms-zz" x="40" y="-34" font-size="20" font-weight="800" fill="#3f8f3a">z z</text>' +
      '</g></g></svg>';
  }
  function fence() { var s = '<path d="M0 150 H800 M0 178 H800"/>'; for (var x = 20; x < 800; x += 46) s += '<path d="M' + x + ' 132 V196"/>'; return s; }

  function inchy(cls, ms) {
    var c = q('.gk-ms-inchy'); if (!c) return;
    c.classList.remove('hop', 'wiggle', 'sleep'); void c.getBoundingClientRect(); c.classList.add(cls);
    if (ms) setTimeout(function () { c.classList.remove(cls); }, ms);
  }
  function poke() {
    clearTimeout(idle);
    var c = q('.gk-ms-inchy'); if (c) c.classList.remove('sleep');
    idle = setTimeout(function () { var c2 = scene && q('.gk-ms-inchy'); if (c2 && phase !== 'end') { c2.classList.add('sleep'); f.say('Inchy is having a nap. Tap something to wake Inchy up!'); } }, 20000);
  }

  /* ---------- Items ---------- */
  function addItem(o) {
    var g = svgEl('g', { class: 'gk-ms-item', tabindex: '0', role: 'button', 'aria-label': o.label });
    var inner = svgEl('g', { class: 'gk-ms-inner' });
    inner.innerHTML = o.vertical ? vDraw(o.kind, o.len, o.color) : hDraw(o.kind, o.len, o.color);
    // a wide invisible hit area makes thin things easy to tap
    var hit = o.vertical ? svgEl('rect', { x: -46, y: -o.len - 10, width: 92, height: o.len + 20, fill: 'transparent' }) : svgEl('rect', { x: -6, y: -32, width: o.len + 12, height: 64, fill: 'transparent' });
    g.appendChild(hit); g.appendChild(inner);
    play.appendChild(g);
    o.el = g; place(o);
    g.addEventListener('pointerdown', function (e) { down(e, o); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(o); } });
    items.push(o);
    return o;
  }
  function place(o) { o.el.style.transform = 'translate(' + o.x + 'px, ' + o.y + 'px)'; }
  function pt(e) { var p = scene.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(scene.getScreenCTM().inverse()); }

  function down(e, o) {
    if (busy) return;
    poke();
    var p = pt(e);
    drag = { o: o, sx: p.x, sy: p.y, ox: o.x, oy: o.y, moved: false };
    try { o.el.setPointerCapture(e.pointerId); } catch (er) {}
    o.el.classList.add('held'); o.el.classList.remove('slide');
    e.preventDefault();
  }
  function move(e) {
    if (!drag) return;
    var p = pt(e), dx = p.x - drag.sx, dy = p.y - drag.sy, o = drag.o;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 10) return;
    drag.moved = true;
    if (f.level === 'long') { o.x = Math.max(40, Math.min(760 - o.len, drag.ox + dx)); if (Math.abs(o.x - START) < 16) o.x = START; }
    else if (f.level === 'order') { o.y = Math.max(100, Math.min(400, drag.oy + dy)); }
    else return;
    place(o);
  }
  function up() {
    if (!drag) return;
    var d = drag, o = d.o; drag = null;
    o.el.classList.remove('held');
    if (!d.moved) { pick(o); return; }
    if (f.level === 'long') {
      if (o.x === START) { GK.sfx.tap(); f.say('Snap! The ' + NAMES[o.kind] + ' starts at the start line.'); }
    } else if (f.level === 'order') {
      var slotNow = Math.round((o.y - rowY(0)) / rowGap());
      slotNow = Math.max(0, Math.min(items.length - 1, slotNow));
      var other = items.filter(function (it) { return it.slot === slotNow && it !== o; })[0];
      if (other) { other.slot = o.slot; }
      o.slot = slotNow;
      settleRows(); GK.sfx.pop();
    }
  }

  function pick(o) {
    if (busy) return;
    poke();
    if (f.level === 'long' || f.level === 'tall') { answer(o); return; }
    if (f.level === 'order') {
      if (!sel) { sel = o; o.el.classList.add('sel'); GK.sfx.tap(); f.say('Now tap where the ' + NAMES[o.kind] + ' should go.'); return; }
      if (sel === o) { o.el.classList.remove('sel'); sel = null; return; }
      var s = sel.slot; sel.slot = o.slot; o.slot = s; sel.el.classList.remove('sel'); sel = null;
      settleRows(); GK.sfx.pop(); f.say('Swapped! Shortest at the top, longest at the bottom.');
    }
  }

  /* ---------- Levels ---------- */
  function rowY(i) { return items.length > 3 || (task && task.n > 3) ? 150 + i * 66 : 170 + i * 85; }
  function rowGap() { return items.length > 3 || (task && task.n > 3) ? 66 : 85; }
  function settleRows() { items.forEach(function (it) { it.y = rowY(it.slot); it.el.classList.add('slide'); place(it); }); }

  function newRound() {
    play.innerHTML = ''; items = []; sel = null; misses = 0; busy = false; cubes = 0;
    var L = f.level, ctrl = f.area.querySelector('.gk-ms-ctrl');
    ctrl.innerHTML = '';
    phase = 'play';
    q('.gk-ms-startline').style.display = L === 'tall' ? 'none' : '';
    poke();
    if (L === 'long') {
      var want = done % 2 ? 'shorter' : 'longer';
      var a = R(3, 9), b; do { b = R(3, 9); } while (Math.abs(a - b) < (done < 3 ? 2 : 1));
      if (done >= 5 && Math.random() < 0.6) b = a + (Math.random() < 0.5 ? 0.5 : -0.5);
      var kinds = GK.shuffle(HKINDS);
      var trap = done >= 2;
      var lens = [a * U, b * U], xs = [START, START];
      if (trap) { // the shorter one starts further right so its end sticks out: line up the ends to see the truth
        var sh = lens[0] < lens[1] ? 0 : 1, lo = 1 - sh;
        xs[sh] = START + Math.min(760 - lens[sh] - START, (lens[lo] - lens[sh]) + R(30, 70));
        xs[lo] = START + R(0, 30);
        if (xs[sh] + lens[sh] > 760) xs[sh] = 760 - lens[sh];
      }
      [0, 1].forEach(function (i) { addItem({ kind: kinds[i], len: lens[i], color: COLORS[(i * 3 + done) % 6], x: xs[i], y: i ? 300 : 190, label: NAMES[kinds[i]] }); });
      task = { want: want };
      sign('Which is ' + want.toUpperCase() + '?');
      choiceButtons();
      f.say(trap ? 'Careful! They start in different places. Drag them to the start line to check, then tap the ' + want + ' one.' : 'Tap the ' + want + ' one.');
    } else if (L === 'tall') {
      var n = done < 3 ? 2 : 3, wantT = ['taller', 'shorter', 'tallest', 'shortest'][done % 4];
      if (n === 2 && wantT.slice(-3) === 'est') wantT = wantT === 'tallest' ? 'taller' : 'shorter';
      if (n === 3 && wantT.slice(-3) !== 'est') wantT = wantT === 'taller' ? 'tallest' : 'shortest';
      var hs = GK.shuffle([2, 2.5, 3, 3.5, 4, 4.5, 5]).slice(0, n), vk = GK.shuffle(VKINDS);
      var xsT = n === 2 ? [260, 470] : [200, 380, 560];
      hs.forEach(function (h, i) { addItem({ vertical: true, kind: vk[i], len: h * U, color: COLORS[i], x: xsT[i], y: 400, label: NAMES[vk[i]] }); });
      task = { want: wantT };
      sign('Which is ' + wantT.toUpperCase() + '?');
      choiceButtons();
      f.say('Look at the tops. They all stand on the same ground. Tap the ' + wantT + ' one.');
    } else if (L === 'order') {
      var nO = done < 4 ? 3 : 4, pool = GK.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, nO), hk = GK.shuffle(HKINDS);
      task = { n: nO };
      var order = GK.shuffle(pool.map(function (v, i) { return i; }));
      if (order.every(function (v, i) { return pool[v] === pool.slice().sort(function (x, y) { return x - y; })[i]; })) order.reverse();
      pool.forEach(function (len, i) { var o = addItem({ kind: hk[i], len: len * U, color: COLORS[(i + done) % 6], x: START, y: 0, label: NAMES[hk[i]] }); o.slot = order.indexOf(i); });
      settleRows();
      sign('Shortest at the top');
      var chk = GK.el('button', { type: 'button', class: 'gk-big', text: 'Check my stairs' });
      chk.addEventListener('click', checkOrder);
      ctrl.appendChild(chk);
      f.say('Drag the things up and down, or tap two to swap them. Make stairs: shortest at the top, longest at the bottom.');
    } else { // cubes
      var len = R(done < 3 ? 2 : 4, done < 3 ? 5 : 9), kind = HKINDS[done % HKINDS.length];
      task = { len: len, kind: kind };
      addItem({ kind: kind, len: len * U, color: COLORS[done % 6], x: START, y: 170, label: NAMES[kind] });
      var cg = svgEl('g', { class: 'gk-ms-cubes' }); play.appendChild(cg);
      var pile = svgEl('g', { class: 'gk-ms-pile', tabindex: '0', role: 'button', 'aria-label': 'Cube basket: tap to add a cube', transform: 'translate(600 296)' });
      pile.innerHTML = '<path d="M0 20 H120 L108 92 H12 Z" fill="#d9a66b" stroke="#8a5a33" stroke-width="3"/><path d="M8 44 H112 M10 68 H110" stroke="#8a5a33" stroke-width="2" opacity=".5"/>' +
        '<rect x="14" y="-12" width="34" height="34" rx="5" fill="#4a9fd8" stroke="#333" stroke-width="3"/><rect x="44" y="-20" width="34" height="34" rx="5" fill="#f2a541" stroke="#333" stroke-width="3"/><rect x="74" y="-10" width="34" height="34" rx="5" fill="#4a9fd8" stroke="#333" stroke-width="3"/>' ;
      play.appendChild(pile);
      pile.addEventListener('click', function () { addCube(); });
      pile.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addCube(); } });
      sign('How many cubes long?');
      var add = GK.el('button', { type: 'button', class: 'gk-ms-btn', text: '➕ Add a cube' }), take = GK.el('button', { type: 'button', class: 'gk-ms-btn', text: '➖ Take one away' }), ok = GK.el('button', { type: 'button', class: 'gk-big', text: 'Done measuring' });
      add.addEventListener('click', function () { addCube(); });
      take.addEventListener('click', function () { takeCube(); });
      ok.addEventListener('click', checkCubes);
      ctrl.appendChild(add); ctrl.appendChild(take); ctrl.appendChild(ok);
      phase = 'cubes';
      f.say(done === 0 ? 'Lay cubes end to end under the ' + NAMES[kind] + ', starting at the start line. No gaps! Tap the basket or Add a cube.' : 'Measure the ' + NAMES[kind] + ' with cubes.');
    }
  }
  function sign(t) { q('.gk-ms-signt').textContent = t; }

  function choiceButtons() {
    var ctrl = f.area.querySelector('.gk-ms-ctrl');
    items.forEach(function (o) {
      var b = GK.el('button', { type: 'button', class: 'gk-ms-btn', text: 'The ' + NAMES[o.kind] });
      b.addEventListener('click', function () { answer(o, b); });
      o.btn = b; ctrl.appendChild(b);
    });
  }

  function best() {
    var w = task.want, short = w.indexOf('short') === 0;
    return items.reduce(function (b, o) { return (short ? o.len < b.len : o.len > b.len) ? o : b; });
  }

  function answer(o, btn) {
    if (busy) return;
    var right = best();
    if (o === right) {
      busy = true;
      o.el.classList.add('win'); if (o.btn) GK.flash(o.btn, true);
      if (f.level === 'long') items.forEach(function (it) { it.x = START; place(it); it.el.classList.add('slide'); });
      ruler();
      GK.good(o.btn || o.el);
      win('Yes! The ' + NAMES[o.kind] + ' is ' + task.want + '. ' + gapText());
    } else {
      misses++; GK.bad(); if (o.btn) GK.flash(o.btn, false);
      o.el.classList.remove('nope'); void o.el.getBoundingClientRect(); o.el.classList.add('nope');
      inchy('wiggle', 600);
      if (f.level === 'long' && items.some(function (it) { return it.x !== START; })) {
        items.forEach(function (it) { it.x = START; place(it); it.el.classList.add('slide'); });
        f.say('Inchy lined them up at the start line for you. Now which one is ' + task.want + '?', 'bad');
      } else if (f.level === 'tall') {
        f.say('Hmm. Look at the very tops. Which top is ' + (task.want.indexOf('tall') === 0 ? 'highest' : 'lowest') + '?', 'bad');
      } else f.say('Not quite. Look at the right ends. Which end is ' + (task.want === 'longer' ? 'further away' : 'closer') + ' from the start line?', 'bad');
    }
  }
  function gapText() {
    if (f.level !== 'long' || items.length !== 2) return '';
    var d = Math.abs(items[0].len - items[1].len) / U;
    return 'The difference is ' + (d === 0.5 ? 'half a cube' : d + ' cube' + (d === 1 ? '' : 's')) + '.';
  }
  function ruler() { // cube marks along the bottom of the play area
    var g = svgEl('g', { class: 'gk-ms-ruler' });
    for (var i = 0; i < 11; i++) g.appendChild(svgEl('rect', { x: START + i * U, y: 380, width: U, height: 14, fill: i % 2 ? '#fde3a7' : '#fff6dd', stroke: '#c98a3a', 'stroke-width': 1.5 }));
    if (f.level !== 'tall') play.insertBefore(g, play.firstChild);
  }

  function checkOrder() {
    if (busy) return;
    var sorted = items.slice().sort(function (a, b) { return a.slot - b.slot; });
    var bad = -1;
    for (var i = 1; i < sorted.length; i++) if (sorted[i].len < sorted[i - 1].len) { bad = i; break; }
    if (bad < 0) {
      busy = true;
      sorted.forEach(function (o, i) { setTimeout(function () { o.el.classList.add('win'); GK.sfx.count(i * 3); }, i * 160); });
      GK.good(f.area.querySelector('.gk-ms-ctrl .gk-big'));
      win('Perfect stairs! From the short ' + NAMES[sorted[0].kind] + ' to the long ' + NAMES[sorted[sorted.length - 1].kind] + '.');
    } else {
      misses++; GK.bad(); inchy('wiggle', 600);
      var a = sorted[bad - 1], b = sorted[bad];
      [a, b].forEach(function (o) { o.el.classList.remove('nope'); void o.el.getBoundingClientRect(); o.el.classList.add('nope'); });
      f.say('Almost! The ' + NAMES[a.kind] + ' is longer than the ' + NAMES[b.kind] + ' below it. Swap them.', 'bad');
    }
  }

  function addCube() {
    if (busy || phase !== 'cubes') return;
    poke();
    if (cubes >= 12) { f.say('That is a lot of cubes! Check the end of the ' + NAMES[task.kind] + '.'); return; }
    var cg = q('.gk-ms-cubes');
    var c = svgEl('g', { class: 'gk-ms-cube', transform: 'translate(' + (START + cubes * U) + ' 238)' });
    c.innerHTML = '<rect x="2" y="0" width="' + (U - 4) + '" height="' + (U - 8) + '" rx="7" fill="' + (cubes % 2 ? '#f2a541' : '#4a9fd8') + '" stroke="#333" stroke-width="3"/><rect x="10" y="6" width="14" height="8" rx="3" fill="#fff" opacity=".45"/>';
    c.addEventListener('click', function () { takeCube(); });
    cg.appendChild(c);
    cubes++;
    GK.sfx.count(cubes);
    f.say(cubes + (cubes === 1 ? ' cube' : ' cubes') + '. ' + (cubes * U > task.len * U ? 'Oops, past the end!' : 'Keep going until you reach the end.'));
  }
  function takeCube() {
    if (busy || phase !== 'cubes' || !cubes) return;
    var cg = q('.gk-ms-cubes'); cg.removeChild(cg.lastChild); cubes--; GK.sfx.pop();
    f.say(cubes + (cubes === 1 ? ' cube.' : ' cubes.'));
  }
  function checkCubes() {
    if (busy || phase !== 'cubes') return;
    if (cubes < task.len) { misses++; GK.bad(); inchy('wiggle', 600); f.say(cubes ? 'There is still some ' + NAMES[task.kind] + ' with no cube under it. Add more cubes.' : 'Add cubes under the ' + NAMES[task.kind] + ' first.', 'bad'); return; }
    if (cubes > task.len) { misses++; GK.bad(); inchy('wiggle', 600); f.say('Some cubes stick out past the end of the ' + NAMES[task.kind] + '. Take some away.', 'bad'); return; }
    // the cubes fit: now say how long it is
    phase = 'count';
    var ctrl = f.area.querySelector('.gk-ms-ctrl'); ctrl.innerHTML = '';
    var opts = GK.shuffle([task.len, task.len + 1, task.len - 1 > 0 ? task.len - 1 : task.len + 2]);
    opts.forEach(function (v) {
      var b = GK.el('button', { type: 'button', class: 'gk-ms-btn gk-ms-num', text: String(v) });
      b.addEventListener('click', function () { sayLength(v, b); });
      ctrl.appendChild(b);
    });
    GK.sfx.match();
    f.say('The cubes fit with no gaps! Count them: how many cubes long is the ' + NAMES[task.kind] + '?');
  }
  function sayLength(v, b) {
    if (busy) return;
    if (v === task.len) {
      busy = true; GK.flash(b, true); GK.good(b);
      var cs = scene.querySelectorAll('.gk-ms-cube');
      cs.forEach(function (c, i) { setTimeout(function () { c.classList.add('bob'); GK.sfx.count(i + 1); }, i * 110); });
      items[0].el.classList.add('win');
      win('Yes! The ' + NAMES[task.kind] + ' is ' + task.len + ' cubes long.');
    } else {
      misses++; GK.bad(); GK.flash(b, false); inchy('wiggle', 600);
      f.say('Count again, touching each cube: 1, 2, 3...', 'bad');
    }
  }

  function win(text) {
    done++;
    f.progress(done);
    var berry = q('.gk-ms-berry[data-i="' + (done - 1) + '"]'); if (berry) berry.classList.add('on');
    inchy('hop', 900);
    f.say(text, 'good');
    setTimeout(function () { if (done >= ROUNDS) end(); else newRound(); }, 1800);
  }

  function end() {
    phase = 'end'; clearTimeout(idle);
    var next = { long: 'Try Taller or shorter next.', tall: 'Ready to Line them up?', order: 'Now Measure with cubes!', cubes: 'You are a real measuring helper!' }[f.level];
    GK.finish(f, { title: 'Inchy picked 8 strawberries!', text: 'Every right answer made a strawberry ripe in Inchy\'s garden. ' + next, sheet: root.dataset.sheet, onReplay: start });
  }

  function start() {
    done = 0; f.progress(0, ROUNDS);
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-ms-world' });
    wrap.innerHTML = svgScene();
    scene = wrap.querySelector('svg'); play = q('.gk-ms-play');
    f.area.appendChild(wrap);
    f.area.appendChild(GK.el('div', { class: 'gk-ms-ctrl' }));
    scene.addEventListener('pointermove', move);
    scene.addEventListener('pointerup', up);
    scene.addEventListener('pointercancel', function () { if (drag) { drag.o.el.classList.remove('held'); drag = null; } });
    q('.gk-ms-inchy').addEventListener('click', function () { poke(); inchy('hop', 900); GK.sfx.pop(); f.say('Inchy says: line up the start, then look at the ends!'); });
    newRound();
  }

  GK.solve = function () {
    if (busy || !scene || !items.length) return;
    var L = f.level;
    if (L === 'long' || L === 'tall') answer(best());
    else if (L === 'order') { items.slice().sort(function (a, b) { return a.len - b.len; }).forEach(function (o, i) { o.slot = i; }); settleRows(); checkOrder(); }
    else if (phase === 'cubes') { while (cubes < task.len) addCube(); while (cubes > task.len) takeCube(); checkCubes(); }
    else if (phase === 'count') sayLength(task.len, f.area.querySelector('.gk-ms-num'));
  };

  f = GK.frame({ root: root, rounds: ROUNDS, levels: LEVELS, onLevel: start });
  start();
})();
