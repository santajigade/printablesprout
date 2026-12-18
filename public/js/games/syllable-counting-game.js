/* Lulu's Jungle Drums: a syllable counting game for ages 4 to 7.
   Say the picture word and tap the drum once for each beat (syllable),
   sort pictures onto the 1, 2 and 3 beat drums, then drum the big words.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var el = GK.el;

  var LEVELS = [
    { key: 'one', label: '1 One or two beats', rounds: 8 },
    { key: 'three', label: '2 Up to three', rounds: 8 },
    { key: 'sort', label: '3 Drum sort', rounds: 3 },
    { key: 'big', label: '4 Big words', rounds: 8 },
  ];
  /* Syllable counts checked against published syllable word lists and dictionaries. */
  var W = {
    1: [['cat', '🐱'], ['dog', '🐶'], ['sun', '☀️'], ['star', '⭐'], ['tree', '🌳'], ['sock', '🧦'], ['wolf', '🐺'], ['foot', '🦶'], ['dress', '👗'], ['cloud', '☁️'], ['kite', '🪁'], ['cow', '🐮'], ['pig', '🐷']],
    2: [['monkey', '🐒'], ['carrot', '🥕'], ['rabbit', '🐰'], ['rocket', '🚀'], ['rainbow', '🌈'], ['dragon', '🐉'], ['apple', '🍎'], ['panda', '🐼'], ['pencil', '✏️'], ['robot', '🤖'], ['turtle', '🐢'], ['candle', '🕯️'], ['chicken', '🐔'], ['basket', '🧺'], ['ladder', '🪜'], ['cherries', '🍒'], ['raccoon', '🦝'], ['window', '🪟']],
    3: [['elephant', '🐘'], ['umbrella', '☂️'], ['butterfly', '🦋'], ['kangaroo', '🦘'], ['potato', '🥔'], ['telephone', '☎️'], ['banana', '🍌'], ['computer', '💻'], ['dinosaur', '🦕'], ['lollipop', '🍭'], ['basketball', '🏀'], ['microscope', '🔬'], ['triangle', '🔺']],
    4: [['watermelon', '🍉'], ['caterpillar', '🐛'], ['helicopter', '🚁'], ['television', '📺']],
    5: [['hippopotamus', '🦛']],
  };
  var f, round, busy, gen = 0, S = {}, queue;

  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function words(counts) { var o = []; counts.forEach(function (c) { W[c].forEach(function (w) { o.push({ w: w[0], e: w[1], n: c }); }); }); return GK.shuffle(o); }

  /* ---------- Art ---------- */
  var BG = '<svg class="gk-sc-bg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gkScSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f4f7a"/><stop offset=".6" stop-color="#6a7fb0"/><stop offset="1" stop-color="#c7a0c8"/></linearGradient></defs><rect width="600" height="420" fill="url(#gkScSky)"/><circle cx="500" cy="64" r="26" fill="#fff6d0"/><g fill="#fff" opacity=".8"><circle cx="90" cy="40" r="2"/><circle cx="170" cy="90" r="1.5"/><circle cx="300" cy="30" r="2"/><circle cx="420" cy="110" r="1.5"/><circle cx="560" cy="150" r="2"/><circle cx="40" cy="130" r="1.5"/></g><path d="M0 260 Q60 200 120 240 Q180 190 250 236 Q330 200 400 240 Q470 196 540 236 Q580 220 600 232 V420 H0Z" fill="#2e6b4a"/><path d="M0 300 Q100 260 200 296 T400 292 T600 290 V420 H0Z" fill="#3f8a5a"/><rect y="340" width="600" height="80" fill="#a8784a"/><path d="M0 340 H600" stroke="#7a5230" stroke-width="5"/><g fill="#256040"><path d="M-10 420 V140 Q30 120 50 160 Q20 170 30 420Z"/><path d="M0 150 Q-20 110 40 100 Q90 110 70 150 Q40 128 0 150Z"/><path d="M610 420 V150 Q570 128 550 170 Q580 178 570 420Z"/><path d="M600 160 Q620 120 560 110 Q510 120 530 160 Q560 138 600 160Z"/></g><g fill="#5aa86a"><ellipse cx="40" cy="330" rx="40" ry="20"/><ellipse cx="570" cy="330" rx="44" ry="22"/></g></svg>';

  var LULU = '<svg viewBox="0 0 130 150" aria-hidden="true"><g class="gk-sc-tail"><path d="M96 120 Q130 110 122 70 Q116 40 104 30" fill="none" stroke="#3a3a44" stroke-width="13" stroke-linecap="round"/><path d="M96 120 Q130 110 122 70 Q116 40 104 30" fill="none" stroke="#f4f4f4" stroke-width="13" stroke-linecap="round" stroke-dasharray="9 9"/></g><ellipse cx="62" cy="112" rx="30" ry="32" fill="#9a9aa8" stroke="#4a4a56" stroke-width="3"/><ellipse cx="62" cy="118" rx="18" ry="22" fill="#f1ede6"/><path d="M26 30 L36 50 L46 34Z M98 30 L88 50 L78 34Z" fill="#9a9aa8" stroke="#4a4a56" stroke-width="3" stroke-linejoin="round"/><circle cx="62" cy="58" r="32" fill="#9a9aa8" stroke="#4a4a56" stroke-width="3"/><path d="M36 66 Q62 96 88 66 Q76 80 62 80 Q48 80 36 66Z" fill="#f1ede6"/><ellipse cx="48" cy="54" rx="12" ry="11" fill="#3a3a44"/><ellipse cx="76" cy="54" rx="12" ry="11" fill="#3a3a44"/><g class="gk-sc-eyes"><circle cx="48" cy="54" r="7" fill="#ffb636"/><circle cx="76" cy="54" r="7" fill="#ffb636"/><circle cx="48" cy="54" r="3.5" fill="#1a1a20"/><circle cx="76" cy="54" r="3.5" fill="#1a1a20"/><circle cx="49.5" cy="52.5" r="1.4" fill="#fff"/><circle cx="77.5" cy="52.5" r="1.4" fill="#fff"/></g><path d="M58 70 H66 L62 75Z" fill="#1a1a20"/><path d="M54 78 Q62 84 70 78" fill="none" stroke="#1a1a20" stroke-width="2.5" stroke-linecap="round"/><g class="gk-sc-armL"><path d="M38 100 Q22 112 30 128" fill="none" stroke="#4a4a56" stroke-width="9" stroke-linecap="round"/><path d="M30 128 L8 140" stroke="#c98a3c" stroke-width="5" stroke-linecap="round"/><circle cx="8" cy="140" r="6" fill="#e8574c"/></g><g class="gk-sc-armR"><path d="M86 100 Q102 112 94 128" fill="none" stroke="#4a4a56" stroke-width="9" stroke-linecap="round"/><path d="M94 128 L116 140" stroke="#c98a3c" stroke-width="5" stroke-linecap="round"/><circle cx="116" cy="140" r="6" fill="#e8574c"/></g></svg>';

  function drumSVG(c) {
    return '<svg viewBox="0 0 160 150" aria-hidden="true"><path d="M14 40 V112 Q80 150 146 112 V40" fill="' + c + '" stroke="#5a2a10" stroke-width="4"/><path d="M14 52 L44 124 M44 56 L76 132 M80 58 L112 130 M116 56 L140 116 M44 56 L14 110 M80 58 L48 128 M116 56 L84 132 M146 50 L118 126" stroke="#fff3d8" stroke-width="3" opacity=".75"/><path d="M14 112 Q80 150 146 112" fill="none" stroke="#5a2a10" stroke-width="7"/><ellipse class="gk-sc-skin" cx="80" cy="40" rx="66" ry="22" fill="#fdf0d2" stroke="#5a2a10" stroke-width="4"/><ellipse cx="80" cy="40" rx="44" ry="13" fill="none" stroke="#e8d2a6" stroke-width="3"/></svg>';
  }
  function lanterns(total, done) {
    var d = el('div', { class: 'gk-sc-lanterns', 'aria-hidden': 'true' });
    var cols = ['#f2c14e', '#e8574c', '#7bd66a', '#5fb8d9', '#d98ad6'];
    for (var i = 0; i < total; i++) d.appendChild(el('span', { class: 'gk-sc-lan' + (i < done ? ' on' : ''), style: '--c:' + cols[i % 5] }));
    return d;
  }
  function lightLantern(i) { var l = S.lan && S.lan.children[i]; if (l) l.classList.add('on', 'new'); }

  function world() {
    var w = el('div', { class: 'gk-sc-world' });
    w.innerHTML = BG;
    S.lan = lanterns(f.level === 'sort' ? 18 : lv().rounds, f.level === 'sort' ? S.sorted || 0 : round);
    w.appendChild(S.lan);
    return w;
  }
  function luluDo(c) { if (!S.lulu) return; S.lulu.classList.remove('hit', 'jump', 'tilt'); void S.lulu.offsetWidth; S.lulu.classList.add(c); }

  /* ---------- Levels 1, 2, 4: tap the beats ---------- */
  function tapRound() {
    busy = false;
    var q = queue[round]; S.q = q; S.taps = 0;
    var w = world();
    S.card = el('div', { class: 'gk-sc-card' }, [el('span', { class: 'gk-sc-pic', text: q.e }), el('span', { class: 'gk-sc-word', text: q.w })]);
    S.beats = el('div', { class: 'gk-sc-beats', 'aria-label': 'Beats tapped' });
    S.lulu = el('div', { class: 'gk-sc-lulu', html: LULU });
    S.drum = el('button', { type: 'button', class: 'gk-sc-drum', 'aria-label': 'Drum: tap once for each beat', html: drumSVG('#c2541b') });
    S.drum.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(); });
    S.drum.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); } });
    var stage = el('div', { class: 'gk-sc-stage' }, [S.lulu, S.drum]);
    w.appendChild(el('div', { class: 'gk-sc-mid' }, [S.card, S.beats]));
    w.appendChild(stage);
    var again = el('button', { type: 'button', class: 'gk-tool', text: 'Start over' });
    again.addEventListener('click', function () { if (busy) return; S.taps = 0; drawBeats(); GK.sfx.flip(); f.say('Say "' + q.w + '" slowly and tap again.'); });
    var done = el('button', { type: 'button', class: 'gk-big', text: 'That is my word!' });
    done.addEventListener('click', checkTap);
    f.area.innerHTML = '';
    f.area.appendChild(w);
    f.area.appendChild(el('div', { class: 'gk-sc-controls' }, [again, done]));
    drawBeats();
    f.progress(round, lv().rounds);
    f.say(round === 0 ? 'Say "' + q.w + '" out loud. Tap the drum once for each beat, then press That is my word!' : 'Say "' + q.w + '" and drum the beats.');
  }
  function drawBeats() {
    S.beats.innerHTML = '';
    var max = Math.max(S.taps, f.level === 'big' ? 5 : 3);
    for (var i = 0; i < max; i++) S.beats.appendChild(el('span', { class: 'gk-sc-beat' + (i < S.taps ? ' on' : '') }));
  }
  function tap() {
    if (busy) return;
    if (S.taps >= 7) { f.say('That is a lot of beats! Press Start over and try again.'); return; }
    S.taps++; GK.sfx.pop(); GK.sfx.count(S.taps * 2);
    luluDo('hit');
    S.drum.classList.remove('boom'); void S.drum.offsetWidth; S.drum.classList.add('boom');
    drawBeats();
    var b = S.beats.children[S.taps - 1]; if (b) b.classList.add('new');
    f.say(S.taps + (S.taps === 1 ? ' beat.' : ' beats.'));
  }
  function playBack(n, cb) { // Lulu drums the word back, one beat at a time
    var i = 0;
    S.taps = 0; drawBeats();
    (function beat() {
      if (i >= n) { later(cb, 500); return; }
      i++; S.taps = i; drawBeats(); luluDo('hit'); GK.sfx.count(i * 2);
      var b = S.beats.children[i - 1]; if (b) b.classList.add('new');
      S.card.classList.remove('pulse'); void S.card.offsetWidth; S.card.classList.add('pulse');
      S.drum.classList.remove('boom'); void S.drum.offsetWidth; S.drum.classList.add('boom');
      later(beat, 480);
    })();
  }
  function checkTap() {
    if (busy) return;
    var q = S.q;
    if (!S.taps) { f.say('Tap the drum first, once for each beat in "' + q.w + '".'); return; }
    busy = true;
    if (S.taps === q.n) {
      GK.good(S.card); luluDo('jump'); lightLantern(round);
      f.say('Yes! "' + q.w + '" has ' + q.n + (q.n === 1 ? ' beat.' : ' beats.') + (q.n === 5 ? ' Wow, five!' : ''), 'good');
      later(function () { playBack(q.n, next); }, 400);
    } else {
      GK.bad(); luluDo('tilt'); GK.flash(S.card, false);
      f.say('Hand under your chin and say "' + q.w + '". Each chin drop is a beat. Listen to Lulu drum it.', 'bad');
      later(function () { playBack(q.n, function () { S.taps = 0; drawBeats(); busy = false; f.say('Your turn again. Drum "' + q.w + '".'); }); }, 900);
    }
  }

  /* ---------- Level 3: drum sort ---------- */
  function sortRound() {
    busy = false;
    var w = world();
    S.lulu = el('div', { class: 'gk-sc-lulu small', html: LULU });
    var cols = ['#e8574c', '#f2a541', '#3f9bd6'];
    S.drums = [1, 2, 3].map(function (n) {
      var dots = ''; for (var i = 0; i < n; i++) dots += '<i></i>';
      var b = el('button', { type: 'button', class: 'gk-sc-sdrum', 'aria-label': n + ' beat drum', html: drumSVG(cols[n - 1]) + '<span class="gk-sc-dots">' + dots + '</span><span class="gk-sc-got"></span>' });
      b.addEventListener('click', function () { if (S.sel) drop(S.sel, n); });
      return b;
    });
    var drums = el('div', { class: 'gk-sc-drums' }, S.drums);
    var pool = [];
    [1, 2, 3].forEach(function (n) { GK.shuffle(W[n]).slice(0, 2).forEach(function (x) { pool.push({ w: x[0], e: x[1], n: n }); }); });
    S.left = pool.length; S.sel = null;
    S.tray = el('div', { class: 'gk-sc-tray' });
    S.cards = GK.shuffle(pool).map(function (q) {
      var c = el('button', { type: 'button', class: 'gk-sc-mini', 'aria-label': q.w, html: '<span class="gk-sc-pic">' + q.e + '</span><span class="gk-sc-word">' + q.w + '</span>' });
      q.el = c;
      c.addEventListener('pointerdown', function (e) { cardDown(e, q); });
      c.addEventListener('click', function () { if (S.dragged || busy) return; pick(S.sel === q ? null : q); });
      S.tray.appendChild(c);
      return q;
    });
    w.appendChild(el('div', { class: 'gk-sc-sortstage' }, [S.lulu, drums]));
    w.appendChild(S.tray);
    f.area.innerHTML = '';
    f.area.appendChild(w);
    f.progress(round, lv().rounds);
    f.say(round === 0 ? 'Say each word and count its beats. Drag it to the drum with that many dots.' : 'Board ' + (round + 1) + '. Drag each picture to its drum.');
  }
  function pick(q) {
    if (S.sel) S.sel.el.classList.remove('sel');
    S.sel = q;
    if (q) { q.el.classList.add('sel'); GK.sfx.tap(); f.say('Say "' + q.w + '". Now tap the drum with that many dots.'); }
  }
  function drop(q, n) {
    if (busy || q.done) return;
    pick(null);
    var d = S.drums[n - 1];
    if (q.n === n) {
      q.done = true; S.left--; S.sorted = (S.sorted || 0) + 1;
      GK.good(d); luluDo('jump'); lightLantern(S.sorted - 1);
      q.el.remove();
      var g = d.querySelector('.gk-sc-got'); g.appendChild(el('span', { text: q.e }));
      d.classList.remove('boom'); void d.offsetWidth; d.classList.add('boom');
      for (var i = 0; i < n; i++) (function (k) { later(function () { GK.sfx.count(k * 2 + 2); }, 160 + k * 220); })(i);
      f.say('"' + q.w + '": ' + n + (n === 1 ? ' beat.' : ' beats.'), 'good');
      if (!S.left) { busy = true; later(next, 1300); }
    } else {
      GK.bad(); luluDo('tilt'); GK.flash(d, false);
      f.say('Clap it: "' + q.w + '". ' + (q.n > n ? 'I hear more beats than ' + n + '.' : 'I hear fewer beats than ' + n + '.'), 'bad');
    }
  }
  function cardDown(e, q) {
    if (busy) return;
    S.dragged = false;
    var sx = e.clientX, sy = e.clientY, ghost = null, r0 = q.el.getBoundingClientRect();
    function mv(ev) {
      if (!ghost && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) {
        ghost = q.el.cloneNode(true); ghost.classList.add('gk-sc-ghost'); ghost.classList.remove('sel');
        ghost.style.width = r0.width + 'px';
        document.body.appendChild(ghost); q.el.classList.add('lift'); S.dragged = true;
      }
      if (ghost) { ghost.style.left = (ev.clientX - r0.width / 2) + 'px'; ghost.style.top = (ev.clientY - r0.height / 2) + 'px'; ev.preventDefault(); }
    }
    function up(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!ghost) return;
      ghost.remove(); q.el.classList.remove('lift');
      setTimeout(function () { S.dragged = false; }, 60);
      S.drums.forEach(function (d, i) { var r = d.getBoundingClientRect(); if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top - 10 && ev.clientY <= r.bottom) drop(q, i + 1); });
    }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }

  /* ---------- Flow ---------- */
  function play() { if (f.level === 'sort') sortRound(); else tapRound(); }
  function next() {
    round++;
    if (round >= lv().rounds) {
      var txt = { one: 'You drummed one beat and two beat words. Clap your name next!', three: 'Three beats like ba-na-na? Easy for you now.', sort: 'Eighteen pictures, every one on the right drum. All the lanterns are lit!', big: 'Four and even five beats. Hip-po-pot-a-mus says thank you!' }[f.level];
      GK.finish(f, { title: 'The jungle band cheers!', text: txt, sheet: root.dataset.sheet, onReplay: start });
      return;
    }
    play();
  }
  function start() {
    gen++; round = 0; busy = false; S.sorted = 0;
    var L = f.level;
    if (L === 'one') queue = words([1]).slice(0, 3).concat(words([2]).slice(0, 3)).concat(words([1, 2]).slice(0, 4));
    else if (L === 'three') queue = GK.shuffle(words([1]).slice(0, 2).concat(words([2]).slice(0, 3), words([3]).slice(0, 4)));
    else if (L === 'big') queue = GK.shuffle(words([3]).slice(0, 3).concat(words([4]))).slice(0, 7).concat(words([5]));
    else queue = [];
    if (L === 'one') { var a = queue.slice(0, 6), b = GK.shuffle(queue.slice(6)); queue = GK.shuffle(a.slice(0, 2)).concat(GK.shuffle(a.slice(2)), b); }
    // avoid the same word twice in a row of the queue
    var seen = {}; queue = queue.filter(function (q) { if (seen[q.w]) return false; seen[q.w] = 1; return true; });
    while (L !== 'sort' && queue.length < lv().rounds) queue.push(GK.pick(words(L === 'big' ? [3, 4] : [1, 2])));
    play();
  }

  GK.solve = function () {
    if (busy || !S.lulu || !document.body.contains(S.lulu)) return;
    if (f.level === 'sort') { var q = S.cards.filter(function (c) { return !c.done; })[0]; if (q) drop(q, q.n); return; }
    S.taps = S.q.n; drawBeats(); checkTap();
  };

  f = GK.frame({ root: root, rounds: 8, levels: LEVELS, onLevel: start });
  start();
})();
