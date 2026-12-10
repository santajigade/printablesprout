/* Bubble Bath Take Away: a first subtraction game for ages 3 to 5.
   Hugo the hippo is in the bath. Pop exactly the number of bubbles he asks for,
   then count the bubbles that are left. Each finished round puts a new bath toy
   on the tub. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'pop', label: '1 Pop and count', rounds: 8 },
    { key: 'left', label: '2 How many left?', rounds: 8 },
    { key: 'ten', label: '3 Take away to 10', rounds: 8 },
  ];
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  var MINUS = '−';
  var lv = LEVELS[0], round = 0, f, st = null, idleT = null, busy = false, lastKey = '';

  /* ---------- Art ---------- */
  var TOYS = [
    '<path d="M-14 2 q0 -14 14 -14 q8 0 10 6 l8 -2 l-4 7 q2 10 -10 14 h-12 q-8 0 -6 -11Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2"/><circle cx="2" cy="-6" r="2" fill="#222"/>',
    '<path d="M-16 0 h32 l-6 10 h-20Z" fill="#e94f37" stroke="#b5321e" stroke-width="2"/><path d="M0 0 v-20 l12 12 h-12" fill="#fff" stroke="#9aa" stroke-width="2"/>',
    '<path d="M-14 0 q12 -14 24 0 q-12 14 -24 0Z M10 0 l8 -7 v14Z" fill="#3fa7d6" stroke="#2179a8" stroke-width="2"/><circle cx="-6" cy="-2" r="2" fill="#222"/>',
    '<path d="M0 -14 l4 9 l10 1 l-8 7 l3 10 l-9 -5 l-9 5 l3 -10 l-8 -7 l10 -1Z" fill="#ffb347" stroke="#e08a1e" stroke-width="2"/>',
    '<rect x="-14" y="-9" width="28" height="18" rx="5" fill="#9be15d" stroke="#5fa82e" stroke-width="2"/><circle cx="-6" cy="-2" r="2.4" fill="#5fa82e"/><circle cx="5" cy="3" r="2" fill="#5fa82e"/><circle cx="7" cy="-4" r="1.6" fill="#5fa82e"/>',
    '<circle r="12" fill="#fff" stroke="#e94f87" stroke-width="2"/><path d="M-12 0 h24 M0 -12 q8 12 0 24" stroke="#e94f87" stroke-width="2.5" fill="none"/>',
    '<path d="M-16 4 q0 -16 16 -16 q14 0 16 12 l6 -4 v12 l-6 -3 q-4 8 -16 8 q-16 0 -16 -9Z" fill="#7b6cf6" stroke="#4f43c0" stroke-width="2"/><circle cx="-6" cy="-3" r="2" fill="#222"/><path d="M-2 -12 q-2 -8 4 -10 M2 -12 q4 -6 8 -4" stroke="#7fd3ff" stroke-width="2" fill="none"/>',
    '<path d="M-14 6 q-2 -20 14 -20 q16 0 14 20Z" fill="#ffc6d9" stroke="#e48aa8" stroke-width="2"/><path d="M-8 6 l2 -16 M0 6 v-19 M8 6 l-2 -16" stroke="#e48aa8" stroke-width="2"/>',
  ];
  function scene() {
    var toys = '';
    for (var i = 0; i < 8; i++) toys += '<g class="gk-bb-toy" data-i="' + i + '" transform="translate(' + (78 + i * 35) + ' 196)"><g class="gk-bb-toyin">' + TOYS[i] + '</g></g>';
    var tiles = '';
    for (var x = 0; x < 400; x += 40) for (var y = 0; y < 190; y += 40) tiles += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="36" height="36" rx="6" fill="' + (((x + y) / 40) % 2 ? '#d8f1f7' : '#e7f7fb') + '"/>';
    return '<svg viewBox="0 0 400 300" class="gk-bb-svg" role="img" aria-label="Hugo the hippo sits in a bubble bath in a tiled bathroom">' +
      '<defs><linearGradient id="gk-bb-tub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe9f2"/></linearGradient></defs>' +
      '<rect width="400" height="300" fill="#c7eaf2"/>' + tiles +
      '<rect y="214" width="400" height="86" fill="#f6d7a7"/><path d="M0 214 H400" stroke="#e5b97a" stroke-width="4"/>' +
      // window with a little sun
      '<rect x="300" y="18" width="78" height="62" rx="10" fill="#fff6c8" stroke="#8ccbe0" stroke-width="5"/><path d="M339 18 v62 M300 49 h78" stroke="#8ccbe0" stroke-width="4"/><circle cx="320" cy="36" r="9" fill="#ffd23f"/>' +
      // towel on a hook
      '<circle cx="34" cy="26" r="5" fill="#9aa"/><path d="M18 30 h32 v56 q-16 8 -32 0Z" fill="#ff9fb8"/><path d="M18 74 h32" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/>' +
      // Hugo, behind the tub rim
      '<g class="gk-bb-hugo"><g class="gk-bb-hugob">' +
      '<ellipse cx="200" cy="196" rx="62" ry="40" fill="#9d8fe0"/>' +
      '<circle cx="160" cy="132" r="12" fill="#9d8fe0"/><circle cx="160" cy="132" r="6" fill="#f3a6c4"/><circle cx="240" cy="132" r="12" fill="#9d8fe0"/><circle cx="240" cy="132" r="6" fill="#f3a6c4"/>' +
      '<ellipse cx="200" cy="160" rx="48" ry="36" fill="#a99cea"/>' +
      '<g class="gk-bb-eyes"><circle cx="180" cy="148" r="8" fill="#fff"/><circle cx="220" cy="148" r="8" fill="#fff"/><circle class="gk-bb-pup" cx="181" cy="149" r="4.6" fill="#2a2440"/><circle class="gk-bb-pup" cx="221" cy="149" r="4.6" fill="#2a2440"/><circle cx="183" cy="147" r="1.6" fill="#fff"/><circle cx="223" cy="147" r="1.6" fill="#fff"/></g>' +
      '<g class="gk-bb-shut" opacity="0"><path d="M172 149 q8 6 16 0 M212 149 q8 6 16 0" stroke="#2a2440" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
      '<ellipse cx="200" cy="180" rx="38" ry="22" fill="#c4b9f5"/><ellipse cx="188" cy="174" rx="4" ry="5" fill="#6a5cb0"/><ellipse cx="212" cy="174" rx="4" ry="5" fill="#6a5cb0"/>' +
      '<path class="gk-bb-mouth" d="M186 188 q14 10 28 0" stroke="#5a4aa0" stroke-width="3" fill="#ff8fab" stroke-linecap="round"/>' +
      '<circle cx="166" cy="170" r="7" fill="#f6a5c8" opacity=".75"/><circle cx="234" cy="170" r="7" fill="#f6a5c8" opacity=".75"/>' +
      '<g fill="#fff"><circle cx="190" cy="124" r="9"/><circle cx="202" cy="118" r="11"/><circle cx="214" cy="125" r="8"/></g>' +
      '</g><g class="gk-bb-zz" opacity="0"><text x="248" y="120" font-size="20" font-weight="800" fill="#6a5cb0">z</text><text x="262" y="102" font-size="15" font-weight="800" fill="#6a5cb0">z</text></g></g>' +
      // tub
      '<path d="M40 190 H360 Q356 262 300 270 H100 Q44 262 40 190Z" fill="url(#gk-bb-tub)" stroke="#8fb3cc" stroke-width="4"/>' +
      '<path d="M92 270 l-8 18 M308 270 l8 18" stroke="#c9a24a" stroke-width="8" stroke-linecap="round"/>' +
      '<g fill="#fff" stroke="#cfe4f0" stroke-width="2"><circle cx="58" cy="188" r="14"/><circle cx="80" cy="182" r="17"/><circle cx="106" cy="186" r="14"/><circle cx="292" cy="186" r="14"/><circle cx="318" cy="181" r="17"/><circle cx="342" cy="188" r="14"/></g>' +
      '<g class="gk-bb-hands"><ellipse cx="146" cy="192" rx="16" ry="10" fill="#9d8fe0"/><ellipse cx="254" cy="192" rx="16" ry="10" fill="#9d8fe0"/></g>' +
      '<rect x="40" y="188" width="320" height="8" rx="4" fill="#fff" stroke="#8fb3cc" stroke-width="3"/>' +
      toys +
      '<g class="gk-bb-sign" transform="translate(158 206)"><rect x="0" y="0" width="84" height="58" rx="14" fill="#fff" stroke="#ff7aa2" stroke-width="4"/><text class="gk-bb-signt" x="42" y="23" text-anchor="middle" font-size="17" font-weight="800" fill="#d63a6f">Pop</text><text class="gk-bb-signn" x="42" y="50" text-anchor="middle" font-size="26" font-weight="800" fill="#3a2a5a"></text></g>' +
      '</svg>';
  }

  /* ---------- Hugo moods ---------- */
  function mood(m) {
    var h = f.area.querySelector('.gk-bb-hugo'); if (!h) return;
    h.classList.remove('cheer', 'think', 'sleep', 'giggle'); void h.getBBox();
    if (m) h.classList.add(m);
  }
  function wake() {
    clearTimeout(idleT);
    var h = f.area.querySelector('.gk-bb-hugo');
    if (h && h.classList.contains('sleep')) mood('');
    idleT = setTimeout(function () {
      if (!st || busy) return;
      mood('sleep');
      f.say('Hugo is having a little nap. Tap a bubble to wake him!');
      var b = f.area.querySelector('.gk-bb-bub:not(.gone):not(.lock)');
      if (b && st.phase === 'pop') b.classList.add('gk-bb-hint');
    }, 12000);
  }

  /* ---------- Rounds ---------- */
  function makeRound() {
    var total, take, key, tries = 0;
    do {
      if (lv.key === 'pop') { take = GK.rand(1, 5); total = Math.min(6, take + GK.rand(1, 3)); }
      else if (lv.key === 'left') { total = GK.rand(3, 6); take = GK.rand(1, total - 1); }
      else { total = GK.rand(6, 10); take = GK.rand(2, total - 1); }
      key = total + '-' + take;
    } while (key === lastKey && ++tries < 10);
    lastKey = key;
    return { total: total, take: take, popped: 0, phase: 'pop', miss: 0 };
  }

  function layout(n) {
    var rows = n > 5 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n], out = [];
    rows.forEach(function (c, r) {
      for (var i = 0; i < c; i++) {
        var x = (i + .5) / c * 100, y = rows.length > 1 ? (r ? 40 : 15) : 24;
        out.push({ x: Math.min(90, Math.max(10, x + (c > 4 ? 0 : GK.rand(-3, 3)))), y: y + GK.rand(-2, 2) });
      }
    });
    return out;
  }

  function start(key) {
    lv = LEVELS.filter(function (l) { return l.key === key; })[0] || LEVELS[0];
    round = 0; busy = false; f.progress(0, lv.rounds);
    f.area.innerHTML = '';
    var stage = GK.el('div', { class: 'gk-bb-stage' });
    stage.innerHTML = scene();
    var layer = GK.el('div', { class: 'gk-bb-layer' });
    stage.appendChild(layer);
    f.area.appendChild(stage);
    f.area.appendChild(GK.el('p', { class: 'gk-bb-sum', 'aria-live': 'polite' }));
    f.area.appendChild(GK.el('div', { class: 'gk-bb-picks' }));
    next();
  }

  function next() {
    st = makeRound(); busy = false;
    var layer = f.area.querySelector('.gk-bb-layer'); layer.innerHTML = '';
    f.area.querySelector('.gk-bb-picks').innerHTML = '';
    var sum = f.area.querySelector('.gk-bb-sum');
    sum.textContent = lv.key === 'ten' ? st.total + ' ' + MINUS + ' ' + st.take + ' = ?' : '';
    sum.className = 'gk-bb-sum' + (lv.key === 'ten' ? ' on' : '');
    f.area.querySelector('.gk-bb-signt').textContent = 'Pop';
    f.area.querySelector('.gk-bb-signn').textContent = st.take;
    layout(st.total).forEach(function (p, i) {
      var b = GK.el('button', { type: 'button', class: 'gk-bb-bub', 'aria-label': 'Bubble ' + (i + 1) });
      b.style.left = p.x + '%'; b.style.top = p.y + '%';
      b.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
      b.appendChild(GK.el('span', { class: 'gk-bb-num', 'aria-hidden': 'true' }));
      b.addEventListener('click', function () { pop(b); });
      layer.appendChild(b);
    });
    mood('');
    f.say(lv.key === 'pop' ? 'Hugo says: pop ' + NUM[st.take] + ' bubble' + (st.take > 1 ? 's' : '') + '!' :
      'There are ' + st.total + ' bubbles. Pop ' + NUM[st.take] + '!');
    wake();
  }

  function splash(b) {
    if (REDUCED) return;
    var layer = b.parentNode;
    for (var i = 0; i < 6; i++) {
      var d = GK.el('span', { class: 'gk-bb-drop', 'aria-hidden': 'true' });
      d.style.left = b.style.left; d.style.top = b.style.top;
      var a = i / 6 * Math.PI * 2;
      d.style.setProperty('--dx', Math.round(Math.cos(a) * 42) + 'px');
      d.style.setProperty('--dy', Math.round(Math.sin(a) * 42) + 'px');
      layer.appendChild(d);
      setTimeout(function (n) { return function () { n.remove(); }; }(d), 600);
    }
  }

  function pop(b) {
    if (!st || busy) return;
    wake();
    if (b.classList.contains('gone')) return;
    if (st.phase !== 'pop' || b.classList.contains('lock')) {
      GK.sfx.tap(); b.classList.remove('gk-bb-wob'); void b.offsetWidth; b.classList.add('gk-bb-wob');
      f.say(st.phase === 'pop' ? '' : 'This bubble stays! Count the bubbles that are left.');
      return;
    }
    st.popped++;
    GK.sfx.pop(); setTimeout(function () { GK.sfx.count(st ? st.popped : 1); }, 90);
    splash(b);
    var tag = GK.el('span', { class: 'gk-bb-float', 'aria-hidden': 'true', text: st.popped });
    tag.style.left = b.style.left; tag.style.top = b.style.top;
    b.parentNode.appendChild(tag); setTimeout(function () { tag.remove(); }, 900);
    b.classList.add('gone'); b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1;
    mood('giggle');
    if (st.popped < st.take) { f.say(NUM[st.popped].charAt(0).toUpperCase() + NUM[st.popped].slice(1) + '!'); return; }
    // target reached
    f.area.querySelectorAll('.gk-bb-bub:not(.gone)').forEach(function (x) { x.classList.add('lock'); x.classList.remove('gk-bb-hint'); });
    f.area.querySelector('.gk-bb-signt').textContent = 'Popped';
    if (lv.key === 'pop') {
      f.say(NUM[st.take].charAt(0).toUpperCase() + NUM[st.take].slice(1) + ' bubble' + (st.take > 1 ? 's' : '') + ' popped. You stopped at just the right number!', 'good');
      win(b);
    } else ask();
  }

  function ask() {
    st.phase = 'ask';
    var left = st.total - st.take;
    f.area.querySelectorAll('.gk-bb-bub.lock').forEach(function (x) { x.classList.add('glow'); });
    f.say('Great popping! How many bubbles are left?');
    var opts = [left], cand = [left - 1, left + 1, left + 2, left - 2, st.take, st.total].filter(function (v) { return v >= 0 && v <= 10 && opts.indexOf(v) < 0; });
    while (opts.length < 3 && cand.length) { var v = cand.shift(); if (opts.indexOf(v) < 0) opts.push(v); }
    opts.sort(function (a, b) { return a - b; });
    var box = f.area.querySelector('.gk-bb-picks'); box.innerHTML = '';
    opts.forEach(function (n) {
      var btn = GK.el('button', { type: 'button', class: 'gk-bb-pick', text: n, 'aria-label': n + ' left' });
      btn.addEventListener('click', function () { answer(btn, n); });
      box.appendChild(btn);
    });
  }

  function answer(btn, n) {
    if (!st || busy || st.phase !== 'ask') return;
    wake();
    var left = st.total - st.take;
    if (n === left) {
      GK.flash(btn, true); GK.good(btn);
      var sum = f.area.querySelector('.gk-bb-sum');
      sum.textContent = st.total + ' ' + MINUS + ' ' + st.take + ' = ' + left; sum.className = 'gk-bb-sum on done';
      f.say(st.total + ' take away ' + st.take + ' is ' + left + '. ' + (left ? 'Hugo blows the last bubbles away!' : 'No bubbles left!'), 'good');
      win(btn);
    } else {
      st.miss++;
      GK.flash(btn, false); GK.bad(); mood('think');
      var i = 0;
      f.area.querySelectorAll('.gk-bb-bub.lock').forEach(function (x) { x.querySelector('.gk-bb-num').textContent = ++i; x.classList.add('counted'); });
      f.say(st.miss > 1 ? 'Let us count together: touch each bubble that is still floating. The last number tells how many.' :
        'Hmm, not quite. Count the bubbles that are still floating.', 'bad');
      if (st.miss > 1) f.area.querySelectorAll('.gk-bb-pick').forEach(function (x) { if (+x.textContent === left) x.classList.add('gk-bb-hint'); });
    }
  }

  function win(from) {
    busy = true; st.phase = 'done';
    clearTimeout(idleT);
    mood('cheer');
    var toy = f.area.querySelectorAll('.gk-bb-toy')[round % 8];
    round++;
    f.progress(round, lv.rounds);
    setTimeout(function () {
      if (!st) return;
      GK.sfx.match();
      if (toy) toy.classList.add('on');
      f.area.querySelectorAll('.gk-bb-bub:not(.gone)').forEach(function (x, i) { setTimeout(function () { x.classList.add('away'); }, i * 70); });
    }, 450);
    setTimeout(function () {
      if (round >= lv.rounds) return end();
      next();
    }, 1900);
  }

  function end() {
    clearTimeout(idleT); st = null;
    GK.finish(f, {
      title: 'Splish splash, ' + lv.rounds + ' rounds!',
      text: lv.key === 'pop' ? 'You popped just the right number of bubbles every time, and Hugo won 8 bath toys. Ready for How many left?' :
        lv.key === 'left' ? 'You took away bubbles and counted what was left. That is subtraction! Try Take away to 10 next.' :
          'You solved take away problems all the way to 10. Hugo is the cleanest, happiest hippo in town!',
      sheet: root.dataset.sheet,
      onReplay: function () { start(lv.key); },
    });
    var pic = GK.el('div', { class: 'gk-bb-endpic', 'aria-hidden': 'true' });
    var toys = '';
    for (var i = 0; i < 8; i++) toys += '<g transform="translate(' + (24 + i * 36) + ' 30)">' + TOYS[i] + '</g>';
    pic.innerHTML = '<svg viewBox="0 0 300 60">' + toys + '</svg>';
    var end = f.area.querySelector('.gk-end');
    if (end) end.insertBefore(pic, end.children[1]);
  }

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 8, onLevel: start });
  start(LEVELS[0].key);

  GK.solve = function () {
    if (!st || busy) return;
    if (st.phase === 'pop') {
      var left = st.take - st.popped;
      for (var i = 0; i < left; i++) {
        var b = f.area.querySelector('.gk-bb-bub:not(.gone):not(.lock)');
        if (b) pop(b);
      }
    } else if (st.phase === 'ask') {
      var want = st.total - st.take;
      f.area.querySelectorAll('.gk-bb-pick').forEach(function (x) { if (+x.textContent === want) x.click(); });
    }
  };
})();
