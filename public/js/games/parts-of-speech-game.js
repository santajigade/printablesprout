/* Marlo's Sentence Factory: a parts of speech game for ages 8 to 10.
   Sentences roll in on a conveyor belt as word crates. The child sorts each
   crate into the Noun, Verb or Adjective hopper, meets words that change jobs,
   then builds new silly sentences from a mixed pile of words.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var el = GK.el;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LEVELS = [
    { key: 'nv', label: '1 Nouns and verbs' },
    { key: 'adj', label: '2 Add adjectives' },
    { key: 'jobs', label: '3 Words that change jobs' },
    { key: 'build', label: '4 Build a sentence' },
  ];
  var ROUNDS = 8;
  var PARTS = {
    n: { name: 'Noun', col: '#3b7dd8', dark: '#1f4f94', tip: 'names a person, place, thing or idea' },
    v: { name: 'Verb', col: '#e0523a', dark: '#9a2a18', tip: 'shows an action or a state of being' },
    a: { name: 'Adjective', col: '#e9a72a', dark: '#94620a', tip: 'describes a noun' },
  };

  /* word/n noun, word/v verb, word/a adjective, other words are helpers. */
  var NV = [
    'The dog/n chased/v the ball/n .', 'Mia/n reads/v books/n at night/n .', 'Birds/n sing/v in the morning/n .',
    'The baker/n made/v bread/n .', 'Sam/n kicked/v the ball/n into the net/n .', 'A frog/n jumped/v into the pond/n .',
    'The children/n planted/v seeds/n in the garden/n .', 'Grandma/n bakes/v cookies/n on Sunday/n .',
    'The rocket/n zoomed/v past the moon/n .', 'Leo/n washed/v the car/n with a sponge/n .',
    'Ducks/n swim/v across the lake/n .', 'The farmer/n fed/v the goats/n .',
  ];
  var ADJ = [
    'The tiny/a mouse/n nibbled/v the cheese/n .', 'A happy/a puppy/n wagged/v its fluffy/a tail/n .',
    'The tall/a giraffe/n ate/v green/a leaves/n .', 'My little/a sister/n drew/v a purple/a dragon/n .',
    'The old/a bridge/n is/v wooden/a .', 'Cold/a wind/n blew/v across the empty/a field/n .',
    'The brave/a firefighter/n climbed/v the long/a ladder/n .', 'Sweet/a strawberries/n grow/v in sunny/a fields/n .',
    'The noisy/a parrot/n is/v hungry/a .', 'Ava/n wore/v a red/a coat/n in the snow/n .',
    'The sleepy/a cat/n was/v warm/a .', 'Huge/a waves/n crashed/v on the rocky/a shore/n .',
  ];
  var JOBS = [
    ['We watch/v* the birds/n .', 'Dad/n lost/v his watch/n* .'],
    ['The plants/n need/v water/n* .', 'I water/v* the plants/n .'],
    ['The light/n* is/v bright/a .', 'This box/n is/v light/a* .'],
    ['We paint/v* the fence/n .', 'The paint/n* is/v wet/a .'],
    ['Fish/n* swim/v in the lake/n .', 'We fish/v* in the lake/n .'],
    ['The kids/n play/v* in the park/n .', 'Our class/n watched/v a funny/a play/n* .'],
    ['The kite/n is/v orange/a* .', 'Zoe/n ate/v an orange/n* .'],
    ['The frogs/n jump/v* over rocks/n .', 'That jump/n* was/v huge/a .'],
    ['We smile/v* at the baby/n .', 'Her smile/n* was/v sweet/a .'],
  ];
  var NAMES = { Mia: 1, Sam: 1, Grandma: 1, Leo: 1, Ava: 1, Dad: 1, Zoe: 1, Sunday: 1 };

  var BANK = {
    a: ['sleepy', 'giant', 'purple', 'silly', 'brave', 'tiny', 'shiny', 'grumpy', 'fluffy', 'clever', 'muddy', 'polite'],
    n: ['dragon', 'penguin', 'robot', 'teacher', 'pancake', 'turtle', 'wizard', 'puppy', 'rocket', 'cupcake', 'pirate', 'banana'],
    v: ['danced', 'sneezed', 'giggled', 'slept', 'sang', 'wobbled', 'zoomed', 'tripped', 'waved', 'snored', 'hiccuped', 'skipped'],
  };
  var TEMPLATES = [
    ['The', 'a', 'n', 'v', '.'], ['A', 'a', 'n', 'v', 'on', 'the', 'n', '.'], ['The', 'n', 'v', 'with', 'my', 'a', 'n', '.'],
    ['My', 'a', 'n', 'v', 'past', 'the', 'a', 'n', '.'], ['The', 'a', 'a', 'n', 'v', '.'], ['A', 'a', 'n', 'v', 'and', 'v', '.'],
  ];

  /* ---------- Art ---------- */
  var MARLO = '<svg viewBox="0 0 120 130" aria-hidden="true">' +
    '<ellipse cx="60" cy="125" rx="34" ry="5" fill="rgba(0,0,0,.2)"/>' +
    '<path d="M24 124 Q20 70 60 64 Q100 70 96 124Z" fill="#8a6248" stroke="#4a3020" stroke-width="3"/>' +
    '<path d="M40 124 Q42 92 60 90 Q78 92 80 124Z" fill="#c9a184"/>' +
    '<g class="gk-sf-arm"><path d="M92 92 Q110 84 108 66" fill="none" stroke="#8a6248" stroke-width="11" stroke-linecap="round"/><circle cx="108" cy="64" r="8" fill="#ffb3a8" stroke="#4a3020" stroke-width="2"/></g>' +
    '<path d="M28 92 Q14 98 18 112" fill="none" stroke="#8a6248" stroke-width="11" stroke-linecap="round"/>' +
    '<g class="gk-sf-head"><ellipse cx="60" cy="48" rx="32" ry="28" fill="#8a6248" stroke="#4a3020" stroke-width="3"/>' +
    '<ellipse cx="60" cy="58" rx="18" ry="12" fill="#c9a184"/>' +
    '<g class="gk-sf-eyes"><circle cx="48" cy="44" r="4" fill="#1a1010"/><circle cx="72" cy="44" r="4" fill="#1a1010"/><circle cx="49.3" cy="42.6" r="1.4" fill="#fff"/><circle cx="73.3" cy="42.6" r="1.4" fill="#fff"/></g>' +
    '<path class="gk-sf-shut" d="M43 45 Q48 49 53 45 M67 45 Q72 49 77 45" fill="none" stroke="#1a1010" stroke-width="2.5" stroke-linecap="round"/>' +
    '<ellipse cx="60" cy="54" rx="8" ry="6" fill="#ff8fa0" stroke="#c2416b" stroke-width="2"/><ellipse cx="57" cy="52" rx="2.4" ry="1.6" fill="#fff" opacity=".8"/>' +
    '<path class="gk-sf-mouth" d="M52 64 Q60 71 68 64" fill="none" stroke="#4a3020" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M26 34 Q30 4 60 4 Q90 4 94 34Z" fill="#ffc93c" stroke="#a87a10" stroke-width="3"/><rect x="20" y="30" width="80" height="9" rx="4" fill="#ffc93c" stroke="#a87a10" stroke-width="3"/><rect x="54" y="12" width="12" height="16" rx="3" fill="#fff3c4" stroke="#a87a10" stroke-width="2"/></g>' +
    '<text class="gk-sf-z" x="94" y="16" font-size="14" font-weight="800" fill="#1f4f94">z z</text></svg>';
  function hopper(c, d) {
    return '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M6 6 H114 L92 54 H28Z" fill="' + c + '" stroke="' + d + '" stroke-width="4" stroke-linejoin="round"/><path d="M14 14 H106" stroke="rgba(255,255,255,.45)" stroke-width="5" stroke-linecap="round"/><rect x="40" y="54" width="40" height="12" rx="3" fill="' + d + '"/><g class="gk-sf-gear"><circle cx="60" cy="32" r="11" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="4" stroke-dasharray="5 4"/><circle cx="60" cy="32" r="4" fill="rgba(255,255,255,.8)"/></g></svg>';
  }
  var BG = '<svg class="gk-sf-bg" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="800" height="520" fill="#f3e4cc"/><g stroke="#e2cba8" stroke-width="3">' +
    (function () { var s = ''; for (var y = 30; y < 520; y += 30) { s += '<path d="M0 ' + y + ' H800"/>'; for (var x = (y / 30) % 2 ? 0 : 40; x < 800; x += 80) s += '<path d="M' + x + ' ' + (y - 30) + ' V' + y + '"/>'; } return s; })() +
    '</g><rect x="610" y="40" width="130" height="90" rx="10" fill="#bfe6ff" stroke="#7a5a3a" stroke-width="6"/><path d="M675 40 V130 M610 85 H740" stroke="#7a5a3a" stroke-width="5"/><circle cx="700" cy="66" r="12" fill="#ffe27a"/>' +
    '<path d="M40 0 V120 Q40 140 60 140 H160" fill="none" stroke="#9aa3b2" stroke-width="16"/><path d="M40 0 V120 Q40 140 60 140 H160" fill="none" stroke="#c9d0dc" stroke-width="6"/>' +
    '<g fill="none" stroke="#d6b98f" stroke-width="10"><circle cx="520" cy="80" r="26" stroke-dasharray="9 7"/><circle cx="560" cy="120" r="16" stroke-dasharray="7 6"/></g></svg>';
  var TRUCK = '<svg viewBox="0 0 80 50" aria-hidden="true"><rect x="2" y="8" width="50" height="30" rx="4" fill="#7bb661" stroke="#3f7a2a" stroke-width="3"/><path d="M52 18 H66 L76 30 V38 H52Z" fill="#ffc93c" stroke="#a87a10" stroke-width="3" stroke-linejoin="round"/><rect x="58" y="21" width="9" height="8" rx="2" fill="#bfe6ff"/><circle cx="16" cy="42" r="7" fill="#3a3a44"/><circle cx="62" cy="42" r="7" fill="#3a3a44"/><circle cx="16" cy="42" r="2.5" fill="#c9ccd6"/><circle cx="62" cy="42" r="2.5" fill="#c9ccd6"/></svg>';

  /* ---------- State ---------- */
  var f, round, plan, S = {}, busy, gen = 0, idle;
  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function parse(str) {
    var out = [];
    str.split(' ').forEach(function (t) {
      if (t === '.' || t === '?' || t === '!') { if (out.length) out[out.length - 1].punct = t; return; }
      var m = t.split('/'), tag = m[1] ? m[1].replace('*', '') : null;
      out.push({ w: m[0], tag: tag, star: !!(m[1] && m[1].indexOf('*') > -1) });
    });
    return out;
  }
  function makePlan() {
    var L = f.level;
    if (L === 'nv') return GK.shuffle(NV).slice(0, ROUNDS).map(parse);
    if (L === 'adj') return GK.shuffle(ADJ).slice(0, ROUNDS).map(parse);
    if (L === 'jobs') { var p = []; GK.shuffle(JOBS).slice(0, 4).forEach(function (pair) { p.push(parse(pair[0]), parse(pair[1])); }); return p; }
    var b = []; for (var i = 0; i < ROUNDS; i++) b.push(TEMPLATES[i % TEMPLATES.length]); return GK.shuffle(b);
  }
  function marlo(c) {
    if (!S.marlo) return;
    S.marlo.classList.remove('cheer', 'hmm', 'sleep'); void S.marlo.offsetWidth; if (c) S.marlo.classList.add(c);
    clearTimeout(idle); var g = gen; idle = setTimeout(function () { if (g === gen && S.marlo) S.marlo.classList.add('sleep'); }, 16000);
  }

  /* ---------- Build ---------- */
  function build() {
    f.area.innerHTML = ''; f.progress(round, ROUNDS); busy = false; S.sel = null;
    var w = el('div', { class: 'gk-sf-world' }); w.innerHTML = BG;
    var ship = el('div', { class: 'gk-sf-ship', 'aria-hidden': 'true' });
    for (var i = 0; i < ROUNDS; i++) ship.appendChild(el('span', { class: 'gk-sf-box' + (i < round ? ' full' : '') }));
    ship.appendChild(el('span', { class: 'gk-sf-truck', html: TRUCK }));
    w.appendChild(ship);
    var floor = el('div', { class: 'gk-sf-floor' });
    var m = el('div', { class: 'gk-sf-marlo', html: MARLO });
    var beltWrap = el('div', { class: 'gk-sf-beltwrap' });
    var belt = el('div', { class: 'gk-sf-belt' + (RM ? '' : ' roll') });
    beltWrap.appendChild(belt); beltWrap.appendChild(el('div', { class: 'gk-sf-track' }));
    floor.appendChild(m); floor.appendChild(beltWrap); w.appendChild(floor);
    var bins = el('div', { class: 'gk-sf-bins', role: 'group', 'aria-label': 'Hoppers' });
    w.appendChild(bins);
    f.area.appendChild(w);
    S.world = w; S.belt = belt; S.marlo = m; S.bins = bins; S.ship = ship;
    marlo();
    if (f.level === 'build') return buildMaker();
    S.sent = plan[round]; S.crates = [];
    S.sent.forEach(function (t) {
      if (!t.tag) { belt.appendChild(el('span', { class: 'gk-sf-help', text: t.w + (t.punct || '') })); return; }
      var c = el('button', { type: 'button', class: 'gk-sf-crate' + (t.star ? ' star' : ''), 'aria-label': 'Word ' + t.w }, [el('span', { class: 'gk-sf-w', text: t.w }), el('span', { class: 'gk-sf-tag' })]);
      if (t.punct) c.appendChild(el('span', { class: 'gk-sf-p', text: t.punct }));
      c._t = t; t.el = c; S.crates.push(c);
      c.addEventListener('click', function () { if (c._done) return; select(c); });
      dragCrate(c, function (bin) { select(c); sortTo(c, bin); });
      belt.appendChild(c);
    });
    var keys = f.level === 'nv' ? ['n', 'v'] : ['n', 'v', 'a'];
    keys.forEach(function (k) {
      var P = PARTS[k];
      var b = el('button', { type: 'button', class: 'gk-sf-bin', 'data-k': k, style: '--c:' + P.col + ';--d:' + P.dark }, [el('span', { class: 'gk-sf-hop', html: hopper(P.col, P.dark) }), el('strong', { text: P.name }), el('small', { text: P.tip }), el('span', { class: 'gk-sf-count', text: '0' })]);
      b.addEventListener('click', function () { if (S.sel) sortTo(S.sel, k); else f.say('First tap a word crate on the belt, then tap its hopper.'); });
      bins.appendChild(b);
    });
    var star = S.sent.filter(function (t) { return t.star; })[0];
    if (f.level === 'jobs' && star) f.say((round % 2 ? 'Same word, new sentence: ' : 'Watch the starred word ') + '"' + star.w + '". What job does it do here? Sort every crate.');
    else f.say(round === 0 ? 'Drag each word crate into its hopper, or tap a crate and then a hopper. Little helper words ride past.' : 'New sentence on the belt! Sort the crates.');
    if (!RM) belt.classList.add('arrive');
  }
  function select(c) {
    if (busy || c._done) return;
    S.crates.forEach(function (x) { x.classList.toggle('sel', x === c); });
    S.sel = c; GK.sfx.tap(); marlo();
  }
  function dragCrate(c, drop) {
    var start = null, ghost = null, moved = false;
    c.addEventListener('pointerdown', function (e) { if (busy || c._done) return; start = [e.clientX, e.clientY]; moved = false; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', function (e) {
      if (!start) return;
      var dx = e.clientX - start[0], dy = e.clientY - start[1];
      if (!moved && Math.hypot(dx, dy) < 8) return;
      if (!moved) { moved = true; ghost = c.cloneNode(true); ghost.className = 'gk-sf-crate gk-sf-ghost'; document.body.appendChild(ghost); c.classList.add('lift'); }
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      var hit = binAt(e.clientX, e.clientY); S.bins.querySelectorAll('.gk-sf-bin').forEach(function (b) { b.classList.toggle('hover', b === hit); }); if (S.beltBin) S.beltBin.classList.toggle('hover', hit === S.beltBin);
    });
    function up(e) {
      if (!start) return; start = null;
      if (!moved) return;
      c.classList.remove('lift'); if (ghost) ghost.remove(); ghost = null;
      S.bins.querySelectorAll('.gk-sf-bin').forEach(function (b) { b.classList.remove('hover'); }); if (S.beltBin) S.beltBin.classList.remove('hover');
      var hit = binAt(e.clientX, e.clientY);
      c._skipClick = true; setTimeout(function () { c._skipClick = false; }, 50);
      if (hit) drop(hit.getAttribute('data-k'));
    }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', function () { start = null; if (ghost) ghost.remove(); c.classList.remove('lift'); });
  }
  function binAt(x, y) {
    var bs = f.level === 'build' ? [S.beltBin] : S.bins.querySelectorAll('.gk-sf-bin');
    for (var i = 0; i < bs.length; i++) { var r = bs[i].getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top - 10 && y <= r.bottom) return bs[i]; }
    return null;
  }
  function nounFor(t) {
    var s = S.sent, i = s.indexOf(t), j;
    for (j = i + 1; j < s.length; j++) if (s[j].tag === 'n') return s[j].w;
    for (j = 0; j < s.length; j++) if (s[j].tag === 'n') return s[j].w;
    return 'a noun';
  }
  function hint(t, k) {
    var w = '"' + t.w + '"';
    if (t.tag === 'n') return NAMES[t.w] ? w + ' is the name of a ' + (t.w === 'Sunday' ? 'day' : 'person') + '. Names are nouns.' : w + ' names a person, place, thing or idea. You can say "the ' + t.w.toLowerCase() + '", so it is a noun.';
    if (t.tag === 'v') return /^(is|was)$/.test(t.w) ? w + ' is a being verb. It tells what something is or was, so it is a verb.' : w + ' tells what someone or something does. Action words are verbs.';
    return w + ' tells what kind of ' + nounFor(t) + '. Words that describe a noun are adjectives.';
  }
  function sortTo(c, k) {
    if (busy || !c || c._done) return;
    var t = c._t, bin = S.bins.querySelector('[data-k="' + k + '"]');
    if (t.tag === k) {
      c._done = true; c.classList.remove('sel'); c.classList.add('done', 'k-' + k);
      c.querySelector('.gk-sf-tag').textContent = PARTS[k].name; S.sel = null;
      GK.sfx.coin(); GK.burst(bin);
      bin.classList.remove('gulp'); void bin.offsetWidth; bin.classList.add('gulp');
      var cnt = bin.querySelector('.gk-sf-count'); cnt.textContent = String(+cnt.textContent + 1);
      marlo('cheer');
      var left = S.crates.filter(function (x) { return !x._done; }).length;
      if (!left) return sentenceDone();
      f.say('Yes! "' + t.w + '" ' + (k === 'n' ? 'is a noun.' : k === 'v' ? 'is a verb.' : 'is an adjective.') + ' ' + left + ' to go.', 'good');
    } else {
      GK.bad(); GK.flash(c, false); marlo('hmm'); bin.classList.remove('nope'); void bin.offsetWidth; bin.classList.add('nope');
      f.say('Not the ' + PARTS[k].name + ' hopper. ' + hint(t, k), 'bad');
    }
  }
  function sentenceDone() {
    busy = true; GK.good(S.belt); marlo('cheer');
    var star = S.sent.filter(function (t) { return t.star; })[0], txt;
    if (f.level === 'jobs' && star) {
      var job = star.tag === 'n' ? 'a noun' : star.tag === 'v' ? 'a verb' : 'an adjective';
      txt = 'Shipped! Here "' + star.w + '" is ' + job + '.' + (round % 2 ? ' Same word, a new job. The sentence decides!' : ' Watch it in the next sentence.');
    } else txt = 'Sentence sorted and shipped!';
    f.say(txt, 'good');
    shipIt(S.sent.map(function (t) { return { w: t.w + (t.punct || ''), tag: t.tag }; }), RM ? 1200 : 2000);
  }
  function shipIt(text, wait) {
    (S.log = S.log || []).push(text);
    later(function () {
      if (!RM) S.belt.classList.add('ship'); GK.sfx.vroom();
      var box = S.ship.querySelectorAll('.gk-sf-box')[round]; if (box) box.classList.add('full', 'new');
      later(function () { round++; if (round >= ROUNDS) end(); else build(); }, RM ? 200 : 750);
    }, wait);
  }

  /* ---------- Level 4: build a sentence ---------- */
  function buildMaker() {
    var tpl = plan[round], need = { a: 0, n: 0, v: 0 };
    tpl.forEach(function (x) { if (need[x] != null) need[x]++; });
    S.slots = []; S.sent = [];
    tpl.forEach(function (x) {
      if (x === '.') { var last = S.belt.lastChild; if (last) last.appendChild(el('span', { class: 'gk-sf-p', text: '.' })); return; }
      if (PARTS[x]) {
        var s = el('span', { class: 'gk-sf-slot k-' + x }, [el('span', { class: 'gk-sf-w', text: PARTS[x].name.toLowerCase() })]);
        s._k = x; S.slots.push(s); S.belt.appendChild(s);
      } else S.belt.appendChild(el('span', { class: 'gk-sf-help', text: x }));
    });
    var pile = [];
    ['a', 'n', 'v'].forEach(function (k) { GK.shuffle(BANK[k]).slice(0, Math.max(3, need[k] + 1)).forEach(function (w) { pile.push({ w: w, tag: k }); }); });
    pile = GK.shuffle(pile);
    S.bins.classList.add('pile'); S.pile = [];
    pile.forEach(function (t) {
      var c = el('button', { type: 'button', class: 'gk-sf-crate', 'aria-label': 'Word ' + t.w }, [el('span', { class: 'gk-sf-w', text: t.w })]);
      c._t = t; S.pile.push(c);
      c.addEventListener('click', function () { if (!c._skipClick) place(c); });
      dragCrate(c, function () { place(c); });
      S.bins.appendChild(c);
    });
    // dropping a word anywhere on the belt places it in the glowing slot
    S.beltBin = S.belt.parentNode; S.beltBin.setAttribute('data-k', 'belt');
    nextSlotSay(round === 0);
  }
  function nextSlot() { for (var i = 0; i < S.slots.length; i++) if (!S.slots[i]._w) return S.slots[i]; return null; }
  function nextSlotSay(first) {
    var s = nextSlot(); if (!s) return;
    s.classList.add('next'); S.slots.forEach(function (x) { if (x !== s) x.classList.remove('next'); });
    var nm = PARTS[s._k].name.toLowerCase();
    f.say((first ? 'The labels fell off the words! Build a silly sentence. ' : '') + 'The glowing slot needs ' + (s._k === 'a' ? 'an ' : 'a ') + nm + '. Pick a word from the pile.');
  }
  function place(c) {
    if (busy || c._used) return;
    var s = nextSlot(); if (!s) return;
    var t = c._t;
    if (t.tag === s._k) {
      c._used = true; c.classList.add('used'); s._w = t.w; s.classList.remove('next'); s.classList.add('filled');
      s.querySelector('.gk-sf-w').textContent = t.w; GK.sfx.coin(); GK.burst(s); marlo('cheer');
      if (!nextSlot()) {
        busy = true; GK.good(S.belt);
        var words = [];
        S.belt.querySelectorAll('.gk-sf-help, .gk-sf-slot').forEach(function (x) { var w = x.querySelector('.gk-sf-w') ? x.querySelector('.gk-sf-w').textContent : x.textContent; words.push({ w: w, tag: x._k || null }); });
        words[words.length - 1].w += '.';
        var text = words.map(function (x) { return x.w; }).join(' ');
        f.say('Ha! "' + text + '" Every slot has the right kind of word.', 'good');
        shipIt(words, RM ? 1400 : 2200);
        return;
      }
      nextSlotSay(false);
    } else {
      GK.bad(); GK.flash(c, false); marlo('hmm');
      var want = PARTS[s._k].name.toLowerCase(), is = PARTS[t.tag].name.toLowerCase();
      var why = t.tag === 'n' ? 'it names a thing or a person' : t.tag === 'v' ? 'it tells what someone did' : 'it describes a noun';
      f.say('"' + t.w + '" is ' + (is === 'adjective' ? 'an ' : 'a ') + is + ', because ' + why + '. This slot needs ' + (want === 'adjective' ? 'an ' : 'a ') + want + ': ' + PARTS[s._k].tip + '.', 'bad');
    }
  }

  /* ---------- End ---------- */
  function end() {
    var txt = { nv: 'Nouns name things, verbs tell what they do. Every crate shipped!', adj: 'Nouns, verbs and adjectives, all in the right hoppers.', jobs: 'You saw words switch jobs. The sentence decides what a word is!', build: 'Eight brand new sentences, built from nouns, verbs and adjectives.' }[f.level];
    GK.finish(f, { title: 'The truck is full!', text: txt, sheet: root.dataset.sheet, onReplay: start });
    var e = f.area.querySelector('.gk-end');
    if (e) {
      var box = el('div', { class: 'gk-sf-endlist' });
      box.appendChild(el('div', { class: 'gk-sf-endtruck', html: TRUCK, 'aria-hidden': 'true' }));
      var list = el('div', { class: 'gk-sf-endgrid' });
      (S.log || []).slice(0, 8).forEach(function (s) { var row = el('span', { class: 'gk-sf-endrow' }); s.forEach(function (t, i) { row.appendChild(el('b', { class: t.tag ? 'k-' + t.tag : '', text: (i ? ' ' : '') + t.w })); }); list.appendChild(row); });
      box.appendChild(list);
      box.appendChild(el('div', { class: 'gk-sf-key', html: '<b class="k-n">noun</b> <b class="k-v">verb</b>' + (f.level === 'nv' ? '' : ' <b class="k-a">adjective</b>') }));
      e.insertBefore(box, e.children[1]);
    }
  }
  function start() { gen++; round = 0; busy = false; S = { log: [] }; plan = makePlan(); build(); }

  GK.solve = function () {
    if (busy || !S.world || !document.body.contains(S.world)) return;
    if (f.level === 'build') {
      var guard = 0;
      while (!busy && nextSlot() && guard++ < 12) { var k = nextSlot()._k; var c = S.pile.filter(function (x) { return !x._used && x._t.tag === k; })[0]; if (!c) return; place(c); }
      return;
    }
    S.crates.slice().forEach(function (c) { if (!c._done && !busy) { S.sel = c; sortTo(c, c._t.tag); } });
  };

  f = GK.frame({ root: root, rounds: ROUNDS, levels: LEVELS, onLevel: start });
  start();
})();
