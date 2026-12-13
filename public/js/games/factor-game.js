/* Acorn Factor Game: a two player factor strategy game for ages 9 to 10.
   Pick an acorn number to score it, then hand every free factor of it to
   Bramble the badger. When Bramble picks, find the factors of his number to
   collect them yourself. Most points when no move is left wins.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'sapling', label: 'Sapling 1 to 20', n: 20, cols: 5, brain: 'random', count: true, tree: 'sapling' },
    { key: 'oak', label: 'Oak 1 to 30', n: 30, cols: 6, brain: 'mixed', count: true, tree: 'oak' },
    { key: 'great', label: 'Great oak 1 to 42', n: 42, cols: 7, brain: 'smart', count: false, tree: 'great oak' },
  ];
  var f, L, own, tiles, score, phase, cur, need, found, misses, doneTries, board, banner, hazel, bram, scoreEl, pileEl, allBtn, hintBtn, timers = [];

  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function later(fn, ms) { var t = { fn: fn }; t.id = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
  function clearTimers() { timers.forEach(function (t) { clearTimeout(t.id); }); timers = []; }
  function flush() { for (var k = 0; k < 6 && timers.length; k++) { var list = timers; timers = []; list.forEach(function (t) { clearTimeout(t.id); t.fn(); }); } }

  /* ---------- Math ---------- */
  function freeFactors(x, o) { var r = []; for (var d = 1; d < x; d++) if (x % d === 0 && !o[d]) r.push(d); return r; }
  function allFactors(x) { var r = []; for (var d = 1; d <= x; d++) if (x % d === 0) r.push(d); return r; }
  function legal(o) { var r = []; for (var x = 2; x <= L.n; x++) if (!o[x] && freeFactors(x, o).length) r.push(x); return r; }
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function net(x, o) { return x - sum(freeFactors(x, o)); }
  function after(x, o) { var c = {}; for (var k in o) c[k] = o[k]; c[x] = 1; freeFactors(x, o).forEach(function (d) { c[d] = 1; }); return c; }
  function greedy(o) { var b = 0, bv = -1e9; legal(o).forEach(function (x) { var v = net(x, o); if (v > bv || (v === bv && x > b)) { bv = v; b = x; } }); return b; }
  function look(o) {
    var b = 0, bv = -1e9;
    legal(o).forEach(function (x) { var c = after(x, o), y = greedy(c), v = net(x, o) - (y ? net(y, c) : 0); if (v > bv) { bv = v; b = x; } });
    return b;
  }
  function bramPick() {
    var opts = legal(own);
    if (!opts.length) return 0;
    if (L.brain === 'random') {
      var small = opts.filter(function (x) { return freeFactors(x, own).length >= 2; });
      return GK.pick(small.length && Math.random() < .7 ? small : opts);
    }
    if (L.brain === 'mixed' && Math.random() < .4) return GK.pick(opts);
    return greedy(own);
  }
  function pairs(x) { var r = []; for (var d = 1; d * d <= x; d++) if (x % d === 0) r.push(d + ' x ' + (x / d)); return r; }

  /* ---------- Art ---------- */
  function acornSvg() {
    return '<svg viewBox="0 0 60 66" aria-hidden="true" focusable="false"><path class="gk-fg-nut" d="M8 26 Q8 58 30 64 Q52 58 52 26Z" stroke="#5a3418" stroke-width="3"/>' +
      '<path d="M14 34 Q14 52 26 58" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="gk-fg-cap" d="M4 28 Q4 8 30 8 Q56 8 56 28 Q30 34 4 28Z" stroke="#4a2a12" stroke-width="3"/>' +
      '<path d="M12 18 l6 6 M22 13 l6 6 M34 12 l6 6 M44 16 l5 5" stroke="#4a2a12" stroke-opacity=".4" stroke-width="2"/>' +
      '<path d="M30 8 Q31 2 36 1" fill="none" stroke="#4a2a12" stroke-width="3.5" stroke-linecap="round"/></svg>';
  }
  function hazelSvg() {
    return '<svg class="gk-fg-hazel" viewBox="0 0 120 120" role="img" aria-label="Hazel the squirrel, your player">' +
      '<g class="gk-fg-htail"><path d="M78 104 Q118 98 112 56 Q108 24 86 28 Q100 44 92 64 Q86 82 70 90Z" fill="#d9772e" stroke="#5a2e10" stroke-width="3"/><path d="M96 40 Q106 56 98 76" fill="none" stroke="#f2a86a" stroke-width="5" stroke-linecap="round"/></g>' +
      '<ellipse cx="54" cy="84" rx="26" ry="26" fill="#e88a3e" stroke="#5a2e10" stroke-width="3"/>' +
      '<ellipse cx="54" cy="92" rx="15" ry="16" fill="#fbe0bc"/>' +
      '<path d="M34 30 L36 14 L46 26Z M62 26 L72 14 L74 30Z" fill="#e88a3e" stroke="#5a2e10" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="54" cy="44" r="22" fill="#e88a3e" stroke="#5a2e10" stroke-width="3"/>' +
      '<ellipse cx="54" cy="54" rx="13" ry="9" fill="#fbe0bc"/>' +
      '<g class="gk-fg-eyes"><circle cx="45" cy="42" r="4" fill="#2a160a"/><circle cx="63" cy="42" r="4" fill="#2a160a"/><circle cx="46.3" cy="40.6" r="1.4" fill="#fff"/><circle cx="64.3" cy="40.6" r="1.4" fill="#fff"/></g>' +
      '<ellipse cx="54" cy="51" rx="3.5" ry="2.6" fill="#5a2e10"/><path d="M48 56 Q54 61 60 56" fill="none" stroke="#5a2e10" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="38" cy="52" r="4" fill="#ff9a8a" opacity=".6"/><circle cx="70" cy="52" r="4" fill="#ff9a8a" opacity=".6"/>' +
      '<g class="gk-fg-paws"><ellipse cx="42" cy="76" rx="7" ry="6" fill="#e88a3e" stroke="#5a2e10" stroke-width="2.5"/><ellipse cx="66" cy="76" rx="7" ry="6" fill="#e88a3e" stroke="#5a2e10" stroke-width="2.5"/></g>' +
      '</svg>';
  }
  function bramSvg() {
    return '<svg class="gk-fg-bram" viewBox="0 0 120 120" role="img" aria-label="Bramble the badger, the computer player">' +
      '<ellipse cx="60" cy="88" rx="32" ry="26" fill="#6e6a78" stroke="#2a2630" stroke-width="3"/>' +
      '<ellipse cx="60" cy="96" rx="18" ry="16" fill="#cfcad8"/>' +
      '<circle cx="34" cy="28" r="8" fill="#6e6a78" stroke="#2a2630" stroke-width="3"/><circle cx="86" cy="28" r="8" fill="#6e6a78" stroke="#2a2630" stroke-width="3"/>' +
      '<path d="M60 18 Q88 20 88 46 Q88 68 60 70 Q32 68 32 46 Q32 20 60 18Z" fill="#f4f1f7" stroke="#2a2630" stroke-width="3"/>' +
      '<path d="M44 22 Q38 40 46 62 L52 62 Q46 40 52 20Z M76 22 Q82 40 74 62 L68 62 Q74 40 68 20Z" fill="#2a2630"/>' +
      '<g class="gk-fg-eyes"><circle cx="48" cy="44" r="3.6" fill="#fff"/><circle cx="72" cy="44" r="3.6" fill="#fff"/><circle cx="48" cy="44" r="2" fill="#111"/><circle cx="72" cy="44" r="2" fill="#111"/></g>' +
      '<ellipse cx="60" cy="58" rx="5" ry="3.6" fill="#2a2630"/><path class="gk-fg-mouth" d="M53 63 Q60 68 67 63" fill="none" stroke="#2a2630" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M40 30 Q60 10 80 30" fill="none" stroke="#3f8a3a" stroke-width="5" stroke-linecap="round"/><path d="M76 24 q8 -8 14 -2 q-6 8 -14 2Z" fill="#5aad56" stroke="#2f6a2a" stroke-width="2"/>' +
      '<g class="gk-fg-think"><circle cx="100" cy="20" r="11" fill="#fff" stroke="#2a2630" stroke-width="2"/><circle cx="92" cy="36" r="4" fill="#fff" stroke="#2a2630" stroke-width="2"/><circle cx="95" cy="20" r="2" fill="#2a2630"/><circle cx="100" cy="20" r="2" fill="#2a2630"/><circle cx="105" cy="20" r="2" fill="#2a2630"/></g>' +
      '</svg>';
  }
  function treeSvg() {
    var blobs = [[18, 30, 20], [40, 18, 22], [62, 16, 22], [84, 28, 20], [12, 56, 17], [88, 56, 17], [30, 48, 26], [70, 46, 26], [50, 40, 30], [24, 74, 16], [76, 74, 16], [50, 70, 24]];
    var s = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M42 100 L44 70 Q38 60 30 58 L32 55 Q42 58 46 64 L47 50 H53 L54 64 Q58 58 68 55 L70 58 Q62 60 56 70 L58 100Z" fill="#7a4a26"/>';
    blobs.forEach(function (c, i) { s += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + c[2] + '" ry="' + (c[2] * .8) + '" fill="' + ['#e88a3e', '#d9772e', '#f2a541', '#c95f2a'][i % 4] + '"/>'; });
    return s + '</svg>';
  }
  function basketSvg() {
    return '<svg viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><path d="M6 8 H94 L84 42 H16Z" fill="#c98a4a" stroke="#5a3418" stroke-width="3"/><path d="M10 18 H90 M13 28 H87 M30 8 L34 42 M50 8 V42 M70 8 L66 42" stroke="#8a5a2a" stroke-width="2"/><rect x="2" y="4" width="96" height="8" rx="4" fill="#a86a32" stroke="#5a3418" stroke-width="2.5"/></svg>';
  }

  /* ---------- Board ---------- */
  function buildLevel() {
    clearTimers();
    L = lv(); own = {}; tiles = {}; score = { me: 0, bram: 0 }; phase = 'pick'; cur = 0; need = []; found = {};
    f.area.innerHTML = '';
    var world = GK.el('div', { class: 'gk-fg-world gk-fg-c' + L.cols });
    world.appendChild(GK.el('div', { class: 'gk-fg-leaves', 'aria-hidden': 'true', html: treeSvg() }));
    var top = GK.el('div', { class: 'gk-fg-top' });
    scoreEl = {}; pileEl = {};
    [['me', 'You', hazelSvg()], ['bram', 'Bramble', bramSvg()]].forEach(function (p) {
      var side = GK.el('div', { class: 'gk-fg-side gk-fg-' + p[0] });
      var who = GK.el('div', { class: 'gk-fg-who', html: p[2] });
      var bk = GK.el('div', { class: 'gk-fg-basket' });
      pileEl[p[0]] = GK.el('div', { class: 'gk-fg-pile', 'aria-hidden': 'true' });
      bk.appendChild(pileEl[p[0]]);
      bk.appendChild(GK.el('div', { class: 'gk-fg-bk', html: basketSvg() }));
      scoreEl[p[0]] = GK.el('div', { class: 'gk-fg-score', 'aria-live': 'polite', text: p[1] + ': 0' });
      side.appendChild(who); side.appendChild(bk); side.appendChild(scoreEl[p[0]]);
      top.appendChild(side);
      if (p[0] === 'me') { hazel = who.firstChild; banner = GK.el('div', { class: 'gk-fg-banner', role: 'status' }); top.appendChild(banner); }
      else bram = who.firstChild;
    });
    world.appendChild(top);
    board = GK.el('div', { class: 'gk-fg-board', role: 'group', 'aria-label': 'Acorns numbered 1 to ' + L.n });
    board.style.gridTemplateColumns = 'repeat(' + L.cols + ', 1fr)';
    for (var x = 1; x <= L.n; x++) {
      var b = GK.el('button', { type: 'button', class: 'gk-fg-acorn', html: acornSvg() + '<span class="gk-fg-num">' + x + '</span>' });
      (function (x) { b.addEventListener('click', function () { tap(x); }); })(x);
      tiles[x] = b;
      board.appendChild(b);
    }
    world.appendChild(board);
    var foot = GK.el('div', { class: 'gk-tools gk-fg-foot' });
    allBtn = GK.el('button', { type: 'button', class: 'gk-big gk-fg-all', text: '✋ That is all of them' });
    allBtn.addEventListener('click', thatsAll);
    hintBtn = GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint' });
    hintBtn.addEventListener('click', hint);
    var redo = GK.el('button', { type: 'button', class: 'gk-tool', text: '🔁 New game' });
    redo.addEventListener('click', function () { GK.sfx.pop(); buildLevel(); });
    foot.appendChild(allBtn); foot.appendChild(hintBtn); foot.appendChild(redo);
    world.appendChild(foot);
    f.area.appendChild(world);
    f.progress(0, 0);
    refresh();
    setBanner('Your turn: pick an acorn');
    f.say(L.n === 20 ? 'Pick any acorn to win its points. Then give Bramble every factor of it that is still on the tree.' :
      L.n === 30 ? 'Bramble got smarter! He likes numbers that give you very little. Think one move ahead.' :
      'The great oak! No factor counter now: when you think you found them all, press That is all of them.');
  }

  function setBanner(t) { banner.textContent = t; banner.classList.remove('pop'); void banner.offsetWidth; banner.classList.add('pop'); }
  function refresh() {
    for (var x = 1; x <= L.n; x++) {
      var b = tiles[x], o = own[x];
      b.classList.toggle('me', o === 'me'); b.classList.toggle('bram', o === 'bram');
      b.classList.toggle('pick', x === cur && phase !== 'pick');
      b.classList.toggle('dead', !o && phase === 'pick' && !freeFactors(x, own).length);
      b.setAttribute('aria-label', x + (o === 'me' ? ', in your basket' : o === 'bram' ? ', in Bramble\'s basket' : found[x] ? ', found' : ''));
    }
    scoreEl.me.textContent = 'You: ' + score.me;
    scoreEl.bram.textContent = 'Bramble: ' + score.bram;
    allBtn.style.display = !L.count && (phase === 'give' || phase === 'take') ? '' : 'none';
    var lead = score.me - score.bram;
    hazel.classList.toggle('ahead', lead > 0);
  }
  function react(who, cls) { who.classList.remove('yay', 'hmm', 'think'); void who.getBoundingClientRect(); if (cls) who.classList.add(cls); }

  function fly(x, to, cb) {
    var from = tiles[x].getBoundingClientRect(), dest = pileEl[to].getBoundingClientRect();
    own[x] = to;
    score[to] += x;
    var add = function () {
      var chip = GK.el('span', { class: 'gk-fg-chip', text: String(x) });
      pileEl[to].appendChild(chip);
      if (pileEl[to].children.length > 12) pileEl[to].firstChild.remove();
      var pl = GK.el('span', { class: 'gk-fg-plus', text: '+' + x });
      scoreEl[to].appendChild(pl); setTimeout(function () { pl.remove(); }, 900);
      refresh(); if (cb) cb();
    };
    if (REDUCED || !document.body.animate) { add(); return; }
    var c = GK.el('span', { class: 'gk-fg-fly', 'aria-hidden': 'true', html: acornSvg() + '<span class="gk-fg-num">' + x + '</span>' });
    c.style.left = from.left + 'px'; c.style.top = from.top + 'px'; c.style.width = from.width + 'px'; c.style.height = from.height + 'px';
    document.body.appendChild(c);
    var dx = dest.left + dest.width / 2 - (from.left + from.width / 2), dy = dest.top + dest.height / 2 - (from.top + from.height / 2);
    var a = c.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 70) + 'px) scale(1.15) rotate(' + (to === 'me' ? -200 : 200) + 'deg)' },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.45) rotate(' + (to === 'me' ? -360 : 360) + 'deg)' },
    ], { duration: 620, easing: 'ease-in' });
    refresh();
    a.onfinish = function () { c.remove(); GK.sfx.coin(); add(); };
  }

  /* ---------- Turns ---------- */
  function tap(x) {
    if (phase === 'pick') return pickMine(x);
    if (phase === 'give' || phase === 'take') return findFactor(x);
    GK.sfx.tap();
    if (phase === 'bwait') f.say('Bramble is thinking. Wait for his pick.');
  }

  function pickMine(x) {
    if (own[x]) { GK.bad(); GK.flash(tiles[x], false); f.say(x + ' is already in a basket. Pick an acorn still on the tree.', 'bad'); return; }
    var ff = freeFactors(x, own);
    if (!ff.length) {
      GK.bad(); GK.flash(tiles[x], false); react(bram, 'hmm');
      f.say(x === 1 ? '1 has no factors smaller than itself, so it can never be picked. Someone collects it as a factor.' :
        'Every factor of ' + x + ' smaller than ' + x + ' is already taken, so Bramble would get nothing. That breaks the rule. Pick an acorn with a free factor.', 'bad');
      return;
    }
    GK.sfx.pop();
    cur = x; need = ff; found = {}; misses = 0; doneTries = 0; phase = 'give';
    react(hazel, 'yay');
    fly(x, 'me');
    setTimeout(function () { hazel.classList.remove('yay'); }, 900);
    askFind();
  }

  function askFind() {
    var left = need.filter(function (d) { return !found[d]; }).length;
    var who = phase === 'give' ? 'Give Bramble the factors of ' : 'Collect the factors of ';
    setBanner(who + cur + (L.count ? ': ' + left + ' to find' : ''));
    refresh();
    if (phase === 'give') f.say('You scored ' + cur + '! Now tap every factor of ' + cur + ' still on the tree. They go to Bramble.');
    else f.say('Bramble picked ' + cur + '. Tap its factors still on the tree and they go in YOUR basket!');
  }

  function findFactor(x) {
    if (x === cur) { GK.sfx.tap(); f.say(cur + ' is a factor of itself, but it is the picked acorn. Find the smaller factors.'); return; }
    if (own[x]) { GK.sfx.tap(); GK.flash(tiles[x], false); f.say(x + (cur % x === 0 ? ' is a factor of ' + cur + ', but it is already in a basket, so it does not count again.' : ' is already in a basket.')); return; }
    if (cur % x !== 0 || x > cur) {
      misses++; GK.bad(); GK.flash(tiles[x], false);
      f.say(x > cur ? x + ' is bigger than ' + cur + ', so it cannot be a factor of it.' :
        x + ' is not a factor of ' + cur + ': ' + cur + ' divided by ' + x + ' is ' + Math.floor(cur / x) + ' with ' + (cur % x) + ' left over.', 'bad');
      return;
    }
    found[x] = 1;
    GK.sfx.count(Object.keys(found).length + 4);
    GK.burst(tiles[x]);
    fly(x, phase === 'give' ? 'bram' : 'me');
    var left = need.filter(function (d) { return !found[d]; }).length;
    if (!left && L.count) { endFind(); return; }
    f.say(x + ' x ' + (cur / x) + ' = ' + cur + '. ' + (L.count ? left + ' more to find.' : 'Any more?'), 'good');
    setBanner((phase === 'give' ? 'Give Bramble the factors of ' : 'Collect the factors of ') + cur + (L.count ? ': ' + left + ' to find' : ''));
  }

  function thatsAll() {
    if (phase !== 'give' && phase !== 'take') return;
    var left = need.filter(function (d) { return !found[d]; });
    if (left.length) {
      doneTries++; misses++; GK.bad(); react(phase === 'give' ? bram : hazel, 'hmm');
      f.say(doneTries === 1 ? 'Not yet! ' + (left.length === 1 ? 'One factor is' : left.length + ' factors are') + ' still hiding. Think in pairs: ' + pairs(cur).join(', ') + '.' :
        'Still hiding: check ' + (left.length === 1 ? 'the number ' : 'numbers like ') + left[0] + '. ' + cur + ' divided by ' + left[0] + ' is ' + (cur / left[0]) + '.', 'bad');
      return;
    }
    endFind();
  }

  function endFind() {
    var wasGive = phase === 'give';
    phase = 'wait';
    refresh();
    var clean = !misses;
    if (clean) { GK.good(allBtn.style.display === 'none' ? tiles[cur] : allBtn); }
    f.say((clean ? 'Sharp eyes, every factor found! ' : 'All the factors are found. ') + (wasGive ? 'Bramble\'s turn.' : 'Your turn to pick.'), 'good');
    later(function () { cur = 0; if (wasGive) bramTurn(); else myTurn(); }, REDUCED ? 500 : 1100);
  }

  function myTurn() {
    phase = 'pick'; cur = 0; refresh();
    if (!legal(own).length) { gameOver(); return; }
    setBanner('Your turn: pick an acorn');
    f.say('Your pick. Grey acorns have no free factors left, so they cannot be picked.');
  }

  function bramTurn() {
    var y = bramPick();
    if (!y) { phase = 'pick'; refresh(); gameOver(); return; }
    phase = 'bwait'; refresh();
    setBanner('Bramble is thinking...');
    react(bram, 'think'); GK.sfx.note();
    f.say('Hmm, hmm. Bramble is choosing an acorn.');
    later(function () {
      tiles[y].classList.add('bpick');
      later(function () {
        tiles[y].classList.remove('bpick');
        react(bram, 'yay');
        cur = y; need = freeFactors(y, own); found = {}; misses = 0; doneTries = 0; phase = 'take';
        fly(y, 'bram');
        askFind();
      }, REDUCED ? 200 : 650);
    }, REDUCED ? 400 : 1200);
  }

  function gameOver() {
    phase = 'over'; refresh();
    var left = []; for (var x = 1; x <= L.n; x++) if (!own[x]) left.push(x);
    var me = score.me, br = score.bram;
    if (me > br) {
      react(hazel, 'yay');
      later(function () {
        GK.finish(f, {
          title: 'You beat Bramble ' + me + ' to ' + br + '!',
          text: 'No acorn on the ' + L.tree + ' had a free factor left, so the game ended' + (left.length ? ' with ' + left.length + ' acorns nobody could take' : '') + '. ' +
            (L.n < 42 ? 'Ready for a bigger tree? Try the next level.' : 'You out-thought Bramble on the great oak. Factor champion!'),
          sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this tree again',
        });
      }, 900);
      return;
    }
    react(bram, 'yay'); GK.sfx.bad();
    setBanner(me === br ? 'A tie, ' + me + ' to ' + br : 'Bramble wins ' + br + ' to ' + me);
    f.say('No moves left. ' + (me === br ? 'A tie! ' : 'So close! ') + 'Tip: a big prime number gives Bramble only 1. Rematch?', 'bad');
    var re = GK.el('button', { type: 'button', class: 'gk-big gk-fg-re', text: '🔁 Rematch' });
    re.addEventListener('click', function () { GK.sfx.pop(); buildLevel(); });
    board.parentNode.insertBefore(re, board.nextSibling);
    re.focus({ preventScroll: true });
  }

  function hint() {
    GK.sfx.pop();
    board.querySelectorAll('.tip').forEach(function (b) { b.classList.remove('tip'); });
    if (phase === 'pick') {
      var x = look(own); if (!x) return;
      tiles[x].classList.add('tip');
      var g = freeFactors(x, own);
      f.say('Try ' + x + '. You get ' + x + ' and Bramble gets only ' + sum(g) + ' (' + g.join(' + ') + ').');
    } else if (phase === 'give' || phase === 'take') {
      var left = need.filter(function (d) { return !found[d]; });
      if (!left.length) { f.say(L.count ? '' : 'You found them all. Press That is all of them.'); return; }
      var d = left[left.length - 1];
      tiles[d].classList.add('tip');
      f.say('Think: ' + d + ' x ' + (cur / d) + ' = ' + cur + '. So ' + d + ' is a factor. All the factors of ' + cur + ' are ' + allFactors(cur).join(', ') + '.');
    } else f.say('Wait for Bramble to finish his turn.');
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 1, onLevel: buildLevel });
  buildLevel();

  /* Test hook: one correct move each call (smart picks, then the right factors). */
  GK.solve = function () {
    if (!board || !document.body.contains(board)) return;
    var re = f.area.querySelector('.gk-fg-re'); if (re) { re.click(); return; }
    if (phase === 'pick') { var x = look(own); if (x) pickMine(x); else gameOver(); return; }
    if (phase === 'give' || phase === 'take') {
      need.filter(function (d) { return !found[d]; }).forEach(function (d) { if (phase === 'give' || phase === 'take') findFactor(d); });
      if (phase === 'give' || phase === 'take') thatsAll();
      return;
    }
    flush();
  };
})();
