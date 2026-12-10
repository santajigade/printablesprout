/* Inky's Print Shop: a punctuation and capitalization game for ages 9 to 10.
   Inky the octopus runs the print shop under the sea. Every sentence has lost its
   marks. Drag periods, question marks, exclamation points, commas and apostrophes
   into place and tap words that need a capital letter, then print the sentence
   into the Reef Gazette. Rules checked against Purdue OWL (commas, apostrophes),
   state ELA standards (L.1.2) and capitalization guides read for this game.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Sentence code: ~ = a comma that is fine either way (the comma before "and" in a list),
     + = an exclamation point where a period is also fine. */
  var LEVELS = [
    { key: 'end', label: '1 End marks', cap: 'start', end: true, marks: ['.', '?', '!'], shuffle: false,
      tip: 'Drag a period, question mark or exclamation point to the end. Tap a word to give it a capital.',
      list: ['My sister painted a blue whale.', 'Do you like to swim in the lake?', 'What a huge wave that was!', 'Where did you put the red crayon?',
        'Grandpa makes pancakes every Sunday.', 'Watch out for the puddle!+', 'The bus is late. Can we walk to school?',
        'Look at that rainbow!+ Do you see the purple stripe?', 'Why is the sky so pink tonight? Maybe it will be sunny tomorrow.',
        'I found a shell. It has tiny stripes. What a lucky day!'] },
    { key: 'caps', label: '2 Capitals', cap: 'all', marks: [], shuffle: true,
      tip: 'Tap every word that needs a capital letter. Tap again to make it small.',
      list: ['On Monday, Leo and I went to the zoo.', 'My cousin Rosa lives in Austin, Texas.', 'We carve pumpkins for Halloween every fall.',
        'In July, my family drove to Canada.', 'Ben and Priya have soccer practice on Thursday.', 'Last winter, Grace and I built a snow fort in Chicago.',
        'Is Thanksgiving in November this year?', 'Omar and his dad visited Mexico in the summer.'] },
    { key: 'commas', label: '3 Commas', comma: true, end: true, marks: [',', '.', '?', '!'], shuffle: true,
      tip: 'Drag commas into the gaps, and finish with an end mark.',
      list: ['We packed apples, grapes,~ and cheese for the picnic.', 'Yes, I can help you carry the boxes.', 'My grandma was born on May 3, 1960.',
        'Our class trip is to Boston, Massachusetts.', 'Well, that was the longest hike ever!+', 'Maya likes to draw, sing,~ and dance.',
        'Did you visit Seattle, Washington, last summer?', 'Yes, we saw ducks, geese,~ and swans at the pond in Denver, Colorado.'] },
    { key: 'apos', label: '4 Apostrophes', apos: true, end: true, marks: ["'", '.', '?', '!'], shuffle: true,
      tip: 'Drop the apostrophe on a word, then choose where it goes. Finish with an end mark.',
      list: ["Don't forget your lunch!+", "The dog's bowl is empty.", "It's raining, so we can't go outside.", 'The cat licked its paw.',
        "Both of my brothers' bikes have flat tires.", "I'm sure Rosa's kite will fly.", "All three puppies' tails were wagging.",
        "It's time to give the hamster its dinner."] },
    { key: 'editor', label: '5 Chief editor', cap: 'all', comma: true, apos: true, end: true, marks: [',', "'", '.', '?', '!'], shuffle: true,
      tip: 'Everything is missing! Capitals, commas, apostrophes and end marks.',
      list: ["Omar and I can't wait for Thanksgiving!+", "Yes, Priya's party is on April 9, 2027.", 'Did Leo pack socks, boots,~ and mittens for the trip?',
        "Well, it's the coldest day this winter in Chicago.", 'Our class wrote letters to kids in Mumbai, India.', "The twins' birthday is next Sunday.",
        'What a big storm we had in March!', "We're reading a book about Mexico, Canada,~ and Peru."] },
  ];
  var DAYS = 'monday tuesday wednesday thursday friday saturday sunday'.split(' ');
  var MONTHS = 'january february march april may june july august september october november december'.split(' ');
  var HOLIDAYS = ['halloween', 'thanksgiving'];
  var PLACES = 'austin texas canada chicago mexico boston massachusetts seattle washington denver colorado mumbai india peru'.split(' ');
  var REGIONS = 'texas massachusetts washington colorado india'.split(' ');
  var SEASONS = ['spring', 'summer', 'fall', 'winter'];
  var EXPAND = { "don't": 'do not', "can't": 'cannot', "it's": 'it is', "i'm": 'I am', "we're": 'we are', "didn't": 'did not' };
  var MARKNAME = { '.': 'period', '?': 'question mark', '!': 'exclamation point', ',': 'comma', "'": 'apostrophe' };

  var f, lv, order, round, S = null, sel = '', busy = false, tries = 0, printed = [], idleT = null, dragged = false;

  /* ---------- Parse a correct sentence into tokens ---------- */
  function parse(s) {
    var toks = s.split(' ').map(function (t) {
      var m = t.match(/^(.*?)([,.!?~+]*)$/), core = m[1], tr = m[2];
      var need = tr.indexOf(',') >= 0 ? ',' : tr.indexOf('?') >= 0 ? '?' : tr.indexOf('!') >= 0 ? '!' : tr.indexOf('.') >= 0 ? '.' : '';
      return { core: core, letters: core.replace("'", ''), apos: core.indexOf("'"), cap: /^[A-Z]/.test(core), need: need,
        opt: tr.indexOf('~') >= 0, alt: tr.indexOf('+') >= 0 ? '.' : '' };
    });
    toks.forEach(function (t, i) { t.start = i === 0 || /[.?!]/.test(toks[i - 1].need); t.digit = /^[0-9]/.test(t.core); });
    return toks;
  }
  function gapOpen(t) {
    if (!t.need) return true;
    return t.need === ',' ? !!lv.comma : !!lv.end;
  }
  function capOpen(t) { return !t.digit && (lv.cap === 'all' || lv.cap === 'start'); }

  function newRound() {
    var toks = parse(order[round]);
    S = { toks: toks, cap: [], apos: [], gap: [], picking: -1 };
    toks.forEach(function (t, i) {
      S.cap[i] = lv.cap === 'all' ? false : lv.cap === 'start' ? (t.start ? false : t.cap) : t.cap;
      if (t.digit) S.cap[i] = false;
      S.apos[i] = lv.apos ? -1 : t.apos;
      S.gap[i] = gapOpen(t) ? '' : t.need;
    });
    tries = 0; sel = ''; busy = false;
    render();
    f.say(lv.tip);
    wake();
  }

  function shown(i) {
    var t = S.toks[i], w = t.letters.toLowerCase();
    if (S.cap[i]) w = w.charAt(0).toUpperCase() + w.slice(1);
    if (S.apos[i] >= 0) w = w.slice(0, S.apos[i]) + "'" + w.slice(S.apos[i]);
    return w;
  }

  /* ---------- Art ---------- */
  function scene() {
    var arms = '';
    [[-58, 30, -88, 80], [-40, 40, -60, 96], [-18, 46, -26, 104], [4, 48, 8, 106], [24, 46, 40, 102], [42, 38, 70, 92], [56, 26, 96, 62], [-62, 14, -100, 40]].forEach(function (a, i) {
      arms += '<path class="gk-pp-arm" style="animation-delay:' + (-i * .3) + 's" d="M' + a[0] + ' ' + a[1] + ' q' + ((a[2] - a[0]) / 2 + (i % 2 ? 14 : -14)) + ' ' + ((a[3] - a[1]) / 2) + ' ' + (a[2] - a[0]) + ' ' + (a[3] - a[1]) + '" stroke="#f07c6c" stroke-width="15" fill="none" stroke-linecap="round"/>';
    });
    var kelp = '';
    [[24, 0], [250, 1], [538, 0], [790, 1]].forEach(function (k) {
      kelp += '<path class="gk-pp-kelp" d="M' + k[0] + ' 260 q-14 -40 0 -80 q14 -40 0 -80" stroke="' + (k[1] ? '#3fae7a' : '#57c18c') + '" stroke-width="10" fill="none" stroke-linecap="round"/>';
    });
    var bub = '';
    for (var i = 0; i < 7; i++) bub += '<circle class="gk-pp-bub" style="animation-delay:' + (-i * 1.1) + 's" cx="' + (40 + i * 108) + '" cy="250" r="' + (4 + i % 3 * 2) + '" fill="none" stroke="#d6f4ff" stroke-width="2"/>';
    return '<svg viewBox="0 0 800 260" class="gk-pp-svg" role="img" aria-label="Inky the octopus in an underwater print shop next to a printing press and a newspaper page">' +
      '<defs><linearGradient id="gk-pp-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#53c2e8"/><stop offset="1" stop-color="#1f7fb8"/></linearGradient></defs>' +
      '<rect width="800" height="260" fill="url(#gk-pp-sea)"/><g opacity=".18" fill="#fff"><path d="M60 0 l40 0 l-70 260 h-30Z"/><path d="M330 0 h30 l-40 260 h-40Z"/></g>' +
      kelp + '<path d="M0 232 Q200 214 400 230 T800 226 V260 H0Z" fill="#f4d79a"/><g fill="#e8c27a"><circle cx="120" cy="246" r="4"/><circle cx="460" cy="244" r="3"/><circle cx="700" cy="248" r="4"/></g>' +
      '<path d="M640 236 l10 -16 l10 16 l-10 -4Z" fill="#ff9fb8"/><path d="M168 240 q8 -14 16 0Z" fill="#ffd2a0"/>' + bub +
      // printing press
      '<g class="gk-pp-press"><rect x="262" y="120" width="190" height="104" rx="14" fill="#6c7bd6" stroke="#3e4a9e" stroke-width="5"/>' +
      '<rect x="284" y="136" width="146" height="40" rx="8" fill="#e9ecff" stroke="#3e4a9e" stroke-width="3"/>' +
      '<g class="gk-pp-plate"><rect x="300" y="60" width="114" height="16" rx="6" fill="#ffb347" stroke="#c77a12" stroke-width="3"/><rect x="350" y="20" width="14" height="44" fill="#9aa4e6" stroke="#3e4a9e" stroke-width="3"/></g>' +
      '<rect x="262" y="12" width="190" height="16" rx="8" fill="#3e4a9e"/><rect x="266" y="24" width="12" height="100" fill="#3e4a9e"/><rect x="436" y="24" width="12" height="100" fill="#3e4a9e"/>' +
      '<g class="gk-pp-roll" style="transform-origin:300px 200px"><circle cx="300" cy="200" r="16" fill="#ffd23f" stroke="#c79a00" stroke-width="4"/><path d="M300 186 v28 M286 200 h28" stroke="#c79a00" stroke-width="3"/></g>' +
      '<g class="gk-pp-roll" style="transform-origin:414px 200px"><circle cx="414" cy="200" r="16" fill="#ffd23f" stroke="#c79a00" stroke-width="4"/><path d="M414 186 v28 M400 200 h28" stroke="#c79a00" stroke-width="3"/></g>' +
      '<circle cx="357" cy="200" r="9" fill="#ff7aa2"/><g class="gk-pp-sheet"><rect x="292" y="142" width="130" height="28" rx="4" fill="#fff"/><path d="M302 152 h90 M302 161 h70" stroke="#9aa4e6" stroke-width="4" stroke-linecap="round"/></g></g>' +
      // newspaper
      '<g transform="rotate(2 668 128)"><rect x="566" y="22" width="204" height="206" rx="6" fill="#fffdf6" stroke="#2e3a6e" stroke-width="4"/>' +
      '<text x="668" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#2e3a6e" letter-spacing="1">REEF GAZETTE</text>' +
      '<path d="M580 60 h176" stroke="#2e3a6e" stroke-width="3"/><g class="gk-pp-lines"></g></g>' +
      // Inky
      '<g class="gk-pp-inky"><g class="gk-pp-inkyb">' + '<g transform="translate(150 118)">' + arms +
      '<ellipse cx="0" cy="-8" rx="66" ry="60" fill="#ff8f7e"/><ellipse cx="-22" cy="-38" rx="18" ry="11" fill="#ffb3a6" opacity=".8"/>' +
      '<path d="M-58 -42 q58 -44 116 0 l-6 8 q-52 -32 -104 0Z" fill="#2fbf9f"/><path d="M-6 -60 h40 l-4 10 h-36Z" fill="#1f8f77"/>' +
      '<g class="gk-pp-eyes"><circle cx="-22" cy="-2" r="15" fill="#fff"/><circle cx="22" cy="-2" r="15" fill="#fff"/><circle class="gk-pp-pup" cx="-19" cy="0" r="7" fill="#2a2440"/><circle class="gk-pp-pup" cx="25" cy="0" r="7" fill="#2a2440"/><circle cx="-16" cy="-3" r="2.5" fill="#fff"/><circle cx="28" cy="-3" r="2.5" fill="#fff"/></g>' +
      '<g class="gk-pp-shut" opacity="0"><path d="M-34 0 q12 8 24 0 M10 0 q12 8 24 0" stroke="#2a2440" stroke-width="4" fill="none" stroke-linecap="round"/></g>' +
      '<g fill="none" stroke="#5a3a8a" stroke-width="4"><circle cx="-22" cy="-2" r="19"/><circle cx="22" cy="-2" r="19"/><path d="M-3 -4 h6"/></g>' +
      '<path class="gk-pp-mouth" d="M-12 26 q12 12 24 0" stroke="#7a2a3a" stroke-width="4" fill="#ff5a7a" stroke-linecap="round"/>' +
      '<circle cx="-44" cy="20" r="8" fill="#ff6f91" opacity=".6"/><circle cx="44" cy="20" r="8" fill="#ff6f91" opacity=".6"/></g></g>' +
      '<g class="gk-pp-q" opacity="0"><text x="216" y="44" font-size="40" font-weight="800" fill="#fff">?</text></g>' +
      '<g class="gk-pp-zz" opacity="0"><text x="214" y="50" font-size="26" font-weight="800" fill="#fff">z</text><text x="234" y="28" font-size="18" font-weight="800" fill="#fff">z</text></g></g>' +
      '</svg>';
  }

  function mood(m) {
    var h = f.area.querySelector('.gk-pp-inky'); if (!h) return;
    h.classList.remove('cheer', 'think', 'sleep'); void h.getBBox();
    if (m) h.classList.add(m);
  }
  function wake() {
    clearTimeout(idleT);
    var h = f.area.querySelector('.gk-pp-inky');
    if (h && h.classList.contains('sleep')) mood('');
    idleT = setTimeout(function () { if (S && !busy) { mood('sleep'); f.say('Inky dozed off at the desk. Press Check and print when you are ready, or tap Hint.'); } }, 25000);
  }

  function paperLines() {
    var g = f.area.querySelector('.gk-pp-lines'); if (!g) return;
    var n = lv.list.length, step = 156 / n, h = '';
    for (var i = 0; i < n; i++) {
      var y = 72 + i * step;
      if (i < printed.length) {
        var txt = printed[i].replace(/&/g, '&amp;').replace(/</g, '&lt;');
        h += '<text class="' + (i === printed.length - 1 ? 'gk-pp-new' : '') + '" x="580" y="' + (y + step * .62).toFixed(1) + '" font-size="' + Math.min(11, step * .62).toFixed(1) + '" fill="#2e3a6e"' +
          (txt.length > 30 ? ' textLength="176" lengthAdjust="spacingAndGlyphs"' : '') + '>' + txt + '</text>';
      } else h += '<rect x="580" y="' + (y + step * .3).toFixed(1) + '" width="' + (120 + (i * 37) % 56) + '" height="' + Math.max(3, step * .3).toFixed(1) + '" rx="2" fill="#e6e2d4"/>';
    }
    g.innerHTML = h;
  }

  /* ---------- Build the level ---------- */
  function start(key) {
    lv = LEVELS.filter(function (l) { return l.key === key; })[0] || LEVELS[0];
    order = lv.shuffle ? GK.shuffle(lv.list) : lv.list.slice();
    round = 0; printed = []; S = null;
    f.progress(0, order.length);
    f.area.innerHTML = '';
    var world = GK.el('div', { class: 'gk-pp-world' }); world.innerHTML = scene();
    f.area.appendChild(world);
    var card = GK.el('div', { class: 'gk-pp-card' });
    card.appendChild(GK.el('div', { class: 'gk-pp-sent', role: 'group', 'aria-label': 'Sentence to fix' }));
    card.appendChild(GK.el('div', { class: 'gk-pp-pick', hidden: 'hidden' }));
    f.area.appendChild(card);
    var tray = GK.el('div', { class: 'gk-pp-tray' });
    lv.marks.forEach(function (m) {
      var b = GK.el('button', { type: 'button', class: 'gk-pp-mark', 'data-m': m, 'aria-label': MARKNAME[m] + ' (drag it, or tap it and then tap a gap)' }, [GK.el('b', { text: m }), GK.el('small', { text: MARKNAME[m] })]);
      dragMark(b, m);
      tray.appendChild(b);
    });
    if (!lv.marks.length) tray.appendChild(GK.el('p', { class: 'gk-pp-traytip', text: 'Tap a word to switch it between a small letter and a capital.' }));
    f.area.appendChild(tray);
    var row = GK.el('div', { class: 'gk-pp-btns' });
    var hint = GK.el('button', { type: 'button', class: 'gk-tool gk-pp-hintb', text: '💡 Hint' });
    hint.addEventListener('click', function () { if (S && !busy) { GK.sfx.tap(); check(true); } });
    var go = GK.el('button', { type: 'button', class: 'gk-big gk-pp-go', text: '🖨️ Check and print' });
    go.addEventListener('click', function () { if (S && !busy) check(false); });
    row.appendChild(hint); row.appendChild(go);
    f.area.appendChild(row);
    paperLines();
    newRound();
  }

  function render() {
    var box = f.area.querySelector('.gk-pp-sent'); box.innerHTML = '';
    var slots = !!(lv.comma || lv.end);
    S.toks.forEach(function (t, i) {
      var w = GK.el('button', { type: 'button', class: 'gk-pp-word' + (S.cap[i] && capOpen(t) ? ' capd' : '') + (S.apos[i] >= 0 && lv.apos ? ' apd' : ''), 'data-i': i, text: shown(i) });
      w.addEventListener('click', function () { wordTap(i, w); });
      var unit = GK.el('span', { class: 'gk-pp-unit' }, [w]);
      if (slots) {
        var locked = !gapOpen(t);
        var g = GK.el('button', { type: 'button', class: 'gk-pp-gap' + (locked ? ' lock' : '') + (S.gap[i] ? ' full' : '') + (sel && !locked ? ' ready' : ''), 'data-i': i,
          'aria-label': (S.gap[i] ? MARKNAME[S.gap[i]] : 'empty gap') + ' after ' + shown(i), text: S.gap[i] || '' });
        g.addEventListener('click', function () { gapTap(i, g); });
        unit.appendChild(g);
      } else if (S.gap[i]) unit.appendChild(GK.el('span', { class: 'gk-pp-fixed', text: S.gap[i] }));
      box.appendChild(unit);
    });
    f.area.querySelectorAll('.gk-pp-mark').forEach(function (b) { b.classList.toggle('sel', b.dataset.m === sel); });
  }

  /* ---------- Actions ---------- */
  function placeMark(i, m) {
    var t = S.toks[i];
    if (m === "'") { openPick(i); return; }
    if (!gapOpen(t)) { GK.sfx.tap(); f.say('That mark is already right. Try another gap.'); return; }
    S.gap[i] = m; GK.sfx.note();
    sel = ''; render(); bounce('.gk-pp-gap[data-i="' + i + '"]');
    f.say(cap1(MARKNAME[m]) + ' placed after "' + shown(i) + '".');
  }
  function gapTap(i, g) {
    if (!S || busy) return; wake();
    if (sel) { if (sel === "'") { f.say('Apostrophes go inside a word. Tap a word instead.'); GK.sfx.tap(); return; } placeMark(i, sel); return; }
    if (g.classList.contains('lock')) { GK.sfx.tap(); f.say('That one is already right.'); return; }
    if (S.gap[i]) { var m = S.gap[i]; S.gap[i] = ''; GK.sfx.flip(); render(); f.say('Took out the ' + MARKNAME[m] + '.'); return; }
    GK.sfx.tap(); f.say('Pick a mark first, then tap this gap. Or drag a mark here.');
  }
  function wordTap(i, w) {
    if (!S || busy) return; wake();
    if (sel === "'") { openPick(i); return; }
    if (sel && sel !== "'") { placeMark(i, sel); return; }
    var t = S.toks[i];
    if (!capOpen(t)) { GK.sfx.tap(); f.say(t.digit ? 'Numbers do not have capitals.' : 'Capitals are already right on this level. Work on the marks.'); return; }
    S.cap[i] = !S.cap[i]; GK.sfx.pop(); render(); bounce('.gk-pp-word[data-i="' + i + '"]');
    f.say(S.cap[i] ? 'Capital ' + shown(i).charAt(0) + '!' : 'Small letter again.');
  }
  function openPick(i) {
    sel = ''; render();
    var t = S.toks[i], w = t.letters.toLowerCase(), pick = f.area.querySelector('.gk-pp-pick');
    S.picking = i; pick.innerHTML = ''; pick.hidden = false;
    pick.appendChild(GK.el('p', { text: 'Where does the apostrophe go in "' + shown(i).replace("'", '') + '"?' }));
    var opts = GK.el('div', { class: 'gk-pp-opts' });
    for (var p = Math.max(1, w.length - 3); p <= w.length; p++) {
      var tmp = S.apos[i]; S.apos[i] = p; var label = shown(i); S.apos[i] = tmp;
      opts.appendChild(optBtn(label, i, p));
    }
    opts.appendChild(optBtn('no apostrophe', i, -1));
    pick.appendChild(opts);
    f.say('Choose where the apostrophe goes.');
    var first = opts.querySelector('button'); if (first) first.focus({ preventScroll: true });
  }
  function optBtn(label, i, p) {
    var b = GK.el('button', { type: 'button', class: 'gk-pp-opt' + (p < 0 ? ' none' : ''), text: label });
    b.addEventListener('click', function () {
      if (!S || busy) return;
      S.apos[i] = p; S.picking = -1; closePick(); GK.sfx.note(); render(); bounce('.gk-pp-word[data-i="' + i + '"]');
      f.say(p < 0 ? 'No apostrophe in this word.' : 'Apostrophe in: "' + shown(i) + '".');
    });
    return b;
  }
  function closePick() { var p = f.area.querySelector('.gk-pp-pick'); if (p) { p.hidden = true; p.innerHTML = ''; } }
  function bounce(q) { var e = f.area.querySelector(q); if (e) { e.classList.remove('gk-pp-pop'); void e.offsetWidth; e.classList.add('gk-pp-pop'); } }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function dragMark(b, m) {
    var sx = 0, sy = 0, ghost = null, down = false;
    b.addEventListener('pointerdown', function (e) {
      if (!S || busy) return;
      down = true; dragged = false; sx = e.clientX; sy = e.clientY;
      try { b.setPointerCapture(e.pointerId); } catch (x) { }
    });
    b.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (!ghost && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10) {
        ghost = GK.el('div', { class: 'gk-pp-ghost', text: m, 'aria-hidden': 'true' }); document.body.appendChild(ghost);
        dragged = true; sel = ''; GK.sfx.tap();
        f.area.querySelectorAll('.gk-pp-gap:not(.lock)').forEach(function (g) { g.classList.add('ready'); });
      }
      if (ghost) {
        ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
        f.area.querySelectorAll('.over').forEach(function (x) { x.classList.remove('over'); });
        var t = target(e.clientX, e.clientY); if (t) t.classList.add('over');
      }
    });
    function up(e) {
      if (!down) return; down = false;
      if (!ghost) return;
      ghost.remove(); ghost = null;
      var t = target(e.clientX, e.clientY);
      f.area.querySelectorAll('.over,.ready').forEach(function (x) { x.classList.remove('over', 'ready'); });
      if (!t) { f.say('Drop the ' + MARKNAME[m] + ' on a gap or a word.'); return; }
      var i = +t.dataset.i;
      if (m === "'") { if (t.classList.contains('gk-pp-gap')) { GK.sfx.tap(); f.say('Apostrophes go inside a word. Drop it on a word.'); } else openPick(i); return; }
      placeMark(i, m);
    }
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', function () { down = false; if (ghost) { ghost.remove(); ghost = null; } });
    b.addEventListener('click', function () {
      if (dragged) { dragged = false; return; }
      if (!S || busy) return; wake();
      sel = sel === m ? '' : m; GK.sfx.tap(); closePick(); render();
      if (sel) f.say(m === "'" ? 'Now tap the word that needs the apostrophe.' : 'Now tap the gap where the ' + MARKNAME[m] + ' goes.');
    });
  }
  function target(x, y) {
    var e = document.elementFromPoint(x, y);
    return e && e.closest ? e.closest('.gk-pp-gap, .gk-pp-word') : null;
  }

  /* ---------- Checking ---------- */
  function capWhy(t) {
    var w = t.letters.toLowerCase().split("'")[0], base = t.core.split("'")[0].toLowerCase();
    if (t.start) return 'Every sentence starts with a capital letter.';
    if (base === 'i') return 'The word I is always a capital letter.';
    if (DAYS.indexOf(w) >= 0 || MONTHS.indexOf(w) >= 0) return 'Days of the week and months always start with a capital letter.';
    if (HOLIDAYS.indexOf(w) >= 0) return 'Holidays, like ' + cap1(w) + ', start with a capital letter.';
    if (PLACES.indexOf(w) >= 0) return 'Names of places, like cities, states and countries, start with a capital letter.';
    return 'Names of people start with a capital letter.';
  }
  function commaWhy(i) {
    var t = S.toks[i], n = S.toks[i + 1], lw = t.letters.toLowerCase();
    if (n && /^[0-9]{4}$/.test(n.core)) return 'In a date, a comma goes between the day and the year.';
    if (t.start && (lw === 'yes' || lw === 'well')) return 'Put a comma after Yes or Well when it starts a sentence.';
    if (n && REGIONS.indexOf(n.letters.toLowerCase()) >= 0) return 'A comma goes between a city and its state or country.';
    if (REGIONS.indexOf(lw) >= 0) return 'When a city and state sit in the middle of a sentence, a comma goes after the state too.';
    return 'Commas separate three or more things in a list.';
  }
  function endWhy(m) {
    return m === '?' ? 'This sentence asks a question, so it needs a question mark.' : m === '!' ? 'This sentence shows strong feeling, so it ends with an exclamation point.' :
      'This sentence tells something, so it ends with a period.';
  }
  function aposWhy(t) {
    var c = t.core.toLowerCase();
    if (EXPAND[c]) return '"' + t.letters.toLowerCase() + '" should be short for "' + EXPAND[c] + '". An apostrophe goes where letters were left out.';
    if (/s'$/.test(c)) return 'More than one owner, and the word already ends in s, so the apostrophe goes after the s.';
    return 'Something belongs to just one owner here. Add an apostrophe before the s.';
  }
  function errors() {
    var out = [];
    S.toks.forEach(function (t, i) {
      if (capOpen(t) && S.cap[i] !== t.cap) {
        var lw = t.letters.toLowerCase();
        out.push({ q: '.gk-pp-word[data-i="' + i + '"]', why: t.cap ? capWhy(t) : SEASONS.indexOf(lw) >= 0 ? 'Seasons, like ' + lw + ', do not get a capital letter.' :
          'This word is not a name, a day, a month, a holiday or a place, and it does not start the sentence, so it stays small.' });
      }
      if (lv.apos && S.apos[i] !== t.apos) {
        out.push({ q: '.gk-pp-word[data-i="' + i + '"]', why: t.apos >= 0 ? aposWhy(t) : t.core.toLowerCase() === 'its' ? '"Its" with no apostrophe means belonging to it. "It\'s" means it is.' :
          'This word does not need an apostrophe. Is it short for two words, or does something belong to it?' });
      }
      if ((lv.comma || lv.end) && gapOpen(t)) {
        var g = S.gap[i], ok = g === t.need || (t.alt && g === t.alt) || (t.opt && g === '');
        if (!ok) {
          var why;
          if (t.need === ',') why = commaWhy(i);
          else if (t.need) why = i < S.toks.length - 1 && !g ? 'One sentence ends here. Put an end mark, then the next sentence starts with a capital.' : endWhy(t.need);
          else why = g === ',' ? 'No comma is needed here.' : 'The sentence is not finished here, so no end mark goes in this gap.';
          out.push({ q: '.gk-pp-gap[data-i="' + i + '"]', why: why });
        }
      }
    });
    return out;
  }

  function check(hintOnly) {
    wake(); closePick(); sel = ''; render();
    var errs = errors();
    if (!errs.length) { if (hintOnly) { f.say('Everything looks right. Press Check and print!', 'good'); return; } return success(); }
    if (!hintOnly) { tries++; GK.bad(); mood('think'); }
    var e = f.area.querySelector(errs[0].q);
    if (e) { e.classList.add('gk-pp-oops'); e.classList.remove('gk-no'); void e.offsetWidth; e.classList.add('gk-no'); }
    var more = errs.length > 1 ? ' (' + errs.length + ' fixes still needed.)' : ' (Just this one fix left!)';
    f.say((hintOnly ? 'Hint: ' : 'Inky spots a smudge. ') + errs[0].why + more, 'bad');
  }

  function success() {
    busy = true; clearTimeout(idleT);
    var text = S.toks.map(function (t, i) { return shown(i) + (S.gap[i] || ''); }).join(' ');
    printed.push(text);
    GK.good(f.area.querySelector('.gk-pp-go')); GK.sfx.vroom(); mood('cheer');
    var world = f.area.querySelector('.gk-pp-world'); world.classList.remove('printing'); void world.offsetWidth; world.classList.add('printing');
    var card = f.area.querySelector('.gk-pp-sent'); card.classList.add('sent');
    round++;
    f.progress(round, order.length);
    f.say(tries ? 'Fixed and printed! Every mark is in the right place.' : 'Perfect on the first try! Inky prints it in the Reef Gazette.', 'good');
    setTimeout(function () { paperLines(); GK.sfx.coin(); }, REDUCED ? 100 : 900);
    setTimeout(function () {
      card.classList.remove('sent'); world.classList.remove('printing');
      if (round >= order.length) return end();
      mood(''); newRound();
    }, 2100);
  }

  function end() {
    var lvIdx = LEVELS.indexOf(lv), nextLv = LEVELS[lvIdx + 1];
    var list = printed.slice();
    S = null; clearTimeout(idleT);
    GK.finish(f, {
      title: 'The ' + lv.label.replace(/^\d /, '') + ' edition is printed!',
      text: 'You fixed ' + list.length + ' sentences for the Reef Gazette.' + (nextLv ? ' Next up: ' + nextLv.label.replace(/^\d /, '') + '.' : ' You are Inky\'s chief editor!'),
      sheet: root.dataset.sheet,
      onReplay: function () { start(lv.key); },
    });
    var paper = GK.el('div', { class: 'gk-pp-paper' }, [GK.el('h3', { text: 'REEF GAZETTE' })]);
    list.forEach(function (s) { paper.appendChild(GK.el('p', { text: s })); });
    var endBox = f.area.querySelector('.gk-end');
    if (endBox) endBox.insertBefore(paper, endBox.querySelector('.gk-big'));
  }

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 10, onLevel: start });
  start(LEVELS[0].key);

  GK.solve = function () {
    if (!S || busy) return;
    S.toks.forEach(function (t, i) {
      S.cap[i] = t.digit ? false : t.cap; S.apos[i] = t.apos;
      if (gapOpen(t)) S.gap[i] = t.need;
    });
    render(); check(false);
  };
})();
