/* Angle Golf: an angles game for ages 9 to 10.
   Birdie the puffin runs a mini golf course where every putt is an angle.
   Aim with a protractor drawn around the ball, pick a ring for the distance,
   then putt. Levels: angle types, reading a protractor in the fog,
   clue holes (angle math) and a full turn course with reflex angles.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'types', label: '1 Angle types', name: 'Meadow course', theme: 'meadow' },
    { key: 'fog', label: '2 Foggy protractor', name: 'Fog Hill course', theme: 'fog' },
    { key: 'clues', label: '3 Clue holes', name: 'Sandy Bay course', theme: 'beach' },
    { key: 'moon', label: '4 Full turn', name: 'Moonlight course', theme: 'moon' },
  ];
  var HOLES = 8;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TYPE_COL = { acute: '#f2c14e', right: '#4a90d9', obtuse: '#f08a4b', straight: '#7bb661', reflex: '#b57edc' };
  var f, L, cv, ctx, W, H, OX, OY, RINGS, RP, FULL, aim, ring, hole, done, putts, holePutts, card, busy, ball, fx, raf, misses, lastWant, scores, idleT;
  var bubble, bird, readout, flagsEl, ringBtns, puttBtn, down = false;

  function R(a, b) { return GK.rand(a, b); }
  function five(a, b) { return 5 * R(Math.ceil(a / 5), Math.floor(b / 5)); }
  function typeOf(a) { return a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : a === 180 ? 'straight' : 'reflex'; }
  function typeRule(t) {
    return { acute: 'less than 90°', right: 'exactly 90°', obtuse: 'between 90° and 180°', straight: 'exactly 180°', reflex: 'more than 180° and less than 360°' }[t];
  }
  function pt(a, r) { var d = a * Math.PI / 180; return [OX + r * Math.cos(d), OY - r * Math.sin(d)]; }
  function el(t, a, k) { return GK.el(t, a, k); }

  /* ---------- Birdie the puffin ---------- */
  function birdSvg() {
    return '<svg viewBox="0 0 120 130" class="gk-ag-birdsvg" aria-hidden="true">' +
      '<ellipse cx="60" cy="124" rx="34" ry="5" fill="#000" opacity=".12"/>' +
      '<path d="M44 112 l-8 10 h18Z M72 112 l-4 10 h18Z" fill="#f28c28" stroke="#9a4a10" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<g class="gk-ag-bbody"><ellipse cx="60" cy="80" rx="34" ry="36" fill="#2c3440"/>' +
      '<ellipse cx="64" cy="88" rx="22" ry="26" fill="#fff"/>' +
      '<path class="gk-ag-wing" d="M28 72 q-14 18 2 34 q8 -16 6 -30Z" fill="#1f262f"/>' +
      '<g class="gk-ag-head"><circle cx="62" cy="40" r="28" fill="#2c3440"/>' +
      '<ellipse cx="66" cy="44" rx="20" ry="17" fill="#f4f1ea"/>' +
      '<path d="M78 40 q26 2 24 14 q-10 10 -24 4Z" fill="#f28c28" stroke="#9a4a10" stroke-width="2.5"/>' +
      '<path d="M86 42 q4 6 0 14" stroke="#ffd36b" stroke-width="3" fill="none"/>' +
      '<g class="gk-ag-eyes"><circle cx="66" cy="38" r="5.5" fill="#222"/><circle cx="68" cy="36" r="2" fill="#fff"/></g>' +
      '<path class="gk-ag-lid" d="M60 39 q6 5 12 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="58" cy="50" r="4.5" fill="#f7a8a8" opacity=".7"/>' +
      '<path d="M40 20 q20 -18 42 -2 l4 6 q-24 -6 -48 6Z" fill="#e2574c" stroke="#8a2a22" stroke-width="2"/><circle cx="62" cy="10" r="5" fill="#fff" stroke="#8a2a22" stroke-width="2"/></g></g>' +
      '<text class="gk-ag-zzz" x="92" y="18" font-size="18" font-weight="800" fill="#4a90d9">z z</text></svg>';
  }
  function mood(m) {
    if (!bird) return;
    bird.classList.remove('hop', 'huh', 'nap'); void bird.offsetWidth;
    if (m) bird.classList.add(m);
    clearTimeout(idleT);
    idleT = setTimeout(function () { if (bird && bird.isConnected) bird.classList.add('nap'); }, 14000);
  }

  /* ---------- Holes ---------- */
  function makeHole() {
    var h = { holes: [], hide: false, marker: null, r: R(0, 2) };
    if (L.key === 'types') {
      var kinds = done < 4 ? ['acute', 'right', 'obtuse'] : ['acute', 'right', 'obtuse', 'straight'];
      var rings = GK.shuffle([0, 1, 2, R(0, 2)]);
      h.holes = kinds.map(function (k, i) {
        return { type: k, a: k === 'acute' ? five(15, 70) : k === 'right' ? 90 : k === 'obtuse' ? five(110, 165) : 180, r: rings[i] };
      });
      var want; do { want = GK.pick(kinds); } while (want === lastWant && kinds.length > 1);
      lastWant = want;
      h.want = want;
      var hit = h.holes.filter(function (x) { return x.type === want; })[0];
      h.a = hit.a; h.r = hit.r;
      h.text = 'Putt into the ' + want.toUpperCase() + ' angle hole' + (done < 3 ? ' (' + typeRule(want) + ').' : '.');
    } else if (L.key === 'fog') {
      h.a = done < 3 ? 10 * R(1, 17) : five(5, 175); h.hide = true;
      h.text = 'The hole hides in the fog at ' + h.a + '° on ring ' + (h.r + 1) + '. Read the protractor to aim!';
    } else if (L.key === 'clues') {
      var k, c = (done + R(0, 5)) % 6;
      if (c === 0) { k = five(10, 80); h.a = 90 + k; h.text = 'Clue: a right angle plus ' + k + '°.'; }
      else if (c === 1) { k = five(10, 170); h.a = 180 - k; h.text = 'Clue: a straight angle minus ' + k + '°.'; }
      else if (c === 2) { k = five(10, 85); h.a = 2 * k; h.text = 'Clue: twice ' + k + '°.'; }
      else if (c === 3) { k = five(15, 165); h.marker = k; h.a = 180 - k; h.text = 'Clue: the hole and the red stake at ' + k + '° add up to a straight angle (180°).'; }
      else if (c === 4) { k = five(10, 80); h.marker = k; h.a = 90 - k; h.text = 'Clue: the hole and the red stake at ' + k + '° add up to a right angle (90°).'; }
      else { var p = GK.pick([[45, 'half of a right angle'], [90, 'half of a straight angle'], [60, 'one third of a straight angle'], [30, 'one third of a right angle'], [135, 'a right angle plus half a right angle']]); h.a = p[0]; h.text = 'Clue: ' + p[1] + '.'; }
      h.text += ' Ring ' + (h.r + 1) + '.';
    } else {
      var m = done % 2 === 0 ? -1 : R(0, 3);
      if (m === -1) { h.a = done < 2 ? 10 * R(19, 35) : five(185, 355); h.hide = true; h.text = 'Night hole at ' + h.a + '° on ring ' + (h.r + 1) + '. Count all the way around!'; }
      else if (m === 0) { k = five(10, 170); h.a = 180 + k; h.text = 'Clue: a straight angle plus ' + k + '°. Ring ' + (h.r + 1) + '.'; }
      else if (m === 1) { k = five(10, 85); h.a = 360 - k; h.text = 'Clue: a full turn (360°) minus ' + k + '°. Ring ' + (h.r + 1) + '.'; }
      else if (m === 2) { k = five(0, 80); h.a = 270 + k; h.text = 'Clue: three right angles' + (k ? ' plus ' + k + '°' : '') + '. Ring ' + (h.r + 1) + '.'; }
      else { k = five(10, 80); h.a = 90 + k; h.marker = 90; h.text = 'Clue: ' + k + '° past the red stake at 90°. Ring ' + (h.r + 1) + '.'; }
    }
    if (!h.holes.length) h.holes = [{ a: h.a, r: h.r, type: typeOf(h.a) }];
    return h;
  }

  /* ---------- Drawing ---------- */
  function rr(x, y, w, h2, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h2, r); ctx.arcTo(x + w, y + h2, x, y + h2, r); ctx.arcTo(x, y + h2, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circle(x, y, r, fill, stroke, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 2; ctx.strokeStyle = stroke; ctx.stroke(); } }
  function tree(x, y, s) {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 6 * s, y, 12 * s, 30 * s);
    circle(x, y - 6 * s, 30 * s, '#4f9e4a'); circle(x - 20 * s, y + 6 * s, 20 * s, '#5bb055'); circle(x + 20 * s, y + 4 * s, 22 * s, '#62b85a');
  }
  function bg(t) {
    var th = L.theme;
    var base = { meadow: '#9fd77f', fog: '#a3cf96', beach: '#f3dca0', moon: '#24346a' }[th];
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    if (th === 'meadow' || th === 'fog') {
      ctx.fillStyle = th === 'meadow' ? '#95cf74' : '#9bc78e';
      for (var x = 0; x < W; x += 80) ctx.fillRect(x, 0, 40, H);
      tree(70, 70, 1.1); tree(140, 40, .8);
      if (th === 'meadow') { // windmill
        ctx.save(); ctx.translate(712, 96);
        ctx.fillStyle = '#e9d7b9'; ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-24, 80); ctx.lineTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(24, 80); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c2541b'; ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(0, -18); ctx.lineTo(20, 2); ctx.closePath(); ctx.fill();
        ctx.rotate(REDUCED ? 0.3 : t / 900);
        for (var i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = i % 2 ? '#fff' : '#f2c14e'; rr(-6, -60, 12, 54, 4); ctx.fill(); ctx.stroke(); }
        circle(0, 0, 6, '#7a5a3a'); ctx.restore();
        [[600, 40, '#f48fb1'], [660, 190, '#fff'], [40, 200, '#ffd54f'], [760, 230, '#f48fb1'], [230, 30, '#fff']].forEach(function (p) {
          for (var j = 0; j < 5; j++) { var d = j * 1.257; circle(p[0] + Math.cos(d) * 6, p[1] + Math.sin(d) * 6, 5, p[2]); }
          circle(p[0], p[1], 4, '#f2a541');
        });
      } else { tree(730, 60, 1); tree(670, 30, .7); }
    } else if (th === 'beach') {
      ctx.fillStyle = '#7fd0e6'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 54);
      for (var wx = W; wx >= 0; wx -= 40) ctx.quadraticCurveTo(wx - 20, 54 + 12 * Math.sin(wx / 40 + t / 700), wx - 40, 54);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath();
      for (var sx = 0; sx <= W; sx += 40) ctx.lineTo(sx, 56 + 10 * Math.sin(sx / 40 + t / 700)); ctx.stroke();
      ctx.save(); ctx.translate(60, 170); ctx.strokeStyle = '#9a6a3a'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 60); ctx.quadraticCurveTo(-6, 10, 20, -40); ctx.stroke();
      ctx.fillStyle = '#4caf50'; [[-50, -30], [60, -20], [-30, -70], [50, -70], [10, -80]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(20, -40); ctx.quadraticCurveTo((20 + q[0]) / 2, q[1] - 30, q[0], q[1]); ctx.quadraticCurveTo((20 + q[0]) / 2, q[1] - 10, 20, -40); ctx.fill(); });
      ctx.restore();
      [[700, 140], [740, 210], [150, 250]].forEach(function (p, i) { ctx.fillStyle = i ? '#f7b267' : '#f48fb1'; ctx.beginPath(); ctx.arc(p[0], p[1], 12, Math.PI, 0); ctx.closePath(); ctx.fill(); });
    } else {
      for (var s = 0; s < 40; s++) { var sx2 = (s * 197) % W, sy = (s * 113) % H, tw = REDUCED ? 1 : .6 + .4 * Math.sin(t / 400 + s); ctx.globalAlpha = tw; circle(sx2, sy, s % 3 ? 1.6 : 2.6, '#fff8d0'); }
      ctx.globalAlpha = 1;
      circle(720, 80, 42, '#fff6c8'); circle(740, 70, 38, '#24346a');
    }
    if (th === 'fog' && !REDUCED) {
      for (var b = 0; b < 7; b++) {
        var fx2 = ((b * 150 + t / 30) % (W + 300)) - 150, fy = 120 + (b * 67) % 260;
        ctx.globalAlpha = .55; circle(fx2, fy, 60, '#fff'); circle(fx2 + 50, fy + 10, 46, '#fff'); circle(fx2 - 46, fy + 12, 40, '#fff');
      }
      ctx.globalAlpha = 1;
    } else if (th === 'fog') { ctx.globalAlpha = .5; ctx.fillStyle = '#fff'; ctx.fillRect(0, 100, W, 300); ctx.globalAlpha = 1; }
  }
  function protractor() {
    var dark = L.theme === 'moon', ink = dark ? '#e8eeff' : '#2b3a2b';
    var a0 = 0, a1 = FULL ? 355 : 180, lab = FULL ? 30 : 20;
    ctx.fillStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.45)';
    ctx.beginPath(); ctx.moveTo(OX, OY); ctx.arc(OX, OY, RP + 40, FULL ? 0 : Math.PI, FULL ? Math.PI * 2 : Math.PI * 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(OX, OY, RP, FULL ? 0 : Math.PI, Math.PI * 2); ctx.stroke();
    for (var a = a0; a <= a1; a += 5) {
      var big = a % 10 === 0, p1 = pt(a, RP), p2 = pt(a, RP - (big ? 16 : 9));
      ctx.lineWidth = big ? 2.5 : 1.5; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    }
    var k = Math.max(1, Math.min(1.6, 520 / (cv.clientWidth || 800)));
    ctx.fillStyle = ink; ctx.font = '800 ' + Math.round(22 * k) + 'px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var b = 0; b <= (FULL ? 330 : 180); b += lab) { var q = pt(b, RP + 16 + 8 * k); ctx.fillText(b + '°', q[0], q[1]); }
    // rings
    ctx.setLineDash([8, 10]); ctx.lineWidth = 2; ctx.strokeStyle = dark ? 'rgba(232,238,255,.45)' : 'rgba(43,58,43,.35)';
    RINGS.forEach(function (r, i) {
      ctx.beginPath(); ctx.arc(OX, OY, r, FULL ? 0 : Math.PI, Math.PI * 2); ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.font = '800 ' + Math.round(17 * k) + 'px Trebuchet MS, Arial, sans-serif';
    RINGS.forEach(function (r, i) {
      var x = OX - r, y = OY + (FULL ? 0 : 22 + 4 * (k - 1));
      if (FULL) { x = OX; y = OY + r; }
      rr(x - 13 * k, y - 12 * k, 26 * k, 24 * k, 8); ctx.fillStyle = i === ring ? '#f2a541' : (dark ? '#3a4a80' : '#fff'); ctx.fill();
      ctx.fillStyle = i === ring ? '#fff' : ink; ctx.fillText(String(i + 1), x, y + 1);
    });
    // start line (0 degrees)
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(OX + RP, OY); ctx.stroke();
  }
  function wedge() {
    var t = typeOf(aim), col = TYPE_COL[t];
    if (aim === 0) return;
    ctx.globalAlpha = .55; ctx.fillStyle = col;
    if (t === 'right') { var s = 34; ctx.fillRect(OX, OY - s, s, s); ctx.globalAlpha = 1; ctx.strokeStyle = '#2a5a9a'; ctx.lineWidth = 3; ctx.strokeRect(OX, OY - s, s, s); }
    else { ctx.beginPath(); ctx.moveTo(OX, OY); ctx.arc(OX, OY, 52, 0, -aim * Math.PI / 180, true); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.globalAlpha = 1;
  }
  function flagAt(h, alpha, done2) {
    var p = pt(h.a, RINGS[h.r]); ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(p[0], p[1] + 3, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b2a1b'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 16, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - 46); ctx.stroke();
    var wave = REDUCED ? 0 : Math.sin(performance.now() / 200) * 3;
    ctx.fillStyle = done2 ? '#7bb661' : '#e2574c';
    ctx.beginPath(); ctx.moveTo(p[0], p[1] - 46); ctx.quadraticCurveTo(p[0] + 14, p[1] - 44 + wave, p[0] + 26, p[1] - 38); ctx.lineTo(p[0], p[1] - 30); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  function draw(t) {
    if (!cv || !cv.isConnected) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    bg(t); protractor();
    if (hole.marker != null) {
      var m = pt(hole.marker, RINGS[2] + 10);
      ctx.strokeStyle = '#c62828'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(m[0], m[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#c62828'; rr(m[0] - 6, m[1] - 26, 12, 30, 4); ctx.fill();
      ctx.font = '800 18px Trebuchet MS, Arial, sans-serif'; ctx.fillStyle = '#fff'; rr(m[0] - 26, m[1] - 52, 52, 24, 8); ctx.fill();
      ctx.fillStyle = '#c62828'; ctx.fillText(hole.marker + '°', m[0], m[1] - 39);
    }
    wedge();
    hole.holes.forEach(function (h) {
      var show = !hole.hide || hole.sunk || misses >= 2;
      if (show) flagAt(h, hole.hide && !hole.sunk ? .45 : 1, hole.sunk && h.a === hole.a && h.r === hole.r);
    });
    // aim line
    var tip = pt(aim, RINGS[ring]), edge = pt(aim, RP - 18);
    var dark = L.theme === 'moon';
    ctx.strokeStyle = dark ? '#ffe08a' : '#ffffff'; ctx.lineWidth = 5; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#e2574c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(edge[0], edge[1]); ctx.stroke();
    circle(tip[0], tip[1], 13, null, '#e2574c', 4); circle(tip[0], tip[1], 4, '#e2574c');
    // tee and ball
    ctx.fillStyle = dark ? '#3e8a5a' : '#2f7d3a'; rr(OX - 26, OY - 10, 52, 20, 8); ctx.fill();
    if (ball.anim) {
      var an = ball.anim, k = Math.min(1, (t - an.t0) / an.dur), e = 1 - Math.pow(1 - k, 3);
      ball.x = an.x0 + (an.x1 - an.x0) * e; ball.y = an.y0 + (an.y1 - an.y0) * e;
      if (an.sink) ball.s = 1 - k;
      if (k >= 1) { ball.anim = null; if (an.then) an.then(); }
    }
    if (ball.s > 0.02) {
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(ball.x + 3, ball.y + 6, 11 * ball.s, 5 * ball.s, 0, 0, Math.PI * 2); ctx.fill();
      circle(ball.x, ball.y, 11 * ball.s, '#fff', '#8a8a8a', 2); circle(ball.x - 3 * ball.s, ball.y - 3 * ball.s, 3 * ball.s, '#e8e8e8');
    }
    // sparkles
    fx = fx.filter(function (p) {
      var age = (t - p.t0) / 900; if (age >= 1) return false;
      ctx.globalAlpha = 1 - age; circle(p.x + p.vx * age * 90, p.y + p.vy * age * 90 + age * age * 40, p.r * (1 - age / 2), p.c); ctx.globalAlpha = 1;
      return true;
    });
  }
  function loop(t) { draw(t); raf = requestAnimationFrame(loop); }

  /* ---------- Controls ---------- */
  function setReadout() {
    var hideNum = hole.hide && !hole.sunk;
    readout.innerHTML = '<span>Aim</span><strong>' + (hideNum ? '?' : aim) + '°</strong><em>' + (hideNum ? 'read the scale' : typeOf(aim) === 'acute' && aim === 0 ? 'start line' : typeOf(aim)) + '</em>';
    readout.className = 'gk-ag-read t-' + (hideNum ? 'hide' : typeOf(aim));
    ringBtns.forEach(function (b, i) { b.classList.toggle('on', i === ring); b.setAttribute('aria-pressed', i === ring ? 'true' : 'false'); });
  }
  function setAim(a) {
    a = ((Math.round(a / 5) * 5) % 360 + 360) % 360;
    if (!FULL) a = Math.max(0, Math.min(180, a));
    if (a !== aim) GK.sfx.scratch();
    aim = a; setReadout();
  }
  function turn(d) {
    if (busy) return; mood();
    var a = aim + d;
    if (FULL) a = (a + 360) % 360; else a = Math.max(0, Math.min(180, a));
    aim = a; GK.sfx.tap(); setReadout();
  }
  function pickRing(i) { if (busy) return; mood(); ring = i; GK.sfx.tap(); setReadout(); }
  function fromPointer(e) {
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    var dx = x - OX, dy = OY - y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < 24) return;
    var a = Math.atan2(dy, dx) * 180 / Math.PI; if (a < 0) a += 360;
    if (!FULL && a > 180) a = a > 270 ? 0 : 180;
    var best = 0; RINGS.forEach(function (rr2, i) { if (Math.abs(rr2 - d) < Math.abs(RINGS[best] - d)) best = i; });
    if (best !== ring) { ring = best; }
    setAim(a);
  }

  /* ---------- Putting ---------- */
  function putt() {
    if (busy) return;
    busy = true; mood(); putts++; holePutts++;
    GK.sfx.tap(); setTimeout(function () { GK.sfx.scratch(); }, 120);
    var hit = null;
    hole.holes.forEach(function (h) {
      var da = Math.abs(h.a - aim); if (da > 180) da = 360 - da;
      if (h.r === ring && da <= (L.key === 'types' ? 7 : 0)) hit = h;
    });
    var good = hit && (L.key !== 'types' || hit.type === hole.want);
    var end = hit ? pt(hit.a, RINGS[hit.r]) : pt(aim, RINGS[ring]);
    if (hit && !good) { var back = pt(hit.a, RINGS[hit.r] - 22); end = back; }
    ball.anim = { x0: OX, y0: OY, x1: end[0], y1: end[1], t0: performance.now(), dur: REDUCED ? 200 : 750, then: function () {
      if (good) sink(end); else miss(hit);
    } };
  }
  function sink(end) {
    ball.anim = { x0: end[0], y0: end[1], x1: end[0], y1: end[1], t0: performance.now(), dur: 300, sink: true, then: function () {
      hole.sunk = true; GK.sfx.pop(); GK.good(puttBtn); mood('hop');
      var cols = ['#f2c14e', '#e2574c', '#4a90d9', '#7bb661', '#fff'];
      for (var i = 0; i < 22; i++) fx.push({ x: end[0], y: end[1] - 10, vx: Math.cos(i * .9) * (.6 + Math.random()), vy: Math.sin(i * .9) * (.6 + Math.random()) - .6, r: 4 + Math.random() * 4, c: cols[i % 5], t0: performance.now() });
      scores.push(holePutts);
      done++; f.progress(done, HOLES); drawFlags(); setReadout();
      var t = typeOf(hole.a), msg = holePutts === 1 ? 'Hole in one! ' : 'In the cup! ';
      msg += hole.a + '° is ' + (t === 'acute' || t === 'obtuse' ? 'an ' : 'a ') + t + ' angle: ' + typeRule(t) + '.';
      f.say(msg, 'good');
      setTimeout(function () { if (done >= HOLES) win(); else next(); }, REDUCED ? 900 : 1700);
    } };
  }
  function miss(hit) {
    misses++; GK.bad(); mood('huh');
    var msg;
    if (hit && L.key === 'types') {
      msg = 'That hole is at ' + hit.a + '°, ' + (hit.type === 'acute' || hit.type === 'obtuse' ? 'an ' : 'a ') + hit.type + ' angle. ' + cap(hole.want) + ' means ' + typeRule(hole.want) + '.';
    } else if (L.key === 'types') {
      msg = 'Your ball stopped at ' + aim + '° on ring ' + (ring + 1) + '. Line the arrow up with a flag and pick its ring.';
    } else {
      var diff = hole.a - aim; if (FULL) { if (diff > 180) diff -= 360; if (diff < -180) diff += 360; }
      if (diff === 0) msg = 'Perfect angle, ' + aim + '°! The hole is on ring ' + (hole.r + 1) + ', not ring ' + (ring + 1) + '.';
      else msg = 'You putted at ' + aim + '°. The hole is ' + Math.abs(diff) + '° ' + (diff > 0 ? 'more, so turn toward the bigger numbers.' : 'less, so turn back toward 0°.') + (ring !== hole.r ? ' Check the ring too.' : '');
      if (L.key === 'clues' || (L.key === 'moon' && !hole.hide)) msg += misses >= 2 ? ' The clue works out to ' + hole.a + '°.' : ' Work the clue out to one angle first.';
      if (misses === 2 && hole.hide) msg += ' Birdie blew some fog away!';
    }
    f.say(msg, 'bad');
    setTimeout(function () {
      ball.anim = { x0: ball.x, y0: ball.y, x1: OX, y1: OY, t0: performance.now(), dur: REDUCED ? 150 : 450, then: function () { busy = false; } };
    }, 900);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function drawFlags() {
    flagsEl.innerHTML = '';
    for (var i = 0; i < HOLES; i++) {
      flagsEl.appendChild(el('span', { class: 'gk-ag-flag' + (i < done ? ' got' : i === done ? ' now' : ''), text: i < done ? String(scores[i]) : String(i + 1), title: 'Hole ' + (i + 1) }));
    }
  }
  function next() {
    hole = makeHole(); misses = 0; holePutts = 0; busy = false;
    ball = { x: OX, y: OY, s: 1, anim: null };
    if (L.key === 'types' || done === 0) { aim = FULL ? 45 : 90; }
    bubble.textContent = 'Hole ' + (done + 1) + ': ' + hole.text;
    setReadout(); drawFlags();
    f.say(done === 0 ? intro() : 'Drag on the course to aim, or use the turn buttons, then putt.');
  }
  function intro() {
    return {
      types: 'Drag on the green to aim, pick a ring for how far, then press Putt.',
      fog: 'The numbers are hidden. Read the marks: big marks every 10°, small marks every 5°.',
      clues: 'Each clue makes one angle. Work it out, then aim and putt.',
      moon: 'This course goes all the way around: 0° to 360°. Angles past 180° are reflex angles.',
    }[L.key];
  }
  function win() {
    cancelAnimationFrame(raf); clearTimeout(idleT);
    var total = scores.reduce(function (s, x) { return s + x; }, 0), par = HOLES * 2;
    GK.finish(f, {
      title: total <= HOLES + 2 ? 'Angle ace!' : 'Course complete!',
      text: 'You finished the ' + L.name + ' in ' + total + ' putts (par is ' + par + '). ' + (total <= par ? 'That is at or under par!' : 'Play again to beat par.'),
      sheet: root.dataset.sheet, onReplay: start,
    });
    var endBox = f.area.querySelector('.gk-end');
    if (endBox) {
      var sc = el('div', { class: 'gk-ag-score', 'aria-label': 'Scorecard' });
      scores.forEach(function (s, i) { sc.appendChild(el('span', { class: 'gk-ag-flag got', text: String(s), title: 'Hole ' + (i + 1) })); });
      var b2 = el('div', { class: 'gk-ag-endbird', html: birdSvg() });
      b2.firstChild.classList.add('hop');
      endBox.insertBefore(sc, endBox.querySelector('.gk-big'));
      endBox.insertBefore(b2, endBox.firstChild);
    }
  }

  function start() {
    cancelAnimationFrame(raf);
    L = LEVELS.filter(function (l) { return l.key === f.level; })[0];
    FULL = L.key === 'moon';
    W = 800; H = FULL ? 660 : 520; OX = 400; OY = FULL ? 330 : 462;
    RINGS = FULL ? [95, 170, 245] : [120, 215, 310]; RP = FULL ? 268 : 338;
    done = 0; putts = 0; scores = []; fx = []; ring = 1; aim = 90; lastWant = null;
    f.area.innerHTML = '';
    bird = el('div', { class: 'gk-ag-bird', html: birdSvg() });
    bubble = el('p', { class: 'gk-ag-bubble', 'aria-live': 'polite' });
    var top = el('div', { class: 'gk-ag-top' }, [bird, bubble]);
    flagsEl = el('div', { class: 'gk-ag-flags', 'aria-hidden': 'true' });
    cv = el('canvas', { class: 'gk-ag-cv th-' + L.theme, width: W * 2, height: H * 2, role: 'img', 'aria-label': 'Mini golf green with a protractor around the ball. Drag to aim.' });
    ctx = cv.getContext('2d');
    cv.addEventListener('pointerdown', function (e) { if (busy) return; down = true; mood(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} fromPointer(e); });
    cv.addEventListener('pointermove', function (e) { if (down && !busy) fromPointer(e); });
    cv.addEventListener('pointerup', function () { down = false; });
    cv.addEventListener('pointercancel', function () { down = false; });
    var course = el('div', { class: 'gk-ag-course th-' + L.theme }, [cv]);
    readout = el('div', { class: 'gk-ag-read', 'aria-live': 'polite' });
    var left = el('button', { type: 'button', class: 'gk-ag-btn', 'aria-label': 'Turn 5 degrees toward bigger angles', text: '↺ +5°', onclick: function () { turn(5); } });
    var right = el('button', { type: 'button', class: 'gk-ag-btn', 'aria-label': 'Turn 5 degrees toward smaller angles', text: '↻ -5°', onclick: function () { turn(-5); } });
    ringBtns = [0, 1, 2].map(function (i) { return el('button', { type: 'button', class: 'gk-ag-ring', text: 'Ring ' + (i + 1), onclick: function () { pickRing(i); } }); });
    puttBtn = el('button', { type: 'button', class: 'gk-ag-putt', text: '⛳ Putt!', onclick: putt });
    var row1 = el('div', { class: 'gk-ag-row' }, [left, readout, right]);
    var row2 = el('div', { class: 'gk-ag-row' }, ringBtns.concat([puttBtn]));
    f.area.appendChild(top); f.area.appendChild(flagsEl); f.area.appendChild(course);
    f.area.appendChild(el('div', { class: 'gk-ag-controls' }, [row1, row2]));
    f.progress(0, HOLES);
    next(); mood();
    raf = requestAnimationFrame(loop);
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: HOLES, onLevel: start });
  start();

  GK.solve = function () {
    if (busy || !hole || hole.sunk) return;
    aim = hole.a; ring = hole.r; setReadout(); putt();
  };
})();
