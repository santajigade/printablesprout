/* Arlo's Rounding Hills: round to the nearest ten, hundred and thousand (ages 8 to 10).
   Find the right hill, stand Arlo the armadillo on the number, set his nest in the
   valley he will roll to, then watch him go. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var ROUNDS = 8, BASE = 342, VX0 = 120, VX1 = 680;
  var LEVELS = [
    { key: 'ten', label: '1 Nearest ten' },
    { key: 'hun', label: '2 Nearest hundred' },
    { key: 'tho', label: '3 Thousands and mix' },
    { key: 'rev', label: '4 Secret starts' },
  ];
  var THEME = {
    ten: { sky: ['#aee3ff', '#fdf6d8'], far: '#b9e29a', near: '#7cc65a', edge: '#4c9a35', soil: '#5fae45', berry: '#e2334f', bname: 'strawberries', pie: 'strawberry pie' },
    hun: { sky: ['#ffd9a0', '#ffeecb'], far: '#eaa271', near: '#dc8048', edge: '#a9552a', soil: '#c96c38', berry: '#f08a1d', bname: 'apricots', pie: 'apricot pie' },
    tho: { sky: ['#bcd8f5', '#eef7ff'], far: '#c9dcf0', near: '#f4faff', edge: '#8fb4d6', soil: '#d6e7f6', berry: '#3f5fd0', bname: 'blueberries', pie: 'blueberry pie' },
    rev: { sky: ['#2a2560', '#7a5aa8'], far: '#4a3f86', near: '#3f8a78', edge: '#235c50', soil: '#317567', berry: '#b04ad8', bname: 'moon plums', pie: 'moon plum pie' },
  };
  var UNAME = { 10: 'ten', 100: 'hundred', 1000: 'thousand' };
  var DNAME = { 10: 'ones', 100: 'tens', 1000: 'hundreds' };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var f, sc = {}, th, done, misses, stage, task, U, t, k, p, view, nest, showMid, arlo, tok = 0, idleT, last;

  function R(a, b) { return GK.rand(a, b); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function rnd(v, u) { return Math.floor(v / u + 0.5) * u; }
  function rev() { return f.level === 'rev'; }
  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 1100) : ms); }

  /* ---------- Numbers for each round ---------- */
  function makeTask() {
    var L = f.level, n;
    if (L === 'ten') {
      n = [function () { return 10 * R(2, 8) + R(1, 4); }, function () { return 10 * R(2, 8) + R(6, 9); }, function () { return 10 * R(2, 8) + 5; }, function () { return R(96, 99); },
        function () { return 100 * R(1, 9) + 10 * R(1, 8) + R(6, 9); }, function () { return 100 * R(1, 9) + R(1, 4); }, function () { return 100 * R(1, 9) + 10 * R(1, 8) + 5; }, function () { return 100 * R(1, 8) + R(95, 99); }][done]();
      return { t: n, u: 10 };
    }
    if (L === 'hun') {
      n = [function () { return 100 * R(2, 8) + R(61, 89); }, function () { return 100 * R(2, 8) + R(12, 38); }, function () { return 100 * R(2, 8) + 50; }, function () { return 100 * R(2, 8) + R(46, 49); },
        function () { return 100 * R(1, 8) + R(2, 9); }, function () { return 900 + R(62, 97); }, function () { return 1000 * R(1, 4) + 100 * R(1, 8) + R(54, 88); }, function () { return 1000 * R(1, 7) + 900 + R(71, 96); }][done]();
      return { t: n, u: 100 };
    }
    if (L === 'tho') {
      if (done === 2) return { t: last, u: 100, same: true };
      if (done === 7) return { t: last, u: 100, same: true };
      n = [function () { return 1000 * R(2, 8) + R(612, 889); }, function () { return 1000 * R(2, 8) + R(461, 489); }, 0, function () { return 1000 * R(2, 8) + 500; },
        function () { return 1000 * R(2, 8) + 100 * R(1, 8) + R(95, 99); }, function () { return 9000 + R(610, 940); }, function () { return 1000 * R(12, 48) + R(120, 440); }][done]();
      if (n % 100 === 0 && done !== 3) n += 7;
      last = n;
      return { t: n, u: done === 4 ? 10 : 1000 };
    }
    return secret();
  }
  function digitSum(n) { return String(n).split('').reduce(function (a, c) { return a + +c; }, 0); }
  function secret() {
    var u = [10, 10, 100, 10, 10, 100, 10, 100][done], V = u === 10 ? 10 * R(12, 88) : 100 * R(3, 8);
    if (u === 10 && V % 100 === 0) V += 30;
    var o = { u: u, V: V };
    if (done === 0 || done === 2) { o.clue = 'the smallest whole number that rounds to ' + fmt(V); o.ok = function (v) { return v === V - u / 2; }; o.tip = 'Can he start lower and still roll home?'; }
    else if (done === 1) { o.clue = 'the biggest whole number that rounds to ' + fmt(V); o.ok = function (v) { return v === V + 4; }; o.tip = 'Can he start higher and still roll home?'; }
    else if (done === 3) { o.clue = 'an odd number smaller than ' + V; o.ok = function (v) { return v < V && v % 2 === 1; }; o.tip = 'The start must be odd and smaller than ' + V + '.'; }
    else if (done === 4) {
      var c = []; for (var v = V - 5; v < V + 5; v++) if (v !== V) c.push(v);
      c = c.filter(function (x) { for (var y = V - 5; y < V + 5; y++) if (y !== x && digitSum(y) === digitSum(x)) return false; return true; });
      if (!c.length) return secret();
      var S = digitSum(GK.pick(c));
      o.clue = 'a number whose digits add up to ' + S; o.ok = function (v) { return digitSum(v) === S; }; o.sum = true;
    } else if (done === 5) { o.clue = 'the biggest number that ends in 0 and rounds to ' + fmt(V); o.ok = function (v) { return v === V + 40; }; o.tip = 'Can he start higher and still roll home?'; }
    else if (done === 6) { o.clue = 'a number you say when you count by fives, but not ' + V; o.ok = function (v) { return v % 5 === 0 && v !== V; }; o.tip = 'When you count by fives, each number ends in 0 or 5.'; }
    else { o.clue = 'a number with 8 in the tens place'; o.ok = function (v) { return Math.floor(v / 10) % 10 === 8; }; o.tip = 'Look at the tens digit of the number Arlo stands on.'; }
    return o;
  }

  /* ---------- Hills: height of the land at any value ---------- */
  function pxU() { return (VX1 - VX0) / (view.hi - view.lo) * U; }
  function xOf(v) { return VX0 + (v - view.lo) / (view.hi - view.lo) * (VX1 - VX0); }
  function hOf(v) { return view.H * (1 - Math.cos(2 * Math.PI * v / U)) / 2; }
  function slope(v) { return view.H * Math.PI / pxU() * Math.sin(2 * Math.PI * v / U); }
  function berry(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + th.berry + '" stroke="rgba(0,0,0,.35)" stroke-width="2"/><circle cx="' + (x - r * .35) + '" cy="' + (y - r * .35) + '" r="' + r * .25 + '" fill="#fff" opacity=".8"/><path d="M' + x + ' ' + (y - r) + ' q4 -8 11 -7 q-2 8 -11 7Z" fill="#4c9a35"/>'; }

  function draw() {
    var d = 'M-10 460', e = '', x, v, w = view.hi - view.lo;
    for (x = -10; x <= 810; x += 10) { v = view.lo + (x - VX0) / (VX1 - VX0) * w; var y = (BASE - hOf(v)).toFixed(1); d += ' L' + x + ' ' + y; e += (e ? ' L' : 'M') + x + ' ' + y; }
    sc.land.setAttribute('d', d + ' L810 460Z'); sc.edge.setAttribute('d', e);
    var step = U / 10, out = '', signs = '', a = Math.ceil((view.lo - w * .25) / step) * step, b = view.hi + w * .25, small = view.wide;
    if (!small) for (v = a; v <= b; v += step) {
      if (v < 0) continue;
      var tx = xOf(v), ty = BASE - hOf(v), isV = v % U === 0, isM = v % (U / 2) === 0;
      if (tx < -5 || tx > 805 || isV) continue;
      if (isM) out += '<path d="M' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' v34" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' v34" stroke="#c2541b" stroke-width="4" stroke-linecap="round"/>' +
        (showMid ? '<text x="' + tx.toFixed(1) + '" y="' + (ty + 70).toFixed(1) + '" class="gk-rh-num mid">' + fmt(v) + '</text>' : '');
      else out += '<path d="M' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' v20" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".95"/>';
    }
    for (v = Math.ceil(a / U) * U; v <= b; v += U) {
      if (v < 0) continue;
      var s = xOf(v), txt = fmt(v), W = Math.max(66, txt.length * 20 + 24);
      if (s < -60 || s > 860) continue;
      signs += '<g transform="translate(' + s.toFixed(1) + ' ' + (BASE + 12) + ')"><path d="M0 0 V56" stroke="#6a4520" stroke-width="9"/><rect x="' + -W / 2 + '" y="12" width="' + W + '" height="46" rx="9" fill="#f1c98c" stroke="#6a4520" stroke-width="4"/><text x="0" y="46" text-anchor="middle" font-size="33" font-weight="800" fill="#3a2410">' + txt + '</text></g>';
    }
    sc.ticks.innerHTML = out; sc.signs.innerHTML = signs;
    var n = '';
    if (nest != null) n = '<g transform="translate(' + xOf(nest).toFixed(1) + ' ' + BASE + ')"><g class="' + (sc.fresh ? 'gk-rh-drop' : '') + '"><path d="M-46 -22 Q0 -4 46 -22 Q44 13 0 13 Q-44 13 -46 -22Z" fill="#c08a4a" stroke="#6a4520" stroke-width="3.5"/><path d="M-50 -22 l22 7 M50 -23 l-22 8 M-32 -6 l18 9 M-8 -7 l20 7 M14 6 l20 -11" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/><g class="gk-rh-nb">' + berry(30, -26, 11) + '</g></g></g>';
    sc.nest.innerHTML = n; sc.fresh = false;
    if (view.wide) {
      var c0 = xOf(k * U), c1 = xOf((k + 1) * U);
      sc.glow.setAttribute('x', c0); sc.glow.setAttribute('width', Math.max(0, c1 - c0)); sc.glow.setAttribute('opacity', '.4');
    } else sc.glow.setAttribute('opacity', '0');
    place();
  }

  /* ---------- Arlo ---------- */
  function arloSvg() {
    return '<g class="gk-rh-walk"><path d="M-36 -10 Q-56 -8 -60 -20" fill="none" stroke="#a65d42" stroke-width="7" stroke-linecap="round"/>' +
      '<g fill="#e9b48e" stroke="#6b3a28" stroke-width="2.5"><rect x="-26" y="-10" width="13" height="13" rx="5"/><rect x="8" y="-10" width="13" height="13" rx="5"/></g>' +
      '<g class="gk-rh-head"><path d="M32 -46 Q26 -72 38 -70 Q46 -60 42 -44Z M46 -44 Q48 -70 58 -64 Q62 -52 54 -40Z" fill="#f4b9a4" stroke="#6b3a28" stroke-width="2.5"/>' +
      '<path d="M26 -30 Q30 -50 50 -47 Q64 -40 72 -24 Q74 -17 64 -17 Q46 -10 32 -16Z" fill="#f3cba6" stroke="#6b3a28" stroke-width="3"/><circle cx="71" cy="-22" r="4.5" fill="#6b3a28"/>' +
      '<circle class="gk-rh-eye" cx="50" cy="-33" r="4.5" fill="#2a1a12"/><circle class="gk-rh-eye" cx="51.500" cy="-34.500" r="1.500" fill="#fff"/><path class="gk-rh-shut" d="M44 -33 q6 5 12 0" fill="none" stroke="#2a1a12" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="42" cy="-23" r="4.500" fill="#f29a8a" opacity=".8"/><path d="M50 -20 Q57 -15 63 -21" fill="none" stroke="#6b3a28" stroke-width="2.500" stroke-linecap="round"/></g>' +
      '<path d="M-42 -6 Q-44 -56 -4 -58 Q36 -56 36 -6Z" fill="#d98263" stroke="#6b3a28" stroke-width="3.500" stroke-linejoin="round"/>' +
      '<path d="M-20 -53 Q-28 -30 -25 -7 M-5 -57 Q-10 -30 -8 -7 M11 -55 Q12 -30 10 -7" fill="none" stroke="#a65046" stroke-width="4"/><path d="M-34 -30 Q-28 -46 -16 -50" fill="none" stroke="#f3b59b" stroke-width="4" stroke-linecap="round"/>' +
      '<text class="gk-rh-zz" x="58" y="-62" font-size="24" font-weight="800" fill="#6a5a8a" stroke="#fff" stroke-width="4" paint-order="stroke">z z</text></g>' +
      '<g class="gk-rh-ball"><circle r="30" fill="#d98263" stroke="#6b3a28" stroke-width="3.500"/><path d="M-20 -21 Q-4 0 -20 21 M-4 -29 Q12 0 -4 29 M12 -27 Q26 0 12 27" fill="none" stroke="#a65046" stroke-width="4"/>' +
      '<path d="M-29 -6 Q-30 -26 -12 -22 Q-2 -10 -10 6 Q-22 12 -29 -6Z" fill="#f3cba6" stroke="#6b3a28" stroke-width="2.500"/><path d="M-24 -7 q4 4 8 0" fill="none" stroke="#2a1a12" stroke-width="2.500" stroke-linecap="round"/><path d="M-20 3 q4 3 7 -1" fill="none" stroke="#6b3a28" stroke-width="2"/></g>';
  }
  function place() {
    var v = arlo.v, x = xOf(v), y = BASE - hOf(v), m = slope(v), ang = -Math.atan(m) * 180 / Math.PI;
    if (arlo.ball) {
      var n = Math.sqrt(1 + m * m), cx = x - 30 * m / n, cy = y - 30 / n;
      sc.arlo.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + arlo.rot.toFixed(1) + ')');
    } else sc.arlo.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (y + 2).toFixed(1) + ') rotate(' + Math.max(-38, Math.min(38, ang)).toFixed(1) + ')' + (view.wide ? ' scale(.8)' : rev() ? ' scale(.74)' : ''));
    sc.arlo.classList.toggle('ball', !!arlo.ball);
    var tag = stage === 'hill' || stage === 'place' || stage === 'nest' || stage === 'busy' && !arlo.ball;
    sc.tag.setAttribute('opacity', tag ? 1 : 0);
    sc.tag.setAttribute('transform', 'translate(' + Math.max(80, Math.min(720, x)).toFixed(1) + ' ' + Math.max(30, y - (rev() ? 86 : 104) - Math.max(0, Math.min(.8, m)) * 38).toFixed(1) + ')');
    var s = rev() ? fmt(v) : fmt(t); if (sc.tagT.textContent !== s) { sc.tagT.textContent = s; var w = s.length * 21 + 28; sc.tagR.setAttribute('x', -w / 2); sc.tagR.setAttribute('width', w); }
  }
  function mood(c) { ['hop', 'dizzy', 'nap', 'teeter'].forEach(function (x) { sc.body.classList.remove(x); }); if (c) { void sc.body.getBBox(); sc.body.classList.add(c); } }
  function wake() { if (sc.body.classList.contains('nap')) mood(''); clearTimeout(idleT); var my = tok; idleT = setTimeout(function () { if (my === tok && stage !== 'busy' && sc.body.isConnected) mood('nap'); }, 20000); }

  /* ---------- Scene ---------- */
  function backdrop() {
    var L = f.level, o = '', i;
    if (L === 'ten') o = '<circle cx="700" cy="70" r="36" fill="#ffd84a"/><circle cx="700" cy="70" r="50" fill="#ffd84a" opacity=".3"/><g class="gk-rh-cloud" fill="#fff"><ellipse cx="420" cy="58" rx="50" ry="17"/><ellipse cx="444" cy="44" rx="30" ry="20"/></g><path d="M0 250 Q160 160 330 236 T640 200 T800 236 V450 H0Z" fill="' + th.far + '"/><g fill="#8fcf72"><circle cx="90" cy="206" r="26"/><circle cx="590" cy="196" r="22"/><circle cx="624" cy="204" r="18"/></g>';
    if (L === 'hun') o = '<circle cx="640" cy="92" r="44" fill="#fff2b8"/><path d="M0 250 H70 L90 150 H200 L222 250 H470 L486 184 H590 L612 250 H800 V450 H0Z" fill="' + th.far + '"/><path d="M84 180 H206 M480 208 H598" stroke="#d98a58" stroke-width="7"/><g class="gk-rh-cloud" fill="#fff" opacity=".8"><ellipse cx="380" cy="60" rx="54" ry="13"/></g><g fill="none" stroke="#5f9a4a" stroke-width="15" stroke-linecap="round"><path d="M700 262 V170 M700 224 H676 V200 M700 212 H726 V184"/></g>';
    if (L === 'tho') { o = '<path d="M-20 290 L130 110 L250 240 L380 90 L540 250 L680 120 L820 270 V450 H-20Z" fill="#9dbbdc"/><path d="M130 110 L98 150 L122 142 L140 156 L166 149Z M380 90 L344 132 L370 124 L392 142 L416 126Z M680 120 L648 152 L674 146 L692 158 L716 148Z" fill="#fff"/><path d="M0 280 Q200 220 420 270 T800 250 V450 H0Z" fill="' + th.far + '"/>'; for (i = 0; i < 22; i++) o += '<circle class="gk-rh-snow" style="animation-delay:-' + (i * .37).toFixed(2) + 's" cx="' + (i * 97 % 800) + '" cy="' + (i * 53 % 200) + '" r="' + (2 + i % 3) + '" fill="#fff"/>'; }
    if (L === 'rev') { o = '<circle cx="690" cy="76" r="38" fill="#fff3c4"/><circle cx="704" cy="68" r="32" fill="#463a86"/>'; for (i = 0; i < 30; i++) o += '<circle cx="' + (i * 137 % 800) + '" cy="' + (i * 71 % 190) + '" r="' + (1.5 + i % 3 * .7) + '" fill="#fff" opacity=".85"/>'; o += '<path d="M0 270 Q180 170 360 250 T800 210 V450 H0Z" fill="' + th.far + '"/>'; for (i = 0; i < 7; i++) o += '<circle class="gk-rh-fly" style="animation-delay:-' + i * .5 + 's" cx="' + (60 + i * 112) + '" cy="' + (190 + i * 37 % 60) + '" r="5" fill="#ffe66a"/>'; }
    return o;
  }
  function slot(i) { return [[-42, 0], [-14, -8], [14, -8], [42, 0], [-28, 10], [0, 12], [28, 10], [0, 2]][i]; }
  function scene() {
    return '<svg class="gk-rh-scene" viewBox="0 0 800 430" tabindex="0" role="application" aria-label="Rolling hills. Every valley has a number sign. Arlo the armadillo stands on a hill. Use the left and right arrow keys, then Enter.">' +
      '<defs><linearGradient id="rhSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + th.sky[0] + '"/><stop offset="1" stop-color="' + th.sky[1] + '"/></linearGradient><linearGradient id="rhLand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + th.near + '"/><stop offset="1" stop-color="' + th.soil + '"/></linearGradient></defs>' +
      '<rect width="800" height="430" fill="url(#rhSky)"/>' + backdrop() +
      '<rect class="gk-rh-glow" y="0" height="430" fill="#fff6b0" opacity="0"/>' +
      '<path class="gk-rh-land" fill="url(#rhLand)"/><path class="gk-rh-edge" fill="none" stroke="' + th.edge + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g class="gk-rh-ticks"></g><g class="gk-rh-signs"></g>' +
      '<g class="gk-rh-pie" transform="translate(88 56)"><ellipse cx="0" cy="12" rx="78" ry="30" fill="#c9ced8" stroke="#6a7080" stroke-width="3"/><ellipse cx="0" cy="4" rx="68" ry="25" fill="#f0bd72" stroke="#94602a" stroke-width="3.500"/><ellipse cx="0" cy="3" rx="56" ry="18" fill="#ffe7bd"/><g class="gk-rh-fill"></g></g>' +
      '<g class="gk-rh-wind" opacity="0"><path d="M0 0 h54 q16 0 16 -12 t-15 -10 M8 14 h72 q14 0 14 11 t-13 9 M-8 28 h40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>' +
      '<g class="gk-rh-arlo"><g class="gk-rh-body">' + arloSvg() + '</g></g><g class="gk-rh-nest"></g>' +
      '<g class="gk-rh-tag"><path d="M-9 20 L0 34 L9 20Z" fill="#c2541b"/><rect class="gk-rh-tagr" x="-50" y="-22" width="100" height="44" rx="14" fill="#fff" stroke="#c2541b" stroke-width="4"/><text class="gk-rh-tagt" y="12" text-anchor="middle" font-size="34" font-weight="800" fill="#7a2f0c"></text></g><g class="gk-rh-fx"></g></svg>';
  }

  /* ---------- Rolling ---------- */
  function rollFrom(v0, dir, cb) {
    stage = 'busy'; arlo.ball = true; arlo.rot = 0;
    var W = pxU(), x = v0 / U * W, v = dir * 1.1, goal = (dir > 0 ? Math.ceil(v0 / U) : Math.floor(v0 / U)) * W, t0 = performance.now(), prev = t0, acc = 0, my = tok;
    if (REDUCED) { arlo.v = goal / W * U; place(); setTimeout(function () { if (my === tok) cb(arlo.v); }, 300); return; }
    GK.sfx.vroom();
    (function fr(now) {
      if (my !== tok) return;
      acc = Math.min(acc + (now - prev), 60); prev = now;
      while (acc >= 16) {
        acc -= 16; var m = view.H * Math.PI / W * Math.sin(2 * Math.PI * x / W);
        v = (v - .42 * m / (1 + m * m)) * .972; x += v; arlo.rot += v * 1.9;
      }
      var el = now - t0;
      if (el > 2600) { x += (goal - x) * .2; }
      arlo.v = x / W * U; place();
      if ((el > 700 && Math.abs(v) < .25 && Math.abs(goal - x) < 5) || el > 3200) { arlo.v = goal / W * U; place(); cb(arlo.v); } else requestAnimationFrame(fr);
    })(t0);
  }
  function letGo(v, cb) {
    stage = 'busy'; mood(''); var c = Math.floor(v / U) * U + U / 2, mid = v === c;
    sc.act.disabled = true;
    if (v % U === 0) { arlo.ball = true; arlo.rot = 0; place(); later(function () { cb(v); }, 500); return; }
    if (!mid) { arlo.ball = true; arlo.rot = 0; place(); GK.sfx.pop(); later(function () { rollFrom(v, v > c ? 1 : -1, cb); }, 250); return; }
    f.say('Exactly halfway! Arlo teeters on the top... here comes the breeze!');
    arlo.ball = true; arlo.rot = 0; place(); mood('teeter');
    sc.wind.setAttribute('transform', 'translate(' + (xOf(v) - 170) + ' ' + (BASE - view.H - 56) + ')'); sc.wind.classList.remove('blow'); void sc.wind.getBBox(); sc.wind.classList.add('blow'); GK.sfx.flip();
    later(function () { mood(''); rollFrom(v, 1, cb); }, 1300);
  }
  function walkBack(v, cb) {
    var from = arlo.v, t0 = performance.now(), my = tok; arlo.ball = false;
    if (REDUCED) { arlo.v = v; draw(); cb(); return; }
    (function fr(now) { if (my !== tok) return; var q = Math.max(0, Math.min(1, (now - t0) / 700)); arlo.v = from + (v - from) * q; place(); if (q < 1) requestAnimationFrame(fr); else cb(); })(t0);
  }
  function splash(x) {
    if (REDUCED) return; var o = '';
    for (var i = 0; i < 9; i++) o += '<circle class="gk-rh-mud" style="--dx:' + (i - 4) * 17 + 'px;--dy:-' + (40 + i * 29 % 50) + 'px" cx="' + x + '" cy="' + (BASE - 6) + '" r="' + (5 + i % 3 * 2) + '" fill="#7a5232"/>';
    sc.fx.innerHTML = o; later(function () { sc.fx.innerHTML = ''; }, 900);
  }
  function why() {
    var d = Math.floor(t / (U / 10)) % 10, up = rnd(t, U);
    return 'The ' + DNAME[U] + ' digit is ' + d + (d >= 5 ? ', which is 5 or more, so ' : ', which is less than 5, so ') + fmt(t) + ' rounds ' + (d >= 5 ? 'up' : 'down') + ' to ' + fmt(up) + '.';
  }

  /* ---------- Actions ---------- */
  function valP() { return rev() ? view.lo + p * U / 10 : k * U + p * U / 20; }
  function setP(q) {
    q = Math.max(0, Math.min(20, q));
    if (!rev() && U === 10 && q % 2) q += q < p ? -1 : 1;
    if (q !== p) { p = q; GK.sfx.tap(); }
    arlo.v = valP(); place();
  }
  function glide(nv, cb) {
    var a = { lo: view.lo, hi: view.hi, H: view.H }, av = arlo.v, t0 = performance.now(), my = tok, dur = REDUCED ? 1 : nv.wide && view.wide ? 260 : 650, toV = nv.v; stage = 'busy';
    (function fr(now) {
      if (my !== tok) return;
      var q = Math.max(0, Math.min(1, (now - t0) / dur)), e = q * q * (3 - 2 * q);
      view = { lo: a.lo + (nv.lo - a.lo) * e, hi: a.hi + (nv.hi - a.hi) * e, H: a.H + (nv.H - a.H) * e, wide: nv.wide };
      arlo.v = av + (toV - av) * e; draw();
      if (q < 1) requestAnimationFrame(fr); else cb();
    })(t0);
  }
  function wideView() { return { lo: (k - 1) * U, hi: (k + 2) * U, H: 120, wide: true, v: k * U + U / 2 }; }
  function move(dir) {
    wake();
    if (stage === 'hill') { if (k + dir < 0) return; k += dir; GK.sfx.flip(); glide(wideView(), function () { stage = 'hill'; place(); }); }
    else if (stage === 'place') setP(p + dir * (!rev() && U === 10 ? 2 : 1));
    else if (stage === 'nest') putNest(dir);
  }
  function act() {
    wake();
    if (stage === 'hill') return checkHill();
    if (stage === 'place') return rev() ? tryStart() : checkPlace();
  }
  function no(m) { misses++; mood('dizzy'); GK.bad(); f.say(m, 'bad'); }
  function checkHill() {
    var lo = k * U, hi = lo + U;
    if (t < lo || t > hi) return no('This hill goes from ' + fmt(lo) + ' to ' + fmt(hi) + '. ' + fmt(t) + ' is ' + (t < lo ? 'smaller, so look left.' : 'bigger, so look right.'));
    GK.good(sc.act); f.say('Yes! ' + fmt(t) + ' is between ' + fmt(lo) + ' and ' + fmt(hi) + '. Zooming in...', 'good');
    glide({ lo: lo, hi: hi, H: 180, v: lo }, function () { toPlace(); });
  }
  function toPlace() {
    stage = 'place'; p = 0; arlo.v = valP(); draw(); ui();
    f.say('The white marks count by ' + DNAME[U] + '. ' + (U === 10 ? 'Walk Arlo to ' + fmt(t) + '.' : 'Walk Arlo to about where ' + fmt(t) + ' is. He can stand between marks.'));
  }
  function rightP() { var s = (t - k * U) / (U / 10); return s === Math.floor(s) ? s * 2 : Math.floor(s) * 2 + 1; }
  function checkPlace() {
    var rp = rightP(), side = function (q) { return q < 10 ? -1 : q > 10 ? 1 : 0; };
    if (U === 10 ? p !== rp : Math.abs(p - rp) > 1 || side(p) !== side(rp)) {
      showMid = true; draw();
      var v = valP();
      return no((p % 2 && U > 10 ? 'Arlo is between ' + fmt(v - U / 20) + ' and ' + fmt(v + U / 20) : 'Arlo is standing on ' + fmt(v)) + '. The orange post is ' + fmt(k * U + U / 2) + '. Walk him ' + (p < rp ? 'right' : 'left') + ' to reach ' + fmt(t) + '.');
    }
    GK.good(sc.act); stage = 'busy'; mood('hop');
    p = rp; arlo.v = t; draw(); stage = 'nest'; ui(); place();
    f.say('Good spot! Now set the nest. Which valley will Arlo roll into?', 'good');
  }
  function putNest(dir) {
    if (stage !== 'nest') return; wake();
    var target = rnd(t, U), side = dir < 0 ? k * U : (k + 1) * U;
    nest = side; sc.fresh = true; stage = 'busy'; draw(); GK.sfx.pop(); ui();
    later(function () {
      letGo(t, function (v) {
        if (v === nest) return home(why());
        misses++; splash(xOf(v)); GK.sfx.bad(); showMid = true;
        f.say('Splat! Arlo rolled to ' + fmt(target) + ' and missed the nest. ' + why(), 'bad');
        later(function () { nest = null; draw(); walkBack(t, function () { mood('dizzy'); stage = 'nest'; draw(); ui(); }); }, 2300);
      });
    }, 550);
  }
  function tryStart() {
    var v = valP(), V = task.V, r = rnd(v, U);
    ui();
    letGo(v, function (e) {
      if (r === V && task.ok(v)) return home(fmt(v) + ' rounds to ' + fmt(V) + ' and fits the clue.' + (done === 0 || done === 2 ? ' Halfway rolls up, so it is the lowest start.' : done === 1 ? ' One more would be halfway, and he would roll away.' : ''));
      misses++; GK.sfx.bad(); if (e !== V) splash(xOf(e));
      f.say(e !== V ? fmt(v) + ' rounds to ' + fmt(r) + ', not ' + fmt(V) + '. ' + (v < V ? 'Start higher.' : 'Start lower.') : fmt(v) + ' does roll to ' + fmt(V) + ', but it does not fit the clue. ' + (task.sum ? 'Its digits add up to ' + digitSum(v) + '.' : task.tip), 'bad');
      later(function () { walkBack(v, function () { stage = 'place'; draw(); ui(); }); }, 2300);
    });
  }
  function home(text) {
    stage = 'won'; GK.good(sc.act); f.say('Home! ' + text, 'good');
    later(function () { arlo.ball = false; place(); mood('hop'); }, 250);
    var nb = sc.nest.querySelector('.gk-rh-nb'); if (nb) nb.style.display = 'none';
    var s = slot(done), fx = xOf(rev() ? task.V : nest) + 30, fy = BASE - 26, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), i = done;
    g.innerHTML = berry(0, 0, 11); sc.fx.appendChild(g);
    var t0 = performance.now(), my = tok, tx = 88 + s[0], ty = 56 + s[1];
    (function fr(now) {
      if (my !== tok) return; var q = REDUCED ? 1 : Math.max(0, Math.min(1, (now - t0) / 900));
      g.setAttribute('transform', 'translate(' + (fx + (tx - fx) * q) + ' ' + (fy + (ty - fy) * q - Math.sin(q * Math.PI) * 60) + ')');
      if (q < 1) requestAnimationFrame(fr); else { g.remove(); GK.sfx.coin(); pie(i + 1); }
    })(t0);
    done++; f.progress(done, ROUNDS);
    later(function () { if (done >= ROUNDS) end(); else round(); }, 3400);
  }
  function pie(n) { var o = ''; for (var i = 0; i < n; i++) { var s = slot(i); o += berry(s[0], s[1], 10); } sc.fill.innerHTML = o; }

  /* ---------- Controls ---------- */
  function ui() {
    var order = rev() ? [['place', 'Pick a start'], ['x', 'Let go']] : f.level === 'ten' ? [['place', 'Walk to the number'], ['nest', 'Set the nest']] : [['hill', 'Find the hill'], ['place', 'Walk to the number'], ['nest', 'Set the nest']];
    sc.steps.innerHTML = ''; order.forEach(function (o, i) { sc.steps.appendChild(GK.el('span', { class: 'gk-rh-step' + (o[0] === stage ? ' on' : ''), text: (i + 1) + ' ' + o[1] })); });
    var ns = stage === 'nest';
    sc.act.style.display = ns ? 'none' : ''; sc.act.disabled = stage === 'busy';
    sc.act.textContent = stage === 'hill' ? '🔍 This hill!' : rev() ? '🌀 Let go!' : '🐾 Stand here';
    sc.lb.textContent = ns ? '⬅ ' + fmt(k * U) : '◀'; sc.rb.textContent = ns ? fmt((k + 1) * U) + ' ➡' : '▶';
    sc.lb.setAttribute('aria-label', ns ? 'Put the nest at ' + k * U : stage === 'hill' ? 'Previous hill' : 'Walk left'); sc.rb.setAttribute('aria-label', ns ? 'Put the nest at ' + (k + 1) * U : stage === 'hill' ? 'Next hill' : 'Walk right');
    sc.lb.classList.toggle('nest', ns); sc.rb.classList.toggle('nest', ns);
  }
  function card() {
    sc.card.innerHTML = '';
    var add = function (c, s) { sc.card.appendChild(GK.el(c ? 'strong' : 'span', { class: c || '', text: s })); };
    if (rev()) { add('', 'Rounded to the nearest ' + UNAME[U] + ', Arlo lands on'); add('n', fmt(task.V)); add('clue', 'Clue: he started on ' + task.clue + '.'); }
    else { add('', task.same ? 'Same number! Now round' : 'Round'); add('n', fmt(t)); add('', 'to the nearest'); add('u', UNAME[U]); }
  }

  /* ---------- Rounds ---------- */
  function round() {
    tok++; task = makeTask(); U = task.u; nest = null; mood(''); sc.fx.innerHTML = ''; sc.act.disabled = false;
    if (rev()) {
      showMid = false; view = { lo: task.V - U, hi: task.V + U, H: 140 }; nest = task.V; p = 10 + (Math.random() < .5 ? -8 : 8); arlo = { v: valP(), rot: 0 }; stage = 'place'; sc.fresh = true;
      draw(); card(); ui(); f.say(U === 10 ? 'Walk Arlo along the hills, then let go. Will he roll home to ' + fmt(task.V) + '?' : 'Now the marks count by tens. Walk Arlo to his start, then let go.');
    } else {
      t = task.t; showMid = f.level === 'ten' && done < 3; var K = Math.floor(t / U);
      if (f.level === 'ten') { k = K; view = { lo: k * U, hi: (k + 1) * U, H: 180 }; arlo = { v: k * U, rot: 0 }; stage = 'place'; toPlace(); }
      else {
        k = Math.max(0, K + GK.pick([-3, -2, 2, 3])); if (k === K) k = K + 2;
        var w = wideView(); view = w; arlo = { v: w.v, rot: 0 }; stage = 'hill'; draw(); ui();
        f.say('Scroll to the hill where ' + fmt(t) + ' belongs. Which two ' + UNAME[U] + 's is it between?');
      }
      card();
    }
    wake();
  }
  function begin() {
    tok++; done = 0; misses = 0; th = THEME[f.level]; f.area.innerHTML = '';
    sc.card = GK.el('p', { class: 'gk-rh-card', 'aria-live': 'polite' }); f.area.appendChild(sc.card);
    var w = GK.el('div', { class: 'gk-rh-world', html: scene() }); f.area.appendChild(w); sc.svg = w.firstChild;
    ['land', 'edge', 'ticks', 'signs', 'nest', 'arlo', 'body', 'tag', 'fx', 'fill', 'wind', 'glow'].forEach(function (q) { sc[q] = sc.svg.querySelector('.gk-rh-' + q); });
    sc.tagR = sc.svg.querySelector('.gk-rh-tagr'); sc.tagT = sc.svg.querySelector('.gk-rh-tagt');
    sc.steps = GK.el('div', { class: 'gk-rh-steps' });
    var c = GK.el('div', { class: 'gk-rh-ctl' });
    sc.lb = GK.el('button', { type: 'button', class: 'gk-rh-arrow', onclick: function () { move(-1); } });
    sc.act = GK.el('button', { type: 'button', class: 'gk-rh-act', onclick: act });
    sc.rb = GK.el('button', { type: 'button', class: 'gk-rh-arrow', onclick: function () { move(1); } });
    c.appendChild(sc.lb); c.appendChild(sc.act); c.appendChild(sc.rb); f.area.appendChild(sc.steps); f.area.appendChild(c);
    var drag = false, sx = 0;
    function X(e) { var r = sc.svg.getBoundingClientRect(); return (e.clientX - r.left) * 800 / r.width; }
    function follow(e) { if (stage !== 'place') return; var q = (X(e) - VX0) / (VX1 - VX0) * 20; setP(!rev() && U === 10 ? Math.round(q / 2) * 2 : Math.round(q)); }
    sc.svg.addEventListener('pointerdown', function (e) {
      if (stage === 'busy' || stage === 'won') return;
      wake(); sx = X(e); drag = true; try { sc.svg.setPointerCapture(e.pointerId); } catch (er) {}
      if (stage === 'place') { e.preventDefault(); follow(e); }
    });
    sc.svg.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (stage === 'place') follow(e);
      else if (stage === 'hill') { var dx = X(e) - sx; if (Math.abs(dx) > 120) { sx += dx > 0 ? 120 : -120; move(dx > 0 ? -1 : 1); } }
    });
    sc.svg.addEventListener('pointerup', function (e) { if (drag && stage === 'nest' && Math.abs(X(e) - 400) > 110) putNest(X(e) < 400 ? -1 : 1); drag = false; });
    sc.svg.addEventListener('pointercancel', function () { drag = false; });
    sc.svg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); }
    });
    f.progress(0, ROUNDS); round();
  }
  function end() {
    tok++; clearTimeout(idleT);
    var bs = ''; for (var i = 0; i < 8; i++) { var s = slot(i); bs += berry(s[0], s[1], 10); }
    GK.finish(f, {
      title: 'Arlo’s ' + th.pie + ' is ready!',
      text: 'You brought him home 8 times and filled the pie with 8 ' + th.bname + '. ' + (misses <= 3 ? (rev() ? 'You think like a real mathematician!' : 'Hardly any splats! Try the next level!') : 'Play again and see if Arlo can stay out of the mud.'),
      sheet: root.dataset.sheet, onReplay: begin,
    });
    f.area.querySelector('.gk-end').prepend(GK.el('div', { class: 'gk-rh-endpic', html: '<svg viewBox="0 0 340 130" aria-hidden="true"><g transform="translate(110 78) scale(1.200)"><ellipse cx="0" cy="12" rx="78" ry="30" fill="#c9ced8" stroke="#6a7080" stroke-width="3"/><ellipse cx="0" cy="4" rx="68" ry="25" fill="#f0bd72" stroke="#94602a" stroke-width="3.500"/><ellipse cx="0" cy="3" rx="56" ry="18" fill="#ffe7bd"/>' + bs + '</g><g class="gk-rh-endarlo"><g transform="translate(252 118) scale(-1.150 1.150)">' + arloSvg() + '</g></g></svg>' }));
  }

  /* ---------- Test hook: one correct move ---------- */
  GK.solve = function () {
    if (stage === 'hill') { k = Math.floor(t / U); view = wideView(); arlo.v = view.v; draw(); act(); }
    else if (stage === 'place') {
      if (rev()) { for (var q = 0; q <= 20; q++) { var v = task.V - U + q * U / 10; if (rnd(v, U) === task.V && task.ok(v)) { setP(q); break; } } act(); }
      else { setP(rightP()); act(); }
    } else if (stage === 'nest') putNest(rnd(t, U) > t ? 1 : -1);
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: begin });
  begin();
})();
