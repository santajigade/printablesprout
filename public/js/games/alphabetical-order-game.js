/* Olive's ABC Bookshelf (alphabetical order game, ages 6 to 8).
   Olive the librarian owl has a cart of new books. Drag each book (or tap a
   book, then tap a shelf spot) onto the shelf in ABC order. Level 1 sorts by
   the first letter with the letters lit up on the ABC strip, level 2 uses
   letters that sit close together, level 3 sorts words that share a first
   letter by the second letter. Every full shelf fills a nook of Olive's big
   library bookcase. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'first', label: '1 First letter' },
    { key: 'close', label: '2 Close letters' },
    { key: 'second', label: '3 Second letter' },
  ];
  var ROUNDS = 8;
  var ABC = 'abcdefghijklmnopqrstuvwxyz';
  var COLORS = ['#ef5a5a', '#f59b23', '#3fb27f', '#3d8bd9', '#9a63f0', '#ec6fae', '#20a9a0', '#c98a2b'];
  function parse(s) { return s.split(' ').map(function (p) { var i = p.indexOf(':'); return { w: p.slice(0, i), e: p.slice(i + 1) }; }); }
  // one or two picture words for most letters (no x)
  var POOL = parse('ant:🐜 apple:🍎 bear:🐻 ball:⚽ cat:🐱 cake:🎂 duck:🦆 dog:🐶 egg:🥚 fox:🦊 fish:🐟 goat:🐐 gift:🎁 hat:🎩 horse:🐴 ice:🧊 juice:🧃 jeans:👖 kite:🪁 key:🔑 lion:🦁 leaf:🍃 moon:🌙 milk:🥛 nut:🥜 nose:👃 owl:🦉 onion:🧅 pig:🐷 pear:🍐 queen:👑 robot:🤖 rose:🌹 sun:☀️ sock:🧦 tree:🌳 tent:⛺ van:🚐 violin:🎻 whale:🐳 watch:⌚ yarn:🧶 zebra:🦓 unicorn:🦄');
  // same first letter, different second letters
  var SETS = [
    parse('bat:🦇 bed:🛏️ bird:🐦 boat:⛵ bus:🚌 bread:🍞'),
    parse('cake:🎂 cheese:🧀 clock:🕐 corn:🌽 crab:🦀 cup:🥤'),
    parse('salt:🧂 seal:🦭 ship:🚢 snail:🐌 sock:🧦 star:⭐ sun:☀️'),
    parse('taco:🌮 tent:⛺ tiger:🐯 tomato:🍅 truck:🚚 turtle:🐢'),
    parse('panda:🐼 pear:🍐 pizza:🍕 plane:✈️ pumpkin:🎃'),
    parse('gem:💎 gift:🎁 glove:🧤 goat:🐐 grapes:🍇'),
    parse('rabbit:🐇 rhino:🦏 ring:💍 rocket:🚀 ruler:📏'),
    parse('map:🗺️ melon:🍈 milk:🥛 moon:🌙'),
  ];
  var f, rd, ri, books, slots, sel, busy, placed, timers = [], scene = {}, idleT, nook = [], dragged = false, setOrder = [];

  function later(fn, ms) { var t = setTimeout(fn, REDUCED ? Math.min(ms, 200) : ms); timers.push(t); return t; }
  function clear() { timers.forEach(clearTimeout); timers = []; clearTimeout(idleT); }
  function cmp(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function first(w) { return w.charAt(0); }

  /* ---------- rounds ---------- */
  function byFirst(list) { var seen = {}; return list.filter(function (x) { var c = first(x.w); if (seen[c]) return false; seen[c] = 1; return true; }); }
  function makeRound(level, i) {
    var n, pick;
    if (level === 'first') {
      n = i < 3 ? 3 : 4;
      pick = byFirst(GK.shuffle(POOL)).slice(0, n);
    } else if (level === 'close') {
      n = i < 3 ? 4 : 5;
      for (var tries = 0; tries < 50; tries++) {
        var s = GK.rand(0, 17), win = ABC.slice(s, s + (i < 3 ? 9 : 8));
        pick = byFirst(GK.shuffle(POOL.filter(function (x) { return win.indexOf(first(x.w)) >= 0; }))).slice(0, n);
        if (pick.length === n) break;
      }
      if (pick.length < n) pick = byFirst(GK.shuffle(POOL)).slice(0, n);
    } else if (i < 4) {
      n = i < 2 ? 4 : 5;
      var set = SETS[setOrder[i]];
      if (set.length < n) set = SETS[0];
      var seen2 = {};
      pick = GK.shuffle(set).filter(function (x) { var c = x.w.charAt(1); if (seen2[c]) return false; seen2[c] = 1; return true; }).slice(0, n);
    } else {
      var two = GK.shuffle(SETS).slice(0, 2), used = {};
      pick = [];
      two.forEach(function (st) { GK.shuffle(st).slice(0, 2).forEach(function (x) { pick.push(x); used[first(x.w)] = 1; }); });
      var extra = GK.shuffle(POOL).filter(function (x) { return !used[first(x.w)]; })[0];
      pick.push(extra);
    }
    var cols = GK.shuffle(COLORS);
    var out = pick.map(function (x, k) { return { w: x.w, e: x.e, c: cols[k % cols.length] }; });
    var sorted = out.slice().sort(function (a, b) { return cmp(a.w, b.w); });
    // never hand out a cart that is already in order
    var cart = GK.shuffle(out);
    while (cart.map(function (x) { return x.w; }).join() === sorted.map(function (x) { return x.w; }).join()) cart = GK.shuffle(out);
    return { cart: cart, sorted: sorted };
  }

  function start(level) {
    clear(); busy = false; ri = 0; nook = []; sel = null;
    setOrder = GK.shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
    rd = []; for (var i = 0; i < ROUNDS; i++) rd.push(makeRound(level, i));
    build();
    load();
  }

  /* ---------- scene ---------- */
  function owlSvg() {
    return '<g class="gk-ob-owl" transform="translate(112 112)"><g class="gk-ob-obody">' +
      '<g class="gk-ob-wl"><path d="M-30 -6 Q-52 10 -38 40 Q-26 30 -24 8Z" fill="#6a4fc9" stroke="#3e2a86" stroke-width="3" stroke-linejoin="round"/></g>' +
      '<g class="gk-ob-wr"><path d="M30 -6 Q52 10 38 40 Q26 30 24 8Z" fill="#6a4fc9" stroke="#3e2a86" stroke-width="3" stroke-linejoin="round"/></g>' +
      '<path d="M-28 -34 L-34 -58 L-14 -42 Q0 -46 14 -42 L34 -58 L28 -34 Q38 -10 34 18 Q28 46 0 48 Q-28 46 -34 18 Q-38 -10 -28 -34Z" fill="#8a6cf0" stroke="#3e2a86" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<ellipse cx="0" cy="22" rx="20" ry="22" fill="#e9defc"/>' +
      '<path d="M-10 14 q4 4 8 0 M2 24 q4 4 8 0 M-10 32 q4 4 8 0" fill="none" stroke="#b7a2ec" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="-14" cy="-20" r="13" fill="#fff"/><circle cx="14" cy="-20" r="13" fill="#fff"/>' +
      '<g class="gk-ob-eyes"><circle cx="-12" cy="-19" r="6" fill="#2b2140"/><circle cx="12" cy="-19" r="6" fill="#2b2140"/><circle cx="-10" cy="-21" r="2" fill="#fff"/><circle cx="14" cy="-21" r="2" fill="#fff"/></g>' +
      '<g class="gk-ob-shut"><path d="M-22 -19 q8 6 16 0 M6 -19 q8 6 16 0" fill="none" stroke="#2b2140" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g fill="none" stroke="#d8741f" stroke-width="3"><circle cx="-14" cy="-20" r="15"/><circle cx="14" cy="-20" r="15"/><path d="M-1 -20 h2"/></g>' +
      '<path d="M-5 -6 L5 -6 L0 4Z" fill="#ffa62b" stroke="#c46d08" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="-24" cy="-2" r="4" fill="#ff9fc4" opacity=".7"/><circle cx="24" cy="-2" r="4" fill="#ff9fc4" opacity=".7"/>' +
      '<path d="M-12 48 v6 M-16 54 h8 M12 48 v6 M8 54 h8" stroke="#ffa62b" stroke-width="3.5" stroke-linecap="round"/>' +
      '</g><text class="gk-ob-zzz" x="30" y="-46">z z</text></g>';
  }

  function backdrop() {
    var h = '<svg viewBox="0 0 800 210" class="gk-ob-back" role="img" aria-label="Olive the owl in her library, next to a big bookcase with 8 nooks to fill">' +
      '<defs><linearGradient id="gkobwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3dc"/><stop offset="1" stop-color="#fde2bb"/></linearGradient>' +
      '<linearGradient id="gkobsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27306b"/><stop offset="1" stop-color="#5a5fb0"/></linearGradient></defs>' +
      '<rect width="800" height="210" fill="url(#gkobwall)"/>' +
      '<g transform="translate(14 18)"><rect width="84" height="100" rx="42" ry="42" fill="url(#gkobsky)" stroke="#a9692f" stroke-width="6"/>' +
      '<circle cx="56" cy="32" r="13" fill="#fff4b8"/><circle cx="62" cy="28" r="11" fill="#3a4290"/>' +
      '<g fill="#fff4b8"><circle cx="22" cy="40" r="2.5"/><circle cx="34" cy="22" r="2"/><circle cx="26" cy="66" r="2"/><circle cx="62" cy="70" r="2.5"/></g>' +
      '<path d="M42 0 V100 M0 56 H84" stroke="#a9692f" stroke-width="4"/></g>' +
      '<g transform="translate(206 20)"><path d="M0 44 L20 0 H40 L60 44Z" fill="#ffcf5a" stroke="#c98a1b" stroke-width="3"/><rect x="28" y="44" width="4" height="100" fill="#8a5224"/><ellipse cx="30" cy="150" rx="26" ry="8" fill="#8a5224"/><path d="M-10 46 L70 46 L110 180 L-50 180Z" fill="#fff3a0" opacity=".35"/></g>' +
      // book stack perch
      '<g transform="translate(60 166)"><rect x="0" y="0" width="104" height="16" rx="4" fill="#3d8bd9" stroke="#24588f" stroke-width="2.5"/><rect x="8" y="16" width="96" height="16" rx="4" fill="#ef5a5a" stroke="#a23232" stroke-width="2.5"/><rect x="-4" y="32" width="112" height="12" rx="4" fill="#3fb27f" stroke="#237a54" stroke-width="2.5"/><path d="M8 6 H90 M16 22 H96" stroke="#fff" stroke-width="2" opacity=".6"/></g>' +
      owlSvg() +
      // big bookcase with 8 nooks
      '<g transform="translate(300 14)"><rect width="486" height="196" rx="10" fill="#b8763a" stroke="#7a4a1e" stroke-width="4"/>';
    for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) {
      var x = 14 + c * 117, y = 14 + r * 92;
      h += '<rect x="' + x + '" y="' + y + '" width="107" height="80" rx="4" fill="#6e4220"/><g class="gk-ob-nook" data-n="' + (r * 4 + c) + '" transform="translate(' + x + ' ' + y + ')"></g>';
    }
    h += '</g></svg>';
    return h;
  }

  function fillNook(i, list, pop) {
    var g = scene.back.querySelector('.gk-ob-nook[data-n="' + i + '"]'); if (!g) return;
    var x = 8, h = '';
    list.forEach(function (b, k) {
      var w = 15 + (b.w.length % 3) * 3, ht = 58 + ((k * 7 + b.w.length * 3) % 16);
      h += '<g' + (pop ? ' class="gk-ob-mini" style="animation-delay:' + (k * 0.09) + 's"' : '') + '><rect x="' + x + '" y="' + (80 - ht) + '" width="' + w + '" height="' + ht + '" rx="2.5" fill="' + b.c + '" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>' +
        '<rect x="' + (x + 3) + '" y="' + (80 - ht + 8) + '" width="' + (w - 6) + '" height="5" rx="1.5" fill="#fff" opacity=".7"/>' +
        '<text x="' + (x + w / 2) + '" y="' + (80 - ht / 2 + 6) + '" text-anchor="middle" class="gk-ob-minil">' + b.w.charAt(0).toUpperCase() + '</text></g>';
      x += w + 3;
    });
    h += '<path d="M' + x + ' 80 l8 -30" stroke="#ffcf5a" stroke-width="3"/>';
    g.innerHTML = h;
  }

  function build() {
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-ob-scene' });
    scene.task = GK.el('div', { class: 'gk-ob-task' });
    scene.backBox = GK.el('div', { class: 'gk-ob-backbox', html: backdrop() });
    scene.back = scene.backBox.firstChild;
    scene.owl = scene.back.querySelector('.gk-ob-owl');
    scene.strip = GK.el('div', { class: 'gk-ob-strip', 'aria-hidden': 'true' });
    ABC.split('').forEach(function (ch) { scene.strip.appendChild(GK.el('span', { 'data-l': ch, text: ch })); });
    var shelfBox = GK.el('div', { class: 'gk-ob-shelfbox' });
    scene.shelf = GK.el('div', { class: 'gk-ob-shelf', role: 'group', 'aria-label': 'Olive\'s shelf, A on the left' });
    shelfBox.appendChild(GK.el('span', { class: 'gk-ob-end l', text: 'A', 'aria-hidden': 'true' }));
    shelfBox.appendChild(scene.shelf);
    shelfBox.appendChild(GK.el('span', { class: 'gk-ob-end r', text: 'Z', 'aria-hidden': 'true' }));
    var cartBox = GK.el('div', { class: 'gk-ob-cartbox' });
    scene.cart = GK.el('div', { class: 'gk-ob-cart', role: 'group', 'aria-label': 'Book cart' });
    cartBox.appendChild(scene.cart);
    cartBox.appendChild(GK.el('div', { class: 'gk-ob-wheels', 'aria-hidden': 'true', html: '<i></i><i></i>' }));
    wrap.appendChild(scene.task); wrap.appendChild(scene.backBox); wrap.appendChild(scene.strip);
    wrap.appendChild(shelfBox); wrap.appendChild(cartBox);
    f.area.appendChild(wrap);
    for (var i = 0; i < nook.length; i++) fillNook(i, nook[i]);
  }

  function coverHtml(b) {
    var lvl3 = f.level === 'second';
    var word = '<b>' + b.w.charAt(0) + '</b>' + (lvl3 ? '<u>' + b.w.charAt(1) + '</u>' + b.w.slice(2) : b.w.slice(1));
    return '<span class="gk-ob-pic" aria-hidden="true">' + b.e + '</span><span class="gk-ob-word' + (b.w.length > 6 ? ' long xl' : b.w.length > 5 ? ' long' : '') + '">' + word + '</span>';
  }

  function load() {
    clear(); busy = false; sel = null; placed = 0;
    var r = rd[ri], n = r.sorted.length;
    f.progress(ri, ROUNDS);
    var tip = { first: 'Look at the first letter of each word.', close: 'The letters are close together. Sing the ABC in your head!', second: ri < 4 ? 'Same first letter? Look at the second letter.' : 'Some books share a first letter. Then the second letter decides.' }[f.level];
    scene.task.innerHTML = '<span class="gk-ob-no">Shelf ' + (ri + 1) + ' of ' + ROUNDS + '</span> Put the books in <b>ABC order</b> from left to right. <small>' + tip + '</small>';
    scene.shelf.innerHTML = ''; scene.cart.innerHTML = '';
    scene.shelf.style.setProperty('--n', n); scene.cart.style.setProperty('--n', n);
    slots = []; books = [];
    for (var i = 0; i < n; i++) {
      var s = GK.el('div', { class: 'gk-ob-slot' });
      var sp = GK.el('button', { type: 'button', class: 'gk-ob-spot', 'aria-label': 'Shelf spot ' + (i + 1) + ' of ' + n, text: String(i + 1) });
      s._i = i; sp.addEventListener('click', onSlot.bind(null, s));
      s.appendChild(sp); scene.shelf.appendChild(s); slots.push(s);
    }
    r.cart.forEach(function (b, k) {
      var el = GK.el('button', { type: 'button', class: 'gk-ob-book', 'aria-label': 'Book: ' + b.w, html: coverHtml(b) });
      el.style.setProperty('--c', b.c);
      el._b = b; el._goal = r.sorted.indexOf(b);
      if (!REDUCED) { el.classList.add('gk-ob-in'); el.style.animationDelay = (k * 0.08) + 's'; }
      wireBook(el);
      scene.cart.appendChild(el); books.push(el);
    });
    markStrip();
    setOwl('');
    f.say(ri === 0 ? 'Hoo! Drag a book to the shelf, or tap a book and then a spot. A goes on the left.' : 'A new cart of books! Which one comes first?');
    idle();
  }

  function markStrip(active) {
    var lit = {};
    if (f.level === 'first') books.forEach(function (b) { if (!b._done) lit[first(b._b.w)] = b._b.c; });
    scene.strip.querySelectorAll('span').forEach(function (sp) {
      var l = sp.getAttribute('data-l');
      sp.style.background = lit[l] || '';
      sp.classList.toggle('lit', !!lit[l]);
      sp.classList.toggle('on', active === l);
    });
  }

  function keyLetter(b) { return f.level === 'second' ? null : first(b.w); }

  function select(el) {
    if (busy || el._done) return;
    GK.sfx.tap();
    if (sel) sel.classList.remove('sel');
    if (sel === el) { sel = null; slotsGlow(false); markStrip(); return; }
    sel = el; el.classList.add('sel');
    slotsGlow(true);
    markStrip(keyLetter(el._b));
    f.say('Now tap the shelf spot where "' + el._b.w + '" belongs.');
    idle();
  }
  function slotsGlow(on) { slots.forEach(function (s) { s.classList.toggle('glow', on && !s._full); }); }

  function onSlot(s) {
    if (busy) return;
    if (dragged) return;
    if (s._full) return;
    if (!sel) { GK.sfx.tap(); f.say('First pick a book from the cart, then tap its spot.'); return; }
    tryPlace(sel, s._i, null);
  }

  /* ---------- drag ---------- */
  function wireBook(el) {
    var sx, sy, moving = false, pid = null;
    el.addEventListener('pointerdown', function (e) {
      if (busy || el._done || (e.button && e.button !== 0)) return;
      sx = e.clientX; sy = e.clientY; moving = false; pid = e.pointerId;
      try { el.setPointerCapture(pid); } catch (x) {}
    });
    el.addEventListener('pointermove', function (e) {
      if (pid !== e.pointerId || busy) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moving && Math.abs(dx) + Math.abs(dy) > 8) {
        moving = true; el.classList.add('drag');
        if (sel && sel !== el) sel.classList.remove('sel');
        sel = el; slotsGlow(true); markStrip(keyLetter(el._b));
      }
      if (moving) {
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-8, Math.min(8, dx / 20)) + 'deg) scale(1.06)';
        var over = slotAt(e.clientX, e.clientY);
        slots.forEach(function (s) { s.classList.toggle('over', s === over); });
      }
    });
    function up(e) {
      if (pid !== e.pointerId) return;
      pid = null;
      if (!moving) return;
      moving = false; dragged = true; setTimeout(function () { dragged = false; }, 60);
      el.classList.remove('drag');
      slots.forEach(function (s) { s.classList.remove('over'); });
      var s = e.type === 'pointerup' ? slotAt(e.clientX, e.clientY) : null;
      if (s && !s._full) tryPlace(el, s._i, el.getBoundingClientRect());
      else { springBack(el); el.classList.remove('sel'); sel = null; slotsGlow(false); markStrip(); }
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', function () { if (dragged) return; select(el); });
  }
  function slotAt(x, y) {
    var hit = null;
    slots.forEach(function (s) { var r = s.getBoundingClientRect(); if (x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 20 && y <= r.bottom + 20) hit = s; });
    return hit;
  }
  function springBack(el) {
    el.classList.add('back');
    el.style.transform = '';
    later(function () { el.classList.remove('back'); }, 450);
  }

  /* ---------- placing ---------- */
  function tryPlace(el, i, fromRect) {
    var r = rd[ri], b = el._b;
    slotsGlow(false);
    el.classList.remove('sel'); sel = null;
    if (el._goal === i) {
      var before = fromRect || el.getBoundingClientRect();
      el.style.transform = ''; el.classList.remove('back');
      var spot = slots[i].querySelector('.gk-ob-spot'); if (spot) spot.remove();
      slots[i].appendChild(el); slots[i]._full = true; slots[i].classList.add('full');
      el._done = true; el.disabled = true; el.setAttribute('aria-label', 'Book: ' + b.w + ', on the shelf');
      if (!REDUCED) {
        var after = el.getBoundingClientRect();
        el.style.transition = 'none';
        el.style.transform = 'translate(' + (before.left - after.left) + 'px,' + (before.top - after.top) + 'px)';
        void el.offsetWidth;
        el.style.transition = '';
        el.style.transform = '';
      }
      el.classList.add('land');
      placed++;
      GK.sfx.count(placed + 4);
      GK.burst(el);
      setOwl('yay', 700);
      markStrip();
      if (placed === r.sorted.length) { shelfDone(); return; }
      f.say(praise(b, i), 'ok');
      idle();
      return;
    }
    // wrong spot: gentle hint
    GK.bad();
    if (fromRect) springBack(el); else GK.flash(el, false);
    GK.flash(slots[i], false);
    setOwl('hmm', 1200);
    markStrip();
    f.say(hint(b, i), 'no');
    idle();
  }

  function praise(b, i) {
    var r = rd[ri], left = r.sorted[i - 1], right = r.sorted[i + 1];
    if (left && slots[i - 1]._full) return 'Yes! ' + why(left.w, b.w);
    if (right && slots[i + 1]._full) return 'Yes! ' + why(b.w, right.w);
    return GK.pick(['Hoo hoo! "' + b.w + '" is in the right spot.', 'Yes! "' + b.w + '" fits right there.', 'Good eye! "' + b.w + '" is shelved.']);
  }

  // explain why word a comes before word b
  function why(a, b) {
    var k = 0; while (k < a.length && a.charAt(k) === b.charAt(k)) k++;
    if (k === 0) return '"' + a + '" comes before "' + b + '" because ' + a.charAt(0) + ' comes before ' + b.charAt(0) + '.';
    var nth = ['first', 'second', 'third', 'fourth', 'fifth'][k] || 'next';
    return '"' + a + '" and "' + b + '" both start with ' + a.slice(0, k) + ', so look at the ' + nth + ' letter: ' + a.charAt(k) + ' comes before ' + b.charAt(k) + '.';
  }

  function hint(b, i) {
    var r = rd[ri], goal = r.sorted.indexOf(b), other = r.sorted[i];
    if (goal > i) return 'Not quite. "' + b.w + '" goes further right. ' + why(other.w, b.w);
    return 'Not quite. "' + b.w + '" goes further left. ' + why(b.w, other.w);
  }

  function shelfDone() {
    busy = true;
    var r = rd[ri];
    nook[ri] = r.sorted.slice();
    f.progress(ri + 1, ROUNDS);
    setOwl('cheer');
    // books hop one by one, left to right, with rising notes
    slots.forEach(function (s, k) {
      later(function () {
        var el = s.querySelector('.gk-ob-book');
        if (el) { el.classList.remove('land', 'hop'); void el.offsetWidth; el.classList.add('hop'); }
        GK.sfx.count(k * 2 + 6);
      }, 250 + k * 170);
    });
    later(function () { GK.sfx.match(); fillNook(ri, nook[ri], true); }, 300 + slots.length * 170);
    f.say('Shelf ' + (ri + 1) + ' is in ABC order: ' + r.sorted.map(function (x) { return x.w; }).join(', ') + '. Olive puts it in her bookcase!', 'ok');
    later(function () { ri++; if (ri < ROUNDS) load(); else end(); }, 2100 + slots.length * 120);
  }

  /* ---------- owl ---------- */
  var owlT;
  function setOwl(state, ms) {
    if (!scene.owl) return;
    clearTimeout(owlT);
    scene.owl.setAttribute('class', 'gk-ob-owl' + (state ? ' ' + state : ''));
    if (ms) owlT = setTimeout(function () { scene.owl && scene.owl.setAttribute('class', 'gk-ob-owl'); }, REDUCED ? 200 : ms);
  }
  function idle() {
    clearTimeout(idleT);
    if (scene.owl && /sleep/.test(scene.owl.getAttribute('class'))) setOwl('');
    idleT = setTimeout(function () { if (!busy) { setOwl('sleep'); f.say('Olive is napping. Drag a book to wake her up!'); } }, 15000);
  }

  function end() {
    clear();
    var shot = scene.backBox.innerHTML;
    var n = 0; nook.forEach(function (l) { n += l.length; });
    var txt = { first: 'You sorted ' + n + ' books by their first letter.', close: 'You sorted ' + n + ' books with letters that sit close together in the ABC.', second: 'You sorted ' + n + ' books, even when they started with the same letter. That is how dictionaries work!' }[f.level];
    GK.finish(f, {
      title: 'Olive\'s bookcase is full!',
      text: txt + ' Olive says hoo hoo, thank you!',
      sheet: root.dataset.sheet, onReplay: function () { start(f.level); },
    });
    var endBox = f.area.querySelector('.gk-end'), hh = endBox && endBox.querySelector('h2');
    if (hh) {
      var pic = GK.el('div', { class: 'gk-ob-endpic', html: shot });
      var o = pic.querySelector('.gk-ob-owl'); if (o) o.setAttribute('class', 'gk-ob-owl cheer');
      hh.parentNode.insertBefore(pic, hh);
    }
  }

  GK.solve = function () {
    if (busy || !slots) return;
    for (var i = 0; i < slots.length; i++) {
      if (slots[i]._full) continue;
      for (var k = 0; k < books.length; k++) if (!books[k]._done && books[k]._goal === i) { tryPlace(books[k], i, null); return; }
    }
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: start });
  start(f.level);
})();
