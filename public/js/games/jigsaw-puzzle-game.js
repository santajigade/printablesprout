/* Hattie's Jigsaw Table (jigsaw puzzle game, ages 3 to 8).
   Hattie the hedgehog loves jigsaw puzzles. Drag real tab and blank pieces onto the
   board to rebuild six original pictures: 6, 9 and 16 pieces, then a Twist level
   where pieces must be turned the right way up. Pieces snap when they are close.
   Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'six', label: '1 Six pieces' },
    { key: 'nine', label: '2 Nine pieces' },
    { key: 'sixteen', label: '3 Sixteen pieces' },
    { key: 'twist', label: '4 Twist and turn' },
  ];
  var GRID = { six: [2, 3], nine: [3, 3], sixteen: [4, 4], twist: [3, 3] };
  var PW = 480, PH = 360, PER = 3;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- Six original pictures, drawn in a 480 x 360 box ---------- */
  function cloud(x, y, s) { return '<g fill="#fff"><ellipse cx="' + x + '" cy="' + y + '" rx="' + 34 * s + '" ry="' + 16 * s + '"/><circle cx="' + (x - 12 * s) + '" cy="' + (y - 10 * s) + '" r="' + 16 * s + '"/><circle cx="' + (x + 12 * s) + '" cy="' + (y - 14 * s) + '" r="' + 20 * s + '"/></g>'; }
  function flower(x, y, c) { return '<path d="M' + x + ' ' + y + ' v40" stroke="#3f9b3a" stroke-width="5"/><g fill="' + c + '"><circle cx="' + (x - 9) + '" cy="' + y + '" r="9"/><circle cx="' + (x + 9) + '" cy="' + y + '" r="9"/><circle cx="' + x + '" cy="' + (y - 9) + '" r="9"/><circle cx="' + x + '" cy="' + (y + 9) + '" r="9"/></g><circle cx="' + x + '" cy="' + y + '" r="6" fill="#ffd23f"/>'; }
  function balloon(x, y, a, b, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-40 0 a40 44 0 1 1 80 0 q0 26 -26 46 h-28 q-26 -20 -26 -46Z" fill="' + a + '"/><path d="M-14 -44 q-12 40 0 90 h12 q12 -50 0 -90Z M-38 -14 q8 30 22 60 h-4 q-22 -22 -22 -46Z M38 -14 q-8 30 -22 60 h4 q22 -22 22 -46Z" fill="' + b + '"/>' +
      '<path d="M-14 46 l4 18 M14 46 l-4 18" stroke="#6b4a2b" stroke-width="2"/><rect x="-12" y="62" width="24" height="16" rx="3" fill="#a8693a"/></g>';
  }
  var PICS = [
    { name: 'Sunny Farm', svg: function () {
      return '<rect width="480" height="360" fill="#8fd3ff"/><circle cx="70" cy="64" r="36" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="6" stroke-linecap="round"><path d="M70 12v-8M70 124v-8M18 64h-8M130 64h-8M33 27l-6-6M113 107l6 6M107 27l6-6M33 101l-6 6"/></g>' +
        cloud(220, 56, 1) + cloud(380, 40, .8) +
        '<path d="M0 200 Q120 140 250 190 T480 170 V360 H0Z" fill="#7cc95a"/><path d="M0 250 Q160 210 300 250 T480 240 V360 H0Z" fill="#5cb04a"/>' +
        '<rect x="60" y="150" width="18" height="70" fill="#8a5a3b"/><circle cx="69" cy="138" r="42" fill="#3f9b3a"/><circle cx="50" cy="128" r="8" fill="#ef4b4b"/><circle cx="84" cy="146" r="8" fill="#ef4b4b"/><circle cx="74" cy="114" r="8" fill="#ef4b4b"/>' +
        '<path d="M270 130 L340 86 L410 130 V250 H270Z" fill="#d9483b"/><path d="M262 134 L340 80 L418 134" fill="none" stroke="#8c2a24" stroke-width="12" stroke-linejoin="round"/>' +
        '<rect x="310" y="180" width="60" height="70" fill="#fff4d6"/><path d="M310 180 L370 250 M370 180 L310 250" stroke="#d9483b" stroke-width="7"/><rect x="326" y="112" width="28" height="24" fill="#fff4d6"/>' +
        '<g fill="#e6c25a"><rect x="190" y="224" width="44" height="30" rx="6"/><rect x="200" y="200" width="44" height="30" rx="6"/></g>' +
        '<g fill="#fff"><rect x="0" y="290" width="480" height="9"/><rect x="0" y="315" width="480" height="9"/></g><g fill="#fff">' + [20, 90, 160, 230, 300, 370, 440].map(function (x) { return '<rect x="' + x + '" y="278" width="12" height="60" rx="3"/>'; }).join('') + '</g>' +
        '<ellipse cx="140" cy="262" rx="16" ry="14" fill="#ffd23f"/><circle cx="152" cy="248" r="10" fill="#ffd23f"/><path d="M161 247 l8 3 l-8 3Z" fill="#ff9f2e"/><circle cx="154" cy="245" r="2" fill="#2b2f3a"/>';
    } },
    { name: 'Coral Reef', svg: function () {
      var o = '<rect width="480" height="360" fill="#2f9be1"/><rect width="480" height="120" fill="#5fc0f0"/><rect width="480" height="50" fill="#8fd3ff"/>' +
        '<path d="M0 300 Q120 270 240 300 T480 290 V360 H0Z" fill="#f2d79b"/>';
      [[60, 300, '#ff6f91'], [400, 296, '#ff8a3d']].forEach(function (c) { o += '<path d="M' + c[0] + ' ' + c[1] + ' v-70 m0 30 l-26 -30 v-24 m26 54 l24 -34 v-30 m-24 10 l-12 -26" fill="none" stroke="' + c[2] + '" stroke-width="13" stroke-linecap="round"/>'; });
      o += '<path d="M150 310 q-16 -30 0 -60 t0 -60 t0 -50" fill="none" stroke="#3fb36a" stroke-width="10" stroke-linecap="round"/><path d="M330 300 q14 -26 0 -52 t0 -52" fill="none" stroke="#2f8a3e" stroke-width="10" stroke-linecap="round"/>';
      o += '<g transform="translate(250 150)"><ellipse rx="56" ry="34" fill="#ff9f2e"/><path d="M50 0 l40 -28 v56Z" fill="#ff9f2e"/><path d="M-14 -32 q8 32 0 64 M14 -30 q8 30 0 60" stroke="#fff" stroke-width="10" fill="none"/><circle cx="-32" cy="-6" r="8" fill="#fff"/><circle cx="-34" cy="-6" r="4" fill="#2b2f3a"/></g>';
      o += '<g transform="translate(110 90)"><ellipse rx="34" ry="20" fill="#ffd23f"/><path d="M30 0 l24 -16 v32Z" fill="#ffd23f"/><circle cx="-18" cy="-4" r="4" fill="#2b2f3a"/></g>';
      o += '<path d="M240 330 l8 -18 l8 18 l20 2 l-15 12 l5 19 l-18 -10 l-18 10 l5 -19 l-15 -12Z" fill="#9b6bd6"/>';
      [[360, 80, 10], [380, 50, 6], [350, 30, 8], [180, 200, 7], [60, 150, 9]].forEach(function (b) { o += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="none" stroke="#e8f8ff" stroke-width="3"/>'; });
      return o;
    } },
    { name: 'Balloon Day', svg: function () {
      return '<rect width="480" height="360" fill="#ffe7c2"/><rect width="480" height="180" fill="#ffd0a8"/>' + cloud(90, 60, .9) + cloud(410, 120, .7) +
        '<path d="M0 250 L90 160 L170 240 L260 140 L360 250 L430 190 L480 230 V360 H0Z" fill="#8e7ac9"/><path d="M260 140 L232 172 L250 168 L262 180 L276 162Z M90 160 L70 180 L92 176 L108 178Z" fill="#fff"/>' +
        '<path d="M0 280 Q240 230 480 290 V360 H0Z" fill="#7cc95a"/><path d="M180 360 Q240 300 340 284 L380 286 Q300 310 280 360Z" fill="#5fc0f0"/>' +
        balloon(110, 120, '#ef4b4b', '#ffd23f', 1) + balloon(260, 80, '#2f9be1', '#fff', .8) + balloon(390, 160, '#5cc45a', '#ff8fc0', .9);
    } },
    { name: 'Rocket Trip', svg: function () {
      var o = '<rect width="480" height="360" fill="#1d2550"/><rect y="240" width="480" height="120" fill="#2a3470"/>';
      [[30, 30], [120, 70], [200, 20], [300, 50], [450, 30], [420, 120], [40, 200], [180, 300], [320, 320], [460, 260], [90, 330], [240, 150]].forEach(function (s) { o += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="3" fill="#fff6c2"/>'; });
      o += '<circle cx="380" cy="250" r="56" fill="#ff9f2e"/><path d="M330 236 q50 -10 100 0" stroke="#e0711a" stroke-width="10" fill="none"/><ellipse cx="380" cy="250" rx="96" ry="20" fill="none" stroke="#ffd23f" stroke-width="9" transform="rotate(-16 380 250)"/>';
      o += '<circle cx="80" cy="100" r="44" fill="#d5d9e6"/><circle cx="66" cy="88" r="10" fill="#b5bcc8"/><circle cx="96" cy="114" r="7" fill="#b5bcc8"/><circle cx="92" cy="80" r="5" fill="#b5bcc8"/>';
      o += '<g transform="translate(220 190) rotate(30)"><path d="M0 -110 q36 40 36 110 v40 h-72 v-40 q0 -70 36 -110Z" fill="#fff"/><path d="M0 -110 q22 24 30 56 h-60 q8 -32 30 -56Z" fill="#ef4b4b"/><circle cy="-10" r="17" fill="#5fc0f0" stroke="#2f5d8a" stroke-width="6"/>' +
        '<path d="M-36 10 l-26 40 h26Z M36 10 l26 40 h-26Z" fill="#ef4b4b"/><path d="M-22 42 q22 70 44 0Z" fill="#ffd23f"/><path d="M-12 42 q12 40 24 0Z" fill="#ff6f3d"/></g>';
      o += '<path d="M400 60 l50 -30" stroke="#8fd3ff" stroke-width="6" stroke-linecap="round"/><circle cx="398" cy="62" r="8" fill="#fff"/>';
      return o;
    } },
    { name: 'Mountain Train', svg: function () {
      return '<rect width="480" height="360" fill="#bfe6ff"/>' + cloud(380, 50, .9) +
        '<path d="M-10 220 L110 70 L210 200 L310 50 L460 220Z" fill="#6f8fb0"/><path d="M110 70 L84 102 L104 98 L120 112 L136 94Z M310 50 L280 88 L304 82 L320 96 L340 84Z" fill="#fff"/>' +
        '<rect y="200" width="480" height="160" fill="#7cc95a"/><rect y="268" width="480" height="10" fill="#8a5a3b"/><g fill="#a8714a">' + [10, 50, 90, 130, 170, 210, 250, 290, 330, 370, 410, 450].map(function (x) { return '<rect x="' + x + '" y="272" width="16" height="18" rx="2"/>'; }).join('') + '</g><rect y="282" width="480" height="5" fill="#6b7280"/>' +
        '<g><rect x="250" y="180" width="140" height="70" rx="10" fill="#2f9be1"/><rect x="330" y="140" width="70" height="110" rx="8" fill="#ef4b4b"/><rect x="344" y="154" width="42" height="34" rx="5" fill="#fff4d6"/><rect x="262" y="150" width="22" height="34" fill="#2b2f3a"/><rect x="256" y="144" width="34" height="10" rx="3" fill="#2b2f3a"/>' +
        '<path d="M250 250 l-24 20 h24Z" fill="#ffd23f"/><circle cx="280" cy="258" r="18" fill="#2b2f3a"/><circle cx="330" cy="258" r="18" fill="#2b2f3a"/><circle cx="375" cy="258" r="14" fill="#2b2f3a"/></g>' +
        '<rect x="410" y="196" width="80" height="54" rx="8" fill="#ffd23f"/><circle cx="430" cy="258" r="13" fill="#2b2f3a"/><circle cx="470" cy="258" r="13" fill="#2b2f3a"/>' +
        '<rect x="130" y="196" width="100" height="54" rx="8" fill="#5cc45a"/><circle cx="155" cy="258" r="13" fill="#2b2f3a"/><circle cx="205" cy="258" r="13" fill="#2b2f3a"/><rect x="146" y="206" width="26" height="20" rx="4" fill="#fff4d6"/><rect x="188" y="206" width="26" height="20" rx="4" fill="#fff4d6"/>' +
        '<g fill="#fff"><circle cx="270" cy="120" r="18"/><circle cx="250" cy="92" r="22"/><circle cx="220" cy="64" r="26"/></g>' +
        '<path d="M0 360 V300 Q120 320 240 300 T480 310 V360Z" fill="#5cb04a"/>' + flower(60, 316, '#ff8fc0') + flower(420, 320, '#9b6bd6');
    } },
    { name: 'Rainbow Garden', svg: function () {
      var o = '<rect width="480" height="360" fill="#d8f1ff"/>';
      ['#ef4b4b', '#ff9f2e', '#ffd23f', '#5cc45a', '#2f9be1', '#9b6bd6'].forEach(function (c, i) { o += '<path d="M' + (60 + i * 18) + ' 230 a' + (180 - i * 18) + ' ' + (170 - i * 18) + ' 0 0 1 ' + (360 - i * 36) + ' 0" fill="none" stroke="' + c + '" stroke-width="18"/>'; });
      o += '<circle cx="430" cy="50" r="30" fill="#ffd23f"/>' + cloud(70, 230, 1.1) + cloud(410, 230, 1.1);
      o += '<rect y="240" width="480" height="120" fill="#7cc95a"/>';
      o += flower(60, 280, '#ef4b4b') + flower(150, 300, '#ff8fc0') + flower(330, 290, '#9b6bd6') + flower(420, 300, '#ff9f2e');
      o += '<g transform="translate(240 120)"><path d="M0 0 q-50 -46 -60 -6 q-6 28 60 6Z" fill="#ff6f91"/><path d="M0 0 q50 -46 60 -6 q6 28 -60 6Z" fill="#ff6f91"/><path d="M0 4 q-36 40 -40 14 q2 -16 40 -14Z M0 4 q36 40 40 14 q-2 -16 -40 -14Z" fill="#ffd23f"/><rect x="-5" y="-22" width="10" height="44" rx="5" fill="#2b2f3a"/></g>';
      o += '<g transform="translate(240 318)"><path d="M-46 20 h80 q10 0 10 -10 v-6" fill="#c9e86a" stroke="#8aa33a" stroke-width="3"/><circle cx="-6" cy="0" r="24" fill="#c48a4a"/><path d="M-6 0 m-14 0 a14 14 0 1 1 14 14" fill="none" stroke="#8a5a3b" stroke-width="4"/><path d="M40 4 l6 -18 M46 4 l10 -14" stroke="#8aa33a" stroke-width="3"/></g>';
      return o;
    } },
  ];

  /* ---------- Hattie the hedgehog ---------- */
  function hattieSvg() {
    var sp = '';
    for (var i = 0; i < 11; i++) { var a = Math.PI * (1.05 + i * 0.09), a2 = a + 0.045, a3 = a + 0.09; sp += 'L' + (70 + 58 * Math.cos(a2)).toFixed(1) + ' ' + (84 + 58 * Math.sin(a2)).toFixed(1) + ' L' + (70 + 40 * Math.cos(a3)).toFixed(1) + ' ' + (84 + 40 * Math.sin(a3)).toFixed(1) + ' '; }
    return '<svg viewBox="0 0 140 150" class="gk-jp-hat" aria-hidden="true"><g class="gk-jp-hbody">' +
      '<path d="M' + (70 + 40 * Math.cos(Math.PI * 1.05)).toFixed(1) + ' ' + (84 + 40 * Math.sin(Math.PI * 1.05)).toFixed(1) + ' ' + sp + 'L118 100 Q70 150 22 100Z" fill="#8a5a3b" stroke="#5a3a24" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="70" cy="112" rx="40" ry="32" fill="#a8714a" stroke="#5a3a24" stroke-width="3"/>' +
      '<ellipse cx="70" cy="86" rx="32" ry="28" fill="#f6dcb6" stroke="#5a3a24" stroke-width="3"/><ellipse cx="70" cy="120" rx="22" ry="18" fill="#f6dcb6"/>' +
      '<g class="gk-jp-eyes"><circle cx="58" cy="80" r="5" fill="#2b2f3a"/><circle cx="82" cy="80" r="5" fill="#2b2f3a"/><circle cx="60" cy="78" r="1.6" fill="#fff"/><circle cx="84" cy="78" r="1.6" fill="#fff"/></g>' +
      '<circle cx="48" cy="92" r="6" fill="#ffb3b3"/><circle cx="92" cy="92" r="6" fill="#ffb3b3"/><circle cx="70" cy="90" r="5" fill="#2b2f3a"/>' +
      '<path class="gk-jp-mouth" d="M62 98 q8 7 16 0" fill="none" stroke="#2b2f3a" stroke-width="2.5" stroke-linecap="round"/>' +
      '<g class="gk-jp-paws"><path d="M54 116 l10 -12 h4 v6 h6 v-6 h4 l10 12 v14 h-34Z" fill="#ffd23f" stroke="#c99a10" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="122" r="8" fill="#a8714a" stroke="#5a3a24" stroke-width="2.5"/><circle cx="90" cy="122" r="8" fill="#a8714a" stroke="#5a3a24" stroke-width="2.5"/></g>' +
      '<text class="gk-jp-zz" x="104" y="30" font-size="20" font-weight="800" fill="#6a7aa8">z z</text></g></svg>';
  }

  /* ---------- Piece shapes ---------- */
  var TAB = [[0.36, 0], [0.42, 0], [0.44, 0.04], [0.40, 0.10], [0.34, 0.20], [0.42, 0.27], [0.50, 0.27], [0.58, 0.27], [0.66, 0.20], [0.60, 0.10], [0.56, 0.04], [0.58, 0], [0.64, 0]];
  function edge(ax, ay, bx, by, k, S) {
    if (!k) return ' L' + bx + ' ' + by;
    var dx = bx - ax, dy = by - ay, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, nx = uy, ny = -ux;
    function P(p) { var t = p[0] * L, n = p[1] * S * k; return (ax + ux * t + nx * n).toFixed(1) + ' ' + (ay + uy * t + ny * n).toFixed(1); }
    return ' L' + P(TAB[0]) + ' C' + P(TAB[1]) + ' ' + P(TAB[2]) + ' ' + P(TAB[3]) + ' C' + P(TAB[4]) + ' ' + P(TAB[5]) + ' ' + P(TAB[6]) +
      ' C' + P(TAB[7]) + ' ' + P(TAB[8]) + ' ' + P(TAB[9]) + ' C' + P(TAB[10]) + ' ' + P(TAB[11]) + ' ' + P(TAB[12]) + ' L' + bx + ' ' + by;
  }

  /* ---------- State ---------- */
  var f, svg, layer, board, pieces, R, C, cw, ch, S, bx, by, VW, VH, order, pi, busy, tok = 0, idleT, hat, album, done, misses, ghostEl, tools;
  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 250) : ms); }
  function mk(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function mood(c) {
    if (!hat) return; hat.classList.remove('yay', 'hmm', 'nap'); void hat.offsetWidth; if (c) hat.classList.add(c);
    clearTimeout(idleT); idleT = setTimeout(function () { if (hat) { hat.classList.remove('yay', 'hmm'); hat.classList.add('nap'); } }, 14000);
  }

  function start(level) {
    tok++; busy = false; pi = 0; done = [];
    var all = [0, 1, 2, 3, 4, 5], off = { six: 0, nine: 3, sixteen: 1, twist: 4 }[level];
    order = GK.shuffle([all[off % 6], all[(off + 2) % 6], all[(off + 4) % 6]]);
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-jp-wrap' });
    var top = GK.el('div', { class: 'gk-jp-top' });
    album = GK.el('div', { class: 'gk-jp-album', 'aria-label': 'Finished pictures' });
    var hb = GK.el('div', { class: 'gk-jp-hbox', html: hattieSvg() });
    top.appendChild(album); top.appendChild(hb); wrap.appendChild(top);
    hat = hb.firstChild;
    var holder = GK.el('div', { class: 'gk-jp-svgbox' });
    wrap.appendChild(holder);
    tools = GK.el('div', { class: 'gk-jp-tools' });
    wrap.appendChild(tools);
    f.area.appendChild(wrap);
    var wide = (root.clientWidth || 800) >= 640;
    VW = wide ? 1000 : 520; VH = wide ? 640 : 860; bx = wide ? 260 : 20; by = wide ? 34 : 18;
    svg = mk('svg', { viewBox: '0 0 ' + VW + ' ' + VH, class: 'gk-jp-svg', role: 'img', 'aria-label': 'Jigsaw puzzle board' });
    holder.appendChild(svg);
    drawAlbum();
    makeTools(level);
    loadPuzzle();
    mood('');
  }

  function drawAlbum() {
    album.innerHTML = '';
    for (var i = 0; i < PER; i++) {
      var p = done[i] != null ? PICS[done[i]] : null;
      var fr = GK.el('div', { class: 'gk-jp-frame' + (p ? ' full' : '') + (i === done.length - 1 && p ? ' fresh' : '') });
      fr.innerHTML = p ? '<svg viewBox="0 0 480 360" aria-hidden="true">' + p.svg() + '</svg><span>' + p.name + '</span>' : '<b aria-hidden="true">?</b>';
      album.appendChild(fr);
    }
  }

  function makeTools(level) {
    tools.innerHTML = '';
    var hint = GK.el('button', { type: 'button', class: 'gk-jp-tool', html: '💡 Hint' });
    hint.addEventListener('click', doHint); tools.appendChild(hint);
    if (level === 'sixteen' || level === 'twist') {
      var peek = GK.el('button', { type: 'button', class: 'gk-jp-tool', html: '👀 Peek at the box' });
      peek.addEventListener('click', function () { GK.sfx.flip(); showGhost(0.5); later(function () { showGhost(level === 'twist' ? 0.12 : 0); }, 2200); f.say('Here is the picture on the box. Look for big shapes and colors!'); mood('yay'); });
      tools.appendChild(peek);
    }
    if (level === 'sixteen') {
      var edges = GK.el('button', { type: 'button', class: 'gk-jp-tool', html: '🧩 Edges first' });
      edges.addEventListener('click', function () {
        GK.sfx.pop();
        pieces.forEach(function (p) { if (!p.placed && p.edge) { p.g.classList.remove('glow'); void p.g.getBBox(); p.g.classList.add('glow'); } });
        f.say('The glowing pieces have a flat side. Build the frame first, then fill the middle.'); mood('yay');
      });
      tools.appendChild(edges);
    }
  }
  function showGhost(op) { if (ghostEl) { ghostEl.style.opacity = op; } }

  function loadPuzzle() {
    var level = f.level, g = GRID[level];
    R = g[0]; C = g[1]; cw = PW / C; ch = PH / R; S = Math.min(cw, ch); misses = 0;
    svg.innerHTML = '';
    var pic = PICS[order[pi]];
    var defs = mk('defs', {});
    defs.innerHTML = '<g id="gkjp-pic">' + pic.svg() + '</g>';
    svg.appendChild(defs);
    // table and board
    var bg = mk('g', {});
    bg.innerHTML = '<rect width="' + VW + '" height="' + VH + '" rx="26" fill="#f3e3c6"/>' +
      '<g opacity=".35" stroke="#d8bf94" stroke-width="3">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<path d="M0 ' + (i * VH / 9) + ' H' + VW + '"/>'; }).join('') + '</g>' +
      '<rect x="' + (bx - 14) + '" y="' + (by - 14) + '" width="' + (PW + 28) + '" height="' + (PH + 28) + '" rx="18" fill="#8a5a3b"/>' +
      '<rect x="' + (bx - 6) + '" y="' + (by - 6) + '" width="' + (PW + 12) + '" height="' + (PH + 12) + '" rx="10" fill="#fffaf0"/>';
    svg.appendChild(bg);
    board = mk('g', { transform: 'translate(' + bx + ' ' + by + ')' });
    svg.appendChild(board);
    ghostEl = mk('use', { href: '#gkjp-pic' });
    ghostEl.style.opacity = { six: 0.28, nine: 0.14, sixteen: 0, twist: 0.12 }[level];
    ghostEl.style.transition = 'opacity .4s';
    board.appendChild(ghostEl);
    var grid = '';
    for (var r = 1; r < R; r++) grid += '<path d="M0 ' + r * ch + ' H' + PW + '"/>';
    for (var c = 1; c < C; c++) grid += '<path d="M' + c * cw + ' 0 V' + PH + '"/>';
    var gl = mk('g', { stroke: '#d6c6a6', 'stroke-width': '2', 'stroke-dasharray': '6 8', fill: 'none' }); gl.innerHTML = grid; board.appendChild(gl);
    var hintRing = mk('rect', { class: 'gk-jp-spot', x: 0, y: 0, width: cw, height: ch, rx: 8 }); board.appendChild(hintRing);
    layer = mk('g', {}); board.appendChild(layer);
    // edges
    var hE = [], vE = [];
    for (r = 0; r <= R; r++) { hE.push([]); for (c = 0; c < C; c++) hE[r].push(r === 0 || r === R ? 0 : (Math.random() < .5 ? 1 : -1)); }
    for (r = 0; r < R; r++) { vE.push([]); for (c = 0; c <= C; c++) vE[r].push(c === 0 || c === C ? 0 : (Math.random() < .5 ? 1 : -1)); }
    pieces = [];
    var slots = makeSlots(R * C);
    var cp = '';
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
      var x0 = c * cw, y0 = r * ch, x1 = x0 + cw, y1 = y0 + ch;
      var d = 'M' + x0 + ' ' + y0 + edge(x0, y0, x1, y0, hE[r][c], S) + edge(x1, y0, x1, y1, -vE[r][c + 1], S) + edge(x1, y1, x0, y1, -hE[r + 1][c], S) + edge(x0, y1, x0, y0, vE[r][c], S) + 'Z';
      var i = pieces.length;
      cp += '<clipPath id="gkjp-c' + i + '"><path d="' + d + '"/></clipPath>';
      pieces.push({ i: i, r: r, c: c, d: d, hx: x0 + cw / 2, hy: y0 + ch / 2, edge: r === 0 || c === 0 || r === R - 1 || c === C - 1 });
    }
    defs.insertAdjacentHTML('beforeend', cp);
    pieces.forEach(function (p, k) {
      var s = slots[k];
      p.dx = s[0] - bx - p.hx; p.dy = s[1] - by - p.hy;
      p.a = level === 'twist' ? GK.pick([90, 180, 270]) : 0;
      var g = mk('g', { class: 'gk-jp-pc', tabindex: '0', role: 'button', 'aria-label': 'Puzzle piece ' + (k + 1) + ' of ' + pieces.length });
      g.innerHTML = '<path class="sh" d="' + p.d + '" transform="translate(4 6)"/><g clip-path="url(#gkjp-c' + p.i + ')"><rect x="' + (p.hx - cw) + '" y="' + (p.hy - ch) + '" width="' + cw * 2 + '" height="' + ch * 2 + '" fill="#fffaf0"/><use href="#gkjp-pic"/></g><path class="ed" d="' + p.d + '"/>';
      p.g = g; layer.appendChild(g); place(p);
      bind(p);
    });
    pieces.hintRing = hintRing;
    f.progress(0, pieces.length);
    var tip = { six: 'Drag the pieces onto the board. The faint picture shows where they go!', nine: 'Nine pieces! Match the colors to find each spot.', sixteen: 'Sixteen pieces! Try the corner pieces first: they have two flat sides.', twist: 'Some pieces are upside down! Tap a piece to turn it, then drag it in.' }[level];
    f.say('Picture ' + (pi + 1) + ' of ' + PER + ': ' + tip);
  }

  function makeSlots(n) {
    var zones = VW > 600 ? [[10, 10, bx - 24, VH - 10], [bx + PW + 24, 10, VW - 10, VH - 10], [bx - 24, by + PH + 20, bx + PW + 24, VH - 6]] : [[8, by + PH + 26, VW - 8, VH - 8]];
    var pw = cw + S * 0.3, ph = ch + S * 0.3, step = 1.02;
    for (var tries = 0; tries < 8; tries++) {
      var out = [];
      zones.forEach(function (z) {
        var x0 = z[0] + pw / 2, x1 = z[2] - pw / 2, y0 = z[1] + ph / 2, y1 = z[3] - ph / 2;
        if (x1 < x0) { x1 = x0 = (z[0] + z[2]) / 2; }
        if (y1 < y0) { y1 = y0 = (z[1] + z[3]) / 2; }
        var nx = Math.max(1, Math.floor((x1 - x0) / (cw * step)) + 1), ny = Math.max(1, Math.floor((y1 - y0) / (ch * step)) + 1);
        for (var a = 0; a < nx; a++) for (var b = 0; b < ny; b++) out.push([nx === 1 ? (x0 + x1) / 2 : x0 + a * (x1 - x0) / (nx - 1), ny === 1 ? (y0 + y1) / 2 : y0 + b * (y1 - y0) / (ny - 1)]);
      });
      if (out.length >= n) return GK.shuffle(out).slice(0, n).map(function (s) { var mx = (f.level === 'twist' ? Math.max(pw, ph) : pw) / 2 + 4, my = (f.level === 'twist' ? Math.max(pw, ph) : ph) / 2 + 4; return [Math.max(mx, Math.min(VW - mx, s[0] + GK.rand(-6, 6))), Math.max(my, Math.min(VH - my, s[1] + GK.rand(-6, 6)))]; });
      step *= 0.82;
    }
    var o = []; for (var i = 0; i < n; i++) o.push([GK.rand(80, VW - 80), GK.rand(by + PH + 60, VH - 60)]); return o;
  }

  function place(p) { p.g.setAttribute('transform', 'translate(' + p.dx.toFixed(1) + ' ' + p.dy.toFixed(1) + ') rotate(' + p.a + ' ' + p.hx + ' ' + p.hy + ')'); }
  function tween(p, tx, ty, ta, ms, cb) {
    var sx = p.dx, sy = p.dy, sa = p.a, t0 = performance.now(), my = tok;
    if (REDUCED) ms = 1;
    (function step(t) {
      if (my !== tok) return;
      var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      p.dx = sx + (tx - sx) * e; p.dy = sy + (ty - sy) * e; p.a = sa + (ta - sa) * e; place(p);
      if (k < 1) requestAnimationFrame(step); else if (cb) cb();
    })(t0);
  }
  function rot(p) { return ((Math.round(p.a) % 360) + 360) % 360; }
  function toLocal(e) { var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; var q = pt.matrixTransform(m.inverse()); return { x: q.x - bx, y: q.y - by }; }
  function clamp(p) {
    var cx = p.hx + p.dx + bx, cy = p.hy + p.dy + by;
    var nx = Math.max(cw * 0.4, Math.min(VW - cw * 0.4, cx)), ny = Math.max(ch * 0.4, Math.min(VH - ch * 0.4, cy));
    p.dx += nx - cx; p.dy += ny - cy;
  }

  function bind(p) {
    var drag = null;
    p.g.addEventListener('pointerdown', function (e) {
      if (p.placed || busy) return;
      e.preventDefault();
      try { p.g.setPointerCapture(e.pointerId); } catch (x) {}
      var q = toLocal(e); drag = { x: q.x, y: q.y, dx: p.dx, dy: p.dy, moved: false };
      layer.appendChild(p.g); p.g.classList.add('lift'); p.g.classList.remove('glow');
      GK.sfx.tap(); mood('');
    });
    p.g.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var q = toLocal(e), mx = q.x - drag.x, my = q.y - drag.y;
      if (Math.abs(mx) + Math.abs(my) > 6) drag.moved = true;
      p.dx = drag.dx + mx; p.dy = drag.dy + my; clamp(p); place(p);
    });
    function up() {
      if (!drag) return;
      var moved = drag.moved; drag = null; p.g.classList.remove('lift');
      if (!moved && f.level === 'twist') { turn(p); return; }
      if (moved) drop(p);
    }
    p.g.addEventListener('pointerup', up);
    p.g.addEventListener('pointercancel', up);
    p.g.addEventListener('keydown', function (e) {
      if (p.placed || busy) return;
      var k = e.key, m = 14;
      if (k === 'ArrowLeft') p.dx -= m; else if (k === 'ArrowRight') p.dx += m; else if (k === 'ArrowUp') p.dy -= m; else if (k === 'ArrowDown') p.dy += m;
      else if (k === 'Enter') { e.preventDefault(); drop(p); return; }
      else if ((k === ' ' || k === 'r' || k === 'R') && f.level === 'twist') { e.preventDefault(); turn(p); return; }
      else return;
      e.preventDefault(); clamp(p); place(p);
    });
  }

  function turn(p) {
    GK.sfx.flip();
    tween(p, p.dx, p.dy, p.a + 90, 220, function () {
      p.a = rot(p);
      if (rot(p) === 0) { f.say('That piece is the right way up now. Drag it to its spot!', 'good'); if (near(p)) snap(p); }
      else f.say('Tap again to keep turning. Look for the sky at the top!');
    });
  }
  function near(p) { return Math.sqrt(p.dx * p.dx + p.dy * p.dy) < S * 0.32; }

  function drop(p) {
    if (near(p)) {
      if (rot(p) !== 0) { GK.bad(); mood('hmm'); f.say('Right spot, but the piece is turned. Tap it to turn it the right way up.', 'bad'); return; }
      snap(p); return;
    }
    var cx = p.hx + p.dx, cy = p.hy + p.dy;
    if (cx > 0 && cx < PW && cy > 0 && cy < PH) {
      misses++;
      GK.bad(); mood('hmm');
      var r = Math.floor(cy / ch), c = Math.floor(cx / cw), tip;
      if (p.edge && !(r === 0 || c === 0 || r === R - 1 || c === C - 1)) tip = 'This piece has a flat side, so it belongs on the edge of the board.';
      else if (p.r < r) tip = 'Close! This piece belongs higher up. Look at its colors.';
      else if (p.r > r) tip = 'Close! This piece belongs lower down. Look at its colors.';
      else tip = p.c < c ? 'Good row! Now slide it more to the left.' : 'Good row! Now slide it more to the right.';
      f.say(tip, 'bad');
      if (misses >= 3) { misses = 0; later(doHint, 900); }
    } else GK.sfx.tap();
  }

  function snap(p) {
    if (p.placed) return;
    p.placed = true; p.g.classList.add('placed'); p.g.classList.remove('glow', 'lift'); p.g.setAttribute('tabindex', '-1');
    layer.insertBefore(p.g, layer.firstChild);
    tween(p, 0, 0, Math.round(p.a / 360) * 360, 200, function () { p.a = 0; place(p); });
    GK.sfx.match(); mood('yay');
    sparkle(p.hx, p.hy);
    var n = pieces.filter(function (x) { return x.placed; }).length;
    f.progress(n, pieces.length);
    if (n === pieces.length) { busy = true; later(complete, 350); }
    else f.say(GK.pick(['Snap! It fits!', 'Click! Perfect fit.', 'Yes! ' + (pieces.length - n) + ' to go.', 'Great matching!', 'That one locks right in!']), 'good');
  }

  function sparkle(x, y) {
    if (REDUCED) return;
    var g = mk('g', { class: 'gk-jp-spark' });
    var o = '';
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; o += '<circle cx="' + (x + Math.cos(a) * S * 0.35).toFixed(1) + '" cy="' + (y + Math.sin(a) * S * 0.35).toFixed(1) + '" r="5" fill="' + ['#ffd23f', '#ff8fc0', '#5fc0f0', '#5cc45a'][i % 4] + '"/>'; }
    g.innerHTML = o; board.appendChild(g);
    setTimeout(function () { g.remove(); }, 700);
  }

  function complete() {
    var pic = PICS[order[pi]];
    GK.sfx.good(); mood('yay');
    showGhost(0);
    var shine = mk('g', { class: 'gk-jp-shine' });
    shine.innerHTML = '<clipPath id="gkjp-sc"><rect width="' + PW + '" height="' + PH + '"/></clipPath><g clip-path="url(#gkjp-sc)"><rect class="gk-jp-sweep" x="-160" y="-40" width="90" height="' + (PH + 80) + '" fill="#fff" opacity=".55" transform="skewX(-18)"/></g><rect width="' + PW + '" height="' + PH + '" fill="none" stroke="#5cc45a" stroke-width="8" rx="4"/>';
    board.appendChild(shine);
    pieces.forEach(function (p) { p.g.classList.add('joined'); });
    done.push(order[pi]); drawAlbum();
    f.say('You built the ' + pic.name + '! It goes up on Hattie\'s wall.', 'good');
    later(function () {
      pi++;
      if (pi >= PER) {
        var names = done.map(function (i) { return PICS[i].name; }).join(', ');
        GK.finish(f, { title: 'Puzzle champion!', text: 'You finished ' + PER + ' pictures: ' + names + '. Hattie is so proud!', sheet: root.dataset.sheet, onReplay: function () { start(f.level); } });
        var end = root.querySelector('.gk-end h2');
        if (end) { var wall = GK.el('div', { class: 'gk-jp-album end' }); end.parentNode.insertBefore(wall, end.nextSibling); var keep = album; album = wall; drawAlbum(); album = keep; }
        return;
      }
      busy = false; loadPuzzle();
    }, 1700);
  }

  function doHint() {
    if (busy || !pieces) return;
    var left = pieces.filter(function (p) { return !p.placed; });
    if (!left.length) return;
    var placed = pieces.filter(function (p) { return p.placed; });
    left.sort(function (a, b) { return score(a) - score(b); });
    function score(p) {
      var corner = (p.r === 0 || p.r === R - 1) && (p.c === 0 || p.c === C - 1);
      var touch = placed.some(function (q) { return Math.abs(q.r - p.r) + Math.abs(q.c - p.c) === 1; });
      return (touch ? 0 : 2) + (corner ? 0 : 1) + (p.edge ? 0 : 1);
    }
    var p = left[0];
    GK.sfx.pop(); mood('yay');
    layer.appendChild(p.g);
    p.g.classList.remove('glow'); void p.g.getBBox(); p.g.classList.add('glow');
    var ring = pieces.hintRing; ring.setAttribute('x', p.c * cw); ring.setAttribute('y', p.r * ch);
    ring.classList.remove('on'); void ring.getBBox(); ring.classList.add('on');
    f.say(f.level === 'twist' && rot(p) ? 'The glowing piece goes in the glowing spot. Turn it first!' : 'The glowing piece goes in the glowing spot.');
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 6, onLevel: start });
  GK.solve = function () {
    if (busy || !pieces) return;
    var p = pieces.filter(function (x) { return !x.placed; })[0];
    if (!p) return;
    p.dx = 0; p.dy = 0; p.a = 0; place(p); snap(p);
  };
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (!svg || !svg.isConnected) return; var wide = root.clientWidth >= 640; if (wide !== (VW > 600) && pi === 0 && pieces && !pieces.some(function (p) { return p.placed; })) start(f.level); }, 300); });
  start(f.level);
})();
