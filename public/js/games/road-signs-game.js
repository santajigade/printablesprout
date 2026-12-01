/* Road Sign Town: help Zip the little car read road signs. Put up signs, choose what to do, and guess snowy signs by shape. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg', FONT = 'Trebuchet MS, Arial, sans-serif';
  var LIME = '#c9e63b', YEL = '#ffcd1c', RED = '#c8102e', INK = '#1f1f1f';

  // Each sign: name, what it tells you (from state driver manuals), a scene clue and a shape fact
  var SIGNS = {
    stop: { name: 'STOP', act: 'Stop all the way, look, then go when it is safe', clue: 'Two roads cross here. Every car must come to a full stop and look before going on.', shape: 'Stop sign', fact: 'The stop sign is the only sign with 8 sides. Red signs tell you something you must not do.' },
    yield: { name: 'YIELD', act: 'Slow down and let others go first. Stop if you need to', clue: 'Zip\'s road joins a bigger road. Zip must slow down and let the other cars go first.', shape: 'Yield sign', fact: 'The yield sign is a red and white triangle with one point facing down.' },
    rr: { name: 'Railroad ahead', act: 'Train tracks ahead. Look and listen for a train', clue: 'Train tracks cross the road a little way ahead. Zip should start looking and listening for trains.', shape: 'Railroad crossing ahead', fact: 'A round yellow sign warns that a railroad crossing is ahead.' },
    xbuck: { name: 'Railroad crossing', act: 'Train tracks cross right here. Look and listen for trains', clue: 'The train tracks are right here at this spot.', shape: 'Railroad crossing right here', fact: 'The X shaped crossbuck marks the spot where the road crosses train tracks.' },
    school: { name: 'School', act: 'A school is near. Watch for children crossing', clue: 'There is a school here, and children cross the street on their way in.', shape: 'School zone or school crossing', fact: 'The school sign is the only sign with 5 sides. It can be yellow or a bright yellow green.' },
    ped: { name: 'People crossing', act: 'People may be crossing. Watch for them', clue: 'People walk across the street at this crosswalk.', shape: 'People crossing', fact: 'Diamond signs warn you about something ahead.' },
    signal: { name: 'Traffic light ahead', act: 'A traffic light is ahead. Slow down and be ready to stop', clue: 'There is a traffic light just ahead. Zip should slow down and get ready to stop.', shape: 'Warning: something is ahead', fact: 'Diamond signs warn you about something ahead, like a traffic light.' },
    dne: { name: 'DO NOT ENTER', act: 'Do not drive onto this road', clue: 'Cars on this road all come toward Zip. Zip must not drive in this way.', shape: 'Do not enter', fact: 'Red signs like do not enter tell you something you must not do.' },
    oneway: { name: 'ONE WAY', act: 'Drive only the way the arrow points', clue: 'On this street, cars may only go one way: to the right.', shape: 'One way', fact: 'Rule signs are often white and black rectangles.' },
    speed: { name: 'SPEED LIMIT 25', act: 'Drive no faster than 25 miles per hour', clue: 'This quiet street has homes on it. The fastest a car may go is 25 miles per hour.', shape: 'Rule sign, like a speed limit', fact: 'Tall rectangle signs tell drivers the rules of the road, like the speed limit.' },
    red: { name: 'Red light', act: 'Stop and wait until the light changes', light: 0 },
    yellow: { name: 'Yellow light', act: 'The light will soon turn red. Stop if you safely can', light: 1 },
    green: { name: 'Green light', act: 'Go, after checking for people and cars', light: 2 },
  };
  var LEVELS = [
    { key: 'put', label: '1 Put up signs', items: ['stop', 'yield', 'rr', 'school', 'ped', 'signal', 'dne', 'oneway'] },
    { key: 'drive', label: '2 Drive with Zip', items: ['stop', 'yield', 'rr', 'xbuck', 'school', 'ped', 'signal', 'dne', 'oneway', 'speed', 'red', 'yellow', 'green'] },
    { key: 'snow', label: '3 Snowy signs', items: ['stop', 'yield', 'rr', 'xbuck', 'school', 'signal', 'dne', 'speed'] },
  ];
  var ROUNDS = { put: 8, drive: 10, snow: 8 };

  var f, round, queue, cur, busy, tries, svg, sit, post, zip, album, snowG, opts, brushing, drag;

  function s(tag, a, parent) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; }
  function txt(parent, x, y, size, fill, t, extra) { var n = s('text', Object.assign({ x: x, y: y, 'font-size': size, 'font-weight': 800, fill: fill, 'font-family': FONT, 'text-anchor': 'middle' }, extra || {}), parent); n.textContent = t; return n; }
  function level() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }

  /* ---------- sign art, centered on 0,0, about 100 units tall ---------- */
  function person(g, x, y, sc) {
    var p = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + sc + ')', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }, g);
    s('circle', { cx: 0, cy: -22, r: 6, fill: INK, stroke: 'none' }, p);
    s('path', { d: 'M0 -14 L2 8 M2 8 L-8 26 M2 8 L12 24 M0 -10 L-10 2 M0 -10 L10 -2' }, p);
  }
  function sign(kind, g, snow) {
    var b = { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' };
    if (kind === 'stop') {
      var o = [], o2 = [];
      for (var i = 0; i < 8; i++) { var a = (22.5 + 45 * i) * Math.PI / 180; o.push((50 * Math.cos(a)).toFixed(1) + ',' + (50 * Math.sin(a)).toFixed(1)); o2.push((44 * Math.cos(a)).toFixed(1) + ',' + (44 * Math.sin(a)).toFixed(1)); }
      s('polygon', Object.assign({ points: o.join(' '), fill: RED }, b), g);
      s('polygon', { points: o2.join(' '), fill: 'none', stroke: '#fff', 'stroke-width': 3 }, g);
      if (!snow) txt(g, 0, 11, 29, '#fff', 'STOP');
    } else if (kind === 'yield') {
      s('polygon', Object.assign({ points: '-54,-44 54,-44 0,50', fill: RED }, b), g);
      s('polygon', { points: '-30,-30 30,-30 0,22', fill: '#fff' }, g);
      if (!snow) txt(g, 0, -12, 14, RED, 'YIELD');
    } else if (kind === 'dne') {
      s('rect', { x: -50, y: -50, width: 100, height: 100, rx: 8, fill: '#fff', stroke: '#888', 'stroke-width': 3 }, g);
      s('circle', { r: 44, fill: RED }, g);
      s('rect', { x: -34, y: -8, width: 68, height: 16, fill: '#fff' }, g);
      if (!snow) { txt(g, 0, -17, 12, '#fff', 'DO NOT'); txt(g, 0, 29, 12, '#fff', 'ENTER'); }
    } else if (kind === 'oneway') {
      s('rect', Object.assign({ x: -60, y: -24, width: 120, height: 48, rx: 4, fill: INK }, b), g);
      s('polygon', { points: '-52,-12 20,-12 20,-20 52,0 20,20 20,12 -52,12', fill: '#fff' }, g);
      if (!snow) txt(g, -14, 5, 13, INK, 'ONE WAY');
    } else if (kind === 'speed') {
      s('rect', Object.assign({ x: -36, y: -50, width: 72, height: 100, rx: 6, fill: '#fff' }, b), g);
      if (!snow) { txt(g, 0, -26, 14, INK, 'SPEED'); txt(g, 0, -9, 14, INK, 'LIMIT'); txt(g, 0, 34, 38, INK, '25'); }
    } else if (kind === 'rr') {
      s('circle', Object.assign({ r: 48, fill: YEL }, b), g);
      if (!snow) { s('path', { d: 'M-30 -36 L30 36 M30 -36 L-30 36', stroke: INK, 'stroke-width': 7 }, g); txt(g, -28, 8, 22, INK, 'R'); txt(g, 28, 8, 22, INK, 'R'); }
    } else if (kind === 'xbuck') {
      [45, -45].forEach(function (r, i) {
        var bd = s('g', { transform: 'rotate(' + r + ')' }, g);
        s('rect', Object.assign({ x: -60, y: -11, width: 120, height: 22, rx: 3, fill: '#fff' }, b), bd);
        if (!snow) txt(bd, 0, 4.5, 11, INK, i ? 'CROSSING' : 'RAILROAD');
      });
    } else if (kind === 'school') {
      s('polygon', Object.assign({ points: '0,-52 46,-14 46,48 -46,48 -46,-14', fill: LIME }, b), g);
      if (!snow) { person(g, -14, 12, 0.85); person(g, 16, 18, 0.6); }
    } else if (kind === 'ped') {
      s('polygon', Object.assign({ points: '0,-54 54,0 0,54 -54,0', fill: LIME }, b), g);
      if (!snow) person(g, 0, 6, 1.1);
    } else if (kind === 'signal') {
      s('polygon', Object.assign({ points: '0,-54 54,0 0,54 -54,0', fill: YEL }, b), g);
      if (!snow) { s('rect', { x: -11, y: -28, width: 22, height: 56, rx: 6, fill: INK }, g); ['#e23b3b', '#ffd23b', '#3bbf5a'].forEach(function (c, i) { s('circle', { cx: 0, cy: -16 + i * 16, r: 6, fill: c }, g); }); }
    } else {
      var lit = SIGNS[kind].light;
      s('rect', Object.assign({ x: -22, y: -56, width: 44, height: 112, rx: 10, fill: '#3a3a3a' }, b), g);
      ['#e23b3b', '#ffcf2e', '#33c45a'].forEach(function (c, i) {
        s('circle', { cx: 0, cy: -34 + i * 34, r: 14, fill: i === lit ? c : '#5c5c5c', class: i === lit ? 'gk-rs-lit' : '' }, g);
      });
    }
    return g;
  }
  function signSvg(kind) {
    var v = s('svg', { viewBox: '-62 -62 124 124', class: 'gk-rs-cardart', 'aria-hidden': 'true' });
    sign(kind, s('g', {}, v)); return v;
  }

  /* ---------- the town ---------- */
  function buildScene() {
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-rs-scene' });
    svg = s('svg', { viewBox: '0 0 800 450', class: 'gk-rs-svg', 'aria-hidden': 'true' });
    var snowy = f.level === 'snow';
    var defs = s('defs', {}, svg), gr = s('linearGradient', { id: 'gk-rs-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    s('stop', { offset: 0, 'stop-color': snowy ? '#b9cfe6' : '#7cc8f2' }, gr); s('stop', { offset: 1, 'stop-color': snowy ? '#eef4fb' : '#d8f1ff' }, gr);
    s('rect', { width: 800, height: 450, fill: 'url(#gk-rs-sky)' }, svg);
    if (!snowy) s('circle', { cx: 720, cy: 70, r: 34, fill: '#ffd84d', class: 'gk-rs-sun' }, svg);
    [[120, 80], [430, 55]].forEach(function (c) { var cl = s('g', { class: 'gk-rs-cloud', fill: '#fff' }, svg); s('ellipse', { cx: c[0], cy: c[1], rx: 42, ry: 16 }, cl); s('circle', { cx: c[0] - 14, cy: c[1] - 10, r: 18 }, cl); s('circle', { cx: c[0] + 14, cy: c[1] - 14, r: 20 }, cl); });
    s('path', { d: 'M0 250 Q140 190 290 240 T560 230 T800 240 V330 H0 Z', fill: snowy ? '#f4f8fc' : '#8fd16a' }, svg);
    s('path', { d: 'M0 280 Q200 250 420 275 T800 270 V330 H0 Z', fill: snowy ? '#e3ecf5' : '#6fbf4f' }, svg);
    [[60, 250, '#f28c6b'], [190, 245, '#8a9df0']].forEach(function (h) {
      s('rect', { x: h[0], y: h[1], width: 70, height: 60, fill: h[2], stroke: '#2b2320', 'stroke-width': 3 }, svg);
      s('polygon', { points: (h[0] - 8) + ',' + h[1] + ' ' + (h[0] + 35) + ',' + (h[1] - 34) + ' ' + (h[0] + 78) + ',' + h[1], fill: snowy ? '#fff' : '#b5523b', stroke: '#2b2320', 'stroke-width': 3 }, svg);
      s('rect', { x: h[0] + 26, y: h[1] + 26, width: 18, height: 34, fill: '#6b4a2b' }, svg);
    });
    s('rect', { y: 325, width: 800, height: 10, fill: '#cfcfcf' }, svg);
    s('rect', { y: 335, width: 800, height: 90, fill: '#55585f' }, svg);
    s('path', { d: 'M0 380 H800', stroke: '#fff', 'stroke-width': 5, 'stroke-dasharray': '34 26' }, svg);
    s('rect', { y: 425, width: 800, height: 25, fill: snowy ? '#f4f8fc' : '#6fbf4f' }, svg);
    sit = s('g', {}, svg);
    // sign post
    s('rect', { x: 514, y: 200, width: 12, height: 130, rx: 4, fill: '#9aa3ad', stroke: '#2b2320', 'stroke-width': 3 }, svg);
    post = s('g', { transform: 'translate(520 160)' }, svg);
    snowG = s('g', { transform: 'translate(520 160)' }, svg);
    album = s('g', {}, svg);
    s('rect', { x: 10, y: 10, width: 34 * queue.length + 22, height: 44, rx: 14, fill: 'rgba(255,255,255,.8)', stroke: '#2b2320', 'stroke-width': 2 }, album);
    for (var q = 0; q < queue.length; q++) s('circle', { cx: 38 + q * 34, cy: 32, r: 12, fill: 'none', stroke: '#9aa3ad', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, album);
    album = s('g', {}, svg);
    zip = drawZip();
    if (snowy) { var fl = s('g', { class: 'gk-rs-flakes' }, svg); for (var i = 0; i < 26; i++) s('circle', { cx: (i * 71) % 800, cy: (i * 43) % 420, r: 2 + (i % 3), fill: '#fff', style: 'animation-delay:-' + (i % 7) + 's' }, fl); }
    wrap.appendChild(svg);
    f.area.appendChild(wrap);
    opts = GK.el('div', { class: 'gk-rs-opts' });
    f.area.appendChild(opts);
  }
  function drawZip() {
    var g = s('g', { class: 'gk-rs-zip' }, svg), b = s('g', { class: 'gk-rs-zipbody' }, g);
    s('ellipse', { cx: 0, cy: 34, rx: 52, ry: 7, fill: 'rgba(0,0,0,.2)' }, b);
    s('path', { d: 'M-48 18 V-2 Q-48 -16 -30 -18 L-22 -18 Q-12 -46 12 -46 Q34 -46 40 -18 Q54 -16 54 2 V18 Z', fill: '#ff8a3d', stroke: '#2b2320', 'stroke-width': 4, 'stroke-linejoin': 'round' }, b);
    s('path', { d: 'M-14 -18 Q-6 -38 12 -38 Q28 -38 32 -18 Z', fill: '#bfe8ff', stroke: '#2b2320', 'stroke-width': 3 }, b);
    var e = s('g', { class: 'gk-rs-eyes' }, b);
    s('ellipse', { cx: 4, cy: -26, rx: 5, ry: 6, fill: '#fff', stroke: '#2b2320', 'stroke-width': 2 }, e); s('circle', { cx: 6, cy: -25, r: 2.6, fill: '#2b2320' }, e);
    s('ellipse', { cx: 20, cy: -26, rx: 5, ry: 6, fill: '#fff', stroke: '#2b2320', 'stroke-width': 2 }, e); s('circle', { cx: 22, cy: -25, r: 2.6, fill: '#2b2320' }, e);
    s('path', { d: 'M24 2 Q36 12 46 2', fill: 'none', stroke: '#2b2320', 'stroke-width': 3, 'stroke-linecap': 'round', class: 'gk-rs-mouth' }, b);
    s('circle', { cx: 50, cy: -4, r: 5, fill: '#fff3a8', stroke: '#2b2320', 'stroke-width': 2 }, b);
    [-26, 30].forEach(function (x) { s('circle', { cx: x, cy: 20, r: 13, fill: '#2b2320' }, b); s('circle', { cx: x, cy: 20, r: 5, fill: '#bbb' }, b); });
    return g;
  }
  function zipTo(x, ms) {
    zip.style.transition = ms ? 'transform ' + ms + 'ms ease-in-out' : 'none';
    zip.style.transform = 'translate(' + x + 'px,355px)';
  }
  function zipFeel(kind) { zip.classList.remove('yay', 'hmm'); void zip.getBBox(); zip.classList.add(kind); }

  function drawSituation(k) {
    sit.innerHTML = '';
    var road = { fill: '#55585f' };
    if (k === 'stop' || k === 'red' || k === 'yellow' || k === 'green') {
      s('path', { d: 'M640 335 L660 230 L700 230 L720 335 Z', fill: '#55585f' }, sit);
      s('path', { d: 'M680 330 V240', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '12 10' }, sit);
      s('rect', { x: 600, y: 386, width: 8, height: 36, fill: '#fff' }, sit);
      car(sit, 680, 262, '#4a7fd0');
    } else if (k === 'yield') {
      s('path', { d: 'M640 335 L760 235 L800 235 L800 300 L720 335 Z', fill: '#55585f' }, sit);
      car(sit, 745, 268, '#8a5cc7');
    } else if (k === 'rr' || k === 'xbuck') {
      var x = k === 'rr' ? 720 : 600;
      for (var i = 0; i < 7; i++) s('rect', { x: x - 6 + (i % 2) * 0, y: 330 + i * 14, width: 40, height: 6, fill: '#8a5a33' }, sit);
      s('rect', { x: x - 2, y: 325, width: 5, height: 100, fill: '#9aa3ad' }, sit);
      s('rect', { x: x + 25, y: 325, width: 5, height: 100, fill: '#9aa3ad' }, sit);
      s('path', { d: 'M' + (x - 2) + ' 325 L' + (x + 40) + ' 250 M' + (x + 30) + ' 325 L' + (x + 52) + ' 250', stroke: '#9aa3ad', 'stroke-width': 3 }, sit);
    } else if (k === 'school') {
      s('rect', { x: 620, y: 210, width: 150, height: 110, fill: '#d9634c', stroke: '#2b2320', 'stroke-width': 3 }, sit);
      s('polygon', { points: '610,212 695,165 780,212', fill: '#a43e2c', stroke: '#2b2320', 'stroke-width': 3 }, sit);
      s('circle', { cx: 695, cy: 192, r: 10, fill: '#ffd84d', stroke: '#2b2320', 'stroke-width': 2 }, sit);
      [640, 735].forEach(function (x) { s('rect', { x: x, y: 230, width: 22, height: 22, fill: '#bfe8ff', stroke: '#2b2320', 'stroke-width': 2 }, sit); });
      s('rect', { x: 682, y: 265, width: 26, height: 55, fill: '#6b4a2b' }, sit);
      zebra(640); kid(690, 400, '#f2a541');
    } else if (k === 'ped') {
      zebra(630); kid(670, 392, '#4a7fd0'); kid(700, 360, '#d62976');
    } else if (k === 'signal') {
      s('rect', { x: 736, y: 190, width: 8, height: 140, fill: '#9aa3ad' }, sit);
      var h = s('g', { transform: 'translate(740 200) scale(.55)' }, sit); sign('green', h);
    } else if (k === 'dne') {
      [[620, 357], [720, 357], [670, 402]].forEach(function (a) { s('polygon', { points: (a[0] + 30) + ',' + (a[1] - 6) + ' ' + a[0] + ',' + (a[1] - 6) + ' ' + a[0] + ',' + (a[1] - 14) + ' ' + (a[0] - 18) + ',' + a[1] + ' ' + a[0] + ',' + (a[1] + 14) + ' ' + a[0] + ',' + (a[1] + 6) + ' ' + (a[0] + 30) + ',' + (a[1] + 6), fill: '#fff' }, sit); });
      car(sit, 740, 395, '#4a7fd0', true);
    } else if (k === 'oneway') {
      [[600, 357], [700, 402], [740, 357]].forEach(function (a) { s('polygon', { points: (a[0] - 30) + ',' + (a[1] - 6) + ' ' + a[0] + ',' + (a[1] - 6) + ' ' + a[0] + ',' + (a[1] - 14) + ' ' + (a[0] + 18) + ',' + a[1] + ' ' + a[0] + ',' + (a[1] + 14) + ' ' + a[0] + ',' + (a[1] + 6) + ' ' + (a[0] - 30) + ',' + (a[1] + 6), fill: '#fff' }, sit); });
    } else if (k === 'speed') {
      [[620, '#7bb661'], [710, '#f2c14e']].forEach(function (h) {
        s('rect', { x: h[0], y: 255, width: 70, height: 60, fill: h[1], stroke: '#2b2320', 'stroke-width': 3 }, sit);
        s('polygon', { points: (h[0] - 8) + ',255 ' + (h[0] + 35) + ',222 ' + (h[0] + 78) + ',255', fill: '#b5523b', stroke: '#2b2320', 'stroke-width': 3 }, sit);
      });
    }
  }
  function zebra(x) { for (var i = 0; i < 5; i++) s('rect', { x: x, y: 340 + i * 17, width: 60, height: 10, fill: '#fff' }, sit); }
  function kid(x, y, c) {
    var g = s('g', { class: 'gk-rs-kid' }, s('g', { transform: 'translate(' + x + ' ' + y + ')' }, sit));
    s('circle', { cx: 0, cy: -34, r: 9, fill: '#f6c79b', stroke: '#2b2320', 'stroke-width': 2 }, g);
    s('rect', { x: -9, y: -25, width: 18, height: 22, rx: 6, fill: c, stroke: '#2b2320', 'stroke-width': 2 }, g);
    s('path', { d: 'M-5 -3 L-7 12 M5 -3 L7 12', stroke: '#2b2320', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  }
  function car(p, x, y, c, back) {
    var g = s('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (back ? '-0.5' : '0.5') + ' 0.5)' }, p);
    s('path', { d: 'M-48 18 V-2 Q-48 -16 -30 -18 L-22 -18 Q-12 -40 12 -40 Q34 -40 40 -18 Q54 -16 54 2 V18 Z', fill: c, stroke: '#2b2320', 'stroke-width': 4 }, g);
    [-26, 30].forEach(function (x) { s('circle', { cx: x, cy: 20, r: 13, fill: '#2b2320' }, g); });
  }

  /* ---------- rounds ---------- */
  function startLevel() {
    var items = level().items, n = ROUNDS[f.level];
    queue = [];
    while (queue.length < n) queue = queue.concat(GK.shuffle(items));
    queue = queue.slice(0, n);
    for (var i = 1; i < queue.length; i++) if (queue[i] === queue[i - 1]) { var t = queue[i]; queue[i] = queue[(i + 2) % queue.length]; queue[(i + 2) % queue.length] = t; }
    round = 0;
    buildScene();
    next();
  }
  function choices(k) {
    var pool = level().items.filter(function (x) { return x !== k; });
    if (f.level === 'drive') pool = pool.filter(function (x) { return SIGNS[x].act !== SIGNS[k].act; });
    return GK.shuffle([k].concat(GK.shuffle(pool).slice(0, 2)));
  }
  function next() {
    if (round >= queue.length) {
      var lv = level(), nx = LEVELS[LEVELS.indexOf(lv) + 1];
      GK.finish(f, { title: 'Zip made it home safely!', text: 'You read ' + queue.length + ' signs in ' + lv.label.slice(2).toLowerCase() + '.' + (nx ? ' Next, try ' + nx.label.slice(2) + '.' : ' Next time you go for a walk, hunt for these signs on your own street.'), sheet: root.dataset.sheet, onReplay: startLevel });
      return;
    }
    cur = queue[round]; tries = 0; busy = false; brushing = false;
    f.progress(round, queue.length);
    post.innerHTML = ''; snowG.innerHTML = ''; opts.innerHTML = '';
    drawSituation(f.level === 'snow' ? '' : cur);
    zipTo(-90, 0); void zip.getBBox();
    setTimeout(function () { zipTo(150, 700); }, 30);
    if (f.level === 'put') roundPut();
    else if (f.level === 'drive') roundDrive();
    else roundSnow();
  }

  // Level 1: drag the right sign onto the empty post
  function roundPut() {
    s('rect', { x: -48, y: -48, width: 96, height: 96, rx: 14, fill: 'rgba(255,255,255,.55)', stroke: '#2b2320', 'stroke-width': 3, 'stroke-dasharray': '9 7', class: 'gk-rs-empty' }, post);
    txt(post, 0, 10, 30, '#2b2320', '?');
    choices(cur).forEach(function (k) {
      var b = GK.el('button', { type: 'button', class: 'gk-rs-card', 'aria-label': SIGNS[k].name + ' sign' });
      b.appendChild(signSvg(k));
      b.addEventListener('pointerdown', function (e) { startDrag(e, b, k); });
      b.addEventListener('click', function (e) { if (b._dragged) { b._dragged = false; return; } pickPut(k, b); });
      opts.appendChild(b);
    });
    f.say(SIGNS[cur].clue + ' Drag the right sign to the post.');
  }
  function startDrag(e, b, k) {
    if (busy) return;
    var r = b.getBoundingClientRect();
    drag = { b: b, k: k, sx: e.clientX, sy: e.clientY, ghost: null, id: e.pointerId };
    function mv(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      var dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
      if (!drag.ghost && Math.abs(dx) + Math.abs(dy) > 8) {
        drag.ghost = b.cloneNode(true); drag.ghost.className = 'gk-rs-card gk-rs-ghost';
        drag.ghost.style.width = r.width + 'px'; drag.ghost.style.height = r.height + 'px';
        document.body.appendChild(drag.ghost); b.classList.add('lifted');
      }
      if (drag.ghost) { ev.preventDefault(); drag.ghost.style.left = (r.left + dx) + 'px'; drag.ghost.style.top = (r.top + dy) + 'px'; }
    }
    function upf(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', upf); window.removeEventListener('pointercancel', upf);
      if (!drag) return;
      var d = drag; drag = null;
      if (!d.ghost) return;
      d.b._dragged = true; d.ghost.remove(); b.classList.remove('lifted');
      var sr = svg.getBoundingClientRect(), px = sr.left + sr.width * 520 / 800, py = sr.top + sr.height * 160 / 450;
      if (Math.abs(ev.clientX - px) < sr.width * 0.14 && Math.abs(ev.clientY - py) < sr.height * 0.25) pickPut(k, b);
      else f.say('Drop the sign right on the empty post.');
    }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', upf); window.addEventListener('pointercancel', upf);
  }
  function pickPut(k, b) {
    if (busy) return;
    if (k === cur) {
      post.innerHTML = '';
      var g = s('g', { class: 'gk-rs-pop' }, post); sign(k, g);
      b.classList.add('gk-ok');
      win(b, 'Yes! The ' + SIGNS[k].name.toLowerCase() + ' sign means: ' + SIGNS[k].act.toLowerCase() + '.');
    } else miss(b, 'That is the ' + SIGNS[k].name.toLowerCase() + ' sign. It means: ' + SIGNS[k].act.toLowerCase() + '. Read the clue again.');
  }

  // Level 2: the sign is up, pick what Zip should do
  function roundDrive() {
    sign(cur, s('g', { class: 'gk-rs-pop' + (SIGNS[cur].light != null ? ' gk-rs-lightpost' : '') }, post));
    choices(cur).forEach(function (k) {
      var b = GK.el('button', { type: 'button', class: 'gk-rs-act', text: SIGNS[k].act });
      b.addEventListener('click', function () {
        if (busy) return;
        if (k === cur) win(b, 'Good driving! ' + (SIGNS[cur].light != null ? 'A ' + SIGNS[cur].name.toLowerCase() + ' means: ' : 'This sign means: ') + SIGNS[cur].act.toLowerCase() + '.');
        else miss(b, 'Not this time. Look at the ' + (SIGNS[cur].light != null ? 'light color' : 'sign shape, color and words') + ' again.');
      });
      opts.appendChild(b);
    });
    f.say(SIGNS[cur].light != null ? 'Zip comes to a traffic light. What should Zip do?' : 'Zip sees this sign. What should Zip do?');
  }

  // Level 3: snow hides the words, the shape and color tell you
  function roundSnow() {
    sign(cur, s('g', {}, post), true);
    for (var i = 0; i < 9; i++) {
      var a = i * 40 * Math.PI / 180, r = i ? 22 : 0;
      s('circle', { cx: (r * Math.cos(a)).toFixed(1), cy: (r * Math.sin(a)).toFixed(1), r: 16 + (i % 3) * 3, fill: '#fff', stroke: '#d6e6f5', 'stroke-width': 2, class: 'gk-rs-snow' }, snowG);
    }
    choices(cur).forEach(function (k) {
      var b = GK.el('button', { type: 'button', class: 'gk-rs-act', text: SIGNS[k].shape });
      b.addEventListener('click', function () {
        if (busy || brushing) return;
        if (k === cur) { GK.good(b); GK.flash(b, true); startBrush(); }
        else miss(b, 'Hmm. Look at how many sides it has and its color.');
      });
      opts.appendChild(b);
    });
    f.say('Snow covers the words! Look at the shape and color. Which sign is it?');
  }
  function startBrush() {
    brushing = true; zipFeel('yay');
    opts.innerHTML = '';
    var btn = GK.el('button', { type: 'button', class: 'gk-tool', text: '🧹 Brush all the snow' });
    btn.addEventListener('click', melt); opts.appendChild(btn);
    f.say('Right! Now rub the snow off the sign with your finger or mouse to check.', 'good');
    svg.addEventListener('pointermove', rub); svg.addEventListener('pointerdown', rub);
  }
  function rub(e) {
    if (!brushing) return;
    var m = svg.getScreenCTM(); if (!m) return;
    var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(m.inverse());
    var left = 0;
    snowG.querySelectorAll('.gk-rs-snow').forEach(function (c) {
      if (c.classList.contains('gone')) return;
      var dx = 520 + +c.getAttribute('cx') - p.x, dy = 160 + +c.getAttribute('cy') - p.y;
      if (dx * dx + dy * dy < 900) { c.classList.add('gone'); GK.sfx.scratch(); } else left++;
    });
    if (left <= 2) melt();
  }
  function melt() {
    if (!brushing) return;
    brushing = false;
    svg.removeEventListener('pointermove', rub); svg.removeEventListener('pointerdown', rub);
    snowG.querySelectorAll('.gk-rs-snow').forEach(function (c) { c.classList.add('gone'); });
    post.innerHTML = ''; sign(cur, s('g', { class: 'gk-rs-pop' }, post));
    win(null, SIGNS[cur].shape + '! ' + SIGNS[cur].fact);
  }

  function miss(b, t) {
    tries++; GK.bad(); if (b) GK.flash(b, false); zipFeel('hmm');
    f.say(t, 'bad');
  }
  function win(b, t) {
    busy = true;
    if (b) GK.good(b); else GK.sfx.good();
    zipFeel('yay');
    f.say(t, 'good');
    // add the sign to the sticker album at the top of the scene
    var mini = s('g', { class: 'gk-rs-pop' }, s('g', { transform: 'translate(' + (38 + round * 34) + ' 32) scale(.24)' }, album));
    sign(cur, mini);
    var stopFirst = cur === 'stop' || cur === 'red' || cur === 'yellow' || cur === 'dne';
    setTimeout(function () { GK.sfx.vroom(); zipTo(cur === 'dne' ? 300 : 410, 700); }, 500);
    setTimeout(function () {
      if (cur === 'dne') { zipTo(-120, 800); return; }
      zipTo(900, 900);
    }, stopFirst ? 1700 : 1300);
    setTimeout(function () { round++; next(); }, stopFirst ? 2600 : 2200);
  }

  GK.solve = function () {
    if (brushing) { melt(); return; }
    if (busy) return;
    if (f.level === 'put') { var b = opts.querySelector('[aria-label="' + SIGNS[cur].name + ' sign"]'); pickPut(cur, b); return; }
    var want = f.level === 'drive' ? SIGNS[cur].act : SIGNS[cur].shape;
    opts.querySelectorAll('button').forEach(function (x) { if (x.textContent === want) x.click(); });
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 8, onLevel: function () { GK.sfx.pop(); startLevel(); } });
  startLevel();
})();
