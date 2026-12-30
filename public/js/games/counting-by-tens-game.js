/* Shelly's Bead Ladder (counting by tens game, ages 3 to 8).
   Shelly the snail wants the fruit hanging on her beanstalk ladder. Slide
   whole rows of ten beads across the 100 bead abacus (tap a row, swipe, or
   use the arrow buttons), then press Climb: Shelly climbs one rung for every
   ten. Level 1 counts by tens to 100, level 2 counts on by tens from any
   number (27, 37, 47), level 3 counts back by tens. Fruit fills her basket.
   Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'up', label: '1 Tens to 100' },
    { key: 'on', label: '2 Count on by 10' },
    { key: 'back', label: '3 Count back by 10' },
  ];
  var ROUNDS = 8;
  var NS = 'http://www.w3.org/2000/svg';
  var BW = 8; // bead width in % of the wire
  var FRUIT = [
    { n: 'strawberry', s: '<path d="M0 -12 C14 -12 16 4 0 16 C-16 4 -14 -12 0 -12Z" fill="#ff4d5e" stroke="#b3202f" stroke-width="2"/><path d="M-8 -12 L0 -6 L8 -12 L0 -16Z" fill="#4cbf56"/><g fill="#ffe7a1"><circle cx="-5" cy="-2" r="1.4"/><circle cx="5" cy="-1" r="1.4"/><circle cx="0" cy="5" r="1.4"/><circle cx="-4" cy="8" r="1.2"/><circle cx="4" cy="8" r="1.2"/></g>' },
    { n: 'cherries', s: '<path d="M-6 2 Q-2 -12 4 -16 Q6 -8 7 2" fill="none" stroke="#3c8a3e" stroke-width="2.5"/><circle cx="-7" cy="7" r="8" fill="#e0245e" stroke="#8f1238" stroke-width="2"/><circle cx="8" cy="7" r="8" fill="#e0245e" stroke="#8f1238" stroke-width="2"/><circle cx="-10" cy="4" r="2" fill="#fff" opacity=".7"/>' },
    { n: 'apple', s: '<path d="M0 -8 C10 -16 18 -4 14 6 C10 16 4 16 0 13 C-4 16 -10 16 -14 6 C-18 -4 -10 -16 0 -8Z" fill="#ff6b3d" stroke="#b33a14" stroke-width="2"/><path d="M0 -8 L2 -16" stroke="#6b4423" stroke-width="2.5"/><path d="M2 -14 Q10 -20 12 -12 Q6 -10 2 -14Z" fill="#4cbf56"/>' },
    { n: 'pear', s: '<path d="M0 -14 C6 -14 6 -4 10 2 C16 10 10 17 0 17 C-10 17 -16 10 -10 2 C-6 -4 -6 -14 0 -14Z" fill="#c4e05a" stroke="#6f8a1c" stroke-width="2"/><path d="M0 -14 L-1 -19" stroke="#6b4423" stroke-width="2.5"/>' },
    { n: 'orange', s: '<circle r="14" fill="#ffa62b" stroke="#c46d08" stroke-width="2"/><path d="M-2 -14 Q4 -22 10 -16 Q4 -12 -2 -14Z" fill="#4cbf56"/><circle cx="-5" cy="-4" r="2.5" fill="#fff" opacity=".6"/>' },
    { n: 'plum', s: '<ellipse rx="13" ry="15" fill="#8a5cf0" stroke="#4e2aa3" stroke-width="2"/><path d="M0 -15 Q3 0 0 15" fill="none" stroke="#4e2aa3" stroke-width="1.5" opacity=".6"/><circle cx="-5" cy="-6" r="2.5" fill="#fff" opacity=".6"/>' },
    { n: 'lemon', s: '<ellipse rx="16" ry="12" fill="#ffe14d" stroke="#c4a20a" stroke-width="2"/><circle cx="-6" cy="-4" r="2.5" fill="#fff" opacity=".7"/>' },
    { n: 'blueberries', s: '<circle cx="-7" cy="4" r="8" fill="#4a6fe3" stroke="#233c94" stroke-width="2"/><circle cx="7" cy="4" r="8" fill="#4a6fe3" stroke="#233c94" stroke-width="2"/><circle cx="0" cy="-7" r="8" fill="#5b80f0" stroke="#233c94" stroke-width="2"/>' },
  ];
  var f, rd, ri, rows, ctrl, kk, target, startVal, busy, snailV, timers = [], scene = {}, basket = [], idleT, swiped = 0;

  function later(fn, ms) { var t = setTimeout(fn, REDUCED ? Math.min(ms, 200) : ms); timers.push(t); return t; }
  function clear() { timers.forEach(clearTimeout); timers = []; clearTimeout(idleT); }
  function svg(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function Y(v) { return 520 - v * 4.8; }

  function makeRounds(level) {
    var out = [], i;
    if (level === 'up') {
      var t = GK.shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]).slice(0, ROUNDS);
      t.forEach(function (v) { out.push({ start: 0, target: v }); });
      return out;
    }
    for (i = 0; i < ROUNDS; i++) {
      var b = GK.rand(1, 9), n = GK.rand(2, i < 3 ? 3 : 5), a;
      if (level === 'on') { a = GK.rand(0, 3); out.push({ start: a * 10 + b, target: a * 10 + b + n * 10 }); }
      else { a = GK.rand(6, 8); out.push({ start: a * 10 + b, target: a * 10 + b - n * 10 }); }
    }
    return out;
  }

  function start(level) {
    clear(); busy = false; ri = 0; basket = [];
    rd = makeRounds(level);
    build();
    load();
  }

  function build() {
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-bt-scene' });
    scene.task = GK.el('div', { class: 'gk-bt-task' });
    var main = GK.el('div', { class: 'gk-bt-main' });
    var frame = GK.el('div', { class: 'gk-bt-frame' });
    scene.badge = GK.el('div', { class: 'gk-bt-badge', 'aria-live': 'off' });
    scene.ab = GK.el('div', { class: 'gk-bt-abacus', role: 'group', 'aria-label': 'Abacus with 10 rows of 10 beads' });
    frame.appendChild(scene.badge); frame.appendChild(scene.ab);
    main.appendChild(frame);
    main.appendChild(ladder());
    var ctr = GK.el('div', { class: 'gk-bt-ctrls' });
    scene.back = GK.el('button', { type: 'button', class: 'gk-bt-arrow', 'aria-label': 'Slide one ten back', html: '<span aria-hidden="true">◀</span> 10' });
    scene.climb = GK.el('button', { type: 'button', class: 'gk-bt-climb', text: 'Climb, Shelly!' });
    scene.add = GK.el('button', { type: 'button', class: 'gk-bt-arrow', 'aria-label': 'Slide one more ten', html: '10 <span aria-hidden="true">▶</span>' });
    scene.back.addEventListener('click', function () { if (!busy) setK(kk - 1); });
    scene.add.addEventListener('click', function () { if (!busy) setK(kk + 1); });
    scene.climb.addEventListener('click', climb);
    ctr.appendChild(scene.back); ctr.appendChild(scene.climb); ctr.appendChild(scene.add);
    scene.basket = GK.el('div', { class: 'gk-bt-basket', 'aria-label': 'Shelly\'s fruit basket' });
    wrap.appendChild(scene.task); wrap.appendChild(main); wrap.appendChild(ctr); wrap.appendChild(scene.basket);
    f.area.appendChild(wrap);
    // swipe across the abacus to slide a ten
    var x0 = null;
    scene.ab.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    scene.ab.addEventListener('pointerup', function (e) {
      if (x0 == null || busy) return; var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { swiped = Date.now(); setK(kk + (dx > 0 ? 1 : -1)); }
    });
    drawBasket();
  }

  function ladder() {
    var s = svg('svg', { viewBox: '0 0 150 560', class: 'gk-bt-ladder', role: 'img', 'aria-label': 'Beanstalk ladder from 0 to 100' });
    s.innerHTML = '<defs><linearGradient id="gkbtsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#eafbe0"/></linearGradient></defs>' +
      '<rect width="150" height="560" rx="18" fill="url(#gkbtsky)"/><circle cx="120" cy="30" r="16" fill="#ffd84d"/>' +
      '<path d="M0 535 Q75 515 150 535 V560 H0Z" fill="#7cc95a"/>' +
      '<path d="M64 532 C52 470 76 420 62 360 C50 300 76 250 62 190 C50 130 74 80 64 24" fill="none" stroke="#3f9a3a" stroke-width="9" stroke-linecap="round"/>';
    for (var v = 0; v <= 100; v += 10) {
      var g = svg('g', {});
      g.innerHTML = '<path d="M64 ' + Y(v) + ' q-16 -10 -26 2 q12 8 26 -2z" fill="#6cc04a" stroke="#3f9a3a" stroke-width="1.5"/>' +
        '<text x="22" y="' + (Y(v) + 6) + '" text-anchor="middle" class="gk-bt-num">' + v + '</text>';
      s.appendChild(g);
    }
    scene.fruit = svg('g', { class: 'gk-bt-fruit' });
    s.appendChild(scene.fruit);
    scene.startMark = svg('g', { class: 'gk-bt-start' });
    s.appendChild(scene.startMark);
    scene.snail = svg('g', { class: 'gk-bt-snail' });
    scene.snail.innerHTML = '<g class="gk-bt-sbody"><path d="M-24 10 Q-27 0 -16 -1 L12 -1 Q20 -2 22 -12 L28 -12 Q31 5 22 11 Z" fill="#a6db6f" stroke="#4d8a2e" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M21 -10 L18 -24 M27 -10 L31 -23" stroke="#4d8a2e" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="18" cy="-26" r="4.5" fill="#fff" stroke="#4d8a2e" stroke-width="1.5"/><circle cx="31" cy="-25" r="4.5" fill="#fff" stroke="#4d8a2e" stroke-width="1.5"/>' +
      '<g class="gk-bt-eyes"><circle cx="19" cy="-26" r="2" fill="#222"/><circle cx="32" cy="-25" r="2" fill="#222"/></g>' +
      '<path d="M21 -4 Q25 -1 28 -5" fill="none" stroke="#2c5a18" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="-4" cy="-12" r="14" fill="#ff9f43" stroke="#c0611a" stroke-width="2.5"/>' +
      '<path d="M-4 -12 m0 0 a3 3 0 1 1 3 3 a7 7 0 1 1 -8 -8 a10 10 0 1 1 13 10" fill="none" stroke="#c0611a" stroke-width="2.2"/>' +
      '<circle cx="14" cy="2" r="2.6" fill="#ff8aa1" opacity=".7"/></g>' +
      '<text class="gk-bt-zzz" x="34" y="-34">z z</text>';
    s.appendChild(scene.snail);
    return s;
  }

  function moveSnail(v) {
    snailV = v;
    scene.snail.style.transform = 'translate(78px,' + (Y(v) - 2) + 'px)';
  }

  function load() {
    clear(); busy = false;
    var r = rd[ri], lv = f.level;
    target = r.target; startVal = r.start;
    rows = []; ctrl = [];
    var a = Math.floor(r.start / 10), b = r.start % 10, i;
    for (i = 0; i < 10; i++) rows.push({ c: 0, lock: false, start: false, spare: false });
    if (lv === 'up') { for (i = 0; i < 10; i++) ctrl.push(i); kk = 0; }
    else if (lv === 'on') {
      for (i = 0; i < a; i++) rows[i] = { c: 10, lock: true, start: true };
      rows[a] = { c: b, lock: true, start: true };
      for (i = a + 1; i < 10; i++) ctrl.push(i); kk = 0;
    } else {
      for (i = 0; i < a; i++) ctrl.push(i);
      rows[a] = { c: b, lock: true, start: true };
      for (i = a + 1; i < 10; i++) rows[i].spare = true;
      kk = a;
    }
    drawRows();
    applyK(true);
    // fruit and start marker on the ladder
    var fr = FRUIT[ri % FRUIT.length];
    scene.fruitInfo = fr;
    scene.fruit.innerHTML = '<line x1="122" y1="' + (Y(target) - 30) + '" x2="122" y2="' + (Y(target) - 12) + '" stroke="#3f9a3a" stroke-width="2"/>' +
      '<g transform="translate(122 ' + Y(target) + ')"><g class="gk-bt-fruitin">' + fr.s + '</g></g>' +
      '<g transform="translate(122 ' + (Y(target) + 26) + ')"><rect x="-17" y="-10" width="34" height="20" rx="10" fill="#fff" stroke="#e86a3a" stroke-width="2"/><text y="6" text-anchor="middle" class="gk-bt-tag">' + target + '</text></g>';
    scene.startMark.innerHTML = lv === 'up' ? '' : '<g transform="translate(122 ' + (Y(startVal) + 8) + ')"><rect x="-18" y="-11" width="36" height="22" rx="11" fill="#7b4fe0"/><text y="6" text-anchor="middle" class="gk-bt-tag light">' + startVal + '</text></g>';
    moveSnail(lv === 'up' ? 0 : startVal);
    scene.snail.classList.remove('yay', 'hmm', 'sleep');
    var name = fr.n;
    if (lv === 'up') scene.task.innerHTML = 'Slide tens until the abacus shows <b>' + target + '</b>. Then Shelly climbs to the ' + name + '!';
    else if (lv === 'on') scene.task.innerHTML = 'Shelly is on <b class="p">' + startVal + '</b>. Slide tens to reach the ' + name + ' on <b>' + target + '</b>.';
    else scene.task.innerHTML = 'Shelly is high up on <b class="p">' + startVal + '</b>. Slide tens back to reach the ' + name + ' on <b>' + target + '</b>.';
    f.progress(ri, ROUNDS);
    f.say(lv === 'up' ? 'Tap a row, swipe, or press 10 ▶ to slide ten beads. Count with me: 10, 20, 30...' :
      lv === 'on' ? 'The purple beads show ' + startVal + '. Each row you slide adds one ten. How many tens do you need?' :
      'Each row you slide back takes away one ten. How many tens should go back?');
    idle();
  }

  function drawRows() {
    scene.ab.innerHTML = '';
    rows.forEach(function (row, i) {
      var b = GK.el('button', { type: 'button', class: 'gk-bt-row' + (row.lock ? ' lock' : '') + (row.spare ? ' spare' : '') });
      b.appendChild(GK.el('span', { class: 'gk-bt-wire', 'aria-hidden': 'true' }));
      row.beads = [];
      for (var j = 0; j < 10; j++) {
        var bead = GK.el('span', { class: 'gk-bt-bead' + (row.start ? ' st' : j < 5 ? ' a' : ' b'), 'aria-hidden': 'true' });
        bead.style.transitionDelay = (j * 22) + 'ms';
        b.appendChild(bead); row.beads.push(bead);
      }
      if (row.lock || row.spare) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', function () {
        if (busy || Date.now() - swiped < 400) return;
        var p = ctrl.indexOf(i);
        if (p < 0) { GK.sfx.tap(); f.say(row.lock ? 'These purple beads are where Shelly starts. Slide the full rows.' : 'This row is not needed today.'); return; }
        setK(p < kk ? p : p + 1);
      });
      row.btn = b;
      scene.ab.appendChild(b);
    });
  }

  function total() { var t = 0; rows.forEach(function (r) { t += r.c; }); return t; }

  function applyK(quiet) {
    ctrl.forEach(function (ri2, p) { rows[ri2].c = p < kk ? 10 : 0; });
    rows.forEach(function (row, i) {
      row.beads.forEach(function (bead, j) {
        var moved = j >= 10 - row.c;
        bead.style.left = (moved ? 99 - (10 - j) * BW : 1 + j * BW) + '%';
      });
      row.btn.setAttribute('aria-label', 'Row ' + (i + 1) + ': ' + row.c + ' beads slid' + (ctrl.indexOf(i) >= 0 ? '. Tap to slide this row.' : ''));
      row.btn.classList.toggle('full', row.c === 10 && !row.lock);
    });
    var t = total();
    scene.badge.innerHTML = f.level === 'up' ? '<span>Beads</span> <b>' + t + '</b>' : '<span>Tens slid</span> <b>' + Math.abs(kk - (f.level === 'back' ? ctrl.length : 0)) + '</b>';
    scene.back.disabled = kk <= 0; scene.add.disabled = kk >= ctrl.length;
  }

  function setK(n) {
    if (n < 0 || n > ctrl.length || n === kk) { GK.sfx.tap(); return; }
    var up = n > kk; kk = n;
    applyK();
    idle();
    var t = total();
    if (f.level === 'up') { GK.sfx.count(Math.max(1, kk)); f.say(t === 0 ? 'Zero beads. Slide a row to start!' : 'Count by tens: ' + countList(0, t) + '!'); }
    else {
      GK.sfx[up ? 'count' : 'tap'](Math.max(1, kk));
      var tens = Math.abs(kk - (f.level === 'back' ? ctrl.length : 0));
      f.say(tens + (tens === 1 ? ' ten' : ' tens') + (f.level === 'back' ? ' slid back.' : ' slid.') + ' Count in your head, then press Climb!');
    }
  }

  function countList(from, to) {
    var out = [], step = to >= from ? 10 : -10;
    for (var v = from + step; step > 0 ? v <= to : v >= to; v += step) out.push(v);
    return out.join(', ');
  }

  function climb() {
    if (busy) return;
    var t = total(), from = startVal;
    if (t === from) { GK.sfx.tap(); f.say(f.level === 'back' ? 'Slide some tens back first.' : 'Slide some tens first.'); return; }
    busy = true; clearTimeout(idleT);
    scene.snail.classList.remove('sleep', 'hmm');
    var step = t > from ? 10 : -10, steps = [], v;
    for (v = from + step; step > 0 ? v <= t : v >= t; v += step) steps.push(v);
    moveSnail(from);
    scene.badge.innerHTML = '<span>Beads</span> <b>' + t + '</b>';
    var said = [];
    steps.forEach(function (sv, i) {
      later(function () { moveSnail(sv); GK.sfx.count(i + 1); said.push(sv); f.say(said.join(', ') + '...'); }, 120 + i * 480);
    });
    later(function () { judge(t); }, 300 + steps.length * 480);
  }

  function judge(t) {
    if (t === target) {
      scene.snail.classList.add('yay');
      scene.fruit.classList.add('eat');
      GK.good(scene.climb);
      basket.push(scene.fruitInfo);
      drawBasket(true);
      f.progress(ri + 1, ROUNDS);
      var msg = f.level === 'up' ? t + '! That is ' + t / 10 + ' tens. Yum, Shelly got the ' + scene.fruitInfo.n + '!' :
        'You landed on ' + t + '! ' + startVal + (f.level === 'on' ? ' plus ' : ' minus ') + Math.abs(t - startVal) / 10 + ' tens is ' + t + '. Yum!';
      f.say(msg, 'ok');
      later(function () { scene.fruit.classList.remove('eat'); ri++; if (ri < ROUNDS) load(); else end(); }, 2300);
      return;
    }
    GK.bad();
    scene.snail.classList.add('hmm');
    var diff = (target - t) / 10, n = Math.abs(diff);
    f.say('Shelly is on ' + t + ', but the ' + scene.fruitInfo.n + ' is on ' + target + '. ' +
      (diff > 0 ? 'Slide ' + n + ' more ' + (n === 1 ? 'ten' : 'tens') : 'Slide ' + n + (n === 1 ? ' ten' : ' tens') + ' back') + ' and try again.', 'no');
    later(function () {
      moveSnail(startVal);
      scene.snail.classList.remove('hmm');
      busy = false;
      applyK(true);
      idle();
    }, 1600);
  }

  function drawBasket(pop) {
    var h = '<svg viewBox="0 0 320 70" class="gk-bt-bsvg" aria-hidden="true"><path d="M20 26 H300 L282 66 H38 Z" fill="#d99a4e" stroke="#8a5a22" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40 40 H280 M50 54 H270" stroke="#8a5a22" stroke-width="2" opacity=".5"/>';
    for (var i = 0; i < ROUNDS; i++) {
      var x = 40 + i * 34;
      if (basket[i]) h += '<g transform="translate(' + x + ' 20) scale(.85)"' + (pop && i === basket.length - 1 ? ' class="gk-bt-new"' : '') + '>' + basket[i].s + '</g>';
      else h += '<circle cx="' + x + '" cy="22" r="9" fill="none" stroke="#8a5a22" stroke-width="2" stroke-dasharray="3 3" opacity=".5"/>';
    }
    scene.basket.innerHTML = h + '</svg>';
  }

  function idle() {
    clearTimeout(idleT);
    scene.snail && scene.snail.classList.remove('sleep');
    idleT = setTimeout(function () { if (!busy && scene.snail) scene.snail.classList.add('sleep'); }, 14000);
  }

  function end() {
    var shot = scene.basket.innerHTML;
    var txt = { up: 'You counted by tens all the way to 100.', on: 'You counted on by tens from tricky numbers like ' + rd[0].start + '.', back: 'You counted back by tens, a big step for adding and taking away.' }[f.level];
    GK.finish(f, {
      title: 'Shelly\'s basket is full!',
      text: txt + ' Shelly the snail shares 8 fruits with you.',
      sheet: root.dataset.sheet, onReplay: function () { start(f.level); },
    });
    var endBox = f.area.querySelector('.gk-end'), hh = endBox && endBox.querySelector('h2');
    if (hh) hh.parentNode.insertBefore(GK.el('div', { class: 'gk-bt-endbasket', html: shot }), hh);
  }

  GK.solve = function () {
    if (busy || !rows) return;
    var locked = 0; rows.forEach(function (r) { if (r.lock) locked += r.c; });
    var need = (target - locked) / 10;
    if (kk !== need) { setK(need); return; }
    climb();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: start });
  start(f.level);
})();
