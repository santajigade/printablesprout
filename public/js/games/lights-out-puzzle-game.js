/* Lantern Lights Out: a lights out puzzle game for ages 9 to 10.
   Tap a lantern to flip it and its four neighbors. Turn every lantern off so
   Nini the hedgehog can fall asleep. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: '3', label: '3x3 garden', n: 3, presses: [2, 3, 3, 4, 5] },
    { key: '4', label: '4x4 garden', n: 4, presses: [4, 5, 6, 7] },
    { key: '5', label: '5x5 garden', n: 5, presses: [6, 7, 9, 11] },
  ];
  var f, L, n, cells, lights, startLights, moves, best, solved, totalMoves, busy = false, btns, grid, movesEl, nini, sky, idleT;

  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function nbrs(i) {
    var r = Math.floor(i / n), c = i % n, a = [i];
    if (r > 0) a.push(i - n); if (r < n - 1) a.push(i + n);
    if (c > 0) a.push(i - 1); if (c < n - 1) a.push(i + 1);
    return a;
  }
  function onCount() { return lights.reduce(function (s, v) { return s + v; }, 0); }

  /* ---------- Solver: Gaussian elimination over 0 and 1, then the shortest answer ---------- */
  function solve(state) {
    var N = n * n, M = [], i, j, k;
    for (i = 0; i < N; i++) { var row = []; for (j = 0; j < N; j++) row.push(0); nbrs(i).forEach(function (q) { row[q] = 1; }); row.push(state[i]); M.push(row); }
    var piv = [], r = 0;
    for (var c = 0; c < N && r < N; c++) {
      var p = -1; for (i = r; i < N; i++) if (M[i][c]) { p = i; break; }
      if (p < 0) continue;
      var t = M[p]; M[p] = M[r]; M[r] = t;
      for (i = 0; i < N; i++) if (i !== r && M[i][c]) for (k = c; k <= N; k++) M[i][k] ^= M[r][k];
      piv.push(c); r++;
    }
    for (i = r; i < N; i++) if (M[i][N]) return null;
    var free = [];
    for (c = 0; c < N; c++) if (piv.indexOf(c) < 0) free.push(c);
    var bestX = null, bestW = 1e9;
    for (var mask = 0; mask < (1 << free.length); mask++) {
      var x = []; for (c = 0; c < N; c++) x.push(0);
      free.forEach(function (fc, b) { x[fc] = (mask >> b) & 1; });
      for (i = 0; i < r; i++) { var v = M[i][N]; for (c = 0; c < N; c++) if (c !== piv[i] && M[i][c]) v ^= x[c]; x[piv[i]] = v; }
      var w = x.reduce(function (s, q) { return s + q; }, 0);
      if (w < bestW) { bestW = w; bestX = x; }
    }
    return bestX;
  }

  /* ---------- Art ---------- */
  function lanternSvg() {
    return '<svg viewBox="0 0 60 72" aria-hidden="true" focusable="false">' +
      '<path d="M30 0 V10" stroke="#8a7a5a" stroke-width="2"/>' +
      '<rect x="20" y="8" width="20" height="7" rx="3" fill="#7a4b2a" stroke="#4a2c16" stroke-width="2"/>' +
      '<ellipse class="gk-lo-glow" cx="30" cy="38" rx="27" ry="25"/>' +
      '<ellipse class="gk-lo-glass" cx="30" cy="38" rx="21" ry="23" stroke-width="2.5"/>' +
      '<path class="gk-lo-rib" d="M30 15 V61 M19 18 Q12 38 19 58 M41 18 Q48 38 41 58" fill="none" stroke-width="2"/>' +
      '<ellipse class="gk-lo-shine" cx="22" cy="30" rx="4" ry="7"/>' +
      '<rect x="21" y="59" width="18" height="6" rx="3" fill="#7a4b2a" stroke="#4a2c16" stroke-width="2"/>' +
      '<path d="M30 65 V71" stroke="#d6453b" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function niniSvg() {
    var spikes = '<path d="M15 73 L-1 69 L14 63 L1 56 L18 53 L10 43 L27 45 L25 34 L40 39 L43 28 L55 36 L64 26 L71 37 L84 30 L85 41 L101 37 L97 48 L114 48 L104 57 L120 61 L106 67 L119 74 L103 77Z" fill="#7a5034" stroke="#4a2e1a" stroke-width="2.5" stroke-linejoin="round"/>';
    return '<svg class="gk-lo-nini" viewBox="0 0 150 110" role="img" aria-label="Nini the hedgehog in a leaf bed">' +
      '<path d="M4 96 Q75 64 146 96 Q75 116 4 96Z" fill="#5fa35a" stroke="#2f6a32" stroke-width="3"/>' +
      '<path d="M30 92 Q75 80 120 92" fill="none" stroke="#2f6a32" stroke-width="2"/>' +
      spikes +
      '<ellipse cx="62" cy="68" rx="46" ry="28" fill="#a8774f" stroke="#5a3a22" stroke-width="3"/>' +
      '<path d="M96 56 Q124 60 128 74 Q120 88 96 84Z" fill="#f2d6b0" stroke="#5a3a22" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="128" cy="74" r="5" fill="#3a2418"/>' +
      '<circle cx="104" cy="78" r="5" fill="#f3a6a0" opacity=".7"/>' +
      '<g class="gk-lo-eye"><ellipse class="gk-lo-open" cx="108" cy="66" rx="4" ry="5" fill="#2a1a10"/><circle class="gk-lo-open" cx="109" cy="64.5" r="1.4" fill="#fff"/>' +
      '<path class="gk-lo-shut" d="M103 67 Q108 71 113 67" fill="none" stroke="#2a1a10" stroke-width="2.5" stroke-linecap="round"/></g>' +
      '<path class="gk-lo-lid" d="M103 63 Q108 60 113 63" fill="none" stroke="#5a3a22" stroke-width="2"/>' +
      '<path d="M36 94 Q60 102 92 94 L92 104 Q60 110 36 104Z" fill="#e8b4d0" stroke="#9a5a7a" stroke-width="2.5"/>' +
      '<text class="gk-lo-z" x="122" y="40" font-size="20" font-weight="800" fill="#cfd8ff">z</text><text class="gk-lo-z gk-lo-z2" x="134" y="24" font-size="15" font-weight="800" fill="#cfd8ff">z</text>' +
      '</svg>';
  }

  /* ---------- Puzzle flow ---------- */
  function buildLevel() {
    L = lv(); n = L.n; solved = 0; totalMoves = 0;
    f.area.innerHTML = '';
    var world = GK.el('div', { class: 'gk-lo-world gk-lo-n' + n });
    sky = GK.el('div', { class: 'gk-lo-sky', 'aria-hidden': 'true' });
    for (var s = 0; s < L.presses.length; s++) sky.appendChild(GK.el('span', { class: 'gk-lo-star', html: '<svg viewBox="0 0 40 40"><path d="M20 3 L25 15 L38 16 L28 25 L31 38 L20 31 L9 38 L12 25 L2 16 L15 15Z"/></svg>' }));
    world.appendChild(sky);
    world.appendChild(GK.el('div', { class: 'gk-lo-moon', 'aria-hidden': 'true' }));
    for (var k = 0; k < 7; k++) { var ff = GK.el('span', { class: 'gk-lo-fly', 'aria-hidden': 'true' }); ff.style.left = (8 + k * 13) + '%'; ff.style.top = (30 + (k * 37) % 50) + '%'; ff.style.animationDelay = (k * 0.7) + 's'; world.appendChild(ff); }
    grid = GK.el('div', { class: 'gk-lo-grid', role: 'group', 'aria-label': 'Lantern garden' });
    grid.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
    world.appendChild(grid);
    var bed = GK.el('div', { class: 'gk-lo-bed' });
    bed.innerHTML = niniSvg();
    nini = bed.firstChild;
    world.appendChild(bed);
    f.area.appendChild(world);
    var bar = GK.el('div', { class: 'gk-lo-bar' });
    movesEl = GK.el('span', { class: 'gk-lo-moves' });
    var hint = GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint' });
    hint.addEventListener('click', showHint);
    var reset = GK.el('button', { type: 'button', class: 'gk-tool', text: '↺ Start this garden over' });
    reset.addEventListener('click', function () { if (busy) return; GK.sfx.pop(); lights = startLights.slice(); moves = 0; render(); f.say('Back to the start. Look for a pattern before you tap.'); });
    bar.appendChild(movesEl); bar.appendChild(hint); bar.appendChild(reset);
    f.area.appendChild(bar);
    newPuzzle();
  }

  function newPuzzle() {
    var N = n * n, tries = 0;
    do {
      lights = []; for (var i = 0; i < N; i++) lights.push(0);
      var picks = GK.shuffle(Array.from({ length: N }, function (_, q) { return q; })).slice(0, L.presses[solved]);
      picks.forEach(function (p) { nbrs(p).forEach(function (q) { lights[q] ^= 1; }); });
      var x = solve(lights); best = x ? x.reduce(function (s, q) { return s + q; }, 0) : 0;
      tries++;
    } while ((best < Math.max(2, L.presses[solved] - 1) || onCount() < 3) && tries < 60);
    startLights = lights.slice(); moves = 0;
    btns = [];
    grid.innerHTML = '';
    for (var c = 0; c < N; c++) {
      var b = GK.el('button', { type: 'button', class: 'gk-lo-lan', html: lanternSvg() });
      (function (c) { b.addEventListener('click', function () { press(c); }); })(c);
      btns.push(b); grid.appendChild(b);
    }
    render();
    f.progress(solved, L.presses.length);
    var first = solved === 0;
    f.say(first && n === 3 ? 'Tap a lantern. It flips, and so do the ones above, below, left and right. Turn them all off!' :
      first && n === 4 ? 'Bigger garden! Try chasing: tap the lantern below each light that is on, row by row.' :
      first && n === 5 ? 'The 5x5 garden. Chase the lights down, then look at the bottom row for a pattern.' :
      'Garden ' + (solved + 1) + ' of ' + L.presses.length + '. It can be done in ' + best + ' taps.');
  }

  function render() {
    var on = onCount();
    btns.forEach(function (b, i) {
      b.classList.toggle('on', !!lights[i]);
      var r = Math.floor(i / n) + 1, c = i % n + 1;
      b.setAttribute('aria-label', 'Lantern row ' + r + ', column ' + c + (lights[i] ? ', glowing' : ', dark'));
    });
    movesEl.textContent = 'Taps: ' + moves + ' (fewest ' + best + ')';
    var share = on / (n * n);
    nini.classList.toggle('gk-lo-sleepy', share < 0.35 && on > 0);
    nini.classList.toggle('gk-lo-asleep', on === 0);
    nini.classList.toggle('gk-lo-awake', share >= 0.35);
  }

  function press(i) {
    if (busy) return;
    clearTimeout(idleT);
    btns.forEach(function (b) { b.classList.remove('gk-lo-tip'); });
    var group = nbrs(i);
    group.forEach(function (q, k) {
      lights[q] ^= 1;
      var b = btns[q];
      b.classList.remove('flip'); void b.offsetWidth;
      if (!REDUCED) { b.style.animationDelay = (k === 0 ? 0 : 0.06) + 's'; b.classList.add('flip'); }
    });
    moves++; totalMoves++;
    GK.sfx.count(Math.min(20, n * n - onCount()));
    render();
    var on = onCount();
    if (on === 0) { win(); return; }
    var near = on <= 2 ? ' So close!' : '';
    f.say(on + (on === 1 ? ' lantern is' : ' lanterns are') + ' still glowing.' + near);
    idleT = setTimeout(function () { if (document.body.contains(grid)) f.say('Stuck? Tap Hint, or chase each glowing lantern from the row below it.'); }, 25000);
  }

  function showHint() {
    if (busy) return;
    GK.sfx.pop();
    var x = solve(lights); if (!x) return;
    var idx = x.indexOf(1); if (idx < 0) return;
    btns.forEach(function (b) { b.classList.remove('gk-lo-tip'); });
    btns[idx].classList.add('gk-lo-tip');
    var left = x.reduce(function (s, q) { return s + q; }, 0);
    f.say('Try the lantern with the pink ring. From here you need ' + left + (left === 1 ? ' more tap.' : ' more taps.'));
  }

  function win() {
    busy = true;
    var perfect = moves <= best;
    GK.good(btns[Math.floor(btns.length / 2)]);
    var star = sky.children[solved];
    if (star) star.classList.add('lit');
    solved++;
    f.progress(solved, L.presses.length);
    f.say(perfect ? 'All dark in ' + moves + ' taps, the fewest possible! Nini is fast asleep.' : 'All dark! Nini is asleep. You used ' + moves + ' taps.', 'good');
    setTimeout(function () {
      busy = false;
      if (solved >= L.presses.length) {
        GK.finish(f, {
          title: 'Every garden is dark!',
          text: 'Nini slept through all ' + L.presses.length + ' of the ' + n + 'x' + n + ' gardens. You used ' + totalMoves + ' taps in all, and the sky now has ' + L.presses.length + ' new stars.' + (n < 5 ? ' Try the ' + (n + 1) + 'x' + (n + 1) + ' garden next.' : ' Can you solve them in the fewest taps?'),
          sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this garden again',
        });
        return;
      }
      newPuzzle();
    }, REDUCED ? 900 : 1700);
  }

  GK.solve = function () {
    if (busy || !btns || !document.body.contains(btns[0])) return;
    var x = solve(lights); if (!x) return;
    var idx = x.indexOf(1); if (idx >= 0) press(idx);
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 5, onLevel: buildLevel });
  buildLevel();
})();
