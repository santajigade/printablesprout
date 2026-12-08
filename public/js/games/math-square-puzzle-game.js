/* Sum Squares Pond: a math square puzzle game for ages 9 to 10.
   Drag number pebbles onto lily pads so every row, column (and later each
   diagonal) adds up to the number on its sign. Original art, no network
   calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'small', label: '1 Little pond', n: 2, count: 6 },
    { key: 'helpers', label: '2 Three by three', n: 3, count: 5 },
    { key: 'decoys', label: '3 Extra pebbles', n: 3, count: 5 },
    { key: 'diag', label: '4 Diagonals too', n: 3, count: 4 },
  ];
  var LOTUS = ['#f48fb1', '#ffffff', '#f7b267', '#c39bd3', '#f06292', '#ffd54f'];
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var f, L, N, done, stage, sol, given, tiles, lines, sel, lastId, hints, idleT, sc = {}, drag = null, swallow = false;

  function R(a, b) { return GK.rand(a, b); }
  function lvl() { return LEVELS.filter(function (l) { return l.key === f.level; })[0]; }
  function tileAt(i) { for (var k = 0; k < tiles.length; k++) if (tiles[k].at === i) return tiles[k]; return null; }
  function byId(id) { for (var k = 0; k < tiles.length; k++) if (tiles[k].id === id) return tiles[k]; return null; }
  function val(i) { var t = tileAt(i); return t ? t.v : null; }

  /* ---------- Puzzles ---------- */
  function makePuzzle() {
    var nums, cells = N * N, giv = [], decoy = [];
    if (L.key === 'small') nums = GK.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    else if (L.key === 'decoys') { var pool = GK.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); nums = pool.slice(0, 9); decoy = pool.slice(9, 11); }
    else nums = GK.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    sol = nums;
    var gcount = L.key === 'small' ? (done < 2 ? 1 : 0) : L.key === 'helpers' ? (done < 2 ? 4 : 3) : 1;
    var order = GK.shuffle(Array.apply(null, Array(cells)).map(function (_, i) { return i; }));
    given = []; for (var i = 0; i < cells; i++) given[i] = false;
    order.slice(0, gcount).forEach(function (i) { given[i] = true; giv.push(i); });
    tiles = []; var id = 0;
    for (var c = 0; c < cells; c++) tiles.push({ id: id++, v: sol[c], at: given[c] ? c : 'tray' });
    decoy.forEach(function (v) { tiles.push({ id: id++, v: v, at: 'tray' }); });
    lines = [];
    for (var r = 0; r < N; r++) { var rc = []; for (var k = 0; k < N; k++) rc.push(r * N + k); lines.push({ kind: 'row', no: r + 1, cells: rc }); }
    for (var q = 0; q < N; q++) { var cc = []; for (var j = 0; j < N; j++) cc.push(j * N + q); lines.push({ kind: 'col', no: q + 1, cells: cc }); }
    if (L.key === 'diag') {
      var d1 = [], d2 = []; for (var z = 0; z < N; z++) { d1.push(z * N + z); d2.push(z * N + (N - 1 - z)); }
      lines.push({ kind: 'down', no: 1, cells: d1 }); lines.push({ kind: 'up', no: 2, cells: d2 });
    }
    lines.forEach(function (ln) { ln.target = ln.cells.reduce(function (s, i) { return s + sol[i]; }, 0); ln.state = ''; });
  }
  function lineName(ln) { return ln.kind === 'row' ? 'Row ' + ln.no : ln.kind === 'col' ? 'Column ' + ln.no : ln.kind === 'down' ? 'The down diagonal' : 'The up diagonal'; }
  function lineState(ln) {
    var s = 0, full = true;
    ln.cells.forEach(function (i) { var v = val(i); if (v == null) full = false; else s += v; });
    ln.sum = s; ln.full = full;
    return s > ln.target ? 'over' : full ? (s === ln.target ? 'ok' : 'under') : '';
  }

  /* ---------- Art ---------- */
  function mossSvg() {
    return '<g class="gk-ss-moss"><g class="gk-ss-mbody">' +
      '<ellipse cx="0" cy="34" rx="64" ry="9" fill="#2f6a3a" opacity=".25"/>' +
      '<path d="M-44 22 q-8 14 4 14 h14 q6 -8 0 -16Z M30 22 q-4 14 8 14 h14 q8 -6 -2 -16Z" fill="#8fcf6a" stroke="#2f6a2a" stroke-width="3"/>' +
      '<g class="gk-ss-head"><path d="M44 0 q34 -20 46 6 q4 22 -22 22 q-18 0 -28 -10Z" fill="#9ad86f" stroke="#2f6a2a" stroke-width="3"/>' +
      '<circle class="gk-ss-eye" cx="72" cy="2" r="6" fill="#fff" stroke="#2f6a2a" stroke-width="2"/><circle class="gk-ss-eye" cx="73" cy="3" r="3.2" fill="#222"/>' +
      '<path class="gk-ss-lid" d="M66 3 H78" stroke="#2f6a2a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M70 14 q8 6 15 -2" stroke="#2f6a2a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="64" cy="12" r="3.5" fill="#f7a0a0" opacity=".7"/></g>' +
      '<path d="M-58 26 Q-60 -40 0 -44 Q60 -40 56 26Z" fill="#5aa05a" stroke="#2f6a2a" stroke-width="3.5"/>' +
      '<path d="M-20 -30 L0 -38 L20 -30 L22 -6 L0 4 L-22 -6Z M-22 -6 L-46 2 M22 -6 L46 2 M-20 -30 L-38 -20 M20 -30 L38 -20 M0 4 V24 M-22 -6 L-30 22 M22 -6 L30 22" fill="#78bf62" stroke="#2f6a2a" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-60 24 H58" stroke="#e8d27a" stroke-width="6" stroke-linecap="round"/>' +
      '<text class="gk-ss-zzz" x="80" y="-24" font-size="20" font-weight="800" fill="#4a6a8a">z z</text>' +
      '</g></g>';
  }
  function lotusSvg(c, open) {
    if (!open) return '<ellipse cx="0" cy="4" rx="24" ry="8" fill="#5aa84a" stroke="#2f6a2a" stroke-width="2"/><path d="M0 -14 q8 8 0 18 q-8 -10 0 -18Z" fill="#9ccf7a" stroke="#2f6a2a" stroke-width="2"/>';
    var o = '<ellipse cx="0" cy="4" rx="24" ry="8" fill="#5aa84a" stroke="#2f6a2a" stroke-width="2"/>';
    [-50, -25, 0, 25, 50].forEach(function (a) { o += '<path d="M0 2 q-8 -14 0 -26 q8 12 0 26Z" transform="rotate(' + a + ' 0 2)" fill="' + c + '" stroke="#b05a7a" stroke-width="1.5"/>'; });
    return o + '<circle cx="0" cy="-2" r="4" fill="#ffd23f"/>';
  }
  function bankSvg() {
    var slots = '', reeds = '';
    for (var i = 0; i < L.count; i++) slots += '<g class="gk-ss-slot" data-i="' + i + '" transform="translate(' + (430 + i * 62) + ' 120)">' + lotusSvg('#fff', false) + '</g>';
    [[18, 40], [34, 30], [770, 44], [786, 34]].forEach(function (r) { reeds += '<path d="M' + r[0] + ' 160 Q' + (r[0] - 4) + ' ' + (r[1] + 40) + ' ' + r[0] + ' ' + r[1] + '" stroke="#4f8a3c" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="' + (r[0] - 5) + '" y="' + r[1] + '" width="10" height="26" rx="5" fill="#8a5a2e"/>'; });
    return '<svg class="gk-ss-bank" viewBox="0 0 800 160" role="img" aria-label="Moss the turtle on a grassy pond bank, with lily pads that grow a lotus flower for each solved puzzle">' +
      '<defs><linearGradient id="ssSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6f0ff"/><stop offset="1" stop-color="#f4fbff"/></linearGradient></defs>' +
      '<rect width="800" height="160" fill="url(#ssSky)"/>' +
      '<path d="M0 70 Q120 40 260 64 T520 58 T800 62 V160 H0Z" fill="#bfe3a0"/>' +
      '<path d="M0 104 Q200 90 400 100 T800 98 V160 H0Z" fill="#6fb8d8"/>' +
      '<path d="M0 104 Q60 92 130 98 Q210 104 250 116 Q180 140 90 150 Q30 154 0 150Z" fill="#9ed37a"/>' + reeds + slots +
      '<g transform="translate(120 96)">' + mossSvg() + '</g>' +
      '<g class="gk-ss-fx"></g></svg>';
  }
  function padSvg() {
    return '<svg class="gk-ss-pad" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 50 L92 34 A44 44 0 1 0 92 62 Z" fill="#6cc24a" stroke="#2f7a2a" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M50 50 L18 30 M50 50 L14 58 M50 50 L40 88 M50 50 L44 10" stroke="#4fa03a" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  /* ---------- Board ---------- */
  function build() {
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-ss-world' });
    wrap.innerHTML = bankSvg();
    sc.bank = wrap.querySelector('svg'); sc.moss = wrap.querySelector('.gk-ss-moss'); sc.fx = wrap.querySelector('.gk-ss-fx');
    sc.pond = GK.el('div', { class: 'gk-ss-pond' });
    sc.pond.appendChild(GK.el('span', { class: 'gk-ss-ripple a', 'aria-hidden': 'true' }));
    sc.pond.appendChild(GK.el('span', { class: 'gk-ss-ripple b', 'aria-hidden': 'true' }));
    sc.grid = GK.el('div', { class: 'gk-ss-grid n' + N + (L.key === 'diag' ? ' diag' : '') });
    sc.pond.appendChild(sc.grid);
    wrap.appendChild(sc.pond);
    f.area.appendChild(wrap);
    sc.tray = GK.el('div', { class: 'gk-ss-tray', role: 'group', 'aria-label': 'Pebble tray' });
    sc.tray.addEventListener('click', function (e) { if (e.target === sc.tray) trayDrop(); });
    f.area.appendChild(sc.tray);
    var tools = GK.el('div', { class: 'gk-tools' });
    var hb = GK.el('button', { type: 'button', class: 'gk-tool', text: '🐢 Hint' }); hb.addEventListener('click', function () { hint(true); });
    var cb = GK.el('button', { type: 'button', class: 'gk-tool', text: '↩ Pebbles back' }); cb.addEventListener('click', clearAll);
    tools.appendChild(hb); tools.appendChild(cb); f.area.appendChild(tools);
  }

  function render() {
    var g = sc.grid; g.innerHTML = '';
    var cols = N + 1;
    if (L.key === 'diag') {
      for (var k = 0; k < N; k++) g.appendChild(GK.el('span', { class: 'gk-ss-gap' }));
      g.appendChild(signEl(lines[lines.length - 1]));
    }
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) g.appendChild(cellEl(r * N + c));
      g.appendChild(signEl(lines[r]));
    }
    for (var q = 0; q < N; q++) g.appendChild(signEl(lines[N + q]));
    g.appendChild(L.key === 'diag' ? signEl(lines[2 * N]) : GK.el('span', { class: 'gk-ss-gap' }));
    g.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';

    sc.tray.innerHTML = '';
    var tr = tiles.filter(function (t) { return t.at === 'tray'; }).sort(function (a, b) { return a.v - b.v; });
    if (!tr.length) sc.tray.appendChild(GK.el('span', { class: 'gk-ss-empty', text: L.key === 'decoys' ? '' : 'All pebbles are on the pads.' }));
    tr.forEach(function (t) {
      var b = GK.el('button', { type: 'button', class: 'gk-ss-peb' + (sel === t.id ? ' sel' : '') + (lastId === t.id ? ' back' : ''), text: String(t.v), 'aria-label': 'Pebble ' + t.v + (sel === t.id ? ', picked up' : ''), 'aria-pressed': sel === t.id ? 'true' : 'false' });
      b.addEventListener('click', function () { if (swallow) return; pickTile(t); });
      hookDrag(b, t);
      sc.tray.appendChild(b);
    });
    lastId = null;
  }
  function cellEl(i) {
    var t = tileAt(i);
    var b = GK.el('button', { type: 'button', class: 'gk-ss-cell' + (given[i] ? ' given' : '') + (t && sel === t.id ? ' sel' : ''), 'data-i': String(i),
      'aria-label': 'Lily pad row ' + (Math.floor(i / N) + 1) + ' column ' + (i % N + 1) + (t ? ', pebble ' + t.v + (given[i] ? ', carved, stays put' : '') : ', empty') });
    b.innerHTML = padSvg();
    if (t) {
      var p = GK.el('span', { class: 'gk-ss-peb on' + (given[i] ? ' carved' : '') + (lastId === t.id ? ' land' : '') + (sel === t.id ? ' sel' : ''), text: String(t.v) });
      b.appendChild(p);
      if (!given[i]) hookDrag(b, t);
    }
    b.addEventListener('click', function () { if (swallow) return; cellTap(i); });
    return b;
  }
  function signEl(ln) {
    var st = lineState(ln);
    var arrow = ln.kind === 'row' ? '◀' : ln.kind === 'col' ? '▲' : ln.kind === 'down' ? '↖' : '↙';
    var d = GK.el('div', { class: 'gk-ss-sign ' + ln.kind + (st ? ' ' + st : ''), 'aria-label': lineName(ln) + ' must add to ' + ln.target + '. Now ' + ln.sum });
    d.appendChild(GK.el('span', { class: 'gk-ss-arr', 'aria-hidden': 'true', text: arrow }));
    d.appendChild(GK.el('strong', { text: String(ln.target) }));
    d.appendChild(GK.el('small', { text: st === 'ok' ? '✓' : 'now ' + ln.sum }));
    ln.el = d;
    return d;
  }

  /* ---------- Moving pebbles ---------- */
  function pickTile(t) {
    if (stage !== 'play') return;
    wake();
    sel = sel === t.id ? null : t.id; GK.sfx.tap();
    if (sel != null) f.say('Picked up ' + t.v + '. Now tap a lily pad.');
    render();
  }
  function cellTap(i) {
    if (stage !== 'play') return;
    wake();
    if (given[i]) { GK.sfx.tap(); f.say('That pebble is carved into the pad, so it stays. Use it as a clue!'); return; }
    var t = tileAt(i);
    if (sel != null) { var s = byId(sel); sel = null; if (s.at === i) { render(); return; } place(s, i); return; }
    if (t) { sel = t.id; GK.sfx.tap(); f.say('Picked up ' + t.v + '. Tap another pad to move it, or tap the tray to put it back.'); render(); return; }
    f.say('Pick a pebble from the tray first, then tap this pad.');
  }
  function trayDrop() {
    if (stage !== 'play' || sel == null) return;
    var t = byId(sel); sel = null;
    if (t.at !== 'tray') { t.at = 'tray'; lastId = t.id; GK.sfx.flip(); f.say(t.v + ' is back in the tray.'); }
    render(); report(null);
  }
  function place(t, i) {
    var o = tileAt(i), from = t.at;
    if (o && o !== t) o.at = from;
    t.at = i; lastId = t.id; GK.sfx.pop();
    var before = lines.map(function (ln) { return ln.state; });
    render(); report(i, before);
  }
  function clearAll() {
    if (stage !== 'play') return;
    tiles.forEach(function (t) { if (typeof t.at === 'number' && !given[t.at]) t.at = 'tray'; });
    sel = null; GK.sfx.flip(); render(); lines.forEach(function (ln) { ln.state = lineState(ln); });
    f.say('All loose pebbles are back in the tray. Fresh start!');
  }

  function hookDrag(elm, t) {
    elm.addEventListener('pointerdown', function (e) {
      if (stage !== 'play' || e.button > 0) return;
      drag = { t: t, x: e.clientX, y: e.clientY, ghost: null, src: elm };
      try { elm.setPointerCapture(e.pointerId); } catch (er) {}
    });
    elm.addEventListener('pointermove', function (e) {
      if (!drag || drag.src !== elm) return;
      if (!drag.ghost && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 8) {
        drag.ghost = GK.el('span', { class: 'gk-ss-peb gk-ss-ghost', text: String(t.v) }); document.body.appendChild(drag.ghost);
        elm.classList.add('lift'); wake();
      }
      if (drag.ghost) { e.preventDefault(); drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; }
    });
    function up(e) {
      if (!drag || drag.src !== elm) return;
      var d = drag; drag = null;
      if (!d.ghost) return;
      d.ghost.remove(); elm.classList.remove('lift');
      swallow = true; setTimeout(function () { swallow = false; }, 60);
      var under = document.elementFromPoint(e.clientX, e.clientY);
      var cell = under && under.closest ? under.closest('.gk-ss-cell') : null;
      if (cell && sc.grid.contains(cell)) {
        var i = +cell.getAttribute('data-i');
        if (given[i]) { GK.bad(); f.say('That pad has a carved pebble. Try an empty pad.', 'bad'); render(); return; }
        sel = null; place(t, i); return;
      }
      if (t.at !== 'tray') { sel = t.id; trayDrop(); return; }
      render();
    }
    elm.addEventListener('pointerup', up);
    elm.addEventListener('pointercancel', function () { if (drag && drag.ghost) drag.ghost.remove(); drag = null; elm.classList.remove('lift'); });
  }

  /* ---------- Feedback ---------- */
  function report(i, before) {
    var msg = null, kind = '';
    lines.forEach(function (ln, k) {
      var st = lineState(ln), was = before ? before[k] : ln.state;
      ln.state = st;
      if (i == null || ln.cells.indexOf(i) < 0 || st === was) return;
      var parts = ln.cells.map(function (c) { return val(c); }).filter(function (v) { return v != null; });
      if (st === 'ok') { msg = lineName(ln) + ' works: ' + parts.join(' + ') + ' = ' + ln.target + '!'; kind = 'good'; GK.sfx.match(); fish(ln); }
      else if (st === 'over' && kind !== 'good') { msg = lineName(ln) + ' is already ' + ln.sum + '. That is ' + (ln.sum - ln.target) + ' more than ' + ln.target + ', so try a smaller pebble.'; kind = 'bad'; }
      else if (st === 'under' && kind !== 'good') { msg = lineName(ln) + ' adds up to ' + ln.sum + '. It needs ' + (ln.target - ln.sum) + ' more, so swap in a bigger pebble.'; kind = 'bad'; }
    });
    if (kind === 'bad') think();
    if (solved()) return win();
    if (msg) f.say(msg, kind);
    else if (i != null) {
      var empty = 0; for (var c = 0; c < N * N; c++) if (val(c) == null) empty++;
      f.say(empty ? empty + (empty === 1 ? ' pad is' : ' pads are') + ' still empty. Check the signs as you go.' : 'Every pad is full. Look for an orange sign and swap two pebbles.');
    }
  }
  function solved() {
    for (var c = 0; c < N * N; c++) if (val(c) == null) return false;
    return lines.every(function (ln) { return lineState(ln) === 'ok'; });
  }
  function fish(ln) {
    if (REDUCED || !ln.el) return;
    var pr = sc.pond.getBoundingClientRect(), r = ln.el.getBoundingClientRect();
    var fe = GK.el('span', { class: 'gk-ss-fish', 'aria-hidden': 'true' });
    fe.innerHTML = '<svg viewBox="0 0 60 36"><path d="M8 18 Q26 0 46 14 L58 6 L56 18 L58 30 L46 22 Q26 36 8 18Z" fill="#f7a23a" stroke="#a8561a" stroke-width="2.5"/><circle cx="18" cy="15" r="3" fill="#222"/><path d="M28 10 q6 8 0 16" stroke="#a8561a" stroke-width="2" fill="none"/></svg>';
    fe.style.left = (r.left - pr.left + r.width / 2 - 22) + 'px'; fe.style.top = (r.top - pr.top + r.height / 2 - 14) + 'px';
    sc.pond.appendChild(fe); setTimeout(function () { fe.remove(); }, 1100);
  }
  function moss(cls) { sc.moss.classList.remove('hop', 'think', 'nap'); void sc.moss.getBBox(); if (cls) sc.moss.classList.add(cls); }
  function think() { moss('think'); }
  function wake() {
    sc.moss.classList.remove('nap');
    clearTimeout(idleT); idleT = setTimeout(function () { if (stage === 'play') { moss('nap'); f.say('Moss is having a nap in the sun. Move a pebble to wake him up!'); } }, 25000);
  }

  function win() {
    stage = 'won'; moss('hop'); GK.good(sc.grid);
    sc.grid.querySelectorAll('.gk-ss-cell').forEach(function (c, k) { setTimeout(function () { c.classList.add('bloom'); }, REDUCED ? 0 : k * 70); });
    lines.forEach(function (ln, k) { setTimeout(function () { fish(ln); }, REDUCED ? 0 : k * 90); });
    var slot = sc.bank.querySelector('.gk-ss-slot[data-i="' + done + '"]');
    if (slot) { slot.innerHTML = '<g class="gk-ss-open">' + lotusSvg(LOTUS[done % LOTUS.length], true) + '</g>'; }
    done++; f.progress(done, L.count);
    f.say('Every sign is happy! ' + (hints ? 'You used ' + hints + (hints === 1 ? ' hint' : ' hints') + ' so far. ' : '') + 'A lotus blooms for Moss.', 'good');
    setTimeout(function () { if (done >= L.count) end(); else puzzle(); }, REDUCED ? 1300 : 2400);
  }

  /* ---------- Hint (also the test hook) ---------- */
  function hint(byHand) {
    if (stage !== 'play') return;
    for (var i = 0; i < N * N; i++) {
      if (given[i] || val(i) === sol[i]) continue;
      var need = tiles.filter(function (t) { return t.v === sol[i]; })[0];
      if (byHand) {
        hints++;
        f.say('Moss whispers: try the ' + sol[i] + ' pebble on row ' + (Math.floor(i / N) + 1) + ', column ' + (i % N + 1) + '.', 'good');
        moss('hop');
      }
      sel = null;
      var before = lines.map(function (ln) { return ln.state; });
      var occ = tileAt(i); if (occ && occ !== need) occ.at = need.at;
      need.at = i; lastId = need.id; GK.sfx.pop();
      render();
      if (byHand) { lines.forEach(function (ln) { ln.state = lineState(ln); }); if (solved()) win(); }
      else report(i, before);
      return;
    }
  }
  GK.solve = function () { if (stage === 'play') hint(false); };

  /* ---------- Flow ---------- */
  function intro() {
    var m = {
      small: 'Drag a pebble onto each lily pad. Each sign shows what its row or column must add up to.',
      helpers: 'A bigger pond! The gray carved pebbles are clues. Fill the rest so every sign is green.',
      decoys: 'Two pebbles in the tray do not belong. Work out which ones fit before you place them.',
      diag: 'Now the corner signs count too: both diagonals must add up as well. Plan before you place!',
    }[L.key];
    return m;
  }
  function puzzle() {
    stage = 'play'; sel = null; lastId = null;
    makePuzzle();
    render(); lines.forEach(function (ln) { ln.state = lineState(ln); });
    f.say(done === 0 ? intro() : 'Puzzle ' + (done + 1) + ' of ' + L.count + '. ' + (L.key === 'decoys' ? 'Watch out for the two extra pebbles.' : 'Start with the sign that has the fewest empty pads.'));
    wake();
  }
  function begin() {
    L = lvl(); N = L.n; done = 0; hints = 0;
    build(); f.progress(0, L.count); moss('');
    puzzle();
  }
  function end() {
    GK.finish(f, {
      title: 'The pond is full of lotus flowers!',
      text: 'You solved ' + L.count + ' sum square puzzles on the ' + L.label.replace(/^\d /, '') + ' level' + (hints ? ' with ' + hints + (hints === 1 ? ' hint' : ' hints') : ' with no hints at all') + '. ' + (L.key === 'diag' ? 'Diagonals and all. That is real puzzle thinking!' : 'Ready for the next level?'),
      sheet: root.dataset.sheet, onReplay: begin,
    });
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 6, onLevel: begin });
  begin();
})();
