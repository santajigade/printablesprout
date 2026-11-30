/* Even and Odd Gumball Factory: drag each numbered gumball into the Even or Odd chute. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var ROUNDS = 10, NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#e8505b', '#f6a623', '#4aa3df', '#7bc950', '#b36ad9', '#f774b6', '#2fc4b2'];
  var f, done, q, busy, tries, lastN, scene, svg, ball, jarG, gumbo, tray, counts;

  function s(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }

  function makeQ() {
    var lv = f.level, n, a, b, t;
    do {
      if (lv === 'pairs') n = GK.rand(1, 10);
      else if (lv === 'twenty') n = GK.rand(11, 20);
      else if (lv === 'big') { n = GK.rand(1, 3) === 1 ? GK.rand(21, 99) : GK.rand(100, 999); }
      else { a = GK.rand(1, 15); b = GK.rand(1, 15); n = a + b; }
      t = lv === 'sums' ? a + ' + ' + b : String(n);
    } while (t === lastN);
    lastN = t;
    return { n: n, a: a, b: b, text: t, even: n % 2 === 0, color: GK.pick(COLORS) };
  }

  function buildScene() {
    f.area.innerHTML = '';
    scene = GK.el('div', { class: 'gk-eo-scene' });
    svg = s('svg', { viewBox: '0 0 800 500', class: 'gk-eo-svg', 'aria-hidden': 'true' });
    // wall and floor
    svg.appendChild(s('rect', { width: 800, height: 500, fill: '#fff4e6' }));
    for (var i = 0; i < 10; i++) svg.appendChild(s('rect', { x: i * 80, y: 0, width: 40, height: 380, fill: '#ffe9d1' }));
    svg.appendChild(s('rect', { y: 380, width: 800, height: 120, fill: '#f3c9a4' }));
    svg.appendChild(s('path', { d: 'M0 380 H800', stroke: '#d9a47c', 'stroke-width': 4 }));
    // chutes: Even on the left (blue), Odd on the right (orange)
    [[130, '#4a7fd0', '#dce8fb', 'EVEN'], [670, '#e5772e', '#fde5d2', 'ODD']].forEach(function (c) {
      var x = c[0];
      svg.appendChild(s('rect', { x: x - 70, y: 92, width: 140, height: 46, rx: 14, fill: c[1], stroke: '#2b2320', 'stroke-width': 4 }));
      var t = s('text', { x: x, y: 125, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 800, fill: '#fff', 'font-family': 'Trebuchet MS, Arial, sans-serif' }); t.textContent = c[3]; svg.appendChild(t);
      svg.appendChild(s('path', { d: 'M' + (x - 80) + ' 160 L' + (x + 80) + ' 160 L' + (x + 30) + ' 240 L' + (x + 30) + ' 300 L' + (x - 30) + ' 300 L' + (x - 30) + ' 240 Z', fill: c[2], stroke: '#2b2320', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
      svg.appendChild(s('ellipse', { cx: x, cy: 160, rx: 80, ry: 14, fill: c[1], stroke: '#2b2320', 'stroke-width': 4 }));
      // glass jar
      svg.appendChild(s('rect', { x: x - 75, y: 318, width: 150, height: 160, rx: 26, fill: '#ffffff', 'fill-opacity': .75, stroke: '#2b2320', 'stroke-width': 4 }));
      svg.appendChild(s('rect', { x: x - 60, y: 304, width: 120, height: 22, rx: 8, fill: c[1], stroke: '#2b2320', 'stroke-width': 4 }));
      svg.appendChild(s('path', { d: 'M' + (x - 55) + ' 340 v100', stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: .9 }));
    });
    jarG = { even: s('g', {}), odd: s('g', {}) };
    svg.appendChild(jarG.even); svg.appendChild(jarG.odd);
    // Gumbo the gumball machine
    gumbo = s('g', { class: 'gk-eo-gumbo' });
    gumbo.appendChild(s('rect', { x: 392, y: 18, width: 16, height: 20, rx: 6, fill: '#e8505b', stroke: '#2b2320', 'stroke-width': 4 }));
    gumbo.appendChild(s('circle', { cx: 400, cy: 112, r: 82, fill: '#dff4ff', stroke: '#2b2320', 'stroke-width': 5 }));
    [[350, 150], [380, 168], [420, 166], [450, 148], [366, 128], [436, 124], [400, 150]].forEach(function (p, i) {
      gumbo.appendChild(s('circle', { cx: p[0], cy: p[1], r: 14, fill: COLORS[i], stroke: '#2b2320', 'stroke-width': 2.5 }));
    });
    gumbo.appendChild(s('path', { d: 'M352 70 q14 -26 40 -32', stroke: '#fff', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }));
    var eyes = s('g', { class: 'gk-eo-eyes' });
    [372, 428].forEach(function (x) {
      eyes.appendChild(s('ellipse', { cx: x, cy: 96, rx: 15, ry: 18, fill: '#fff', stroke: '#2b2320', 'stroke-width': 3.5 }));
      eyes.appendChild(s('circle', { cx: x + 3, cy: 99, r: 7, fill: '#2b2320', class: 'gk-eo-pupil' }));
    });
    gumbo.appendChild(eyes);
    gumbo.appendChild(s('path', { d: 'M380 124 q20 16 40 0', stroke: '#2b2320', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', class: 'gk-eo-mouth' }));
    gumbo.appendChild(s('circle', { cx: 352, cy: 118, r: 8, fill: '#f7a1a8', opacity: .8 }));
    gumbo.appendChild(s('circle', { cx: 448, cy: 118, r: 8, fill: '#f7a1a8', opacity: .8 }));
    gumbo.appendChild(s('path', { d: 'M335 188 h130 l14 72 h-158 z', fill: '#e8505b', stroke: '#2b2320', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
    gumbo.appendChild(s('circle', { cx: 400, cy: 220, r: 15, fill: '#ffd36e', stroke: '#2b2320', 'stroke-width': 4, class: 'gk-eo-crank' }));
    gumbo.appendChild(s('rect', { x: 372, y: 246, width: 56, height: 16, rx: 6, fill: '#2b2320' }));
    svg.appendChild(gumbo);
    // landing pad and dot tray
    svg.appendChild(s('ellipse', { cx: 400, cy: 372, rx: 76, ry: 14, fill: '#d9a47c' }));
    tray = s('g', {}); svg.appendChild(tray);
    scene.appendChild(svg);
    ball = GK.el('button', { type: 'button', class: 'gk-eo-ball' });
    scene.appendChild(ball);
    f.area.appendChild(scene);
    var row = GK.el('div', { class: 'gk-eo-btns' });
    var be = GK.el('button', { type: 'button', class: 'gk-eo-pick gk-eo-even', text: '⬅ Even' });
    var bo = GK.el('button', { type: 'button', class: 'gk-eo-pick gk-eo-odd', text: 'Odd ➡' });
    be.addEventListener('click', function () { choose(true); });
    bo.addEventListener('click', function () { choose(false); });
    row.appendChild(be); row.appendChild(bo);
    f.area.appendChild(row);
    dragSetup();
  }

  function mood(m) {
    gumbo.classList.remove('happy', 'puzzled'); void gumbo.getBBox();
    if (m) gumbo.classList.add(m);
    var mouth = gumbo.querySelector('.gk-eo-mouth');
    mouth.setAttribute('d', m === 'puzzled' ? 'M384 130 q16 -8 32 0' : m === 'happy' ? 'M374 120 q26 28 52 0' : 'M380 124 q20 16 40 0');
  }

  function place(x, y, anim) {
    ball.style.transition = anim ? 'left .45s cubic-bezier(.3,1.4,.5,1), top .45s cubic-bezier(.3,1.4,.5,1), transform .45s, opacity .3s' : 'none';
    ball.style.left = x + '%'; ball.style.top = y + '%';
  }

  function drawTray(show, pairLines) {
    while (tray.firstChild) tray.removeChild(tray.firstChild);
    if (!show) return;
    var n = q.n, cols = Math.ceil(n / 2), gap = n > 10 ? 22 : 30, w = cols * gap;
    tray.appendChild(s('rect', { x: 400 - w / 2 - 16, y: 400, width: w + 32, height: 84, rx: 18, fill: '#fffaf2', stroke: '#2b2320', 'stroke-width': 3 }));
    for (var i = 0; i < n; i++) {
      var c = Math.floor(i / 2), r = i % 2, cx = 400 - w / 2 + gap / 2 + c * gap, cy = 424 + r * 36;
      var lone = n % 2 === 1 && i === n - 1;
      if (pairLines && r === 1) tray.appendChild(s('path', { d: 'M' + cx + ' 424 V460', stroke: '#7bc950', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      tray.appendChild(s('circle', { cx: cx, cy: cy, r: n > 10 ? 8 : 10, fill: lone && pairLines ? '#ffd36e' : q.color, stroke: '#2b2320', 'stroke-width': 2.5, class: lone && pairLines ? 'gk-eo-lone' : '' }));
    }
  }

  function newBall() {
    q = makeQ(); tries = 0; busy = true;
    ball.innerHTML = '';
    var txt = q.text;
    if (f.level === 'big') {
      ball.appendChild(document.createTextNode(txt.slice(0, -1)));
      ball.appendChild(GK.el('span', { class: 'gk-eo-last', text: txt.slice(-1) }));
    } else ball.textContent = txt;
    ball.style.setProperty('--c', q.color);
    ball.className = 'gk-eo-ball' + (txt.length > 4 ? ' gk-eo-long' : txt.length > 2 ? ' gk-eo-mid' : '');
    ball.setAttribute('aria-label', 'Gumball ' + txt + '. Is it even or odd?');
    ball.style.opacity = '1'; ball.style.transform = 'translate(-50%,-50%) scale(.4)';
    place(50, 50, false);
    drawTray(f.level === 'pairs', false);
    gumbo.querySelector('.gk-eo-crank').classList.remove('spin'); void gumbo.getBBox();
    gumbo.querySelector('.gk-eo-crank').classList.add('spin');
    GK.sfx.pop();
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      ball.style.transform = 'translate(-50%,-50%) scale(1)'; place(50, 64, true);
      setTimeout(function () { busy = false; }, 450);
    }); });
    f.say(f.level === 'pairs' ? 'Can every dot find a buddy? Drag the gumball to Even or Odd.' : f.level === 'twenty' ? 'Is ' + q.n + ' even or odd? Drag it to a chute.' : f.level === 'big' ? 'Big number! Look at the last digit.' : 'Add first, or use the rule. Even or odd?');
    GK.solve = function () { if (!busy) choose(q.even); };
  }

  function addToJar(even, color) {
    var k = even ? 'even' : 'odd', i = counts[k]++, x = even ? 130 : 670;
    var col = i % 4, row = Math.floor(i / 4);
    var c = s('circle', { cx: x - 48 + col * 32, cy: 456 - row * 30, r: 14, fill: color, stroke: '#2b2320', 'stroke-width': 2.5, class: 'gk-eo-drop' });
    jarG[k].appendChild(c);
  }

  function why() {
    var n = q.n, last = n % 10;
    if (f.level === 'pairs') return n % 2 ? 'One dot has no buddy, so ' + n + ' is odd.' : 'Every dot has a buddy, so ' + n + ' is even.';
    if (f.level === 'twenty') return n + (n % 2 ? ' is odd: counting by 2s skips it.' : ' is even: you say it when you count by 2s.');
    if (f.level === 'big') return 'It ends in ' + last + ', so ' + n + ' is ' + (n % 2 ? 'odd.' : 'even.');
    var ea = q.a % 2 === 0, eb = q.b % 2 === 0;
    return q.a + ' + ' + q.b + ' = ' + n + '. ' + (ea === eb ? (ea ? 'Even plus even is even.' : 'Odd plus odd is even.') : 'Even plus odd is odd.');
  }

  function hint() {
    if (f.level === 'pairs' || (f.level === 'twenty' && tries > 1)) { drawTray(true, true); return 'Look at the dots. Is one left without a buddy?'; }
    if (f.level === 'twenty') return 'Even numbers end in 0, 2, 4, 6 or 8. Look at the last digit of ' + q.n + '.';
    if (f.level === 'big') { ball.classList.add('gk-eo-glow'); return 'Only the last digit matters. Is ' + (q.n % 10) + ' even or odd?'; }
    return tries > 1 ? q.a + ' + ' + q.b + ' = ' + q.n + '. Is ' + q.n + ' even or odd?' : 'Is ' + q.a + ' even or odd? Is ' + q.b + '? Two odds make an even.';
  }

  function choose(even) {
    if (busy) return;
    busy = true;
    var target = even ? 16.25 : 83.75;
    if (even !== q.even) {
      tries++; GK.bad(); mood('puzzled');
      place(even ? 30 : 70, 52, true);
      setTimeout(function () { GK.sfx.tap(); place(50, 64, true); busy = false; }, 420);
      f.say(hint(), 'bad');
      return;
    }
    done++; f.progress(done);
    GK.sfx.good(); mood('happy');
    if (f.level === 'pairs') drawTray(true, true);
    place(target, 30, true);
    setTimeout(function () {
      GK.sfx.flip();
      ball.style.transform = 'translate(-50%,-50%) scale(.35)'; ball.style.opacity = '0';
      place(target, 62, true);
    }, 460);
    setTimeout(function () { GK.sfx.coin(); addToJar(even, q.color); }, 820);
    f.say((tries ? 'Got it! ' : GK.pick(['Yes! ', 'Clink! ', 'Right! '])) + why(), 'good');
    setTimeout(function () {
      mood('');
      if (done >= ROUNDS) GK.finish(f, { title: 'Jars full!', text: 'You sorted ' + counts.even + ' even and ' + counts.odd + ' odd gumballs. Try counting by 2s on the stairs today.', sheet: root.dataset.sheet, onReplay: start });
      else newBall();
    }, 1500 + (f.level === 'pairs' ? 300 : 0));
  }

  function dragSetup() {
    var dragging = false, sx = 0, moved = false;
    ball.addEventListener('pointerdown', function (e) {
      if (busy) return; dragging = true; moved = false; sx = e.clientX; ball.setPointerCapture(e.pointerId); ball.style.transition = 'none'; ball.classList.add('held');
    });
    ball.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var r = scene.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
      if (Math.abs(e.clientX - sx) > 6) moved = true;
      ball.style.left = Math.max(8, Math.min(92, x)) + '%'; ball.style.top = Math.max(20, Math.min(80, y)) + '%';
    });
    function up(e) {
      if (!dragging) return; dragging = false; ball.classList.remove('held');
      var r = scene.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (moved && x < 0.36) choose(true);
      else if (moved && x > 0.64) choose(false);
      else { place(50, 64, true); if (moved) f.say('Drag it all the way to a chute.'); }
    }
    ball.addEventListener('pointerup', up);
    ball.addEventListener('pointercancel', up);
  }

  document.addEventListener('keydown', function (e) {
    if (!scene || !document.body.contains(scene)) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); choose(true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); choose(false); }
  });

  function start() {
    done = 0; counts = { even: 0, odd: 0 }; lastN = ''; f.progress(0);
    buildScene(); newBall();
  }

  f = GK.frame({ root: root, rounds: ROUNDS, levels: [{ key: 'pairs', label: 'Dot buddies 1 to 10' }, { key: 'twenty', label: 'Up to 20' }, { key: 'big', label: 'Big numbers' }, { key: 'sums', label: 'Add and predict' }], onLevel: start });
  start();
})();
