/* Mo's Garden Grid (area model multiplication game, ages 9 to 10).
   Mo the mole plants garden beds that are rows x columns big. Drag a fence to
   split each bed into tens and ones, plant every part by finding its product,
   then harvest the total. Level 3 uses two fences for 2 digit x 2 digit beds.
   Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'teen', label: '1 Teen beds' },
    { key: 'big', label: '2 Long beds' },
    { key: 'giant', label: '3 Giant beds' },
  ];
  var ROUNDS = { teen: 6, big: 6, giant: 5 };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var PLANTS = [
    { k: 'sun', name: 'sunflowers', col: '#ffd23f', soil: '#fff2b8', icon: '<path d="M5 10 V5.5" stroke="#3f9b3a" stroke-width="1"/><circle cx="5" cy="4.2" r="2.9" fill="#ffd23f"/><circle cx="5" cy="4.2" r="1.3" fill="#8a5a3b"/>' },
    { k: 'car', name: 'carrots', col: '#ff8a3d', soil: '#ffe0c8', icon: '<path d="M3.4 4 L5 9.4 L6.6 4Z" fill="#ff8a3d"/><path d="M5 4 l-1.6 -2.6 M5 4 v-3 M5 4 l1.6 -2.6" stroke="#3fb36a" stroke-width="1" stroke-linecap="round"/>' },
    { k: 'let', name: 'lettuces', col: '#5cc45a', soil: '#dff5d8', icon: '<circle cx="5" cy="6" r="3.3" fill="#7fd36a"/><circle cx="5" cy="6" r="1.6" fill="#3f9b3a"/>' },
    { k: 'ber', name: 'strawberries', col: '#ef4b4b', soil: '#ffd8d8', icon: '<path d="M2.6 4.4 q2.4 -1 4.8 0 q0 3.6 -2.4 5 q-2.4 -1.4 -2.4 -5Z" fill="#ef4b4b"/><path d="M3.4 4 l1.6 -1.6 l1.6 1.6" stroke="#3f9b3a" stroke-width="1" fill="none"/>' },
  ];
  var VB = 640, f, rd, ri, busy, tok = 0, idleT, mo, scene, svg, ox, oy, cs, BW, BH, step, steps, parts, vs, hs, active, tray, sums, tools, wrong, harvest, live;
  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 300) : ms); }
  function mk(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function tens(n) { return Math.floor(n / 10) * 10; }
  function mood(c) {
    if (!mo) return; mo.classList.remove('yay', 'hmm', 'nap'); void mo.offsetWidth; if (c) mo.classList.add(c);
    clearTimeout(idleT); idleT = setTimeout(function () { if (mo) { mo.classList.remove('yay', 'hmm'); mo.classList.add('nap'); } }, 15000);
  }

  function moSvg() {
    return '<svg viewBox="0 0 130 130" class="gk-mg-mo" aria-hidden="true">' +
      '<ellipse cx="65" cy="118" rx="58" ry="14" fill="#8a5a3b"/><g class="gk-mg-mbody">' +
      '<path d="M28 120 V72 q0 -40 37 -40 q37 0 37 40 V120Z" fill="#6b5b8a" stroke="#3d3352" stroke-width="3"/>' +
      '<ellipse cx="65" cy="96" rx="22" ry="20" fill="#a99bc4"/>' +
      '<g class="gk-mg-eyes"><circle cx="52" cy="60" r="5" fill="#2b2f3a"/><circle cx="78" cy="60" r="5" fill="#2b2f3a"/><circle cx="53.5" cy="58.5" r="1.6" fill="#fff"/><circle cx="79.5" cy="58.5" r="1.6" fill="#fff"/></g>' +
      '<ellipse cx="65" cy="74" rx="11" ry="8" fill="#ff8fc0" stroke="#3d3352" stroke-width="2.5"/>' +
      '<path class="gk-mg-mouth" d="M57 86 q8 6 16 0" fill="none" stroke="#3d3352" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M30 40 q8 -22 35 -22 q27 0 35 22 q-35 -12 -70 0Z" fill="#f2c14e" stroke="#b88a1a" stroke-width="2.5"/><path d="M20 42 h90" stroke="#b88a1a" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="gk-mg-paw"><path d="M100 96 q16 -6 18 -26" fill="none" stroke="#6b5b8a" stroke-width="10" stroke-linecap="round"/><path d="M118 70 v-24 m-6 0 h12" stroke="#8a5a3b" stroke-width="4" stroke-linecap="round"/></g>' +
      '<path d="M30 104 q-12 0 -14 12 M38 110 q-6 4 -6 10" stroke="#3d3352" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<text class="gk-mg-zz" x="92" y="22" font-size="18" font-weight="800" fill="#6a7aa8">z z</text></g></svg>';
  }

  function drawScene() {
    var n = ROUNDS[f.level], o = '<svg viewBox="0 0 520 110" aria-hidden="true"><rect width="520" height="110" fill="#bfe6ff"/><circle cx="40" cy="30" r="18" fill="#ffd23f"/>' +
      '<path d="M0 70 Q130 40 260 66 T520 58 V110 H0Z" fill="#9edc7a"/><path d="M0 90 Q200 74 520 88 V110 H0Z" fill="#7cc95a"/>';
    var w = 64, gap = 12, x0 = (520 - (n * w + (n - 1) * gap)) / 2;
    for (var i = 0; i < n; i++) {
      var x = x0 + i * (w + gap), full = i < ri, fresh = i === ri - 1 && harvest;
      o += '<g class="' + (fresh ? 'gk-mg-crate fresh' : 'gk-mg-crate') + '">';
      if (full) o += '<circle cx="' + (x + 16) + '" cy="62" r="11" fill="#ff8a3d"/><circle cx="' + (x + 32) + '" cy="58" r="12" fill="#ffd23f"/><circle cx="' + (x + 48) + '" cy="62" r="11" fill="#ef4b4b"/><circle cx="' + (x + 26) + '" cy="66" r="9" fill="#5cc45a"/>';
      o += '<rect x="' + x + '" y="64" width="' + w + '" height="30" rx="4" fill="' + (full ? '#c48a4a' : '#e8d6b8') + '" stroke="#8a5a3b" stroke-width="3"' + (full ? '' : ' stroke-dasharray="6 5"') + '/>';
      o += '<path d="M' + (x + 4) + ' 79 H' + (x + w - 4) + '" stroke="#8a5a3b" stroke-width="2" opacity=".5"/></g>';
    }
    scene.innerHTML = o + '</svg>';
  }

  function makeRound(level) {
    var r, c;
    function notTen(a, b) { var v; do { v = GK.rand(a, b); } while (v % 10 === 0); return v; }
    if (level === 'teen') { r = GK.rand(3, 9); c = GK.rand(11, 19); }
    else if (level === 'big') { r = GK.rand(3, 9); c = notTen(21, 69); }
    else { r = notTen(12, 27); c = notTen(Math.max(r + 2, 21), 39); }
    return { r: r, c: c };
  }

  function start(level) {
    tok++; ri = 0; harvest = false; busy = false;
    var used = {};
    rd = [];
    while (rd.length < ROUNDS[level]) { var x = makeRound(level), k = x.r + 'x' + x.c; if (!used[k]) { used[k] = 1; rd.push(x); } }
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-mg-wrap' });
    var top = GK.el('div', { class: 'gk-mg-top' });
    scene = GK.el('div', { class: 'gk-mg-scene' });
    var mb = GK.el('div', { class: 'gk-mg-mobox', html: moSvg() });
    top.appendChild(scene); top.appendChild(mb); wrap.appendChild(top); mo = mb.firstChild;
    live = GK.el('p', { class: 'gk-mg-task' });
    wrap.appendChild(live);
    var bedbox = GK.el('div', { class: 'gk-mg-bedbox' });
    svg = mk('svg', { class: 'gk-mg-bed', role: 'img', 'aria-label': 'Garden bed grid' });
    bedbox.appendChild(svg); wrap.appendChild(bedbox);
    tools = GK.el('div', { class: 'gk-mg-tools' }); wrap.appendChild(tools);
    sums = GK.el('div', { class: 'gk-mg-sums', 'aria-live': 'polite' }); wrap.appendChild(sums);
    tray = GK.el('div', { class: 'gk-mg-tray' }); wrap.appendChild(tray);
    f.area.appendChild(wrap);
    drawScene(); mood('');
    loadRound();
  }

  function loadRound() {
    var q = rd[ri], two = f.level === 'giant';
    wrong = 0; harvest = false; vs = Math.round(q.c / 2); hs = two ? Math.round(q.r / 2) : q.r;
    steps = two ? ['v', 'h', 'plant', 'sum'] : ['v', 'plant', 'sum']; step = 0; parts = []; active = -1;
    VB = (root.clientWidth || 800) < 600 ? 420 : 640;
    cs = Math.min((VB - 80) / q.c, (VB < 600 ? 260 : 300) / q.r, 30);
    BW = q.c * cs; BH = q.r * cs; ox = (VB - BW) / 2 + 12; oy = 46;
    svg.setAttribute('viewBox', '0 0 ' + VB + ' ' + Math.round(oy + BH + 34));
    f.progress(ri, ROUNDS[f.level]);
    drawScene(); drawBed(); setStep();
  }

  function drawBed() {
    var q = rd[ri], o = '<defs>';
    PLANTS.forEach(function (p) { o += '<pattern id="gkmg-' + p.k + '" patternUnits="userSpaceOnUse" x="' + ox + '" y="' + oy + '" width="' + cs + '" height="' + cs + '"><rect width="' + cs + '" height="' + cs + '" fill="' + p.soil + '"/><g transform="scale(' + (cs / 10).toFixed(3) + ')">' + p.icon + '</g></pattern>'; });
    o += '</defs><rect x="' + (ox - 10) + '" y="' + (oy - 10) + '" width="' + (BW + 20) + '" height="' + (BH + 20) + '" rx="10" fill="#a8714a"/><rect x="' + ox + '" y="' + oy + '" width="' + BW + '" height="' + BH + '" fill="#7a4f32"/>';
    var g = '';
    for (var c = 1; c < q.c; c++) g += '<path d="M' + (ox + c * cs).toFixed(1) + ' ' + oy + ' v' + BH + '"' + (c % 10 === 0 ? ' class="ten"' : '') + '/>';
    for (var r = 1; r < q.r; r++) g += '<path d="M' + ox + ' ' + (oy + r * cs).toFixed(1) + ' h' + BW + '"' + (r % 10 === 0 ? ' class="ten"' : '') + '/>';
    o += '<g class="gk-mg-lines">' + g + '</g><g class="gk-mg-parts"></g><g class="gk-mg-labels"></g><g class="gk-mg-fences"></g>';
    svg.innerHTML = o;
    drawLabels(); drawFences();
  }

  function T(x, y, s, size, cls) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + size + '" text-anchor="middle"' + (cls ? ' class="' + cls + '"' : '') + '>' + s + '</text>'; }
  function drawLabels() {
    var q = rd[ri], o = '', vDone = step > 0 || steps[step] !== 'v', hDone = f.level !== 'giant' || steps.indexOf('h') < step;
    var split = steps[step] === 'v' ? vs : tens(q.c);
    if (steps[step] === 'v' || vDone) {
      o += T(ox + split * cs / 2, oy - 14, split, 22, 'gk-mg-lt') + T(ox + split * cs + (q.c - split) * cs / 2, oy - 14, q.c - split, 22, 'gk-mg-lo');
    }
    var hsplit = f.level !== 'giant' ? q.r : (steps[step] === 'h' ? hs : (hDone ? tens(q.r) : q.r));
    var lx = ox - 26;
    if (hsplit < q.r) o += T(lx, oy + hsplit * cs / 2 + 7, hsplit, 22, 'gk-mg-lt') + T(lx, oy + hsplit * cs + (q.r - hsplit) * cs / 2 + 7, q.r - hsplit, 22, 'gk-mg-lo');
    else o += T(lx, oy + BH / 2 + 7, q.r, 22, 'gk-mg-lt');
    o += T(ox + BW / 2, oy + BH + 30, q.r + ' rows \u00d7 ' + q.c + ' columns', 18, 'gk-mg-lb');
    svg.querySelector('.gk-mg-labels').innerHTML = o;
  }

  function drawFences() {
    var q = rd[ri], g = svg.querySelector('.gk-mg-fences'), o = '';
    var s = steps[step], vx = ox + (s === 'v' ? vs : tens(q.c)) * cs;
    o += '<g class="gk-mg-fence v' + (s === 'v' ? ' live' : '') + '"><rect class="hit" x="' + (vx - 22) + '" y="' + (oy - 12) + '" width="44" height="' + (BH + 24) + '"/><path d="M' + vx + ' ' + (oy - 6) + ' v' + (BH + 12) + '"/><circle cx="' + vx + '" cy="' + (oy - 2) + '" r="' + (s === 'v' ? 13 : 7) + '"/></g>';
    if (f.level === 'giant' && step >= 1) {
      var hy = oy + (s === 'h' ? hs : tens(q.r)) * cs;
      o += '<g class="gk-mg-fence h' + (s === 'h' ? ' live' : '') + '"><rect class="hit" x="' + (ox - 12) + '" y="' + (hy - 22) + '" width="' + (BW + 24) + '" height="44"/><path d="M' + (ox - 6) + ' ' + hy + ' h' + (BW + 12) + '"/><circle cx="' + (ox + BW + 2) + '" cy="' + hy + '" r="' + (s === 'h' ? 13 : 7) + '"/></g>';
    }
    g.innerHTML = o;
    var lv = g.querySelector('.live');
    if (lv) bindFence(lv, s);
  }

  function bindFence(el, kind) {
    var on = false, q = rd[ri];
    function pos(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var m = svg.getScreenCTM(); if (!m) return;
      var p = pt.matrixTransform(m.inverse());
      if (kind === 'v') vs = Math.max(1, Math.min(q.c - 1, Math.round((p.x - ox) / cs)));
      else hs = Math.max(1, Math.min(q.r - 1, Math.round((p.y - oy) / cs)));
      refreshFence();
    }
    el.addEventListener('pointerdown', function (e) { if (busy) return; e.preventDefault(); on = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} GK.sfx.tap(); mood(''); });
    el.addEventListener('pointermove', function (e) { if (on) pos(e); });
    function up() { if (!on) return; on = false; checkFence(); }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  var lastTick = -1;
  function refreshFence() {
    var v = steps[step] === 'v' ? vs : hs;
    if (v !== lastTick) { lastTick = v; GK.sfx.scratch(); }
    var g = svg.querySelector('.gk-mg-fence.live'); if (!g) return;
    var r = g.querySelector('.hit'), pth = g.querySelector('path'), c = g.querySelector('circle');
    if (steps[step] === 'v') { var x = ox + vs * cs; r.setAttribute('x', x - 22); pth.setAttribute('d', 'M' + x + ' ' + (oy - 6) + ' v' + (BH + 12)); c.setAttribute('cx', x); }
    else { var y = oy + hs * cs; r.setAttribute('y', y - 22); pth.setAttribute('d', 'M' + (ox - 6) + ' ' + y + ' h' + (BW + 12)); c.setAttribute('cy', y); }
    drawLabels();
  }

  function checkFence() {
    var q = rd[ri], s = steps[step], n = s === 'v' ? q.c : q.r, at = s === 'v' ? vs : hs, want = tens(n), side = s === 'v' ? 'columns' : 'rows';
    if (at === want) {
      GK.sfx.good(); mood('yay'); wrong = 0;
      f.say(n + ' = ' + want + ' + ' + (n - want) + '. The fence splits the ' + side + ' into tens and ones!', 'good');
      step++; busy = true; later(function () { busy = false; setStep(); }, 700);
      return;
    }
    wrong++; GK.bad(); mood('hmm');
    var g = svg.querySelector('.gk-mg-fence.live'); if (g) { g.classList.remove('nope'); void g.getBBox(); g.classList.add('nope'); }
    if (wrong === 1) f.say(n + ' is ' + (want / 10) + ' tens and ' + (n - want) + ' ones. Put the fence where the tens end.', 'bad');
    else f.say('Put the fence after ' + want + ' ' + side + '. The darker lines mark every 10.', 'bad');
  }

  function buildParts() {
    var q = rd[ri], ct = tens(q.c), rt = f.level === 'giant' ? tens(q.r) : q.r;
    var cols = [[0, ct], [ct, q.c]], rows = f.level === 'giant' ? [[0, rt], [rt, q.r]] : [[0, q.r]];
    parts = [];
    rows.forEach(function (rr, a) {
      cols.forEach(function (cc, b) {
        var kind = f.level === 'giant' ? [[0, 1], [2, 3]][a][b] : b;
        parts.push({ r0: rr[0], r1: rr[1], c0: cc[0], c1: cc[1], rv: rr[1] - rr[0], cv: cc[1] - cc[0], p: PLANTS[kind], done: false });
      });
    });
    var g = svg.querySelector('.gk-mg-parts'), o = '';
    parts.forEach(function (p, i) {
      p.val = p.rv * p.cv;
      o += '<g class="gk-mg-part" data-part="' + i + '"><rect class="zone" data-part="' + i + '" x="' + (ox + p.c0 * cs) + '" y="' + (oy + p.r0 * cs) + '" width="' + (p.cv * cs) + '" height="' + (p.rv * cs) + '"/></g>';
    });
    g.innerHTML = o;
  }

  function setStep() {
    var s = steps[step], q = rd[ri];
    tools.innerHTML = ''; tray.innerHTML = '';
    drawFences(); drawLabels();
    if (s === 'v' || s === 'h') {
      var v = s === 'v';
      live.innerHTML = v ? 'Split the <b>' + q.c + '</b> columns into tens and ones. Drag the fence.' : 'Now split the <b>' + q.r + '</b> rows into tens and ones. Drag the second fence.';
      var minus = GK.el('button', { type: 'button', class: 'gk-mg-tool', 'aria-label': v ? 'Move fence left' : 'Move fence up', text: v ? '◀' : '▲' });
      var plus = GK.el('button', { type: 'button', class: 'gk-mg-tool', 'aria-label': v ? 'Move fence right' : 'Move fence down', text: v ? '▶' : '▼' });
      var ok = GK.el('button', { type: 'button', class: 'gk-mg-tool go', text: '🪵 Set the fence here' });
      minus.addEventListener('click', function () { if (busy) return; if (v) vs = Math.max(1, vs - 1); else hs = Math.max(1, hs - 1); refreshFence(); });
      plus.addEventListener('click', function () { if (busy) return; if (v) vs = Math.min(q.c - 1, vs + 1); else hs = Math.min(q.r - 1, hs + 1); refreshFence(); });
      ok.addEventListener('click', function () { if (!busy) checkFence(); });
      tools.appendChild(minus); tools.appendChild(plus); tools.appendChild(ok);
      if (step === 0) { sums.innerHTML = ''; f.say('Mo needs ' + q.r + ' \u00d7 ' + q.c + ' plants. Big beds are easier in parts!'); }
      return;
    }
    if (s === 'plant') {
      if (!parts.length) buildParts();
      nextPart(); return;
    }
    if (s === 'sum') {
      var total = q.r * q.c;
      live.innerHTML = 'Add the parts to fill Mo\'s harvest basket: <b>' + parts.map(function (p) { return p.val; }).join(' + ') + '</b>';
      var basket = GK.el('div', { class: 'gk-mg-basket', 'data-basket': '1', html: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M16 30 q44 -40 88 0" fill="none" stroke="#8a5a3b" stroke-width="6"/><path d="M8 30 h104 l-12 44 h-80Z" fill="#c48a4a" stroke="#8a5a3b" stroke-width="4"/><path d="M20 44 h80 M24 58 h72" stroke="#8a5a3b" stroke-width="3"/></svg><span>?</span>' });
      basket.firstChild.setAttribute('data-basket', '1');
      tools.appendChild(basket);
      packets(sumChoices(total), function (v, el) { tryTotal(v, el); });
      f.say('Every part is planted! Drag the total into the basket.');
    }
  }

  function nextPart() {
    active = -1;
    for (var i = 0; i < parts.length; i++) if (!parts[i].done) { active = i; break; }
    if (active < 0) { step++; setStep(); return; }
    var p = parts[active];
    svg.querySelectorAll('.gk-mg-part').forEach(function (g, i) { g.classList.toggle('on', i === active); });
    live.innerHTML = 'Plant the glowing part: <b>' + p.rv + ' rows \u00d7 ' + p.cv + ' columns</b> of ' + p.p.name + '. Drag the right seed packet onto it.';
    packets(partChoices(p), function (v, el, target) { tryPart(target == null ? active : target, v, el); });
  }

  function partChoices(p) {
    var a = p.rv, b = p.cv, v = p.val, c = [];
    if (a % 10 === 0 || b % 10 === 0) { c.push(v / 10); c.push(v * 10); }
    c.push(v + a, v - b, v + 10, v - 10, a + b, v + 2 * a);
    return GK.shuffle([v].concat(pick3(c, v)));
  }
  function sumChoices(t) {
    var a = parts.map(function (p) { return p.val; }), noCarry = 0, place = 1, x = a.slice();
    while (x.some(function (n) { return n > 0; })) { var d = 0; x = x.map(function (n) { d += n % 10; return Math.floor(n / 10); }); noCarry += (d % 10) * place; place *= 10; }
    return GK.shuffle([t].concat(pick3([noCarry, t + 10, t - 10, t + 100, t - 100, t + 1], t)));
  }
  function pick3(list, v) { var out = []; list.forEach(function (n) { if (n > 0 && n !== v && out.indexOf(n) < 0 && out.length < 3) out.push(n); }); while (out.length < 3) { var r = v + GK.rand(1, 9) * (GK.rand(0, 1) ? 1 : -1); if (r > 0 && r !== v && out.indexOf(r) < 0) out.push(r); } return out; }

  function packets(vals, onPick) {
    tray.innerHTML = '';
    var cols = ['#ff8fc0', '#5fc0f0', '#ffd23f', '#9edc7a'];
    vals.forEach(function (v, i) {
      var b = GK.el('button', { type: 'button', class: 'gk-mg-pk', style: '--pk:' + cols[i % 4], 'aria-label': 'Seed packet ' + v, html: '<span class="seed" aria-hidden="true"></span><b>' + v + '</b>' });
      var drag = null, ghost = null, moved = false;
      b.addEventListener('pointerdown', function (e) { if (busy) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = false; });
      b.addEventListener('pointermove', function (e) {
        if (!drag) return;
        if (!moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 10) {
          moved = true; try { b.setPointerCapture(drag.id); } catch (x) {}
          ghost = b.cloneNode(true); ghost.className = 'gk-mg-pk ghost'; ghost.removeAttribute('aria-label'); document.body.appendChild(ghost); b.classList.add('away'); GK.sfx.tap();
        }
        if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
      });
      function end(e) {
        if (!drag) return; drag = null;
        if (!moved) return;
        if (ghost) { ghost.remove(); ghost = null; } b.classList.remove('away');
        var t = document.elementFromPoint(e.clientX, e.clientY), part = null, ok = false;
        if (t && t.getAttribute) {
          if (t.closest && t.closest('[data-basket]')) ok = true;
          var pe = t.closest ? t.closest('[data-part]') : null; if (pe) { part = +pe.getAttribute('data-part'); ok = true; }
        }
        if (ok) onPick(v, b, part); else f.say('Drop the packet on the garden, or just tap it.');
        setTimeout(function () { moved = false; }, 0);
      }
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      b.addEventListener('click', function () { if (moved || busy) return; onPick(v, b, null); });
      tray.appendChild(b);
    });
  }

  function tryPart(i, v, btn) {
    var p = parts[i];
    if (!p || p.done || busy) return;
    if (v === p.val) {
      p.done = true; GK.good(btn); mood('yay');
      var g = svg.querySelector('.gk-mg-part[data-part="' + i + '"]');
      g.classList.remove('on');
      var x = ox + p.c0 * cs, y = oy + p.r0 * cs, w = p.cv * cs, h = p.rv * cs;
      var txt = String(p.val), fs = Math.min(h * 0.62, w / (txt.length * 0.62), 34);
      g.insertAdjacentHTML('beforeend', '<rect class="grow" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#gkmg-' + p.p.k + ')"/>' +
        (fs >= 11 ? '<text class="gk-mg-pv" x="' + (x + w / 2) + '" y="' + (y + h / 2 + fs * 0.36) + '" font-size="' + fs.toFixed(1) + '" text-anchor="middle">' + txt + '</text>' : ''));
      sums.insertAdjacentHTML('beforeend', '<span class="gk-mg-eq" style="--pk:' + p.p.col + '">' + p.rv + ' \u00d7 ' + p.cv + ' = <b>' + p.val + '</b></span>');
      f.say(p.rv + ' \u00d7 ' + p.cv + ' = ' + p.val + '. The ' + p.p.name + ' are sprouting!', 'good');
      busy = true; later(function () { busy = false; nextPart(); }, 750);
      return;
    }
    GK.bad(); mood('hmm'); if (btn) GK.flash(btn, false);
    var a = p.rv, b = p.cv;
    if (i !== active && parts[active] && v === parts[active].val) { f.say('That packet fits the glowing part, not this one. Drop it on the glow!', 'bad'); return; }
    if ((a % 10 === 0 || b % 10 === 0) && v * 10 === p.val) {
      var t = b % 10 === 0 ? b : a, o = b % 10 === 0 ? a : b;
      f.say('Almost! ' + o + ' \u00d7 ' + (t / 10) + ' = ' + (o * t / 10) + ', but this side is ' + (t / 10) + ' tens, so the answer is ' + (o * t / 10) + ' tens.', 'bad');
    } else if (a % 10 === 0 && b % 10 === 0) f.say('Tens times tens makes hundreds: ' + (a / 10) + ' \u00d7 ' + (b / 10) + ' = ' + (a * b / 100) + ', so think ' + (a * b / 100) + ' hundreds.', 'bad');
    else if (a % 10 === 0 || b % 10 === 0) f.say('Think of the tens: ' + a + ' \u00d7 ' + b + ' is ' + (a % 10 === 0 ? b + ' \u00d7 ' + (a / 10) : a + ' \u00d7 ' + (b / 10)) + ' tens.', 'bad');
    else f.say('Count it as ' + a + ' rows of ' + b + '. What is ' + a + ' \u00d7 ' + b + '?', 'bad');
  }

  function tryTotal(v, btn) {
    if (busy) return;
    var q = rd[ri], t = q.r * q.c;
    if (v !== t) {
      GK.bad(); mood('hmm'); if (btn) GK.flash(btn, false);
      f.say('Add the parts carefully: ' + parts.map(function (p) { return p.val; }).join(' + ') + '. Add the ones, then the tens, then the hundreds.', 'bad');
      return;
    }
    busy = true; GK.good(btn); GK.sfx.coin(); mood('yay');
    var bk = tools.querySelector('.gk-mg-basket'); if (bk) { bk.classList.add('full'); bk.querySelector('span').textContent = t; }
    sums.insertAdjacentHTML('beforeend', '<span class="gk-mg-eq all">' + q.r + ' \u00d7 ' + q.c + ' = <b>' + t + '</b></span>');
    tray.innerHTML = '';
    live.innerHTML = 'Harvest time! <b>' + q.r + ' \u00d7 ' + q.c + ' = ' + t + '</b>';
    svg.classList.remove('ripe'); void svg.getBBox(); svg.classList.add('ripe');
    ri++; harvest = true; drawScene(); f.progress(ri, ROUNDS[f.level]);
    f.say(GK.pick(['What a harvest!', 'Mo is doing a happy dance!', 'Crate filled!', 'Super gardening!']) + ' ' + q.r + ' \u00d7 ' + q.c + ' = ' + t + '.', 'good');
    later(function () {
      svg.classList.remove('ripe');
      if (ri >= ROUNDS[f.level]) {
        GK.finish(f, { title: 'Master gardener!', text: 'You filled ' + ri + ' harvest crates by splitting beds into tens and ones. That is the area model!', sheet: root.dataset.sheet, onReplay: function () { start(f.level); } });
        var h = root.querySelector('.gk-end h2');
        if (h) { var s = GK.el('div', { class: 'gk-mg-endscene' }); h.parentNode.insertBefore(s, h.nextSibling); var keep = scene; scene = s; harvest = false; drawScene(); scene = keep; }
        return;
      }
      busy = false; loadRound();
    }, 1500);
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 6, onLevel: start });
  GK.solve = function () {
    if (busy || !rd) return;
    var s = steps[step], q = rd[ri];
    if (s === 'v') { vs = tens(q.c); checkFence(); }
    else if (s === 'h') { hs = tens(q.r); checkFence(); }
    else if (s === 'plant' && active >= 0) tryPart(active, parts[active].val, null);
    else if (s === 'sum') tryTotal(q.r * q.c, null);
  };
  start(f.level);
})();
