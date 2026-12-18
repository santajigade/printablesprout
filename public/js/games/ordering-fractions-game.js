/* Otto's Fraction Harbor: an ordering fractions game for ages 8 to 10.
   Dock sailboats from the smallest fraction to the biggest (same bottoms,
   same tops, mixed fractions), then drop a buoy on a fraction number line.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var el = GK.el;

  var LEVELS = [
    { key: 'same', label: '1 Same bottoms' },
    { key: 'top', label: '2 Same tops' },
    { key: 'mix', label: '3 Mixed fleet' },
    { key: 'line', label: '4 Buoy line' },
  ];
  var ROUNDS = 8;
  var f, round, busy, gen = 0, S = {};
  var COLORS = ['#e8574c', '#f2a541', '#3f9bd6', '#7bb661', '#a46cc8'];

  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function cmp(a, b) { return a.n * b.d - b.n * a.d; }
  function frHTML(n, d, cls) { return '<span class="gk-of-fr' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function frTxt(x) { return x.n + '/' + x.d; }

  /* ---------- Art ---------- */
  var BG = '<svg class="gk-of-bg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gkOfSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a8"/><stop offset=".55" stop-color="#ffeccc"/><stop offset="1" stop-color="#d8f0f7"/></linearGradient><linearGradient id="gkOfSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb8d9"/><stop offset="1" stop-color="#2f7fae"/></linearGradient></defs><rect width="600" height="420" fill="url(#gkOfSky)"/><circle cx="90" cy="70" r="38" fill="#ffc86a" opacity=".9"/><path d="M0 180 Q80 150 160 172 T320 168 T470 176 L470 200 H0Z" fill="#b9d8a8"/><g fill="none" stroke="#6a5a4a" stroke-width="2.5" stroke-linecap="round"><path d="M250 70 q8 -8 16 0 q8 -8 16 0"/><path d="M330 50 q6 -6 12 0 q6 -6 12 0"/></g><g><path d="M520 196 L530 70 H556 L566 196Z" fill="#fff" stroke="#8a4a3a" stroke-width="3"/><path d="M524 150 H562 L560 124 H526Z M528 100 H558 L557 84 H529Z" fill="#e8574c"/><rect x="526" y="50" width="34" height="22" rx="4" fill="#ffe27a" stroke="#8a4a3a" stroke-width="3"/><path d="M522 50 L543 30 L564 50Z" fill="#e8574c" stroke="#8a4a3a" stroke-width="3" stroke-linejoin="round"/><path class="gk-of-beam" d="M560 60 L640 40 L640 84Z" fill="#fff3a8" opacity=".55"/></g><rect y="196" width="600" height="224" fill="url(#gkOfSea)"/><g class="gk-of-waves" fill="none" stroke="#bfe8f6" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M20 240 q15 -8 30 0 q15 8 30 0"/><path d="M200 280 q15 -8 30 0 q15 8 30 0"/><path d="M420 250 q15 -8 30 0 q15 8 30 0"/><path d="M90 350 q15 -8 30 0 q15 8 30 0"/><path d="M380 380 q15 -8 30 0 q15 8 30 0"/><path d="M520 320 q15 -8 30 0 q15 8 30 0"/></g></svg>';

  var OTTO = '<svg viewBox="0 0 120 130" aria-hidden="true"><ellipse cx="60" cy="98" rx="30" ry="30" fill="#9a6232" stroke="#5a3414" stroke-width="3"/><ellipse cx="60" cy="104" rx="19" ry="21" fill="#f3dcb6"/><path class="gk-of-tail" d="M86 112 Q112 112 110 92" fill="none" stroke="#9a6232" stroke-width="10" stroke-linecap="round"/><circle cx="60" cy="54" r="30" fill="#9a6232" stroke="#5a3414" stroke-width="3"/><circle cx="34" cy="36" r="7" fill="#9a6232" stroke="#5a3414" stroke-width="3"/><circle cx="86" cy="36" r="7" fill="#9a6232" stroke="#5a3414" stroke-width="3"/><ellipse cx="60" cy="66" rx="18" ry="13" fill="#f3dcb6"/><g class="gk-of-eyes"><circle cx="49" cy="50" r="4.5" fill="#24140a"/><circle cx="71" cy="50" r="4.5" fill="#24140a"/><circle cx="50.5" cy="48.5" r="1.6" fill="#fff"/><circle cx="72.5" cy="48.5" r="1.6" fill="#fff"/></g><ellipse cx="60" cy="60" rx="6" ry="4" fill="#3a2010"/><path d="M53 68 Q60 74 67 68" fill="none" stroke="#3a2010" stroke-width="2.5" stroke-linecap="round"/><g stroke="#5a3414" stroke-width="1.5" opacity=".6"><path d="M44 63 H30 M44 67 H31 M76 63 H90 M76 67 H89"/></g><circle cx="42" cy="62" r="4" fill="#f4a0a0" opacity=".6"/><circle cx="78" cy="62" r="4" fill="#f4a0a0" opacity=".6"/><path d="M32 30 Q60 10 88 30 L84 36 H36Z" fill="#fff" stroke="#24405e" stroke-width="3" stroke-linejoin="round"/><rect x="34" y="32" width="52" height="7" rx="3" fill="#24405e"/><circle cx="60" cy="24" r="4" fill="#f2c14e"/><path d="M40 92 Q30 100 38 110" fill="none" stroke="#5a3414" stroke-width="7" stroke-linecap="round"/><path d="M80 92 Q92 84 96 74" fill="none" stroke="#5a3414" stroke-width="7" stroke-linecap="round"/></svg>';

  function boatSVG(c) {
    return '<svg class="gk-of-boatsvg" viewBox="0 0 100 110" aria-hidden="true"><path d="M50 6 V78" stroke="#6a4a2a" stroke-width="4" stroke-linecap="round"/><path d="M53 10 Q92 44 90 72 H53Z" fill="#fffdf6" stroke="#6a4a2a" stroke-width="3" stroke-linejoin="round"/><path d="M47 22 Q24 50 16 70 H47Z" fill="' + c + '" stroke="#6a4a2a" stroke-width="3" stroke-linejoin="round" opacity=".9"/><path d="M50 4 L64 9 L50 14Z" fill="' + c + '"/><path d="M6 78 H94 L82 102 Q50 108 18 102Z" fill="' + c + '" stroke="#5a3414" stroke-width="3" stroke-linejoin="round"/><path d="M14 86 H86" stroke="#fff" stroke-width="2.5" opacity=".55"/></svg>';
  }
  function bars(x) {
    var h = '<span class="gk-of-bars" aria-hidden="true">';
    for (var i = 0; i < x.d; i++) h += '<span' + (i < x.n ? ' class="on"' : '') + '></span>';
    return h + '</span>';
  }

  /* ---------- Scene ---------- */
  function world() {
    var w = el('div', { class: 'gk-of-world' });
    w.innerHTML = BG;
    S.flags = el('div', { class: 'gk-of-flags', 'aria-hidden': 'true' });
    for (var i = 0; i < ROUNDS; i++) S.flags.appendChild(el('span', { class: 'gk-of-flag' + (i < round ? ' on' : ''), style: '--c:' + COLORS[i % 5] }));
    S.otto = el('div', { class: 'gk-of-otto', html: OTTO });
    S.sign = el('div', { class: 'gk-of-sign' });
    w.appendChild(S.flags);
    w.appendChild(el('div', { class: 'gk-of-top' }, [S.otto, S.sign]));
    return w;
  }
  function ottoDo(c) { S.otto.classList.remove('jump', 'tilt'); void S.otto.offsetWidth; S.otto.classList.add(c); }
  function flagUp() { var fl = S.flags.children[round]; if (fl) fl.classList.add('on', 'new'); }

  /* ---------- Fraction sets ---------- */
  function pickN(arr, k) { return GK.shuffle(arr).slice(0, k); }
  function makeSet() {
    var lv = f.level, k, out = [], d, n;
    if (lv === 'same') {
      k = round < 4 ? 3 : 4;
      d = GK.pick(k === 3 ? [4, 5, 6, 8] : [6, 8, 10, 12]);
      var ns = []; for (n = 1; n < d; n++) ns.push(n);
      pickN(ns, k).forEach(function (m) { out.push({ n: m, d: d }); });
    } else if (lv === 'top') {
      k = round < 4 ? 3 : 4;
      n = round < 4 ? 1 : GK.pick([2, 3]);
      pickN([2, 3, 4, 5, 6, 8, 10, 12].filter(function (x) { return x > n; }), k).forEach(function (m) { out.push({ n: n, d: m }); });
    } else {
      k = round < 3 ? 3 : (round < 6 ? 4 : 5);
      var tries = 0;
      while (out.length < k && tries++ < 500) {
        d = GK.pick([2, 3, 4, 5, 6, 8, 10, 12]); n = GK.rand(1, d - 1);
        var x = { n: n, d: d };
        if (gcd(n, d) !== 1 && Math.random() < .6) continue;
        if (out.some(function (y) { return Math.abs(x.n / x.d - y.n / y.d) < 1 / 40; })) continue;
        out.push(x);
      }
    }
    return GK.shuffle(out);
  }

  /* ---------- Levels 1 to 3: dock the boats ---------- */
  function dockRound() {
    busy = false;
    var set = makeSet(), sorted = set.slice().sort(cmp);
    S.boats = set.map(function (x, i) {
      x.rank = sorted.indexOf(x); x.at = -1; x.i = i;
      var b = el('button', { type: 'button', class: 'gk-of-boat', style: '--c:' + COLORS[i % 5], 'aria-label': 'Boat ' + x.n + ' over ' + x.d });
      b.innerHTML = boatSVG(COLORS[i % 5]) + frHTML(x.n, x.d, 'gk-of-sail') + bars(x);
      b.style.animationDelay = (i * -0.7) + 's';
      x.el = b;
      b.addEventListener('pointerdown', function (e) { boatDown(e, x); });
      b.addEventListener('click', function (e) { e.stopPropagation(); boatTap(x); });
      return x;
    });
    S.occ = set.map(function () { return -1; });
    S.lock = set.map(function () { return false; });
    S.sel = null;
    var w = world();
    S.sign.innerHTML = '<span class="gk-of-signtxt">Dock them from <b>smallest</b> to <b>biggest</b></span>';
    S.pier = el('div', { class: 'gk-of-pier', style: 'grid-template-columns:repeat(' + set.length + ',1fr)' });
    S.berths = set.map(function (x, i) {
      var b = el('button', { type: 'button', class: 'gk-of-berth', 'aria-label': 'Berth ' + (i + 1) + (i === 0 ? ', smallest' : i === set.length - 1 ? ', biggest' : '') });
      b.appendChild(el('span', { class: 'gk-of-post', text: i + 1 }));
      b.addEventListener('click', function () { berthTap(i); });
      S.pier.appendChild(b);
      return b;
    });
    var ends = el('div', { class: 'gk-of-ends', 'aria-hidden': 'true' }, [el('span', { text: 'smallest' }), el('span', { class: 'gk-of-arrow' }), el('span', { text: 'biggest' })]);
    S.bay = el('div', { class: 'gk-of-bay', 'aria-label': 'Boats waiting in the bay' });
    S.boats.forEach(function (x) { S.bay.appendChild(x.el); });
    S.bay.addEventListener('click', function () { if (S.sel) { var x = S.sel; select(null); toBay(x); } });
    w.appendChild(ends); w.appendChild(S.pier); w.appendChild(S.bay);
    var check = el('button', { type: 'button', class: 'gk-big gk-of-go', text: 'Sound the horn!' });
    check.addEventListener('click', checkDock);
    var ctr = el('div', { class: 'gk-of-controls' });
    if (f.level !== 'same') {
      S.peekOn = f.level === 'top';
      var peek = el('button', { type: 'button', class: 'gk-tool gk-of-peek', 'aria-pressed': S.peekOn ? 'true' : 'false', text: S.peekOn ? 'Hide the cargo bars' : 'Peek at the cargo bars' });
      peek.addEventListener('click', function () {
        S.peekOn = !S.peekOn; GK.sfx.flip();
        peek.textContent = S.peekOn ? 'Hide the cargo bars' : 'Peek at the cargo bars';
        peek.setAttribute('aria-pressed', S.peekOn ? 'true' : 'false');
        w.classList.toggle('gk-of-nobars', !S.peekOn);
      });
      ctr.appendChild(peek);
      if (!S.peekOn) w.classList.add('gk-of-nobars');
    }
    ctr.appendChild(check);
    f.area.innerHTML = '';
    f.area.appendChild(w); f.area.appendChild(ctr);
    f.progress(round, ROUNDS);
    var tip = { same: 'Every boat has the same size pieces. Drag them into the berths, smallest first.', top: 'Each boat carries the same number of pieces, but the pieces are different sizes. Smallest first!', mix: 'A mixed fleet. Think about halves, or make the bottoms match. Smallest first!' }[f.level];
    f.say(round === 0 ? tip : 'Round ' + (round + 1) + '. Drag or tap a boat, then tap a berth.');
  }

  function select(x) {
    if (S.sel) S.sel.el.classList.remove('sel');
    S.sel = x;
    if (x) { x.el.classList.add('sel'); GK.sfx.tap(); }
    S.pier.classList.toggle('pick', !!x);
  }
  function toBay(x) {
    if (x.at >= 0) { S.occ[x.at] = -1; x.at = -1; }
    S.bay.appendChild(x.el); x.el.classList.remove('docked');
  }
  function toBerth(x, i) {
    if (S.lock[i]) return false;
    var from = x.at, other = S.occ[i];
    if (other === x.i) return true;
    if (from >= 0) S.occ[from] = -1;
    if (other >= 0) {
      var o = S.boats[other];
      if (from >= 0) { S.occ[from] = o.i; o.at = from; S.berths[from].appendChild(o.el); }
      else { o.at = -1; S.bay.appendChild(o.el); o.el.classList.remove('docked'); }
    }
    S.occ[i] = x.i; x.at = i; S.berths[i].appendChild(x.el);
    x.el.classList.remove('docked'); void x.el.offsetWidth; x.el.classList.add('docked');
    GK.sfx.pop();
    return true;
  }
  function boatTap(x) {
    if (busy || S.dragged) return;
    if (x.at >= 0 && S.lock[x.at]) { f.say(frTxt(x) + ' is tied up in the right berth already.'); return; }
    if (S.sel && S.sel !== x && x.at >= 0) { var s = S.sel; select(null); toBerth(s, x.at); afterMove(); return; }
    if (S.sel === x) { select(null); if (x.at >= 0) { toBay(x); GK.sfx.flip(); } return; }
    select(x);
    f.say('Now tap a berth for ' + frTxt(x) + '.');
  }
  function berthTap(i) {
    if (busy || !S.sel) return;
    var x = S.sel; select(null);
    if (toBerth(x, i)) afterMove();
  }
  function afterMove() {
    var left = S.occ.filter(function (o) { return o < 0; }).length;
    f.say(left ? left + ' berth' + (left > 1 ? 's' : '') + ' still empty.' : 'All docked. Sound the horn to check!');
  }
  function boatDown(e, x) {
    if (busy || (x.at >= 0 && S.lock[x.at])) return;
    S.dragged = false;
    var sx = e.clientX, sy = e.clientY, ghost = null, r0 = x.el.getBoundingClientRect();
    function mv(ev) {
      if (!ghost && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) {
        ghost = x.el.cloneNode(true); ghost.classList.add('gk-of-ghost'); ghost.classList.remove('sel', 'docked');
        ghost.style.width = r0.width + 'px';
        document.body.appendChild(ghost); x.el.classList.add('lift'); S.dragged = true; select(null);
      }
      if (ghost) { ghost.style.left = (ev.clientX - r0.width / 2) + 'px'; ghost.style.top = (ev.clientY - r0.height / 2) + 'px'; ev.preventDefault(); }
    }
    function up(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!ghost) return;
      ghost.remove(); x.el.classList.remove('lift');
      setTimeout(function () { S.dragged = false; }, 60);
      var hit = -1;
      S.berths.forEach(function (b, i) { var r = b.getBoundingClientRect(); if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top - 10 && ev.clientY <= r.bottom + 10) hit = i; });
      if (hit >= 0) { if (toBerth(x, hit)) afterMove(); else f.say('That berth is taken by a boat in the right spot.'); }
      else { var br = S.bay.getBoundingClientRect(); if (ev.clientY >= br.top - 10 && x.at >= 0) { toBay(x); GK.sfx.flip(); } }
    }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }

  function explain(a, b) { // a was put before b but a is bigger
    if (a.d === b.d) return frTxt(a) + ' and ' + frTxt(b) + ' have the same size pieces, ' + b.d + 'ths. ' + a.n + ' pieces is more than ' + b.n + ', so ' + frTxt(b) + ' goes first.';
    if (a.n === b.n) return 'Both carry ' + a.n + ' piece' + (a.n > 1 ? 's' : '') + '. Cutting into ' + b.d + ' makes smaller pieces than cutting into ' + a.d + ', so ' + frTxt(b) + ' is smaller.';
    var L = lcm(a.d, b.d), an = a.n * L / a.d, bn = b.n * L / b.d;
    var half = (a.n * 2 > a.d) !== (b.n * 2 > b.d) && a.n * 2 !== a.d && b.n * 2 !== b.d;
    if (half) return frTxt(a) + ' is more than a half, but ' + frTxt(b) + ' is less than a half. So ' + frTxt(b) + ' goes first.';
    return 'Make the bottoms match: ' + frTxt(a) + ' = ' + an + '/' + L + ' and ' + frTxt(b) + ' = ' + bn + '/' + L + '. ' + bn + ' is less than ' + an + ', so ' + frTxt(b) + ' goes first.';
  }

  function checkDock() {
    if (busy) return;
    if (S.occ.some(function (o) { return o < 0; })) { GK.bad(); f.say('Fill every berth first. Drag boats up from the bay.', 'bad'); return; }
    var bad = [];
    S.occ.forEach(function (o, i) { if (S.boats[o].rank === i) { S.lock[i] = true; S.berths[i].classList.add('ok'); } else bad.push(i); });
    if (!bad.length) { winDock(); return; }
    var why = '';
    for (var i = 0; i < S.occ.length - 1 && !why; i++) {
      var a = S.boats[S.occ[i]], b = S.boats[S.occ[i + 1]];
      if (cmp(a, b) > 0) why = explain(a, b);
    }
    if (!why) { var p = S.boats[S.occ[bad[0]]]; why = frTxt(p) + ' is in the wrong berth. Compare it with its neighbors.'; }
    busy = true; GK.bad(); ottoDo('tilt');
    bad.forEach(function (i) { GK.flash(S.berths[i], false); });
    f.say(why, 'bad');
    later(function () { bad.forEach(function (i) { var x = S.boats[S.occ[i]]; if (x) toBay(x); }); busy = false; }, 1100);
  }
  function winDock() {
    busy = true; GK.good(S.pier); GK.sfx.vroom(); ottoDo('jump'); flagUp();
    S.boats.forEach(function (x, i) { x.el.style.animationDelay = (i * 0.12) + 's'; x.el.classList.add('sail'); });
    f.say(S.occ.map(function (o) { return frTxt(S.boats[o]); }).join(' < ') + '. Perfect line up!', 'good');
    later(next, 1700);
  }

  /* ---------- Level 4: buoy line ---------- */
  var LINE = [[4, 4, 1], [3, 3, 1], [8, 8, 1], [6, 6, 1], [4, 8, 1], [3, 6, 1], [4, 4, 2], [6, 6, 2]];
  function lineRound() {
    busy = false;
    var q = LINE[round], d = q[0], t = q[1], M = q[2], n;
    if (round === 4) n = GK.pick([1, 3]);
    else if (round === 5) n = GK.pick([1, 2]);
    else if (M === 2) n = GK.rand(d + 1, 2 * d - 1);
    else n = GK.rand(1, d - 1);
    S.T = { n: n, d: d }; S.t = t; S.M = M; S.pos = 0;
    var w = world();
    S.sign.innerHTML = '<span class="gk-of-signtxt">Drop the buoy at</span>' + frHTML(n, d, 'gk-of-big');
    S.rope = el('div', { class: 'gk-of-rope', role: 'slider', tabindex: '0', 'aria-label': 'Number line from 0 to ' + M, 'aria-valuemin': '0', 'aria-valuemax': String(M * t) });
    var line = el('div', { class: 'gk-of-line' });
    for (var i = 0; i <= M * t; i++) {
      var whole = i % t === 0;
      var tk = el('span', { class: 'gk-of-tick' + (whole ? ' whole' : ''), style: 'left:' + (i / (M * t) * 100) + '%' });
      if (whole) tk.appendChild(el('em', { text: i / t }));
      line.appendChild(tk);
    }
    S.buoy = el('span', { class: 'gk-of-buoy', 'aria-hidden': 'true', html: '<svg viewBox="0 0 40 52"><path d="M20 2 V14" stroke="#5a3414" stroke-width="3"/><path d="M14 2 L26 6 L14 10Z" fill="#f2c14e"/><path d="M6 30 Q6 14 20 14 Q34 14 34 30Z" fill="#e8574c" stroke="#7a2a20" stroke-width="2.5"/><rect x="5" y="28" width="30" height="8" fill="#fff" stroke="#7a2a20" stroke-width="2.5"/><path d="M5 36 H35 Q34 48 20 48 Q6 48 5 36Z" fill="#e8574c" stroke="#7a2a20" stroke-width="2.5"/></svg>' });
    line.appendChild(S.buoy);
    S.rope.appendChild(line);
    S.rope.addEventListener('pointerdown', ropeDown);
    S.rope.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } });
    S.fish = el('span', { class: 'gk-of-fish', 'aria-hidden': 'true', html: '<svg viewBox="0 0 50 30"><path d="M4 15 Q18 0 36 12 L48 4 V26 L36 18 Q18 30 4 15Z" fill="#f2a541" stroke="#8a4a10" stroke-width="2.5"/><circle cx="14" cy="13" r="2.5" fill="#24140a"/></svg>' });
    w.appendChild(el('div', { class: 'gk-of-sea' }, [S.rope, S.fish]));
    var lb = el('button', { type: 'button', class: 'gk-tool gk-of-step', 'aria-label': 'Move buoy left', text: '◀' });
    var rb = el('button', { type: 'button', class: 'gk-tool gk-of-step', 'aria-label': 'Move buoy right', text: '▶' });
    lb.addEventListener('click', function () { step(-1); }); rb.addEventListener('click', function () { step(1); });
    var go = el('button', { type: 'button', class: 'gk-big gk-of-go', text: 'Drop anchor!' });
    go.addEventListener('click', checkLine);
    f.area.innerHTML = '';
    f.area.appendChild(w); f.area.appendChild(el('div', { class: 'gk-of-controls' }, [lb, go, rb]));
    setPos(0, true);
    f.progress(round, ROUNDS);
    var msg = t !== d ? 'Careful: this rope is marked in ' + t + 'ths, not ' + d + 'ths. Find the mark equal to ' + frTxt(S.T) + '.' :
      M === 2 ? 'This rope goes past 1. ' + frTxt(S.T) + ' is more than one whole.' : 'Each gap is 1/' + t + '. Slide the buoy to ' + frTxt(S.T) + '.';
    f.say(msg);
  }
  function setPos(p, quiet) {
    var mx = S.M * S.t; p = Math.max(0, Math.min(mx, p));
    if (p !== S.pos && !quiet) GK.sfx.count(p);
    S.pos = p; S.buoy.style.left = (p / mx * 100) + '%';
    S.rope.setAttribute('aria-valuenow', String(p));
    S.rope.setAttribute('aria-valuetext', p + ' of ' + S.t + ' parts');
  }
  function step(s) { if (!busy) setPos(S.pos + s); }
  function ropeDown(e) {
    if (busy) return;
    var line = S.rope.firstChild;
    function at(ev) { var r = line.getBoundingClientRect(); setPos(Math.round((ev.clientX - r.left) / r.width * S.M * S.t)); }
    at(e); S.buoy.classList.add('drag');
    function mv(ev) { at(ev); ev.preventDefault(); }
    function up() { S.buoy.classList.remove('drag'); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up);
  }
  function checkLine() {
    if (busy) return;
    var want = S.T.n * S.t / S.T.d, p = S.pos;
    var here = p + '/' + S.t;
    if (p === want) {
      busy = true; GK.good(S.buoy); ottoDo('jump'); flagUp();
      S.buoy.classList.add('splash'); S.fish.classList.remove('hop'); void S.fish.offsetWidth; S.fish.classList.add('hop');
      S.fish.style.left = (p / (S.M * S.t) * 100) + '%';
      f.say(S.t !== S.T.d ? here + ' is the same as ' + frTxt(S.T) + '. Anchored!' : frTxt(S.T) + ' exactly. Anchored!', 'good');
      later(next, 1600);
    } else {
      GK.bad(); ottoDo('tilt'); GK.flash(S.buoy, false);
      var hint = p > want ? 'too far' : 'not far enough';
      var extra = S.t !== S.T.d ? ' 1/' + S.T.d + ' is the same as ' + (S.t / S.T.d) + '/' + S.t + '.' : (S.M === 2 ? ' One whole is ' + S.t + '/' + S.t + '.' : '');
      f.say('The buoy is at ' + here + '. That is ' + hint + '.' + extra, 'bad');
    }
  }

  /* ---------- Flow ---------- */
  function play() { if (f.level === 'line') lineRound(); else dockRound(); }
  function next() {
    round++;
    if (round >= ROUNDS) {
      var txt = { same: 'Same size pieces: the bigger top number wins. 8 fleets docked!', top: 'Same number of pieces: the bigger bottom number makes smaller pieces.', mix: 'You ordered mixed fractions with halves and matching bottoms. Harbor master level!', line: 'Every buoy landed right, even past 1 and on tricky ropes.' }[f.level];
      GK.finish(f, { title: 'Harbor flags all flying!', text: txt, sheet: root.dataset.sheet, onReplay: start });
      return;
    }
    play();
  }
  function start() { gen++; round = 0; busy = false; play(); }

  GK.solve = function () {
    if (busy || !S.otto || !document.body.contains(S.otto)) return;
    if (f.level === 'line') { setPos(S.T.n * S.t / S.T.d); checkLine(); return; }
    S.boats.forEach(function (x) { if (x.at >= 0 && !S.lock[x.at]) toBay(x); });
    S.boats.forEach(function (x) { if (x.at < 0) toBerth(x, x.rank); });
    checkDock();
  };

  f = GK.frame({ root: root, rounds: ROUNDS, levels: LEVELS, onLevel: start });
  start();
})();
