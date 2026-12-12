/* Benny's Word Bridge: a sentence building game for ages 6 to 8.
   Look at the picture, then drag (or tap) the word planks onto the bridge in the
   right order. Capital letter first, period last. Each sentence adds a log to
   Benny the beaver's lodge. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROUNDS = 8;
  var LEVELS = [
    { key: 'short', label: 'Short sentences' },
    { key: 'where', label: 'Where is it?' },
    { key: 'long', label: 'Long sentences' },
  ];
  var ANIMALS = ['cat', 'dog', 'frog', 'duck', 'pig'];
  var COLORS = { red: '#e2574c', blue: '#3a86d6', green: '#4caf50', yellow: '#f2c14e' };
  var PREPS = { box: ['on', 'in', 'next to'], table: ['on', 'under', 'next to'], bed: ['on', 'under', 'next to'], tree: ['in', 'under'] };
  var NUMS = ['two', 'three', 'four'];
  var f, round, spec, target, slots, river, bridge, card, benny, lodge, busy = false, last = '', dragged = false;

  /* ---------- Art ---------- */
  function animal(kind, x, y, s) {
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round">';
    if (kind === 'cat') g += '<path d="M18 -16 Q34 -22 30 -44" fill="none" stroke="#c96a1e" stroke-width="6" stroke-linecap="round"/><ellipse cx="0" cy="-17" rx="20" ry="16" fill="#f29a3a"/><path d="M-13 -50 L-12 -64 L-3 -54Z M13 -50 L12 -64 L3 -54Z" fill="#f29a3a"/><circle cx="0" cy="-42" r="15" fill="#f29a3a"/><circle cx="-6" cy="-44" r="2.4" fill="#222" stroke="none"/><circle cx="6" cy="-44" r="2.4" fill="#222" stroke="none"/><path d="M-3 -38 h6 l-3 3z" fill="#e0607a" stroke-width="1.5"/><path d="M-6 -36 h-12 M6 -36 h12" stroke-width="1.2"/>';
    else if (kind === 'dog') g += '<path d="M18 -20 Q30 -30 28 -38" fill="none" stroke="#8a5a32" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="-17" rx="20" ry="16" fill="#c98a52"/><circle cx="0" cy="-42" r="15" fill="#c98a52"/><ellipse cx="-14" cy="-40" rx="6" ry="11" fill="#7a4a26"/><ellipse cx="14" cy="-40" rx="6" ry="11" fill="#7a4a26"/><ellipse cx="0" cy="-36" rx="8" ry="6" fill="#f2d6b0" stroke-width="1.5"/><circle cx="0" cy="-38" r="3" fill="#222" stroke="none"/><circle cx="-6" cy="-46" r="2.4" fill="#222" stroke="none"/><circle cx="6" cy="-46" r="2.4" fill="#222" stroke="none"/>';
    else if (kind === 'frog') g += '<ellipse cx="0" cy="-16" rx="25" ry="16" fill="#6cc25a"/><circle cx="-11" cy="-31" r="8" fill="#6cc25a"/><circle cx="11" cy="-31" r="8" fill="#6cc25a"/><circle cx="-11" cy="-32" r="3.5" fill="#222" stroke="none"/><circle cx="11" cy="-32" r="3.5" fill="#222" stroke="none"/><path d="M-10 -14 Q0 -6 10 -14" fill="none" stroke-width="2"/><ellipse cx="-20" cy="-2" rx="8" ry="3" fill="#4f9a40"/><ellipse cx="20" cy="-2" rx="8" ry="3" fill="#4f9a40"/>';
    else if (kind === 'duck') g += '<ellipse cx="-3" cy="-15" rx="22" ry="14" fill="#f7d348"/><path d="M-6 -18 Q4 -12 10 -20" fill="none" stroke="#c9a020" stroke-width="2.5"/><circle cx="10" cy="-36" r="12" fill="#f7d348"/><path d="M20 -38 L32 -34 L20 -31Z" fill="#f29a3a"/><circle cx="13" cy="-39" r="2.4" fill="#222" stroke="none"/><path d="M-4 0 v-3 M4 0 v-3" stroke="#f29a3a" stroke-width="3"/>';
    else g += '<ellipse cx="0" cy="-17" rx="22" ry="16" fill="#f5a8b8"/><path d="M20 -20 q8 -4 4 -10" fill="none" stroke-width="2"/><circle cx="0" cy="-40" r="14" fill="#f5a8b8"/><path d="M-12 -50 L-14 -60 L-4 -53Z M12 -50 L14 -60 L4 -53Z" fill="#f08aa0"/><ellipse cx="0" cy="-35" rx="7" ry="5" fill="#f08aa0" stroke-width="2"/><circle cx="-2.5" cy="-35" r="1.4" fill="#222" stroke="none"/><circle cx="2.5" cy="-35" r="1.4" fill="#222" stroke="none"/><circle cx="-6" cy="-44" r="2.2" fill="#222" stroke="none"/><circle cx="6" cy="-44" r="2.2" fill="#222" stroke="none"/>';
    return g + '</g>';
  }
  function thing(obj, ox, col) {
    var c = COLORS[col] || (obj === 'bed' ? '#8fb8e8' : obj === 'table' ? '#c98a52' : '#d9a060'), st = ' stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"';
    if (obj === 'box') return '<rect x="' + (ox - 42) + '" y="95" width="84" height="70" rx="4" fill="' + c + '"' + st + '/><path d="M' + (ox - 42) + ' 110 H' + (ox + 42) + ' M' + ox + ' 95 V165" stroke="#2b2b2b" stroke-width="2" opacity=".35"/>';
    if (obj === 'table') return '<rect x="' + (ox - 62) + '" y="98" width="124" height="12" rx="4" fill="' + c + '"' + st + '/><path d="M' + (ox - 52) + ' 110 V165 M' + (ox + 52) + ' 110 V165" stroke="#2b2b2b" stroke-width="9"/><path d="M' + (ox - 52) + ' 112 V163 M' + (ox + 52) + ' 112 V163" stroke="' + c + '" stroke-width="4"/>';
    if (obj === 'bed') return '<rect x="' + (ox - 72) + '" y="72" width="14" height="93" rx="5" fill="#a8784e"' + st + '/><rect x="' + (ox + 62) + '" y="98" width="10" height="67" rx="4" fill="#a8784e"' + st + '/><rect x="' + (ox - 60) + '" y="104" width="124" height="18" rx="6" fill="' + c + '"' + st + '/><rect x="' + (ox - 56) + '" y="94" width="30" height="12" rx="6" fill="#fff"' + st + '/>';
    if (obj === 'tree') return '<rect x="' + (ox - 10) + '" y="88" width="20" height="77" fill="#8a5a32"' + st + '/><path d="M' + ox + ' 92 L' + (ox + 38) + ' 80" stroke="#8a5a32" stroke-width="7" stroke-linecap="round"/><g fill="#5fae4a"' + st + '><circle cx="' + (ox - 32) + '" cy="58" r="30"/><circle cx="' + (ox + 32) + '" cy="58" r="30"/><circle cx="' + ox + '" cy="38" r="32"/></g><path d="M' + ox + ' 92 L' + (ox + 38) + ' 80" stroke="#8a5a32" stroke-width="7" stroke-linecap="round"/>';
    return '<circle cx="' + ox + '" cy="122" r="42" fill="' + c + '"' + st + '/><path d="M' + (ox - 40) + ' 112 Q' + ox + ' 140 ' + (ox + 40) + ' 112" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/>';
  }
  function scene(sp) {
    var s = '<svg viewBox="0 0 300 190" role="img" aria-label="' + sp.alt + '"><rect width="300" height="190" fill="#dff1ff"/><circle cx="268" cy="26" r="15" fill="#ffd35c"/><rect y="162" width="300" height="28" fill="#8fcb6a"/>';
    if (sp.kind === 'color') return s + thing(sp.obj, 150, sp.color) + '</svg>';
    if (sp.kind === 'count') {
      for (var i = 0; i < sp.num; i++) s += animal(sp.animals[0], 150 + (i - (sp.num - 1) / 2) * 66, 165, 1.05);
      return s + '</svg>';
    }
    var k = sp.animals.length, ox = sp.prep === 'next to' ? 100 : 150, ax = ox, ay = 165, sc = 1, gap = 56;
    var key = sp.obj + ' ' + sp.prep;
    if (key === 'box on') { ay = 96; sc = .95; gap = 40; }
    else if (key === 'box in') { ay = 140; sc = .9; gap = 38; }
    else if (key === 'table on') { ay = 99; sc = .95; }
    else if (key === 'table under') { sc = .82; gap = 46; }
    else if (key === 'bed on') { ay = 105; sc = .9; ax = ox + 4; }
    else if (key === 'bed under') { sc = .7; gap = 46; }
    else if (key === 'tree in') { ay = 82; ax = ox + 26; sc = .62; gap = 30; }
    else if (key === 'tree under') { sc = .72; gap = 74; }
    else if (sp.prep === 'next to') { ax = ox + (sp.obj === 'bed' ? 128 : 112); sc = .95; gap = 50; }
    if (k > 1) sc *= .82;
    var an = '';
    sp.animals.forEach(function (a, i) { an += animal(a, ax + (i - (k - 1) / 2) * gap, ay, sc); });
    return s + (sp.prep === 'in' && sp.obj === 'box' ? an + thing(sp.obj, ox, sp.color) : thing(sp.obj, ox, sp.color) + an) + '</svg>';
  }
  function bennySvg() {
    return '<svg class="gk-sb-benny" viewBox="0 0 130 130" role="img" aria-label="Benny the beaver">' +
      '<g class="gk-sb-tail"><ellipse cx="100" cy="108" rx="26" ry="12" fill="#6a4a3a" stroke="#2e1e14" stroke-width="3" transform="rotate(-20 100 108)"/><path d="M84 104 L114 96 M88 112 L118 104 M92 100 L100 118 M104 96 L110 114" stroke="#4a3022" stroke-width="2"/></g>' +
      '<ellipse cx="60" cy="88" rx="34" ry="32" fill="#a0683e" stroke="#4a2c16" stroke-width="3.5"/>' +
      '<ellipse cx="60" cy="96" rx="20" ry="20" fill="#d9a878"/>' +
      '<circle cx="36" cy="30" r="9" fill="#a0683e" stroke="#4a2c16" stroke-width="3"/><circle cx="84" cy="30" r="9" fill="#a0683e" stroke="#4a2c16" stroke-width="3"/>' +
      '<circle cx="60" cy="50" r="28" fill="#a0683e" stroke="#4a2c16" stroke-width="3.5"/>' +
      '<g class="gk-sb-eyes"><circle cx="49" cy="44" r="4.5" fill="#1e1410"/><circle cx="71" cy="44" r="4.5" fill="#1e1410"/><circle cx="50.5" cy="42.5" r="1.5" fill="#fff"/><circle cx="72.5" cy="42.5" r="1.5" fill="#fff"/></g>' +
      '<ellipse cx="60" cy="60" rx="15" ry="10" fill="#d9a878" stroke="#4a2c16" stroke-width="2.5"/><ellipse cx="60" cy="54" rx="6" ry="4" fill="#2e1e14"/>' +
      '<rect x="54" y="66" width="12" height="11" rx="2" fill="#fff" stroke="#4a2c16" stroke-width="2"/><path d="M60 66 V77" stroke="#4a2c16" stroke-width="1.5"/>' +
      '<g class="gk-sb-paw"><ellipse cx="32" cy="88" rx="9" ry="7" fill="#7a4a2a" stroke="#2e1e14" stroke-width="2.5"/></g><ellipse cx="88" cy="88" rx="9" ry="7" fill="#7a4a2a" stroke="#2e1e14" stroke-width="2.5"/>' +
      '<circle cx="38" cy="56" r="5" fill="#f3a6a0" opacity=".6"/><circle cx="82" cy="56" r="5" fill="#f3a6a0" opacity=".6"/>' +
      '</svg>';
  }
  function lodgeSvg() {
    var logs = [[20, 96, 100], [26, 84, 88], [16, 72, 98], [24, 60, 80], [30, 48, 70], [36, 36, 56], [44, 24, 40], [50, 13, 26]], s = '';
    logs.forEach(function (l, i) {
      s += '<g class="gk-sb-log" data-i="' + i + '"><rect x="' + l[0] + '" y="' + l[1] + '" width="' + l[2] + '" height="12" rx="6" fill="#9a6a3e" stroke="#4a2c16" stroke-width="2.5" transform="rotate(' + (i % 2 ? 3 : -3) + ' ' + (l[0] + l[2] / 2) + ' ' + l[1] + ')"/>' +
        '<circle cx="' + (l[0] + 6) + '" cy="' + (l[1] + 6) + '" r="4" fill="#d9a878" stroke="#4a2c16" stroke-width="1.5"/></g>';
    });
    return '<svg viewBox="0 0 140 116" role="img" aria-label="Benny\'s lodge"><path d="M8 112 Q70 92 132 112" fill="#5a9ad0" stroke="#2f6a9a" stroke-width="3"/><g class="gk-sb-ghost"><path d="M18 108 Q70 -12 122 108Z" fill="none" stroke="#7a5a3a" stroke-width="2.5" stroke-dasharray="6 6" opacity=".5"/></g>' + s + '</svg>';
  }

  /* ---------- Sentences ---------- */
  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  function others(list, not) { return list.filter(function (x) { return x !== not; }); }
  function makeSpec() {
    var lvl = f.level, sp, tries = 0;
    do {
      if (lvl === 'short') {
        if (Math.random() < .5) {
          var col = GK.pick(Object.keys(COLORS)), ob = GK.pick(['box', 'ball', 'bed', 'table']);
          sp = { kind: 'color', obj: ob, color: col, words: ['I', 'see', 'a', col, ob + '.'], extra: [], alt: 'A ' + col + ' ' + ob };
        } else {
          var a = GK.pick(ANIMALS), num = GK.pick(NUMS);
          sp = { kind: 'count', animals: [a], num: NUMS.indexOf(num) + 2, words: ['I', 'see', num, a + 's.'], extra: [], alt: cap(num) + ' ' + a + 's' };
        }
      } else if (lvl === 'where') {
        var o = GK.pick(['box', 'table', 'bed', 'tree']), p = GK.pick(PREPS[o]), an = GK.pick(ANIMALS);
        var ex = Math.random() < .55 ? GK.pick(others(['on', 'in', 'under', 'next to'], p)) : GK.pick(others(ANIMALS, an));
        sp = { kind: 'prep', obj: o, prep: p, animals: [an], words: ['The', an, 'is', p, 'the', o + '.'], extra: [ex], alt: 'A ' + an + ' ' + p + ' a ' + o };
      } else {
        var o2 = GK.pick(['box', 'table', 'bed']), p2 = GK.pick(PREPS[o2]), c2 = GK.pick(Object.keys(COLORS));
        var pair = GK.shuffle(ANIMALS).slice(0, 2);
        sp = { kind: 'prep', obj: o2, prep: p2, color: c2, animals: pair, words: ['The', pair[0], 'and', 'the', pair[1], 'are', p2, 'the', c2, o2 + '.'],
          extra: [GK.pick(others(['on', 'in', 'under', 'next to'], p2)), GK.pick(others(Object.keys(COLORS), c2))], alt: 'A ' + pair[0] + ' and a ' + pair[1] + ' ' + p2 + ' a ' + c2 + ' ' + o2 };
      }
      tries++;
    } while (sp.words.join(' ') === last && tries < 20);
    last = sp.words.join(' ');
    return sp;
  }

  /* ---------- Moving planks ---------- */
  function moveTo(btn, parent) {
    var a = btn.getBoundingClientRect();
    btn.classList.remove('drag');
    btn.style.transition = 'none'; btn.style.transform = '';
    parent.appendChild(btn);
    if (REDUCED) return;
    var b = btn.getBoundingClientRect();
    btn.style.transform = 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)';
    void btn.offsetWidth;
    btn.style.transition = 'transform .3s cubic-bezier(.3,1.4,.6,1)'; btn.style.transform = '';
  }
  function emptySlot() { for (var i = 0; i < slots.length; i++) if (!slots[i].firstChild) return slots[i]; return null; }
  function place(btn, slot) {
    if (busy) return;
    var from = btn.parentNode;
    if (slot.firstChild && slot.firstChild !== btn) moveTo(slot.firstChild, from.classList.contains('gk-sb-slot') ? from : river);
    moveTo(btn, slot);
    GK.sfx.tap();
    afterMove();
  }
  function back(btn) { if (busy) return; moveTo(btn, river); GK.sfx.pop(); afterMove(); }
  function afterMove() {
    slots.forEach(function (s) { s.classList.toggle('full', !!s.firstChild); });
    river.querySelectorAll('.gk-sb-plank').forEach(function (b) { b.classList.remove('glow'); });
    if (!emptySlot()) { busy = true; setTimeout(check, 380); }
    else f.say(placedCount() === 1 ? 'Good start! Keep building the bridge.' : '');
  }
  function placedCount() { return slots.filter(function (s) { return !!s.firstChild; }).length; }

  function plank(word) {
    var b = GK.el('button', { type: 'button', class: 'gk-sb-plank', text: word });
    b.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
    b.addEventListener('click', function () {
      if (dragged) { dragged = false; return; }
      if (busy) return;
      if (b.parentNode.classList.contains('gk-sb-slot')) back(b);
      else { var s = emptySlot(); if (s) place(b, s); }
    });
    b.addEventListener('pointerdown', function (e) {
      if (busy || e.button > 0) return;
      var sx = e.clientX, sy = e.clientY, moving = false;
      dragged = false;
      try { b.setPointerCapture(e.pointerId); } catch (x) {}
      function mv(ev) {
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moving && Math.abs(dx) + Math.abs(dy) > 8) { moving = true; b.classList.add('drag'); b.style.transition = 'none'; }
        if (moving) b.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(-3deg) scale(1.08)';
      }
      function up(ev) {
        b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
        if (!moving) return;
        dragged = true; setTimeout(function () { dragged = false; }, 60);
        var hit = document.elementFromPoint(ev.clientX, ev.clientY);
        var slot = hit && hit.closest ? hit.closest('.gk-sb-slot') : null;
        if (!slot && hit && hit.closest && hit.closest('.gk-sb-plank') && hit.closest('.gk-sb-slot')) slot = hit.closest('.gk-sb-slot');
        if (slot && bridge.contains(slot)) place(b, slot);
        else if (b.parentNode.classList.contains('gk-sb-slot') && hit && hit.closest && hit.closest('.gk-sb-river')) back(b);
        else moveTo(b, b.parentNode);
      }
      b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
    return b;
  }

  /* ---------- Rounds ---------- */
  function buildLevel() {
    round = 0; busy = false;
    f.area.innerHTML = '';
    var world = GK.el('div', { class: 'gk-sb-world' });
    var top = GK.el('div', { class: 'gk-sb-top' });
    var bb = GK.el('div', { class: 'gk-sb-bennybox' }); bb.innerHTML = bennySvg(); benny = bb.firstChild;
    card = GK.el('div', { class: 'gk-sb-card' });
    lodge = GK.el('div', { class: 'gk-sb-lodge' }); lodge.innerHTML = lodgeSvg();
    top.appendChild(bb); top.appendChild(card); top.appendChild(lodge);
    world.appendChild(top);
    bridge = GK.el('div', { class: 'gk-sb-bridge', role: 'group', 'aria-label': 'Word bridge' });
    world.appendChild(bridge);
    river = GK.el('div', { class: 'gk-sb-river', role: 'group', 'aria-label': 'Word planks in the river' });
    world.appendChild(river);
    f.area.appendChild(world);
    var tools = GK.el('div', { class: 'gk-tools' });
    var hint = GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint' });
    hint.addEventListener('click', showHint);
    var clear = GK.el('button', { type: 'button', class: 'gk-tool', text: '↺ Planks back' });
    clear.addEventListener('click', function () { if (busy) return; slots.forEach(function (s) { if (s.firstChild) moveTo(s.firstChild, river); }); GK.sfx.pop(); afterMove(); });
    tools.appendChild(hint); tools.appendChild(clear);
    f.area.appendChild(tools);
    nextRound();
  }

  function nextRound() {
    spec = makeSpec(); target = spec.words;
    card.innerHTML = scene(spec);
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    bridge.innerHTML = ''; river.innerHTML = ''; slots = [];
    target.forEach(function (_, i) {
      var s = GK.el('div', { class: 'gk-sb-slot', 'aria-label': 'Bridge spot ' + (i + 1) });
      slots.push(s); bridge.appendChild(s);
    });
    GK.shuffle(target.concat(spec.extra)).forEach(function (w) { river.appendChild(plank(w)); });
    f.progress(round);
    var lvl = f.level;
    f.say(round === 0 && lvl === 'short' ? 'Look at the picture. Put the words on the bridge to tell about it.' :
      round === 0 && lvl === 'where' ? 'Where is the animal? One plank does not belong. Leave it in the river!' :
      round === 0 ? 'Long sentences with two extra planks. Check the picture for the color and the place.' :
      spec.extra.length ? 'Build the sentence. Watch out for the extra ' + (spec.extra.length > 1 ? 'planks!' : 'plank!') : 'Build the sentence that matches the picture.');
  }

  function words() { return slots.map(function (s) { return s.firstChild ? s.firstChild.textContent : ''; }); }

  function check() {
    var w = words(), bad = -1;
    for (var i = 0; i < target.length; i++) if (w[i] !== target[i]) { bad = i; break; }
    if (bad < 0) { win(); return; }
    GK.bad();
    benny.classList.remove('hmm'); void benny.getBoundingClientRect(); benny.classList.add('hmm');
    var odd = w.filter(function (x) { return target.indexOf(x) < 0; })[0];
    var msg;
    if (odd) msg = '"' + odd.replace('.', '') + '" does not match the picture. Look again!';
    else if (bad === 0) msg = 'A sentence starts with a capital letter. Which plank has one?';
    else if (bad === target.length - 1) msg = 'The word with the period goes last. It ends the sentence.';
    else msg = 'The bridge is right up to "' + target[bad - 1] + '". Look at the picture: what comes next?';
    f.say(msg, 'bad');
    slots[bad].classList.remove('oops'); void slots[bad].offsetWidth; slots[bad].classList.add('oops');
    setTimeout(function () {
      for (var j = bad; j < slots.length; j++) if (slots[j].firstChild && slots[j].firstChild.textContent !== target[j]) moveTo(slots[j].firstChild, river);
      slots.forEach(function (s) { s.classList.toggle('full', !!s.firstChild); });
      busy = false;
    }, 700);
  }

  function showHint() {
    if (busy) return;
    GK.sfx.pop();
    var w = words(), i = 0;
    while (i < target.length && w[i] === target[i]) i++;
    if (i >= target.length) return;
    if (slots[i].firstChild) moveTo(slots[i].firstChild, river);
    afterMove();
    var btn = Array.prototype.filter.call(river.querySelectorAll('.gk-sb-plank'), function (b) { return b.textContent === target[i]; })[0];
    if (btn) btn.classList.add('glow');
    f.say(i === 0 ? 'The first word has a capital letter. It is glowing!' : i === target.length - 1 ? 'The last word ends with a period. It is glowing!' : 'Spot ' + (i + 1) + ' needs the glowing plank.');
  }

  function win() {
    slots.forEach(function (s, i) {
      setTimeout(function () { s.classList.add('ok'); GK.sfx.count(i + 2); }, REDUCED ? 0 : i * 110);
    });
    var t = REDUCED ? 100 : slots.length * 110 + 150;
    setTimeout(function () {
      GK.good(card);
      benny.classList.remove('yay'); void benny.getBoundingClientRect(); benny.classList.add('yay');
      var log = lodge.querySelector('.gk-sb-log[data-i="' + round + '"]'); if (log) log.classList.add('on');
      round++;
      f.progress(round);
      f.say('Yes! "' + target.join(' ') + '"', 'good');
      setTimeout(function () {
        busy = false; benny.classList.remove('yay');
        if (round >= ROUNDS) {
          GK.finish(f, {
            title: 'Benny\'s lodge is finished!',
            text: 'You built ' + ROUNDS + ' sentences, and every one gave Benny a new log. ' + (f.level === 'long' ? 'Long sentences with two animals and a color are tricky. Great reading!' : 'Ready for the next level?'),
            sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Build more sentences',
          });
          return;
        }
        nextRound();
      }, 1500);
    }, t);
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: buildLevel });
  buildLevel();

  GK.solve = function () {
    if (busy || !slots || !document.body.contains(bridge)) return;
    slots.forEach(function (s) { if (s.firstChild) river.appendChild(s.firstChild); });
    target.forEach(function (w, i) {
      var b = Array.prototype.filter.call(river.querySelectorAll('.gk-sb-plank'), function (x) { return x.textContent === w; })[0];
      if (b) slots[i].appendChild(b);
    });
    afterMove();
  };
})();
