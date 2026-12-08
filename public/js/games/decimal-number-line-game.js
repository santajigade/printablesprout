/* Decimal Dash: a decimals on a number line game for ages 9 to 10.
   Fly Bea the bee along a garden rail, zoom into the right gap and land on
   tenths and hundredths. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg';
  var ROUNDS = 8;
  var LEVELS = [
    { key: 'tenths', label: '1 Tenths' },
    { key: 'hund', label: '2 Hundredths' },
    { key: 'cmp', label: '3 Which is bigger?' },
    { key: 'big', label: '4 Zoom 0 to 5' },
  ];
  var X0 = 80, X1 = 720, LY = 300, BY = 196;
  var PETALS = ['#f2607a', '#f39a2b', '#8a5fd0', '#3f8fd8', '#e64fa0', '#f5c623', '#ff7a59', '#4cb7a5'];
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  var f, sc = {}, done, stage, view, home, stack, p, goal, pair, pairIdx, marks, finest, bx = X0, bxT = X0, braf = 0, idleT, misses, zooms;

  function R(a, b) { return GK.rand(a, b); }
  function svgEl(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function words(n) { if (n < 20) return ONES[n]; return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function fmt(u, d) { return (u / 100).toFixed(d); }
  function natural(u) { return u % 100 === 0 ? String(u / 100) : u % 10 === 0 ? fmt(u, 1) : fmt(u, 2); }
  function lab(u, d) { return u % 100 === 0 ? String(u / 100) : fmt(u, d); }
  function dOf(step) { return step >= 100 ? 0 : step >= 10 ? 1 : 2; }
  function hi() { return view.lo + view.step * view.n; }
  function valAt(q) { return view.lo + q * view.step / 2; }
  function xOf(u, lo, h) { lo = lo == null ? view.lo : lo; h = h == null ? hi() : h; return X0 + (u - lo) / (h - lo) * (X1 - X0); }

  /* ---------- Targets ---------- */
  function shown(u, style) {
    var w = Math.floor(u / 100), r = u % 100;
    if (style === 'frac') return finest === 10 ? (u / 10) + '/10' : (w ? w + ' and ' : '') + r + '/100';
    if (style === 'word') {
      if (finest === 10) return words(u / 10) + (u === 10 ? ' tenth' : ' tenths');
      return (w ? words(w) + ' and ' : '') + words(r) + (r === 1 ? ' hundredth' : ' hundredths');
    }
    return natural(u);
  }
  function makeGoal() {
    var L = f.level, u, style = ['dec', 'dec', 'frac', 'dec', 'word', 'dec', 'frac', 'word'][done % 8];
    if (L === 'tenths') u = 10 * R(1, 9);
    else if (L === 'hund') u = done === 5 ? 10 * R(1, 9) : 10 * R(0, 9) + R(1, 9);
    else { u = 100 * R(0, 4) + (done % 3 === 1 ? R(1, 9) : 10 * R(0, 9) + R(done % 4 === 2 ? 0 : 1, 9)); if (u < 5) u = 105; style = ['dec', 'dec', 'word', 'dec', 'frac', 'dec', 'word', 'dec'][done % 8]; }
    if (L === 'hund' && done === 5) style = 'zero';
    return { u: u, text: style === 'zero' ? fmt(u, 2) : shown(u, style), style: style };
  }
  function makePair() {
    var kind = ['tenth', 'same', 'zero', 'tenth', 'equal', 'next', 'same', 'tenth'][done % 8], a, b, A, B;
    if (kind === 'tenth') { a = R(3, 9); A = { u: a * 10, text: fmt(a * 10, 1) }; b = 10 * (a - R(1, 2)) + R(4, 9); B = { u: b, text: fmt(b, 2) }; }
    else if (kind === 'same') { a = R(1, 8); var x = R(1, 7), y = R(x + 1, 9); A = { u: a * 10 + x, text: fmt(a * 10 + x, 2) }; B = { u: a * 10 + y, text: fmt(a * 10 + y, 2) }; }
    else if (kind === 'zero') { a = R(2, 9); A = { u: a * 10, text: fmt(a * 10, 1) }; B = { u: a, text: fmt(a, 2) }; }
    else if (kind === 'equal') { a = R(2, 9); A = { u: a * 10, text: fmt(a * 10, 1) }; B = { u: a * 10, text: fmt(a * 10, 2) }; }
    else { a = R(2, 8); A = { u: a * 10 + 10, text: fmt(a * 10 + 10, 1) }; B = { u: a * 10 + R(5, 9), text: '' }; B.text = fmt(B.u, 2); }
    return Math.random() < 0.5 ? [A, B] : [B, A];
  }

  /* ---------- Scene ---------- */
  function beaSvg() {
    return '<g class="gk-dd-bob"><g class="gk-dd-face">' +
      '<ellipse class="gk-dd-wing" cx="-6" cy="-30" rx="15" ry="22" fill="#e6f6ff" stroke="#7aa8c8" stroke-width="2.5" opacity=".9"/>' +
      '<ellipse class="gk-dd-wing b" cx="8" cy="-28" rx="13" ry="19" fill="#e6f6ff" stroke="#7aa8c8" stroke-width="2.5" opacity=".8"/>' +
      '<ellipse cx="-4" cy="2" rx="31" ry="24" fill="#ffd23f" stroke="#5a3a10" stroke-width="3"/>' +
      '<path d="M-16 -19 Q-23 2 -16 23 M-1 -23 Q-7 2 -1 25" stroke="#5a3a10" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M-35 2 L-44 6 L-35 9Z" fill="#5a3a10"/>' +
      '<circle cx="26" cy="-6" r="18" fill="#ffe27a" stroke="#5a3a10" stroke-width="3"/>' +
      '<path d="M22 -22 Q18 -40 8 -44 M32 -21 Q38 -40 48 -42" stroke="#5a3a10" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="8" cy="-44" r="4.5" fill="#f2607a"/><circle cx="48" cy="-42" r="4.5" fill="#f2607a"/>' +
      '<g class="gk-dd-eyes"><circle cx="22" cy="-9" r="5.5" fill="#fff" stroke="#5a3a10" stroke-width="1.5"/><circle cx="35" cy="-9" r="5.5" fill="#fff" stroke="#5a3a10" stroke-width="1.5"/>' +
      '<circle cx="23" cy="-8" r="3" fill="#222"/><circle cx="36" cy="-8" r="3" fill="#222"/></g>' +
      '<path class="gk-dd-shut" d="M17 -9 H27 M30 -9 H40" stroke="#5a3a10" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="18" cy="1" r="3.5" fill="#f7a0a0" opacity=".8"/><circle cx="40" cy="1" r="3.5" fill="#f7a0a0" opacity=".8"/>' +
      '<path class="gk-dd-smile" d="M24 2 Q29 8 34 2" stroke="#5a3a10" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<text class="gk-dd-zzz" x="40" y="-34" font-size="18" font-weight="800" fill="#6a5a8a">z z</text>' +
      '</g></g>';
  }
  function flowerSvg(c, s) {
    var o = '<path d="M0 0 V' + (-34 * s) + '" stroke="#3f8a3a" stroke-width="' + 4 * s + '" stroke-linecap="round"/>' +
      '<path d="M0 ' + (-14 * s) + ' q' + (10 * s) + ' ' + (-10 * s) + ' ' + (18 * s) + ' ' + (-6 * s) + ' q' + (-8 * s) + ' ' + (8 * s) + ' ' + (-18 * s) + ' ' + (6 * s) + 'Z" fill="#5fb84a"/>';
    for (var i = 0; i < 5; i++) {
      var a = i * 72 * Math.PI / 180;
      o += '<ellipse cx="' + (Math.sin(a) * 9 * s).toFixed(1) + '" cy="' + (-44 * s - Math.cos(a) * 9 * s).toFixed(1) + '" rx="' + 7 * s + '" ry="' + 9 * s + '" transform="rotate(' + (i * 72) + ' ' + (Math.sin(a) * 9 * s).toFixed(1) + ' ' + (-44 * s - Math.cos(a) * 9 * s).toFixed(1) + ')" fill="' + c + '" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>';
    }
    return o + '<circle cx="0" cy="' + (-44 * s) + '" r="' + 6 * s + '" fill="#ffd23f" stroke="#a87a10" stroke-width="1.5"/>';
  }
  function sceneSvg() {
    var pots = '';
    for (var i = 0; i < ROUNDS; i++) {
      var px = 232 + i * 48;
      pots += '<g transform="translate(' + px + ' 104)"><g class="gk-dd-pf" data-i="' + i + '"></g>' +
        '<path d="M-15 -2 L-11 22 H11 L15 -2Z" fill="#d9774a" stroke="#8a4424" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="-18" y="-6" width="36" height="8" rx="3" fill="#e88c5c" stroke="#8a4424" stroke-width="2.5"/></g>';
    }
    var tufts = '';
    for (var t = 20; t < 800; t += 46) tufts += '<path d="M' + t + ' 404 l5 -14 l4 12 l5 -16 l4 18" fill="none" stroke="#4f9a3c" stroke-width="3" stroke-linecap="round"/>';
    return '<svg class="gk-dd-scene" viewBox="0 0 800 430" tabindex="0" role="application" aria-label="A garden with a long wooden rail marked like a number line, and Bea the bee flying above it. Use the arrow keys to move Bea and Enter to land or zoom.">' +
      '<defs><linearGradient id="ddSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe8ff"/><stop offset="1" stop-color="#fff6dc"/></linearGradient>' +
      '<clipPath id="ddClip"><rect x="' + (X0 - 40) + '" y="150" width="' + (X1 - X0 + 80) + '" height="230"/></clipPath></defs>' +
      '<rect width="800" height="430" fill="url(#ddSky)"/>' +
      '<g class="gk-dd-sun"><circle cx="726" cy="62" r="34" fill="#ffd84a"/><circle cx="726" cy="62" r="46" fill="#ffd84a" opacity=".3"/></g>' +
      '<g class="gk-dd-cloud"><ellipse cx="96" cy="64" rx="46" ry="18" fill="#fff"/><ellipse cx="120" cy="52" rx="28" ry="20" fill="#fff"/></g>' +
      '<path d="M0 360 Q140 300 300 346 T620 330 T800 340 V430 H0Z" fill="#a8dc86"/>' +
      '<path d="M0 384 Q200 360 420 380 T800 372 V430 H0Z" fill="#86c860"/>' + tufts +
      '<rect x="212" y="84" width="376" height="48" rx="10" fill="#8a5a2e" opacity=".18"/>' + pots +
      '<rect x="' + (X0 - 30) + '" y="' + (LY + 2) + '" width="14" height="96" rx="4" fill="#b07a45" stroke="#6a4520" stroke-width="3"/>' +
      '<rect x="' + (X1 + 16) + '" y="' + (LY + 2) + '" width="14" height="96" rx="4" fill="#b07a45" stroke="#6a4520" stroke-width="3"/>' +
      '<rect class="gk-dd-band" x="0" y="' + (LY - 46) + '" width="0" height="92" rx="10" fill="#fff07a" opacity="0"/>' +
      '<rect x="' + (X0 - 36) + '" y="' + (LY - 9) + '" width="' + (X1 - X0 + 72) + '" height="18" rx="9" fill="#e0aa62" stroke="#8a5a2a" stroke-width="3"/>' +
      '<g clip-path="url(#ddClip)"><g class="gk-dd-ticks"></g><g class="gk-dd-marks"></g></g>' +
      '<g class="gk-dd-labels"></g>' +
      '<circle class="gk-dd-lens" cx="400" cy="' + LY + '" r="40" fill="#dff3ff" fill-opacity=".35" stroke="#5a6a7a" stroke-width="6" opacity="0"/>' +
      '<path class="gk-dd-drop" d="M0 0" stroke="#c2541b" stroke-width="3" stroke-dasharray="6 6" fill="none"/>' +
      '<g class="gk-dd-beapos" transform="translate(' + X0 + ' ' + BY + ')"><g class="gk-dd-bea">' + beaSvg() + '</g></g>' +
      '<g class="gk-dd-fx"></g>' +
      '<rect class="gk-dd-hit" x="' + (X0 - 40) + '" y="140" width="' + (X1 - X0 + 80) + '" height="240" fill="transparent"/>' +
      '</svg>';
  }

  /* ---------- Drawing the rail ---------- */
  function drawRail(lo, h, ts, labels) {
    var tg = sc.ticks; tg.innerHTML = '';
    var start = Math.ceil(lo / ts - 1e-6) * ts, html = '';
    for (var m = start; m <= h + 1e-6; m += ts) {
      var x = xOf(m, lo, h), len = m % 100 === 0 ? 34 : m % 50 === 0 && ts === 10 ? 29 : m % 10 === 0 ? 24 : m % 5 === 0 && ts === 1 ? 19 : 14;
      html += '<path d="M' + x.toFixed(1) + ' ' + (LY - len) + ' V' + (LY + len) + '" stroke="#5a3a1a" stroke-width="' + (m % 100 === 0 ? 4 : m % 10 === 0 ? 3 : 2) + '" stroke-linecap="round"/>';
    }
    tg.innerHTML = html;
    var lg = sc.labels; lg.innerHTML = '';
    if (labels) {
      var d = dOf(view.step), idx = view.n <= 5 ? null : [0, view.n / 2, view.n], out = '';
      for (var i = 0; i <= view.n; i++) {
        if (idx && idx.indexOf(i) < 0) continue;
        var u = view.lo + i * view.step;
        out += '<text x="' + xOf(u).toFixed(1) + '" y="' + (LY + 66) + '" text-anchor="middle" font-size="34" font-weight="800" fill="#3a2a10" stroke="#fff" stroke-width="7" paint-order="stroke">' + lab(u, d) + '</text>';
      }
      lg.innerHTML = out;
    }
    var mg = sc.marks; mg.innerHTML = '';
    marks.forEach(function (mk) {
      if (mk.u < lo - 1e-6 || mk.u > h + 1e-6) return;
      var g = svgEl('g', { transform: 'translate(' + xOf(mk.u, lo, h).toFixed(1) + ' ' + (LY - 8) + ')', class: mk.fresh ? 'gk-dd-sprout' : '' });
      g.innerHTML = flowerSvg(mk.c, 1) + (mk.tag ? '<text x="0" y="' + (-70 - (mk.dy || 0)) + '" text-anchor="middle" font-size="22" font-weight="800" fill="' + mk.c + '" stroke="#fff" stroke-width="5" paint-order="stroke">' + mk.tag + '</text>' : '');
      mg.appendChild(g); mk.fresh = false;
    });
  }
  function render() { drawRail(view.lo, hi(), view.step, true); placeBea(true); }

  /* ---------- Bea ---------- */
  function gapMode() { return view.step > finest; }
  function placeBea(snap) {
    var v = valAt(p), x = xOf(v);
    bxT = x; if (snap === 'now' || REDUCED) bx = x;
    if (!braf) braf = requestAnimationFrame(flyStep);
    var odd = p % 2 === 1;
    if (odd) {
      var x0 = xOf(v - view.step / 2), x1 = xOf(v + view.step / 2);
      sc.band.setAttribute('x', x0.toFixed(1)); sc.band.setAttribute('width', (x1 - x0).toFixed(1)); sc.band.setAttribute('opacity', '.75');
    } else sc.band.setAttribute('opacity', '0');
    sc.act.textContent = odd ? '🔍 Zoom in here' : '🌼 Land here';
    sc.act.classList.toggle('zoom', odd);
  }
  function flyStep() {
    var dx = bxT - bx;
    bx += Math.abs(dx) < 0.6 ? dx : dx * 0.22;
    sc.beapos.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + BY + ')');
    sc.bea.classList.toggle('left', dx < -2 ? true : dx > 2 ? false : sc.bea.classList.contains('left'));
    var odd = p % 2 === 1;
    sc.drop.setAttribute('d', 'M' + bx.toFixed(1) + ' ' + (BY + 30) + ' V' + (odd ? LY - 50 : LY - 14));
    if (Math.abs(bxT - bx) > 0.3) braf = requestAnimationFrame(flyStep); else braf = 0;
  }
  function maxP() { return view.n * 2; }
  function setP(q) {
    q = Math.max(0, Math.min(maxP(), q));
    if (!gapMode() && q % 2) q = q + (q < maxP() ? 1 : -1);
    if (q !== p) { p = q; GK.sfx.tap(); }
    placeBea();
  }
  function move(dir) { if (stage !== 'play') return; wake(); setP(p + dir * (gapMode() ? 1 : 2)); }
  function toSvgX(e) {
    var r = sc.svg.getBoundingClientRect(); return (e.clientX - r.left) * 800 / r.width;
  }
  function pointerTo(e) {
    var x = toSvgX(e), fr = (x - X0) / (X1 - X0);
    var q = Math.round(fr * maxP());
    if (!gapMode()) q = Math.round(fr * view.n) * 2;
    setP(q);
  }

  /* ---------- Acting: land or zoom ---------- */
  function cur() { return f.level === 'cmp' ? pair[pairIdx] : goal; }
  function act() {
    if (stage !== 'play') return;
    wake();
    var g = cur(), t = g.u, v = valAt(p);
    if (p % 2 === 1) {
      var g0 = v - view.step / 2, g1 = v + view.step / 2, d = dOf(view.step);
      if (t >= g0 && t <= g1) return zoomInto(g0);
      misses++; dizzy();
      f.say(g.text + (t < g0 ? ' is less than ' + fmt(g0, d) + '. Fly Bea to the left.' : ' is more than ' + fmt(g1, d) + '. Fly Bea to the right.'), 'bad');
      return;
    }
    if (v === t) return landed();
    misses++; dizzy();
    var vd = dOf(view.step), diff = Math.abs(t - v);
    if (gapMode() && (t - view.lo) % view.step !== 0) {
      f.say('Bea is on ' + fmt(v, vd) + '. ' + g.text + ' is ' + (t < v ? 'a bit less' : 'a bit more') + ', between two marks. Find that gap and zoom in.', 'bad');
    } else {
      var unit = view.step === 1 ? 'hundredth' : view.step === 10 ? 'tenth' : 'whole';
      var n = diff / view.step;
      f.say('Bea is on ' + fmt(v, vd) + '. ' + g.text + ' is ' + n + ' ' + unit + (n === 1 ? '' : 's') + ' ' + (t < v ? 'less, so count back ' : 'more, so count on ') + n + (n === 1 ? ' mark.' : ' marks.'), 'bad');
    }
  }

  function zoomInto(g0) {
    stage = 'zoom'; zooms++;
    stack.push({ lo: view.lo, step: view.step, n: view.n });
    var from = [view.lo, hi()], nv = { lo: g0, step: view.step / 10, n: 10 }, to = [nv.lo, nv.lo + nv.step * 10];
    var gx = xOf(g0 + view.step / 2);
    GK.sfx.flip(); hop();
    sc.lens.setAttribute('cx', gx.toFixed(1));
    sc.band.setAttribute('opacity', '0'); sc.labels.innerHTML = '';
    view = nv; p = 0;
    var t0 = performance.now(), dur = REDUCED ? 1 : 750;
    sc.lens.classList.remove('go'); void sc.lens.getBBox(); sc.lens.classList.add('go');
    (function fr(t) {
      var k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var lo = from[0] + (to[0] - from[0]) * e, h = from[1] + (to[1] - from[1]) * e;
      drawRail(lo, h, nv.step, false);
      bxT = bx = X0 + (gx - X0) * (1 - e);
      sc.beapos.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + BY + ')');
      if (k < 1) requestAnimationFrame(fr);
      else {
        stage = 'play'; p = gapMode() ? 1 : 0; render(); placeBea('now'); trail();
        f.say('Zoomed in! Now the rail goes from ' + lab(nv.lo, dOf(nv.step)) + ' to ' + lab(nv.lo + nv.step * 10, dOf(nv.step)) + ' in steps of ' + fmt(nv.step, dOf(nv.step)) + '. ' + (gapMode() ? 'Find the next gap.' : 'Now land on ' + cur().text + '.'));
      }
    })(t0);
  }
  function zoomOut() {
    if (stage !== 'play' || !stack.length) return;
    wake(); GK.sfx.flip();
    view = stack.pop(); p = gapMode() ? 1 : 0; render(); placeBea('now'); trail();
    f.say('Zoomed out. The rail goes from ' + lab(view.lo, dOf(view.step)) + ' to ' + lab(hi(), dOf(view.step)) + '.');
  }
  function trail() {
    var parts = stack.concat([view]).map(function (v) { var d = dOf(v.step); return lab(v.lo, d) + ' to ' + lab(v.lo + v.step * v.n, d); });
    sc.trail.textContent = '🔍 ' + parts.join('  ›  ');
    sc.out.disabled = !stack.length;
  }

  function landed() {
    stage = 'land';
    var g = cur(), c = f.level === 'cmp' ? (pairIdx ? '#3f8fd8' : '#f2607a') : PETALS[done % PETALS.length];
    marks.push({ u: g.u, c: c, fresh: true, tag: f.level === 'cmp' ? g.text : '', dy: f.level === 'cmp' && pairIdx ? 26 : 0 });
    render(); hop(); GK.good(sc.act); GK.sfx.pop();
    sparkle(xOf(g.u));
    var hint = g.u % 100 === 0 ? '' : g.u % 10 === 0 ? ' That is ' + words((g.u % 100) / 10) + ' tenths.' : '';
    if (f.level === 'cmp' && pairIdx === 0) {
      f.say('Landed on ' + g.text + '! A red flower marks it. Now find ' + pair[1].text + '.', 'good');
      setTimeout(function () { pairIdx = 1; resetView(); stage = 'play'; showGoal(); }, REDUCED ? 700 : 1300);
      return;
    }
    if (f.level === 'cmp') {
      f.say('Both flowers are planted. Look at the rail: which number is bigger?', 'good');
      setTimeout(function () { compareView(); ask(); }, REDUCED ? 600 : 1100);
      return;
    }
    f.say('Yes! Bea landed on ' + g.text + (g.style === 'dec' || g.style === 'zero' ? '' : ' = ' + natural(g.u)) + '.' + (g.style === 'zero' ? ' 0.' + String(g.u / 10) + '0 is the same as ' + fmt(g.u, 1) + ', so the tenth mark works.' : hint), 'good');
    win();
  }
  function win() {
    var slot = sc.svg.querySelector('.gk-dd-pf[data-i="' + done + '"]');
    if (slot) { slot.innerHTML = '<g class="gk-dd-grow">' + flowerSvg(PETALS[done % PETALS.length], 0.62) + '</g>'; }
    done++; f.progress(done, ROUNDS);
    setTimeout(function () { if (done >= ROUNDS) end(); else round(); }, REDUCED ? 1200 : 2000);
  }

  function ask() {
    stage = 'ask'; sc.ctl.hidden = true; sc.row.hidden = true; sc.askbox.hidden = false; sc.askbox.innerHTML = '';
    sc.goal.innerHTML = ''; sc.goal.appendChild(GK.el('span', { class: 'gk-dd-gl', text: 'Compare' })); sc.goal.appendChild(GK.el('strong', { class: 'gk-dd-gn red', text: pair[0].text })); sc.goal.appendChild(GK.el('span', { class: 'gk-dd-gl', text: 'and' })); sc.goal.appendChild(GK.el('strong', { class: 'gk-dd-gn blue', text: pair[1].text }));
    sc.askbox.appendChild(GK.el('p', { class: 'gk-dd-askq', text: 'Which number is bigger?' }));
    var ch = GK.el('div', { class: 'gk-choices gk-dd-choices' });
    var opts = [{ k: 0, t: pair[0].text }, { k: 1, t: pair[1].text }, { k: 2, t: 'Same size' }];
    var right = pair[0].u === pair[1].u ? 2 : pair[0].u > pair[1].u ? 0 : 1;
    opts.forEach(function (o) {
      var b = GK.el('button', { type: 'button', class: 'gk-choice' + (o.k === 2 ? ' same' : ''), text: o.t, 'data-k': String(o.k) });
      b.addEventListener('click', function () {
        if (stage !== 'ask') return;
        if (o.k !== right) {
          GK.flash(b, false); GK.bad(); misses++; dizzy();
          f.say(right === 2 ? 'Look closely: both flowers grow on the very same mark. ' + pair[0].text + ' and ' + pair[1].text + ' are equal.' : 'Check the rail: numbers grow bigger as you go right. Which flower is further right?', 'bad');
          return;
        }
        stage = 'won'; GK.flash(b, true); GK.good(b); hop();
        var big = pair[right === 2 ? 0 : right], small = pair[right === 1 ? 0 : 1];
        f.say(right === 2 ? 'Right! ' + pair[0].text + ' = ' + pair[1].text + '. An extra zero at the end does not change a decimal.' : 'Right! ' + big.text + ' > ' + small.text + '. ' + tipFor(big, small), 'good');
        win();
      });
      ch.appendChild(b);
    });
    sc.askbox.appendChild(ch);
  }
  function tipFor(big, small) {
    var bt = Math.floor((big.u % 100) / 10), st = Math.floor((small.u % 100) / 10);
    if (bt !== st) return 'Compare tenths first: ' + bt + ' tenths beats ' + st + ' tenths.';
    return 'Same tenths, so compare hundredths: ' + (big.u % 10) + ' beats ' + (small.u % 10) + '.';
  }

  function sparkle(x) {
    if (REDUCED) return;
    for (var i = 0; i < 7; i++) {
      var s = svgEl('circle', { cx: x, cy: LY - 50, r: 5, fill: PETALS[i % PETALS.length], class: 'gk-dd-spark' });
      s.style.setProperty('--dx', (Math.cos(i * 0.9) * 60).toFixed(0) + 'px'); s.style.setProperty('--dy', (-30 - Math.sin(i * 1.3) * 40).toFixed(0) + 'px');
      sc.fx.appendChild(s); (function (n) { setTimeout(function () { n.remove(); }, 800); })(s);
    }
  }
  function hop() { sc.bea.classList.remove('hop', 'dizzy'); void sc.bea.getBBox(); sc.bea.classList.add('hop'); }
  function dizzy() { sc.bea.classList.remove('hop', 'dizzy'); void sc.bea.getBBox(); sc.bea.classList.add('dizzy'); GK.sfx.bad(); }
  function wake() {
    sc.bea.classList.remove('nap');
    clearTimeout(idleT); idleT = setTimeout(function () { if (stage === 'play') { sc.bea.classList.add('nap'); f.say('Bea is snoozing on the wind. Move her to wake her up!'); } }, 22000);
  }

  /* ---------- Rounds ---------- */
  function resetView() { view = { lo: home.lo, step: home.step, n: home.n }; stack = []; p = gapMode() ? 1 : 0; render(); trail(); }
  function compareView() {
    var a = Math.min(pair[0].u, pair[1].u), b = Math.max(pair[0].u, pair[1].u), lo = Math.floor(a / 10) * 10;
    if (b <= lo + 10 && b - a < 6) view = { lo: lo, step: 1, n: 10 }; else view = { lo: home.lo, step: home.step, n: home.n };
    stack = []; p = 0; render(); placeBea('now'); trail(); sc.band.setAttribute('opacity', '0');
  }
  function showGoal() {
    var g = cur();
    sc.goal.innerHTML = '';
    sc.goal.appendChild(GK.el('span', { class: 'gk-dd-gl', text: f.level === 'cmp' ? (pairIdx ? 'Now find' : 'First find') : 'Land Bea on' }));
    sc.goal.appendChild(GK.el('strong', { class: 'gk-dd-gn' + (g.style === 'word' ? ' w' : '') + (f.level === 'cmp' ? (pairIdx ? ' blue' : ' red') : ''), text: g.text }));
    if (f.level === 'cmp') sc.goal.appendChild(GK.el('span', { class: 'gk-dd-gl', text: pairIdx ? 'blue flower' : 'red flower' }));
    {
      var m = gapMode() ? 'Move Bea over the gap where ' + g.text + ' hides, then zoom in.' : 'Count the marks and land Bea on ' + g.text + '.';
      if (f.level === 'tenths') m = 'The rail goes from 0 to 1 in tenths. Count the marks and land on ' + g.text + '.';
      f.say(m);
    }
  }
  function round() {
    stage = 'play'; marks = []; pairIdx = 0;
    sc.ctl.hidden = false; sc.row.hidden = false; sc.askbox.hidden = true;
    if (f.level === 'cmp') pair = makePair(); else goal = makeGoal();
    resetView(); placeBea('now'); showGoal(); wake();
  }
  function begin() {
    done = 0; misses = 0; zooms = 0;
    var L = f.level;
    finest = L === 'tenths' ? 10 : 1;
    home = L === 'big' ? { lo: 0, step: 100, n: 5 } : { lo: 0, step: 10, n: 10 };
    view = { lo: home.lo, step: home.step, n: home.n }; stack = []; p = 1; marks = [];
    f.area.innerHTML = '';
    sc.goal = GK.el('p', { class: 'gk-dd-goal', 'aria-live': 'polite' }); f.area.appendChild(sc.goal);
    var wrap = GK.el('div', { class: 'gk-dd-world' }); wrap.innerHTML = sceneSvg(); f.area.appendChild(wrap);
    sc.svg = wrap.querySelector('svg');
    ['ticks', 'marks', 'labels', 'band', 'lens', 'drop', 'beapos', 'bea', 'fx', 'hit'].forEach(function (k) { sc[k] = sc.svg.querySelector('.gk-dd-' + k); });
    bx = bxT = X0;
    var dragging = false;
    function down(e) { if (stage !== 'play') return; e.preventDefault(); dragging = true; wake(); try { sc.svg.setPointerCapture(e.pointerId); } catch (er) {} pointerTo(e); }
    sc.hit.addEventListener('pointerdown', down); sc.beapos.addEventListener('pointerdown', down);
    sc.svg.addEventListener('pointermove', function (e) { if (dragging && stage === 'play') pointerTo(e); });
    sc.svg.addEventListener('pointerup', function () { dragging = false; });
    sc.svg.addEventListener('pointercancel', function () { dragging = false; });
    sc.svg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); }
    });
    sc.ctl = GK.el('div', { class: 'gk-dd-ctl' });
    var lb = GK.el('button', { type: 'button', class: 'gk-dd-arrow', 'aria-label': 'Move Bea left', text: '◀' }); lb.addEventListener('click', function () { move(-1); });
    var rb = GK.el('button', { type: 'button', class: 'gk-dd-arrow', 'aria-label': 'Move Bea right', text: '▶' }); rb.addEventListener('click', function () { move(1); });
    sc.act = GK.el('button', { type: 'button', class: 'gk-dd-act', text: '🌼 Land here' }); sc.act.addEventListener('click', act);
    sc.ctl.appendChild(lb); sc.ctl.appendChild(sc.act); sc.ctl.appendChild(rb);
    f.area.appendChild(sc.ctl);
    var row = GK.el('div', { class: 'gk-dd-row' });
    sc.out = GK.el('button', { type: 'button', class: 'gk-tool', text: '↩ Zoom out' }); sc.out.addEventListener('click', zoomOut);
    sc.trail = GK.el('span', { class: 'gk-dd-trail' });
    row.appendChild(sc.out); row.appendChild(sc.trail); f.area.appendChild(row); sc.row = row;
    sc.askbox = GK.el('div', { class: 'gk-dd-askbox' }); sc.askbox.hidden = true; f.area.appendChild(sc.askbox);
    f.progress(0, ROUNDS);
    round();
  }
  function end() {
    var lvl = LEVELS.filter(function (l) { return l.key === f.level; })[0].label.replace(/^\d /, '');
    GK.finish(f, {
      title: 'Bea’s garden is in bloom!',
      text: 'You planted 8 flowers on the ' + lvl + ' level' + (zooms ? ' and zoomed in ' + zooms + ' times' : '') + '. ' + (misses <= 3 ? 'Bea hardly ever got lost. Try the next level!' : 'Replay to see if Bea can land with fewer wrong turns.'),
      sheet: root.dataset.sheet, onReplay: begin,
    });
  }

  /* ---------- Test hook: one correct move ---------- */
  GK.solve = function () {
    if (stage === 'ask') { var right = pair[0].u === pair[1].u ? 2 : pair[0].u > pair[1].u ? 0 : 1; var b = sc.askbox.querySelector('[data-k="' + right + '"]'); if (b) b.click(); return; }
    if (stage !== 'play') return;
    var t = cur().u;
    if (t < view.lo || t > hi()) { zoomOut(); return; }
    if ((t - view.lo) % view.step === 0) p = 2 * (t - view.lo) / view.step;
    else p = 2 * Math.min(view.n - 1, Math.floor((t - view.lo) / view.step)) + 1;
    placeBea(); act();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: begin });
  begin();
})();
