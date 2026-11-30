/* Sight Word Bubbles: Ollie the octopus holds up a word; pop the rising bubble that shows the same word. Dolch lists. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var ROUNDS = 10, NS = 'http://www.w3.org/2000/svg';
  // Dolch lists (pre-primer, primer, first grade), checked against two published copies
  var LISTS = {
    pre: 'a and away big blue can come down find for funny go help here I in is it jump little look make me my not one play red run said see the three to two up we where yellow you'.split(' '),
    primer: 'all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes'.split(' '),
    first: 'after again an any as ask by could every fly from give had has her him his how just know let live may of old once open over put round some stop take thank them then think walk when'.split(' '),
  };
  var ALL = LISTS.pre.concat(LISTS.primer, LISTS.first);
  var LV = {
    pre: { list: 'pre', n: 3, speed: 0.011 },
    primer: { list: 'primer', n: 4, speed: 0.014 },
    first: { list: 'first', n: 5, speed: 0.014, peek: true },
  };
  var f, done, deck, target, bubbles = [], scene, card, cardWord, octo, clams, busy, tries, loop = false, peekT, lastT = 0;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function s(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }

  function likeness(a, b) { // look alike words make the best distractors
    var sc = 0; a = a.toLowerCase(); b = b.toLowerCase();
    if (a[0] === b[0]) sc += 3;
    if (a.slice(0, 2) === b.slice(0, 2)) sc += 3;
    if (a.slice(-1) === b.slice(-1)) sc += 1;
    sc -= Math.abs(a.length - b.length);
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) >= 0) sc += 0.5;
    return sc + Math.random() * 2;
  }

  function pickWords() {
    var cfg = LV[f.level], pool = LISTS[cfg.list].concat(f.level === 'pre' ? [] : ALL);
    var opts = pool.filter(function (w, i) { return w !== target && pool.indexOf(w) === i; })
      .sort(function (x, y) { return likeness(target, y) - likeness(target, x); });
    var take = opts.slice(0, cfg.n + 2); take = GK.shuffle(take).slice(0, cfg.n - 1);
    take.push(target);
    return GK.shuffle(take);
  }

  function buildScene() {
    f.area.innerHTML = ''; bubbles = [];
    scene = GK.el('div', { class: 'gk-sw-scene' });
    var bg = s('svg', { viewBox: '0 0 800 500', preserveAspectRatio: 'none', class: 'gk-sw-bg', 'aria-hidden': 'true' });
    var defs = s('defs', {}), grad = s('linearGradient', { id: 'gkswsea', x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.appendChild(s('stop', { offset: 0, 'stop-color': '#8fe3f2' }));
    grad.appendChild(s('stop', { offset: 1, 'stop-color': '#2a7fc4' }));
    defs.appendChild(grad); bg.appendChild(defs);
    bg.appendChild(s('rect', { width: 800, height: 500, fill: 'url(#gkswsea)' }));
    [[120, 60], [340, 90], [600, 70]].forEach(function (r) { bg.appendChild(s('path', { d: 'M' + r[0] + ' 0 l' + r[1] + ' 0 l' + (r[1] + 80) + ' 420 l-' + (r[1] + 30) + ' 0z', fill: '#fff', opacity: .12 })); });
    bg.appendChild(s('path', { d: 'M0 430 Q120 405 260 425 T520 420 T800 428 V500 H0Z', fill: '#f4d9a0', stroke: '#2b2320', 'stroke-width': 3 }));
    [[300, '#3fae6a'], [470, '#58c27d'], [720, '#3fae6a'], [770, '#58c27d']].forEach(function (w) {
      bg.appendChild(s('path', { d: 'M' + w[0] + ' 440 q-22 -40 0 -80 q22 -40 0 -80 q-18 -30 4 -60', stroke: w[1], 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round', opacity: .85 }));
    });
    bg.appendChild(s('ellipse', { cx: 600, cy: 446, rx: 40, ry: 18, fill: '#b59a7a', stroke: '#2b2320', 'stroke-width': 3 }));
    scene.appendChild(bg);
    // Ollie the octopus
    octo = s('svg', { viewBox: '0 0 200 200', class: 'gk-sw-octo', 'aria-hidden': 'true' });
    var g = s('g', { stroke: '#2b2320', 'stroke-width': 5, 'stroke-linecap': 'round' });
    ['M60 120 q-30 30 -40 70', 'M78 128 q-10 40 -20 66', 'M100 130 q0 40 8 64', 'M122 128 q14 36 34 60', 'M140 120 q30 26 44 56'].forEach(function (d, i) {
      g.appendChild(s('path', { d: d, fill: 'none', stroke: '#2b2320', 'stroke-width': 20, class: 'gk-sw-arm gk-sw-arm' + i }));
      g.appendChild(s('path', { d: d, fill: 'none', stroke: '#e06aa8', 'stroke-width': 13, class: 'gk-sw-arm gk-sw-arm' + i }));
    });
    var wave = s('g', { class: 'gk-sw-wave' });
    wave.appendChild(s('path', { d: 'M52 104 q-34 -20 -30 -70', fill: 'none', stroke: '#2b2320', 'stroke-width': 20 }));
    wave.appendChild(s('path', { d: 'M52 104 q-34 -20 -30 -70', fill: 'none', stroke: '#e06aa8', 'stroke-width': 13 }));
    g.appendChild(wave);
    g.appendChild(s('ellipse', { cx: 100, cy: 88, rx: 56, ry: 52, fill: '#f28cc0' }));
    g.appendChild(s('ellipse', { cx: 82, cy: 70, rx: 14, ry: 9, fill: '#fff', opacity: .55, stroke: 'none' }));
    var eyes = s('g', { class: 'gk-sw-eyes' });
    [80, 120].forEach(function (x) { eyes.appendChild(s('circle', { cx: x, cy: 90, r: 11, fill: '#fff', 'stroke-width': 3.5 })); eyes.appendChild(s('circle', { cx: x + 2, cy: 92, r: 5, fill: '#2b2320', stroke: 'none' })); });
    g.appendChild(eyes);
    g.appendChild(s('path', { d: 'M88 112 q12 10 24 0', fill: 'none', 'stroke-width': 4, class: 'gk-sw-mouth' }));
    g.appendChild(s('circle', { cx: 66, cy: 108, r: 7, fill: '#ffb3d4', stroke: 'none' }));
    g.appendChild(s('circle', { cx: 134, cy: 108, r: 7, fill: '#ffb3d4', stroke: 'none' }));
    octo.appendChild(g);
    scene.appendChild(octo);
    card = GK.el('div', { class: 'gk-sw-card' }, [GK.el('small', { text: 'Find' })]);
    cardWord = GK.el('strong', { text: '' }); card.appendChild(cardWord);
    scene.appendChild(card);
    clams = GK.el('div', { class: 'gk-sw-clams', 'aria-hidden': 'true' });
    for (var i = 0; i < ROUNDS; i++) clams.appendChild(GK.el('span', { class: 'gk-sw-clam' }));
    scene.appendChild(clams);
    f.area.appendChild(scene);
    if (LV[f.level].peek) {
      var pk = GK.el('button', { type: 'button', class: 'gk-tool gk-sw-peek', text: '👀 Peek again' });
      pk.addEventListener('click', function () { GK.sfx.flip(); peek(); });
      f.area.appendChild(pk);
    }
  }

  function peek() {
    clearTimeout(peekT); card.classList.remove('hid');
    if (!LV[f.level].peek) return;
    peekT = setTimeout(function () { card.classList.add('hid'); }, 2600);
  }

  function round() {
    tries = 0; busy = false;
    target = deck[done];
    cardWord.textContent = target;
    card.classList.remove('flip'); void card.offsetWidth; card.classList.add('flip');
    peek();
    var words = pickWords(), n = words.length;
    bubbles.forEach(function (b) { b.el.remove(); }); bubbles = [];
    var narrow = scene.clientWidth < 560, x0 = narrow ? 52 : 37, xr = narrow ? 34 : 52;
    var order = GK.shuffle(words.map(function (_, i) { return i; }));
    words.forEach(function (w, i) {
      var el = GK.el('button', { type: 'button', class: 'gk-sw-bub', text: w, 'aria-label': w });
      el.addEventListener('click', function () { tap(b); });
      var b = { el: el, w: w, x: x0 + (n === 1 ? xr / 2 : i * (xr / (n - 1))), y: 90 - order[i] * (86 / n), ph: Math.random() * 6, sp: 0.8 + Math.random() * 0.4 };
      scene.appendChild(el); bubbles.push(b);
    });
    place();
    f.say(f.level === 'first' ? 'Read the word, then find it after it hides.' : 'Pop the bubble that says the same word as Ollie\'s card.');
    GK.solve = function () { if (busy) return; var b = bubbles.filter(function (x) { return x.w === target; })[0]; if (b) tap(b); };
    if (!loop) { loop = true; lastT = 0; requestAnimationFrame(tick); }
  }

  function place() {
    bubbles.forEach(function (b) {
      var wob = still ? 0 : Math.sin(b.ph) * 2.2;
      b.el.style.left = (b.x + wob) + '%'; b.el.style.top = b.y + '%';
    });
  }

  function tick(t) {
    if (!scene || !document.body.contains(scene)) { loop = false; return; }
    var dt = lastT ? Math.min(50, t - lastT) / 16.7 : 1; lastT = t;
    var sp = LV[f.level].speed * (still ? 0.4 : 1) * 100;
    bubbles.forEach(function (b) {
      if (b.gone) return;
      b.y -= sp * b.sp * dt * 0.09; b.ph += 0.03 * dt;
      if (b.y < -12) b.y = 98;
    });
    place();
    requestAnimationFrame(tick);
  }

  function tap(b) {
    if (busy || b.gone) return;
    if (b.w !== target) {
      tries++; GK.bad(); b.el.classList.remove('wob'); void b.el.offsetWidth; b.el.classList.add('wob');
      octo.classList.remove('yay', 'hmm'); void octo.getBBox(); octo.classList.add('hmm');
      var hint = 'That bubble says "' + b.w + '". ';
      if (b.w[0].toLowerCase() === target[0].toLowerCase()) hint += 'Same first letter! Look at the letters after it.';
      else hint += '"' + target + '" starts with ' + target[0] + '.';
      if (tries > 1) { peek(); bubbles.forEach(function (x) { if (x.w === target) x.el.classList.add('hint'); }); hint = 'Look for the bubble that is glowing. It says "' + target + '".'; }
      f.say(hint, 'bad');
      return;
    }
    busy = true; b.gone = true; done++; f.progress(done);
    GK.sfx.pop(); setTimeout(GK.sfx.good, 90);
    b.el.classList.add('popped'); GK.burst(b.el);
    card.classList.remove('hid');
    octo.classList.remove('yay', 'hmm'); void octo.getBBox(); octo.classList.add('yay');
    var clam = clams.children[done - 1]; if (clam) clam.classList.add('open');
    f.say(GK.pick(['Pop! You read "', 'Yes! That says "', 'Splash! You found "']) + target + '".', 'good');
    setTimeout(function () {
      if (done >= ROUNDS) {
        bubbles.forEach(function (x) { x.el.remove(); }); bubbles = [];
        GK.finish(f, { title: 'Ten pearls for Ollie!', text: 'You read ' + deck.join(', ') + '. Write two of them on sticky notes and hide them for a word hunt.', sheet: root.dataset.sheet, onReplay: start });
      } else round();
    }, 1100);
  }

  function start() {
    done = 0; f.progress(0);
    deck = GK.shuffle(LISTS[LV[f.level].list]).slice(0, ROUNDS);
    buildScene(); round();
  }

  f = GK.frame({ root: root, rounds: ROUNDS, levels: [{ key: 'pre', label: 'Starter words' }, { key: 'primer', label: 'Next words' }, { key: 'first', label: 'Peek and find' }], onLevel: start });
  start();
})();
