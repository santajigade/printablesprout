/* Biscuit's Long Division Bakery (ages 9 to 10).
   Share a big cookie order equally into tins, one place at a time: divide, multiply,
   subtract, bring down. Leftover trays are unpacked into tens and ones on the counter,
   and the remainder goes to Biscuit the badger. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'two', label: '1 Two digit orders' },
    { key: 'three', label: '2 Three digit orders' },
    { key: 'four', label: '3 Four digit orders' },
  ];
  var PLAN = { two: ['a', 'r', 'lt', 'a', 'ltr', 'r'], three: ['r', 'z', 'lt', 'zr', 'ltr'], four: ['lt', 'z', 'r', 'ltz'] };
  var DIG = { two: 2, three: 3, four: 4 };
  var DR = { two: [2, 6], three: [3, 8], four: [4, 9] };
  var PL = ['ones', 'tens', 'hundreds', 'thousands'];
  var TINC = ['#f28aa0', '#7cc6e8', '#ffd35c', '#9ad47a', '#c4a0ee', '#ffab6b', '#6fd3c0', '#f4a3d6', '#a8b8f0'];
  var STEPS = [['div', 'Divide'], ['mul', 'Multiply'], ['sub', 'Subtract'], ['bring', 'Bring down']];
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CW = 34, X0 = 86, RH = 40;

  var f, sc = {}, probs, pi, D, n, d, N, col, P, stage, Q, rows, curRow, pStart, qd, typed, tries, misses, tok = 0, idleT, help;

  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 600) : ms); }
  function place() { return n - 1 - col; }
  function pname(k, v) { var s = PL[k]; return v === 1 ? s.slice(0, -1) : s; }

  /* ---------- Orders for each level ---------- */
  function qstr(N, d) { return String(Math.floor(N / d)); }
  function fits(kind, N, d, nn) {
    var s = String(N), q = qstr(N, d), r = N % d, D0 = +s[0];
    if (s.length !== nn) return false;
    if (/r/.test(kind) !== (r > 0) && kind !== 'z' && kind !== 'ltz') return false;
    if (/lt/.test(kind) ? D0 >= d : D0 < d) return false;
    if (/z/.test(kind) && q.slice(0, -1).indexOf('0') < 0) return false;
    if (!/z/.test(kind) && q.indexOf('0') >= 0) return false;
    return true;
  }
  function makeProbs(L) {
    return PLAN[L].map(function (kind, i) {
      var lo = DR[L][0], hi = DR[L][1], nn = DIG[L];
      if (L === 'two' && i >= 4) { lo = 3; hi = 9; }
      for (var t = 0; t < 5000; t++) {
        var dd = GK.rand(lo, hi), NN = GK.rand(Math.pow(10, nn - 1), Math.pow(10, nn) - 1);
        if (fits(kind, NN, dd, nn)) return { N: NN, d: dd };
      }
      return { N: nn === 2 ? 84 : nn === 3 ? 618 : 2745, d: nn === 2 ? 4 : nn === 3 ? 3 : 6 };
    });
  }

  /* ---------- Art ---------- */
  function icon(k, x, y, s, cls) {
    var c = cls ? ' class="' + cls + '"' : '', h = s / 2;
    if (k === 0) return '<g' + c + '><circle cx="' + (x + h) + '" cy="' + (y + h) + '" r="' + h * .92 + '" fill="#e0a95c" stroke="#8a5a2a" stroke-width="1.6"/><circle cx="' + (x + h * .7) + '" cy="' + (y + h * .8) + '" r="' + s * .08 + '" fill="#5a3418"/><circle cx="' + (x + h * 1.3) + '" cy="' + (y + h * 1.1) + '" r="' + s * .08 + '" fill="#5a3418"/></g>';
    if (k === 1) return '<g' + c + '><rect x="' + (x + s * .2) + '" y="' + y + '" width="' + s * .6 + '" height="' + s + '" rx="' + s * .2 + '" fill="#f0bf6e" stroke="#8a5a2a" stroke-width="1.6"/><path d="M' + (x + s * .2) + ' ' + (y + s * .35) + 'h' + s * .6 + 'M' + (x + s * .2) + ' ' + (y + s * .65) + 'h' + s * .6 + '" stroke="#8a5a2a" stroke-width="1.3"/></g>';
    if (k === 2) return '<g' + c + '><rect x="' + x + '" y="' + (y + s * .15) + '" width="' + s + '" height="' + s * .7 + '" rx="3" fill="#cfd6e2" stroke="#59606e" stroke-width="1.6"/><circle cx="' + (x + s * .3) + '" cy="' + (y + s * .38) + '" r="' + s * .12 + '" fill="#e0a95c"/><circle cx="' + (x + s * .7) + '" cy="' + (y + s * .38) + '" r="' + s * .12 + '" fill="#e0a95c"/><circle cx="' + (x + s * .3) + '" cy="' + (y + s * .64) + '" r="' + s * .12 + '" fill="#e0a95c"/><circle cx="' + (x + s * .7) + '" cy="' + (y + s * .64) + '" r="' + s * .12 + '" fill="#e0a95c"/></g>';
    return '<g' + c + '><rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="3" fill="#c48a4a" stroke="#6a4520" stroke-width="1.6"/><path d="M' + x + ' ' + y + 'l' + s + ' ' + s + 'M' + (x + s) + ' ' + y + 'l' + -s + ' ' + s + '" stroke="#6a4520" stroke-width="1.4"/></g>';
  }
  function badger() {
    return '<g class="gk-ld-bb"><path d="M38 -60 q30 -6 34 18 q-18 -4 -30 4Z" fill="#6c717c" stroke="#3d3f46" stroke-width="3"/>' +
      '<ellipse cx="0" cy="-58" rx="50" ry="62" fill="#8a909b" stroke="#3d3f46" stroke-width="3.5"/>' +
      '<path d="M-32 -96 Q0 -104 32 -96 L38 -10 Q0 4 -38 -10Z" fill="#fff" stroke="#c9ced8" stroke-width="3"/><rect x="-14" y="-52" width="28" height="20" rx="6" fill="#ffd9e2" stroke="#e58aa0" stroke-width="2.5"/>' +
      '<g class="gk-ld-arm"><ellipse cx="-50" cy="-70" rx="13" ry="26" fill="#8a909b" stroke="#3d3f46" stroke-width="3" transform="rotate(25 -50 -70)"/></g>' +
      '<ellipse cx="50" cy="-70" rx="13" ry="26" fill="#8a909b" stroke="#3d3f46" stroke-width="3" transform="rotate(-25 50 -70)"/>' +
      '<g class="gk-ld-head"><circle cx="-30" cy="-158" r="10" fill="#2f3036"/><circle cx="30" cy="-158" r="10" fill="#2f3036"/>' +
      '<ellipse cx="0" cy="-132" rx="42" ry="36" fill="#fff" stroke="#3d3f46" stroke-width="3.5"/>' +
      '<ellipse cx="-17" cy="-136" rx="10" ry="24" fill="#2f3036" transform="rotate(-8 -17 -136)"/><ellipse cx="17" cy="-136" rx="10" ry="24" fill="#2f3036" transform="rotate(8 17 -136)"/>' +
      '<g class="gk-ld-eye"><circle cx="-17" cy="-132" r="5" fill="#fff"/><circle cx="17" cy="-132" r="5" fill="#fff"/><circle cx="-16" cy="-131" r="2.6" fill="#222"/><circle cx="18" cy="-131" r="2.6" fill="#222"/></g>' +
      '<path class="gk-ld-shut" d="M-23 -131 q6 4 12 0 M11 -131 q6 4 12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="-30" cy="-112" r="6" fill="#ffb3c0" opacity=".8"/><circle cx="30" cy="-112" r="6" fill="#ffb3c0" opacity=".8"/>' +
      '<ellipse cx="0" cy="-112" rx="8" ry="6" fill="#2f3036"/><path class="gk-ld-smile" d="M-10 -103 q10 9 20 0" stroke="#2f3036" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<ellipse class="gk-ld-munch" cx="0" cy="-100" rx="8" ry="6" fill="#7a2f2f"/>' +
      '<path d="M-28 -162 h56 v16 h-56Z" fill="#fff" stroke="#c9ced8" stroke-width="3"/><circle cx="-20" cy="-174" r="15" fill="#fff" stroke="#c9ced8" stroke-width="3"/><circle cx="20" cy="-174" r="15" fill="#fff" stroke="#c9ced8" stroke-width="3"/><circle cx="0" cy="-182" r="19" fill="#fff" stroke="#c9ced8" stroke-width="3"/><path d="M-26 -160 h52" stroke="#fff" stroke-width="6"/></g>' +
      '<text class="gk-ld-zz" x="40" y="-190" font-size="22" font-weight="800" fill="#6a7aa8">z z</text></g>';
  }
  function tin(cx, w, i, open) {
    var y = 246, h = 58, c = TINC[i % TINC.length];
    return '<rect x="' + (cx - w / 2) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9" fill="' + c + '" stroke="#5a3a2a" stroke-width="3"/>' +
      '<path d="M' + (cx - w / 2 + 4) + ' ' + (y + 12) + 'h' + (w - 8) + '" stroke="#fff" stroke-width="3" opacity=".6"/>' +
      (open ? '' : '<rect x="' + (cx - w / 2 - 3) + '" y="' + (y - 10) + '" width="' + (w + 6) + '" height="14" rx="6" fill="' + c + '" stroke="#5a3a2a" stroke-width="3"/>');
  }
  function scene() {
    var flags = '', i;
    for (i = 0; i < 16; i++) flags += '<path d="M' + (i * 40) + ' 6 l20 26 l20 -26Z" fill="' + TINC[i % 9] + '" stroke="#fff" stroke-width="2"/>';
    return '<svg class="gk-ld-scene" viewBox="0 0 600 400" role="img" aria-label="Biscuit the badger in his bakery with a tray of cookies and a row of tins">' +
      '<rect width="600" height="400" fill="#fff4e4"/><g fill="#ffe6cc">' + Array.apply(null, Array(10)).map(function (_, k) { return '<rect x="' + (k * 64) + '" y="0" width="32" height="310"/>'; }).join('') + '</g>' +
      '<path d="M0 6 H600" stroke="#c48a4a" stroke-width="3"/>' + flags +
      '<rect x="0" y="92" width="600" height="10" rx="4" fill="#b07a3c" stroke="#6a4520" stroke-width="2.5"/><g class="gk-ld-shelf"></g>' +
      '<rect x="166" y="108" width="426" height="98" rx="16" fill="#e9eef5" stroke="#8a93a3" stroke-width="3"/><rect x="176" y="116" width="406" height="82" rx="12" fill="#fff" opacity=".6"/>' +
      '<g class="gk-ld-pile"></g><g class="gk-ld-tag"></g>' +
      '<g transform="translate(82 330)"><g class="gk-ld-bisc">' + badger() + '</g></g>' +
      '<g class="gk-ld-tins"></g><g class="gk-ld-fly"></g>' +
      '<rect x="0" y="306" width="600" height="94" fill="#c98a52"/><rect x="0" y="300" width="600" height="14" rx="4" fill="#e7b07a" stroke="#8a5a2a" stroke-width="3"/>' +
      '<g stroke="#a86c38" stroke-width="3">' + [100, 200, 300, 400, 500].map(function (x) { return '<path d="M' + x + ' 318 v82"/>'; }).join('') + '</g>' +
      '<g class="gk-ld-ticket"></g></svg>';
  }
  function drawShelf() {
    var s = '', tot = probs.length, w = Math.min(70, 560 / tot);
    for (var i = 0; i < tot; i++) {
      var x = 24 + i * (w + 8), c = TINC[(i * 2) % 9], dn = i < pi;
      s += '<g' + (dn && i === pi - 1 ? ' class="gk-ld-pop"' : '') + ' opacity="' + (dn ? 1 : .28) + '"><rect x="' + x + '" y="56" width="' + w + '" height="36" rx="7" fill="' + (dn ? c : '#fff') + '" stroke="#5a3a2a" stroke-width="2.5"' + (dn ? '' : ' stroke-dasharray="5 4"') + '/>' +
        (dn ? '<path d="M' + (x + w / 2) + ' 56 v36 M' + x + ' 74 h' + w + '" stroke="#fff" stroke-width="4"/><path d="M' + (x + w / 2) + ' 56 q-12 -14 -2 -14 q2 6 2 14 q0 -8 2 -14 q10 0 -2 14" fill="#e2334f"/>' : '') + '</g>';
    }
    sc.shelf.innerHTML = s;
  }
  function grid(count, k, x0, y0, cols, s, gap, cls) {
    var o = '', show = Math.min(count, cols * 4);
    for (var i = 0; i < show; i++) o += icon(k, x0 + (i % cols) * (s + gap), y0 + Math.floor(i / cols) * (s + gap), s, cls);
    return o;
  }
  /* pile: how many of what place are still on the tray */
  function drawPile(count, k, cls) {
    var big = count <= 14, mid = count <= 30, sz = big ? 32 : mid ? 22 : 17, cols = big ? 11 : mid ? 15 : 20;
    sc.pile.innerHTML = grid(count, k, 186, big ? 134 : 124, cols, sz, big ? 4 : 3, cls) + (count > 80 ? '<text x="560" y="196" font-size="18" font-weight="800" fill="#8a5a2a">+' + (count - 80) + '</text>' : '');
  }
  function tag(t) { sc.tag.innerHTML = t ? '<rect x="400" y="94" width="186" height="30" rx="15" fill="#ffe27a" stroke="#c48a2a" stroke-width="2.5"/><text x="493" y="115" text-anchor="middle" font-size="17" font-weight="800" fill="#4a3010">' + t + '</text>' : ''; }
  function perTin() { var v = 0; for (var c in Q) if (/^\d$/.test(Q[c])) v += +Q[c] * Math.pow(10, n - 1 - c); return v; }
  /* tins: each holds q icons of place k (fresh) and a label with the running amount */
  function drawTins(q, k, fresh, short) {
    var o = '', w = Math.min(60, 420 / d - 8), left = short == null ? 1e9 : short;
    for (var i = 0; i < d; i++) {
      var cx = 178 + (i + .5) * (416 / d);
      o += tin(cx, w, i, true);
      var have = Math.max(0, Math.min(q, left)); left -= q;
      var s = Math.min(14, (w - 6) / 3), cols = 3, x0 = cx - (cols * (s + 2)) / 2;
      for (var j = 0; j < q; j++) {
        var gx = x0 + (j % cols) * (s + 2), gy = 238 - Math.floor(j / cols) * (s + 2);
        if (j < have) o += icon(k, gx, gy, s, fresh ? 'gk-ld-drop' : '');
        else o += '<rect x="' + gx + '" y="' + gy + '" width="' + s + '" height="' + s + '" rx="3" fill="none" stroke="#e2334f" stroke-width="2" stroke-dasharray="3 2"/>';
      }
      var lab = perTin();
      o += '<rect x="' + (cx - w / 2 + 3) + '" y="274" width="' + (w - 6) + '" height="24" rx="8" fill="#fff" opacity=".9"/><text x="' + cx + '" y="292" text-anchor="middle" font-size="' + (w < 44 ? 14 : 17) + '" font-weight="800" fill="#3a2410">' + (lab || '') + '</text>';
    }
    sc.tins.innerHTML = o;
  }
  function ticket() {
    sc.ticket.innerHTML = '<g transform="translate(300 356)"><rect x="-150" y="-30" width="300" height="58" rx="12" fill="#fffdf6" stroke="#6a4520" stroke-width="3"/><path d="M-150 -14 h300" stroke="#e2334f" stroke-width="3" stroke-dasharray="8 6"/>' +
      '<text x="0" y="16" text-anchor="middle" font-size="22" font-weight="800" fill="#3a2410">' + N + ' cookies into ' + d + ' tins</text></g>';
  }
  function mood(c) {
    var b = sc.bisc; b.classList.remove('hop', 'tilt', 'munch', 'nap'); void b.getBoundingClientRect();
    if (c) b.classList.add(c);
  }
  function wake() { clearTimeout(idleT); if (sc.bisc && sc.bisc.classList.contains('nap')) mood(''); var my = tok; idleT = setTimeout(function () { if (my === tok && stage !== 'busy') mood('nap'); }, 14000); }

  /* ---------- Chalkboard ---------- */
  function cx(c) { return X0 + c * CW + CW / 2; }
  function rowY(i) { return 106 + i * RH; }
  function txt(x, y, s, cls) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '">' + s + '</text>'; }
  function drawBoard() {
    var W = X0 + n * CW + 100, H = rowY(rows.length) + (stage === 'mul' || stage === 'sub' ? RH : 0) + 12, o = '';
    sc.board.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    o += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="16" fill="#2f5a46" stroke="#8a5a2a" stroke-width="6"/>';
    // highlight the part we are working on
    if (stage !== 'busy' && stage !== 'won' && curRow != null) {
      var hy = rowY(curRow) - 30, hx = X0 + pStart * CW - 2;
      o += '<rect x="' + hx + '" y="' + hy + '" width="' + ((col - pStart + 1) * CW + 4) + '" height="38" rx="8" fill="#ffe27a" opacity=".28" stroke="#ffe27a" stroke-width="2"/>';
    }
    o += txt(X0 - 26, rowY(0), d, 'gk-ld-ch');
    o += '<path d="M' + (X0 - 6) + ' ' + (rowY(0) - 34) + ' q12 20 0 42 M' + (X0 - 6) + ' ' + (rowY(0) - 34) + ' H' + (X0 + n * CW + 4) + '" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    for (var c = 0; c < n; c++) {
      if (Q[c] != null) o += txt(cx(c), 52, Q[c], 'gk-ld-ch q');
      var next = stage === 'bring' && c === col + 1;
      o += '<text x="' + cx(c) + '" y="' + rowY(0) + '" class="gk-ld-ch' + (next ? ' nx' : '') + (c <= col ? '' : ' dim') + '"' + (next ? ' data-bring="1"' : '') + '>' + D[c] + '</text>';
    }
    if (sc.rem) o += txt(cx(n - 1) + 26, 52, 'R ' + sc.rem, 'gk-ld-ch q l');
    for (var i = 1; i < rows.length; i++) {
      var r = rows[i], y = rowY(i), cs = Object.keys(r.cells).map(Number);
      for (var k in r.cells) o += txt(cx(+k), y, r.cells[k], 'gk-ld-ch' + (r.fresh === +k ? ' dn' : ''));
      if (r.minus) {
        var a = Math.min.apply(null, cs), b = Math.max.apply(null, cs);
        o += txt(cx(a) - 26, y, '\u2212', 'gk-ld-ch m') + '<path d="M' + (cx(a) - 34) + ' ' + (y + 8) + ' H' + (cx(b) + 16) + '" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
      }
    }
    if (stage === 'mul' || stage === 'sub') {
      var y2 = rowY(rows.length), s = typed || '?', st = col - s.length + 1;
      o += '<rect x="' + (X0 + st * CW - 3) + '" y="' + (y2 - 30) + '" width="' + (s.length * CW + 6) + '" height="38" rx="8" fill="#fff" opacity=".18" stroke="#fff" stroke-dasharray="5 4"/>';
      for (var j = 0; j < s.length; j++) o += txt(cx(st + j), y2, s[j], 'gk-ld-ch t');
      if (stage === 'mul') o += txt(cx(st) - 26, y2, '\u2212', 'gk-ld-ch m t');
    }
    if (stage === 'bring') {
      var bx = cx(col + 1);
      o += '<path class="gk-ld-arrow" d="M' + bx + ' ' + (rowY(0) + 8) + ' V' + (rowY(curRow) - 34) + '" stroke="#ffe27a" stroke-width="3" stroke-dasharray="6 6" fill="none"/>';
      o += '<circle class="gk-ld-ring" cx="' + bx + '" cy="' + (rowY(0) - 11) + '" r="21" fill="none" stroke="#ffe27a" stroke-width="3"/>';
      if (curRow > 0) o += '<rect x="' + (bx - 15) + '" y="' + (rowY(curRow) - 28) + '" width="30" height="34" rx="6" fill="none" stroke="#ffe27a" stroke-width="2.5" stroke-dasharray="5 4"/>';
    }
    o += '<g class="gk-ld-ghost"></g>';
    sc.board.innerHTML = o;
  }

  /* ---------- Controls ---------- */
  function setStage(s) {
    stage = s; tries = 0; typed = '';
    sc.steps.querySelectorAll('.gk-ld-step').forEach(function (e) { e.classList.toggle('on', e.dataset.k === s); });
    var pn = pname(place(), P), ask = '';
    if (s === 'div') ask = P + ' ' + pn + ' shared by ' + d + ' tins. How many ' + PL[place()] + ' go in each tin?';
    else if (s === 'mul') ask = qd + ' in each of ' + d + ' tins. How many ' + PL[place()] + ' is that in all? Type ' + qd + ' \u00d7 ' + d + '.';
    else if (s === 'sub') ask = 'You had ' + P + ' and packed ' + qd * d + '. How many are left on the tray?';
    else if (s === 'bring') ask = (P ? 'Unpack the ' + P + ' leftover ' + pname(place(), P) + ' into ' + PL[place() - 1] + ', then drag the ' + D[col + 1] + ' down.' : 'Nothing left over. Drag the ' + D[col + 1] + ' down to start the ' + PL[place() - 1] + '.');
    sc.ask.textContent = ask; tag(s === 'div' || s === 'bring' ? P + ' ' + pname(place(), P) : '');
    sc.pad.style.display = s === 'bring' ? 'none' : '';
    sc.edit.style.display = s === 'mul' || s === 'sub' ? '' : 'none';
    sc.bringB.style.display = s === 'bring' ? '' : 'none';
    if (s === 'bring') sc.bringB.textContent = '\u2b07 Bring down the ' + D[col + 1];
    drawBoard(); wake();
  }
  function recipe() {
    var show = f.level === 'two' || help;
    sc.rec.style.display = show ? '' : 'none';
    if (!show) return;
    var o = '<b>Recipe card: count by ' + d + '</b>';
    for (var i = 1; i <= 9; i++) o += '<span>' + i + ' \u00d7 ' + d + ' = ' + i * d + '</span>';
    sc.rec.innerHTML = o;
  }
  function press(v) {
    if (stage === 'div') { if (typeof v === 'number') pick(v); return; }
    if (stage !== 'mul' && stage !== 'sub') return;
    GK.sfx.tap(); wake();
    if (v === 'x') typed = typed.slice(0, -1);
    else if (v === 'ok') return check();
    else if (typed.length < 3) typed = (typed === '0' ? '' : typed) + v;
    drawBoard();
  }

  /* ---------- The four steps ---------- */
  function pick(q) {
    var right = Math.floor(P / d), k = place();
    wake();
    if (q !== right) {
      misses++; tries++; GK.bad(); mood('tilt');
      if (tries >= 1 && f.level !== 'two' && !help) { help = true; recipe(); }
      if (q > right) { drawTins(q, k, false, P); f.say(q + ' \u00d7 ' + d + ' = ' + q * d + ', but there are only ' + P + '. Some tins stay empty! Try fewer.', 'bad'); }
      else { drawTins(q, k, false); drawPile(P - q * d, k, 'gk-ld-glow'); f.say(q + ' \u00d7 ' + d + ' = ' + q * d + '. That leaves ' + (P - q * d) + ', enough to give every tin one more. Try more.', 'bad'); }
      var my = sc.pv = (sc.pv || 0) + 1;
      later(function () { if (my === sc.pv && stage === 'div') { drawTins(0, k); drawPile(P, k); } }, 1500);
      return;
    }
    qd = q; sc.pv = (sc.pv || 0) + 1;
    if (q > 0 || Object.keys(Q).length) Q[col] = String(q);
    GK.sfx.coin(); mood('hop');
    drawTins(q, k, true); drawPile(P - q * d, k);
    if (q === 0) {
      f.say('0 in each tin. ' + P + ' is less than ' + d + ', so no tin gets ' + (k ? 'a ' + PL[k].slice(0, -1) : 'a cookie') + ' yet.', 'good');
      if (col === n - 1) return done(P);
      return setStage('bring');
    }
    f.say(q + ' ' + pname(k, q) + ' in each tin! Now multiply to see how many you used.', 'good');
    setStage('mul');
  }
  function check() {
    var want = stage === 'mul' ? qd * d : P - qd * d, k = place();
    if (typed === '') { f.say('Tap the number cookies to write your answer.'); return; }
    if (+typed !== want) {
      misses++; tries++; GK.bad(); mood('tilt'); GK.flash(sc.okB, false);
      var tip = stage === 'mul' ? 'Count the ' + PL[k] + ' in the tins: ' + d + ' tins with ' + qd + ' each.' : 'Count up from ' + qd * d + ' to ' + P + ', or look at the tray.';
      if (tries >= 2) { tip += ' It is ' + want + '.'; }
      f.say('Not quite. ' + tip, 'bad'); typed = ''; drawBoard(); return;
    }
    var s = String(want), st = col - s.length + 1, cells = {};
    for (var i = 0; i < s.length; i++) cells[st + i] = s[i];
    GK.sfx.good(); mood('hop'); GK.burst(sc.okB);
    if (stage === 'mul') {
      rows.push({ cells: cells, minus: true });
      f.say(qd + ' \u00d7 ' + d + ' = ' + want + '. Write it under ' + P + ' and subtract.', 'good');
      setStage('sub');
    } else {
      rows.push({ cells: cells }); curRow = rows.length - 1; pStart = st; P = want;
      drawPile(P, k);
      if (col === n - 1) return done(P);
      f.say(P ? P + ' ' + pname(k, P) + ' left. Too few to share, so unpack them!' : 'Nothing left over. On to the next digit!', 'good');
      setStage('bring');
    }
  }
  function bring() {
    if (stage !== 'bring') return;
    var k = place(), left = P;
    col++; P = P * 10 + D[col];
    rows[curRow].cells[col] = String(D[col]); rows[curRow].fresh = col;
    GK.sfx.flip(); wake();
    drawPile(P, k - 1, 'gk-ld-unpack'); drawTins(0, k - 1);
    f.say((left ? left + ' ' + pname(k, left) + ' make ' + left * 10 + ' ' + PL[k - 1] + ', plus ' + D[col] + ' more is ' + P + '. ' : 'Now there are ' + P + ' ' + pname(k - 1, P) + '. ') + 'Divide again!', 'good');
    setStage('div');
  }
  function done(r) {
    stage = 'busy'; sc.rem = r || 0; drawBoard();
    sc.steps.querySelectorAll('.gk-ld-step').forEach(function (e) { e.classList.remove('on'); });
    sc.pad.style.display = 'none'; sc.edit.style.display = 'none';
    var q = Math.floor(N / d);
    sc.ask.textContent = N + ' \u00f7 ' + d + ' = ' + q + (r ? ' R ' + r : '');
    if (r) {
      f.say('Every tin gets ' + q + ' cookies, and ' + r + ' ' + (r === 1 ? 'cookie is' : 'cookies are') + ' left over. Those are the remainder, so Biscuit eats ' + (r === 1 ? 'it' : 'them') + '!', 'good');
      var fl = ''; for (var i = 0; i < r; i++) fl += '<g class="gk-ld-snack" style="animation-delay:' + i * .12 + 's;--dx:' + (60 - 330 - i * 24) + 'px">' + icon(0, 330 + i * 24, 150, 20) + '</g>';
      sc.fly.innerHTML = fl; drawPile(0, 0);
      later(function () { mood('munch'); GK.sfx.scratch(); setTimeout(function () { GK.sfx.scratch(); }, 200); }, 600);
    } else {
      f.say('Every tin gets exactly ' + q + ' cookies. A perfect fit, not a crumb left over!', 'good');
      mood('hop'); GK.sfx.match();
    }
    sc.tins.classList.add('gk-ld-pack');
    later(function () {
      sc.fly.innerHTML = ''; sc.tins.classList.remove('gk-ld-pack');
      pi++; f.progress(pi, probs.length); drawShelf();
      if (pi >= probs.length) return end();
      later(load, 500);
    }, 2200);
  }

  /* ---------- Rounds ---------- */
  function load() {
    var p = probs[pi]; N = p.N; d = p.d; D = String(N).split('').map(Number); n = D.length;
    col = 0; P = D[0]; Q = {}; rows = [{ cells: {} }]; curRow = 0; pStart = 0; sc.rem = 0;
    if (f.level !== 'two') help = false;
    recipe(); ticket(); drawPile(P, n - 1); drawTins(0, n - 1);
    setStage('div');
    f.say(pi === 0 ? 'Biscuit has an order! Share ' + N + ' cookies equally into ' + d + ' tins, starting with the biggest place.' : 'New order: ' + N + ' cookies into ' + d + ' tins.');
  }
  function begin() {
    tok++; clearTimeout(idleT); f.area.innerHTML = ''; sc = {}; pi = 0; misses = 0; help = false;
    probs = makeProbs(f.level);
    var wrap = GK.el('div', { class: 'gk-ld-wrap' }), left = GK.el('div', { class: 'gk-ld-world', html: scene() }), right = GK.el('div', { class: 'gk-ld-side' });
    wrap.appendChild(left); wrap.appendChild(right); f.area.appendChild(wrap);
    var sv = left.firstChild;
    ['shelf', 'pile', 'tag', 'tins', 'fly', 'ticket', 'bisc'].forEach(function (k) { sc[k] = sv.querySelector('.gk-ld-' + k); });
    sc.steps = GK.el('div', { class: 'gk-ld-steps', 'aria-hidden': 'true' });
    STEPS.forEach(function (s, i) { sc.steps.appendChild(GK.el('span', { class: 'gk-ld-step', 'data-k': s[0], text: (i + 1) + ' ' + s[1] })); });
    sc.board = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sc.board.setAttribute('class', 'gk-ld-board'); sc.board.setAttribute('role', 'img'); sc.board.setAttribute('aria-label', 'Long division chalkboard');
    sc.ask = GK.el('p', { class: 'gk-ld-ask', 'aria-live': 'polite' });
    sc.pad = GK.el('div', { class: 'gk-ld-pad' });
    for (var i = 0; i <= 9; i++) (function (v) { sc.pad.appendChild(GK.el('button', { type: 'button', class: 'gk-ld-key', text: String(v), 'aria-label': String(v), onclick: function () { press(v); } })); })(i);
    sc.edit = GK.el('div', { class: 'gk-ld-edit' });
    sc.edit.appendChild(GK.el('button', { type: 'button', class: 'gk-ld-del', text: '\u232b Erase', onclick: function () { press('x'); } }));
    sc.okB = GK.el('button', { type: 'button', class: 'gk-ld-ok', text: '\u2714 Write it', onclick: function () { press('ok'); } });
    sc.edit.appendChild(sc.okB);
    sc.bringB = GK.el('button', { type: 'button', class: 'gk-ld-bring', onclick: bring });
    sc.rec = GK.el('div', { class: 'gk-ld-rec' });
    [sc.steps, sc.board, sc.ask, sc.pad, sc.edit, sc.bringB].forEach(function (e) { right.appendChild(e); });
    var lg = GK.el('div', { class: 'gk-ld-leg', 'aria-hidden': 'true' }), names = ['1 cookie', '10 in a roll', '100 on a tray', '1000 in a crate'];
    for (var j = 3; j >= 0; j--) lg.appendChild(GK.el('span', { html: '<svg viewBox="-2 -2 28 28">' + icon(j, 0, 0, 24) + '</svg>' + names[j] }));
    var lw = GK.el('div', { class: 'gk-ld-low' }); lw.appendChild(lg); lw.appendChild(sc.rec); wrap.appendChild(lw);
    // drag the next digit down
    var drag = null;
    function pt(e) { var r = sc.board.getBoundingClientRect(), vb = sc.board.viewBox.baseVal; return { x: (e.clientX - r.left) * vb.width / r.width, y: (e.clientY - r.top) * vb.height / r.height }; }
    sc.board.addEventListener('pointerdown', function (e) {
      if (stage !== 'bring') return;
      var p = pt(e);
      if (Math.abs(p.x - cx(col + 1)) < 28 && Math.abs(p.y - rowY(0) + 11) < 30) { drag = p; e.preventDefault(); try { sc.board.setPointerCapture(e.pointerId); } catch (er) {} GK.sfx.pop(); }
    });
    sc.board.addEventListener('pointermove', function (e) {
      if (!drag) return; var p = pt(e), g = sc.board.querySelector('.gk-ld-ghost');
      if (g) g.innerHTML = '<text x="' + p.x + '" y="' + p.y + '" class="gk-ld-ch t">' + D[col + 1] + '</text>';
    });
    sc.board.addEventListener('pointerup', function (e) {
      if (!drag) return; var p = pt(e), st = drag; drag = null;
      if (Math.abs(p.y - st.y) < 14 || p.y > rowY(0) + 12) bring();
      else { var g = sc.board.querySelector('.gk-ld-ghost'); if (g) g.innerHTML = ''; f.say('Drag it all the way down next to the ' + (P || 0) + '.'); }
    });
    sc.board.addEventListener('pointercancel', function () { drag = null; drawBoard(); });
    f.progress(0, probs.length); drawShelf(); load();
  }
  root.addEventListener('keydown', function (e) {
    if (!sc.pad || e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
    if (/^\d$/.test(e.key)) { press(+e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { press('x'); e.preventDefault(); }
    else if (e.key === 'Enter') { if (stage === 'bring') bring(); else press('ok'); e.preventDefault(); }
  });
  function end() {
    tok++; clearTimeout(idleT); stage = 'won';
    var tins = ''; for (var i = 0; i < probs.length; i++) tins += '<g transform="translate(' + (20 + i * 44) + ' ' + (i % 2 ? 70 : 60) + ')"><rect width="38" height="40" rx="7" fill="' + TINC[(i * 2) % 9] + '" stroke="#5a3a2a" stroke-width="2.5"/><path d="M19 0 v40 M0 20 h38" stroke="#fff" stroke-width="3"/></g>';
    GK.finish(f, {
      title: 'All ' + probs.length + ' orders are packed!',
      text: 'You shared every order fairly with divide, multiply, subtract and bring down. ' + (misses <= 4 ? 'Biscuit hardly needed his recipe card. Try the next level!' : 'Play again and see if you can pack them with fewer tries.'),
      sheet: root.dataset.sheet, onReplay: begin,
    });
    f.area.querySelector('.gk-end').prepend(GK.el('div', { class: 'gk-ld-endpic', html: '<svg viewBox="0 0 340 150" aria-hidden="true">' + tins + '<g transform="translate(290 150) scale(.62)"><g class="gk-ld-bisc hop">' + badger() + '</g></g></svg>' }));
  }

  /* ---------- Test hook: one correct move ---------- */
  GK.solve = function () {
    if (stage === 'div') pick(Math.floor(P / d));
    else if (stage === 'mul') { typed = String(qd * d); check(); }
    else if (stage === 'sub') { typed = String(P - qd * d); check(); }
    else if (stage === 'bring') bring();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 6, onLevel: begin });
  begin();
})();
