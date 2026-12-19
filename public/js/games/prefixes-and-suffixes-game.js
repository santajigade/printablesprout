/* Tink's Word Workshop: a prefixes and suffixes game for ages 8 to 10.
   Read the order card, snap prefix and suffix tags onto a root word on the
   conveyor belt and stamp the new word. The last level saws long words into
   their parts and picks what they mean.
   Affix meanings checked against college writing center affix lists and dictionaries.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var el = GK.el;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LEVELS = [
    { key: 'front', label: '1 Front parts', rounds: 10 },
    { key: 'back', label: '2 Back parts', rounds: 12 },
    { key: 'both', label: '3 Both ends', rounds: 8 },
    { key: 'saw', label: '4 Word saw', rounds: 8 },
  ];
  var PRE = ['un', 're', 'dis', 'pre', 'mis'], SUF = ['ful', 'less', 'ness', 'er', 'able', 'ly'];
  var MEAN = { un: 'not, or the opposite of', re: 'again', dis: 'not, or the opposite of', pre: 'before', mis: 'wrongly or badly', ful: 'full of', less: 'without', ness: 'the state of being', er: 'one who', able: 'able to be', ly: 'in a ... way' };
  var FRONT = [['not happy', 'happy', 'un'], ['the opposite of lock', 'lock', 'un'], ['not kind', 'kind', 'un'], ['not safe', 'safe', 'un'],
    ['paint again', 'paint', 're'], ['build again', 'build', 're'], ['fill again', 'fill', 're'], ['use again', 'use', 're'],
    ['not agree', 'agree', 'dis'], ['not honest', 'honest', 'dis'], ['not obey', 'obey', 'dis'],
    ['heat before', 'heat', 'pre'], ['view before', 'view', 'pre'], ['pay before', 'pay', 'pre'],
    ['spell wrongly', 'spell', 'mis'], ['place wrongly', 'place', 'mis'], ['behave badly', 'behave', 'mis'], ['read wrongly', 'read', 'mis']];
  var BACK = [['full of hope', 'hope', 'ful'], ['full of color', 'color', 'ful'], ['full of joy', 'joy', 'ful'], ['full of care', 'care', 'ful'],
    ['without fear', 'fear', 'less'], ['without a home', 'home', 'less'], ['without end', 'end', 'less'], ['without care', 'care', 'less'],
    ['the state of being dark', 'dark', 'ness'], ['the state of being kind', 'kind', 'ness'], ['the state of being sick', 'sick', 'ness'], ['the state of being soft', 'soft', 'ness'],
    ['one who teaches', 'teach', 'er'], ['one who farms', 'farm', 'er'], ['one who paints', 'paint', 'er'], ['one who builds', 'build', 'er'],
    ['able to be washed', 'wash', 'able'], ['able to be read', 'read', 'able'], ['able to be broken', 'break', 'able'], ['able to be fixed', 'fix', 'able'],
    ['in a slow way', 'slow', 'ly'], ['in a quick way', 'quick', 'ly'], ['in a sad way', 'sad', 'ly'], ['in a loud way', 'loud', 'ly']];
  var BOTH = [['not able to be broken', 'break', 'un', 'able'], ['in a way that is not fair', 'fair', 'un', 'ly'], ['not full of help', 'help', 'un', 'ful'],
    ['the state of not being kind', 'kind', 'un', 'ness'], ['not able to be read', 'read', 'un', 'able'], ['able to be filled again', 'fill', 're', 'able'],
    ['not full of respect', 'respect', 'dis', 'ful'], ['in a way that is not honest', 'honest', 'dis', 'ly'], ['the state of not being fair', 'fair', 'un', 'ness'],
    ['not able to be beaten', 'beat', 'un', 'able'], ['in a way that is not kind', 'kind', 'un', 'ly'], ['not full of thanks', 'thank', 'un', 'ful']];
  var SAW1 = [['fearless', ['fear', 'less'], 'without fear', ['full of fear', 'one who fears']],
    ['misspell', ['mis', 'spell'], 'spell wrongly', ['spell again', 'spell before']],
    ['preheat', ['pre', 'heat'], 'heat before', ['heat again', 'heat wrongly']],
    ['painter', ['paint', 'er'], 'one who paints', ['paint again', 'able to be painted']],
    ['kindness', ['kind', 'ness'], 'the state of being kind', ['in a kind way', 'not kind']],
    ['homeless', ['home', 'less'], 'without a home', ['full of homes', 'one who stays home']],
    ['disobey', ['dis', 'obey'], 'not obey', ['obey before', 'obey again']],
    ['quickly', ['quick', 'ly'], 'in a quick way', ['not quick', 'one who is quick']],
    ['rebuild', ['re', 'build'], 'build again', ['build wrongly', 'build before']]];
  var SAW2 = [['unbreakable', ['un', 'break', 'able'], 'not able to be broken', ['able to be broken again', 'one who breaks things']],
    ['dishonestly', ['dis', 'honest', 'ly'], 'in a way that is not honest', ['full of honesty', 'one who is honest']],
    ['refillable', ['re', 'fill', 'able'], 'able to be filled again', ['not able to be filled', 'filled wrongly']],
    ['unhelpful', ['un', 'help', 'ful'], 'not full of help', ['able to be helped', 'one who helps']],
    ['unthankful', ['un', 'thank', 'ful'], 'not full of thanks', ['thanking again', 'one who thanks']],
    ['unkindness', ['un', 'kind', 'ness'], 'the state of not being kind', ['in a kind way', 'kind again']],
    ['unfairly', ['un', 'fair', 'ly'], 'in a way that is not fair', ['full of fairness', 'fair before']]];

  var f, round, queue, busy, gen = 0, S = {};
  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }

  /* ---------- Art ---------- */
  var BG = '<svg class="gk-ww-bg" viewBox="0 0 760 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="760" height="460" fill="#f3e2c3"/><g fill="#e8d2a8">' +
    (function () { var s = ''; for (var y = 0; y < 300; y += 40) for (var x = 0; x < 760; x += 40) s += '<circle cx="' + (x + 20) + '" cy="' + (y + 20) + '" r="3"/>'; return s; })() +
    '</g><rect y="300" width="760" height="160" fill="#c99a62"/><g stroke="#a87a44" stroke-width="3"><path d="M0 340 H760 M0 390 H760 M0 440 H760"/><path d="M120 300 V340 M360 340 V390 M560 300 V340 M220 390 V440 M640 390 V440"/></g><g stroke="#8a6a44" stroke-width="5" fill="none" stroke-linecap="round"><path d="M640 60 V110 M628 70 H652"/><path d="M690 50 L700 120 M682 58 H710"/><circle cx="60" cy="80" r="18"/><path d="M60 98 V130"/></g><rect x="600" y="140" width="140" height="10" rx="4" fill="#a87a44"/></svg>';

  var TINK = '<svg viewBox="0 0 170 130" aria-hidden="true"><ellipse cx="80" cy="122" rx="62" ry="7" fill="rgba(0,0,0,.15)"/>' +
    '<g transform="translate(-14 4)"><g fill="#7cc47a" stroke="#2f6a32" stroke-width="3"><ellipse cx="40" cy="112" rx="13" ry="10"/><ellipse cx="108" cy="112" rx="13" ry="10"/></g></g>' +
    '<g class="gk-ww-neck"><g transform="translate(4 -4) scale(1.08)" style="transform-origin:140px 50px"><path d="M118 82 Q138 70 140 52" fill="none" stroke="#2f6a32" stroke-width="22" stroke-linecap="round"/><path d="M118 82 Q138 70 140 52" fill="none" stroke="#7cc47a" stroke-width="16" stroke-linecap="round"/>' +
    '<ellipse cx="144" cy="46" rx="22" ry="19" fill="#7cc47a" stroke="#2f6a32" stroke-width="3"/><path d="M122 38 Q144 14 166 38Z" fill="#ffc93c" stroke="#8a5a10" stroke-width="3"/><rect x="118" y="36" width="52" height="6" rx="3" fill="#ffb020" stroke="#8a5a10" stroke-width="2"/>' +
    '<g class="gk-ww-eye"><circle cx="150" cy="48" r="5" fill="#2a2020"/><circle cx="151.5" cy="46.5" r="1.6" fill="#fff"/></g><path class="gk-ww-mouth" d="M148 58 Q156 63 162 56" fill="none" stroke="#2a2020" stroke-width="2.5" stroke-linecap="round"/><circle cx="140" cy="56" r="3.5" fill="#ff9aa8" opacity=".7"/></g></g>' +
    '<g transform="translate(-14 4)">' +
    '<path d="M14 100 Q16 30 80 28 Q140 30 144 100Z" fill="#b5793a" stroke="#6a3e14" stroke-width="4"/>' +
    '<g fill="#d89a52" stroke="#6a3e14" stroke-width="2.5"><path d="M58 46 L80 38 L102 46 L104 66 L80 74 L56 66Z"/><path d="M28 74 L50 70 L56 88 L46 100 L24 100Z"/><path d="M110 70 L132 74 L136 100 L112 100 L104 88Z"/><path d="M60 82 L80 80 L100 82 L104 100 L56 100Z"/></g>' +
    '<path d="M10 100 H148" stroke="#6a3e14" stroke-width="6" stroke-linecap="round"/></g></svg>';

  var PRESS = '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="20" y="4" width="160" height="40" rx="10" fill="#5f87b3" stroke="#2b4a6e" stroke-width="4"/><circle cx="46" cy="24" r="8" fill="#ffe27a" stroke="#2b4a6e" stroke-width="3"/><circle cx="154" cy="24" r="8" fill="#ff8a7a" stroke="#2b4a6e" stroke-width="3"/><path d="M80 20 H120 M80 30 H120" stroke="#2b4a6e" stroke-width="3"/>' +
    '<g class="gk-ww-ram"><rect x="90" y="42" width="20" height="44" fill="#9aa8b8" stroke="#2b4a6e" stroke-width="3"/><rect x="56" y="84" width="88" height="22" rx="6" fill="#c2541b" stroke="#6a2a0a" stroke-width="3"/><path d="M70 95 H130" stroke="#ffd0a0" stroke-width="3" stroke-dasharray="6 5"/></g></svg>';

  /* ---------- Shared scene ---------- */
  function scene() {
    var w = el('div', { class: 'gk-ww-world' }); w.innerHTML = BG;
    S.shelf = el('div', { class: 'gk-ww-shelf', 'aria-label': 'Words shipped' });
    (S.shipped || []).forEach(function (t) { S.shelf.appendChild(el('span', { class: 'gk-ww-crate', text: t })); });
    for (var i = (S.shipped || []).length; i < lv().rounds; i++) S.shelf.appendChild(el('span', { class: 'gk-ww-crate empty' }));
    w.appendChild(S.shelf);
    S.tink = el('div', { class: 'gk-ww-tink', html: TINK });
    S.order = el('div', { class: 'gk-ww-order' });
    S.press = el('div', { class: 'gk-ww-press', html: PRESS });
    S.belt = el('div', { class: 'gk-ww-belt' });
    S.track = el('div', { class: 'gk-ww-track', 'aria-hidden': 'true' });
    var machine = el('div', { class: 'gk-ww-machine' }, [S.press, S.belt, S.track]);
    w.appendChild(el('div', { class: 'gk-ww-floor' }, [el('div', { class: 'gk-ww-boss' }, [S.tink, S.order]), machine]));
    S.world = w;
    return w;
  }
  function tinkDo(c) { S.tink.classList.remove('cheer', 'hide'); void S.tink.offsetWidth; S.tink.classList.add(c); }
  function beltMove() { S.track.classList.remove('run'); void S.track.offsetWidth; S.track.classList.add('run'); }

  /* ---------- Levels 1 to 3: build the word ---------- */
  function buildRound() {
    busy = false;
    var q = queue[round]; S.q = q; S.pre = ''; S.suf = '';
    var w = scene();
    S.order.innerHTML = '';
    S.order.appendChild(el('span', { class: 'gk-ww-otop', text: 'Order ' + (round + 1) }));
    S.order.appendChild(el('strong', { text: '"' + q.m + '"' }));
    var usePre = f.level !== 'back', useSuf = f.level !== 'front';
    S.slotP = usePre ? el('button', { type: 'button', class: 'gk-ww-slot pre', 'aria-label': 'Prefix slot. Tap to clear' }) : null;
    S.slotS = useSuf ? el('button', { type: 'button', class: 'gk-ww-slot suf', 'aria-label': 'Suffix slot. Tap to clear' }) : null;
    if (S.slotP) S.slotP.addEventListener('click', function () { if (!busy && S.pre) { S.pre = ''; drawWord(); GK.sfx.flip(); } });
    if (S.slotS) S.slotS.addEventListener('click', function () { if (!busy && S.suf) { S.suf = ''; drawWord(); GK.sfx.flip(); } });
    S.base = el('span', { class: 'gk-ww-base', text: q.b });
    S.block = el('div', { class: 'gk-ww-block' + (RM ? '' : ' slidein') }, [S.slotP, S.base, S.slotS]);
    S.belt.appendChild(S.block);
    beltMove();
    var tags = [];
    if (usePre) PRE.forEach(function (p) { tags.push({ t: p, side: 'pre' }); });
    if (useSuf) SUF.forEach(function (s) { tags.push({ t: s, side: 'suf' }); });
    S.rack = el('div', { class: 'gk-ww-rack', role: 'group', 'aria-label': 'Word part tags' });
    tags.forEach(function (g) {
      var b = el('button', { type: 'button', class: 'gk-ww-tag ' + g.side, text: g.side === 'pre' ? g.t + '-' : '-' + g.t, 'aria-label': (g.side === 'pre' ? 'prefix ' : 'suffix ') + g.t + ', means ' + MEAN[g.t] });
      b.addEventListener('pointerdown', function (e) { tagDown(e, g, b); });
      b.addEventListener('click', function () { if (S.dragged || busy) return; place(g); });
      S.rack.appendChild(b);
    });
    w.appendChild(S.rack);
    var clear = el('button', { type: 'button', class: 'gk-tool', text: '↺ Clear' });
    clear.addEventListener('click', function () { if (busy) return; S.pre = ''; S.suf = ''; drawWord(); GK.sfx.flip(); });
    var stamp = el('button', { type: 'button', class: 'gk-big gk-ww-lever', text: '⚙️ Stamp it!' });
    stamp.addEventListener('click', stampIt);
    f.area.innerHTML = '';
    f.area.appendChild(w);
    f.area.appendChild(el('div', { class: 'gk-ww-controls' }, [clear, stamp]));
    drawWord();
    f.progress(round, lv().rounds);
    var tip = { front: 'Snap a front part (prefix) onto "' + q.b + '" so it means "' + q.m + '". Then pull Stamp it!', back: 'Snap an end part (suffix) onto "' + q.b + '" so it means "' + q.m + '".', both: 'This order needs a part at BOTH ends of "' + q.b + '". Read the order carefully.' }[f.level];
    f.say(round === 0 ? tip : 'New order: "' + q.m + '".');
  }
  function drawWord() {
    if (S.slotP) { S.slotP.textContent = S.pre || '?'; S.slotP.classList.toggle('full', !!S.pre); }
    if (S.slotS) { S.slotS.textContent = S.suf || '?'; S.slotS.classList.toggle('full', !!S.suf); }
  }
  function place(g) {
    if (busy) return;
    if (g.side === 'pre') S.pre = g.t; else S.suf = g.t;
    drawWord(); GK.sfx.tap();
    var s = g.side === 'pre' ? S.slotP : S.slotS;
    s.classList.remove('snap'); void s.offsetWidth; s.classList.add('snap');
    f.say((g.side === 'pre' ? g.t + '-' : '-' + g.t) + ' means "' + MEAN[g.t] + '". Your word: ' + (S.pre || '') + S.q.b + (S.suf || '') + '.');
  }
  function tagDown(e, g, b) {
    if (busy) return;
    S.dragged = false;
    var sx = e.clientX, sy = e.clientY, ghost = null, r0 = b.getBoundingClientRect();
    function mv(ev) {
      if (!ghost && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) {
        ghost = b.cloneNode(true); ghost.classList.add('gk-ww-ghost'); ghost.style.width = r0.width + 'px';
        document.body.appendChild(ghost); b.classList.add('lift'); S.dragged = true;
      }
      if (ghost) { ghost.style.left = (ev.clientX - r0.width / 2) + 'px'; ghost.style.top = (ev.clientY - r0.height / 2) + 'px'; ev.preventDefault(); }
    }
    function up(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!ghost) return;
      ghost.remove(); b.classList.remove('lift');
      setTimeout(function () { S.dragged = false; }, 60);
      var r = S.block.getBoundingClientRect();
      if (ev.clientX >= r.left - 30 && ev.clientX <= r.right + 30 && ev.clientY >= r.top - 40 && ev.clientY <= r.bottom + 40) place(g);
      else f.say('Drop the tag onto the word on the belt.');
    }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function stampIt() {
    if (busy) return;
    var q = S.q;
    if ((S.slotP && !S.pre) && (S.slotS && !S.suf)) { f.say('Snap a tag onto each end first.'); return; }
    if (S.slotP && !S.pre && !S.slotS) { f.say('Snap a front part onto the word first.'); return; }
    if (S.slotS && !S.suf && !S.slotP) { f.say('Snap an end part onto the word first.'); return; }
    busy = true;
    S.press.classList.remove('down'); void S.press.offsetWidth; S.press.classList.add('down');
    GK.sfx.scratch();
    later(function () {
      if (S.pre === (q.p || '') && S.suf === (q.s || '')) {
        var word = (q.p || '') + q.b + (q.s || '');
        GK.good(S.block); tinkDo('cheer'); S.block.classList.add('done');
        S.base.textContent = word; if (S.slotP) S.slotP.remove(); if (S.slotS) S.slotS.remove();
        var parts = [];
        if (q.p) parts.push(q.p + '- = ' + MEAN[q.p]);
        if (q.s) parts.push('-' + q.s + ' = ' + MEAN[q.s]);
        f.say('Stamped: ' + word.toUpperCase() + '! ' + parts.join(', ') + '.', 'good');
        later(function () { ship(word); }, 1500);
      } else {
        GK.bad(); tinkDo('hide'); S.block.classList.add('puff'); later(function () { S.block.classList.remove('puff'); }, 700);
        var bad = [];
        if (S.slotP && S.pre !== (q.p || '')) bad.push(S.pre ? '"' + S.pre + '-" means "' + MEAN[S.pre] + '"' : 'this order needs a front part');
        if (S.slotS && S.suf !== (q.s || '')) bad.push(S.suf ? '"-' + S.suf + '" means "' + MEAN[S.suf] + '"' : 'this order needs an end part');
        f.say('Puff! ' + bad.join(' and ') + '. The order says "' + q.m + '". Which part matches?', 'bad');
        busy = false;
      }
    }, 380);
  }
  function ship(word) {
    S.shipped.push(word);
    S.block.classList.add('shipout'); beltMove(); GK.sfx.coin();
    var c = S.shelf.children[S.shipped.length - 1];
    if (c) { c.textContent = word; c.classList.remove('empty'); c.classList.add('new'); }
    later(next, RM ? 300 : 800);
  }

  /* ---------- Level 4: the word saw ---------- */
  function sawRound() {
    busy = false;
    var q = queue[round]; S.q = q; S.cuts = {};
    var w = scene();
    S.order.innerHTML = '';
    S.order.appendChild(el('span', { class: 'gk-ww-otop', text: 'Saw job ' + (round + 1) }));
    S.order.appendChild(el('strong', { text: q.parts.length === 3 ? 'Make 2 cuts' : 'Make 1 cut' }));
    S.plank = el('div', { class: 'gk-ww-plank' + (RM ? '' : ' slidein') });
    var letters = q.w.split('');
    letters.forEach(function (ch, i) {
      S.plank.appendChild(el('span', { class: 'gk-ww-let', text: ch }));
      if (i < letters.length - 1) (function (pos) {
        var g = el('button', { type: 'button', class: 'gk-ww-gap', 'aria-label': 'Cut after ' + q.w.slice(0, pos), 'aria-pressed': 'false' });
        g.addEventListener('click', function () { toggleCut(pos, g); });
        S.plank.appendChild(g);
      })(i + 1);
    });
    S.belt.appendChild(S.plank);
    beltMove();
    S.ctrl = el('div', { class: 'gk-ww-controls' });
    var go = el('button', { type: 'button', class: 'gk-big gk-ww-lever', text: '🪚 Saw it!' });
    go.addEventListener('click', sawIt);
    S.ctrl.appendChild(go);
    f.area.innerHTML = '';
    f.area.appendChild(w);
    f.area.appendChild(S.ctrl);
    f.progress(round, lv().rounds);
    f.say(round === 0 ? 'Tap between letters to mark where the parts join. Find the prefix or suffix you know, then press Saw it!' : 'Mark the cuts in "' + q.w + '".');
  }
  function toggleCut(pos, g) {
    if (busy || S.phase === 'mean') return;
    var n = Object.keys(S.cuts).length;
    if (S.cuts[pos]) { delete S.cuts[pos]; g.classList.remove('on'); g.setAttribute('aria-pressed', 'false'); GK.sfx.flip(); return; }
    if (n >= 2) { f.say('Two cuts is the most. Tap a cut again to move it.'); return; }
    S.cuts[pos] = 1; g.classList.add('on'); g.setAttribute('aria-pressed', 'true'); GK.sfx.scratch();
    f.say('Cut after "' + S.q.w.slice(0, pos) + '".');
  }
  function goodCuts(q) { var o = [], s = 0; for (var i = 0; i < q.parts.length - 1; i++) { s += q.parts[i].length; o.push(s); } return o; }
  function sawIt() {
    if (busy || S.phase === 'mean') return;
    var q = S.q, want = goodCuts(q), have = Object.keys(S.cuts).map(Number).sort(function (a, b) { return a - b; });
    if (!have.length) { f.say('Tap a gap between two letters to mark a cut first.'); return; }
    if (have.join() === want.join()) {
      busy = true; GK.sfx.scratch(); GK.sfx.match(); tinkDo('cheer');
      S.plank.innerHTML = '';
      q.parts.forEach(function (p, i) {
        var kind = (i === 0 && PRE.indexOf(p) >= 0 && q.parts.length > 1) ? 'pre' : (i === q.parts.length - 1 && SUF.indexOf(p) >= 0) ? 'suf' : 'root';
        S.plank.appendChild(el('span', { class: 'gk-ww-piece ' + kind, text: kind === 'pre' ? p + '-' : kind === 'suf' ? '-' + p : p }));
      });
      S.plank.classList.add('split');
      f.say('Clean cuts! Now, what does "' + q.w + '" mean?', 'good');
      later(meanings, 700);
    } else {
      GK.bad(); tinkDo('hide');
      var right = have.filter(function (h) { return want.indexOf(h) >= 0; }).length;
      var hint = right ? 'One cut is in the right place. ' : '';
      if (want.length === 2 && have.length < 2) hint += 'This word has a prefix AND a suffix. ';
      else if (want.length === 1 && have.length > 1) hint += 'This word has only two parts. ';
      f.say('Wobbly cut! ' + hint + 'Look for un, re, dis, pre or mis at the start, and ful, less, ness, er, able or ly at the end.', 'bad');
    }
  }
  function meanings() {
    var q = S.q; S.phase = 'mean'; busy = false;
    S.ctrl.innerHTML = '';
    var box = el('div', { class: 'gk-ww-means', role: 'group', 'aria-label': 'Pick the meaning' });
    GK.shuffle([q.m].concat(q.d)).forEach(function (m) {
      var b = el('button', { type: 'button', class: 'gk-ww-mean', text: m });
      b.addEventListener('click', function () { pickMeaning(m, b); });
      box.appendChild(b);
    });
    S.ctrl.appendChild(box);
  }
  function pickMeaning(m, b) {
    if (busy) return;
    var q = S.q;
    if (m === q.m) {
      busy = true; GK.good(b); GK.flash(b, true); tinkDo('cheer');
      S.press.classList.remove('down'); void S.press.offsetWidth; S.press.classList.add('down');
      f.say('Yes! ' + q.w + ' means "' + q.m + '".', 'good');
      S.plank.classList.add('done');
      later(function () { S.block = S.plank; ship(q.w); }, 1300);
    } else {
      GK.bad(); GK.flash(b, false); tinkDo('hide');
      var tips = [], n = q.parts.length;
      if (PRE.indexOf(q.parts[0]) >= 0) tips.push(q.parts[0] + '- means "' + MEAN[q.parts[0]] + '"');
      if (SUF.indexOf(q.parts[n - 1]) >= 0) tips.push('-' + q.parts[n - 1] + ' means "' + MEAN[q.parts[n - 1]] + '"');
      f.say('Not quite. ' + tips.join(', ') + '. Put the meanings together.', 'bad');
    }
  }

  /* ---------- Flow ---------- */
  function play() { S.phase = ''; if (f.level === 'saw') sawRound(); else buildRound(); }
  function next() {
    round++;
    if (round >= lv().rounds) {
      var txt = { front: 'Ten words built with un-, re-, dis-, pre- and mis-. Front parts change the meaning!', back: 'Twelve words with -ful, -less, -ness, -er, -able and -ly. Careful and careless are not the same!', both: 'Eight big words with a part at each end. You read the meaning from the outside in.', saw: 'You sawed big words into parts and worked out what they mean. That is how word detectives read new words.' }[f.level];
      GK.finish(f, { title: 'The workshop is all shipped!', text: txt, sheet: root.dataset.sheet, onReplay: start });
      var end = f.area.querySelector('.gk-end');
      if (end) {
        var shelf = el('div', { class: 'gk-ww-endshelf' });
        S.shipped.forEach(function (w) { shelf.appendChild(el('span', { class: 'gk-ww-crate', text: w })); });
        end.insertBefore(el('div', { class: 'gk-ww-endbox' }, [el('div', { class: 'gk-ww-tink cheer', html: TINK }), shelf]), end.children[1]);
      }
      return;
    }
    play();
  }
  function pickSome(list, n, key) { // spread across parts: take round-robin by key
    var groups = {}, order = [];
    GK.shuffle(list).forEach(function (x) { var k = x[key]; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(x); });
    var out = [], i = 0;
    while (out.length < n && i < 50) { order.forEach(function (k) { if (out.length < n && groups[k].length) out.push(groups[k].shift()); }); i++; }
    return GK.shuffle(out);
  }
  function start() {
    gen++; round = 0; busy = false; S.shipped = [];
    var L = f.level;
    if (L === 'front') queue = pickSome(FRONT.map(function (r) { return { m: r[0], b: r[1], p: r[2], s: '' }; }), 10, 'p');
    else if (L === 'back') queue = pickSome(BACK.map(function (r) { return { m: r[0], b: r[1], p: '', s: r[2] }; }), 12, 's');
    else if (L === 'both') queue = GK.shuffle(BOTH).slice(0, 8).map(function (r) { return { m: r[0], b: r[1], p: r[2], s: r[3] }; });
    else queue = GK.shuffle(SAW1).slice(0, 4).concat(GK.shuffle(SAW2).slice(0, 4)).map(function (r) { return { w: r[0], parts: r[1], m: r[2], d: r[3] }; });
    play();
  }

  GK.solve = function () {
    if (busy || !S.world || !document.body.contains(S.world)) return;
    var q = S.q;
    if (f.level !== 'saw') { S.pre = q.p || ''; S.suf = q.s || ''; drawWord(); stampIt(); return; }
    if (S.phase === 'mean') { var bs = S.ctrl.querySelectorAll('.gk-ww-mean'); for (var i = 0; i < bs.length; i++) if (bs[i].textContent === q.m) { pickMeaning(q.m, bs[i]); return; } return; }
    S.cuts = {}; goodCuts(q).forEach(function (c) { S.cuts[c] = 1; }); sawIt();
  };

  f = GK.frame({ root: root, rounds: 10, levels: LEVELS, onLevel: start });
  start();
})();
