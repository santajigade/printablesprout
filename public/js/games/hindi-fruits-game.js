/* Momo's Hindi Fruit Smoothies (ages 3 to 5).
   Momo the monkey runs a smoothie stand in the treetops. A recipe card shows a fruit
   name in Hindi: pick that fruit off the vine and drop it in the blender, then watch
   it whizz into a smoothie. Hindi words checked in two or more
   sources for this run. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'meet', label: '1 Meet the fruits' },
    { key: 'read', label: '2 Read the word' },
    { key: 'order', label: '3 Mix recipes' },
  ];
  var ROUNDS = { meet: 8, read: 10, order: 6 };
  var CRATES = { meet: 4, read: 5, order: 6 };
  var INK = '#3b2f2a';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';
  var FR = [
    { h: '\u0938\u0947\u092c', s: 'seb', en: 'apple', a: '<path d="M40 22 C26 12 8 22 10 44 C12 66 30 74 40 68 C50 74 68 66 70 44 C72 22 54 12 40 22Z" fill="#e53935"' + S + '/><path d="M40 22 q-1 -10 5 -16" fill="none"' + S + '/><path d="M44 14 q12 -10 22 -2 q-12 9 -22 2Z" fill="#5cb85c"' + S + '/><path d="M22 36 q2 -9 9 -12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>' },
    { h: '\u0915\u0947\u0932\u093e', s: 'kela', en: 'banana', a: '<path d="M12 30 C14 58 44 72 68 58 C70 54 68 52 64 52 C44 60 24 50 20 28Z" fill="#ffd93b"' + S + '/><path d="M18 24 C26 52 52 58 72 42 C74 38 71 36 68 37 C50 48 32 42 26 22Z" fill="#ffe772"' + S + '/><path d="M16 20 l6 -6 l6 4 l-4 8Z" fill="#8a6a2a"' + S + '/>' },
    { h: '\u0906\u092e', s: 'aam', en: 'mango', a: '<path d="M22 20 C40 6 70 18 70 44 C70 66 48 76 32 68 C16 60 22 46 16 38 C12 30 14 24 22 20Z" fill="#ffb627"' + S + '/><path d="M24 20 C34 14 46 14 52 18 C44 24 32 26 24 20Z" fill="#9ccc3c" opacity=".9"/><path d="M36 15 q4 -8 12 -10 q2 10 -12 10Z" fill="#43a047"' + S + '/><path d="M54 30 q8 6 8 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>' },
    { h: '\u0905\u0902\u0917\u0942\u0930', s: 'angoor', en: 'grapes', a: [[30, 26], [48, 26], [22, 40], [40, 40], [58, 40], [30, 54], [48, 54], [39, 67]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="#8e4fc9"' + S + '/>'; }).join('') + '<path d="M39 17 q0 -8 6 -12" fill="none"' + S + '/><path d="M44 10 q12 -8 22 0 q-12 8 -22 0Z" fill="#5cb85c"' + S + '/>' },
    { h: '\u0938\u0902\u0924\u0930\u093e', s: 'santra', en: 'orange', a: '<circle cx="40" cy="44" r="28" fill="#ff8f1f"' + S + '/><g fill="#d86a00" opacity=".55"><circle cx="30" cy="40" r="2"/><circle cx="46" cy="34" r="2"/><circle cx="52" cy="50" r="2"/><circle cx="36" cy="56" r="2"/><circle cx="42" cy="46" r="2"/></g><path d="M40 16 q2 -6 0 -10" fill="none"' + S + '/><path d="M41 12 q14 -10 24 0 q-14 8 -24 0Z" fill="#43a047"' + S + '/><path d="M24 34 q3 -8 10 -11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>' },
    { h: '\u0924\u0930\u092c\u0942\u091c', s: 'tarbooz', en: 'watermelon', a: '<path d="M6 30 A34 34 0 0 0 74 30Z" fill="#2e9a46"' + S + '/><path d="M13 30 A27 27 0 0 0 67 30Z" fill="#f1f8d8"/><path d="M17 30 A23 23 0 0 0 63 30Z" fill="#ff4f6a"/><g fill="#2b2140"><ellipse cx="30" cy="38" rx="2" ry="3"/><ellipse cx="40" cy="44" rx="2" ry="3"/><ellipse cx="50" cy="38" rx="2" ry="3"/><ellipse cx="36" cy="50" rx="2" ry="3"/><ellipse cx="45" cy="52" rx="2" ry="3"/></g><path d="M6 30 H74" fill="none"' + S + '/>' },
    { h: '\u0905\u0928\u093e\u0930', s: 'anaar', en: 'pomegranate', a: '<circle cx="40" cy="46" r="27" fill="#d7263d"' + S + '/><path d="M31 22 l3 -12 l6 7 l6 -7 l3 12Z" fill="#b51d31"' + S + '/><path d="M24 40 q3 -9 10 -12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><circle cx="52" cy="56" r="3" fill="#ff8a9a"/><circle cx="46" cy="62" r="2.5" fill="#ff8a9a"/>' },
    { h: '\u092a\u092a\u0940\u0924\u093e', s: 'papita', en: 'papaya', a: '<ellipse cx="40" cy="42" rx="24" ry="34" fill="#7cb342"' + S + '/><ellipse cx="40" cy="42" rx="19" ry="29" fill="#ff9a3c"/><ellipse cx="40" cy="44" rx="8" ry="15" fill="#ffd08a"/><g fill="#2b2140"><circle cx="38" cy="36" r="2.4"/><circle cx="42" cy="41" r="2.4"/><circle cx="38" cy="46" r="2.4"/><circle cx="42" cy="51" r="2.4"/><circle cx="40" cy="31" r="2"/></g>' },
    { h: '\u0905\u092e\u0930\u0942\u0926', s: 'amrood', en: 'guava', a: '<path d="M40 14 C58 14 70 32 68 50 C66 66 54 74 40 74 C26 74 14 66 12 50 C10 32 22 14 40 14Z" fill="#9ccc65"' + S + '/><path d="M34 74 l3 5 l3 -4 l3 4 l3 -5" fill="none"' + S + '/><path d="M40 14 q0 -6 4 -10" fill="none"' + S + '/><path d="M43 8 q10 -8 20 -2 q-10 8 -20 2Z" fill="#43a047"' + S + '/><g fill="#6c9a2e" opacity=".6"><circle cx="30" cy="44" r="2"/><circle cx="50" cy="52" r="2"/><circle cx="44" cy="34" r="2"/></g>' },
  ];
  var JUICE = ['#f7c948', '#fff08a', '#ffb627', '#9b5fd0', '#ff9a2e', '#ff5a72', '#d7263d', '#ff9a3c', '#c8e38a'];

  var f, sc = {}, rounds, ri, busy, misses, want, got, tok = 0, idleT, vine, glasses;
  function L() { return f.level; }
  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 500) : ms); }
  function fruitSvg(i) { return '<svg viewBox="0 0 80 80" aria-hidden="true">' + FR[i].a + '</svg>'; }
  function mix(ks) {
    var r = 0, g = 0, b = 0;
    ks.forEach(function (k) { var c = JUICE[k]; r += parseInt(c.substr(1, 2), 16); g += parseInt(c.substr(3, 2), 16); b += parseInt(c.substr(5, 2), 16); });
    function h(v) { v = Math.round(v / ks.length).toString(16); return v.length < 2 ? '0' + v : v; }
    return '#' + h(r) + h(g) + h(b);
  }

  /* ---------- Momo the monkey ---------- */
  function momo() {
    var st = ' stroke="' + INK + '" stroke-width="3"';
    return '<g class="gk-hf-momo"><g class="gk-hf-bob">' +
      '<path class="gk-hf-tail" d="M26 10 C70 14 76 -40 52 -52 C38 -58 30 -42 42 -36" fill="none" stroke="#8d5a34" stroke-width="9" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="-6" rx="34" ry="40" fill="#a8693c"' + st + '/>' +
      '<ellipse cx="0" cy="2" rx="20" ry="26" fill="#f2cfa0"/>' +
      '<path d="M-16 30 v10 M16 30 v10" stroke="#8d5a34" stroke-width="10" stroke-linecap="round"/>' +
      '<g class="gk-hf-head">' +
      '<circle cx="-36" cy="-74" r="15" fill="#a8693c"' + st + '/><circle cx="36" cy="-74" r="15" fill="#a8693c"' + st + '/>' +
      '<circle cx="-36" cy="-74" r="8" fill="#f2cfa0"/><circle cx="36" cy="-74" r="8" fill="#f2cfa0"/>' +
      '<circle cx="0" cy="-76" r="32" fill="#a8693c"' + st + '/>' +
      '<path d="M-22 -80 C-22 -100 -2 -100 0 -86 C2 -100 22 -100 22 -80 C26 -60 12 -50 0 -50 C-12 -50 -26 -60 -22 -80Z" fill="#f2cfa0"/>' +
      '<g class="gk-hf-eye"><circle cx="-10" cy="-80" r="4.5" fill="' + INK + '"/><circle cx="10" cy="-80" r="4.5" fill="' + INK + '"/><circle cx="-8.5" cy="-81.5" r="1.5" fill="#fff"/><circle cx="11.5" cy="-81.5" r="1.5" fill="#fff"/></g>' +
      '<path class="gk-hf-shut" d="M-15 -80 q5 4 10 0 M5 -80 q5 4 10 0" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="-4" cy="-68" r="2" fill="' + INK + '"/><circle cx="4" cy="-68" r="2" fill="' + INK + '"/>' +
      '<path class="gk-hf-smile" d="M-10 -60 q10 9 20 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="gk-hf-oh" d="M-7 -56 q7 -6 14 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M-14 -106 q14 -18 28 0 q-6 -4 -14 -2 q-8 -2 -14 2Z" fill="#43a047" stroke="#2e7d32" stroke-width="2"/>' +
      '<text class="gk-hf-zz" x="26" y="-110" font-size="20" font-weight="800" fill="#6a7aa8">z z</text></g>' +
      '<g class="gk-hf-arm"><path d="M-30 -14 q-26 6 -30 -22" fill="none" stroke="#8d5a34" stroke-width="10" stroke-linecap="round"/><circle cx="-60" cy="-38" r="8" fill="#f2cfa0"' + st + '/></g>' +
      '<path d="M30 -14 q16 14 10 30" fill="none" stroke="#8d5a34" stroke-width="10" stroke-linecap="round"/>' +
      '</g></g>';
  }

  /* ---------- Treetop smoothie stand ---------- */
  function scene() {
    var leaves = ''; for (var i = 0; i < 9; i++) leaves += '<ellipse cx="' + (i * 80 + 20) + '" cy="' + (i % 2 ? 10 : 0) + '" rx="62" ry="34" fill="' + (i % 2 ? '#4caf50' : '#66bb6a') + '"/>';
    var blades = '<g class="gk-hf-blade"><path d="M-22 0 L22 0 M0 -8 L0 8" stroke="#8a96a6" stroke-width="5" stroke-linecap="round"/></g>';
    return '<svg class="gk-hf-scene" viewBox="0 0 640 400" role="img" aria-label="Momo the monkey at a smoothie stand in the treetops, with a blender and a recipe card">' +
      '<defs><linearGradient id="gkhfsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9ff"/><stop offset="1" stop-color="#e9f9e4"/></linearGradient></defs>' +
      '<rect width="640" height="400" fill="url(#gkhfsky)"/>' +
      '<g opacity=".5"><path d="M0 250 q80 -70 160 -20 q90 -80 190 -10 q90 -60 170 0 q60 -40 120 -10 V300 H0Z" fill="#9bd38a"/></g>' +
      '<rect x="22" y="0" width="34" height="300" fill="#8d5a34"/><path d="M30 40 q8 10 0 20 M44 120 q-8 10 0 20 M32 200 q8 10 0 20" stroke="#6d4224" stroke-width="3" fill="none"/>' +
      '<rect x="590" y="0" width="30" height="300" fill="#8d5a34"/>' + leaves +
      /* hanging vines */
      '<path d="M120 0 q10 40 -4 80 q-10 30 6 60 M470 0 q-12 50 6 90" fill="none" stroke="#3f8f3f" stroke-width="4"/>' +
      '<g fill="#66bb6a"><ellipse cx="118" cy="70" rx="10" ry="5" transform="rotate(30 118 70)"/><ellipse cx="474" cy="60" rx="10" ry="5" transform="rotate(-30 474 60)"/></g>' +
      /* recipe card */
      '<g class="gk-hf-card"></g>' +
      /* counter */
      '<rect x="0" y="300" width="640" height="100" fill="#c48a4a"/><rect x="0" y="292" width="640" height="16" rx="6" fill="#a8722e" stroke="#7a5230" stroke-width="3"/>' +
      '<path d="M0 340 H640 M0 372 H640" stroke="#b07a3c" stroke-width="3"/>' +
      /* juice glasses shelf */
      '<g class="gk-hf-glasses"></g>' +
      /* blender */
      '<g class="gk-hf-blender" data-drop="1"><g class="gk-hf-shake">' +
      '<path d="M262 112 h116 l-12 160 h-92Z" fill="#e8f6ff" fill-opacity=".85" stroke="' + INK + '" stroke-width="4"/>' +
      '<g clip-path="url(#gkhfjar)"><rect class="gk-hf-juice" x="250" y="112" width="140" height="160" fill="#fff"/></g>' +
      '<clipPath id="gkhfjar"><path d="M262 112 h116 l-12 160 h-92Z"/></clipPath>' +
      '<g class="gk-hf-in"></g>' +
      '<g transform="translate(320 262)">' + blades + '</g>' +
      '<path d="M272 132 v110" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>' +
      '<rect x="254" y="100" width="132" height="16" rx="6" fill="#ff7043" stroke="' + INK + '" stroke-width="3"/><rect x="306" y="88" width="28" height="14" rx="5" fill="#ff7043" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M266 272 h108 l10 30 h-128Z" fill="#2f9be1" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="300" cy="288" r="6" fill="#ffd23f" stroke="' + INK + '" stroke-width="2"/><circle cx="340" cy="288" r="6" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
      '</g><rect x="230" y="60" width="180" height="250" fill="#fff" opacity="0"/></g>' +
      '<g transform="translate(548 284)">' + momo() + '</g>' +
      '<g class="gk-hf-fx"></g></svg>';
  }
  function card() {
    var lv = L(), n = want.length, x = 74, y = 34, w = 150, h = lv === 'meet' ? 168 : 46 + n * 64;
    var o = '<g class="gk-hf-popin"><path d="M' + (x + w / 2) + ' ' + (y - 14) + ' v14" stroke="#7a5230" stroke-width="3"/><circle cx="' + (x + w / 2) + '" cy="' + (y - 16) + '" r="5" fill="#e53935"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="#fffdf2" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + 22) + '" text-anchor="middle" class="gk-hf-en">Recipe</text>';
    if (lv === 'meet') {
      var k = want[0];
      o += '<g transform="translate(' + (x + w / 2 - 26) + ' ' + (y + 28) + ') scale(.65)">' + FR[k].a + '</g>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + 116) + '" text-anchor="middle" class="gk-hf-word">' + FR[k].h + '</text>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + 140) + '" text-anchor="middle" class="gk-hf-say">' + FR[k].s + '</text>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + 160) + '" text-anchor="middle" class="gk-hf-en">' + FR[k].en + '</text>';
    } else {
      want.forEach(function (k, i) {
        var yy = y + 68 + i * 64, dn = got.indexOf(k) >= 0;
        o += '<g' + (dn ? ' opacity=".45"' : '') + '><text x="' + (x + w / 2 + 6) + '" y="' + yy + '" text-anchor="middle" class="gk-hf-word">' + FR[k].h + '</text>' +
          '<text x="' + (x + w / 2 + 6) + '" y="' + (yy + 22) + '" text-anchor="middle" class="gk-hf-say">' + FR[k].s + '</text></g>' +
          (dn ? '<path d="M' + (x + 8) + ' ' + (yy - 12) + ' l6 8 l12 -16" fill="none" stroke="#2f9e5b" stroke-width="6" stroke-linecap="round"/>' : '');
      });
    }
    sc.card.innerHTML = o + '</g>';
  }
  function inJar() {
    sc.svg.querySelector('.gk-hf-in').innerHTML = got.map(function (k, i) { return '<g transform="translate(' + (270 + (i % 3) * 32) + ' ' + (206 - Math.floor(i / 3) * 30 - (i % 2) * 8) + ') scale(.5)" class="gk-hf-drop">' + FR[k].a + '</g>'; }).join('');
  }
  function shelf() {
    var o = '';
    glasses.forEach(function (c, i) {
      var x = i < 5 ? 14 + i * 44 : 400 + (i - 5) * 44, y = 318;
      o += '<g' + (i === glasses.length - 1 ? ' class="gk-hf-popin"' : '') + '><path d="M' + x + ' ' + y + ' h30 l-4 54 h-22Z" fill="' + c + '" stroke="' + INK + '" stroke-width="2.5"/><path d="M' + (x + 22) + ' ' + (y - 14) + ' l-6 30" stroke="#e85c9a" stroke-width="4" stroke-linecap="round"/><path d="M' + (x + 5) + ' ' + (y + 6) + ' v40" stroke="#fff" stroke-width="3" opacity=".6"/></g>';
    });
    sc.glasses.innerHTML = o;
  }
  function mood(el, c) { el.classList.remove('yay', 'hmm', 'nap'); void el.getBoundingClientRect(); if (c) el.classList.add(c); }
  function wake() { clearTimeout(idleT); if (sc.momo && sc.momo.classList.contains('nap')) mood(sc.momo, ''); var my = tok; idleT = setTimeout(function () { if (my === tok && sc.momo) mood(sc.momo, 'nap'); }, 12000); }

  /* ---------- Fruit vine (drag down or tap) ---------- */
  function makeVine() {
    sc.vine.innerHTML = '';
    vine.forEach(function (k, i) {
      var b = GK.el('button', { type: 'button', class: 'gk-hf-fruit', 'aria-label': FR[k].en + ', ' + FR[k].h, html: '<span class="gk-hf-stem" aria-hidden="true"></span>' + fruitSvg(k) + '<span class="gk-hf-tag">' + FR[k].en + '</span>' });
      b.style.animationDelay = (i * -0.6) + 's';
      b.dataset.k = k; sc.vine.appendChild(b); drag(b, k);
    });
  }
  function drag(b, k) {
    var st = null, ghost = null, moved = false;
    b.addEventListener('pointerdown', function (e) { if (busy) return; st = { x: e.clientX, y: e.clientY }; moved = false; try { b.setPointerCapture(e.pointerId); } catch (er) {} });
    b.addEventListener('pointermove', function (e) {
      if (!st) return;
      if (!moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 10) { moved = true; GK.sfx.pop(); ghost = GK.el('div', { class: 'gk-hf-ghost', html: fruitSvg(k) }); document.body.appendChild(ghost); b.classList.add('lift'); }
      if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
    });
    b.addEventListener('pointerup', function (e) {
      if (!st) return; st = null; if (!moved) return;
      b.classList.remove('lift'); b.dataset.drag = '1'; setTimeout(function () { delete b.dataset.drag; }, 60);
      if (ghost) { ghost.remove(); ghost = null; }
      var t = document.elementFromPoint(e.clientX, e.clientY);
      if (t && t.closest && t.closest('[data-drop]')) give(k, b); else { f.say('Drop the fruit into the blender.'); wake(); }
    });
    b.addEventListener('pointercancel', function () { st = null; if (ghost) { ghost.remove(); ghost = null; } b.classList.remove('lift'); });
    b.addEventListener('click', function () { if (b.dataset.drag) { delete b.dataset.drag; return; } give(k, b); });
  }
  function fly(k, b) {
    if (REDUCED) return;
    var r = b.getBoundingClientRect(), t = sc.svg.querySelector('.gk-hf-shake').getBoundingClientRect();
    var g = GK.el('div', { class: 'gk-hf-ghost fly', html: fruitSvg(k) });
    g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height / 2) + 'px';
    document.body.appendChild(g); void g.offsetWidth;
    g.style.left = (t.left + t.width / 2) + 'px'; g.style.top = (t.top + t.height * .45) + 'px'; g.style.transform = 'translate(-50%,-50%) scale(.6)';
    setTimeout(function () { g.remove(); }, 520);
  }

  /* ---------- Play ---------- */
  function give(k, b) {
    if (busy) return; wake(); GK.sfx.tap();
    var need = want.filter(function (x) { return got.indexOf(x) < 0; });
    if (need.indexOf(k) < 0) {
      misses++; GK.bad(); GK.flash(b, false); mood(sc.momo, 'hmm');
      var w = need[0];
      f.say('Oops, that is ' + FR[k].h + ' (' + FR[k].s + '), ' + FR[k].en + '. The recipe says ' + FR[w].h + ' (' + FR[w].s + ').', 'bad');
      if (misses >= (L() === 'meet' ? 1 : 2)) hint(w);
      return;
    }
    busy = true; fly(k, b); GK.good(b); b.classList.add('gone');
    later(function () {
      got.push(k); inJar(); card(); GK.sfx.pop(); mood(sc.momo, 'yay'); clearHint();
      if (got.length < want.length) {
        busy = false; misses = 0;
        f.say('Plop! ' + FR[k].h + ' is ' + FR[k].en + '. Now find the next fruit on the card.', 'good');
        return;
      }
      blend();
    }, 420);
  }
  function hint(k) { clearHint(); var c = sc.vine.querySelector('[data-k="' + k + '"]'); if (c) c.classList.add('hint'); }
  function clearHint() { sc.vine.querySelectorAll('.hint').forEach(function (c) { c.classList.remove('hint'); }); }
  function blend() {
    var col = mix(want), juice = sc.svg.querySelector('.gk-hf-juice'), bl = sc.svg.querySelector('.gk-hf-blender');
    f.say('Whizz! Momo blends ' + want.map(function (x) { return FR[x].h + ' (' + FR[x].en + ')'; }).join(' and ') + '.', 'good');
    GK.sfx.vroom(); bl.classList.add('go'); juice.style.fill = col;
    later(function () { sc.svg.querySelector('.gk-hf-in').innerHTML = ''; GK.sfx.vroom(); }, 500);
    later(function () {
      bl.classList.remove('go'); juice.style.fill = '#fff';
      glasses.push(col); shelf(); GK.sfx.coin(); mood(sc.momo, 'yay');
      ri++; f.progress(ri, rounds.length);
      f.say(want.length > 1 ? 'Yum! A ' + want.map(function (x) { return FR[x].en; }).join(' and ') + ' smoothie!' : 'Yum! ' + FR[want[0]].h + ' (' + FR[want[0]].s + ') smoothie. ' + FR[want[0]].h + ' means ' + FR[want[0]].en + '.', 'good');
      later(function () { if (ri >= rounds.length) return end(); next(); }, 1300);
    }, 1300);
  }
  function next() {
    busy = false; misses = 0; got = [];
    want = rounds[ri];
    var pool = want.slice(), others = GK.shuffle(FR.map(function (x, i) { return i; }).filter(function (i) { return want.indexOf(i) < 0; }));
    while (pool.length < CRATES[L()]) pool.push(others.shift());
    vine = GK.shuffle(pool);
    card(); inJar(); makeVine();
    var lv = L();
    if (lv === 'meet') f.say('The card says ' + FR[want[0]].h + ' (' + FR[want[0]].s + '). Pick the ' + FR[want[0]].en + ' and drop it in the blender.');
    else if (want.length > 1) f.say('A mix recipe! Read each Hindi word and put every fruit in the blender.');
    else f.say('Read the Hindi word on the card. Which fruit goes in?');
    wake();
  }
  function plan(lv) {
    var all = FR.map(function (x, i) { return i; }), out = [], bag = [];
    for (var r = 0; r < ROUNDS[lv]; r++) {
      var n = lv === 'order' ? (r < 3 ? 2 : 3) : 1, pick = [];
      while (pick.length < n) {
        if (!bag.length) bag = GK.shuffle(all);
        var c = bag.shift();
        if (pick.indexOf(c) < 0 && !(n === 1 && out.length && out[out.length - 1][0] === c)) pick.push(c);
      }
      out.push(pick);
    }
    return out;
  }
  function end() {
    var seen = [];
    rounds.forEach(function (r) { r.forEach(function (x) { if (seen.indexOf(x) < 0) seen.push(x); }); });
    GK.finish(f, {
      title: 'Smoothie party! Great job!',
      text: 'You made ' + glasses.length + ' smoothies with Momo and read ' + seen.length + ' Hindi fruit words: ' + seen.map(function (x) { return FR[x].h + ' (' + FR[x].s + ')'; }).join(', ') + '.',
      sheet: root.dataset.sheet, onReplay: function () { start(L()); },
    });
  }
  function start(lv) {
    tok++; clearTimeout(idleT);
    rounds = plan(lv); ri = 0; glasses = []; busy = false;
    f.area.innerHTML = '';
    sc.vine = GK.el('div', { class: 'gk-hf-vine', role: 'group', 'aria-label': 'Fruits hanging on the vine' });
    var world = GK.el('div', { class: 'gk-hf-world', html: scene() });
    f.area.appendChild(sc.vine); f.area.appendChild(world);
    sc.svg = world.querySelector('svg'); sc.card = sc.svg.querySelector('.gk-hf-card'); sc.glasses = sc.svg.querySelector('.gk-hf-glasses');
    sc.momo = sc.svg.querySelector('.gk-hf-momo'); sc.fx = sc.svg.querySelector('.gk-hf-fx');
    f.progress(0, rounds.length); shelf(); next();
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 8, onLevel: start });
  GK.solve = function () {
    if (busy || !want) return;
    var need = want.filter(function (x) { return got.indexOf(x) < 0; });
    var b = sc.vine.querySelector('[data-k="' + need[0] + '"]');
    if (b) give(need[0], b);
  };
  start(LEVELS[0].key);
})();
