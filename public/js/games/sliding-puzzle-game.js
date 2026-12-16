/* Rosa's Sliding Gallery: a sliding tile puzzle game for ages 9 to 10.
   The wind mixed up the paintings in Rosa the red panda's gallery. Slide the tiles
   into the empty space to rebuild each picture, then hang it on the wall.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Paintings (300 x 300, flat colors) ---------- */
  var PICS = {
    boat: { name: 'Sunny Sailboat', svg:
      '<rect width="300" height="300" fill="#8fd3f4"/><rect y="150" width="300" height="150" fill="#2f7fc1"/>' +
      '<circle cx="232" cy="62" r="34" fill="#ffd23f"/><circle cx="232" cy="62" r="24" fill="#ffe680"/>' +
      '<path d="M30 70 q14 -16 28 0 q14 -16 28 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M60 40 l12 8 l12 -8" fill="none" stroke="#334" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M0 190 q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#7cc3ef" stroke-width="6"/>' +
      '<path d="M0 250 q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#5aa8de" stroke-width="6"/>' +
      '<path d="M146 50 L146 196 L76 196 Z" fill="#fff"/><path d="M152 66 L152 196 L218 196 Z" fill="#e8483b"/>' +
      '<path d="M152 110 L178 130 L152 150 Z" fill="#fff"/><rect x="146" y="44" width="6" height="160" fill="#6a3d1f"/>' +
      '<path d="M60 200 L240 200 L214 236 L86 236 Z" fill="#f08a24"/><rect x="60" y="196" width="180" height="10" fill="#a44a12"/>' +
      '<circle cx="120" cy="218" r="7" fill="#fff"/><circle cx="150" cy="218" r="7" fill="#fff"/><circle cx="180" cy="218" r="7" fill="#fff"/>' },
    balloon: { name: 'Hot Air Balloon', svg:
      '<rect width="300" height="300" fill="#bfe6ff"/><path d="M0 220 Q70 170 150 215 T300 200 V300 H0Z" fill="#7cc46a"/>' +
      '<path d="M0 260 Q90 225 180 262 T300 250 V300 H0Z" fill="#4f9e48"/>' +
      '<ellipse cx="54" cy="70" rx="36" ry="16" fill="#fff"/><ellipse cx="248" cy="132" rx="40" ry="16" fill="#fff"/>' +
      '<path d="M150 30 C90 30 78 100 108 138 L130 172 H170 L192 138 C222 100 210 30 150 30Z" fill="#e8483b"/>' +
      '<path d="M150 30 C128 30 116 100 132 140 L140 172 H160 L168 140 C184 100 172 30 150 30Z" fill="#ffd23f"/>' +
      '<path d="M150 30 C144 60 144 120 150 172 C156 120 156 60 150 30Z" fill="#3a8fd6"/>' +
      '<path d="M132 172 L136 196 M168 172 L164 196" stroke="#6a3d1f" stroke-width="3"/>' +
      '<rect x="132" y="194" width="36" height="26" rx="4" fill="#a86a32"/><path d="M132 204 H168" stroke="#7a4a1f" stroke-width="3"/>' +
      '<circle cx="230" cy="250" r="6" fill="#fff"/><circle cx="244" cy="256" r="6" fill="#ffd23f"/><circle cx="60" cy="268" r="6" fill="#ff8fb3"/>' },
    rocket: { name: 'Rocket Trip', svg:
      '<rect width="300" height="300" fill="#1d2259"/>' +
      '<g fill="#fff"><circle cx="30" cy="40" r="3"/><circle cx="90" cy="120" r="2"/><circle cx="260" cy="30" r="3"/><circle cx="200" cy="270" r="2"/><circle cx="40" cy="250" r="3"/><circle cx="280" cy="180" r="2"/><circle cx="120" cy="22" r="2"/></g>' +
      '<circle cx="232" cy="88" r="40" fill="#f2994a"/><path d="M190 86 Q232 110 276 84" fill="none" stroke="#c8692a" stroke-width="6"/>' +
      '<ellipse cx="232" cy="92" rx="66" ry="14" fill="none" stroke="#ffd23f" stroke-width="6"/>' +
      '<circle cx="62" cy="186" r="24" fill="#7cc46a"/><circle cx="54" cy="178" r="6" fill="#4f9e48"/><circle cx="70" cy="196" r="5" fill="#4f9e48"/>' +
      '<g transform="rotate(30 150 170)"><path d="M150 76 C176 104 180 170 172 214 H128 C120 170 124 104 150 76Z" fill="#f4f4f8"/>' +
      '<path d="M150 76 C162 88 168 100 170 112 H130 C132 100 138 88 150 76Z" fill="#e8483b"/>' +
      '<circle cx="150" cy="146" r="15" fill="#3a8fd6" stroke="#9aa3b8" stroke-width="5"/>' +
      '<path d="M128 190 L104 226 L130 214Z M172 190 L196 226 L170 214Z" fill="#e8483b"/>' +
      '<path d="M134 214 Q150 266 166 214Z" fill="#ffd23f"/><path d="M142 214 Q150 244 158 214Z" fill="#f08a24"/></g>' },
    reef: { name: 'Coral Reef', svg:
      '<rect width="300" height="300" fill="#3fb5c9"/><rect y="0" width="300" height="40" fill="#7fd6e2"/>' +
      '<path d="M0 250 Q80 230 150 250 T300 246 V300 H0Z" fill="#f2d49a"/>' +
      '<path d="M40 250 V180 M40 210 L20 190 M40 200 L62 176" stroke="#ff6f8f" stroke-width="12" stroke-linecap="round" fill="none"/>' +
      '<path d="M250 250 V170 M250 200 L228 184 M250 190 L272 168" stroke="#b46ae0" stroke-width="12" stroke-linecap="round" fill="none"/>' +
      '<path d="M120 252 q-10 -40 6 -70 M136 252 q10 -40 -6 -76" stroke="#3a9a4a" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<g><ellipse cx="140" cy="110" rx="46" ry="30" fill="#ffb02e"/><path d="M186 110 L222 86 V134Z" fill="#ffb02e"/>' +
      '<path d="M122 84 V136 M146 80 V140" stroke="#fff" stroke-width="9"/><circle cx="112" cy="104" r="7" fill="#222"/><circle cx="110" cy="102" r="2" fill="#fff"/></g>' +
      '<g><ellipse cx="214" cy="212" rx="22" ry="14" fill="#ffe14d"/><path d="M190 212 L172 200 V224Z" fill="#ffe14d"/><circle cx="226" cy="208" r="4" fill="#222"/></g>' +
      '<circle cx="70" cy="60" r="7" fill="none" stroke="#e8fbff" stroke-width="3"/><circle cx="84" cy="36" r="5" fill="none" stroke="#e8fbff" stroke-width="3"/>' +
      '<path d="M200 270 l8 -8 l8 8 l-8 8Z" fill="#ff8a3d"/>' },
    farm: { name: 'Rainbow Farm', svg:
      '<rect width="300" height="300" fill="#d6f0ff"/>' +
      '<path d="M20 200 A130 130 0 0 1 280 200" fill="none" stroke="#e8483b" stroke-width="14"/><path d="M34 200 A116 116 0 0 1 266 200" fill="none" stroke="#f08a24" stroke-width="14"/>' +
      '<path d="M48 200 A102 102 0 0 1 252 200" fill="none" stroke="#ffd23f" stroke-width="14"/><path d="M62 200 A88 88 0 0 1 238 200" fill="none" stroke="#4fb35a" stroke-width="14"/>' +
      '<path d="M76 200 A74 74 0 0 1 224 200" fill="none" stroke="#3a8fd6" stroke-width="14"/>' +
      '<rect y="200" width="300" height="100" fill="#7cc46a"/><path d="M0 250 H300" stroke="#5aa84a" stroke-width="6"/>' +
      '<path d="M96 160 L150 118 L204 160 V244 H96Z" fill="#c8402f"/><path d="M88 164 L150 112 L212 164" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>' +
      '<rect x="128" y="190" width="44" height="54" fill="#fff"/><path d="M128 190 L172 244 M172 190 L128 244" stroke="#c8402f" stroke-width="5"/>' +
      '<rect x="138" y="140" width="24" height="22" fill="#ffe680" stroke="#fff" stroke-width="4"/>' +
      '<g fill="#fff"><circle cx="246" cy="262" r="16"/><circle cx="262" cy="256" r="12"/></g><circle cx="270" cy="256" r="7" fill="#333"/>' +
      '<path d="M30 280 l6 -14 l6 14 M50 282 l6 -14 l6 14" stroke="#3a7a32" stroke-width="4" fill="none"/>' },
    castle: { name: 'Snowy Castle', svg:
      '<rect width="300" height="300" fill="#a9c8f0"/><path d="M0 180 L70 100 L130 170 L200 80 L300 190 V300 H0Z" fill="#7b8fc4"/>' +
      '<path d="M200 80 L226 110 L210 106 L200 118 L188 104 L176 108Z" fill="#fff"/><path d="M70 100 L90 122 L76 120 L64 128 L52 120Z" fill="#fff"/>' +
      '<rect y="230" width="300" height="70" fill="#fff"/>' +
      '<rect x="86" y="140" width="128" height="96" fill="#f2c6dd"/><rect x="62" y="110" width="40" height="126" fill="#e8a6c8"/><rect x="198" y="110" width="40" height="126" fill="#e8a6c8"/>' +
      '<path d="M56 112 L82 62 L108 112Z M192 112 L218 62 L244 112Z" fill="#6a4fc0"/><path d="M118 142 L150 92 L182 142Z" fill="#6a4fc0"/>' +
      '<path d="M82 62 V44 L98 50 L82 56" fill="#ffd23f"/><path d="M150 92 V72 L166 78 L150 84" fill="#ffd23f"/>' +
      '<path d="M134 236 V200 Q150 180 166 200 V236Z" fill="#7a4a1f"/>' +
      '<circle cx="82" cy="150" r="9" fill="#ffe680"/><circle cx="218" cy="150" r="9" fill="#ffe680"/><rect x="104" y="160" width="16" height="22" rx="8" fill="#ffe680"/><rect x="180" y="160" width="16" height="22" rx="8" fill="#ffe680"/>' +
      '<g fill="#fff"><circle cx="30" cy="40" r="5"/><circle cx="130" cy="30" r="4"/><circle cx="270" cy="50" r="5"/><circle cx="40" cy="150" r="4"/><circle cx="270" cy="150" r="4"/></g>' },
    garden: { name: 'Butterfly Garden', svg:
      '<rect width="300" height="300" fill="#fff3c4"/><rect y="200" width="300" height="100" fill="#8fd16a"/>' +
      '<path d="M40 300 V200 M100 300 V176 M200 300 V186 M260 300 V206" stroke="#3a8a3a" stroke-width="7"/>' +
      '<g fill="#ff6f8f"><circle cx="40" cy="190" r="14"/><circle cx="200" cy="176" r="14"/></g><g fill="#ffd23f"><circle cx="40" cy="190" r="6"/><circle cx="200" cy="176" r="6"/></g>' +
      '<g fill="#b46ae0"><circle cx="100" cy="164" r="16"/><circle cx="260" cy="196" r="12"/></g><g fill="#fff"><circle cx="100" cy="164" r="6"/><circle cx="260" cy="196" r="5"/></g>' +
      '<path d="M86 250 q14 -18 28 0 M200 260 q14 -18 28 0" stroke="#3a8a3a" stroke-width="7" fill="none"/>' +
      '<g transform="translate(150 92)"><path d="M0 0 C-30 -50 -80 -30 -66 6 C-54 34 -18 24 0 6Z" fill="#3a8fd6"/><path d="M0 0 C30 -50 80 -30 66 6 C54 34 18 24 0 6Z" fill="#3a8fd6"/>' +
      '<path d="M0 6 C-20 30 -50 58 -30 66 C-12 72 -4 40 0 16Z" fill="#f08a24"/><path d="M0 6 C20 30 50 58 30 66 C12 72 4 40 0 16Z" fill="#f08a24"/>' +
      '<circle cx="-40" cy="-6" r="10" fill="#ffd23f"/><circle cx="40" cy="-6" r="10" fill="#ffd23f"/>' +
      '<rect x="-5" y="-26" width="10" height="70" rx="5" fill="#3a2a1a"/><path d="M-2 -24 Q-14 -50 -22 -52 M2 -24 Q14 -50 22 -52" stroke="#3a2a1a" stroke-width="3" fill="none"/></g>' +
      '<circle cx="262" cy="40" r="26" fill="#ffd23f"/>' },
    train: { name: 'Mountain Train', svg:
      '<rect width="300" height="300" fill="#ffd9b0"/><circle cx="60" cy="70" r="30" fill="#ffef9a"/>' +
      '<path d="M0 190 L80 90 L140 160 L210 70 L300 180 V300 H0Z" fill="#8a6fc8"/><path d="M210 70 L236 102 L210 96 L190 106 L184 96Z" fill="#fff"/>' +
      '<rect y="200" width="300" height="100" fill="#5fae5a"/><rect y="236" width="300" height="10" fill="#7a5a3a"/>' +
      '<g fill="#7a5a3a"><rect x="10" y="246" width="8" height="12"/><rect x="60" y="246" width="8" height="12"/><rect x="110" y="246" width="8" height="12"/><rect x="160" y="246" width="8" height="12"/><rect x="210" y="246" width="8" height="12"/><rect x="260" y="246" width="8" height="12"/></g>' +
      '<rect x="30" y="196" width="80" height="34" rx="6" fill="#3a8fd6"/><rect x="40" y="202" width="22" height="16" fill="#e8fbff"/><rect x="72" y="202" width="22" height="16" fill="#e8fbff"/>' +
      '<rect x="120" y="170" width="110" height="60" rx="8" fill="#e8483b"/><rect x="190" y="146" width="40" height="34" rx="4" fill="#e8483b"/>' +
      '<rect x="198" y="152" width="24" height="20" fill="#e8fbff"/><rect x="134" y="152" width="16" height="22" fill="#3a2a1a"/>' +
      '<path d="M230 196 L262 226 H230Z" fill="#ffd23f"/>' +
      '<g fill="#333"><circle cx="50" cy="234" r="10"/><circle cx="92" cy="234" r="10"/><circle cx="142" cy="234" r="13"/><circle cx="178" cy="234" r="13"/><circle cx="214" cy="234" r="13"/></g>' +
      '<g fill="#fff"><circle cx="142" cy="134" r="12"/><circle cx="156" cy="112" r="15"/><circle cx="178" cy="92" r="18"/></g>' },
  };

  var LEVELS = [
    { key: '3', label: '3x3 frames', n: 3, pics: ['boat', 'balloon', 'rocket'], mix: [22, 34, 46] },
    { key: '4', label: '4x4 frames', n: 4, pics: ['reef', 'farm', 'castle'], mix: [36, 56, 76] },
    { key: '5', label: '5x5 frames', n: 5, pics: ['garden', 'train'], mix: [60, 90] },
  ];

  var f, L, n, N, board, blank, path, moves, totalMoves, hints, solvedCount, busy = false, showNums = false;
  var gen = 0, tiles, boardEl, wallEl, rosa, peekEl, movesEl, numBtn, swipe = null, skipClick = false, idleT;

  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function rc(p) { return [Math.floor(p / n), p % n]; }
  function pic() { return PICS[L.pics[solvedCount]]; }

  function rosaSvg() {
    return '<svg class="gk-sl-rosa" viewBox="0 0 130 170" role="img" aria-label="Rosa the red panda, the gallery keeper">' +
      '<path class="gk-sl-tail" d="M84 132 C120 132 128 104 118 86 C112 76 100 80 104 92 C110 108 96 120 80 118Z" fill="#c8542a" stroke="#6a2a10" stroke-width="3"/>' +
      '<path d="M110 84 l8 6 M114 98 l10 2 M108 112 l10 -2" stroke="#6a2a10" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="38" y="140" width="18" height="26" rx="8" fill="#3a1e12"/><rect x="66" y="140" width="18" height="26" rx="8" fill="#3a1e12"/>' +
      '<ellipse cx="61" cy="118" rx="34" ry="32" fill="#d8602e" stroke="#6a2a10" stroke-width="3"/>' +
      '<ellipse cx="61" cy="124" rx="18" ry="20" fill="#3a1e12"/>' +
      '<path d="M54 92 L61 100 L68 92 L61 96Z" fill="#3a8fd6" stroke="#1d4f80" stroke-width="2"/>' +
      '<g class="gk-sl-arm gk-sl-arml"><rect x="20" y="100" width="16" height="36" rx="8" fill="#3a1e12"/></g>' +
      '<g class="gk-sl-arm gk-sl-armr"><rect x="86" y="100" width="16" height="36" rx="8" fill="#3a1e12"/></g>' +
      '<g class="gk-sl-head">' +
      '<path d="M18 30 L28 6 L46 24Z M104 30 L94 6 L76 24Z" fill="#d8602e" stroke="#6a2a10" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M24 24 L29 13 L38 22Z M98 24 L93 13 L84 22Z" fill="#fff"/>' +
      '<ellipse cx="61" cy="56" rx="46" ry="38" fill="#d8602e" stroke="#6a2a10" stroke-width="3"/>' +
      '<path d="M22 58 Q30 86 61 88 Q92 86 100 58 Q90 72 61 74 Q32 72 22 58Z" fill="#fff"/>' +
      '<ellipse cx="38" cy="44" rx="10" ry="7" fill="#fff"/><ellipse cx="84" cy="44" rx="10" ry="7" fill="#fff"/>' +
      '<g class="gk-sl-eyes"><circle cx="42" cy="56" r="6" fill="#2a1408"/><circle cx="80" cy="56" r="6" fill="#2a1408"/><circle cx="44" cy="54" r="2" fill="#fff"/><circle cx="82" cy="54" r="2" fill="#fff"/></g>' +
      '<ellipse cx="61" cy="70" rx="7" ry="5" fill="#2a1408"/>' +
      '<path class="gk-sl-mouth" d="M52 78 Q61 86 70 78" fill="none" stroke="#2a1408" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="30" cy="70" r="5" fill="#ff9a8a" opacity=".7"/><circle cx="92" cy="70" r="5" fill="#ff9a8a" opacity=".7"/>' +
      '</g></svg>';
  }

  function tileSvg(id) {
    var s = 300 / n, c = rc(id);
    return '<svg viewBox="' + (c[1] * s) + ' ' + (c[0] * s) + ' ' + s + ' ' + s + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + pic().svg + '</svg>' +
      '<span class="gk-sl-num">' + (id + 1) + '</span>';
  }

  /* ---------- Build a level ---------- */
  function buildLevel() {
    gen++; L = lv(); n = L.n; N = n * n; solvedCount = 0; totalMoves = 0; hints = 0; busy = false;
    f.area.innerHTML = '';
    var world = GK.el('div', { class: 'gk-sl-world' });
    wallEl = GK.el('div', { class: 'gk-sl-wall', 'aria-label': 'Gallery wall' });
    L.pics.forEach(function () { wallEl.appendChild(GK.el('div', { class: 'gk-sl-frame' }, [GK.el('span', { class: 'gk-sl-hook', 'aria-hidden': 'true' })])); });
    world.appendChild(wallEl);
    var stage = GK.el('div', { class: 'gk-sl-stage' });
    var easel = GK.el('div', { class: 'gk-sl-easel' });
    boardEl = GK.el('div', { class: 'gk-sl-board gk-sl-n' + n, role: 'group', tabindex: '0', 'aria-label': 'Sliding puzzle board. Use the arrow keys to slide a tile into the empty space.' });
    peekEl = GK.el('div', { class: 'gk-sl-peek', 'aria-hidden': 'true' });
    easel.appendChild(boardEl);
    stage.appendChild(easel);
    var rbox = GK.el('div', { class: 'gk-sl-rbox' });
    rbox.innerHTML = rosaSvg();
    rosa = rbox.firstChild;
    stage.appendChild(rbox);
    world.appendChild(stage);
    world.appendChild(GK.el('div', { class: 'gk-sl-floor', 'aria-hidden': 'true' }));
    f.area.appendChild(world);

    var bar = GK.el('div', { class: 'gk-sl-bar' });
    movesEl = GK.el('span', { class: 'gk-sl-moves' });
    var peek = GK.el('button', { type: 'button', class: 'gk-tool', text: '👀 Peek' });
    peek.addEventListener('click', doPeek);
    numBtn = GK.el('button', { type: 'button', class: 'gk-tool', 'aria-pressed': 'false', text: '🔢 Numbers' });
    numBtn.addEventListener('click', function () { GK.sfx.pop(); showNums = !showNums; numBtn.setAttribute('aria-pressed', showNums ? 'true' : 'false'); boardEl.classList.toggle('nums', showNums); });
    var hint = GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint' });
    hint.addEventListener('click', showHint);
    bar.appendChild(movesEl); bar.appendChild(peek); bar.appendChild(numBtn); bar.appendChild(hint);
    f.area.appendChild(bar);

    boardEl.addEventListener('keydown', onKey);
    boardEl.addEventListener('pointerdown', function (e) { swipe = { x: e.clientX, y: e.clientY }; });
    boardEl.addEventListener('pointerup', onSwipe);
    boardEl.addEventListener('pointercancel', function () { swipe = null; });
    newPuzzle();
  }

  function newPuzzle() {
    board = []; for (var i = 0; i < N; i++) board.push(i);
    blank = N - 1; path = []; moves = 0;
    var mixes = L.mix[solvedCount], last = -1, tries = 0;
    do {
      board = []; for (i = 0; i < N; i++) board.push(i); blank = N - 1; path = []; last = -1;
      for (var k = 0; k < mixes; k++) {
        var opts = neighbors(blank).filter(function (q) { return q !== last; });
        var q = GK.pick(opts); last = blank; slideOne(q, true);
      }
      tries++;
    } while (misplaced() < Math.min(N - 2, 6) && tries < 30);
    boardEl.innerHTML = '';
    boardEl.appendChild(peekEl);
    peekEl.innerHTML = '<svg viewBox="0 0 300 300" aria-hidden="true">' + pic().svg + '</svg>';
    peekEl.classList.remove('on');
    tiles = [];
    for (var id = 0; id < N - 1; id++) {
      var b = GK.el('button', { type: 'button', class: 'gk-sl-tile', html: tileSvg(id) });
      b.style.width = b.style.height = (100 / n) + '%';
      (function (id) { b.addEventListener('click', function () { if (skipClick) { skipClick = false; return; } tapTile(id); }); })(id);
      tiles.push(b); boardEl.appendChild(b);
    }
    var last1 = GK.el('div', { class: 'gk-sl-last', html: tileSvg(N - 1) });
    last1.style.width = last1.style.height = (100 / n) + '%';
    var lc = rc(N - 1); last1.style.transform = 'translate(' + (lc[1] * 100) + '%,' + (lc[0] * 100) + '%)';
    boardEl.appendChild(last1);
    boardEl.classList.remove('done');
    delete boardEl.dataset.row;
    render(true);
    f.progress(solvedCount, L.pics.length);
    var nm = pic().name;
    f.say(solvedCount === 0 && n === 3 ? 'The wind mixed up "' + nm + '". Tap a tile next to the gap to slide it. Rebuild the top row first!' :
      solvedCount === 0 && n === 4 ? 'Bigger frames! Finish the top row, then the left column. What is left is a 3x3 puzzle.' :
      solvedCount === 0 && n === 5 ? 'The 5x5 frames. Top row, left column, again and again, until a small square is left.' :
      'Next painting: "' + nm + '". Picture ' + (solvedCount + 1) + ' of ' + L.pics.length + '.');
  }

  function neighbors(p) {
    var c = rc(p), a = [];
    if (c[0] > 0) a.push(p - n); if (c[0] < n - 1) a.push(p + n);
    if (c[1] > 0) a.push(p - 1); if (c[1] < n - 1) a.push(p + 1);
    return a;
  }
  function misplaced() { var m = 0; for (var i = 0; i < N - 1; i++) if (board[i] !== i) m++; return m; }

  /* move the tile at position q into the blank (q must touch the blank) */
  function slideOne(q, quiet) {
    var from = blank;
    board[from] = board[q]; board[q] = N - 1; blank = q;
    if (path.length && path[path.length - 1] === q) path.pop(); else path.push(from);
    if (!quiet) { moves++; totalMoves++; }
  }

  function render(instant) {
    for (var p = 0; p < N; p++) {
      var id = board[p]; if (id === N - 1) continue;
      var b = tiles[id], c = rc(p);
      if (instant) b.style.transition = 'none';
      b.style.transform = 'translate(' + (c[1] * 100) + '%,' + (c[0] * 100) + '%)';
      if (instant) { void b.offsetWidth; b.style.transition = ''; }
      b.classList.toggle('home', p === id);
      var r = Math.floor(id / n) + 1, col = id % n + 1;
      b.setAttribute('aria-label', 'Tile ' + (id + 1) + ', belongs in row ' + r + ' column ' + col + (p === id ? ', in place' : ''));
    }
    movesEl.textContent = 'Moves: ' + moves;
  }

  function tapTile(id) {
    if (busy) return;
    var p = board.indexOf(id), a = rc(p), z = rc(blank);
    if (a[0] !== z[0] && a[1] !== z[1]) {
      GK.flash(tiles[id], false); GK.sfx.bad();
      f.say('That tile is not in line with the gap. Pick one in the same row or column as the empty space.');
      return;
    }
    slideLine(p);
  }

  /* slide every tile between the blank and position p one step toward the blank */
  function slideLine(p) {
    var a = rc(p), z = rc(blank), step;
    if (a[0] === z[0]) step = a[1] > z[1] ? 1 : -1; else step = a[0] > z[0] ? n : -n;
    var count = 0;
    while (blank !== p) { slideOne(blank + step); count++; }
    clearTips();
    GK.sfx.scratch(); if (count > 1) setTimeout(GK.sfx.scratch, 70);
    render();
    react();
  }

  function react() {
    clearTimeout(idleT);
    if (misplaced() === 0 && blank === N - 1) { win(); return; }
    var home = 0; for (var i = 0; i < N - 1; i++) if (board[i] === i) home++;
    var rowDone = true; for (i = 0; i < n; i++) if (board[i] !== i) rowDone = false;
    rosa.classList.remove('gk-sl-nod'); void rosa.getBoundingClientRect();
    if (rowDone && moves > 0 && !boardEl.dataset.row) {
      boardEl.dataset.row = '1'; rosa.classList.add('gk-sl-nod'); GK.sfx.match();
      f.say('Top row done! Now leave it alone and build the left column.', 'good');
    } else {
      f.say(home + ' of ' + (N - 1) + ' tiles are home. Gold edges mean a tile is in its spot.');
    }
    idleT = setTimeout(function () { if (document.body.contains(boardEl)) f.say('Stuck? Tap Peek to see the painting, or Hint to see a good next tile.'); }, 30000);
  }

  function onKey(e) {
    var map = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: n, ArrowDown: -n };
    if (!(e.key in map)) return;
    e.preventDefault();
    var d = map[e.key], q = blank + d, z = rc(blank);
    if ((d === 1 && z[1] === n - 1) || (d === -1 && z[1] === 0) || q < 0 || q >= N) { GK.sfx.bad(); return; }
    if (!busy) slideLine(q);
  }

  function onSwipe(e) {
    if (!swipe || busy) { swipe = null; return; }
    var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    skipClick = true; setTimeout(function () { skipClick = false; }, 60);
    var z = rc(blank), q = -1;
    if (Math.abs(dx) > Math.abs(dy)) { if (dx < 0 && z[1] < n - 1) q = blank + 1; if (dx > 0 && z[1] > 0) q = blank - 1; }
    else { if (dy < 0 && z[0] < n - 1) q = blank + n; if (dy > 0 && z[0] > 0) q = blank - n; }
    if (q >= 0) slideLine(q); else GK.sfx.bad();
  }

  function clearTips() { tiles.forEach(function (t) { t.classList.remove('gk-sl-tip'); }); }

  function showHint() {
    if (busy || !path.length) return;
    GK.sfx.pop(); hints++;
    clearTips();
    var q = path[path.length - 1], id = board[q];
    tiles[id].classList.add('gk-sl-tip');
    f.say('Try sliding the tile with the pink ring. It undoes the mix-up one step at a time.');
  }

  function doPeek() {
    if (busy) return;
    GK.sfx.flip();
    peekEl.classList.add('on');
    rosa.classList.add('gk-sl-look');
    f.say('Here is the whole painting. Look where the colors go!');
    setTimeout(function () { peekEl.classList.remove('on'); rosa.classList.remove('gk-sl-look'); }, 1800);
  }

  function win() {
    busy = true; clearTips();
    delete boardEl.dataset.row;
    boardEl.classList.add('done');
    GK.good(boardEl);
    rosa.classList.add('gk-sl-cheer');
    var frame = wallEl.children[solvedCount];
    if (frame) { frame.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 300 300" aria-hidden="true">' + pic().svg + '</svg>'); frame.classList.add('on'); frame.setAttribute('aria-label', pic().name); }
    f.say('"' + pic().name + '" is fixed in ' + moves + ' moves! Rosa hangs it on the wall.', 'good');
    solvedCount++;
    f.progress(solvedCount, L.pics.length);
    var g = gen;
    setTimeout(function () {
      if (g !== gen) return;
      busy = false; rosa.classList.remove('gk-sl-cheer');
      if (solvedCount >= L.pics.length) {
        var keep = wallEl.cloneNode(true); keep.classList.add('gk-sl-keep');
        GK.finish(f, {
          title: 'The gallery is open!',
          text: 'You rebuilt all ' + L.pics.length + ' paintings in the ' + n + 'x' + n + ' frames with ' + totalMoves + ' moves' + (hints ? ' and ' + hints + (hints === 1 ? ' hint' : ' hints') : ' and no hints') + '.' + (n < 5 ? ' Try the ' + (n + 1) + 'x' + (n + 1) + ' frames next.' : ' You are a true puzzle master.'),
          sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play these frames again',
        });
        var end = f.area.querySelector('.gk-end'); if (end) end.insertBefore(keep, end.querySelector('h2'));
        return;
      }
      newPuzzle();
    }, REDUCED ? 1000 : 2000);
  }

  /* Test hook: finish the current painting by undoing the mix-up */
  GK.solve = function () {
    if (busy || !tiles || !document.body.contains(boardEl)) return;
    while (path.length) slideOne(path[path.length - 1]);
    render(); react();
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 3, onLevel: buildLevel });
  buildLevel();
})();
