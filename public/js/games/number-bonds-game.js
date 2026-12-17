/* Sami's Acorn Split: a number bonds game for ages 4 to 7.
   Fill the empty basket so two parts make the whole, slide a twig to find
   every way to split a number, then find the missing part of 10.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var el = GK.el;

  var LEVELS = [
    { key: 'part', label: '1 Fill the basket', rounds: 8 },
    { key: 'ways', label: '2 All the ways', rounds: 3 },
    { key: 'ten', label: '3 Make 10', rounds: 10 },
  ];
  var f, round, busy = false, gen = 0, S = {}, skipClick = false, stored = 0;
  var BOARDS = [4, 5, 6];

  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }

  function nut(kind) {
    var c = kind === 'gold' ? ['#e9b44c', '#9a6a14', '#b5762a', '#6a4210'] : ['#c98a3c', '#6a3f14', '#7a4a1f', '#4a2a0c'];
    return '<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M8 18 Q10 40 20 43 Q30 40 32 18Z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M13 24 Q14 34 19 38" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M4 19 Q6 5 20 5 Q34 5 36 19Z" fill="' + c[2] + '" stroke="' + c[3] + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 13 H30 M8 17 H32" stroke="' + c[3] + '" stroke-width="1.5" opacity=".5"/><path d="M20 5 Q21 1 25 0" fill="none" stroke="' + c[3] + '" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  var SAMI = '<svg viewBox="0 0 120 120" aria-hidden="true"><path class="gk-nb-tail" d="M70 96 Q112 96 108 58 Q104 22 80 26 Q62 30 72 46 Q84 42 88 56 Q90 76 66 84Z" fill="#d8823e" stroke="#7a4218" stroke-width="3" stroke-linejoin="round"/><path d="M84 40 Q96 46 96 62" fill="none" stroke="#f0b070" stroke-width="5" stroke-linecap="round"/><ellipse cx="52" cy="84" rx="24" ry="27" fill="#d8823e" stroke="#7a4218" stroke-width="3"/><ellipse cx="50" cy="88" rx="14" ry="18" fill="#f6d8ae"/><path d="M30 26 L34 8 L44 22Z M58 22 L66 6 L70 26Z" fill="#d8823e" stroke="#7a4218" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="42" r="24" fill="#d8823e" stroke="#7a4218" stroke-width="3"/><ellipse cx="42" cy="50" rx="10" ry="8" fill="#f6d8ae"/><ellipse cx="58" cy="50" rx="10" ry="8" fill="#f6d8ae"/><g class="gk-nb-eyes"><circle cx="41" cy="38" r="4.5" fill="#2a1408"/><circle cx="59" cy="38" r="4.5" fill="#2a1408"/><circle cx="42.5" cy="36.5" r="1.6" fill="#fff"/><circle cx="60.5" cy="36.5" r="1.6" fill="#fff"/></g><ellipse cx="50" cy="47" rx="4" ry="3" fill="#5a2a10"/><path d="M44 54 Q50 59 56 54" fill="none" stroke="#5a2a10" stroke-width="2.5" stroke-linecap="round"/><circle cx="33" cy="48" r="4" fill="#f4a0a0" opacity=".7"/><circle cx="67" cy="48" r="4" fill="#f4a0a0" opacity=".7"/><g transform="translate(38 66) scale(.6)">' + nut('').replace(/<\/?svg[^>]*>/g, '') + '</g><ellipse cx="40" cy="80" rx="7" ry="5" fill="#d8823e" stroke="#7a4218" stroke-width="2.5"/><ellipse cx="60" cy="80" rx="7" ry="5" fill="#d8823e" stroke="#7a4218" stroke-width="2.5"/></svg>';

  var BG = '<svg class="gk-nb-bg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="530" cy="60" r="34" fill="#ffe27a"/><g fill="#fff" opacity=".9"><ellipse cx="130" cy="58" rx="40" ry="14"/><ellipse cx="160" cy="50" rx="26" ry="14"/><ellipse cx="420" cy="96" rx="34" ry="11"/></g><path d="M0 300 Q150 250 300 290 T600 280 V420 H0Z" fill="#a8d878"/><path d="M0 340 Q200 300 400 336 T600 330 V420 H0Z" fill="#8cc860"/><path d="M-10 0 H60 Q50 120 70 230 Q40 300 80 420 H-10Z" fill="#9a6232" stroke="#6a3f14" stroke-width="4"/><path d="M20 60 Q30 90 22 120 M34 180 Q42 210 36 240" fill="none" stroke="#6a3f14" stroke-width="3" opacity=".6"/><path d="M50 40 Q200 20 330 46" fill="none" stroke="#9a6232" stroke-width="16" stroke-linecap="round"/><g fill="#6cb04a"><circle cx="40" cy="10" r="50"/><circle cx="110" cy="0" r="40"/><circle cx="250" cy="30" r="22"/><circle cx="320" cy="40" r="18"/></g><g><rect x="520" y="352" width="10" height="20" fill="#f6ead8"/><path d="M506 356 Q525 330 544 356Z" fill="#e8574c"/><circle cx="518" cy="348" r="3" fill="#fff"/><circle cx="532" cy="344" r="3" fill="#fff"/></g></svg>';

  /* ---------- Scene ---------- */
  function scene(sub) {
    var w = el('div', { class: 'gk-nb-world' });
    w.innerHTML = BG;
    S.whole = el('div', { class: 'gk-nb-whole', 'aria-label': 'The whole number' });
    S.sami = el('div', { class: 'gk-nb-sami', html: SAMI });
    var top = el('div', { class: 'gk-nb-top' }, [S.whole, S.sami]);
    w.appendChild(top);
    if (sub) w.appendChild(sub);
    S.store = el('div', { class: 'gk-nb-store', 'aria-label': 'Sami\'s winter store' }, [el('span', { class: 'gk-nb-storelabel', text: 'Winter store' })]);
    w.appendChild(S.store);
    for (var i = 0; i < stored; i++) S.store.appendChild(el('span', { class: 'gk-nb-snut old', html: nut(i % 2 ? 'gold' : '') }));
    return w;
  }
  function setWhole(n) { S.whole.innerHTML = '<span>' + n + '</span>'; }
  function samiDo(cls) {
    if (!S.sami) return;
    S.sami.classList.remove('jump', 'tilt'); void S.sami.offsetWidth; S.sami.classList.add(cls);
  }
  function addStore(n) {
    for (var i = 0; i < n; i++) {
      var s = el('span', { class: 'gk-nb-snut', html: nut((stored + i) % 2 ? 'gold' : '') });
      s.style.animationDelay = (i * 60) + 'ms';
      S.store.appendChild(s);
    }
    stored += n;
  }
  function basket(label) {
    var nuts = el('div', { class: 'gk-nb-nuts' });
    var num = el('div', { class: 'gk-nb-num' });
    var b = el('div', { class: 'gk-nb-basket' }, [nuts, el('div', { class: 'gk-nb-weave', 'aria-hidden': 'true' }), num]);
    b.setAttribute('aria-label', label);
    return { box: b, nuts: nuts, num: num };
  }
  function lines() {
    var d = el('div', { class: 'gk-nb-lines', 'aria-hidden': 'true' });
    d.innerHTML = '<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M50 0 L22 30 M50 0 L78 30" stroke="#7a4218" stroke-width="3.5" fill="none" vector-effect="non-scaling-stroke" stroke-dasharray="8 5" stroke-linecap="round"/></svg>';
    return d;
  }

  /* ---------- Level 1: fill the empty basket ---------- */
  var L1 = [[3, 1], [4, 2], [5, 3], [4, 1], [5, 1], [6, 4], [5, 2], [6, 1]];
  function partRound() {
    var q = L1[round];
    S.W = q[0]; S.a = q[1]; S.r = 0;
    var L = basket('Left basket'), R = basket('Empty basket');
    S.L = L; S.R = R;
    R.box.classList.add('gk-nb-target');
    var parts = el('div', { class: 'gk-nb-parts' }, [L.box, R.box]);
    S.pile = el('button', { type: 'button', class: 'gk-nb-pile', 'aria-label': 'Acorn pile: tap or drag an acorn to the empty basket', html: '<span class="gk-nb-sack" aria-hidden="true"></span>' + nut('') + nut('') + nut('') });
    var out = el('button', { type: 'button', class: 'gk-nb-small', text: 'Take one out' });
    var done = el('button', { type: 'button', class: 'gk-big gk-nb-done', text: 'Done! Count them' });
    var sub = el('div', { class: 'gk-nb-mid' }, [lines(), parts]);
    var w = scene(sub);
    f.area.innerHTML = '';
    f.area.appendChild(w);
    f.area.appendChild(el('div', { class: 'gk-nb-controls' }, [S.pile, out, done]));
    setWhole(S.W);
    for (var i = 0; i < S.a; i++) L.nuts.appendChild(el('span', { class: 'gk-nb-nut', html: nut('') }));
    L.num.textContent = S.a;
    drawRight();
    S.pile.addEventListener('pointerdown', pileDown);
    S.pile.addEventListener('click', function () { if (skipClick) { skipClick = false; return; } addNut(); });
    out.addEventListener('click', removeNut);
    done.addEventListener('click', checkPart);
    f.progress(round, lv().rounds);
    f.say('Sami needs ' + S.W + ' acorns. This basket has ' + S.a + '. Fill the empty basket so they make ' + S.W + '.');
  }
  function drawRight() {
    var R = S.R; R.nuts.innerHTML = '';
    for (var i = 0; i < S.r; i++) {
      var b = el('button', { type: 'button', class: 'gk-nb-nut gk-nb-in', 'aria-label': 'Take this acorn out', html: nut('gold') });
      b.addEventListener('click', removeNut);
      R.nuts.appendChild(b);
    }
    R.num.textContent = S.r ? S.r : '?';
  }
  function addNut() {
    if (busy) return;
    if (S.r >= 10) { f.say('The basket is full. Take some out and count again.'); return; }
    S.r++; GK.sfx.count(S.r); drawRight();
    var last = S.R.nuts.lastChild; if (last) last.classList.add('gk-nb-drop');
    f.say(S.a + ' and ' + S.r + '. Press Done when you think it makes ' + S.W + '.');
  }
  function removeNut() {
    if (busy || !S.r) return;
    S.r--; GK.sfx.pop(); drawRight();
    f.say(S.a + ' and ' + S.r + '.');
  }
  function pileDown(e) {
    if (busy) return;
    var sx = e.clientX, sy = e.clientY, ghost = null;
    function mv(ev) {
      if (!ghost && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) {
        ghost = el('div', { class: 'gk-nb-ghost', html: nut('gold') });
        document.body.appendChild(ghost);
      }
      if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ev.preventDefault(); }
    }
    function up(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (!ghost) return;
      ghost.remove(); skipClick = true; setTimeout(function () { skipClick = false; }, 50);
      var r = S.R.box.getBoundingClientRect();
      if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top - 20 && ev.clientY <= r.bottom) addNut();
      else f.say('Drop the acorn into the empty basket.');
    }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up);
  }
  function checkPart() {
    if (busy) return;
    var tot = S.a + S.r;
    if (tot === S.W) {
      busy = true; GK.good(S.R.box); samiDo('jump');
      S.R.box.classList.add('gk-nb-win'); S.L.box.classList.add('gk-nb-win');
      f.say(S.a + ' and ' + S.r + ' make ' + S.W + '! Into the store they go.', 'good');
      addStore(S.W > 4 ? 2 : 1);
      later(nextRound, 1200);
    } else {
      GK.bad(); samiDo('tilt'); GK.flash(S.R.box, false);
      if (tot > S.W) f.say(S.a + ' and ' + S.r + ' make ' + tot + '. That is too many. Take ' + (tot - S.W) + ' out.', 'bad');
      else f.say(S.a + ' and ' + S.r + ' make ' + tot + '. Sami needs ' + S.W + '. Count on from ' + S.a + ' until you say ' + S.W + '.', 'bad');
    }
  }

  /* ---------- Level 2: all the ways ---------- */
  function waysRound() {
    S.W = BOARDS[round]; S.k = Math.floor(S.W / 2); S.found = {};
    S.row = el('div', { class: 'gk-nb-row', role: 'group', 'aria-label': 'Acorns on the branch. Slide the twig to split them.' });
    S.cells = [];
    for (var i = 0; i < S.W; i++) { var c = el('span', { class: 'gk-nb-cell', html: nut('') + nut('gold') }); S.cells.push(c); S.row.appendChild(c); }
    S.twig = el('span', { class: 'gk-nb-twig', 'aria-hidden': 'true', html: '<svg viewBox="0 0 20 90"><path d="M10 4 V86" stroke="#6a3f14" stroke-width="7" stroke-linecap="round"/><path d="M10 24 Q20 18 18 8" fill="none" stroke="#6a3f14" stroke-width="4" stroke-linecap="round"/><ellipse cx="17" cy="8" rx="6" ry="4" fill="#6cb04a"/></svg>' });
    S.row.appendChild(S.twig);
    S.eq = el('div', { class: 'gk-nb-eq', 'aria-live': 'polite' });
    var left = el('button', { type: 'button', class: 'gk-nb-arrow', 'aria-label': 'Move the twig left', text: '◀' });
    var right = el('button', { type: 'button', class: 'gk-nb-arrow', 'aria-label': 'Move the twig right', text: '▶' });
    var save = el('button', { type: 'button', class: 'gk-big gk-nb-save', text: 'Save this way' });
    S.chart = el('div', { class: 'gk-nb-chart', 'aria-label': 'Ways found' });
    for (var k = 0; k <= S.W; k++) S.chart.appendChild(el('span', { class: 'gk-nb-leaf', text: '? + ?' }));
    var sub = el('div', { class: 'gk-nb-mid' }, [el('div', { class: 'gk-nb-branch' }, [S.row]), el('div', { class: 'gk-nb-slide' }, [left, S.eq, right])]);
    var w = scene(sub);
    f.area.innerHTML = '';
    f.area.appendChild(w);
    f.area.appendChild(el('div', { class: 'gk-nb-controls' }, [save]));
    f.area.appendChild(el('p', { class: 'gk-nb-charthead', text: 'Ways to make ' + S.W + ' (board ' + (round + 1) + ' of 3)' }));
    f.area.appendChild(S.chart);
    setWhole(S.W);
    left.addEventListener('click', function () { setK(S.k - 1); });
    right.addEventListener('click', function () { setK(S.k + 1); });
    save.addEventListener('click', saveWay);
    S.row.addEventListener('pointerdown', rowDown);
    drawK();
    f.progress(0, S.W + 1);
    f.say('Slide the twig to split ' + S.W + ' acorns into two groups. Find every way. Even 0 counts!');
  }
  function setK(k) { if (busy) return; k = Math.max(0, Math.min(S.W, k)); if (k !== S.k) { S.k = k; GK.sfx.tap(); drawK(); } }
  function drawK() {
    S.cells.forEach(function (c, i) { c.classList.toggle('right', i >= S.k); });
    var c0 = S.cells[0], cw = c0.offsetWidth || 48;
    var pitch = S.cells.length > 1 ? S.cells[1].offsetLeft - c0.offsetLeft : cw + 6;
    S.twig.style.left = (c0.offsetLeft + S.k * pitch - (pitch - cw) / 2 + 3 - 10) + 'px';
    S.eq.innerHTML = '<b class="l">' + S.k + '</b> + <b class="r">' + (S.W - S.k) + '</b> = ' + S.W;
  }
  function rowDown(e) {
    if (busy) return;
    var row = S.row;
    function at(ev) {
      var r = row.getBoundingClientRect(), cw = (r.width - 16) / S.W;
      setK(Math.round((ev.clientX - r.left - 8) / cw));
    }
    at(e);
    function mv(ev) { at(ev); ev.preventDefault(); }
    function up() { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up);
  }
  function saveWay() {
    if (busy) return;
    var k = S.k, n = S.W - k;
    if (S.found[k]) { GK.bad(); samiDo('tilt'); f.say('You already found ' + k + ' and ' + n + '. Slide the twig to a new spot.', 'bad'); return; }
    S.found[k] = true;
    var leaf = S.chart.children[k];
    leaf.textContent = k + ' + ' + n; leaf.classList.add('on');
    var cnt = Object.keys(S.found).length;
    f.progress(cnt, S.W + 1);
    GK.good(leaf); samiDo('jump');
    if (cnt === S.W + 1) {
      busy = true;
      f.say('You found all ' + (S.W + 1) + ' ways to make ' + S.W + '! See the pattern: one side goes up as the other goes down.', 'good');
      addStore(S.W - 2);
      later(nextRound, 2200);
    } else {
      var miss = S.W + 1 - cnt;
      var tip = (!S.found[0] || !S.found[S.W]) && cnt >= S.W - 1 ? ' Try all of them on one side.' : '';
      f.say(k + ' and ' + n + ' make ' + S.W + '! ' + miss + ' more way' + (miss > 1 ? 's' : '') + ' to find.' + tip, 'good');
    }
  }

  /* ---------- Level 3: make 10 ---------- */
  var L3 = [7, 3, 5, 8, 1, 6, 4, 9, 2, 10];
  function tenRound() {
    S.W = 10; S.a = L3[round]; var hide = round >= 5;
    var L = basket('Left basket'), R = basket('Covered basket');
    S.L = L; S.R = R;
    L.nuts.classList.add('gk-nb-frame'); R.nuts.classList.add('gk-nb-frame');
    for (var i = 0; i < 10; i++) {
      L.nuts.appendChild(el('span', { class: 'gk-nb-slot' + (i < S.a && !hide ? ' full' : ''), html: i < S.a && !hide ? nut('') : '' }));
    }
    if (hide) L.box.classList.add('gk-nb-closed');
    L.num.textContent = S.a;
    R.box.classList.add('gk-nb-target', 'gk-nb-lid');
    R.nuts.innerHTML = '<span class="gk-nb-q">?</span>';
    R.num.textContent = '?';
    var parts = el('div', { class: 'gk-nb-parts' }, [L.box, R.box]);
    S.stones = el('div', { class: 'gk-nb-stones', role: 'group', 'aria-label': 'Number stones' });
    for (var n = 0; n <= 10; n++) (function (n) {
      var b = el('button', { type: 'button', class: 'gk-nb-stone', text: String(n), 'aria-label': 'Number ' + n });
      b.addEventListener('pointerdown', function (e) { stoneDown(e, n, b); });
      b.addEventListener('click', function () { if (skipClick) { skipClick = false; return; } pickTen(n, b); });
      S.stones.appendChild(b);
    })(n);
    var w = scene(el('div', { class: 'gk-nb-mid' }, [lines(), parts]));
    f.area.innerHTML = '';
    f.area.appendChild(w);
    f.area.appendChild(S.stones);
    setWhole(10);
    f.progress(round, lv().rounds);
    f.say(hide ? 'The acorns are hiding! One basket has ' + S.a + '. What number makes 10? Drag a stone onto the lid.' : 'Ten spots, ' + S.a + ' are full. How many acorns fill the rest? Drag a stone onto the lid.');
  }
  function stoneDown(e, n, b) {
    if (busy) return;
    var sx = e.clientX, sy = e.clientY, ghost = null;
    function mv(ev) {
      if (!ghost && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) {
        ghost = el('div', { class: 'gk-nb-ghost gk-nb-gstone', text: String(n) });
        document.body.appendChild(ghost);
      }
      if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ev.preventDefault(); }
    }
    function up(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (!ghost) return;
      ghost.remove(); skipClick = true; setTimeout(function () { skipClick = false; }, 50);
      var r = S.R.box.getBoundingClientRect();
      if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top - 20 && ev.clientY <= r.bottom + 10) pickTen(n, b);
      else f.say('Drop the stone on the basket with the lid.');
    }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up);
  }
  function pickTen(n, b) {
    if (busy) return;
    var need = 10 - S.a;
    if (n === need) {
      busy = true; GK.good(b); samiDo('jump');
      S.R.box.classList.remove('gk-nb-lid'); S.L.box.classList.remove('gk-nb-closed');
      S.R.num.textContent = n;
      S.L.nuts.innerHTML = ''; S.R.nuts.innerHTML = '';
      for (var i = 0; i < 10; i++) {
        S.L.nuts.appendChild(el('span', { class: 'gk-nb-slot' + (i < S.a ? ' full' : ''), html: i < S.a ? nut('') : '' }));
        var s = el('span', { class: 'gk-nb-slot' + (i < n ? ' full gk-nb-drop' : ''), html: i < n ? nut('gold') : '' });
        s.style.animationDelay = (i * 70) + 'ms';
        S.R.nuts.appendChild(s);
      }
      f.say(S.a + ' and ' + n + ' make 10!', 'good');
      addStore(1);
      later(nextRound, 1500);
    } else {
      GK.bad(); samiDo('tilt'); GK.flash(b, false);
      var tot = S.a + n;
      f.say(S.a + ' and ' + n + ' make ' + tot + (tot > 10 ? ', more than 10. Try a smaller stone.' : ', not 10 yet. Try a bigger stone.'), 'bad');
    }
  }

  /* ---------- Flow ---------- */
  function playRound() {
    busy = false;
    if (f.level === 'ways') waysRound(); else if (f.level === 'ten') tenRound(); else partRound();
  }
  function nextRound() {
    round++;
    if (round >= lv().rounds) return end();
    playRound();
  }
  function end() {
    gen++; busy = false;
    var t = { part: 'Sami\'s baskets are full!', ways: 'Every way, found!', ten: 'You are a Make 10 champ!' }[f.level];
    var x = { part: 'You filled 8 baskets by finding the missing part. Try All the ways next.', ways: 'You found every way to make 4, 5 and 6. Notice how 2 + 3 and 3 + 2 are both there?', ten: 'You found the partner for every number up to 10. These pairs make adding and subtracting much faster.' }[f.level];
    GK.finish(f, { title: t, text: x, sheet: root.dataset.sheet, onReplay: function () { start(f.level); } });
  }
  function start(key) { gen++; round = 0; S = {}; stored = 0; if (key) f.level = key; playRound(); }

  GK.solve = function () {
    if (busy || !S.whole) return;
    if (f.level === 'part') { S.r = S.W - S.a; drawRight(); checkPart(); }
    else if (f.level === 'ways') { for (var k = 0; k <= S.W; k++) if (!S.found[k]) { S.k = k; drawK(); saveWay(); return; } }
    else { var b = S.stones.children[10 - S.a]; pickTen(10 - S.a, b); }
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 8, onLevel: function (k) { start(k); } });
  start('part');
})();
