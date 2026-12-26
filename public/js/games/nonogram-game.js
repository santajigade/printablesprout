/* Pippa's Picture Logic Grid (nonogram game, ages 9 to 10).
   Pippa the raccoon paints tile pictures for her gallery. Number clues on each row
   and column say how many squares in a row are painted. Use logic to paint the
   right squares, mark the empty ones with dots and reveal a colored picture.
   Every puzzle is solvable by line logic alone (no guessing). Original art, no
   network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'small', label: '1 Small 5x5' },
    { key: 'mid', label: '2 Medium 8x8' },
    { key: 'big', label: '3 Big 10x10' },
  ];
  var COL = { r: '#ef4b4b', o: '#ff9f2e', y: '#ffd23f', g: '#5cc45a', d: '#2f8a3e', b: '#2f9be1', l: '#8fd3ff', p: '#ff8fc0', n: '#9a6a45', k: '#2b2f3a', w: '#fff4d6', v: '#9b6bd6' };
  var PUZ = {
    small: [
      { n: 'heart', rows: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'] },
      { n: 'gem', rows: ['..l..', '.lbl.', 'lb.bl', '.lbl.', '..l..'] },
      { n: 'mushroom', rows: ['.rrr.', 'rwrwr', 'rrrrr', '.www.', '.www.'] },
      { n: 'duckling', rows: ['..yy.', '.yyko', 'yyyy.', 'yyyyy', '.yyy.'] },
    ],
    mid: [
      { n: 'cat', rows: ['n......n', 'nn....nn', 'nnnnnnnn', 'nknnnnkn', 'nnnppnnn', 'nnnnnnnn', '.nn..nn.', '..nnnn..'] },
      { n: 'sailboat', rows: ['...r....', '...rr...', '...rrr..', '...rrrr.', '...n....', 'nnnnnnnn', '.nnnnnn.', '..bbbb..'] },
      { n: 'apple tree', rows: ['...gg...', '..gggg..', '.ggrggg.', 'gggggrgg', '.gggggg.', '...nn...', '...nn...', '..nnnn..'] },
    ],
    big: [
      { n: 'rocket', rows: ['....rr....', '...rwwr...', '...wbbw...', '...wbbw...', '...wwww...', '..rwwwwr..', '.rrwwwwrr.', '.r.wwww.r.', '....oo....', '...o..o...'] },
      { n: 'owl', rows: ['.n......n.', '.nnnnnnnn.', 'nwwnnnnwwn', 'wkkwnnwkkw', 'nwwnoonwwn', 'nnnnoonnnn', '.nyyyyyyn.', '.nyynnyyn.', '..nnnnnn..', '..oo..oo..'] },
      { n: 'cupcake', rows: ['....rr....', '...pppp...', '..pyppyp..', '.pppppppp.', 'pppyppppyp', 'pppppppppp', '.nnnnnnnn.', '.n.n.n.nn.', '.nnnnnnnn.', '..nnnnnn..'] },
    ],
  };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var f, pi, pz, R, C, sol, st, rowCl, colCl, cells, rowEls, colEls, mode = 'paint', busy, tok = 0, idleT, gallery, pippa, misses;

  function clueOf(line) { var o = [], c = 0; line.forEach(function (v) { if (v === 1) c++; else if (c) { o.push(c); c = 0; } }); if (c) o.push(c); return o.length ? o : [0]; }
  function same(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 300) : ms); }

  /* All ways to place the blocks of a clue in n cells */
  function linesFor(cl, n) {
    if (cl.length === 1 && cl[0] === 0) { var z = []; for (var i = 0; i < n; i++) z.push(0); return [z]; }
    var res = [];
    (function rec(i, acc) {
      if (i === cl.length) { var a = acc.slice(); while (a.length < n) a.push(0); res.push(a); return; }
      var rest = 0; for (var k = i + 1; k < cl.length; k++) rest += cl[k] + 1;
      for (var s = acc.length; s + cl[i] + rest <= n; s++) {
        var a2 = acc.slice(); while (a2.length < s) a2.push(0);
        for (var j = 0; j < cl[i]; j++) a2.push(1);
        if (i < cl.length - 1) a2.push(0);
        rec(i + 1, a2);
      }
    })(0, []);
    return res;
  }

  /* ---------- Art ---------- */
  function pippaSvg() {
    var s = ' stroke="#2b2f3a" stroke-width="3" stroke-linejoin="round"';
    return '<svg viewBox="0 0 150 170" class="gk-ng-pippa" aria-hidden="true"><g class="gk-ng-pbody">' +
      '<path d="M100 140 q40 -10 38 -50 q-2 -16 -14 -18 q8 22 -8 46 q-10 14 -22 12Z" fill="#9aa3b2"' + s + '/>' +
      '<path d="M124 76 q8 4 8 12 M131 98 q-6 4 -12 2 M124 118 q-6 0 -10 -4" stroke="#2b2f3a" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="72" cy="122" rx="38" ry="36" fill="#b5bcc8"' + s + '/>' +
      '<ellipse cx="72" cy="130" rx="22" ry="22" fill="#eef0f4"/>' +
      '<path d="M44 66 l-8 -30 l26 16Z M100 66 l8 -30 l-26 16Z" fill="#9aa3b2"' + s + '/>' +
      '<ellipse cx="72" cy="74" rx="38" ry="32" fill="#b5bcc8"' + s + '/>' +
      '<path d="M38 70 q34 -16 68 0 q-6 14 -20 12 q-14 -4 -28 0 q-14 2 -20 -12Z" fill="#3b3f4c"/>' +
      '<g class="gk-ng-eyes"><circle cx="56" cy="72" r="7" fill="#fff"/><circle cx="57" cy="73" r="4" fill="#2b2f3a"/><circle cx="88" cy="72" r="7" fill="#fff"/><circle cx="87" cy="73" r="4" fill="#2b2f3a"/></g>' +
      '<path d="M56 86 q16 12 32 0 q-4 16 -16 16 q-12 0 -16 -16Z" fill="#eef0f4"' + s + '/>' +
      '<circle cx="72" cy="88" r="5" fill="#2b2f3a"/><path class="gk-ng-mouth" d="M64 96 q8 6 16 0" fill="none" stroke="#2b2f3a" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M40 50 q30 -30 66 -4 q-6 6 -66 4Z" fill="#8e4fc9"' + s + '/><circle cx="74" cy="30" r="5" fill="#8e4fc9"' + s + '/>' +
      '<g class="gk-ng-arm"><path d="M38 112 q-18 -6 -22 -26" fill="none" stroke="#9aa3b2" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M16 86 l-8 -30" stroke="#c48a4a" stroke-width="5" stroke-linecap="round"/><path d="M8 56 q-4 -10 2 -16 q6 8 -2 16Z" fill="#ef4b4b" stroke="#2b2f3a" stroke-width="2"/></g>' +
      '<ellipse cx="112" cy="128" rx="16" ry="11" fill="#fff4d6"' + s + '/><circle cx="106" cy="125" r="3.5" fill="#ef4b4b"/><circle cx="114" cy="123" r="3.5" fill="#ffd23f"/><circle cx="120" cy="130" r="3.5" fill="#2f9be1"/>' +
      '<text class="gk-ng-zz" x="112" y="34" font-size="22" font-weight="800" fill="#6a7aa8">z z</text>' +
      '</g></svg>';
  }
  function miniPic(p, size) {
    var rows = p.rows, n = rows.length, m = rows[0].length, cs = size / Math.max(n, m), o = '';
    var ox = (size - m * cs) / 2, oy = (size - n * cs) / 2;
    rows.forEach(function (row, r) { row.split('').forEach(function (ch, c) { if (ch !== '.') o += '<rect x="' + (ox + c * cs).toFixed(2) + '" y="' + (oy + r * cs).toFixed(2) + '" width="' + (cs + .3).toFixed(2) + '" height="' + (cs + .3).toFixed(2) + '" fill="' + COL[ch] + '"/>'; }); });
    return o;
  }
  function drawGallery() {
    var list = PUZ[f.level], w = 110, gap = 16, o = '';
    var tw = list.length * w + (list.length - 1) * gap, x0 = (560 - tw) / 2;
    o += '<rect width="560" height="150" fill="#f6e7cf"/><path d="M0 128 H560" stroke="#d9c4a2" stroke-width="4"/>';
    for (var i = 0; i < 9; i++) o += '<rect x="' + (i * 64 + 6) + '" y="134" width="56" height="12" rx="3" fill="#ead6b6"/>';
    o += '<path d="M20 10 h520" stroke="#c48a4a" stroke-width="4" stroke-linecap="round"/>';
    list.forEach(function (p, i) {
      var x = x0 + i * (w + gap), done = i < pi, now = i === pi;
      o += '<path d="M' + (x + w / 2) + ' 10 L' + (x + 14) + ' 24 M' + (x + w / 2) + ' 10 L' + (x + w - 14) + ' 24" stroke="#8a6a45" stroke-width="2"/>';
      o += '<g class="gk-ng-frame' + (done && i === pi - 1 ? ' fresh' : '') + '"><rect x="' + x + '" y="22" width="' + w + '" height="' + w + '" rx="8" fill="' + (now ? '#fffaf0' : '#ffffff') + '" stroke="' + (now ? '#ff9f2e' : '#c48a4a') + '" stroke-width="' + (now ? 6 : 5) + '"/>';
      if (done) o += '<g transform="translate(' + (x + 12) + ' 34)">' + miniPic(p, w - 24) + '</g>';
      else o += '<text x="' + (x + w / 2) + '" y="' + 92 + '" text-anchor="middle" font-size="44" font-weight="800" fill="' + (now ? '#ff9f2e' : '#d9c4a2') + '">?</text>';
      o += '</g>';
    });
    gallery.innerHTML = '<svg viewBox="0 0 560 150" class="gk-ng-wall" aria-hidden="true">' + o + '</svg>';
  }
  function react(k) {
    if (!pippa) return;
    pippa.classList.remove('yay', 'hmm', 'nap'); void pippa.offsetWidth;
    if (k) pippa.classList.add(k);
    clearTimeout(idleT);
    idleT = setTimeout(function () { pippa.classList.remove('yay', 'hmm'); pippa.classList.add('nap'); }, 15000);
  }

  /* ---------- Board ---------- */
  function start(level) {
    tok++; pi = 0; mode = 'paint';
    f.progress(0, PUZ[level].length);
    var wrap = GK.el('div', { class: 'gk-ng-wrap' });
    var top = GK.el('div', { class: 'gk-ng-top' });
    gallery = GK.el('div', { class: 'gk-ng-gallery' });
    var pbox = GK.el('div', { class: 'gk-ng-pbox', html: pippaSvg() });
    pippa = pbox.firstChild;
    top.appendChild(gallery); top.appendChild(pbox);
    wrap.appendChild(top);
    wrap.appendChild(GK.el('div', { class: 'gk-ng-boardbox' }));
    wrap.appendChild(GK.el('div', { class: 'gk-ng-tools' }));
    f.area.innerHTML = ''; f.area.appendChild(wrap);
    loadPuzzle();
  }

  function loadPuzzle() {
    busy = false; misses = 0;
    pz = PUZ[f.level][pi]; R = pz.rows.length; C = pz.rows[0].length;
    sol = pz.rows.map(function (row) { return row.split('').map(function (ch) { return ch === '.' ? 0 : 1; }); });
    st = sol.map(function (row) { return row.map(function () { return 0; }); });
    rowCl = sol.map(clueOf);
    colCl = []; for (var c = 0; c < C; c++) colCl.push(clueOf(sol.map(function (row) { return row[c]; })));
    drawGallery(); buildBoard(); buildTools();
    f.say(pi === 0 ? intro() : 'Picture ' + (pi + 1) + ' of ' + PUZ[f.level].length + '. Start with the biggest clues.');
    react('');
  }
  function intro() {
    if (f.level === 'small') return 'Each number is a block of painted squares in that row or column. A 5 fills the whole row!';
    if (f.level === 'mid') return 'Bigger grids, no helper. Use Dot to mark squares you know stay empty.';
    return '10 by 10! Find rows where the blocks overlap, paint the overlap, then use dots to box in each block.';
  }

  function buildBoard() {
    var box = f.area.querySelector('.gk-ng-boardbox'); box.innerHTML = '';
    var maxR = Math.max.apply(null, rowCl.map(function (c) { return c.length; }));
    var maxC = Math.max.apply(null, colCl.map(function (c) { return c.length; }));
    var avail = Math.min(box.clientWidth || 600, 640);
    var cw = Math.max(26, Math.min(52, Math.floor((avail - 8) / (C + maxR * 0.62 + 0.4))));
    var board = GK.el('div', { class: 'gk-ng-board gk-ng-n' + C, role: 'grid', 'aria-label': 'Picture grid, ' + R + ' rows by ' + C + ' columns' });
    board.style.setProperty('--cw', cw + 'px');
    board.style.gridTemplateColumns = 'auto repeat(' + C + ', ' + cw + 'px)';
    board.appendChild(GK.el('div', { class: 'gk-ng-corner' }));
    colEls = []; rowEls = []; cells = [];
    for (var c = 0; c < C; c++) {
      var ce = GK.el('div', { class: 'gk-ng-cc', 'aria-label': 'Column ' + (c + 1) + ' clue ' + colCl[c].join(' ') });
      ce.style.minHeight = (maxC * 0.62 * cw + 6) + 'px';
      colCl[c].forEach(function (n) { ce.appendChild(GK.el('b', { text: String(n) })); });
      if ((c + 1) % 5 === 0 && c < C - 1) ce.classList.add('sep');
      board.appendChild(ce); colEls.push(ce);
    }
    for (var r = 0; r < R; r++) {
      var re = GK.el('div', { class: 'gk-ng-rc', 'aria-label': 'Row ' + (r + 1) + ' clue ' + rowCl[r].join(' ') });
      rowCl[r].forEach(function (n) { re.appendChild(GK.el('b', { text: String(n) })); });
      if ((r + 1) % 5 === 0 && r < R - 1) re.classList.add('sepb');
      board.appendChild(re); rowEls.push(re); cells.push([]);
      for (c = 0; c < C; c++) {
        var b = GK.el('button', { type: 'button', class: 'gk-ng-cell', 'aria-label': 'Row ' + (r + 1) + ', column ' + (c + 1) + ', blank' });
        b.dataset.r = r; b.dataset.c = c;
        if ((c + 1) % 5 === 0 && c < C - 1) b.classList.add('sep');
        if ((r + 1) % 5 === 0 && r < R - 1) b.classList.add('sepb');
        b.addEventListener('click', function (e) { if (e.detail === 0) act(+this.dataset.r, +this.dataset.c, null); });
        board.appendChild(b); cells[r].push(b);
      }
    }
    /* drag to paint a line of squares */
    var drag = null;
    board.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest('.gk-ng-cell'); if (!t || busy) return;
      e.preventDefault();
      var r0 = +t.dataset.r, c0 = +t.dataset.c, want = mode === 'paint' ? 1 : 2;
      var to = st[r0][c0] === want ? 0 : want;
      drag = { r: r0, c: c0, to: to, axis: null, id: e.pointerId };
      act(r0, c0, to);
    });
    board.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id || busy) return;
      var el = document.elementFromPoint(e.clientX, e.clientY), t = el && el.closest && el.closest('.gk-ng-cell');
      if (!t || !board.contains(t)) return;
      var r = +t.dataset.r, c = +t.dataset.c;
      if (r === drag.r && c === drag.c) return;
      if (!drag.axis) drag.axis = r === drag.r ? 'row' : c === drag.c ? 'col' : null;
      if (!drag.axis) return;
      if (drag.axis === 'row') r = drag.r; else c = drag.c;
      var lo, hi, i;
      if (drag.axis === 'row') { lo = Math.min(c, drag.c); hi = Math.max(c, drag.c); for (i = lo; i <= hi; i++) if (st[r][i] !== drag.to) act(r, i, drag.to, true); }
      else { lo = Math.min(r, drag.r); hi = Math.max(r, drag.r); for (i = lo; i <= hi; i++) if (st[i][c] !== drag.to) act(i, c, drag.to, true); }
    });
    function end() { if (drag) { drag = null; afterMove(); } }
    board.addEventListener('pointerup', end); board.addEventListener('pointercancel', end);
    document.addEventListener('pointerup', end);
    box.appendChild(board);
  }

  function setCell(r, c, v) {
    st[r][c] = v; var b = cells[r][c];
    b.classList.toggle('on', v === 1); b.classList.toggle('dot', v === 2);
    b.setAttribute('aria-label', 'Row ' + (r + 1) + ', column ' + (c + 1) + ', ' + (v === 1 ? 'painted' : v === 2 ? 'dot' : 'blank'));
  }
  /* to: null means toggle with the current tool */
  function act(r, c, to, quiet) {
    if (busy) return;
    if (to == null) { var want = mode === 'paint' ? 1 : 2; to = st[r][c] === want ? 0 : want; }
    if (f.level === 'small' && to === 1 && !sol[r][c]) {
      setCell(r, c, 2); GK.flash(cells[r][c], false); GK.bad(); react('hmm');
      f.say('Not that one. Row ' + (r + 1) + ' needs ' + rowCl[r].join(' then ') + ' and column ' + (c + 1) + ' needs ' + colCl[c].join(' then ') + '. I put a dot there.', 'bad');
      return;
    }
    setCell(r, c, to);
    if (to === 1) { GK.sfx.tap(); cells[r][c].classList.remove('pop'); void cells[r][c].offsetWidth; cells[r][c].classList.add('pop'); }
    else if (to === 2) GK.sfx.scratch();
    if (!quiet) afterMove();
    react('');
  }

  function lineOf(kind, i) { return kind === 'r' ? st[i].map(function (v) { return v === 1 ? 1 : 0; }) : st.map(function (row) { return row[i] === 1 ? 1 : 0; }); }
  function afterMove() {
    var all = true, newly = 0;
    for (var r = 0; r < R; r++) { var ok = same(clueOf(lineOf('r', r)), rowCl[r]); if (ok && !rowEls[r].classList.contains('done')) newly++; rowEls[r].classList.toggle('done', ok); if (!ok) all = false; }
    for (var c = 0; c < C; c++) { var ok2 = same(clueOf(lineOf('c', c)), colCl[c]); if (ok2 && !colEls[c].classList.contains('done')) newly++; colEls[c].classList.toggle('done', ok2); if (!ok2) all = false; }
    if (all) return solved();
    if (newly) { GK.sfx.pop(); react('yay'); f.say(newly > 1 ? 'Lines match their clues! Green means the count fits.' : 'That line matches its clue. Keep going!', 'good'); }
  }

  function solved() {
    busy = true; tok++;
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      var b = cells[r][c], ch = pz.rows[r][c];
      b.disabled = true; b.classList.remove('dot');
      b.style.transitionDelay = ((r + c) * (REDUCED ? 0 : 45)) + 'ms';
      if (ch !== '.') { b.style.background = COL[ch]; b.style.borderColor = COL[ch]; b.classList.add('lit'); }
      else b.classList.add('gone');
    }
    f.area.querySelector('.gk-ng-board').classList.add('solved');
    GK.sfx.match(); setTimeout(function () { GK.good(f.area.querySelector('.gk-ng-board')); }, 250);
    react('yay');
    f.say('You painted a ' + pz.n + '! Pippa hangs it in the gallery.', 'good');
    pi++; f.progress(pi, PUZ[f.level].length);
    later(function () {
      drawGallery();
      if (pi >= PUZ[f.level].length) return end();
      loadPuzzle();
    }, 2300);
  }

  function end() {
    var names = PUZ[f.level].map(function (p) { return p.n; }).join(', ');
    var next = f.level === 'small' ? 'Try the 8x8 grids next.' : f.level === 'mid' ? 'Ready for the 10x10 grids?' : 'You solved the biggest grids with pure logic.';
    GK.finish(f, { title: 'Gallery complete!', text: 'Pippa\'s gallery now shows your ' + names + '. ' + next, sheet: root.dataset.sheet, onReplay: function () { start(f.level); } });
    var endBox = f.area.querySelector('.gk-end');
    if (endBox) {
      var o = '', list = PUZ[f.level];
      list.forEach(function (p, i) { o += '<g transform="translate(' + (i * 96 + 8) + ' 8)"><rect x="-6" y="-6" width="92" height="92" rx="8" fill="#fff" stroke="#c48a4a" stroke-width="5"/>' + miniPic(p, 80) + '</g>'; });
      var sv = GK.el('div', { class: 'gk-ng-endwall', html: '<svg viewBox="-4 -4 ' + (list.length * 96 + 12) + ' 104" aria-hidden="true">' + o + '</svg>' });
      endBox.insertBefore(sv, endBox.children[1]);
    }
  }

  /* ---------- Tools: paint, dot, check, hint ---------- */
  function buildTools() {
    var t = f.area.querySelector('.gk-ng-tools'); t.innerHTML = '';
    var paint = GK.el('button', { type: 'button', class: 'gk-ng-tool on', 'aria-pressed': 'true', html: '<i class="sw p"></i>Paint' });
    var dot = GK.el('button', { type: 'button', class: 'gk-ng-tool', 'aria-pressed': 'false', html: '<i class="sw d"></i>Dot' });
    function setMode(m) {
      mode = m; GK.sfx.pop();
      paint.classList.toggle('on', m === 'paint'); dot.classList.toggle('on', m === 'dot');
      paint.setAttribute('aria-pressed', m === 'paint' ? 'true' : 'false'); dot.setAttribute('aria-pressed', m === 'dot' ? 'true' : 'false');
    }
    paint.addEventListener('click', function () { setMode('paint'); });
    dot.addEventListener('click', function () { setMode('dot'); });
    var hint = GK.el('button', { type: 'button', class: 'gk-ng-tool alt', text: '💡 Hint' });
    hint.addEventListener('click', function () { if (!busy) giveHint(); });
    t.appendChild(paint); t.appendChild(dot);
    if (f.level !== 'small') {
      var check = GK.el('button', { type: 'button', class: 'gk-ng-tool alt', text: '🔍 Check' });
      check.addEventListener('click', function () { if (!busy) checkWork(); });
      t.appendChild(check);
    }
    t.appendChild(hint);
    var clear = GK.el('button', { type: 'button', class: 'gk-ng-tool alt', text: '↺ Clear' });
    clear.addEventListener('click', function () {
      if (busy) return; GK.sfx.flip();
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) setCell(r, c, 0);
      afterMove(); f.say('Fresh grid. Start with the rows and columns that have the biggest numbers.');
    });
    t.appendChild(clear);
  }
  function wrongCells() {
    var w = [];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if ((st[r][c] === 1 && !sol[r][c]) || (st[r][c] === 2 && sol[r][c])) w.push([r, c]);
    return w;
  }
  function checkWork() {
    var w = wrongCells();
    if (!w.length) { GK.sfx.good(); react('yay'); f.say('Everything you marked so far is right. Keep going!', 'good'); return; }
    GK.bad(); react('hmm'); misses++;
    w.forEach(function (p) { var b = cells[p[0]][p[1]]; b.classList.remove('oops'); void b.offsetWidth; b.classList.add('oops'); });
    f.say(w.length + (w.length === 1 ? ' square does' : ' squares do') + ' not fit the picture. They wiggle in pink. Tap them to fix them.', 'bad');
  }
  function forced() {
    function scan(kind, i) {
      var n = kind === 'r' ? C : R, cl = kind === 'r' ? rowCl[i] : colCl[i];
      var known = []; for (var k = 0; k < n; k++) { var v = kind === 'r' ? st[i][k] : st[k][i]; known.push(v === 1 ? 1 : v === 2 ? 0 : null); }
      var cand = linesFor(cl, n).filter(function (l) { return l.every(function (x, j) { return known[j] === null || known[j] === x; }); });
      for (var j = 0; j < n; j++) {
        if (known[j] !== null) continue;
        var a = cand.every(function (l) { return l[j] === 1; }), b = cand.every(function (l) { return l[j] === 0; });
        if (a || b) return { kind: kind, i: i, j: j, v: a ? 1 : 2, cl: cl };
      }
      return null;
    }
    for (var r = 0; r < R; r++) { var h = scan('r', r); if (h) return h; }
    for (var c = 0; c < C; c++) { var h2 = scan('c', c); if (h2) return h2; }
    return null;
  }
  function giveHint() {
    var w = wrongCells();
    if (w.length) {
      var p = w[0], b = cells[p[0]][p[1]]; b.classList.remove('oops'); void b.offsetWidth; b.classList.add('oops');
      react('hmm'); GK.sfx.bad();
      f.say('First fix this one: row ' + (p[0] + 1) + ', column ' + (p[1] + 1) + ' does not fit. Tap it to clear it.', 'bad');
      return;
    }
    var h = forced(); if (!h) return;
    var r = h.kind === 'r' ? h.i : h.j, c = h.kind === 'r' ? h.j : h.i;
    setCell(r, c, h.v); cells[r][c].classList.remove('hinted'); void cells[r][c].offsetWidth; cells[r][c].classList.add('hinted');
    GK.sfx.note();
    var line = (h.kind === 'r' ? 'Row ' : 'Column ') + (h.i + 1);
    f.say(line + ' (clue ' + h.cl.join(' ') + '): every way to fit the blocks ' + (h.v === 1 ? 'paints this square, so it must be painted.' : 'leaves this square empty, so it gets a dot.'));
    afterMove();
  }

  GK.solve = function () {
    if (busy) return;
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) setCell(r, c, sol[r][c] ? 1 : 2);
    afterMove();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 4, onLevel: start });
  start(f.level);
})();
