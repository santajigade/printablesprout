/* Hazel's Homophone Hotel (homophones game, ages 9 to 10).
   Hazel the hedgehog runs a three floor hotel. Floor 1 and 2: read the guest's
   luggage tag sentence and drag the guest to the room door whose word fits the
   blank (their, there, they're; to, too, two; its, it's; whose, who's ...).
   Floor 3: proofread the guest book. Find the wrong homophone (or stamp
   "No mistakes"), then pick the right spelling. Windows light up as guests
   check in. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'f1', label: '1 First floor' },
    { key: 'f2', label: '2 Second floor' },
    { key: 'f3', label: '3 Guest book' },
  ];
  var ROUNDS = 10;
  var MEAN = {
    'their': 'belongs to them', 'there': 'a place (over there), or "there is"', "they're": 'a short way to say "they are"',
    'to': 'toward, or before an action word (to swim)', 'too': 'also, or more than enough', 'two': 'the number 2',
    'its': 'belongs to it', "it's": 'a short way to say "it is" or "it has"',
    'whose': 'asks who something belongs to', "who's": 'a short way to say "who is" or "who has"',
    'hear': 'what your ears do', 'here': 'this place', 'know': 'to have something in your mind', 'no': 'the opposite of yes',
    'right': 'correct, or the opposite of left', 'write': 'to put words on paper', 'piece': 'one part of something', 'peace': 'calm and quiet',
    'flour': 'the powder used for baking', 'flower': 'the bloom of a plant', 'son': 'a boy child', 'sun': 'the star that lights our day',
    'sail': 'the cloth on a boat that catches the wind', 'sale': 'selling things, often for less', 'brake': 'the part that stops a bike or car',
    'break': 'to crack, or a short rest', 'whole': 'all of something', 'hole': 'an opening or a gap', 'plane': 'a machine that flies',
    'plain': 'simple, or flat open land', 'meet': 'to come together with someone', 'meat': 'food from animals', 'bare': 'with nothing on it',
    'bear': 'a big furry animal', 'tail': 'the end part at the back of an animal', 'tale': 'a story', 'see': 'what your eyes do',
    'sea': 'a big body of salty water', 'week': 'seven days', 'weak': 'not strong',
  };
  var LONG = { "they're": 'they are', "it's": 'it is', "who's": 'who is' };
  var T3 = ['their', 'there', "they're"], TO = ['to', 'too', 'two'], ITS = ['its', "it's"], WHO = ['whose', "who's"],
    HEAR = ['hear', 'here'], KNOW = ['know', 'no'], RIGHT = ['right', 'write'], PIECE = ['piece', 'peace'];
  var BANK = {
    f1: [
      ['The twins left _ boots by the door.', 'their', T3], ['Put the suitcase over _, next to the plant.', 'there', T3],
      ['_ going to swim in the hotel pool.', "they're", T3], ['Is _ a room with a view of the lake?', 'there', T3],
      ['The ducks flapped _ wings in the fountain.', 'their', T3], ['Hazel says _ the nicest guests this week.', "they're", T3],
      ['We need _ pillows, one for each of us.', 'two', TO], ['May I come _ the party on the roof?', 'to', TO],
      ['This soup is _ hot to eat right now.', 'too', TO], ['I would like a pancake _, please!', 'too', TO],
      ['Take the elevator _ the third floor.', 'to', TO], ['The _ owls share a room at the top.', 'two', TO],
    ],
    f2: [
      ['The cat licked _ paw on the windowsill.', 'its', ITS], ['_ raining, so take an umbrella.', "it's", ITS],
      ['The hotel turned on _ bright sign at sunset.', 'its', ITS], ['_ been a long trip, so rest now.', "it's", ITS],
      ['_ bag is this with the green tag?', 'whose', WHO], ['_ ready for breakfast?', "who's", WHO],
      ['I know _ hat this is: the goat left it.', 'whose', WHO], ['_ got the key to room ten?', "who's", WHO],
      ['Can you _ the piano in the lobby?', 'hear', HEAR], ['Leave your shoes _ by the mat.', 'here', HEAR],
      ['Do you _ the way to the pool?', 'know', KNOW], ['There is _ cake left, sorry!', 'no', KNOW],
      ['Please _ your name in the guest book.', 'write', RIGHT], ['Turn _ at the big clock.', 'right', RIGHT],
      ['May I have a _ of apple pie?', 'piece', PIECE], ['The garden is full of _ and quiet.', 'peace', PIECE],
    ],
    f3: [
      ['We baked muffins with fresh flower today.', 'flower', 'flour'], ['Mrs. Bell and her sun checked in at noon.', 'sun', 'son'],
      ['Our boat has a bright red sale.', 'sale', 'sail'], ['Squeeze the break to stop your bike.', 'break', 'brake'],
      ['We ate the hole pizza in one night.', 'hole', 'whole'], ['A plain flew right over the pool.', 'plain', 'plane'],
      ['It was nice to meat you, Hazel!', 'meat', 'meet'], ['We walked on the sand in bear feet.', 'bear', 'bare'],
      ['The puppy wagged its tale at me.', 'tale', 'tail'], ['From our room we could sea the whales.', 'sea', 'see'],
      ['We will come back next weak.', 'weak', 'week'], ['Grandpa read us a tail before bed.', 'tail', 'tale'],
    ],
    ok: ['Their room has a view of the sea.', 'I will write a postcard to my two cousins.', "It's too windy to sail today.", 'We could hear the waves from here.'],
  };
  var KEYS = ['flour', 'son', 'sail', 'brake', 'whole', 'plane', 'meet', 'bare', 'tail', 'see', 'week', 'tale', 'peace', 'hear', 'write', 'know'];
  var COLORS = ['#ff8fb8', '#7cc8ff', '#9ad66b', '#ffb547', '#c79bff', '#ff7a7a', '#5fd3c4', '#ffd84d'];
  var DOORC = ['#e8443a', '#2f7fd8', '#2f9b4a'];

  var f, rd, ri, busy, tok = 0, hazel, facade, tag, hall, guestBox, doorsBox, book, keysBox, idleT, misses, lit, step, drag;

  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 220) : ms); }
  function mood(c) {
    if (!hazel) return; hazel.classList.remove('yay', 'hmm', 'nap'); void hazel.getBoundingClientRect(); if (c) hazel.classList.add(c);
    clearTimeout(idleT); idleT = setTimeout(function () { if (hazel) { hazel.classList.remove('yay', 'hmm'); hazel.classList.add('nap'); } }, 18000);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function bare(w) { return w.toLowerCase().replace(/[^a-z']/g, ''); }

  /* ---------- art ---------- */
  function hazelSvg() {
    var sp = 'M20 92 L8 78 L22 74 L10 58 L26 58 L18 40 L34 44 L32 24 L46 34 L52 14 L62 30 L74 14 L80 34 L94 26 L94 44 L110 42 L102 58 L118 62 L106 76 L118 88Z';
    return '<svg viewBox="0 0 130 140" class="gk-hh-hazel" aria-hidden="true"><ellipse cx="64" cy="134" rx="44" ry="5" fill="#000" opacity=".13"/><g class="gk-hh-hbody">' +
      '<path d="' + sp + '" fill="#8a5a3c" stroke="#5a3a24" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M30 132 q-6 -40 34 -44 q40 4 34 44Z" fill="#2f5d8a" stroke="#1d3d5a" stroke-width="3"/><path d="M64 92 V130" stroke="#ffd23f" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>' +
      '<g class="gk-hh-head"><ellipse cx="64" cy="66" rx="34" ry="28" fill="#f8dcb4" stroke="#a8712a" stroke-width="3"/>' +
      '<g class="gk-hh-eyes"><circle cx="52" cy="62" r="5" fill="#2b2f3a"/><circle cx="76" cy="62" r="5" fill="#2b2f3a"/><circle cx="54" cy="60" r="1.6" fill="#fff"/><circle cx="78" cy="60" r="1.6" fill="#fff"/></g>' +
      '<circle cx="64" cy="73" r="5" fill="#3a2a20"/><path d="M56 80 q8 6 16 0" fill="none" stroke="#3a2a20" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="42" cy="74" r="5" fill="#ff8fb8" opacity=".6"/><circle cx="86" cy="74" r="5" fill="#ff8fb8" opacity=".6"/>' +
      '<rect x="44" y="30" width="40" height="16" rx="4" fill="#e8443a" stroke="#8c1f1a" stroke-width="2.5"/><rect x="40" y="44" width="48" height="6" rx="3" fill="#8c1f1a"/></g>' +
      '<path d="M54 92 l10 6 l10 -6 v12 l-10 -6 l-10 6Z" fill="#e8443a" stroke="#8c1f1a" stroke-width="2"/>' +
      '<g class="gk-hh-arm"><path d="M96 110 q16 -6 18 -26" stroke="#f8dcb4" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="114" cy="80" r="7" fill="#ffd23f" stroke="#a8712a" stroke-width="2"/></g>' +
      '<text class="gk-hh-zz" x="96" y="22" font-size="18" font-weight="800" fill="#6a7aa8">z z</text></g></svg>';
  }
  function guestSvg(c, hat) {
    var hats = [
      '<rect x="34" y="4" width="32" height="24" rx="3" fill="#3a3f4a"/><rect x="26" y="26" width="48" height="6" rx="3" fill="#3a3f4a"/><rect x="34" y="20" width="32" height="5" fill="#e8443a"/>',
      '<path d="M30 30 q20 -26 40 0Z" fill="#2f7fd8"/><path d="M66 28 h16" stroke="#2f7fd8" stroke-width="6" stroke-linecap="round"/>',
      '<circle cx="40" cy="22" r="7" fill="#ff5f95"/><circle cx="50" cy="16" r="7" fill="#ffd23f"/><circle cx="60" cy="22" r="7" fill="#ff5f95"/><circle cx="50" cy="24" r="5" fill="#fff"/>',
      '<path d="M28 32 L50 4 L72 32Z" fill="#9ad66b" stroke="#2f9b4a" stroke-width="2.5"/><circle cx="50" cy="4" r="5" fill="#ffd23f"/>',
    ];
    return '<svg viewBox="0 0 110 120" aria-hidden="true"><ellipse cx="52" cy="114" rx="34" ry="5" fill="#000" opacity=".15"/>' +
      '<path d="M18 110 q-8 -78 34 -80 q42 2 34 80Z" fill="' + c + '" stroke="#2b2f3a" stroke-width="3"/>' +
      '<circle cx="40" cy="58" r="8" fill="#fff"/><circle cx="64" cy="58" r="8" fill="#fff"/><circle cx="42" cy="60" r="4" fill="#2b2f3a"/><circle cx="66" cy="60" r="4" fill="#2b2f3a"/>' +
      '<path d="M44 76 q8 7 16 0" fill="none" stroke="#2b2f3a" stroke-width="3" stroke-linecap="round"/>' + hats[hat % hats.length] +
      '<g><rect x="72" y="80" width="32" height="26" rx="5" fill="#c2541b" stroke="#7a3410" stroke-width="2.5"/><path d="M80 80 v-6 h16 v6" fill="none" stroke="#7a3410" stroke-width="3"/><path d="M72 92 h32" stroke="#ffd23f" stroke-width="3"/></g></svg>';
  }
  function drawFacade() {
    var floors = { f1: 0, f2: 1, f3: 2 }, cur = floors[f.level];
    var o = '<svg viewBox="0 0 600 200" aria-hidden="true"><defs><linearGradient id="gk-hh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf9e"/><stop offset="1" stop-color="#ffeedd"/></linearGradient></defs>' +
      '<rect width="600" height="200" fill="url(#gk-hh-sky)"/><circle cx="530" cy="46" r="24" fill="#ffd23f" opacity=".9"/>' +
      '<path d="M0 190 H600 V200 H0Z" fill="#c9ccd4"/><path d="M40 190 q10 -40 30 0Z M520 190 q14 -50 34 0Z" fill="#4caf50"/>' +
      '<rect x="110" y="34" width="380" height="156" rx="6" fill="#ffe7c2" stroke="#a8712a" stroke-width="3"/>' +
      '<path d="M96 38 L300 6 L504 38Z" fill="#c2541b" stroke="#7a3410" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="270" y="160" width="60" height="30" rx="4" fill="#8a5a3c"/><path d="M262 160 h76" stroke="#e8443a" stroke-width="8" stroke-linecap="round"/>';
    for (var fl = 0; fl < 3; fl++) {
      var y = 132 - fl * 42;
      if (fl === cur) o += '<rect x="118" y="' + (y - 6) + '" width="364" height="36" rx="8" fill="#fff6a8" opacity=".75"/>';
      for (var w = 0; w < ROUNDS; w++) {
        var x = 128 + w * 35, on = fl === cur && w < lit.length, col = on ? lit[w] : (fl < cur ? '#ffe9a8' : '#7d8db8');
        o += '<g class="' + (on && w === lit.length - 1 && busy ? 'gk-hh-win fresh' : 'gk-hh-win') + '"><rect x="' + x + '" y="' + y + '" width="26" height="24" rx="4" fill="' + (on ? '#fff3c4' : col) + '" stroke="#a8712a" stroke-width="2"/>' +
          (on ? '<circle cx="' + (x + 13) + '" cy="' + (y + 16) + '" r="8" fill="' + col + '" stroke="#2b2f3a" stroke-width="1.5"/><circle cx="' + (x + 10) + '" cy="' + (y + 15) + '" r="1.6" fill="#2b2f3a"/><circle cx="' + (x + 16) + '" cy="' + (y + 15) + '" r="1.6" fill="#2b2f3a"/>' : '') + '</g>';
      }
    }
    facade.innerHTML = o + '</svg>';
  }

  /* ---------- rounds ---------- */
  function makeRounds(level) {
    if (level !== 'f3') {
      var pool = GK.shuffle(BANK[level]).slice(0, ROUNDS);
      return pool.map(function (r) { return { s: r[0], a: r[1], set: GK.shuffle(r[2]) }; });
    }
    var wrong = GK.shuffle(BANK.f3).slice(0, ROUNDS - 2).map(function (r) { return { s: r[0], bad: r[1], fix: r[2] }; });
    var good = GK.shuffle(BANK.ok).slice(0, 2).map(function (s) { return { s: s, bad: null }; });
    var out = GK.shuffle(wrong.concat(good));
    if (!out[0].bad) { var k = out.findIndex(function (r) { return r.bad; }); var t = out[0]; out[0] = out[k]; out[k] = t; }
    return out;
  }

  function start(level) {
    tok++; ri = 0; busy = false; lit = []; drag = null;
    rd = makeRounds(level);
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-hh-wrap' });
    facade = GK.el('div', { class: 'gk-hh-facade' });
    var hb = GK.el('div', { class: 'gk-hh-hazelbox', html: hazelSvg() }); hazel = hb.firstChild;
    wrap.appendChild(GK.el('div', { class: 'gk-hh-top' }, [facade, hb]));
    tag = GK.el('div', { class: 'gk-hh-tag', 'aria-live': 'polite' }); wrap.appendChild(tag);
    if (level !== 'f3') {
      hall = GK.el('div', { class: 'gk-hh-hall' });
      guestBox = GK.el('div', { class: 'gk-hh-mat' });
      doorsBox = GK.el('div', { class: 'gk-hh-doors', role: 'group', 'aria-label': 'Room doors' });
      hall.appendChild(guestBox); hall.appendChild(doorsBox); wrap.appendChild(hall);
    } else {
      book = GK.el('div', { class: 'gk-hh-book' }); wrap.appendChild(book);
      keysBox = GK.el('div', { class: 'gk-hh-keys', role: 'group', 'aria-label': 'Word keys' }); wrap.appendChild(keysBox);
    }
    f.area.appendChild(wrap);
    f.progress(0, ROUNDS); drawFacade(); mood('');
    f.say(level === 'f3' ? 'Hazel needs a proofreader! Find the word that sounds right but is spelled wrong.' : 'Welcome to the hotel! Read the tag, then drag the guest to the room whose word fits.');
    load();
  }

  function load() {
    busy = false; misses = 0; step = 1;
    var r = rd[ri];
    if (f.level === 'f3') return loadBook(r);
    var parts = r.s.split('_'), lead = !parts[0];
    tag.innerHTML = '<span class="gk-hh-tagicon" aria-hidden="true">🏷️</span><span class="gk-hh-sent">' + esc(parts[0]) + '<span class="gk-hh-blank">' + (lead ? '___' : '___') + '</span>' + esc(parts[1]) + '</span>';
    guestBox.innerHTML = '';
    var g = GK.el('div', { class: 'gk-hh-guest gk-hh-arrive', html: guestSvg(COLORS[ri % COLORS.length], ri), 'aria-hidden': 'true' });
    g.addEventListener('pointerdown', grab);
    guestBox.appendChild(g); guestBox.appendChild(GK.el('span', { class: 'gk-hh-hint', text: 'Drag me!' }));
    doorsBox.innerHTML = '';
    r.set.forEach(function (w, i) {
      var b = GK.el('button', { type: 'button', class: 'gk-hh-door', 'aria-label': 'Room ' + w, style: '--dc:' + DOORC[i % 3] },
        [GK.el('span', { class: 'gk-hh-room', 'aria-hidden': 'true', text: String(100 * ({ f1: 1, f2: 2 })[f.level] + ri * 3 + i + 1) }),
          GK.el('span', { class: 'gk-hh-panel', 'aria-hidden': 'true' }, [GK.el('span', { class: 'gk-hh-knob' })]),
          GK.el('span', { class: 'gk-hh-plate', text: w })]);
      b.__w = w;
      b.addEventListener('click', function () { if (!drag) choose(b); });
      doorsBox.appendChild(b);
    });
    later(function () { g.classList.remove('gk-hh-arrive'); }, 700);
  }

  /* drag the guest to a door */
  function grab(e) {
    if (busy) return;
    var g = e.currentTarget; e.preventDefault();
    try { g.setPointerCapture(e.pointerId); } catch (x) {}
    drag = { g: g, x: e.clientX, y: e.clientY, moved: false };
    g.classList.add('held'); GK.sfx.tap();
    g.onpointermove = function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
      g.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-12, Math.min(12, dx / 12)) + 'deg)';
      var over = doorAt(ev.clientX, ev.clientY);
      doorsBox.querySelectorAll('.gk-hh-door').forEach(function (d) { d.classList.toggle('over', d === over); });
    };
    g.onpointerup = g.onpointercancel = function (ev) {
      g.onpointermove = g.onpointerup = g.onpointercancel = null; g.classList.remove('held');
      var d = doorAt(ev.clientX, ev.clientY), moved = drag && drag.moved;
      doorsBox.querySelectorAll('.gk-hh-door').forEach(function (x) { x.classList.remove('over'); });
      setTimeout(function () { drag = null; }, 30);
      if (d && moved) choose(d, g);
      else { g.style.transform = ''; if (!moved) f.say('Hold the guest and drag them to a door. Or just tap the door.'); }
    };
  }
  function doorAt(x, y) {
    var hit = null;
    doorsBox.querySelectorAll('.gk-hh-door').forEach(function (d) { var r = d.getBoundingClientRect(); if (x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 20 && y <= r.bottom + 10) hit = d; });
    return hit;
  }

  function choose(door, g) {
    if (busy) return;
    var r = rd[ri], w = door.__w;
    g = g || guestBox.querySelector('.gk-hh-guest');
    if (w === r.a) {
      busy = true;
      GK.flash(door, true); GK.good(door); mood('yay');
      door.classList.add('open');
      var filled = r.s.replace('_', '<b class="gk-hh-fill">' + esc(r.s.charAt(0) === '_' ? cap(w) : w) + '</b>');
      tag.querySelector('.gk-hh-sent').innerHTML = filled;
      var hint = guestBox.querySelector('.gk-hh-hint'); if (hint) hint.remove();
      if (g) {
        var gr = g.getBoundingClientRect(), dr = door.getBoundingClientRect();
        var cur = g.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/), ox = cur ? +cur[1] : 0, oy = cur ? +cur[2] : 0;
        g.style.transition = 'transform .6s ease-in, opacity .6s ease-in';
        g.style.transform = 'translate(' + (ox + dr.left + dr.width / 2 - gr.left - gr.width / 2) + 'px,' + (oy + dr.top + dr.height / 2 - gr.top - gr.height / 2) + 'px) scale(.35)';
        g.style.opacity = '0';
      }
      lit.push(COLORS[ri % COLORS.length]);
      f.say('Yes! "' + w + '" means ' + MEAN[w] + '. Checked in!', 'ok');
      later(function () { GK.sfx.coin(); drawFacade(); f.progress(ri + 1, ROUNDS); }, 650);
      later(next, 2300);
      return;
    }
    misses++;
    GK.flash(door, false); GK.bad(); mood('hmm');
    if (g) { g.style.transition = 'transform .35s cubic-bezier(.3,1.6,.5,1)'; g.style.transform = ''; later(function () { g.style.transition = ''; }, 400); }
    door.classList.remove('rattle'); void door.offsetWidth; door.classList.add('rattle');
    var tip = '"' + w + '" means ' + MEAN[w] + '. ';
    if (misses > 1) tip += 'This sentence needs a word that means ' + MEAN[r.a] + '.';
    else if (LONG[w]) tip += 'Try it: read the sentence with "' + LONG[w] + '". Does it still make sense?';
    else if (LONG[r.a]) tip += 'Tip: try reading the blank as "' + LONG[r.a] + '".';
    else tip += 'Which meaning fits the sentence?';
    f.say(tip, 'no');
  }

  /* ---------- floor 3: the guest book ---------- */
  function loadBook(r) {
    tag.innerHTML = '<span class="gk-hh-tagicon" aria-hidden="true">📖</span><span class="gk-hh-sent">Note ' + (ri + 1) + ' of ' + ROUNDS + ': tap the word that is spelled wrong for its meaning. If every word is right, stamp it.</span>';
    book.innerHTML = '';
    var page = GK.el('div', { class: 'gk-hh-page' });
    var line = GK.el('div', { class: 'gk-hh-line' });
    r.s.split(' ').forEach(function (word) {
      var b = GK.el('button', { type: 'button', class: 'gk-hh-word', text: word });
      b.__w = bare(word);
      b.addEventListener('click', function () { pickWord(b); });
      line.appendChild(b);
    });
    page.appendChild(GK.el('div', { class: 'gk-hh-sig', 'aria-hidden': 'true', html: guestSvg(COLORS[ri % COLORS.length], ri) }));
    page.appendChild(line);
    var stamp = GK.el('button', { type: 'button', class: 'gk-hh-stamp', text: '✓ No mistakes' });
    stamp.addEventListener('click', function () { pickStamp(stamp); });
    book.appendChild(page); book.appendChild(stamp);
    keysBox.innerHTML = ''; keysBox.classList.remove('show');
  }
  function pickWord(b) {
    if (busy || step !== 1) return;
    var r = rd[ri];
    if (r.bad && b.__w === r.bad) {
      step = 2; GK.sfx.pop(); mood('yay'); b.classList.add('gk-hh-wrongword');
      f.say('Good eye! "' + r.bad + '" means ' + MEAN[r.bad] + '. That does not fit. Which key spells the word that does?', 'ok');
      showKeys(r, b);
      return;
    }
    misses++; GK.flash(b, false); GK.bad(); mood('hmm');
    if (!r.bad) f.say('"' + b.textContent.replace(/[.,!?:]/g, '') + '" is right here. Read it once more: maybe this note has no mistakes at all.', 'no');
    else if (misses > 1) f.say('That word is fine. Look for a word that sounds like another word: ' + MEAN[r.fix] + ' is what the writer meant.', 'no');
    else f.say('That word is spelled right for its meaning. Read the note out loud and ask what each word means.', 'no');
  }
  function pickStamp(btn) {
    if (busy || step !== 1) return;
    var r = rd[ri];
    if (!r.bad) {
      busy = true; GK.flash(btn, true); GK.good(btn); mood('yay'); btn.classList.add('stamped');
      f.say('Right! Every word in that note is spelled for its meaning.', 'ok');
      done(); return;
    }
    misses++; GK.flash(btn, false); GK.bad(); mood('hmm');
    f.say('Look again: one word sounds right but has the wrong meaning. Read each word slowly.', 'no');
  }
  function showKeys(r, wordBtn) {
    var opts = GK.shuffle([r.fix].concat(GK.shuffle(KEYS.filter(function (k) { return k !== r.fix && k !== r.bad; })).slice(0, 3)));
    keysBox.innerHTML = ''; keysBox.classList.add('show');
    opts.forEach(function (k) {
      var b = GK.el('button', { type: 'button', class: 'gk-hh-key', html: '<span class="gk-hh-bow" aria-hidden="true"></span><span>' + k + '</span>' });
      b.addEventListener('click', function () { pickKey(b, k, wordBtn); });
      keysBox.appendChild(b);
    });
  }
  function pickKey(b, k, wordBtn) {
    if (busy || step !== 2) return;
    var r = rd[ri];
    if (k === r.fix) {
      busy = true; GK.flash(b, true); GK.good(b); mood('yay');
      var punct = wordBtn.textContent.replace(/^[A-Za-z']+/, '');
      wordBtn.textContent = (/^[A-Z]/.test(wordBtn.textContent) ? cap(k) : k) + punct;
      wordBtn.classList.remove('gk-hh-wrongword'); wordBtn.classList.add('gk-hh-fixed');
      f.say('Fixed! "' + k + '" means ' + MEAN[k] + '.', 'ok');
      done(); return;
    }
    GK.flash(b, false); GK.bad(); mood('hmm');
    f.say('"' + k + '" means ' + MEAN[k] + '. Pick the key that sounds like "' + r.bad + '" and fits the sentence.', 'no');
  }
  function done() {
    lit.push(COLORS[ri % COLORS.length]);
    later(function () { GK.sfx.coin(); drawFacade(); f.progress(ri + 1, ROUNDS); }, 500);
    later(next, 2300);
  }

  function next() {
    ri++;
    if (ri < ROUNDS) { load(); return; }
    var name = { f1: 'first floor', f2: 'second floor', f3: 'guest book' }[f.level];
    var shot = facade.innerHTML;
    GK.finish(f, {
      title: f.level === 'f3' ? 'The guest book is perfect!' : 'The ' + name + ' is full!',
      text: f.level === 'f3' ? 'You checked 10 notes and fixed every mixed up homophone. Hazel gives you the golden key.' : 'All 10 guests found the right room. Hazel the hedgehog says thank you!',
      sheet: root.dataset.sheet, onReplay: function () { start(f.level); },
    });
    var end = f.area.querySelector('.gk-end'), h = end && end.querySelector('h2');
    if (h) h.parentNode.insertBefore(GK.el('div', { class: 'gk-hh-endscene', html: shot }), h);
  }

  GK.solve = function () {
    if (busy) return;
    var r = rd[ri];
    if (f.level !== 'f3') {
      var d = Array.prototype.filter.call(doorsBox.querySelectorAll('.gk-hh-door'), function (x) { return x.__w === r.a; })[0];
      choose(d); return;
    }
    if (step === 1) {
      if (!r.bad) { pickStamp(book.querySelector('.gk-hh-stamp')); return; }
      var w = Array.prototype.filter.call(book.querySelectorAll('.gk-hh-word'), function (x) { return x.__w === r.bad; })[0];
      pickWord(w); return;
    }
    var keys = keysBox.querySelectorAll('.gk-hh-key');
    for (var i = 0; i < keys.length; i++) if (keys[i].textContent === r.fix) { keys[i].click(); return; }
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: start });
  start(f.level);
})();
