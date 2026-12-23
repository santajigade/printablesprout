/* Rumi's Brushing Time: a toothbrushing game for ages 3 to 5.
   Scrub sugar bugs off Rumi the lion cub's teeth, squeeze a pea-sized dab of toothpaste,
   brush the outside, inside and chewing tops, spit (no rinse), then brush along for two
   whole minutes. Facts checked against AAP, NHS and CDC pages.
   Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var LEVELS = [
    { key: 'bugs', label: '1 Sugar bugs' },
    { key: 'steps', label: '2 Brush like a pro' },
    { key: 'timer', label: '3 Two minute brush' },
  ];
  var L1_BUGS = [3, 3, 4, 4, 4, 5];
  var ZONE_SECS = 30;
  var ZONES = [
    { name: 'top left', x: 262, y: 246, w: 140, h: 82, c: '#ff8a5c' },
    { name: 'top right', x: 398, y: 246, w: 140, h: 82, c: '#ffc93c' },
    { name: 'bottom left', x: 262, y: 362, w: 140, h: 82, c: '#6cc5f0' },
    { name: 'bottom right', x: 398, y: 362, w: 140, h: 82, c: '#8ed36b' },
  ];

  var f, lv, round, step, bugs, busy, svg, layer, brush, rumi, chart, foam, panel, tok = 0;
  var down = false, last = null, scrubT = 0, lastMove = 0, raf = 0, zone = 0, zt = 0, paste = 0, squeezing = 0, tick = 0;

  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 700) : ms); }
  function S(tag, a, parent) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; }
  function night() { return lv === 'timer' || (lv === 'steps' && round % 2 === 1); }

  /* ---------- Rumi the lion cub ---------- */
  function rumiSVG(open) {
    var mane = '';
    for (var i = 0; i < 16; i++) { var a = i / 16 * Math.PI * 2; mane += '<circle cx="' + (Math.cos(a) * 168).toFixed(1) + '" cy="' + (Math.sin(a) * 168).toFixed(1) + '" r="44"/>'; }
    var mouth = open
      ? '<ellipse cx="0" cy="58" rx="132" ry="96" fill="#8a2f3e" stroke="#5a2a1a" stroke-width="5"/><ellipse cx="0" cy="122" rx="74" ry="30" fill="#ff7f93"/><path d="M0 104 v26" stroke="#e5627a" stroke-width="4" stroke-linecap="round"/>'
      : '<path d="M-26 52 q26 26 52 0" fill="#8a2f3e" stroke="#5a2a1a" stroke-width="5" stroke-linejoin="round"/>';
    return '<g fill="#d9822b" stroke="#a85a14" stroke-width="4">' + mane + '<circle r="170" stroke="none"/></g>' +
      '<circle cx="-112" cy="-118" r="36" fill="#f2b54f" stroke="#5a2a1a" stroke-width="5"/><circle cx="112" cy="-118" r="36" fill="#f2b54f" stroke="#5a2a1a" stroke-width="5"/><circle cx="-112" cy="-118" r="18" fill="#f79aa6"/><circle cx="112" cy="-118" r="18" fill="#f79aa6"/>' +
      '<ellipse cx="0" cy="8" rx="150" ry="146" fill="#f6c768" stroke="#5a2a1a" stroke-width="5"/>' +
      '<g class="gk-bt-eyes"><ellipse cx="-56" cy="-74" rx="14" ry="17" fill="#2b2118"/><ellipse cx="56" cy="-74" rx="14" ry="17" fill="#2b2118"/><circle cx="-51" cy="-80" r="5" fill="#fff"/><circle cx="61" cy="-80" r="5" fill="#fff"/></g>' +
      '<path class="gk-bt-brow" d="M-76 -104 q20 -12 40 0 M36 -104 q20 -12 40 0" fill="none" stroke="#8a4b16" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="-104" cy="-26" r="18" fill="#ff8fa0" opacity=".55"/><circle cx="104" cy="-26" r="18" fill="#ff8fa0" opacity=".55"/>' +
      '<path d="M-22 -44 h44 q-6 22 -22 26 q-16 -4 -22 -26z" fill="#7a3b2a"/>' + mouth;
  }
  function teethFront() {
    var out = [];
    [310, 346, 382, 418, 454, 490].forEach(function (x, i) {
      var dx = (x - 400) / 132, h = 96 * Math.sqrt(Math.max(0, 1 - dx * dx)), cy = 348;
      out.push({ x: x, y: cy - h + 4, w: 34, h: 44, up: true, i: i });
      out.push({ x: x, y: cy + h - 44, w: 34, h: 40, up: false, i: i });
    });
    return out;
  }
  function teethArch() {
    var out = [];
    for (var k = 0; k < 10; k++) {
      var th = (12 + k * 156 / 9) * Math.PI / 180, cx = 425 + 200 * Math.cos(th), cy = 150 + 240 * Math.sin(th);
      var nx = Math.cos(th) * 240, ny = Math.sin(th) * 200, nl = Math.hypot(nx, ny);
      var molar = k < 3 || k > 6;
      out.push({ cx: cx, cy: cy, nx: nx / nl, ny: ny / nl, ang: Math.atan2(ny, nx) * 180 / Math.PI + 90, molar: molar, k: k });
    }
    return out;
  }

  /* ---------- Scene ---------- */
  function buildScene() {
    var A = f.area; A.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-bt-world' });
    svg = S('svg', { viewBox: '0 0 800 520', class: 'gk-bt-scene', role: 'img', 'aria-label': 'Rumi the lion cub in the bathroom' });
    var nt = night();
    svg.innerHTML = '<defs><pattern id="btTile" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="' + (nt ? '#c9e4ef' : '#dff4f4') + '"/><path d="M40 0 V40 H0" fill="none" stroke="' + (nt ? '#a9cddd' : '#bfe3e3') + '" stroke-width="2"/></pattern></defs>' +
      '<rect width="800" height="520" fill="url(#btTile)"/><rect y="470" width="800" height="50" fill="' + (nt ? '#8fb3c9' : '#a6d6d0') + '"/>' +
      '<g transform="translate(30 34)"><rect width="140" height="120" rx="16" fill="' + (nt ? '#273a72' : '#9fdcff') + '" stroke="#fff" stroke-width="8"/>' +
      (nt ? '<circle cx="86" cy="46" r="24" fill="#fff4c2"/><circle cx="98" cy="38" r="22" fill="#273a72"/><circle cx="30" cy="30" r="3" fill="#fff"/><circle cx="50" cy="84" r="2.5" fill="#fff"/><circle cx="114" cy="92" r="3" fill="#fff"/>'
        : '<circle cx="46" cy="46" r="24" fill="#ffd54a"/><ellipse cx="96" cy="86" rx="30" ry="12" fill="#fff"/>') +
      '<path d="M70 0 V120 M0 60 H140" stroke="#fff" stroke-width="6"/></g>' +
      '<text x="100" y="186" class="gk-bt-when">' + (nt ? 'Bedtime' : 'Morning') + '</text>';
    layer = S('g', {}, svg);
    chart = S('g', { class: 'gk-bt-chart' }, svg);
    foam = S('g', { class: 'gk-bt-foam' }, svg);
    brush = S('g', { class: 'gk-bt-brush' }, svg);
    brush.innerHTML = '<g transform="rotate(-28)"><rect x="18" y="-11" width="190" height="22" rx="11" fill="#4fb3e8" stroke="#1f6f9f" stroke-width="4"/><rect x="40" y="-5" width="60" height="10" rx="5" fill="#bfe9ff"/>' +
      '<rect x="-52" y="-14" width="72" height="28" rx="10" fill="#4fb3e8" stroke="#1f6f9f" stroke-width="4"/><g fill="#fff" stroke="#9fc7da" stroke-width="2">' +
      [-48, -36, -24, -12, 0, 12].map(function (x) { return '<rect x="' + x + '" y="-40" width="10" height="28" rx="4"/>'; }).join('') + '</g>' +
      '<g class="gk-bt-paste"><ellipse cx="-14" cy="-44" rx="26" ry="12" fill="#e8fbff" stroke="#7fc6e6" stroke-width="3"/><path d="M-30 -46 q16 -8 32 0" fill="none" stroke="#5fc0e0" stroke-width="4"/></g></g>';
    wrap.appendChild(svg);
    A.appendChild(wrap);
    panel = GK.el('div', { class: 'gk-bt-panel' });
    A.appendChild(panel);
    setBrush(670, 430);
    svg.addEventListener('pointerdown', pdown);
    svg.addEventListener('pointermove', pmove);
    svg.addEventListener('pointerup', pup);
    svg.addEventListener('pointercancel', pup);
  }
  function drawRumi(view) {
    layer.innerHTML = '';
    if (view === 'front') {
      rumi = S('g', { class: 'gk-bt-rumi', transform: 'translate(400 290)' }, layer);
      var inner = S('g', { class: 'gk-bt-bob' }, rumi); inner.innerHTML = rumiSVG(true);
      var tg = S('g', {}, layer);
      teethFront().forEach(function (t) {
        t.el = S('rect', { x: t.x - t.w / 2, y: t.y, width: t.w, height: t.h, rx: 10, class: 'gk-bt-tooth', fill: '#fffdf2', stroke: '#c9b9a0', 'stroke-width': 3 }, tg);
        t.cx = t.x; t.cy = t.y + t.h / 2;
      });
      if (lv === 'timer') {
        ZONES.forEach(function (z, i) { z.el = S('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 22, class: 'gk-bt-zone', stroke: z.c }, layer); });
      }
    } else {
      rumi = S('g', { class: 'gk-bt-rumi', transform: 'translate(112 404) scale(.36)' }, layer);
      var inn = S('g', { class: 'gk-bt-bob' }, rumi); inn.innerHTML = rumiSVG(false);
      S('ellipse', { cx: 425, cy: 230, rx: 238, ry: 238, fill: '#e98a99', stroke: '#b4505f', 'stroke-width': 5 }, layer);
      S('ellipse', { cx: 425, cy: 236, rx: 122, ry: 140, fill: '#ff8fa3', stroke: '#e0667f', 'stroke-width': 4 }, layer);
      S('path', { d: 'M425 126 v150', stroke: '#e0667f', 'stroke-width': 5, 'stroke-linecap': 'round' }, layer);
      var lab = S('text', { x: 425, y: 214, class: 'gk-bt-tag' }, layer); lab.textContent = 'tongue';
      teethArch().forEach(function (t) {
        var w = t.molar ? 52 : 34, h = t.molar ? 48 : 26;
        var g = S('g', { transform: 'translate(' + t.cx.toFixed(1) + ' ' + t.cy.toFixed(1) + ') rotate(' + t.ang.toFixed(1) + ')' }, layer);
        S('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 12, class: 'gk-bt-tooth', fill: '#fffdf2', stroke: '#c9b9a0', 'stroke-width': 3 }, g);
        if (t.molar) S('path', { d: 'M-14 -6 q7 8 14 0 q7 8 14 0 M-14 8 q7 -6 14 0 q7 -6 14 0', fill: 'none', stroke: '#d8ccb8', 'stroke-width': 3 }, g);
      });
    }
    layer.appendChild(foam);
  }
  function drawChart(n, kinds) {
    chart.innerHTML = '';
    var g = S('g', { transform: 'translate(640 30)' }, chart);
    S('rect', { width: 140, height: 40 + Math.ceil(n / 2) * 62, rx: 16, fill: '#fff', stroke: '#e8b54a', 'stroke-width': 5 }, g);
    var t = S('text', { x: 70, y: 28, class: 'gk-bt-chartt' }, g); t.textContent = 'Sparkle chart';
    for (var i = 0; i < n; i++) {
      var cx = 38 + (i % 2) * 64, cy = 70 + Math.floor(i / 2) * 62, got = i < round;
      var c = S('g', { transform: 'translate(' + cx + ' ' + cy + ')', class: got ? 'gk-bt-sticker got' + (i === round - 1 ? ' new' : '') : 'gk-bt-sticker' }, g);
      S('circle', { r: 24, fill: got ? '#fff3c2' : '#f3f0ea', stroke: got ? '#e8b54a' : '#d8d2c6', 'stroke-width': 3, 'stroke-dasharray': got ? '' : '6 5' }, c);
      if (got) {
        var k = kinds ? kinds[i] : 'star';
        if (k === 'moon') S('path', { d: 'M6 -16 a16 16 0 1 0 10 26 a13 13 0 1 1 -10 -26z', fill: '#7b8fe0' }, c);
        else if (k === 'sun') { S('circle', { r: 11, fill: '#ffc12e' }, c); S('path', { d: 'M0 -20 v6 M0 14 v6 M-20 0 h6 M14 0 h6 M-14 -14 l4 4 M10 10 l4 4 M14 -14 l-4 4 M-10 10 l-4 4', stroke: '#ffc12e', 'stroke-width': 4, 'stroke-linecap': 'round' }, c); }
        else S('path', { d: 'M0 -17 L5 -5 L18 -5 L8 3 L12 16 L0 8 L-12 16 L-8 3 L-18 -5 L-5 -5z', fill: '#ffc12e', stroke: '#e09a12', 'stroke-width': 2 }, c);
      }
    }
  }
  function drawTimer() {
    chart.innerHTML = '';
    var g = S('g', { transform: 'translate(710 110)' }, chart);
    S('circle', { r: 76, fill: '#fff', stroke: '#e8b54a', 'stroke-width': 6 }, g);
    ZONES.forEach(function (z, i) {
      var part = i < zone ? 1 : i === zone ? zt / ZONE_SECS : 0;
      var a0 = -90 + i * 90, a1 = a0 + 90 * part, r = 62;
      S('path', { d: arc(a0, a0 + 90, r), fill: '#f3f0ea' }, g);
      if (part > 0) S('path', { d: arc(a0, a1, r), fill: z.c }, g);
    });
    S('circle', { r: 34, fill: '#fff' }, g);
    var left = Math.max(0, ZONES.length * ZONE_SECS - zone * ZONE_SECS - zt), m = Math.floor(left / 60), s = Math.floor(left % 60);
    var t = S('text', { y: 10, class: 'gk-bt-clock' }, g); t.textContent = m + ':' + (s < 10 ? '0' : '') + s;
  }
  function arc(a0, a1, r) {
    var p = function (a) { a = a * Math.PI / 180; return (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); };
    return 'M0 0 L' + p(a0) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + p(a1) + ' Z';
  }

  /* ---------- Sugar bugs ---------- */
  var BUGC = ['#b5e04a', '#ffcf4a', '#c9a6ff', '#7fe0c8', '#ff9fc4'];
  function addBug(x, y, extra) {
    var g = S('g', { class: 'gk-bt-bug', transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }, layer);
    var inner = S('g', { class: 'gk-bt-wig' }, g);
    var c = GK.pick(BUGC);
    inner.innerHTML = '<circle r="17" fill="' + c + '" stroke="#5c7a1f" stroke-width="3" stroke-dasharray="4 3"/><circle cx="-6" cy="-3" r="4" fill="#fff"/><circle cx="6" cy="-3" r="4" fill="#fff"/><circle cx="-5" cy="-2" r="2" fill="#2b2118"/><circle cx="7" cy="-2" r="2" fill="#2b2118"/><path d="M-5 6 q5 4 10 0" fill="none" stroke="#2b2118" stroke-width="2" stroke-linecap="round"/><path d="M-8 -14 l-4 -8 M8 -14 l4 -8" stroke="#5c7a1f" stroke-width="3" stroke-linecap="round"/>';
    var b = { x: x, y: y, hp: 100, g: g, inner: inner };
    for (var k in extra) b[k] = extra[k];
    bugs.push(b); layer.appendChild(foam);
    return b;
  }
  function frontBugs(n) {
    var T = GK.shuffle(teethFront()).slice(0, n);
    T.forEach(function (t) { addBug(t.x, t.y + t.h / 2 + (t.up ? 2 : -2)); });
  }
  function archBugs(where) {
    var T = teethArch().filter(function (t) { return where === 'tops' ? t.molar : true; });
    T = GK.shuffle(T).slice(0, 3);
    T.forEach(function (t) {
      var o = where === 'outside' ? 34 : where === 'inside' ? -32 : 0;
      addBug(t.cx + t.nx * o, t.cy + t.ny * o);
    });
  }
  function zoneBugs() {
    var z = ZONES[zone], T = teethFront().filter(function (t) { return t.x > z.x && t.x < z.x + z.w && (t.up === (z.y < 300)); });
    while (bugs.length < 2) { var t = GK.pick(T); if (bugs.some(function (b) { return Math.abs(b.x - t.x) < 4 && Math.abs(b.y - (t.y + t.h / 2)) < 4; })) { if (T.length < 2) break; continue; } addBug(t.x, t.y + t.h / 2); }
  }

  /* ---------- Brushing ---------- */
  function setBrush(x, y) { brush.setAttribute('transform', 'translate(' + (x + 25).toFixed(1) + ' ' + (y + 16).toFixed(1) + ')'); brush.bx = x; brush.by = y; }
  function pt(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function canBrush() { return !busy && (step === 'bugs' || step === 'outside' || step === 'inside' || step === 'tops' || step === 'zone'); }
  function pdown(e) {
    if (!canBrush()) { if (step === 'paste') f.say('Squeeze some toothpaste onto the brush first.'); return; }
    down = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {}
    var p = pt(e); last = p; setBrush(p.x, p.y); e.preventDefault();
  }
  function pmove(e) {
    if (!down) return;
    var p = pt(e); scrub(p.x, p.y, Math.hypot(p.x - last.x, p.y - last.y)); last = p;
  }
  function pup() { down = false; if (brush) brush.classList.remove('busy'); }
  function scrub(x, y, d) {
    setBrush(x, y); if (!canBrush() || d <= 0) return;
    d = Math.min(d, 40); lastMove = performance.now(); brush.classList.add('busy');
    if ((scrubT += d) > 26) {
      scrubT = 0; GK.sfx.scratch();
      var b = S('circle', { cx: (x - 18 + Math.random() * 36).toFixed(0), cy: (y - 12 + Math.random() * 24).toFixed(0), r: 5 + Math.random() * 9, class: 'gk-bt-bub' }, foam);
      setTimeout(function () { b.remove(); }, 900);
      if (foam.childNodes.length > 40) foam.firstChild.remove();
      wiggle();
    }
    bugs.slice().forEach(function (b) {
      if (Math.hypot(b.x - x, b.y - y) < 46) hurt(b, d * 0.85);
    });
  }
  function wiggle() {
    if (!rumi || rumi.classList.contains('giggle')) return;
    rumi.classList.add('giggle'); setTimeout(function () { rumi && rumi.classList.remove('giggle'); }, 500);
  }
  function hurt(b, n) {
    b.hp -= n;
    if (b.hp > 0) { b.inner.setAttribute('transform', 'scale(' + (0.45 + 0.55 * b.hp / 100).toFixed(2) + ')'); return; }
    bugs.splice(bugs.indexOf(b), 1);
    b.g.classList.add('gone'); GK.sfx.pop();
    var sp = S('path', { d: 'M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6z', fill: '#fff6a8', stroke: '#ffd23f', 'stroke-width': 2, class: 'gk-bt-spark', transform: 'translate(' + b.x + ' ' + b.y + ')' }, layer);
    setTimeout(function () { b.g.remove(); sp.remove(); }, 650);
    bugGone();
  }
  function scrubButton() {
    var b = bugs[0];
    if (b) { setBrush(b.x, b.y); scrub(b.x + (tick++ % 2 ? 12 : -12), b.y, 36); }
    if (step === 'zone') { zt = Math.min(ZONE_SECS, zt + 1.5); lastMove = 0; zoneCheck(); }
  }

  /* ---------- Level flow ---------- */
  function begin() {
    tok++; lv = f.level; round = 0; busy = false; bugs = []; down = false;
    cancelAnimationFrame(raf);
    if (lv === 'bugs') startBugs();
    else if (lv === 'steps') startSteps();
    else startTimer();
  }
  function startBugs() {
    f.progress(round, L1_BUGS.length);
    buildScene(); drawRumi('front'); drawChart(L1_BUGS.length); bugs = [];
    step = 'bugs'; frontBugs(L1_BUGS[round]);
    toolRow();
    f.say(round === 0 ? 'Sugar bugs are hiding on Rumi\'s teeth! Hold the brush and scrub them away.' : 'More sugar bugs! Scrub in little circles.');
  }
  function toolRow(extra) {
    panel.innerHTML = '';
    var b = GK.el('button', { type: 'button', class: 'gk-tool gk-bt-scrub', text: '🪥 Scrub (or drag on the teeth)' });
    b.addEventListener('click', scrubButton);
    panel.appendChild(GK.el('div', { class: 'gk-tools' }, [b].concat(extra || [])));
  }
  function bugGone() {
    if (step === 'zone') { zoneBugs(); return; }
    if (bugs.length) { f.say(GK.pick(['Got one!', 'Pop! Sparkly clean.', 'Bye bye, sugar bug!', 'Scrub, scrub, sparkle!'])); return; }
    if (step === 'bugs') {
      busy = true; round++; cheer(); f.progress(round, L1_BUGS.length); drawChart(L1_BUGS.length);
      GK.good(svg); f.say(GK.pick(['All clean! Rumi has a sparkly smile.', 'Shiny teeth! A star for the chart.', 'No more sugar bugs. Great brushing!']), 'good');
      later(function () {
        if (round >= L1_BUGS.length) return GK.finish(f, { title: 'Sparkly smile!', text: 'You scrubbed away every sugar bug and filled Rumi\'s sparkle chart. Next, try level 2 and brush like a pro.', sheet: root.dataset.sheet, onReplay: begin });
        busy = false; step = 'bugs'; frontBugs(L1_BUGS[round]); f.say('Uh oh, more sugar bugs after snack time! Scrub them away.');
      }, 1500);
      return;
    }
    // level 2 sides
    var order = ['outside', 'inside', 'tops'], k = order.indexOf(step);
    GK.sfx.good(); cheer();
    if (k < 2) { step = order[k + 1]; busy = true; later(function () { busy = false; archBugs(step); sideMsg(); }, 700); return; }
    step = 'spit'; spitChoice();
  }
  function cheer() {
    if (!rumi) return;
    rumi.classList.remove('hop', 'hmm'); void rumi.getBoundingClientRect(); rumi.classList.add('hop');
    svg.querySelectorAll('.gk-bt-tooth').forEach(function (t) { t.classList.remove('shine'); void t.getBoundingClientRect(); t.classList.add('shine'); });
  }
  function hmm() { if (!rumi) return; rumi.classList.remove('hop', 'hmm'); void rumi.getBoundingClientRect(); rumi.classList.add('hmm'); }

  /* Level 2: paste, three sides, spit */
  var KINDS = ['sun', 'moon', 'sun', 'moon'];
  function startSteps() {
    f.progress(round, 4);
    buildScene(); drawRumi('arch'); drawChart(4, KINDS); bugs = [];
    step = 'paste'; setPaste(0); pastePanel();
    f.say(round % 2 ? 'Bedtime brush! Brushing before bed is the most important one. First, the toothpaste.' : 'Morning brush, after breakfast! First, squeeze a pea-sized dab of toothpaste.');
  }
  function setPaste(a) {
    paste = a;
    var p = brush.querySelector('.gk-bt-paste');
    p.style.display = a > 0.02 ? '' : 'none';
    p.setAttribute('transform', 'translate(-14 -40) scale(' + Math.max(0.05, a * 1.6).toFixed(2) + ') translate(14 40)');
    if (panel.pbar) panel.pbar.setAttribute('r', Math.max(0, a * 30).toFixed(1));
  }
  function pastePanel() {
    panel.innerHTML = '';
    var box = S('svg', { viewBox: '0 0 300 110', class: 'gk-bt-tube', 'aria-hidden': 'true' });
    box.innerHTML = '<rect x="10" y="40" width="200" height="34" rx="17" fill="#4fb3e8" stroke="#1f6f9f" stroke-width="4"/><rect x="200" y="26" width="70" height="60" rx="14" fill="#4fb3e8" stroke="#1f6f9f" stroke-width="4"/>' +
      [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (206 + i * 12) + '" y="10" width="8" height="34" rx="3" fill="#fff" stroke="#9fc7da" stroke-width="2"/>'; }).join('') +
      '<circle cx="236" cy="0" r="18" fill="none" stroke="#3f8f3a" stroke-width="3" stroke-dasharray="5 4"/><text x="236" y="-26" class="gk-bt-pea">pea size</text>';
    box.setAttribute('viewBox', '0 -50 300 160');
    panel.pbar = S('circle', { cx: 236, cy: 0, r: 0, fill: '#e8fbff', stroke: '#5fc0e0', 'stroke-width': 3 }, box);
    var tube = GK.el('button', { type: 'button', class: 'gk-big gk-bt-squeeze', 'aria-label': 'Squeeze the toothpaste tube. Press and hold, or tap for a little at a time.' });
    tube.innerHTML = '<svg viewBox="0 0 120 50" aria-hidden="true"><path d="M8 10 h70 l20 8 v14 l-20 8 h-70z" fill="#fff" stroke="#1f6f9f" stroke-width="4"/><rect x="98" y="17" width="16" height="16" rx="3" fill="#e2574c"/><path d="M22 18 h40 M22 32 h30" stroke="#4fb3e8" stroke-width="5" stroke-linecap="round"/></svg><span>Hold to squeeze</span>';
    var t0 = 0, held = false;
    function start(e) { if (step !== 'paste' || busy) return; e.preventDefault(); held = true; t0 = performance.now(); squeezing = 1; grow(); }
    function grow() { if (!squeezing) return; setPaste(Math.min(1.3, paste + 0.012)); if (paste < 1.3) raf = requestAnimationFrame(grow); else stop(); }
    function stop() { if (!held) return; held = false; squeezing = 0; cancelAnimationFrame(raf); judgePaste(); }
    tube.addEventListener('pointerdown', start);
    tube.addEventListener('pointerup', stop); tube.addEventListener('pointerleave', stop); tube.addEventListener('pointercancel', stop);
    tube.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && step === 'paste' && !busy) { e.preventDefault(); setPaste(Math.min(1.3, paste + 0.12)); GK.sfx.tap(); if (paste > 0.3) judgePaste(); } });
    panel.appendChild(GK.el('div', { class: 'gk-bt-pasterow' }, [box, tube]));
  }
  function judgePaste() {
    if (paste < 0.36) { GK.sfx.tap(); f.say('A little more. Fill the dotted pea circle.'); return; }
    if (paste > 0.66) {
      GK.bad(); hmm(); busy = true;
      f.say('Whoa, that blob is way too big! Kids 3 to 6 need only a pea-sized dab. Wipe and try again.', 'bad');
      later(function () { setPaste(0); busy = false; }, 1300);
      return;
    }
    GK.good(svg); cheer(); step = 'outside'; f.say('Pea-sized. Perfect!', 'good');
    busy = true; later(function () { busy = false; archBugs('outside'); toolRow(); sideMsg(); }, 900);
  }
  function sideMsg() {
    var m = { outside: 'Brush the OUTSIDE of the teeth, the side next to the lips and cheeks.', inside: 'Now the INSIDE of the teeth, the side next to the tongue.', tops: 'Last, the chewing TOPS of the big back teeth.' }[step];
    f.say(m);
  }
  function spitChoice() {
    busy = false; panel.innerHTML = '';
    f.say('All brushed! What next?');
    var spit = GK.el('button', { type: 'button', class: 'gk-choice gk-bt-pick', 'aria-label': 'Spit out the foam' });
    spit.innerHTML = '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M10 34 h100 q-6 40 -50 40 q-44 0 -50 -40z" fill="#fff" stroke="#6a8ea5" stroke-width="4"/><ellipse cx="60" cy="34" rx="50" ry="8" fill="#dff4ff" stroke="#6a8ea5" stroke-width="3"/><circle cx="52" cy="14" r="6" fill="#e8fbff" stroke="#7fc6e6" stroke-width="2"/><circle cx="66" cy="20" r="4" fill="#e8fbff" stroke="#7fc6e6" stroke-width="2"/></svg><span>Spit out the foam</span>';
    var rinse = GK.el('button', { type: 'button', class: 'gk-choice gk-bt-pick', 'aria-label': 'Rinse with lots of water' });
    rinse.innerHTML = '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M38 10 h44 l-6 64 h-32z" fill="#bfe9ff" stroke="#3f8fbf" stroke-width="4"/><path d="M41 28 h38" stroke="#3f8fbf" stroke-width="3"/><path d="M90 20 q8 10 0 16 q-8 -6 0 -16z" fill="#5cc1e8"/></svg><span>Rinse with lots of water</span>';
    spit.addEventListener('click', function () { if (step === 'spit') spitDone(spit); });
    rinse.addEventListener('click', function () {
      if (step !== 'spit') return; GK.bad(); GK.flash(rinse, false); hmm();
      f.say('Hmm, a big rinse washes away the fluoride that protects teeth. Just spit out the foam!', 'bad');
    });
    panel.appendChild(GK.el('div', { class: 'gk-bt-picks' }, [spit, rinse]));
  }
  function spitDone(btn) {
    step = 'done'; GK.flash(btn, true); GK.good(btn); cheer(); round++; f.progress(round, 4); drawChart(4, KINDS); setPaste(0);
    f.say(round % 2 ? 'Spit, no rinse! The fluoride keeps working. Morning brush done.' : 'Spit, no rinse! Sleep tight, Rumi. That is twice today!', 'good');
    later(function () {
      if (round >= 4) return GK.finish(f, { title: 'Brushing pro!', text: 'Two days of brushing, morning and bedtime: a pea-sized dab, outside, inside and tops, then spit without rinsing. Next, brush along for two whole minutes in level 3.', sheet: root.dataset.sheet, onReplay: begin });
      startSteps();
    }, 1700);
  }

  /* Level 3: two minute brush-along */
  function startTimer() {
    zone = 0; zt = 0; tick = 0;
    f.progress(0, 4);
    buildScene(); drawRumi('front'); bugs = []; drawTimer();
    step = 'zone'; zoneOn(); toolRow();
    f.say('Brush along for two whole minutes: 30 seconds in each corner. Grab your own toothbrush and brush with Rumi!');
    var lastT = performance.now(), lastSec = 0;
    (function loop(t) {
      var dt = Math.min(0.1, (t - lastT) / 1000); lastT = t;
      if (step === 'zone' && !busy && down && t - lastMove < 250) {
        var z = ZONES[zone];
        if (brush.bx > z.x - 20 && brush.bx < z.x + z.w + 20 && brush.by > z.y - 20 && brush.by < z.y + z.h + 20) {
          zt += dt;
          var sec = Math.floor(zt);
          if (sec !== lastSec && sec % 5 === 0) { lastSec = sec; GK.sfx.count(zone * 6 + sec / 5); }
          zoneCheck();
        }
      }
      if (f.level === 'timer' && step === 'zone') raf = requestAnimationFrame(loop);
    })(lastT);
  }
  function zoneOn() {
    ZONES.forEach(function (z, i) { z.el.classList.toggle('on', i === zone); });
    bugs.forEach(function (b) { b.g.remove(); }); bugs = []; zoneBugs();
  }
  var zoneDrawT = 0;
  function zoneCheck() {
    var now = performance.now();
    if (now - zoneDrawT > 200 || zt >= ZONE_SECS) { zoneDrawT = now; drawTimer(); }
    if (zt < ZONE_SECS) return;
    zone++; zt = 0; f.progress(zone, 4); drawTimer(); GK.good(svg); cheer();
    if (zone >= ZONES.length) {
      step = 'done'; busy = true; f.say('Two whole minutes! Rumi\'s teeth are bedtime ready.', 'good');
      later(function () { GK.finish(f, { title: 'Two minute champion!', text: 'You brushed all four corners for 30 seconds each: two whole minutes, just like grown ups should help you do every morning and every night.', sheet: root.dataset.sheet, onReplay: begin }); }, 1400);
      return;
    }
    busy = true; f.say('30 seconds done! Now brush the ' + ZONES[zone].name + '.', 'good');
    later(function () { busy = false; zoneOn(); }, 800);
  }

  /* ---------- Test hook ---------- */
  GK.solve = function () {
    if (busy) return;
    if (step === 'paste') { setPaste(0.5); judgePaste(); return; }
    if (step === 'spit') { var b = panel.querySelector('.gk-bt-pick'); if (b) b.click(); return; }
    if (step === 'zone') { zt = ZONE_SECS; zoneCheck(); return; }
    if (bugs.length) hurt(bugs[0], 999);
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: L1_BUGS.length, onLevel: begin });
  begin();
})();
