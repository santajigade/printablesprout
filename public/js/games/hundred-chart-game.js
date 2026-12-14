/* Pip's Hundred House: a hundred chart missing number game for ages 6 to 8.
   The windows of Hundred House are numbered like a hundred chart. Pip the pigeon
   drags number plates to the empty windows: one window right is 1 more, one floor
   down is 10 more. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'door', label: 'Next door', rounds: 8, shape: 'plus', decoys: 2 },
    { key: 'patch', label: 'Patches', rounds: 8, shape: 'patch', given: 2, blanks: 5, decoys: 2 },
    { key: 'big', label: 'Past 100', rounds: 8, shape: 'patch', given: 1, blanks: 5, decoys: 3, big: true },
  ];
  var f, L, round, base, cells, tiles, sel, busy, lit, pip, house, bag, mini, idleT, justDragged = false;

  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function num(r, c) { return base + r * 10 + c + 1; }

  /* ---------- Art ---------- */
  function pipSvg() {
    return '<svg class="gk-hc-pip" viewBox="0 0 140 140" role="img" aria-label="Pip the pigeon mail carrier">' +
      '<ellipse cx="70" cy="132" rx="40" ry="6" fill="rgba(30,40,80,.18)"/>' +
      '<g class="gk-hc-body">' +
      '<path d="M98 92 L132 104 L124 84Z" fill="#7b86a8" stroke="#3a4060" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="70" cy="90" rx="38" ry="34" fill="#a9b4d6" stroke="#3a4060" stroke-width="3.5"/>' +
      '<path d="M44 78 Q60 70 74 84 Q64 106 44 100Z" fill="#c9a2d8" stroke="#3a4060" stroke-width="3"/>' +
      '<path class="gk-hc-wing" d="M78 74 Q112 70 106 104 Q90 112 76 100Z" fill="#8c97bb" stroke="#3a4060" stroke-width="3"/>' +
      '<path d="M58 122v8M80 122v8M52 130h12M74 130h12" stroke="#e07a3a" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="58" cy="46" r="26" fill="#a9b4d6" stroke="#3a4060" stroke-width="3.5"/>' +
      '<path d="M34 38 Q58 14 82 38 Z" fill="#2f6fb5" stroke="#1d3e66" stroke-width="3"/>' +
      '<path d="M30 40 Q58 32 86 40 L88 46 Q58 38 28 46Z" fill="#1d3e66"/>' +
      '<circle cx="58" cy="28" r="5" fill="#ffd23f" stroke="#a07a10" stroke-width="2"/>' +
      '<g class="gk-hc-eyes"><circle cx="50" cy="50" r="5" fill="#1b1d2e"/><circle cx="68" cy="50" r="5" fill="#1b1d2e"/><circle cx="51.5" cy="48.5" r="1.8" fill="#fff"/><circle cx="69.5" cy="48.5" r="1.8" fill="#fff"/></g>' +
      '<path class="gk-hc-shut" d="M45 50h10M63 50h10" stroke="#1b1d2e" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M54 58 L66 58 L60 68Z" fill="#f2a23a" stroke="#a5621a" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="42" cy="60" r="5" fill="#f4a3b4" opacity=".7"/><circle cx="76" cy="60" r="5" fill="#f4a3b4" opacity=".7"/>' +
      '<path d="M30 76 L96 112" stroke="#8a5a2a" stroke-width="5"/>' +
      '<rect x="78" y="100" width="34" height="24" rx="6" fill="#c98a4a" stroke="#6a4420" stroke-width="3"/>' +
      '<path d="M78 108h34" stroke="#6a4420" stroke-width="3"/>' +
      '<rect x="88" y="92" width="16" height="11" rx="2" fill="#fff" stroke="#6a4420" stroke-width="2" transform="rotate(-8 96 97)"/>' +
      '</g><g class="gk-hc-zzz" fill="#5a6aa0" font-family="Trebuchet MS, Arial, sans-serif" font-weight="700"><text x="92" y="30" font-size="16">z</text><text x="104" y="18" font-size="12">z</text></g>' +
      '</svg>';
  }
  function roofSvg() {
    return '<svg class="gk-hc-roof" viewBox="0 0 300 54" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M6 52 L40 8 H260 L294 52Z" fill="#c4553e" stroke="#7a2a1c" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M40 8 H260" stroke="#e57a5e" stroke-width="5"/><path d="M60 22H240M48 36H252" stroke="#a8432f" stroke-width="3" opacity=".6"/>' +
      '</svg>';
  }

  /* ---------- Board building ---------- */
  function buildLevel() {
    L = lv(); round = 0; lit = [];
    f.progress(0, L.rounds); f.say('');
    f.area.innerHTML = '';
    var scene = GK.el('div', { class: 'gk-hc-scene' });
    var side = GK.el('div', { class: 'gk-hc-side' });
    pip = GK.el('div', { class: 'gk-hc-pipbox', html: pipSvg() });
    mini = GK.el('div', { class: 'gk-hc-mini' });
    side.appendChild(pip); side.appendChild(mini);
    house = GK.el('div', { class: 'gk-hc-house' });
    bag = GK.el('div', { class: 'gk-hc-bag', role: 'group', 'aria-label': 'Number plates in Pip\'s mail bag' });
    var main = GK.el('div', { class: 'gk-hc-main' }, [house, bag]);
    scene.appendChild(GK.el('div', { class: 'gk-hc-sun', 'aria-hidden': 'true' }));
    scene.appendChild(GK.el('div', { class: 'gk-hc-cloud c1', 'aria-hidden': 'true' }));
    scene.appendChild(GK.el('div', { class: 'gk-hc-cloud c2', 'aria-hidden': 'true' }));
    scene.appendChild(side); scene.appendChild(main);
    f.area.appendChild(scene);
    base = L.big ? GK.rand(1, 9) * 100 : 0;
    newRound();
  }

  function drawMini(patch) {
    var s = '<svg viewBox="0 0 104 104" aria-hidden="true"><rect x="0" y="0" width="104" height="104" rx="8" fill="#f4e3c6" stroke="#9a6a3a" stroke-width="2"/>';
    for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++) {
      var k = r * 10 + c, on = lit.indexOf(k) >= 0, here = patch.indexOf(k) >= 0;
      s += '<rect x="' + (3 + c * 10) + '" y="' + (3 + r * 10) + '" width="8" height="8" rx="1.5" fill="' + (here ? '#ff9f43' : on ? '#ffd84d' : '#6a7aa8') + '"' + (here ? ' class="gk-hc-here"' : '') + '/>';
    }
    s += '</svg>';
    mini.innerHTML = s + '<p class="gk-hc-minicap">Hundred House<br><strong>' + (base + 1) + ' to ' + (base + 100) + '</strong></p>';
  }

  function grow(start, size, r0, c0) {
    // a connected set of cells inside the 3x3 box at (r0, c0), starting from start
    var set = [start], tries = 0;
    while (set.length < size && tries++ < 200) {
      var from = GK.pick(set), d = GK.pick([[0, 1], [0, -1], [1, 0], [-1, 0]]);
      var r = from[0] + d[0], c = from[1] + d[1];
      if (r < r0 || r > r0 + 2 || c < c0 || c > c0 + 2) continue;
      if (set.some(function (p) { return p[0] === r && p[1] === c; })) continue;
      set.push([r, c]);
    }
    return set;
  }

  function newRound() {
    busy = false; sel = null; clearTimeout(idleT); wake();
    var r0, c0, chosen, givenN, list = [];
    if (L.shape === 'plus') {
      var cr = GK.rand(1, 8), cc = GK.rand(1, 8);
      r0 = cr - 1; c0 = cc - 1;
      list = [[cr, cc, 1], [cr - 1, cc, 0], [cr, cc - 1, 0], [cr, cc + 1, 0], [cr + 1, cc, 0]];
    } else {
      r0 = GK.rand(0, 7); c0 = GK.rand(0, 7);
      var start = [r0 + GK.rand(0, 2), c0 + GK.rand(0, 2)];
      chosen = grow(start, L.given + L.blanks, r0, c0);
      givenN = L.given;
      chosen.forEach(function (p, i) { list.push([p[0], p[1], i < givenN ? 1 : 0]); });
      // shuffle which cells are given (keep the first as one given so it is always readable)
      if (givenN > 1) {
        var rest = GK.shuffle(list.slice(1));
        rest.forEach(function (p, i) { p[2] = i < givenN - 1 ? 1 : 0; });
        list = [list[0]].concat(rest);
      }
    }
    cells = list.map(function (p) { return { r: p[0], c: p[1], v: num(p[0], p[1]), given: !!p[2], done: !!p[2] }; });
    drawMini(cells.map(function (x) { return x.r * 10 + x.c; }));

    house.innerHTML = roofSvg();
    var grid = GK.el('div', { class: 'gk-hc-grid' });
    for (var rr = r0; rr < r0 + 3; rr++) for (var c = c0; c < c0 + 3; c++) {
      var cell = null;
      cells.forEach(function (x) { if (x.r === rr && x.c === c) cell = x; });
      if (!cell) { grid.appendChild(GK.el('div', { class: 'gk-hc-wall', 'aria-hidden': 'true' })); continue; }
      var w = GK.el('button', { type: 'button', class: 'gk-hc-win' + (cell.given ? ' lit given' : ' open') });
      w.innerHTML = '<span class="gk-hc-curtain l"></span><span class="gk-hc-curtain r"></span><span class="gk-hc-plate">' + (cell.given ? cell.v : '?') + '</span><span class="gk-hc-sill"></span>';
      w.setAttribute('aria-label', cell.given ? 'Window ' + cell.v : 'Empty window');
      (function (cl) { w.addEventListener('click', function () { tapWindow(cl); }); })(cell);
      cell.el = w;
      grid.appendChild(w);
    }
    house.appendChild(grid);
    house.appendChild(GK.el('div', { class: 'gk-hc-door', 'aria-hidden': 'true' }));

    // tiles: right answers plus look-alike decoys
    var used = {}; cells.forEach(function (x) { used[x.v] = 1; });
    var vals = cells.filter(function (x) { return !x.given; }).map(function (x) { return x.v; });
    var pool = [];
    vals.forEach(function (v) { [v + 11, v - 11, v + 9, v - 9, v + 20, v - 20, v + 2, v - 2].forEach(function (d) { if (d > base && d <= base + 100 && !used[d] && pool.indexOf(d) < 0) pool.push(d); }); });
    var dec = GK.shuffle(pool).slice(0, L.decoys);
    tiles = GK.shuffle(vals.concat(dec)).map(function (v) { return { v: v }; });
    bag.innerHTML = '';
    tiles.forEach(function (t) {
      var b = GK.el('button', { type: 'button', class: 'gk-hc-tile', 'aria-label': 'Number plate ' + t.v, html: '<span>' + t.v + '</span>' });
      t.el = b; bag.appendChild(b);
      b.addEventListener('click', function () { if (justDragged) { justDragged = false; return; } pickTile(t); });
      dragify(b, t);
    });

    var g = cells.filter(function (x) { return x.given; })[0];
    f.say(L.shape === 'plus' ? 'Window ' + g.v + ' lost its neighbors! Drag the right plate to each empty window.' :
      round === 0 && L.big ? 'This part of Hundred House goes from ' + (base + 1) + ' to ' + (base + 100) + '. Use window ' + g.v + ' to fill the rest.' :
      'Fill the empty windows. Right is 1 more, down is 10 more.');
    idle();
  }

  /* ---------- Moving plates ---------- */
  function dragify(b, t) {
    var sx, sy, ghost = null, pid = null;
    b.addEventListener('pointerdown', function (e) {
      if (busy || t.used) return;
      sx = e.clientX; sy = e.clientY; pid = e.pointerId; ghost = null;
      try { b.setPointerCapture(pid); } catch (er) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (pid !== e.pointerId) return;
      if (!ghost && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 8) {
        ghost = b.cloneNode(true); ghost.className = 'gk-hc-tile gk-hc-ghost'; ghost.removeAttribute('aria-label');
        document.body.appendChild(ghost); b.classList.add('lifted'); pickTile(t, true);
      }
      if (ghost) {
        ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
        var over = document.elementFromPoint(e.clientX, e.clientY);
        house.querySelectorAll('.gk-hc-win.hover').forEach(function (x) { x.classList.remove('hover'); });
        var w = over && over.closest && over.closest('.gk-hc-win.open'); if (w) w.classList.add('hover');
      }
    });
    function end(e) {
      if (pid !== e.pointerId) return;
      pid = null;
      if (!ghost) return;
      justDragged = true; setTimeout(function () { justDragged = false; }, 50);
      ghost.remove(); ghost = null; b.classList.remove('lifted');
      house.querySelectorAll('.gk-hc-win.hover').forEach(function (x) { x.classList.remove('hover'); });
      var over = e.type === 'pointerup' ? document.elementFromPoint(e.clientX, e.clientY) : null;
      var w = over && over.closest && over.closest('.gk-hc-win.open');
      var cell = null; if (w) cells.forEach(function (x) { if (x.el === w) cell = x; });
      if (cell) place(t, cell); else { sel = null; markSel(); }
    }
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  }
  function markSel() { tiles.forEach(function (x) { x.el.classList.toggle('on', x === sel); }); house.classList.toggle('aiming', !!sel); }
  function pickTile(t, quiet) {
    if (busy || t.used) return;
    wake(); GK.sfx.tap(); sel = t; markSel();
    if (!quiet) f.say('Plate ' + t.v + ' is in Pip\'s beak. Now tap the window where it belongs.');
  }
  function tapWindow(cell) {
    if (busy || cell.done) return;
    wake();
    if (!sel) { GK.sfx.tap(); f.say('Pick a number plate from the mail bag first, or drag one here.'); return; }
    place(sel, cell);
  }

  function known(cell) {
    // explain the target from a lit neighbor, or from the nearest lit window
    var best = null, bd = 99;
    cells.forEach(function (x) { if (!x.done || x === cell) return; var d = Math.abs(x.r - cell.r) + Math.abs(x.c - cell.c); if (d < bd) { bd = d; best = x; } });
    if (!best) return '';
    var dr = cell.r - best.r, dc = cell.c - best.c, parts = [];
    if (dc) parts.push((Math.abs(dc) === 1 ? '1 window ' : Math.abs(dc) + ' windows ') + (dc > 0 ? 'right' : 'left') + ' (' + (dc > 0 ? 'add ' : 'take away ') + Math.abs(dc) + ')');
    if (dr) parts.push((Math.abs(dr) === 1 ? '1 floor ' : Math.abs(dr) + ' floors ') + (dr > 0 ? 'down' : 'up') + ' (' + (dr > 0 ? 'add ' : 'take away ') + Math.abs(dr) * 10 + ')');
    return 'From ' + best.v + ', this window is ' + parts.join(' and ') + '.';
  }

  function place(t, cell) {
    if (busy || t.used || cell.done) return;
    if (t.v === cell.v) {
      t.used = true; cell.done = true; sel = null; markSel();
      t.el.classList.add('gone'); t.el.disabled = true;
      cell.el.classList.remove('open'); cell.el.classList.add('lit', 'pop');
      cell.el.querySelector('.gk-hc-plate').textContent = cell.v;
      cell.el.setAttribute('aria-label', 'Window ' + cell.v);
      GK.good(cell.el); react('yay');
      var left = cells.filter(function (x) { return !x.done; }).length;
      if (!left) { roundWin(); return; }
      f.say(GK.pick(['Lights on in window ' + cell.v + '!', cell.v + ' is home. ' + left + ' to go.', 'Delivered! ' + left + (left === 1 ? ' window left.' : ' windows left.')]), 'good');
    } else {
      GK.bad(); react('huh');
      GK.flash(t.el, false); GK.flash(cell.el, false);
      sel = null; markSel();
      var why = t.v === cell.v + 10 ? t.v + ' lives one floor lower. ' : t.v === cell.v - 10 ? t.v + ' lives one floor higher. ' : t.v === cell.v + 1 || t.v === cell.v - 1 ? 'So close, ' + t.v + ' is right next door. ' : 'Not ' + t.v + '. ';
      f.say(why + known(cell), 'bad');
    }
    idle();
  }

  function roundWin() {
    busy = true; round++;
    cells.forEach(function (x) { var k = x.r * 10 + x.c; if (lit.indexOf(k) < 0) lit.push(k); });
    drawMini([]);
    f.progress(round, L.rounds);
    house.classList.remove('party'); void house.offsetWidth; house.classList.add('party');
    react('yay');
    f.say(round < L.rounds ? GK.pick(['Every window is lit! Pip flies to the next floor.', 'All plates delivered! On to the next part of the house.', 'Perfect patch! Watch the little map light up.']) : 'The whole delivery round is done!', 'good');
    setTimeout(function () {
      if (round >= L.rounds) {
        var n = lit.length;
        GK.finish(f, {
          title: 'Hundred House is glowing!',
          text: 'You lit ' + n + ' windows' + (L.big ? ' between ' + (base + 1) + ' and ' + (base + 100) : '') + '. ' + (L.key === 'door' ? 'Try Patches next, where the windows can be anywhere.' : L.key === 'patch' ? 'Ready for Past 100? The same rules work all the way to 1,000.' : 'Pip says you know the hundred chart inside out.'),
          sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again',
        });
        return;
      }
      newRound();
    }, REDUCED ? 900 : 1500);
  }

  /* ---------- Pip's moods ---------- */
  function react(kind) {
    var s = pip.querySelector('svg'); if (!s) return;
    s.classList.remove('yay', 'huh', 'sleep'); void s.getBoundingClientRect(); s.classList.add(kind);
  }
  function wake() { var s = pip && pip.querySelector('svg'); if (s) s.classList.remove('sleep'); }
  function idle() { clearTimeout(idleT); idleT = setTimeout(function () { if (!busy && document.body.contains(pip)) { react('sleep'); f.say('Pip is dozing on the roof. Move a plate to wake him up!'); } }, 14000); }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 8, onLevel: buildLevel });
  buildLevel();

  document.addEventListener('keydown', function (e) {
    if (!document.body.contains(bag) || busy) return;
    if (/^[0-9]$/.test(e.key) && e.target === document.body) {
      var t = tiles.filter(function (x) { return !x.used && String(x.v).slice(-1) === e.key; })[0];
      if (t) { t.el.focus(); pickTile(t); }
    }
  });

  GK.solve = function () {
    if (busy || !cells || !document.body.contains(house)) return;
    cells.forEach(function (c) {
      if (c.done || busy) return;
      var t = tiles.filter(function (x) { return !x.used && x.v === c.v; })[0];
      if (t) place(t, c);
    });
  };
})();
