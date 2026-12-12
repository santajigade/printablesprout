/* Moss's Water Pipes: a pipe rotation puzzle for ages 9 to 10.
   Turn the pipe tiles so water runs from the tank to the thirsty garden with no
   leaks. Bigger farms, bolted pipes and two gardens each level.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var N_ = 1, E_ = 2, S_ = 4, W_ = 8, DIRS = [N_, E_, S_, W_];
  var DR = {}, DC = {}, OPP = {}, NAME = {};
  DR[N_] = -1; DC[N_] = 0; OPP[N_] = S_; NAME[N_] = 'up';
  DR[E_] = 0; DC[E_] = 1; OPP[E_] = W_; NAME[E_] = 'right';
  DR[S_] = 1; DC[S_] = 0; OPP[S_] = N_; NAME[S_] = 'down';
  DR[W_] = 0; DC[W_] = -1; OPP[W_] = E_; NAME[W_] = 'left';
  var LEVELS = [
    { key: 'yard', label: 'Backyard 4x4', n: 4, puzzles: 4, sinks: 1, bolts: 0, helper: true },
    { key: 'orchard', label: 'Orchard 5x5', n: 5, puzzles: 4, sinks: 1, bolts: 2, helper: false },
    { key: 'farm', label: 'Big farm 6x6', n: 6, puzzles: 3, sinks: 2, bolts: 3, helper: false },
  ];
  var f, L, n, tiles, srcRow, sinkRows, solved, turns, totalTurns, par, busy = false, board, moss, buds, turnsEl, tapBtn, idleT;

  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function rot1(m) { return ((m << 1) | (m >> 3)) & 15; }
  function rotN(m, k) { for (var i = 0; i < k; i++) m = rot1(m); return m; }
  function mask(t) { return rotN(t.base, t.rot); }
  function bits(m) { return DIRS.filter(function (d) { return m & d; }).length; }
  function kindOf(m) { var b = bits(m); return b === 3 ? 'T' : (m === 5 || m === 10) ? 'straight' : 'corner'; }
  function baseOf(m) { var b = bits(m); return b === 3 ? 7 : (m === 5 || m === 10) ? 5 : 3; }

  /* ---------- Art ---------- */
  function pipeSvg(m) {
    var seg = { 1: 'M50 50V0', 2: 'M50 50H100', 4: 'M50 50V100', 8: 'M50 50H0' };
    var flange = { 1: '<rect x="28" y="0" width="44" height="9" rx="3"/>', 2: '<rect x="91" y="28" width="9" height="44" rx="3"/>', 4: '<rect x="28" y="91" width="44" height="9" rx="3"/>', 8: '<rect x="0" y="28" width="9" height="44" rx="3"/>' };
    var d = '', fl = '';
    DIRS.forEach(function (k) { if (m & k) { d += seg[k] + ' '; fl += flange[k]; } });
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<path d="' + d + '" stroke="#3e4c58" stroke-width="38" fill="none"/>' +
      '<path d="' + d + '" stroke="#8fa3b3" stroke-width="30" fill="none"/>' +
      '<g fill="#6f8494" stroke="#3e4c58" stroke-width="2">' + fl + '</g>' +
      '<circle cx="50" cy="50" r="19" fill="#8fa3b3" stroke="#3e4c58" stroke-width="4"/>' +
      '<path class="gk-wp-water" d="' + d + '" stroke-width="15" fill="none" stroke-linecap="round"/>' +
      '<circle class="gk-wp-waterc" cx="50" cy="50" r="9"/>' +
      '<path d="' + d + '" stroke="#fff" stroke-opacity=".28" stroke-width="4" fill="none" transform="translate(-7 -7)"/>' +
      '</svg>';
  }
  function bolts() {
    return '<svg class="gk-wp-bolts" viewBox="0 0 100 100" aria-hidden="true"><g fill="#d9a43a" stroke="#7a5a1a" stroke-width="2.5"><circle cx="12" cy="12" r="7"/><circle cx="88" cy="12" r="7"/><circle cx="12" cy="88" r="7"/><circle cx="88" cy="88" r="7"/></g><path d="M8 12h8M84 12h8M8 88h8M84 88h8" stroke="#7a5a1a" stroke-width="2.5"/></svg>';
  }
  function tankSvg() {
    return '<svg viewBox="0 0 70 100" aria-hidden="true"><path d="M40 50H70" stroke="#3e4c58" stroke-width="38"/><path d="M40 50H70" stroke="#8fa3b3" stroke-width="30"/>' +
      '<path class="gk-wp-tankw" d="M36 50H70" stroke-width="15"/>' +
      '<rect x="4" y="12" width="44" height="78" rx="12" fill="#5aa7d8" stroke="#24557a" stroke-width="4"/>' +
      '<rect x="10" y="30" width="32" height="54" rx="8" fill="#8fd0ff"/><path d="M10 40q8-6 16 0t16 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>' +
      '<rect x="0" y="6" width="52" height="12" rx="6" fill="#24557a"/>' +
      '<g class="gk-wp-wheel"><circle cx="26" cy="4" r="7" fill="#e2574c" stroke="#8a2a22" stroke-width="2.5"/><path d="M19 4h14M26 -3v14" stroke="#8a2a22" stroke-width="2.5"/></g></svg>';
  }
  function bedSvg() {
    return '<svg viewBox="0 0 70 100" aria-hidden="true"><path d="M0 50H22" stroke="#3e4c58" stroke-width="38"/><path d="M0 50H22" stroke="#8fa3b3" stroke-width="30"/>' +
      '<path class="gk-wp-bedw" d="M0 50H26" stroke-width="15"/>' +
      '<path d="M20 64 Q44 56 70 64 V98 H20Z" fill="#8a5a36" stroke="#4e3018" stroke-width="3"/>' +
      '<g class="gk-wp-plant"><path d="M45 62 V36" stroke="#3f8a3a" stroke-width="4"/><path d="M45 52 q-12 -2 -14 -10 q10 0 14 8 M45 46 q12 -2 14 -10 q-10 0 -14 8" fill="#6cc25a" stroke="#3f8a3a" stroke-width="2"/>' +
      '<g class="gk-wp-bloom"><circle cx="45" cy="26" r="9" fill="#ff7ab8"/><circle cx="37" cy="20" r="7" fill="#ff9acb"/><circle cx="53" cy="20" r="7" fill="#ff9acb"/><circle cx="45" cy="14" r="7" fill="#ff9acb"/><circle cx="45" cy="22" r="6" fill="#ffd35c" stroke="#d99a1a" stroke-width="2"/></g>' +
      '<g class="gk-wp-bud"><ellipse cx="45" cy="30" rx="5" ry="8" fill="#9ab86a" stroke="#3f8a3a" stroke-width="2"/></g></g>' +
      '<path class="gk-wp-drops" d="M30 80q2-5 4 0a2 2 0 0 1-4 0M56 76q2-5 4 0a2 2 0 0 1-4 0" fill="#3aa0ff"/></svg>';
  }
  function mossSvg() {
    return '<svg class="gk-wp-moss" viewBox="0 0 120 120" role="img" aria-label="Moss the mole gardener">' +
      '<ellipse cx="60" cy="112" rx="40" ry="6" fill="rgba(40,60,20,.25)"/>' +
      '<path d="M22 110 Q14 60 60 46 Q106 60 98 110Z" fill="#7a5a48" stroke="#3e2a1e" stroke-width="3.5"/>' +
      '<ellipse cx="60" cy="92" rx="22" ry="16" fill="#a8806a"/>' +
      '<g class="gk-wp-arm gk-wp-arml"><ellipse cx="22" cy="84" rx="11" ry="9" fill="#f3b6a8" stroke="#3e2a1e" stroke-width="3"/></g>' +
      '<g class="gk-wp-arm gk-wp-armr"><ellipse cx="98" cy="84" rx="11" ry="9" fill="#f3b6a8" stroke="#3e2a1e" stroke-width="3"/></g>' +
      '<g class="gk-wp-eyes"><circle cx="48" cy="64" r="4.5" fill="#1e1410"/><circle cx="72" cy="64" r="4.5" fill="#1e1410"/><circle cx="49.5" cy="62.5" r="1.5" fill="#fff"/><circle cx="73.5" cy="62.5" r="1.5" fill="#fff"/></g>' +
      '<ellipse cx="60" cy="76" rx="10" ry="7" fill="#ff8aa0" stroke="#3e2a1e" stroke-width="3"/>' +
      '<path class="gk-wp-smile" d="M52 86 Q60 92 68 86" fill="none" stroke="#3e2a1e" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="40" cy="76" r="5" fill="#f3a6a0" opacity=".6"/><circle cx="80" cy="76" r="5" fill="#f3a6a0" opacity=".6"/>' +
      '<path d="M18 50 Q60 34 102 50 Q60 58 18 50Z" fill="#f2cc6a" stroke="#9a7420" stroke-width="3"/>' +
      '<path d="M38 47 Q40 22 60 20 Q80 22 82 47Z" fill="#f2cc6a" stroke="#9a7420" stroke-width="3"/>' +
      '<path d="M39 42 Q60 36 81 42" fill="none" stroke="#4aa0d8" stroke-width="6"/>' +
      '<g class="gk-wp-sweat"><path d="M92 40q4-8 8 0a4 4 0 0 1-8 0" fill="#8fd0ff" stroke="#3a7ab0" stroke-width="1.5"/></g>' +
      '</svg>';
  }

  /* ---------- Puzzle making ---------- */
  function idx(r, c) { return r * n + c; }
  function walk(start, end, avoid, minLen, maxLen) {
    var path = [start], used = {}, steps = 0, found = null;
    used[start] = 1;
    function go(cur) {
      if (found || ++steps > 6000) return;
      if (cur === end) { if (path.length >= minLen) found = path.slice(); return; }
      if (path.length >= maxLen) return;
      var r = Math.floor(cur / n), c = cur % n;
      GK.shuffle(DIRS).forEach(function (d) {
        var rr = r + DR[d], cc = c + DC[d];
        if (found || rr < 0 || cc < 0 || rr >= n || cc >= n) return;
        var q = idx(rr, cc);
        if (used[q] || avoid[q]) return;
        used[q] = 1; path.push(q); go(q); path.pop(); used[q] = 0;
      });
    }
    go(start);
    return found;
  }
  function dirTo(a, b) { var dr = Math.floor(b / n) - Math.floor(a / n), dc = b % n - a % n; for (var i = 0; i < 4; i++) if (DR[DIRS[i]] === dr && DC[DIRS[i]] === dc) return DIRS[i]; return 0; }

  function makePuzzle() {
    for (var tries = 0; tries < 200; tries++) {
      var need = {}, onPath = {};
      srcRow = GK.rand(0, n - 1);
      var rows = GK.shuffle(Array.from({ length: n }, function (_, i) { return i; }));
      sinkRows = rows.slice(0, L.sinks).sort(function (a, b) { return a - b; });
      var A = walk(idx(srcRow, 0), idx(sinkRows[0], n - 1), {}, n + 2, Math.floor(n * n * 0.62));
      if (!A) continue;
      A.forEach(function (q) { need[q] = 0; onPath[q] = 1; });
      need[A[0]] |= W_; need[A[A.length - 1]] |= E_;
      for (var i = 0; i + 1 < A.length; i++) { var d = dirTo(A[i], A[i + 1]); need[A[i]] |= d; need[A[i + 1]] |= OPP[d]; }
      if (L.sinks > 1) {
        var end2 = idx(sinkRows[1], n - 1), ok = false;
        if (onPath[end2]) { var t = sinkRows[0]; sinkRows[0] = sinkRows[1]; sinkRows[1] = t; continue; }
        var spots = GK.shuffle(A.slice(1, A.length - 1));
        for (var s = 0; s < spots.length && !ok; s++) {
          var b = spots[s], br = Math.floor(b / n), bc = b % n;
          var ds = GK.shuffle(DIRS);
          for (var k = 0; k < 4 && !ok; k++) {
            var rr = br + DR[ds[k]], cc = bc + DC[ds[k]];
            if (rr < 0 || cc < 0 || rr >= n || cc >= n || onPath[idx(rr, cc)]) continue;
            var B = walk(idx(rr, cc), end2, onPath, 2, n * 2);
            if (!B) continue;
            need[b] |= ds[k];
            B.forEach(function (q) { need[q] = 0; onPath[q] = 1; });
            need[B[0]] |= OPP[ds[k]]; need[B[B.length - 1]] |= E_;
            for (var j = 0; j + 1 < B.length; j++) { var d2 = dirTo(B[j], B[j + 1]); need[B[j]] |= d2; need[B[j + 1]] |= OPP[d2]; }
            ok = true;
          }
        }
        if (!ok) continue;
      }
      var list = [], cells = Object.keys(onPath).map(Number);
      var boltSet = {}; GK.shuffle(cells.filter(function (q) { return bits(need[q]) === 2; })).slice(0, L.bolts).forEach(function (q) { boltSet[q] = 1; });
      for (var q = 0; q < n * n; q++) {
        var t2;
        if (onPath[q]) {
          var base = baseOf(need[q]), good = 0;
          while (rotN(base, good) !== need[q]) good++;
          var rot = good;
          if (!boltSet[q]) { var opts = [0, 1, 2, 3].filter(function (r) { return rotN(base, r) !== need[q]; }); rot = GK.pick(opts); }
          t2 = { base: base, rot: rot, need: need[q], bolt: !!boltSet[q] };
        } else {
          t2 = { base: GK.pick([5, 3, 3, 7, 5, 3]), rot: GK.rand(0, 3), need: 0, bolt: false };
        }
        list.push(t2);
      }
      tiles = list;
      par = 0;
      tiles.forEach(function (t) { if (t.need && !t.bolt) { var k = 0; while (rotN(t.base, t.rot + k) !== t.need) k++; par += k; } });
      return;
    }
  }

  /* ---------- Water ---------- */
  function flow() {
    var res = { order: [], reached: {}, leaks: [], entered: false };
    var first = idx(srcRow, 0);
    if (!(mask(tiles[first]) & W_)) { res.leaks.push([first, W_]); return res; }
    res.entered = true;
    var dist = {}, queue = [first]; dist[first] = 0;
    while (queue.length) {
      var cur = queue.shift(), m = mask(tiles[cur]), r = Math.floor(cur / n), c = cur % n;
      res.order.push([cur, dist[cur]]);
      DIRS.forEach(function (d) {
        var rr = r + DR[d], cc = c + DC[d];
        if (!(m & d)) return;
        if (rr < 0 || cc < 0 || rr >= n || cc >= n) {
          if (d === E_ && sinkRows.indexOf(r) >= 0) res.reached[r] = dist[cur] + 1;
          else if (!(d === W_ && r === srcRow && c === 0)) res.leaks.push([cur, d]);
          return;
        }
        var q = idx(rr, cc);
        if (mask(tiles[q]) & OPP[d]) { if (dist[q] == null) { dist[q] = dist[cur] + 1; queue.push(q); } }
        else res.leaks.push([cur, d]);
      });
    }
    return res;
  }

  /* ---------- Board ---------- */
  function buildLevel() {
    L = lv(); n = L.n; solved = 0; totalTurns = 0; busy = false;
    f.area.innerHTML = '';
    var world = GK.el('div', { class: 'gk-wp-world gk-wp-n' + n });
    buds = GK.el('div', { class: 'gk-wp-row', 'aria-hidden': 'true' });
    for (var i = 0; i < L.puzzles; i++) buds.appendChild(GK.el('span', { class: 'gk-wp-pot', html: bedSvg() }));
    world.appendChild(buds);
    world.appendChild(GK.el('div', { class: 'gk-wp-cloud c1', 'aria-hidden': 'true' }));
    world.appendChild(GK.el('div', { class: 'gk-wp-cloud c2', 'aria-hidden': 'true' }));
    board = GK.el('div', { class: 'gk-wp-board', role: 'group', 'aria-label': 'Pipe garden' });
    board.style.gridTemplateColumns = 'var(--side) repeat(' + n + ', 1fr) var(--side)';
    world.appendChild(board);
    var foot = GK.el('div', { class: 'gk-wp-foot' });
    var mb = GK.el('div', { class: 'gk-wp-mossbox' }); mb.innerHTML = mossSvg(); moss = mb.firstChild;
    foot.appendChild(mb);
    var ctl = GK.el('div', { class: 'gk-wp-ctl' });
    tapBtn = GK.el('button', { type: 'button', class: 'gk-big gk-wp-tap', text: '💧 Open the tap' });
    tapBtn.addEventListener('click', openTap);
    turnsEl = GK.el('span', { class: 'gk-wp-turns' });
    var tools = GK.el('div', { class: 'gk-tools' });
    var hint = GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint' });
    hint.addEventListener('click', showHint);
    var again = GK.el('button', { type: 'button', class: 'gk-tool', text: '🔀 New pipes' });
    again.addEventListener('click', function () { if (busy) return; GK.sfx.pop(); newPuzzle(); });
    tools.appendChild(hint); tools.appendChild(again);
    ctl.appendChild(tapBtn); ctl.appendChild(turnsEl); ctl.appendChild(tools);
    foot.appendChild(ctl);
    world.appendChild(foot);
    f.area.appendChild(world);
    newPuzzle();
  }

  function newPuzzle() {
    makePuzzle(); turns = 0;
    board.innerHTML = '';
    for (var r = 0; r < n; r++) {
      var left = GK.el('div', { class: 'gk-wp-side' });
      if (r === srcRow) { left.classList.add('gk-wp-tank'); left.innerHTML = tankSvg(); }
      board.appendChild(left);
      for (var c = 0; c < n; c++) {
        var q = idx(r, c), t = tiles[q];
        var b = GK.el('button', { type: 'button', class: 'gk-wp-tile' + (t.bolt ? ' bolt' : ''), html: pipeSvg(t.base) + (t.bolt ? bolts() : '') });
        t.el = b; t.svg = b.firstChild; t.deg = t.rot * 90;
        t.svg.style.transform = 'rotate(' + t.deg + 'deg)';
        (function (q) { b.addEventListener('click', function () { turn(q); }); })(q);
        board.appendChild(b);
      }
      var right = GK.el('div', { class: 'gk-wp-side' });
      if (sinkRows.indexOf(r) >= 0) { right.classList.add('gk-wp-bed'); right.setAttribute('data-row', r); right.innerHTML = bedSvg(); }
      board.appendChild(right);
    }
    labels(); helper();
    f.progress(solved, L.puzzles);
    turnsEl.textContent = 'Turns: 0 (target ' + par + ')';
    var first = solved === 0;
    f.say(first && n === 4 ? 'Tap a pipe to turn it. Light blue shows where water would go. Reach the flower, then open the tap!' :
      first && n === 5 ? 'No helper water now. Pipes with gold bolts cannot turn, so plan your path around them.' :
      first && n === 6 ? 'Two flower beds! Use a T pipe to split the water. Every open end leaks, so close them all.' :
      'Garden ' + (solved + 1) + ' of ' + L.puzzles + '. Start at the tank and follow the pipes.');
  }

  function labels() {
    tiles.forEach(function (t, q) {
      var m = mask(t), open = DIRS.filter(function (d) { return m & d; }).map(function (d) { return NAME[d]; }).join(', ');
      t.el.setAttribute('aria-label', 'Row ' + (Math.floor(q / n) + 1) + ', column ' + (q % n + 1) + ': ' + kindOf(m) + ' pipe open ' + open + (t.bolt ? ', bolted' : ''));
    });
  }
  function helper() {
    if (!L.helper) return;
    var res = flow(), wet = {};
    res.order.forEach(function (p) { wet[p[0]] = 1; });
    tiles.forEach(function (t, q) { t.el.classList.toggle('conn', !!wet[q]); });
  }
  function dry() {
    tiles.forEach(function (t) { t.el.classList.remove('wet'); });
    board.querySelectorAll('.gk-wp-leak').forEach(function (x) { x.remove(); });
    board.querySelectorAll('.gk-wp-bed').forEach(function (x) { x.classList.remove('wet'); });
    board.querySelectorAll('.gk-wp-tank').forEach(function (x) { x.classList.remove('wet'); });
    moss.classList.remove('oops');
  }

  function turn(q, quiet) {
    if (busy) return;
    var t = tiles[q];
    clearTimeout(idleT);
    tiles.forEach(function (x) { x.el.classList.remove('gk-wp-tip'); });
    dry();
    if (t.bolt) {
      GK.sfx.bad(); GK.flash(t.el, false);
      f.say('That pipe is bolted down. Build your path to fit it.');
      return;
    }
    t.rot = (t.rot + 1) % 4; t.deg += 90;
    t.svg.style.transform = 'rotate(' + t.deg + 'deg)';
    turns++; totalTurns++;
    if (!quiet) GK.sfx.tap();
    turnsEl.textContent = 'Turns: ' + turns + ' (target ' + par + ')';
    labels(); helper();
    if (!quiet) idleT = setTimeout(function () { if (document.body.contains(board)) f.say('Stuck? Start at the tank and ask: where does this pipe send the water next?'); }, 30000);
  }

  function openTap() {
    if (busy) return;
    busy = true; dry(); clearTimeout(idleT);
    GK.sfx.flip();
    board.querySelector('.gk-wp-tank').classList.add('wet');
    var res = flow(), max = 0, step = REDUCED ? 0 : 85;
    res.order.forEach(function (p) {
      max = Math.max(max, p[1]);
      setTimeout(function () { tiles[p[0]].el.classList.add('wet'); if (!REDUCED && p[1] % 2 === 0) GK.sfx.scratch(); }, (p[1] + 1) * step);
    });
    var total = (max + 2) * step + 120;
    setTimeout(function () {
      var got = 0;
      sinkRows.forEach(function (r) { if (res.reached[r] != null) { got++; board.querySelector('.gk-wp-bed[data-row="' + r + '"]').classList.add('wet'); } });
      res.leaks.forEach(function (lk) {
        var sp = GK.el('span', { class: 'gk-wp-leak d' + lk[1], 'aria-hidden': 'true' });
        tiles[lk[0]].el.appendChild(sp);
      });
      if (got === sinkRows.length && !res.leaks.length) { win(); return; }
      moss.classList.remove('oops'); void moss.getBoundingClientRect(); moss.classList.add('oops');
      GK.bad();
      if (!res.entered) f.say('The first pipe by the tank does not open toward it. Turn that pipe first.', 'bad');
      else if (res.leaks.length) f.say('Splash! ' + res.leaks.length + (res.leaks.length === 1 ? ' open end is' : ' open ends are') + ' leaking. Look for the drops and close them.' + (got ? ' The flowers got some water, though!' : ''), 'bad');
      else f.say('The water stopped before ' + (sinkRows.length > 1 ? 'both beds' : 'the flower bed') + '. Follow it from the tank to find the gap.', 'bad');
      setTimeout(function () { busy = false; }, 500);
    }, total);
  }

  function showHint() {
    if (busy) return;
    GK.sfx.pop(); dry();
    var pick = -1;
    for (var q = 0; q < tiles.length; q++) if (tiles[q].need && !tiles[q].bolt && mask(tiles[q]) !== tiles[q].need) { pick = q; break; }
    tiles.forEach(function (x) { x.el.classList.remove('gk-wp-tip'); });
    if (pick < 0) { f.say('Every pipe on my map is set. Open the tap!'); return; }
    tiles[pick].el.classList.add('gk-wp-tip');
    var need = DIRS.filter(function (d) { return tiles[pick].need & d; }).map(function (d) { return NAME[d]; }).join(' and ');
    f.say('Moss says: the pipe with the pink ring should open ' + need + '.');
  }

  function win() {
    var perfect = turns <= par;
    moss.classList.remove('yay'); void moss.getBoundingClientRect(); moss.classList.add('yay');
    GK.good(board.querySelector('.gk-wp-bed'));
    var pot = buds.children[solved]; if (pot) pot.classList.add('wet');
    solved++;
    f.progress(solved, L.puzzles);
    f.say(perfect ? 'Watered with no leaks in ' + turns + ' turns. That beats the target!' : 'The garden is watered and not a drop leaked! ' + turns + ' turns.', 'good');
    setTimeout(function () {
      busy = false; moss.classList.remove('yay');
      if (solved >= L.puzzles) {
        GK.finish(f, {
          title: 'Every garden is blooming!',
          text: 'You built ' + L.puzzles + ' leak free water paths on the ' + n + 'x' + n + ' ' + (n === 6 ? 'farm' : n === 5 ? 'orchard' : 'backyard') + ' with ' + totalTurns + ' turns in all.' + (n < 6 ? ' Try the ' + (n + 1) + 'x' + (n + 1) + ' level next.' : ' Moss says you are a master plumber.'),
          sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again',
        });
        return;
      }
      newPuzzle();
    }, 1700);
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 4, onLevel: buildLevel });
  buildLevel();

  GK.solve = function () {
    if (busy || !tiles || !board || !document.body.contains(board)) return;
    tiles.forEach(function (t, q) {
      if (!t.need || t.bolt) return;
      var guard = 0;
      while (mask(t) !== t.need && guard++ < 4) turn(q, true);
    });
    openTap();
  };
})();
