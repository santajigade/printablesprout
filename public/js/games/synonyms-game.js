/* Kiko's Word Vine: a synonyms and shades of meaning game for ages 9 to 10.
   Kiko the chameleon climbs a jungle vine by catching word bugs. Level 1:
   catch the word with the same meaning. Level 2: put three close words in
   order from mild to strong on a color strip. Level 3: pick the word that fits
   a sentence best. Synonym pairs were checked in a major dictionary during the
   run. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // word, same meaning, then three words that do not mean the same
  var SAME = [
    ['big', 'large', 'tiny', 'sleepy', 'loud'],
    ['quick', 'fast', 'slow', 'round', 'kind'],
    ['begin', 'start', 'finish', 'borrow', 'laugh'],
    ['tired', 'exhausted', 'rested', 'hungry', 'tall'],
    ['angry', 'mad', 'calm', 'curly', 'early'],
    ['strange', 'odd', 'normal', 'heavy', 'sweet'],
    ['brave', 'courageous', 'fearful', 'sticky', 'green'],
    ['scared', 'afraid', 'fearless', 'salty', 'late'],
    ['quiet', 'silent', 'noisy', 'bumpy', 'cold'],
    ['smart', 'clever', 'foolish', 'windy', 'thin'],
    ['easy', 'simple', 'difficult', 'purple', 'wet'],
  ];
  // shades of meaning: mild to strong, with what changes
  var SHADES = [
    { w: ['drizzle', 'rain', 'downpour'], about: 'how hard it rains', hue: 205 },
    { w: ['breeze', 'wind', 'gale'], about: 'how strong the wind blows', hue: 190 },
    { w: ['annoyed', 'angry', 'furious'], about: 'how angry someone feels', hue: 8 },
    { w: ['nervous', 'scared', 'terrified'], about: 'how afraid someone feels', hue: 270 },
    { w: ['damp', 'wet', 'soaked'], about: 'how wet something is', hue: 215 },
    { w: ['cool', 'cold', 'freezing'], about: 'how cold it is', hue: 195 },
    { w: ['warm', 'hot', 'boiling'], about: 'how hot it is', hue: 18 },
    { w: ['whisper', 'talk', 'shout'], about: 'how loud a voice is', hue: 320 },
    { w: ['walk', 'jog', 'sprint'], about: 'how fast someone moves', hue: 120 },
  ];
  // sentence with ___, the best word first, then two close words that do not fit
  var FIT = [
    ['Please ___ so you do not wake the baby.', 'whisper', 'shout', 'yell', 'A sleeping baby needs a soft voice.'],
    ['I got caught in the ___ and came home soaked.', 'downpour', 'drizzle', 'mist', 'Soaked means very wet, so the rain must be heavy.'],
    ['The soup is ___, so let it cool before you eat it.', 'boiling', 'chilly', 'cool', 'You only wait for soup to cool when it is very hot.'],
    ['Mia ___ across the field to catch the bus before it left.', 'sprinted', 'strolled', 'tiptoed', 'To catch a leaving bus you move as fast as you can.'],
    ['The ant is so ___ that you need to look closely to see it.', 'tiny', 'huge', 'tall', 'Looking closely is for something very small.'],
    ['Grandpa ___ the hot cocoa slowly so he would not burn his tongue.', 'sipped', 'gulped', 'slurped', 'Slowly and carefully means small drinks.'],
    ['The library is a ___ place, so please use soft voices.', 'quiet', 'noisy', 'loud', 'Soft voices fit a calm, silent room.'],
    ['The kitten took a tiny ___ of the cheese and walked away.', 'nibble', 'feast', 'gulp', 'A tiny bite is a nibble.'],
    ['A gentle ___ made the leaves dance.', 'breeze', 'gale', 'storm', 'Gentle means soft, and a breeze is a light wind.'],
    ['The towel is only a little ___, so it will dry fast.', 'damp', 'soaked', 'dripping', 'A little wet is damp.'],
    ['Our team was ___ to win the big final.', 'thrilled', 'gloomy', 'bored', 'Winning a final makes you very happy.'],
    ['The prize pumpkin was ___, as big as a car.', 'enormous', 'little', 'slim', 'As big as a car is far bigger than big.'],
    ['Leo ___ at the funny joke until his sides hurt.', 'laughed', 'frowned', 'sighed', 'Funny jokes make you laugh.'],
  ];
  var LEVELS = [
    { key: 'same', label: '1. Same meaning', rounds: 10 },
    { key: 'shades', label: '2. Shades of meaning', rounds: 8 },
    { key: 'fit', label: '3. Best fit', rounds: 10 },
  ];
  var SKINS = ['#6cc04a', '#3fb0a0', '#4a9ad8', '#8a6ad8', '#d85aa8', '#e8743a', '#e8b82a', '#9ac43a', '#3ac47a', '#2a9ae0', '#c24ad8'];

  var f, L, round, busy = false, wrongs, deck, cur, world, panel, tray, kiko, kbox, bloom, slots, skin = 0;

  function kikoSvg() {
    return '<svg class="gk-sy-kiko" viewBox="0 0 150 120" role="img" aria-label="Kiko the chameleon">' +
      '<path class="gk-sy-tail" d="M30 66 Q4 70 6 92 Q10 112 30 106 Q44 100 36 90 Q30 84 22 90 Q18 96 26 98" fill="none" stroke-width="10" stroke-linecap="round"/>' +
      '<path class="gk-sy-skin2" d="M30 66 Q4 70 6 92 Q10 112 30 106 Q44 100 36 90 Q30 84 22 90 Q18 96 26 98" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 7"/>' +
      '<path d="M46 80 L40 100 M62 82 L62 102 M84 80 L90 100" stroke="#2a4a1a" stroke-width="6" stroke-linecap="round"/>' +
      '<path class="gk-sy-skin" d="M28 70 Q40 40 76 44 Q104 46 108 70 Q100 88 66 86 Q36 86 28 70Z" stroke="#2a4a1a" stroke-width="3"/>' +
      '<path d="M40 50 Q52 38 66 42 Q80 36 94 46" fill="none" stroke="#2a4a1a" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>' +
      '<path d="M40 76 Q66 84 100 74" fill="none" stroke="#fff" stroke-width="4" opacity=".45" stroke-linecap="round"/>' +
      '<path class="gk-sy-skin" d="M96 50 Q104 28 124 34 Q144 40 142 60 Q138 74 116 76 Q100 76 96 50Z" stroke="#2a4a1a" stroke-width="3"/>' +
      '<path d="M104 38 Q112 22 126 28" fill="none" stroke="#2a4a1a" stroke-width="3"/>' +
      '<line class="gk-sy-tongue" x1="138" y1="64" x2="150" y2="64" stroke="#f0608a" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M120 66 Q130 70 140 64" fill="none" stroke="#2a4a1a" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="122" cy="48" r="11" fill="#fff" stroke="#2a4a1a" stroke-width="3"/>' +
      '<g class="gk-sy-pupil"><circle cx="125" cy="48" r="5" fill="#222"/><circle cx="127" cy="46" r="1.8" fill="#fff"/></g>' +
      '</svg>';
  }

  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function pop(el, cls) { if (!el) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
  function climb() {
    var p = round / L.rounds;
    kbox.style.bottom = (3 + p * 74) + '%';
    var leaves = world.querySelectorAll('.gk-sy-leaf');
    for (var i = 0; i < leaves.length; i++) leaves[i].classList.toggle('on', i < Math.round(p * leaves.length));
  }
  function recolor() { skin = (skin + 1) % SKINS.length; kiko.style.setProperty('--kc', SKINS[skin]); }

  function buildLevel() {
    L = lv(); round = 0; busy = false;
    f.area.innerHTML = '';
    world = GK.el('div', { class: 'gk-sy-world' });
    var vine = '<svg class="gk-sy-vine" viewBox="0 0 90 400" preserveAspectRatio="none" aria-hidden="true"><path d="M45 400 C10 340 80 300 45 240 C10 180 80 140 45 80 C25 50 45 30 45 20" fill="none" stroke="#5a7a2a" stroke-width="9" stroke-linecap="round"/></svg>';
    var leaves = '';
    for (var i = 0; i < 8; i++) leaves += '<span class="gk-sy-leaf" style="bottom:' + (8 + i * 10.5) + '%;' + (i % 2 ? 'left:52px' : 'left:4px;transform:scaleX(-1)') + '"></span>';
    world.innerHTML = '<svg class="gk-sy-bg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="sysky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4f2d0"/><stop offset="1" stop-color="#9fd8a0"/></linearGradient></defs>' +
      '<rect width="800" height="420" fill="url(#sysky)"/>' +
      '<path d="M0 0 Q60 70 0 140Z M800 0 Q730 90 800 170Z M160 0 Q190 50 240 30 Q200 0 160 0Z M520 0 Q560 60 640 30 Q600 0 520 0Z" fill="#5fae5a" opacity=".7"/>' +
      '<path d="M0 420 Q100 330 220 390 Q340 320 460 380 Q600 320 800 380 V420Z" fill="#4f9a48"/>' +
      '<g fill="#3f8a3a" opacity=".55"><ellipse cx="740" cy="300" rx="70" ry="30"/><ellipse cx="300" cy="380" rx="90" ry="26"/></g>' +
      '<g fill="#fff8b0" opacity=".7"><circle cx="300" cy="80" r="3"/><circle cx="620" cy="140" r="2.5"/><circle cx="700" cy="60" r="3"/><circle cx="420" cy="40" r="2"/></g></svg>' +
      '<div class="gk-sy-col">' + vine + leaves + '<span class="gk-sy-bloom" aria-hidden="true"></span></div>';
    kbox = GK.el('div', { class: 'gk-sy-kbox' }); kbox.innerHTML = kikoSvg(); kiko = kbox.firstChild;
    kiko.style.setProperty('--kc', SKINS[skin]);
    world.appendChild(kbox);
    bloom = world.querySelector('.gk-sy-bloom');
    panel = GK.el('div', { class: 'gk-sy-panel' });
    tray = GK.el('div', { class: 'gk-sy-tray', role: 'group', 'aria-label': 'Word bugs' });
    world.appendChild(panel); world.appendChild(tray);
    f.area.appendChild(world);
    if (L.key === 'same') deck = GK.shuffle(SAME).slice(0, L.rounds);
    else if (L.key === 'shades') deck = GK.shuffle(SHADES).slice(0, L.rounds);
    else deck = GK.shuffle(FIT).slice(0, L.rounds);
    f.progress(0, L.rounds);
    climb();
    next();
  }

  function next() {
    if (round >= L.rounds) { end(); return; }
    cur = deck[round]; wrongs = 0; panel.innerHTML = ''; tray.innerHTML = '';
    if (L.key === 'shades') return nextShades();
    var opts, card = GK.el('div', { class: 'gk-sy-card' });
    if (L.key === 'same') {
      card.innerHTML = '<span class="gk-sy-ask">Catch a word that means the same as</span><strong class="gk-sy-head">' + cur[0] + '</strong>';
      opts = cur.slice(1);
    } else {
      var parts = cur[0].split('___');
      card.innerHTML = '<span class="gk-sy-ask">Which word fits best?</span><p class="gk-sy-sent">' + parts[0] + '<span class="gk-sy-blank">?</span>' + parts[1] + '</p>';
      opts = cur.slice(1, 4);
    }
    panel.appendChild(card); pop(card, 'in');
    GK.shuffle(opts).forEach(function (w, k) { tray.appendChild(bug(w, k)); });
    if (L.key === 'same') f.say(round === 0 ? 'Drag the bug with the same meaning to Kiko, or tap it. Watch out for opposites!' : 'Same meaning as "' + cur[0] + '"?');
    else f.say(round === 0 ? 'All three words are close, but only one fits the sentence. Drag it into the gap or tap it.' : 'Read the whole sentence. Which word fits?');
  }

  function bug(w, k) {
    var b = GK.el('button', { type: 'button', class: 'gk-sy-bug', 'aria-label': 'Word bug: ' + w });
    b.innerHTML = '<span class="gk-sy-wings" aria-hidden="true"></span><span class="gk-sy-bw">' + w + '</span>';
    b.style.animationDelay = (-k * 0.7) + 's';
    b.dataset.w = w;
    dragify(b, function () { return L.key === 'same' ? [kbox] : [panel.querySelector('.gk-sy-blank')]; }, function (o) { pickWord(b); });
    return b;
  }

  // drag a piece and drop it on one of the targets; a plain tap calls onTap
  function dragify(b, targets, onDrop, onTap) {
    var sx, sy, drag = false, id = null;
    function over(e) { var o = null; targets().forEach(function (t) { if (!t) return; var r = t.getBoundingClientRect(); if (e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20) o = t; }); return o; }
    b.addEventListener('pointerdown', function (e) {
      if (busy || b.disabled) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; drag = false;
      try { b.setPointerCapture(id); } catch (x) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (id !== e.pointerId) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!drag && Math.abs(dx) + Math.abs(dy) > 8) { drag = true; b.classList.add('drag'); GK.sfx.tap(); }
      if (drag) {
        b.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.06)';
        var o = over(e); targets().forEach(function (t) { if (t) t.classList.toggle('hover', t === o); });
      }
    });
    function up(e) {
      if (id !== e.pointerId) return;
      id = null; b.classList.remove('drag');
      targets().forEach(function (t) { if (t) t.classList.remove('hover'); });
      if (drag) { b.dataset.dragged = '1'; var o = over(e); b.style.transform = ''; if (o) onDrop(o); }
    }
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', function (e) { if (id === e.pointerId) { id = null; b.classList.remove('drag'); b.style.transform = ''; } });
    b.addEventListener('click', function () {
      if (b.dataset.dragged) { delete b.dataset.dragged; return; }
      if (busy || b.disabled) return;
      (onTap || onDrop)(null);
    });
  }

  function pickWord(b) {
    if (busy) return;
    var ans = L.key === 'same' ? cur[1] : cur[1];
    if (b.dataset.w === ans) return catchBug(b);
    wrongs++;
    GK.bad(); GK.flash(b, false); pop(kiko, 'hmm');
    var tip;
    if (L.key === 'same') {
      tip = b.dataset.w === cur[2] ? '"' + b.dataset.w + '" is the opposite of "' + cur[0] + '". Kiko wants the same meaning.' : '"' + b.dataset.w + '" means something else. Try putting each word in "It was very ' + cur[0] + '."';
    } else {
      tip = '"' + b.dataset.w + '" is close, but it does not fit here. ' + cur[4];
    }
    if (wrongs >= 2) { tray.querySelectorAll('.gk-sy-bug').forEach(function (t) { if (t.dataset.w === ans) t.classList.add('glow'); }); tip += ' Look for the glowing bug.'; }
    f.say(tip, 'bad');
  }

  function catchBug(b) {
    busy = true;
    var tgt = L.key === 'same' ? kiko : panel.querySelector('.gk-sy-blank');
    var r1 = b.getBoundingClientRect(), r2 = tgt.getBoundingClientRect();
    var tx = L.key === 'same' ? r2.left + r2.width * 0.92 : r2.left + r2.width / 2, ty = L.key === 'same' ? r2.top + r2.height * 0.5 : r2.top + r2.height / 2;
    pop(kiko, 'zap');
    if (!REDUCED) {
      b.style.transition = 'transform .35s cubic-bezier(.5,-0.4,.7,1), opacity .35s';
      b.style.transform = 'translate(' + (tx - r1.left - r1.width / 2) + 'px,' + (ty - r1.top - r1.height / 2) + 'px) scale(.3)';
      b.style.opacity = L.key === 'same' ? '0' : '.2';
    } else b.style.visibility = 'hidden';
    b.disabled = true;
    GK.good(tgt);
    setTimeout(function () {
      if (L.key === 'fit') { var bl = panel.querySelector('.gk-sy-blank'); bl.textContent = cur[1]; bl.classList.add('done'); }
      else { var h = panel.querySelector('.gk-sy-head'); h.textContent = cur[0] + ' = ' + cur[1]; h.classList.add('done'); }
      won(L.key === 'same' ? '"' + cur[0] + '" and "' + cur[1] + '" mean the same. Yum! Kiko climbs higher.' : '"' + cur[1] + '" fits best. ' + cur[4]);
    }, REDUCED ? 40 : 360);
  }

  function won(text) {
    recolor(); pop(kiko, 'yay');
    round++;
    f.progress(round, L.rounds);
    GK.sfx.count(round + 2);
    climb();
    f.say(text, 'good');
    setTimeout(function () { busy = false; next(); }, REDUCED ? 900 : 1250);
  }

  /* Level 2: order three words from mild to strong */
  function nextShades() {
    var card = GK.el('div', { class: 'gk-sy-card' });
    card.innerHTML = '<span class="gk-sy-ask">Put them in order: ' + cur.about + '</span>';
    var strip = GK.el('div', { class: 'gk-sy-strip' });
    slots = [];
    for (var i = 0; i < 3; i++) {
      var s = GK.el('button', { type: 'button', class: 'gk-sy-slot', 'aria-label': ['Mildest', 'Middle', 'Strongest'][i] + ' slot' });
      s.style.background = 'hsl(' + cur.hue + ', 70%, ' + (86 - i * 20) + '%)';
      s.innerHTML = '<span class="gk-sy-lbl">' + ['a little', 'more', 'the most'][i] + '</span>';
      s.dataset.i = i;
      s.addEventListener('click', function (e) { unslot(e.currentTarget); });
      strip.appendChild(s); slots.push(s);
    }
    card.appendChild(strip);
    panel.appendChild(card); pop(card, 'in');
    GK.shuffle(cur.w).forEach(function (w) {
      var b = GK.el('button', { type: 'button', class: 'gk-sy-chip', 'aria-label': 'Word ' + w, text: w });
      b.dataset.w = w;
      dragify(b, function () { return slots; }, function (o) { place(b, o); }, function () { place(b, null); });
      tray.appendChild(b);
    });
    f.say(round === 0 ? 'These words are close, but some are stronger. Drag each word onto the strip, mildest first. Tapping a word sends it to the next empty spot.' : 'Which word is the mildest? Which is the strongest?');
  }

  function place(b, slot) {
    if (busy) return;
    if (!slot || slot.dataset.w) slot = slots.filter(function (s) { return !s.dataset.w; })[0];
    if (!slot) return;
    GK.sfx.pop();
    slot.dataset.w = b.dataset.w;
    var c = GK.el('span', { class: 'gk-sy-in', text: b.dataset.w }); slot.appendChild(c);
    b.style.display = 'none';
    if (slots.every(function (s) { return s.dataset.w; })) setTimeout(check, REDUCED ? 50 : 350);
  }

  function unslot(s) {
    if (busy || !s.dataset.w) return;
    var w = s.dataset.w; delete s.dataset.w;
    var c = s.querySelector('.gk-sy-in'); if (c) c.remove();
    tray.querySelectorAll('.gk-sy-chip').forEach(function (b) { if (b.dataset.w === w) b.style.display = ''; });
    GK.sfx.tap();
  }

  function check() {
    var bad = slots.filter(function (s, i) { return s.dataset.w !== cur.w[i]; });
    if (!bad.length) {
      busy = true;
      slots.forEach(function (s, i) { setTimeout(function () { pop(s, 'ok'); GK.sfx.count(i + 4); }, i * 160); });
      GK.good(slots[2]);
      setTimeout(function () { won(cur.w.join(', ') + '. Each word is a step stronger. Kiko turns a new color!'); }, REDUCED ? 100 : 520);
      return;
    }
    wrongs++;
    GK.bad(); pop(kiko, 'hmm');
    busy = true;
    bad.forEach(function (s) { pop(s, 'gk-no'); });
    setTimeout(function () {
      bad.forEach(function (s) { unslot(s); });
      busy = false;
      var tip = 'Not quite. Think about ' + cur.about + '. Which word is the gentlest?';
      if (wrongs >= 2) tip = 'Hint: the mildest is "' + cur.w[0] + '" and the strongest is "' + cur.w[2] + '".';
      f.say(tip, 'bad');
    }, REDUCED ? 300 : 600);
  }

  function end() {
    bloom.classList.add('on');
    var t = L.key === 'same' ? 'Kiko reached the top!' : L.key === 'shades' ? 'A rainbow of strong and gentle words!' : 'Every sentence has its perfect word!';
    var msg = L.key === 'same' ? 'You caught 10 words with the same meaning. Next, try putting close words in order.' : L.key === 'shades' ? 'You sorted 8 sets of words from mild to strong, like drizzle, rain and downpour.' : 'You picked the best word for 10 sentences. That is what good writers do.';
    setTimeout(function () { GK.finish(f, { title: t, text: msg, sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again' }); }, REDUCED ? 0 : 500);
  }

  GK.solve = function () {
    if (busy || !tray || !document.body.contains(tray) || round >= L.rounds) return;
    if (L.key === 'shades') {
      var i = slots.filter(function (s) { return s.dataset.w; }).length, b = null;
      if (slots.some(function (s, k) { return s.dataset.w && s.dataset.w !== cur.w[k]; })) { slots.forEach(unslot); i = 0; }
      tray.querySelectorAll('.gk-sy-chip').forEach(function (x) { if (x.dataset.w === cur.w[i]) b = x; });
      if (b) place(b, slots[i]);
      return;
    }
    tray.querySelectorAll('.gk-sy-bug').forEach(function (x) { if (x.dataset.w === cur[1] && !x.disabled) pickWord(x); });
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 10, onLevel: buildLevel });
  buildLevel();
})();
