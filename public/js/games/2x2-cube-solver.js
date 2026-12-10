/* Cube Coach: a 2x2 cube solver game. Scan (camera) or paint a real cube, Kubo the robot
   finds the shortest solution and shows each turn on a 3D cube. The camera picture is read on
   this device only and is never saved or sent. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Faces in net order. n = outward normal, r = screen right, u = screen up when that side faces you.
  var FACES = [
    { k: 'U', n: [0, 1, 0], r: [1, 0, 0], u: [0, 0, -1] },
    { k: 'L', n: [-1, 0, 0], r: [0, 0, 1], u: [0, 1, 0] },
    { k: 'F', n: [0, 0, 1], r: [1, 0, 0], u: [0, 1, 0] },
    { k: 'R', n: [1, 0, 0], r: [0, 0, -1], u: [0, 1, 0] },
    { k: 'B', n: [0, 0, -1], r: [-1, 0, 0], u: [0, 1, 0] },
    { k: 'D', n: [0, -1, 0], r: [1, 0, 0], u: [0, 0, 1] },
  ];
  var FI = {}; FACES.forEach(function (fc, i) { FI[fc.k] = i; });
  function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function rotCW(v, a) { var c = cross(a, v), d = dot(a, v); return [-c[0] + a[0] * d, -c[1] + a[1] * d, -c[2] + a[2] * d]; }
  function key(p, n) { return p.join(',') + '|' + n.join(','); }
  // sticker index = face * 4 + cell (0 top left, 1 top right, 2 bottom left, 3 bottom right)
  var ST = [], SK = {};
  FACES.forEach(function (fc, fi) {
    for (var c = 0; c < 4; c++) {
      var p = add(add(add([0, 0, 0], fc.n, 2), fc.r, c & 1 ? 1 : -1), fc.u, c >> 1 ? -1 : 1);
      ST.push({ p: p, n: fc.n, f: fi }); SK[key(p, fc.n)] = fi * 4 + c;
    }
  });
  // clockwise quarter turn as a sticker permutation
  function quarter(fk) {
    var a = FACES[FI[fk]].n, to = [];
    ST.forEach(function (s, i) { to[i] = dot(s.p, a) > 0 ? SK[key(rotCW(s.p, a), rotCW(s.n, a))] : i; });
    return to;
  }
  var MOVES = {};
  ['U', 'R', 'F', 'L', 'D', 'B'].forEach(function (fk) {
    var q = quarter(fk), q2 = q.map(function (x) { return q[x]; }), q3 = q.map(function (x) { return q2[x]; });
    MOVES[fk] = q; MOVES[fk + '2'] = q2; MOVES[fk + "'"] = q3;
  });
  function turn(st, m) { var to = MOVES[m], o = []; for (var i = 0; i < 24; i++) o[to[i]] = st[i]; return o; }
  var SOLVER_MOVES = ['R', "R'", 'R2', 'U', "U'", 'U2', 'F', "F'", 'F2'];
  // corner positions (sign triples) except the fixed down-left-back corner, which R, U and F never move
  var POS = [];
  [1, -1].forEach(function (y) { [1, -1].forEach(function (x) { [1, -1].forEach(function (z) { if (x + y + z > -3) POS.push([x, y, z]); }); }); });
  var AX = [1, 0, 2]; // orientation order: y axis sticker, x axis sticker, z axis sticker
  function cornerSt(P, axis) { var p = [P[0], P[1], P[2]], n = [0, 0, 0]; p[axis] = 2 * P[axis]; n[axis] = P[axis]; return SK[key(p, n)]; }
  var CST = POS.map(function (P) { return AX.map(function (ax) { return cornerSt(P, ax); }); });
  CST.push(AX.map(function (ax) { return cornerSt([-1, -1, -1], ax); }));
  function posIndex(P) { for (var i = 0; i < 7; i++) if (POS[i][0] === P[0] && POS[i][1] === P[1] && POS[i][2] === P[2]) return i; return -1; }
  var FACT = [1, 1, 2, 6, 24, 120, 720, 5040];
  function rankPerm(a) { var r = 0, used = [], i, j, c; for (i = 0; i < 7; i++) { c = 0; for (j = 0; j < a[i]; j++) if (!used[j]) c++; r += c * FACT[6 - i]; used[a[i]] = 1; } return r; }
  function unrankPerm(r) { var a = [], used = [], i, j, c; for (i = 0; i < 7; i++) { c = Math.floor(r / FACT[6 - i]); r %= FACT[6 - i]; for (j = 0; j < 7; j++) if (!used[j]) { if (!c--) break; } a[i] = j; used[j] = 1; } return a; }
  // per move: corner position P goes to Q, orientation o becomes oriMap[P][o]
  function cornerMove(m) {
    var fk = m.charAt(0), n = m.length > 1 ? (m.charAt(1) === '2' ? 2 : 3) : 1, a = FACES[FI[fk]].n, pm = [], om = [];
    for (var i = 0; i < 7; i++) {
      var P = POS[i], axes = AX.slice();
      if (dot(P, a) > 0) for (var t = 0; t < n; t++) {
        P = rotCW(P, a);
        axes = axes.map(function (ax) { var e = [0, 0, 0]; e[ax] = 1; e = rotCW(e, a); return e[0] ? 0 : e[1] ? 1 : 2; });
      }
      pm[i] = posIndex(P); om[i] = axes.map(function (ax) { return AX.indexOf(ax); });
    }
    return { pm: pm, om: om };
  }
  var T = null;
  function buildTables() {
    if (T) return T;
    var NP = 5040, NO = 2187, NM = 9, cm = SOLVER_MOVES.map(cornerMove), pmv = new Uint16Array(NP * NM), omv = new Uint16Array(NO * NM), m, i, k;
    for (i = 0; i < NP; i++) {
      var a = unrankPerm(i);
      for (m = 0; m < NM; m++) { var b = []; for (k = 0; k < 7; k++) b[cm[m].pm[k]] = a[k]; pmv[i * NM + m] = rankPerm(b); }
    }
    for (i = 0; i < NO; i++) {
      var o = [], x = i; for (k = 0; k < 7; k++) { o[k] = x % 3; x = (x - o[k]) / 3; }
      for (m = 0; m < NM; m++) { var no = []; for (k = 0; k < 7; k++) no[cm[m].pm[k]] = cm[m].om[k][o[k]]; var v = 0; for (k = 6; k >= 0; k--) v = v * 3 + no[k]; omv[i * NM + m] = v; }
    }
    var dist = new Uint8Array(NP * NO).fill(255), q = new Uint32Array(3674160), h = 0, tl = 0;
    dist[0] = 0; q[tl++] = 0;
    while (h < tl) {
      var s = q[h++], p = (s / NO) | 0, oo = s - p * NO, d = dist[s] + 1;
      for (m = 0; m < NM; m++) { var t2 = pmv[p * NM + m] * NO + omv[oo * NM + m]; if (dist[t2] === 255) { dist[t2] = d; q[tl++] = t2; } }
    }
    T = { pmv: pmv, omv: omv, dist: dist, NO: NO };
    return T;
  }
  // colors (24 letters) to the solver index, or an error object
  function analyze(cols) {
    var count = {}, i;
    cols.forEach(function (c) { count[c] = (count[c] || 0) + 1; });
    var bad = Object.keys(count).filter(function (c) { return count[c] !== 4; });
    if (bad.length || Object.keys(count).length !== 6) return { err: 'count', count: count };
    var corners = CST.map(function (sts) { return sts.map(function (s) { return cols[s]; }); });
    var opp = {};
    Object.keys(count).forEach(function (c) {
      var never = Object.keys(count).filter(function (d) { return d !== c && !corners.some(function (cc) { return cc.indexOf(c) >= 0 && cc.indexOf(d) >= 0; }); });
      if (never.length === 1) opp[c] = never[0];
    });
    if (Object.keys(opp).length !== 6) return { err: 'corner' };
    var dbl = corners[7], face = {};
    face[dbl[0]] = 'D'; face[opp[dbl[0]]] = 'U'; face[dbl[1]] = 'L'; face[opp[dbl[1]]] = 'R'; face[dbl[2]] = 'B'; face[opp[dbl[2]]] = 'F';
    if (Object.keys(face).length !== 6) return { err: 'corner' };
    var SGN = { U: [1, 1], D: [1, -1], R: [0, 1], L: [0, -1], F: [2, 1], B: [2, -1] };
    var perm = [], ori = [], seen = {};
    for (i = 0; i < 7; i++) {
      var fs = corners[i].map(function (c) { return face[c]; }), P = [0, 0, 0], o = -1;
      fs.forEach(function (fk, j) { var g = SGN[fk]; P[g[0]] = g[1]; if (fk === 'U' || fk === 'D') o = j; });
      var pi = posIndex(P);
      if (P.indexOf(0) >= 0 || pi < 0 || seen[pi] || o < 0) return { err: 'corner', at: i };
      seen[pi] = 1; perm[i] = pi; ori[i] = o;
    }
    var ov = 0; for (i = 6; i >= 0; i--) ov = ov * 3 + ori[i];
    return { idx: rankPerm(perm) * 2187 + ov, face: face };
  }
  function solve(cols) {
    var a = analyze(cols); if (a.err) return a;
    var t = buildTables(), s = a.idx, out = [], NM = 9;
    if (t.dist[s] === 255) return { err: 'twist' };
    while (t.dist[s] > 0) {
      var p = (s / t.NO) | 0, o = s - p * t.NO, found = false;
      for (var m = 0; m < NM && !found; m++) {
        var n = t.pmv[p * NM + m] * t.NO + t.omv[o * NM + m];
        if (t.dist[n] === t.dist[s] - 1) { out.push(SOLVER_MOVES[m]); s = n; found = true; }
      }
      if (!found) return { err: 'twist' };
    }
    var c = cols.slice(); out.forEach(function (m) { c = turn(c, m); });
    for (var f2 = 0; f2 < 6; f2++) for (var k = 1; k < 4; k++) if (c[f2 * 4 + k] !== c[f2 * 4]) return { err: 'mirror' };
    return { moves: out };
  }
  var COL = { W: '#ffffff', Y: '#ffd23a', R: '#e3262f', O: '#ff8c1a', B: '#1e6fe0', G: '#17a84a' };
  var CNAME = { W: 'white', Y: 'yellow', R: 'red', O: 'orange', B: 'blue', G: 'green' };
  var PAL = ['W', 'Y', 'R', 'O', 'B', 'G'];
  var SOLVED = []; 'WOGRBY'.split('').forEach(function (c) { for (var i = 0; i < 4; i++) SOLVED.push(c); });
  var SIDE = { U: 'TOP', R: 'RIGHT side', F: 'FRONT' };
  function words(m) {
    var k = m.charAt(0), x = m.charAt(1);
    if (k === 'R') return x === '2' ? 'Turn the RIGHT side a half turn (two times).' : x ? 'Turn the RIGHT side down, toward you.' : 'Turn the RIGHT side up, away from you.';
    if (k === 'U') return x === '2' ? 'Turn the TOP a half turn (two times).' : x ? 'Turn the TOP to the right.' : 'Turn the TOP to the left.';
    return x === '2' ? 'Turn the FRONT a half turn (two times).' : x ? 'Turn the FRONT counterclockwise.' : 'Turn the FRONT clockwise, like a clock hand.';
  }
  function short(m) {
    var k = m.charAt(0), x = m.charAt(1);
    if (k === 'R') return x === '2' ? 'right, half turn' : x ? 'right side down' : 'right side up';
    if (k === 'U') return x === '2' ? 'top, half turn' : x ? 'top to the right' : 'top to the left';
    return x === '2' ? 'front, half turn' : x ? 'front, counterclockwise' : 'front, clockwise';
  }
  function solvedCols(c) { for (var f2 = 0; f2 < 6; f2++) for (var k = 1; k < 4; k++) if (!c[f2 * 4] || c[f2 * 4 + k] !== c[f2 * 4]) return false; return true; }

  var cv, ctx, view = { yaw: -0.62, pitch: 0.5 }, goal = null, anim = null, hiFace = -1, arrow = '', cols = SOLVED.slice();
  function rot(v, a, th) { var c = Math.cos(th), s = Math.sin(th), x = cross(a, v), d = dot(a, v) * (1 - c); return [v[0] * c + x[0] * s + a[0] * d, v[1] * c + x[1] * s + a[1] * d, v[2] * c + x[2] * s + a[2] * d]; }
  function proj(v, W) {
    var cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    var x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy, y = v[1] * cp - z * sp; z = v[1] * sp + z * cp;
    var k = 7 / (7 - z), sc = W * 0.25;
    return [W / 2 + x * sc * k, W * 0.47 - y * sc * k, z];
  }
  function draw() {
    if (!cv) return;
    var W = Math.round(cv.clientWidth * (window.devicePixelRatio || 1));
    if (!W) return;
    if (cv.width !== W) { cv.width = W; cv.height = W; }
    var g = ctx.createRadialGradient(W / 2, W * .42, W * .05, W / 2, W * .5, W * .75);
    g.addColorStop(0, '#3b3f8f'); g.addColorStop(1, '#171a3d'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    [[.12, .1], [.85, .14], [.7, .06], [.2, .32], [.9, .4], [.07, .55]].forEach(function (s, i) { ctx.beginPath(); ctx.arc(s[0] * W, s[1] * W, W * (.004 + (i % 3) * .002), 0, 7); ctx.fill(); });
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(W / 2, W * .86, W * .3, W * .055, 0, 0, 7); ctx.fill();
    var quads = [], h = 0.475;
    POS.concat([[-1, -1, -1]]).forEach(function (P) {
      var c = [P[0] * .5, P[1] * .5, P[2] * .5], turning = anim && dot(P, anim.a) > 0;
      function tf(v) { return turning ? rot(v, anim.a, -anim.th) : v; }
      for (var ax = 0; ax < 3; ax++) for (var sg = -1; sg <= 1; sg += 2) {
        var n = [0, 0, 0]; n[ax] = sg;
        var t1 = [0, 0, 0], t2 = [0, 0, 0]; t1[(ax + 1) % 3] = 1; t2[(ax + 2) % 3] = 1;
        var nn = tf(n);
        var vz = proj(nn, 100)[2] - proj([0, 0, 0], 100)[2];
        if (vz <= 0.01) continue;
        var outer = P[ax] === sg, si = outer ? cornerSt(P, ax) : -1;
        [[h, 0], [h * .84, 1]].forEach(function (L) {
          if (L[1] && !outer) return;
          var pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) {
            return proj(tf(add(add(add(c, n, h + L[1] * .004), t1, q[0] * L[0]), t2, q[1] * L[0])), W);
          });
          var z = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4 + L[1] * .001;
          quads.push({ pts: pts, z: z, fill: L[1] ? (cols[si] ? COL[cols[si]] : '#c9ced8') : '#1c1d2e', st: L[1] ? si : -1 });
        });
      }
    });
    quads.sort(function (a, b) { return a.z - b.z; });
    quads.forEach(function (q) {
      ctx.beginPath(); q.pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath();
      ctx.fillStyle = q.fill; ctx.fill();
      if (q.st >= 0) {
        var hi = hiFace >= 0 && (q.st >> 2) === hiFace;
        ctx.lineWidth = W * (hi ? .012 : .004); ctx.strokeStyle = hi ? '#ffe14d' : 'rgba(0,0,0,.25)'; ctx.stroke();
        if (!cols[q.st]) { var m = q.pts.reduce(function (a, p) { return [a[0] + p[0] / 4, a[1] + p[1] / 4]; }, [0, 0]); ctx.fillStyle = '#7a8094'; ctx.font = '800 ' + Math.round(W * .035) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', m[0], m[1]); }
      }
    });
    if (arrow && !anim) drawArrow(arrow, W);
  }
  function drawArrow(m, W) {
    var fc = FACES[FI[m.charAt(0)]], x = m.charAt(1), sweep = x === '2' ? 4.2 : 2.2, dir = x === "'" ? 1 : -1, pts = [];
    for (var i = 0; i <= 24; i++) {
      var th = 2.3 + dir * sweep * i / 24;
      pts.push(proj(add(add(add([0, 0, 0], fc.n, 1.04), fc.r, Math.cos(th) * .62), fc.u, Math.sin(th) * .62), W));
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [['#fff', W * .034], ['#ff3d8b', W * .02]].forEach(function (s) {
      ctx.strokeStyle = s[0]; ctx.lineWidth = s[1]; ctx.beginPath();
      pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke();
    });
    var a = pts[23], b = pts[24], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = W * .05;
    ctx.fillStyle = '#ff3d8b'; ctx.strokeStyle = '#fff'; ctx.lineWidth = W * .007; ctx.beginPath();
    ctx.moveTo(b[0] + Math.cos(ang) * L * .6, b[1] + Math.sin(ang) * L * .6);
    ctx.lineTo(b[0] + Math.cos(ang + 2.4) * L, b[1] + Math.sin(ang + 2.4) * L);
    ctx.lineTo(b[0] + Math.cos(ang - 2.4) * L, b[1] + Math.sin(ang - 2.4) * L); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  var rafOn = false;
  function tick() {
    rafOn = false;
    var more = false;
    if (goal) {
      view.yaw += (goal.yaw - view.yaw) * .18; view.pitch += (goal.pitch - view.pitch) * .18;
      if (Math.abs(goal.yaw - view.yaw) + Math.abs(goal.pitch - view.pitch) < .003) { view.yaw = goal.yaw; view.pitch = goal.pitch; goal = null; } else more = true;
    }
    if (anim) {
      var t = Math.min(1, (performance.now() - anim.t0) / anim.ms), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      anim.th = anim.full * e;
      if (t >= 1) { var done = anim.done; cols = turn(cols, anim.m); anim = null; if (done) done(); } else more = true;
    }
    draw();
    if (more) kick();
  }
  function kick() { if (!rafOn) { rafOn = true; requestAnimationFrame(tick); } }
  function setView(y, p, now) { if (now || REDUCED) { view.yaw = y; view.pitch = p; goal = null; draw(); } else { goal = { yaw: y, pitch: p }; kick(); } }
  function play(m, done) {
    var n = m.length > 1 ? (m.charAt(1) === '2' ? 2 : -1) : 1;
    if (REDUCED) { cols = turn(cols, m); draw(); if (done) done(); return; }
    GK.sfx.scratch(); setTimeout(GK.sfx.flip, 120);
    anim = { m: m, a: FACES[FI[m.charAt(0)]].n, full: n * Math.PI / 2, th: 0, t0: performance.now(), ms: n === 2 ? 700 : 480, done: done };
    kick();
  }
  function makeStage() {
    var st = GK.el('div', { class: 'gk-cs-stage' });
    cv = GK.el('canvas', { class: 'gk-cs-cv', role: 'img', 'aria-label': 'A 3D 2x2 cube. Drag to look at every side.' });
    ctx = cv.getContext('2d');
    var drag = null;
    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; goal = null; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) return;
      view.yaw += (e.clientX - drag.x) * .012; view.pitch = Math.max(-1.45, Math.min(1.45, view.pitch + (e.clientY - drag.y) * .012));
      drag = { x: e.clientX, y: e.clientY }; kick();
    });
    cv.addEventListener('pointerup', function () { drag = null; });
    cv.addEventListener('pointercancel', function () { drag = null; });
    st.appendChild(cv);
    st.appendChild(GK.el('div', { class: 'gk-cs-kubo', 'aria-hidden': 'true', html: KUBO }));
    var rv = GK.el('button', { type: 'button', class: 'gk-cs-rv', text: '↺ Front view', 'aria-label': 'Turn the 3D cube back to the front view' });
    rv.addEventListener('click', function () { GK.sfx.tap(); setView(-0.62, 0.5); });
    st.appendChild(rv);
    return st;
  }
  var KUBO = '<svg viewBox="0 0 120 150"><g class="gk-cs-kb">' +
    '<path d="M60 20 V6" stroke="#9fb3c8" stroke-width="4"/><circle class="gk-cs-bulb" cx="60" cy="6" r="6" fill="#ff5c8a"/>' +
    '<rect x="14" y="20" width="92" height="70" rx="22" fill="#7fd6cb" stroke="#2c6f6a" stroke-width="4"/>' +
    '<rect x="26" y="32" width="68" height="44" rx="14" fill="#1f2a44"/>' +
    '<g class="gk-cs-eyes"><rect x="38" y="42" width="12" height="16" rx="6" fill="#7ef0ff"/><rect x="70" y="42" width="12" height="16" rx="6" fill="#7ef0ff"/></g>' +
    '<text class="gk-cs-qm" x="60" y="62" text-anchor="middle" font-size="26" font-weight="800" fill="#ffe14d" opacity="0">?</text>' +
    '<path class="gk-cs-smile" d="M48 64 q12 8 24 0" stroke="#7ef0ff" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<circle cx="12" cy="56" r="7" fill="#ffb3c7"/><circle cx="108" cy="56" r="7" fill="#ffb3c7"/>' +
    '<rect x="34" y="94" width="52" height="40" rx="14" fill="#a9b8ff" stroke="#4b57a8" stroke-width="4"/>' +
    '<rect x="50" y="104" width="20" height="20" rx="4" fill="#ffd23a" stroke="#4b57a8" stroke-width="2"/><path d="M60 104 v20 M50 114 h20" stroke="#4b57a8" stroke-width="2"/>' +
    '<path class="gk-cs-arm" d="M34 104 q-16 6 -20 20" stroke="#4b57a8" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path class="gk-cs-arm2" d="M86 104 q16 6 20 20" stroke="#4b57a8" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '</g></svg>';
  function mood(m) {
    var k = root.querySelector('.gk-cs-kubo'); if (!k) return;
    k.classList.remove('cheer', 'think'); void k.offsetWidth; if (m) k.classList.add(m);
  }

  var LEVELS = [
    { key: 'solve', label: '1 Solve my cube' },
    { key: 'learn', label: '2 Learn the moves' },
    { key: 'practice', label: '3 Practice cube' },
  ];
  var f, lv, panel, ph = '', busy = false, stream = null;
  function btn(text, cls, fn, aria) { var b = GK.el('button', { type: 'button', class: cls || 'gk-tool', text: text }); if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', function () { if (!busy) fn(b); }); return b; }
  function start(key) {
    stopCam(); busy = false; anim = null; arrow = ''; hiFace = -1;
    lv = LEVELS.filter(function (l) { return l.key === key; })[0] || LEVELS[0];
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-cs-wrap' });
    wrap.appendChild(makeStage());
    panel = GK.el('div', { class: 'gk-cs-panel' });
    wrap.appendChild(panel);
    f.area.appendChild(wrap);
    setView(-0.62, 0.5, true);
    mood('');
    if (lv.key === 'solve') solveStart(); else if (lv.key === 'learn') learnStart(); else practiceStart();
  }
  function clear() { panel.innerHTML = ''; return panel; }
  function finishLevel(title, text) {
    stopCam();
    GK.finish(f, { title: title, text: text, sheet: root.dataset.sheet, onReplay: function () { start(lv.key); } });
  }

  /* ---------- Level 1: solve my real cube ---------- */
  var SCAN = [
    { f: 'F', v: [-0.3, 0.25], t: 'Hold your cube with any side facing the camera. This is the FRONT. Remember which side is on top.' },
    { f: 'R', v: [-1.27, 0.25], t: 'Turn the whole cube to the left, so its RIGHT side faces the camera. Keep the same side on top.' },
    { f: 'B', v: [-2.84, 0.25], t: 'Turn it to the left again. Now the BACK faces the camera.' },
    { f: 'L', v: [-4.41, 0.25], t: 'Turn it to the left once more. Now the LEFT side faces the camera.' },
    { f: 'U', v: [-0.3, 1.3], t: 'Turn it left again so the front faces the camera. Now tip the TOP toward the camera, so the front side goes down.' },
    { f: 'D', v: [-0.3, -1.3], t: 'Tip it back. Now tip the BOTTOM toward the camera, so the front side goes up.' },
  ];
  var FNAME = { U: 'Top', L: 'Left', F: 'Front', R: 'Right', B: 'Back', D: 'Bottom' };
  var scanI = 0, picked = 'W', sol = [], stepI = 0, startCols = null;
  function solveStart() {
    ph = 'start'; cols = []; for (var i = 0; i < 24; i++) cols.push(''); draw();
    f.progress(0, 0);
    var p = clear();
    p.appendChild(GK.el('h3', { text: 'Let’s solve your 2x2 cube!' }));
    p.appendChild(GK.el('p', { text: 'Grab a real 2x2 cube. Kubo needs to see all 6 sides. Then Kubo shows you every turn, one at a time.' }));
    var row = GK.el('div', { class: 'gk-cs-choose' });
    row.appendChild(btn('📷 Scan with the camera', 'gk-cs-pick', camStart));
    row.appendChild(btn('🎨 Tap to paint the colors', 'gk-cs-pick alt', function () { paintStart(); }));
    p.appendChild(row);
    p.appendChild(GK.el('p', { class: 'gk-cs-note', text: 'Grown-ups: the camera picture is read on this device only. It is never saved, uploaded or sent anywhere, and the camera turns off as soon as the 6 sides are done.' }));
    f.say('Pick how Kubo should look at your cube.');
  }
  function stopCam() { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } }
  function camStart() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { f.say('This browser cannot use a camera here. Let’s paint the colors instead.', 'bad'); return paintStart(); }
    f.say('Your browser will ask to use the camera. A grown-up can tap Allow.');
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(function (s) {
      stream = s; scanI = 0; ph = 'scan'; cols = []; for (var i = 0; i < 24; i++) cols.push(''); scanFace();
    }).catch(function () { f.say('The camera did not start. No problem: tap to paint the colors instead.', 'bad'); paintStart(); });
  }
  function scanFace() {
    var sc = SCAN[scanI], fi = FI[sc.f], p = clear();
    hiFace = fi; setView(sc.v[0], sc.v[1]); f.progress(scanI, 6);
    p.appendChild(GK.el('h3', { text: 'Side ' + (scanI + 1) + ' of 6: ' + FNAME[sc.f] }));
    p.appendChild(GK.el('p', { text: sc.t }));
    var cam = GK.el('div', { class: 'gk-cs-cam' }), vid = GK.el('video', { autoplay: '', muted: '', playsinline: '' });
    vid.muted = true; vid.srcObject = stream; cam.appendChild(vid); try { vid.play().catch(function () { }); } catch (e) { }
    var guide = GK.el('div', { class: 'gk-cs-guide' }), cells = [];
    for (var i = 0; i < 4; i++) { var c = btn('', 'gk-cs-gc', (function (k) { return function () { cycle(fi * 4 + k); }; })(i), 'Sticker ' + (i + 1) + ', tap to change its color'); cells.push(c); guide.appendChild(c); }
    cam.appendChild(guide); p.appendChild(cam);
    var row = GK.el('div', { class: 'gk-cs-row' });
    var snap = btn('📸 Take picture', 'gk-big', function () {
      if (!readCells(vid, fi)) return f.say('The camera is still waking up. Try again in a second.');
      GK.sfx.match(); paintCells(); snap.hidden = true; ok.hidden = false; again.hidden = false;
      f.say('Kubo sees ' + [0, 1, 2, 3].map(function (k) { return CNAME[cols[fi * 4 + k]]; }).join(', ') + '. Tap a square to fix a color, or go on.', 'good');
    });
    var ok = btn('✓ Next side', 'gk-big', function () { GK.sfx.pop(); scanI++; if (scanI < 6) scanFace(); else { stopCam(); paintStart(true); } });
    var again = btn('↺ Take it again', 'gk-tool', function () { for (var k = 0; k < 4; k++) cols[fi * 4 + k] = ''; draw(); paintCells(); snap.hidden = false; ok.hidden = true; again.hidden = true; });
    ok.hidden = true; again.hidden = true;
    row.appendChild(snap); row.appendChild(ok); row.appendChild(again); p.appendChild(row);
    p.appendChild(btn('Stop the camera and paint instead', 'gk-cs-link', function () { stopCam(); paintStart(true); }));
    function paintCells() { cells.forEach(function (c, k) { var v = cols[fi * 4 + k]; c.style.background = v ? COL[v] : 'transparent'; c.classList.toggle('on', !!v); }); }
    function cycle(s) { if (!cols[s]) return; cols[s] = PAL[(PAL.indexOf(cols[s]) + 1) % 6]; GK.sfx.tap(); draw(); paintCells(); f.say('Now it is ' + CNAME[cols[s]] + '.'); }
    f.say('Line up the 4 stickers inside the square, then take the picture.');
  }
  function readCells(vid, fi) {
    var vw = vid.videoWidth, vh = vid.videoHeight; if (!vw) return false;
    var side = Math.min(vw, vh), sc = Math.min(1, 480 / side), cvs = document.createElement('canvas'), w = Math.round(side * sc);
    cvs.width = w; cvs.height = w;
    var x2 = cvs.getContext('2d'); x2.drawImage(vid, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, w, w);
    var g = w * .64, g0 = (w - g) / 2, cell = g / 2;
    for (var k = 0; k < 4; k++) {
      var cx = g0 + cell * ((k & 1) + .5), cy = g0 + cell * ((k >> 1) + .5), r = Math.max(2, Math.round(cell * .2));
      var d = x2.getImageData(Math.round(cx - r), Math.round(cy - r), r * 2, r * 2).data, R = 0, G = 0, B = 0, n = d.length / 4;
      for (var i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; }
      cols[fi * 4 + k] = classify(R / n, G / n, B / n);
    }
    draw(); return true;
  }
  function classify(r, g, b) {
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0, v = mx / 255, h = 0, d = mx - mn;
    if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    if (s < .3 && v > .4) return 'W';
    if (h < 12 || h >= 330) return 'R';
    if (h < 38) return 'O';
    if (h < 75) return 'Y';
    if (h < 165) return 'G';
    if (h < 265) return 'B';
    return 'R';
  }
  function paintStart(fromScan) {
    ph = 'paint'; hiFace = -1; setView(-0.62, 0.5); f.progress(0, 0);
    if (!fromScan && cols.every(function (c) { return !c; })) { cols = []; for (var i = 0; i < 24; i++) cols.push(''); }
    var p = clear();
    p.appendChild(GK.el('h3', { text: fromScan ? 'Check the colors' : 'Paint your cube' }));
    p.appendChild(GK.el('p', { text: fromScan ? 'Compare each side with your real cube. Tap a square to fix it. Drag the 3D cube to look around.' :
      'Pick a color, then tap the squares to match your cube. Turn the cube left to see Right, Back and Left, and tip it for Top and Bottom.' }));
    var pal = GK.el('div', { class: 'gk-cs-pal', role: 'group', 'aria-label': 'Paint colors' });
    PAL.forEach(function (c) {
      var b = btn('', 'gk-cs-sw' + (c === picked ? ' on' : ''), function () { picked = c; GK.sfx.tap(); pal.querySelectorAll('.gk-cs-sw').forEach(function (x) { x.classList.toggle('on', x.dataset.c === c); }); f.say('Painting with ' + CNAME[c] + '.'); }, CNAME[c]);
      b.dataset.c = c; b.style.background = COL[c]; b.appendChild(GK.el('span', { class: 'gk-cs-cnt' })); pal.appendChild(b);
    });
    p.appendChild(pal);
    var net = GK.el('div', { class: 'gk-cs-net' });
    ['U', 'L', 'F', 'R', 'B', 'D'].forEach(function (fk) {
      var fi = FI[fk], card = GK.el('div', { class: 'gk-cs-face' });
      card.appendChild(GK.el('b', { text: FNAME[fk] + (fk === 'U' ? ' (front edge down)' : fk === 'D' ? ' (front edge up)' : '') }));
      var gr = GK.el('div', { class: 'gk-cs-g2' });
      for (var k = 0; k < 4; k++) {
        (function (s) {
          var c = btn('', 'gk-cs-st', function () { cols[s] = picked; GK.sfx.pop(); paintNet(); draw(); }, FNAME[fk] + ' sticker ' + ((s & 3) + 1));
          c.dataset.s = s; gr.appendChild(c);
        })(fi * 4 + k);
      }
      card.addEventListener('pointerenter', function () { hiFace = fi; draw(); });
      card.addEventListener('pointerleave', function () { hiFace = -1; draw(); });
      card.appendChild(gr); net.appendChild(card);
    });
    p.appendChild(net);
    var row = GK.el('div', { class: 'gk-cs-row' });
    row.appendChild(btn('🧠 Solve it!', 'gk-big', check));
    row.appendChild(btn('Start over', 'gk-tool', function () { solveStart(); }));
    p.appendChild(row);
    paintNet(); draw();
    if (!fromScan) f.say('Pick a color and start tapping.');
    else f.say('All 6 sides scanned! Check the colors, then press Solve it.', 'good');
  }
  function paintNet() {
    panel.querySelectorAll('.gk-cs-st').forEach(function (c) { var v = cols[+c.dataset.s]; c.style.background = v ? COL[v] : ''; c.classList.toggle('on', !!v); c.classList.remove('gk-cs-bad'); });
    panel.querySelectorAll('.gk-cs-sw').forEach(function (b) { var n = cols.filter(function (x) { return x === b.dataset.c; }).length; b.firstChild.textContent = n + '/4'; b.classList.toggle('full', n === 4); b.classList.toggle('over', n > 4); });
  }
  function check() {
    var empty = cols.filter(function (c) { return !c; }).length;
    if (empty) { GK.bad(); mood('think'); return f.say('Paint all 24 squares first. ' + empty + ' to go.', 'bad'); }
    ph = 'think'; busy = true; mood('think');
    f.say('Kubo is thinking hard...');
    setTimeout(function () {
      var r = solve(cols); busy = false;
      if (r.err) {
        ph = 'paint'; GK.bad();
        if (r.err === 'count') {
          var off = PAL.filter(function (c) { return (r.count[c] || 0) !== 4; }).map(function (c) { return CNAME[c] + ' ' + (r.count[c] || 0); });
          return f.say('Every color must be used exactly 4 times. Check these: ' + off.join(', ') + '.', 'bad');
        }
        if (r.err === 'corner') return f.say('Some of these colors cannot sit together on one corner piece. Drag the 3D cube around and compare it with your cube.', 'bad');
        return f.say('So close! One corner looks twisted or two squares are swapped. Check each side again.', 'bad');
      }
      sol = r.moves; stepI = 0; startCols = cols.slice();
      GK.good(panel.querySelector('.gk-big'));
      stepsStart();
    }, 60);
  }
  function stepsStart() {
    ph = 'steps'; mood('cheer'); hiFace = -1;
    if (!sol.length) { f.say('Your cube is already solved!', 'good'); return setTimeout(solvedEnd, 900); }
    var p = clear();
    p.appendChild(GK.el('h3', { text: 'Kubo found a way in ' + sol.length + ' turn' + (sol.length > 1 ? 's' : '') + '!' }));
    var hold = GK.el('div', { class: 'gk-cs-hold' });
    var mini = GK.el('div', { class: 'gk-cs-g2 mini', 'aria-hidden': 'true' });
    for (var k = 0; k < 4; k++) { var c = GK.el('span'); c.style.background = COL[startCols[FI.F * 4 + k]]; mini.appendChild(c); }
    hold.appendChild(mini);
    hold.appendChild(GK.el('p', { text: 'Hold your cube like your first side: these 4 squares facing you, the same side on top. Keep holding it this way for every turn.' }));
    p.appendChild(hold);
    var chips = GK.el('div', { class: 'gk-cs-chips', 'aria-hidden': 'true' });
    sol.forEach(function (m) { chips.appendChild(GK.el('span', { text: m })); });
    p.appendChild(chips);
    p.appendChild(GK.el('div', { class: 'gk-cs-move', 'aria-live': 'polite' }));
    var row = GK.el('div', { class: 'gk-cs-row' });
    row.appendChild(btn('◀ Back', 'gk-tool gk-cs-back', stepBack));
    row.appendChild(btn('Show again', 'gk-tool', function () { var c0 = cols.slice(); busy = true; arrow = ''; play(sol[stepI], function () { setTimeout(function () { cols = c0; busy = false; showStep(); }, 400); }); }));
    row.appendChild(btn('I did it ▶', 'gk-big gk-cs-next', stepNext));
    p.appendChild(row);
    setView(-0.62, 0.5); showStep();
  }
  function showStep() {
    f.progress(stepI, sol.length);
    var m = sol[stepI], box = panel.querySelector('.gk-cs-move');
    panel.querySelectorAll('.gk-cs-chips span').forEach(function (c, i) { c.className = i < stepI ? 'done' : i === stepI ? 'now' : ''; });
    box.innerHTML = '';
    box.appendChild(GK.el('b', { text: m }));
    box.appendChild(GK.el('span', { text: 'Turn ' + (stepI + 1) + ' of ' + sol.length + ': ' + words(m) }));
    panel.querySelector('.gk-cs-back').disabled = stepI === 0;
    arrow = m; draw();
    f.say(words(m) + ' Then press I did it.');
  }
  function stepNext() {
    busy = true; arrow = ''; GK.sfx.tap();
    play(sol[stepI], function () {
      busy = false; stepI++; GK.sfx.coin(); mood('cheer');
      if (stepI >= sol.length) { f.progress(sol.length, sol.length); arrow = ''; draw(); f.say('Solved! Every side is one color!', 'good'); busy = true; setTimeout(function () { busy = false; solvedEnd(); }, 1200); }
      else showStep();
    });
  }
  function stepBack() {
    if (!stepI) return;
    stepI--; var m = sol[stepI], inv = m.length > 1 ? (m.charAt(1) === '2' ? m : m.charAt(0)) : m + "'";
    busy = true; arrow = ''; play(inv, function () { busy = false; showStep(); });
  }
  function solvedEnd() {
    finishLevel('Your cube is solved!', 'Kubo found ' + sol.length + ' turn' + (sol.length === 1 ? '' : 's') + ' and you did them all. Mix it up and scan it again, or try Practice cube to solve one on screen.');
  }

  /* ---------- Level 2: learn the moves ---------- */
  var LEARN = ['R', "R'", 'U', "U'", 'F', "F'", 'R2', 'U2', 'F2'], lRound = 0, lMove = '', lLast = '', lMiss = 0;
  function learnStart() {
    ph = 'learn'; lRound = 0; cols = SOLVED.slice();
    var p = clear();
    p.appendChild(GK.el('h3', { text: 'Cube letters' }));
    p.appendChild(GK.el('p', { class: 'gk-cs-key', html: '<b>R</b> right side, <b>U</b> top (up), <b>F</b> front. A plain letter turns that side clockwise, as if you look straight at it. <b>\'</b> (say “prime”) turns it the other way. <b>2</b> means a half turn.' }));
    p.appendChild(GK.el('div', { class: 'gk-cs-opts', role: 'group', 'aria-label': 'Which turn was it?' }));
    var row = GK.el('div', { class: 'gk-cs-row' });
    row.appendChild(btn('👀 Watch again', 'gk-tool', function () { showLearn(); }));
    p.appendChild(row);
    learnRound();
  }
  function learnRound() {
    f.progress(lRound, 8);
    do { lMove = GK.pick(LEARN); } while (lMove === lLast);
    lLast = lMove; lMiss = 0;
    var opts = [lMove], pool = GK.shuffle(LEARN.filter(function (m) { return m !== lMove; }));
    var twin = pool.filter(function (m) { return m.charAt(0) === lMove.charAt(0); })[0];
    if (twin) opts.push(twin);
    pool.forEach(function (m) { if (opts.length < 4 && opts.indexOf(m) < 0) opts.push(m); });
    var box = panel.querySelector('.gk-cs-opts'); box.innerHTML = '';
    GK.shuffle(opts).forEach(function (m) {
      var b = btn('', 'gk-cs-opt', function () { learnPick(b, m); }); b.dataset.m = m;
      b.appendChild(GK.el('b', { text: m })); b.appendChild(GK.el('small', { text: short(m) })); box.appendChild(b);
    });
    f.say('Watch Kubo turn the cube. Which turn was it?');
    setTimeout(showLearn, 500);
  }
  function showLearn() {
    if (busy || ph !== 'learn') return;
    busy = true; cols = SOLVED.slice(); setView(-0.62, 0.5, true); draw();
    setTimeout(function () { play(lMove, function () { busy = false; }); }, 250);
  }
  function learnPick(b, m) {
    if (m === lMove) {
      GK.flash(b, true); GK.good(b); mood('cheer'); lRound++; busy = true;
      f.say('Yes! ' + m + ' means ' + short(m) + '.', 'good');
      setTimeout(function () { busy = false; if (lRound >= 8) finishLevel('You can read cube letters!', 'R, U, F, prime and 2 are the turns every cube solution uses. Now try Practice cube, or solve your real cube.'); else learnRound(); }, 1400);
    } else {
      lMiss++; GK.flash(b, false); GK.bad(); mood('think');
      f.say(m + ' would be: ' + words(m).toLowerCase() + ' Watch again!', 'bad');
      if (lMiss > 1) panel.querySelectorAll('.gk-cs-opt').forEach(function (x) { if (x.dataset.m === lMove) x.classList.add('gk-cs-hint'); });
      setTimeout(showLearn, 700);
    }
  }

  /* ---------- Level 3: practice cube on screen ---------- */
  var PLEN = [3, 5, 7], pI = 0, pMoves = 0;
  function practiceStart() {
    ph = 'practice'; pI = 0;
    var p = clear();
    p.appendChild(GK.el('h3', { text: 'Practice cube' }));
    p.appendChild(GK.el('p', { class: 'gk-cs-pinfo' }));
    var pad = GK.el('div', { class: 'gk-cs-pad', role: 'group', 'aria-label': 'Turn buttons' });
    ['R', "R'", 'U', "U'", 'F', "F'"].forEach(function (m) {
      var b = btn('', 'gk-cs-opt', function () { practiceTurn(m); }, m + ': ' + short(m)); b.dataset.m = m;
      b.appendChild(GK.el('b', { text: m })); b.appendChild(GK.el('small', { text: short(m) })); pad.appendChild(b);
    });
    p.appendChild(pad);
    var row = GK.el('div', { class: 'gk-cs-row' });
    row.appendChild(btn('💡 Hint', 'gk-tool', practiceHint));
    row.appendChild(btn('New mix', 'gk-tool', function () { practiceCube(); }));
    p.appendChild(row);
    busy = true; f.say('Kubo is mixing a cube...');
    setTimeout(function () { buildTables(); busy = false; practiceCube(); }, 40);
  }
  function practiceCube() {
    var L = PLEN[pI], c, tries = 0;
    do { c = SOLVED.slice(); var last = ''; for (var i = 0; i < L; i++) { var m; do { m = GK.pick(SOLVER_MOVES); } while (m.charAt(0) === last); last = m.charAt(0); c = turn(c, m); } } while (solve(c).moves.length < L - 1 && ++tries < 40);
    cols = c; pMoves = 0; arrow = ''; f.progress(pI, 3); setView(-0.62, 0.5); draw();
    panel.querySelector('.gk-cs-pinfo').textContent = 'Cube ' + (pI + 1) + ' of 3: Kubo mixed it with ' + L + ' turns. Turn it back until every side is one color. Drag the cube to look at the back.';
    f.say('Cube ' + (pI + 1) + '. Can you solve it? Tap Hint if you get stuck.');
  }
  function practiceTurn(m) {
    busy = true; arrow = ''; pMoves++;
    panel.querySelectorAll('.gk-cs-hint').forEach(function (x) { x.classList.remove('gk-cs-hint'); });
    play(m, function () {
      busy = false;
      if (solvedCols(cols)) {
        GK.sfx.match(); GK.good(panel.querySelector('.gk-cs-pad')); mood('cheer'); pI++; f.progress(pI, 3); busy = true;
        f.say('Solved in ' + pMoves + ' turns!', 'good');
        setTimeout(function () { busy = false; if (pI >= 3) finishLevel('Three cubes solved!', 'You solved 3 mixed cubes on screen. Grab a real 2x2 cube and try level 1, Solve my cube.'); else practiceCube(); }, 1500);
      } else f.say(m + ': ' + short(m) + '.');
    });
  }
  function practiceHint() {
    var r = solve(cols); if (r.err || !r.moves.length) return;
    var m = r.moves[0], base = m.charAt(1) === '2' ? m.charAt(0) : m;
    arrow = m; draw(); mood('think'); GK.sfx.tap();
    panel.querySelectorAll('.gk-cs-opt').forEach(function (x) { x.classList.toggle('gk-cs-hint', x.dataset.m === base); });
    f.say('Kubo says: ' + words(m) + (m.charAt(1) === '2' ? ' Tap ' + base + ' two times.' : '') + ' ' + r.moves.length + ' turn' + (r.moves.length > 1 ? 's' : '') + ' to go.');
  }

  /* ---------- Start ---------- */
  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 8, onLevel: start });
  window.addEventListener('resize', function () { draw(); });
  start('solve');

  GK.solve = function () {
    if (busy || anim) return;
    if (lv.key === 'solve') {
      if (ph === 'start') return paintStart();
      if (ph === 'scan') { stopCam(); return paintStart(true); }
      if (ph === 'paint') {
        var c = SOLVED.slice(); for (var i = 0; i < 14; i++) c = turn(c, GK.pick(['R', 'U', 'F', 'L', 'D', 'B', "R'", 'U2']));
        cols = c; paintNet(); draw(); return check();
      }
      if (ph === 'steps') return stepNext();
    } else if (lv.key === 'learn') {
      panel.querySelectorAll('.gk-cs-opt').forEach(function (x) { if (x.dataset.m === lMove) x.click(); });
    } else if (ph === 'practice') {
      var r = solve(cols); if (r.moves && r.moves.length) { var m = r.moves[0]; practiceTurn(m.charAt(1) === '2' ? m.charAt(0) : m); }
    }
  };
})();
