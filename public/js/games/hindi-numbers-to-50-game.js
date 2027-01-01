/* Bindu's Bead Bazaar: Hindi numbers 21 to 50 for ages 9 to 10.
   Bindu the baby elephant sells bead garlands at an evening bazaar. Animal customers order
   in Hindi number words. Level 1: build the order with strands of ten and loose beads.
   Level 2: read a garland and drag the right Hindi word tag onto it.
   Level 3: decode a Hindi number, add or take away beads, and tag the new total.
   Every word was checked on 2027-01-01 against the Omniglot Hindi numbers page and the
   asahi-net Hindi numerals table, with the romanized list on the Wikipedia Hindustani
   numerals page for 31 and 44. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = {
    21: ['इक्कीस', 'ikkees'], 22: ['बाईस', 'baees'], 23: ['तेईस', 'teis'], 24: ['चौबीस', 'chaubees'], 25: ['पच्चीस', 'pachchees'],
    26: ['छब्बीस', 'chhabbees'], 27: ['सत्ताईस', 'sattaees'], 28: ['अट्ठाईस', 'atthaees'], 29: ['उनतीस', 'untees'], 30: ['तीस', 'tees'],
    31: ['इकत्तीस', 'ikattees'], 32: ['बत्तीस', 'battees'], 33: ['तैंतीस', 'taintees'], 34: ['चौंतीस', 'chauntees'], 35: ['पैंतीस', 'paintees'],
    36: ['छत्तीस', 'chhattees'], 37: ['सैंतीस', 'saintees'], 38: ['अड़तीस', 'artees'], 39: ['उनतालीस', 'untalees'], 40: ['चालीस', 'chalees'],
    41: ['इकतालीस', 'iktalees'], 42: ['बयालीस', 'bayalees'], 43: ['तैंतालीस', 'taintalees'], 44: ['चवालीस', 'chavalees'], 45: ['पैंतालीस', 'paintalees'],
    46: ['छियालीस', 'chhiyalees'], 47: ['सैंतालीस', 'saintalees'], 48: ['अड़तालीस', 'artalees'], 49: ['उनचास', 'unchaas'], 50: ['पचास', 'pachaas'],
  };
  var DIG = '०१२३४५६७८९';
  var FIRST = { 1: 'इ', 2: 'ब', 3: 'त', 4: 'च', 5: 'प', 6: 'छ', 7: 'स', 8: 'अ' };
  var END = { 2: 'ईस', 3: 'तीस', 4: 'लीस' };
  var DEC = { 2: 'twenties', 3: 'thirties', 4: 'forties' };
  var CUST = [
    { n: 'Goat', c: '#efe3cf', e: 'horn' }, { n: 'Cat', c: '#f6b65c', e: 'tri' }, { n: 'Rabbit', c: '#f3e7f1', e: 'long' },
    { n: 'Owl', c: '#b98b62', e: 'tuft' }, { n: 'Bear', c: '#b07c57', e: 'round' }, { n: 'Fox', c: '#f08a4b', e: 'tri' },
    { n: 'Mouse', c: '#cfd0dd', e: 'round' }, { n: 'Tortoise', c: '#93c77c', e: 'none' },
  ];
  var LEVELS = [
    { key: 'build', label: '1 Build orders' },
    { key: 'tag', label: '2 Tag garlands' },
    { key: 'sum', label: '3 Bazaar sums' },
  ];
  var ROUNDS = 10;
  var f, lv = 'build', rounds, ri, done, sold, tries, busy, strands, ones, cust, wall;
  var scene, slip, bench, wallBox, clueBox;

  function dev(n) { return String(n).replace(/\d/g, function (d) { return DIG[d]; }); }
  function hw(n) { return '<span class="gk-bb-hi" lang="hi">' + W[n][0] + '</span>'; }
  function el(t, a, k) { return GK.el(t, a, k); }
  function describe(m) {
    var o = m % 10, t = Math.floor(m / 10);
    if (o === 0) return W[m][0] + ' is a round ten: ' + m + '.';
    if (o === 9) return W[m][0] + ' starts with उन, so it is one less than ' + (m + 1) + '.';
    return W[m][0] + ' ends in ' + END[t] + ' (the ' + DEC[t] + ') and starts with ' + FIRST[o] + ' (' + o + ' ones).';
  }

  /* ---------- Scene ---------- */
  function custSVG(a) {
    var ears = '';
    if (a.e === 'tri') ears = '<path d="M608 178 L618 128 L648 166Z M692 178 L682 128 L652 166Z" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/><path d="M616 166 L621 142 L636 162Z M684 166 L679 142 L664 162Z" fill="#f7c6c6"/>';
    if (a.e === 'long') ears = '<ellipse cx="628" cy="128" rx="14" ry="44" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/><ellipse cx="672" cy="128" rx="14" ry="44" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/><ellipse cx="628" cy="132" rx="6" ry="30" fill="#f7c6c6"/><ellipse cx="672" cy="132" rx="6" ry="30" fill="#f7c6c6"/>';
    if (a.e === 'round') ears = '<circle cx="606" cy="170" r="20" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/><circle cx="694" cy="170" r="20" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/><circle cx="606" cy="170" r="9" fill="#f7c6c6"/><circle cx="694" cy="170" r="9" fill="#f7c6c6"/>';
    if (a.e === 'horn') ears = '<path d="M626 168 q-6 -34 -26 -40 q14 14 14 42Z M674 168 q6 -34 26 -40 q-14 14 -14 42Z" fill="#d8c3a0" stroke="#5a3b2b" stroke-width="3"/><ellipse cx="596" cy="196" rx="22" ry="9" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/><ellipse cx="704" cy="196" rx="22" ry="9" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/>';
    if (a.e === 'tuft') ears = '<path d="M612 172 L604 136 L636 160Z M688 172 L696 136 L664 160Z" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/>';
    var face = a.e === 'tuft'
      ? '<circle cx="630" cy="204" r="17" fill="#fff8e6" stroke="#5a3b2b" stroke-width="2"/><circle cx="670" cy="204" r="17" fill="#fff8e6" stroke="#5a3b2b" stroke-width="2"/><path d="M650 216 l-7 8 h14z" fill="#f2a93b"/>'
      : '<circle cx="676" cy="226" r="9" fill="#f7a9a9" opacity=".7"/><circle cx="624" cy="226" r="9" fill="#f7a9a9" opacity=".7"/><ellipse cx="650" cy="220" rx="7" ry="5" fill="#5a3b2b"/><path class="gk-bb-mouth" d="M638 232 q12 12 24 0" fill="none" stroke="#5a3b2b" stroke-width="3" stroke-linecap="round"/>';
    return '<g class="gk-bb-cust">' +
      '<ellipse cx="650" cy="330" rx="70" ry="66" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/>' + ears +
      '<circle cx="650" cy="206" r="56" fill="' + a.c + '" stroke="#5a3b2b" stroke-width="3"/>' + face +
      '<g class="gk-bb-eyes"><circle cx="630" cy="203" r="6" fill="#2b2233"/><circle cx="670" cy="203" r="6" fill="#2b2233"/><circle cx="632" cy="201" r="2" fill="#fff"/><circle cx="672" cy="201" r="2" fill="#fff"/></g>' +
      '<g class="gk-bb-huh"><circle cx="718" cy="140" r="18" fill="#fff" stroke="#5a3b2b" stroke-width="2"/><text x="718" y="148" text-anchor="middle" font-size="24" font-weight="700" fill="#6a4bb0">?</text></g>' +
      '</g>';
  }
  function sceneSVG() {
    var lan = '', i;
    for (i = 0; i < ROUNDS; i++) {
      var x = 60 + i * 76, y = 30 + Math.round(Math.sin((i + .5) / ROUNDS * Math.PI) * 16);
      lan += '<g class="gk-bb-lan" data-i="' + i + '"><line x1="' + x + '" y1="' + (y - 14) + '" x2="' + x + '" y2="' + (y - 4) + '" stroke="#5a3b2b" stroke-width="2"/>' +
        '<circle class="gk-bb-glow" cx="' + x + '" cy="' + (y + 12) + '" r="26"/>' +
        '<rect x="' + (x - 7) + '" y="' + (y - 6) + '" width="14" height="5" rx="2" fill="#7a4f2f"/>' +
        '<ellipse class="gk-bb-lbody" cx="' + x + '" cy="' + (y + 12) + '" rx="15" ry="18"/>' +
        '<path d="M' + (x - 9) + ' ' + (y + 2) + ' q9 10 0 22 M' + (x + 9) + ' ' + (y + 2) + ' q-9 10 0 22" stroke="#7a4f2f" stroke-width="1.5" fill="none" opacity=".5"/>' +
        '<rect x="' + (x - 6) + '" y="' + (y + 29) + '" width="12" height="4" rx="2" fill="#7a4f2f"/></g>';
    }
    var stars = '';
    [[90, 80], [210, 66], [330, 92], [470, 70], [560, 96], [700, 74], [760, 110], [40, 120]].forEach(function (p) {
      stars += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2" fill="#fff6c9" class="gk-bb-star"/>';
    });
    var aw = '';
    for (i = 0; i < 10; i++) aw += '<path d="M' + (i * 80) + ' 104 h80 v26 q-20 18 -40 0 q-20 18 -40 0z" fill="' + (i % 2 ? '#fff4e3' : '#e0475b') + '"/>';
    return '<svg viewBox="0 0 800 440" role="img" aria-label="Bindu the elephant at her bead stall, with a customer and a string of lanterns">' +
      '<defs><linearGradient id="bbsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a6b"/><stop offset=".6" stop-color="#a1528f"/><stop offset="1" stop-color="#f29a6b"/></linearGradient></defs>' +
      '<rect width="800" height="440" fill="url(#bbsky)"/>' + stars +
      '<path d="M0 300 v-60 h40 v-30 l30 -20 l30 20 v30 h50 v-50 h60 v50 h70 l40 -40 l40 40 h60 v-24 h80 v24 h60 l30 -26 l30 26 h70 v-44 h60 v104z" fill="#5a3a7a" opacity=".55"/>' +
      '<path d="M0 22 Q400 62 800 22" stroke="#5a3b2b" stroke-width="2" fill="none"/>' + lan +
      '<rect x="0" y="96" width="800" height="12" fill="#b23a4c"/>' + aw +
      '<rect x="14" y="120" width="16" height="220" fill="#8f5a2c"/><rect x="770" y="120" width="16" height="220" fill="#8f5a2c"/>' +
      /* Bindu */
      '<g class="gk-bb-bindu"><ellipse cx="150" cy="318" rx="82" ry="62" fill="#9fabbd" stroke="#4f5870" stroke-width="3"/>' +
      '<ellipse cx="88" cy="214" rx="50" ry="58" fill="#95a2b6" stroke="#4f5870" stroke-width="3"/><ellipse cx="90" cy="216" rx="32" ry="40" fill="#f4b9cb"/>' +
      '<ellipse cx="212" cy="214" rx="50" ry="58" fill="#95a2b6" stroke="#4f5870" stroke-width="3"/><ellipse cx="210" cy="216" rx="32" ry="40" fill="#f4b9cb"/>' +
      '<circle cx="150" cy="212" r="60" fill="#a9b5c6" stroke="#4f5870" stroke-width="3"/>' +
      '<path class="gk-bb-trunk gk-bb-tdown" d="M150 240 C150 280 136 300 152 322" stroke="#4f5870" stroke-width="26" fill="none" stroke-linecap="round"/>' +
      '<path class="gk-bb-trunk gk-bb-tup" d="M150 240 C150 200 124 170 100 164" stroke="#4f5870" stroke-width="26" fill="none" stroke-linecap="round"/>' +
      '<path class="gk-bb-trunk gk-bb-tdown" d="M150 240 C150 280 136 300 152 322" stroke="#a9b5c6" stroke-width="20" fill="none" stroke-linecap="round"/>' +
      '<path class="gk-bb-trunk gk-bb-tup" d="M150 240 C150 200 124 170 100 164" stroke="#a9b5c6" stroke-width="20" fill="none" stroke-linecap="round"/>' +
      '<g class="gk-bb-eyes"><ellipse cx="128" cy="202" rx="7" ry="9" fill="#2b2233"/><ellipse cx="172" cy="202" rx="7" ry="9" fill="#2b2233"/><circle cx="130" cy="199" r="2.5" fill="#fff"/><circle cx="174" cy="199" r="2.5" fill="#fff"/></g>' +
      '<circle cx="114" cy="228" r="9" fill="#f59ab3" opacity=".6"/><circle cx="186" cy="228" r="9" fill="#f59ab3" opacity=".6"/>' +
      '<g transform="translate(186 158)"><circle r="8" cx="0" cy="-10" fill="#ffd166"/><circle r="8" cx="10" cy="0" fill="#ffd166"/><circle r="8" cx="0" cy="10" fill="#ffd166"/><circle r="8" cx="-10" cy="0" fill="#ffd166"/><circle r="6" fill="#ef476f"/></g>' +
      '</g>' +
      /* rack */
      '<rect x="300" y="142" width="220" height="12" rx="6" fill="#8f5a2c"/><rect x="304" y="150" width="10" height="180" fill="#8f5a2c"/><rect x="506" y="150" width="10" height="180" fill="#8f5a2c"/>' +
      '<g class="gk-bb-beads"></g>' +
      '<g class="gk-bb-custwrap"></g>' +
      /* counter */
      '<rect x="0" y="330" width="800" height="110" fill="#c07f45"/><rect x="0" y="326" width="800" height="12" fill="#8f5a2c"/>' +
      '<path d="M0 372 H800 M0 406 H800" stroke="#a66a36" stroke-width="3"/>' +
      '<g transform="translate(330 350)"><rect width="160" height="66" rx="14" fill="#fff4e3" stroke="#8f5a2c" stroke-width="4"/><text class="gk-bb-count" x="80" y="45" text-anchor="middle" font-size="34" font-weight="700" fill="#6a2f4a">?</text></g>' +
      '</svg>';
  }
  function drawBeads(n, show) {
    var g = scene.querySelector('.gk-bb-beads'), s = '', t = Math.floor(n / 10), o = n % 10, i, j, x;
    var cols = ['#ef476f', '#ffb020'];
    for (i = 0; i < t; i++) {
      x = 330 + i * 32;
      s += '<line x1="' + x + '" y1="154" x2="' + x + '" y2="316" stroke="#5a3b2b" stroke-width="2"/>';
      for (j = 0; j < 10; j++) s += '<circle cx="' + x + '" cy="' + (166 + j * 15.5) + '" r="7.5" fill="' + cols[j < 5 ? 0 : 1] + '" stroke="#5a3b2b" stroke-width="1.5"/>';
    }
    if (o) {
      x = 330 + t * 32 + 6;
      s += '<line x1="' + x + '" y1="154" x2="' + x + '" y2="' + (158 + o * 15.5) + '" stroke="#5a3b2b" stroke-width="2"/>';
      for (j = 0; j < o; j++) s += '<circle class="gk-bb-one" cx="' + x + '" cy="' + (166 + j * 15.5) + '" r="7.5" fill="#2ec4b6" stroke="#1f5f59" stroke-width="1.5"/>';
    }
    g.innerHTML = s;
    scene.querySelector('.gk-bb-count').textContent = show ? (n ? dev(n) + ' · ' + n : '०') : '?';
  }
  function react(who, cls, ms) {
    var g = scene.querySelector(who); if (!g) return;
    g.classList.remove(cls); void g.getBoundingClientRect(); g.classList.add(cls);
    setTimeout(function () { g.classList.remove(cls); }, ms || 900);
  }
  function newCustomer() {
    cust = CUST[(ri + rounds.length * LEVELS.map(function (l) { return l.key; }).indexOf(lv)) % CUST.length];
    var w = scene.querySelector('.gk-bb-custwrap');
    w.innerHTML = custSVG(cust);
    if (!REDUCED) react('.gk-bb-cust', 'gk-bb-in', 700);
  }
  function lightLanterns() {
    scene.querySelectorAll('.gk-bb-lan').forEach(function (l, i) { l.classList.toggle('on', i < done); });
  }

  /* ---------- Drag or tap ---------- */
  function dragger(btn, act) {
    var st = null, moved = false, ghost = null, skip = false;
    function inScene(e) { var r = scene.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom + 30; }
    function end() { if (ghost) ghost.remove(); ghost = null; st = null; scene.classList.remove('gk-bb-over'); }
    btn.addEventListener('pointerdown', function (e) { if (busy || btn.disabled) return; st = { x: e.clientX, y: e.clientY }; moved = false; try { btn.setPointerCapture(e.pointerId); } catch (x) {} });
    btn.addEventListener('pointermove', function (e) {
      if (!st) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!moved && dx * dx + dy * dy > 64) { moved = true; ghost = btn.cloneNode(true); ghost.classList.add('gk-bb-ghost'); ghost.removeAttribute('id'); document.body.appendChild(ghost); }
      if (moved) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; scene.classList.toggle('gk-bb-over', inScene(e)); }
    });
    btn.addEventListener('pointerup', function (e) {
      if (!st) return;
      var was = moved, hit = moved && inScene(e); end();
      if (was) { skip = true; setTimeout(function () { skip = false; }, 80); if (hit) act(); }
    });
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('click', function () { if (skip || busy || btn.disabled) return; act(); });
  }

  /* ---------- Rounds ---------- */
  function makeRounds() {
    var a = [], i, s, k, r, plus;
    if (lv === 'build') { for (i = 21; i <= 30; i++) a.push({ n: i }); return GK.shuffle(a); }
    if (lv === 'tag') {
      var pool = []; for (i = 31; i <= 50; i++) if (i !== 39 && i !== 49) pool.push(i);
      return GK.shuffle([39, 49].concat(GK.shuffle(pool).slice(0, 8))).map(function (n) { return { n: n }; });
    }
    for (i = 0; i < ROUNDS; i++) {
      plus = i % 2 === 0;
      do { s = GK.rand(21, 40); k = GK.rand(2, 9); r = plus ? s + k : s - k; } while (r < 21 || r > 50 || (i < 6 && Math.floor(r / 10) === Math.floor(s / 10)) || a.some(function (x) { return x.s === s; }));
      a.push({ n: r, s: s, k: k, plus: plus });
    }
    return GK.shuffle(a);
  }
  function options(n) {
    var c = [], out = [n];
    [n + 10, n - 10, n + 1, n - 1, n + 11, n - 9].forEach(function (m) { if (W[m] && c.indexOf(m) < 0) c.push(m); });
    c = GK.shuffle(c.slice(0, 4));
    while (out.length < 4 && c.length) out.push(c.shift());
    while (out.length < 4) { var m = GK.rand(21, 50); if (out.indexOf(m) < 0) out.push(m); }
    return GK.shuffle(out);
  }

  function start(key) {
    lv = key || lv; rounds = makeRounds(); ri = 0; done = 0; sold = 0; wall = [];
    f.area.innerHTML = '';
    var box = el('div', { class: 'gk-bb' });
    scene = el('div', { class: 'gk-bb-scene' }); scene.innerHTML = sceneSVG();
    slip = el('div', { class: 'gk-bb-slip' });
    bench = el('div', { class: 'gk-bb-bench' });
    var clueBtn = el('button', { type: 'button', class: 'gk-bb-cluebtn', 'aria-expanded': 'false', text: '🔎 Bindu\'s clue card' });
    clueBox = el('div', { class: 'gk-bb-clue', hidden: 'hidden' });
    clueBox.innerHTML = '<p><b>The ending tells the tens.</b> <span>…<span class="gk-bb-hi" lang="hi">ईस</span> = 21 to 28</span> <span>…<span class="gk-bb-hi" lang="hi">तीस</span> = 31 to 38</span> <span>…<span class="gk-bb-hi" lang="hi">लीस</span> = 41 to 48</span></p>' +
      '<p><b>The first letter tells the ones.</b> ' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (d) { return '<span><span class="gk-bb-hi" lang="hi">' + FIRST[d] + '</span> = ' + d + '</span>'; }).join(' ') + '</p>' +
      '<p><b><span class="gk-bb-hi" lang="hi">उन</span> at the start means one less than the next ten.</b> <span>' + hw(29) + ' 29</span> <span>' + hw(39) + ' 39</span> <span>' + hw(49) + ' 49</span></p>' +
      '<p><b>Round tens.</b> <span>' + hw(30) + ' 30</span> <span>' + hw(40) + ' 40</span> <span>' + hw(50) + ' 50</span></p>';
    clueBtn.addEventListener('click', function () {
      GK.sfx.flip(); var open = clueBox.hasAttribute('hidden');
      if (open) clueBox.removeAttribute('hidden'); else clueBox.setAttribute('hidden', 'hidden');
      clueBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    wallBox = el('div', { class: 'gk-bb-wall', 'aria-label': 'Words you have sold today' });
    box.appendChild(scene); box.appendChild(slip); box.appendChild(bench); box.appendChild(clueBtn); box.appendChild(clueBox); box.appendChild(wallBox);
    f.area.appendChild(box);
    lightLanterns();
    f.say(lv === 'build' ? 'Welcome to Bindu\'s Bead Bazaar! Read the Hindi order and build that many beads.' : lv === 'tag' ? 'Bindu made the garlands. Count the beads and drag the right Hindi word tag onto each one.' : 'Bazaar sums! Work out the Hindi number, add or take away, then tag the new total.');
    round();
  }

  function round() {
    busy = false; tries = 0; strands = 0; ones = 0;
    f.progress(done, ROUNDS);
    var R = rounds[ri];
    newCustomer();
    bench.innerHTML = '';
    if (lv === 'build') {
      drawBeads(0, true);
      slip.innerHTML = '<span class="gk-bb-who">' + cust.n + ' orders</span>' + hw(R.n) + '<span class="gk-bb-say">say: ' + W[R.n][1] + '</span><span class="gk-bb-ask">Build this many beads, then give the garland.</span>';
      var s10 = el('button', { type: 'button', class: 'gk-bb-bin', 'aria-label': 'Add a strand of 10 beads' });
      s10.innerHTML = '<svg viewBox="0 0 30 110" aria-hidden="true"><line x1="15" y1="2" x2="15" y2="108" stroke="#5a3b2b" stroke-width="2"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) { return '<circle cx="15" cy="' + (8 + j * 10.5) + '" r="5" fill="' + (j < 5 ? '#ef476f' : '#ffb020') + '"/>'; }).join('') + '</svg><span>Strand of 10</span>';
      var s1 = el('button', { type: 'button', class: 'gk-bb-bin', 'aria-label': 'Add 1 bead' });
      s1.innerHTML = '<svg viewBox="0 0 30 110" aria-hidden="true"><circle cx="15" cy="55" r="10" fill="#2ec4b6" stroke="#1f5f59" stroke-width="2"/></svg><span>1 bead</span>';
      var off = el('button', { type: 'button', class: 'gk-bb-small', text: '↩ Take one off' });
      var give = el('button', { type: 'button', class: 'gk-bb-give', text: 'Give the garland 🎁' });
      dragger(s10, function () { add(10); });
      dragger(s1, function () { add(1); });
      off.addEventListener('click', function () {
        if (busy) return;
        if (ones) ones--; else if (strands) strands--; else return;
        GK.sfx.tap(); drawBeads(strands * 10 + ones, true);
      });
      give.addEventListener('click', checkBuild);
      bench.appendChild(el('p', { class: 'gk-bb-tip', text: 'Drag or tap to add beads' }));
      bench.appendChild(s10); bench.appendChild(s1);
      bench.appendChild(el('div', { class: 'gk-bb-col' }, [off, give]));
    } else {
      drawBeads(lv === 'tag' ? R.n : 0, false);
      if (lv === 'tag') slip.innerHTML = '<span class="gk-bb-who">' + cust.n + ' wants this garland</span><span class="gk-bb-ask">Count the strands and loose beads. Which Hindi word tag fits?</span>';
      else slip.innerHTML = '<span class="gk-bb-who">' + cust.n + '\'s sum</span><span class="gk-bb-ask">' + cust.n + ' has ' + hw(R.s) + ' beads ' + (R.plus ? 'and buys <b>' + R.k + ' more</b>.' : 'and gives <b>' + R.k + '</b> to a friend.') + ' How many beads now? Tag the new total.</span>';
      bench.appendChild(el('p', { class: 'gk-bb-tip', text: 'Drag a tag onto the stall, or tap it' }));
      var row = el('div', { class: 'gk-bb-tags' });
      options(R.n).forEach(function (m) {
        var b = el('button', { type: 'button', class: 'gk-bb-tag', 'data-n': String(m), lang: 'hi' });
        b.textContent = W[m][0];
        dragger(b, function () { checkTag(b, m); });
        row.appendChild(b);
      });
      bench.appendChild(row);
    }
  }

  function add(v) {
    if (busy) return;
    var n = strands * 10 + ones;
    if (n + v > 50) { GK.bad(); f.say('Bindu\'s rack holds 50 beads at most. Take some off first.', 'no'); return; }
    if (v === 10) { strands++; GK.sfx.note(); }
    else {
      ones++; GK.sfx.count(ones);
      if (ones === 10) { ones = 0; strands++; f.say('Ten loose beads! Bindu ties them into one strand of 10.', 'ok'); }
    }
    drawBeads(strands * 10 + ones, true);
    react('.gk-bb-beads', 'gk-bb-jig', 400);
  }

  function checkBuild() {
    if (busy) return;
    var R = rounds[ri], n = strands * 10 + ones;
    if (n === R.n) return win(null);
    tries++; GK.bad(); react('.gk-bb-cust', 'gk-bb-puzzle'); react('.gk-bb-bindu', 'gk-bb-tilt');
    if (tries >= 2) { f.say(W[R.n][0] + ' is ' + R.n + '. Build ' + Math.floor(R.n / 10) + ' strands and ' + R.n % 10 + ' loose beads.', 'no'); return; }
    var t = Math.floor(R.n / 10), o = R.n % 10;
    if (o === 0) f.say('You have ' + n + '. ' + W[R.n][0] + ' is a round ten. Find it on the clue card.', 'no');
    else if (o === 9) f.say('You have ' + n + '. This word starts with उन, one less than the next ten. Check the clue card.', 'no');
    else if (Math.floor(n / 10) !== t) f.say('You have ' + n + '. Look at the ending, ' + END[t] + '. It tells you the tens.', 'no');
    else f.say('The tens are right! Now look at the first letter, ' + FIRST[o] + '. It tells you the ones.', 'no');
  }

  function checkTag(b, m) {
    if (busy || b.disabled) return;
    var R = rounds[ri];
    if (m === R.n) return win(b);
    tries++; GK.bad(); GK.flash(b, false); b.disabled = true;
    react('.gk-bb-cust', 'gk-bb-puzzle'); react('.gk-bb-bindu', 'gk-bb-tilt');
    if (lv === 'tag') {
      f.say(tries >= 2 ? 'Hint: the garland has ' + Math.floor(R.n / 10) + ' strands of 10 and ' + R.n % 10 + ' loose beads, so it is ' + R.n + '. ' + describe(m) : 'Not that one. ' + describe(m) + ' Count the garland again.', 'no');
    } else {
      f.say(tries >= 2 ? W[R.s][0] + ' is ' + R.s + ', and ' + R.s + (R.plus ? ' + ' : ' - ') + R.k + ' = ' + R.n + '. Find the tag for ' + R.n + '.' : 'Not quite. Step 1: what number is ' + W[R.s][0] + '? Step 2: ' + (R.plus ? 'add ' : 'take away ') + R.k + '. ' + describe(m), 'no');
    }
  }

  function win(btn) {
    busy = true;
    var R = rounds[ri];
    if (btn) { GK.flash(btn, true); GK.good(btn); btn.classList.add('gk-bb-placed'); drawBeads(R.n, true); }
    else GK.good(bench.querySelector('.gk-bb-give'));
    if (btn) scene.querySelector('.gk-bb-count').textContent = dev(R.n) + ' · ' + R.n;
    done++; sold += R.n;
    react('.gk-bb-bindu', 'gk-bb-cheer', 1200); react('.gk-bb-cust', 'gk-bb-hop', 1000);
    f.progress(done, ROUNDS); lightLanterns();
    var extra = lv === 'sum' ? ' ' + R.s + (R.plus ? ' + ' : ' - ') + R.k + ' = ' + R.n + '.' : '';
    f.say('Yes! ' + W[R.n][0] + ' (' + W[R.n][1] + ') is ' + R.n + '.' + extra + ' A lantern lights up!', 'ok');
    wall.push(R.n);
    var chip = el('span', { class: 'gk-bb-chip' }); chip.innerHTML = '<b>' + R.n + '</b> ' + hw(R.n) + ' <i>' + dev(R.n) + '</i>';
    wallBox.appendChild(chip);
    setTimeout(function () { react('.gk-bb-beads', 'gk-bb-sold', 800); }, 500);
    setTimeout(function () {
      ri++;
      if (ri >= rounds.length) return end();
      round();
    }, REDUCED ? 900 : 1500);
  }

  function end() {
    var next = lv === 'build' ? ' Next, try level 2 and tag the garlands.' : lv === 'tag' ? ' Ready for level 3, the bazaar sums?' : ' You can read every Hindi number from 21 to 50!';
    GK.finish(f, {
      title: 'The bazaar is glowing!',
      text: 'You lit all 10 lanterns and sold ' + sold + ' beads at Bindu\'s stall.' + next,
      sheet: root.dataset.sheet,
      onReplay: function () { start(lv); },
    });
    var e = f.area.querySelector('.gk-end'); if (!e) return;
    var lan = '<svg class="gk-bb-endlan" viewBox="0 0 400 60" aria-hidden="true"><path d="M0 8 Q200 30 400 8" stroke="#5a3b2b" stroke-width="2" fill="none"/>';
    for (var i = 0; i < ROUNDS; i++) lan += '<circle cx="' + (20 + i * 40) + '" cy="' + (30 + Math.round(Math.sin((i + .5) / ROUNDS * Math.PI) * 8)) + '" r="16" fill="#ffd166" opacity=".35"/><ellipse cx="' + (20 + i * 40) + '" cy="' + (30 + Math.round(Math.sin((i + .5) / ROUNDS * Math.PI) * 8)) + '" rx="10" ry="12" fill="' + (i % 2 ? '#ffb703' : '#ff7b54') + '"/>';
    var box = el('div', { class: 'gk-bb-endwall' }); box.innerHTML = lan + '</svg>';
    wall.slice().sort(function (a, b) { return a - b; }).forEach(function (n) { var c = el('span', { class: 'gk-bb-chip' }); c.innerHTML = '<b>' + n + '</b> ' + hw(n); box.appendChild(c); });
    e.insertBefore(box, e.querySelector('button'));
  }

  GK.solve = function () {
    if (!rounds || ri >= rounds.length || busy) return;
    if (!document.querySelector('.gk-bb')) return;
    var R = rounds[ri];
    if (lv === 'build') { strands = Math.floor(R.n / 10); ones = R.n % 10; drawBeads(R.n, true); checkBuild(); return; }
    var b = bench.querySelector('.gk-bb-tag[data-n="' + R.n + '"]');
    if (b) checkTag(b, R.n);
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: function (k) { start(k); } });
  start('build');
})();
