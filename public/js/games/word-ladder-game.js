/* Word Ladder Mountain: change one letter at a time, using the clue, to help Pip the goat climb to the flag. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg';
  // each ladder: [word, clue for that word]; the first word has no clue
  var LADDERS = {
    three: [
      [['cat'], ['cot', 'a small bed for a baby or for camping'], ['dot', 'a tiny round spot'], ['dog', 'a pet that barks']],
      [['hen'], ['pen', 'you write with it'], ['pin', 'a thin, sharp bit of metal that holds cloth together'], ['pig', 'a farm animal that says oink']],
      [['sun'], ['bun', 'a small, soft bread roll'], ['bud', 'a flower before it opens'], ['bed', 'where you sleep at night']],
      [['hat'], ['hot', 'the opposite of cold'], ['hop', 'what a bunny does'], ['top', 'the highest part of something']],
      [['mud'], ['mad', 'feeling very angry'], ['map', 'a drawing that shows roads and towns'], ['cap', 'a hat with a brim at the front']],
    ],
    four: [
      [['cold'], ['cord', 'a thick string'], ['word', 'letters together that mean something'], ['worm', 'it wiggles through the soil'], ['warm', 'a little bit hot']],
      [['food'], ['foot', 'it is at the end of your leg'], ['boot', 'a tall shoe for rain or snow'], ['boat', 'it floats and carries people across water'], ['coat', 'you wear it over your clothes on a cold day']],
      [['gold'], ['hold', 'to keep something in your hands'], ['hole', 'a dog digs one in the yard'], ['hose', 'a long tube that sprays water on a garden'], ['rose', 'a sweet smelling flower with thorns']],
      [['make'], ['take', 'to pick something up and carry it away'], ['tale', 'a story, often a made up one'], ['tile', 'a flat square piece on a floor or wall'], ['time', 'a clock tells you this']],
      [['bell'], ['ball', 'a round toy you kick or throw'], ['tall', 'the opposite of short'], ['talk', 'to say words out loud to someone'], ['walk', 'to move along on your feet']],
    ],
    riddle: [
      [['head'], ['heal', 'what a scraped knee does as it gets better'], ['teal', 'a color between blue and green'], ['tell', 'to share a story with someone'], ['tall', 'how a giraffe looks next to you'], ['tail', 'a happy dog wags it']],
      [['less'], ['loss', 'if you lose something, you have a ...'], ['lose', 'the opposite of win'], ['lore', 'old stories and beliefs passed down by a group'], ['more', 'the opposite of less']],
      [['sail'], ['soil', 'the dirt that plants grow in'], ['boil', 'to heat water until it bubbles'], ['coil', 'a spring is a ... of wire'], ['cool', 'a little bit cold']],
      [['hand'], ['band', 'a group of people who play music together'], ['bond', 'a strong tie between people, like best friends'], ['fond', 'if you like something a lot, you are ... of it'], ['food', 'what you eat at lunch'], ['foot', 'a ruler is one of these long']],
      [['give'], ['live', 'to have your home in a place'], ['like', 'to enjoy something'], ['lake', 'a big body of water with land all around it'], ['take', 'the opposite of give']],
    ],
  };
  var CFG = { three: { spot: 1 }, four: { spot: 2 }, riddle: { spot: 3 } };
  var SKIES = [['#bfe8ff', '#eaf7ff', '#7bc47f'], ['#ffd9b0', '#fff1de', '#86b96b'], ['#c9c2ff', '#efeaff', '#6fae8b'], ['#ffc7d4', '#fff0f3', '#8cc26a'], ['#a9dcf5', '#e6f6ff', '#5fa877']];
  var f, li, k, sel, tries, busy, swaps, ladder, svg, goat, rungs, tilesEl, tiles, clueEl, keysEl, stepEl;

  function s(tag, a) { var n = document.createElementNS(NS, tag); for (var x in a) n.setAttribute(x, a[x]); return n; }
  function word(i) { return ladder[i][0]; }
  function diff(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return i; return -1; }
  function rungY(i) { return 410 - i * (330 / (ladder.length - 1)); }

  function drawScene() {
    var sky = SKIES[li % SKIES.length];
    svg.innerHTML = '';
    var defs = s('defs', {}), gr = s('linearGradient', { id: 'gkwlsky', x1: 0, y1: 0, x2: 0, y2: 1 });
    gr.appendChild(s('stop', { offset: 0, 'stop-color': sky[0] })); gr.appendChild(s('stop', { offset: 1, 'stop-color': sky[1] }));
    defs.appendChild(gr); svg.appendChild(defs);
    svg.appendChild(s('rect', { width: 600, height: 460, fill: 'url(#gkwlsky)' }));
    svg.appendChild(s('circle', { cx: 510, cy: 70, r: 34, fill: '#ffd95e', stroke: '#2b2320', 'stroke-width': 3 }));
    [[90, 70], [430, 140]].forEach(function (c) { svg.appendChild(s('path', { d: 'M' + c[0] + ' ' + c[1] + ' a18 18 0 0 1 30 -12 a22 22 0 0 1 40 4 a16 16 0 0 1 10 26 h-76 a14 14 0 0 1 -4 -18z', fill: '#fff', stroke: '#2b2320', 'stroke-width': 3, class: 'gk-wl-cloud' })); });
    svg.appendChild(s('path', { d: 'M-10 460 L150 150 L230 230 L300 40 L380 200 L450 120 L610 460 Z', fill: '#a3a9c9', stroke: '#2b2320', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    svg.appendChild(s('path', { d: 'M270 98 L300 40 L332 112 L312 100 L298 118 L284 96 Z', fill: '#fff', stroke: '#2b2320', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    svg.appendChild(s('path', { d: 'M-10 460 Q150 380 300 420 T610 400 V470 H-10Z', fill: sky[2], stroke: '#2b2320', 'stroke-width': 4 }));
    // summit flags already planted
    for (var i = 0; i < 5; i++) {
      var fx = 24 + i * 34;
      svg.appendChild(s('path', { d: 'M' + fx + ' 40 v-28', stroke: '#2b2320', 'stroke-width': 3 }));
      svg.appendChild(s('path', { d: 'M' + fx + ' 12 l22 7 l-22 7 z', fill: i < li ? '#e8505b' : '#fff', stroke: '#2b2320', 'stroke-width': 2.5, opacity: i < li ? 1 : .5 }));
    }
    // ladder
    svg.appendChild(s('rect', { x: 186, y: 50, width: 14, height: 390, rx: 6, fill: '#b9773e', stroke: '#2b2320', 'stroke-width': 3 }));
    svg.appendChild(s('rect', { x: 400, y: 50, width: 14, height: 390, rx: 6, fill: '#b9773e', stroke: '#2b2320', 'stroke-width': 3 }));
    rungs = [];
    ladder.forEach(function (_, i) {
      var y = rungY(i), g = s('g', { class: 'gk-wl-rung' + (i === 0 ? ' on' : '') + (i === ladder.length - 1 ? ' goal' : '') });
      g.appendChild(s('rect', { x: 170, y: y - 24, width: 260, height: 48, rx: 12, fill: i === ladder.length - 1 ? '#ffe9a8' : '#f2d3a6', stroke: '#2b2320', 'stroke-width': 3.5 }));
      var t = s('text', { x: 300, y: y + 11, 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 800, 'letter-spacing': 8, fill: '#2b2320', 'font-family': 'Trebuchet MS, Arial, sans-serif' });
      t.textContent = (i === 0 || i === ladder.length - 1) ? word(i).toUpperCase() : word(i).replace(/./g, '?').toUpperCase();
      g.appendChild(t); svg.appendChild(g); rungs.push({ g: g, t: t });
    });
    var top = rungY(ladder.length - 1);
    svg.appendChild(s('path', { d: 'M440 ' + (top + 18) + ' v-58', stroke: '#2b2320', 'stroke-width': 4 }));
    svg.appendChild(s('path', { d: 'M440 ' + (top - 40) + ' l34 11 l-34 11 z', fill: '#e8505b', stroke: '#2b2320', 'stroke-width': 3, class: 'gk-wl-flag' }));
    // Pip the goat
    goat = s('g', { class: 'gk-wl-goat' });
    var b = s('g', { class: 'gk-wl-goatbody', stroke: '#2b2320', 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    b.appendChild(s('path', { d: 'M-10 -6 v20 M14 -6 v20', 'stroke-width': 6 }));
    b.appendChild(s('ellipse', { cx: 2, cy: -16, rx: 28, ry: 18, fill: '#fffaf0' }));
    b.appendChild(s('path', { d: 'M-24 -24 q-12 -4 -10 6', fill: 'none' }));
    b.appendChild(s('path', { d: 'M18 -44 q-6 -18 6 -22 M32 -44 q4 -18 16 -16', fill: 'none', stroke: '#9a6b3d', 'stroke-width': 5 }));
    b.appendChild(s('ellipse', { cx: 30, cy: -34, rx: 17, ry: 15, fill: '#fffaf0' }));
    b.appendChild(s('ellipse', { cx: 14, cy: -38, rx: 8, ry: 4, fill: '#f6c4c4', transform: 'rotate(-20 14 -38)' }));
    b.appendChild(s('circle', { cx: 35, cy: -37, r: 3, fill: '#2b2320', stroke: 'none' }));
    b.appendChild(s('path', { d: 'M32 -26 q6 4 12 -2', fill: 'none', 'stroke-width': 2.5, class: 'gk-wl-smile' }));
    b.appendChild(s('path', { d: 'M38 -20 q2 10 -4 14', fill: 'none', 'stroke-width': 3 }));
    b.appendChild(s('path', { d: 'M-20 -8 q22 10 44 0', fill: 'none', stroke: '#f0a23a', 'stroke-width': 6 }));
    goat.appendChild(b); svg.appendChild(goat);
    moveGoat(0, false);
  }

  function moveGoat(i, anim) {
    goat.style.transition = anim ? 'transform .7s cubic-bezier(.4,1.6,.5,1)' : 'none';
    goat.style.transform = 'translate(488px,' + (rungY(i) - 2) + 'px) scale(1.5)';
  }

  function buildPanel() {
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-wl-wrap' });
    svg = s('svg', { viewBox: '0 0 600 460', class: 'gk-wl-scene', 'aria-hidden': 'true' });
    wrap.appendChild(svg);
    var panel = GK.el('div', { class: 'gk-wl-panel' });
    stepEl = GK.el('p', { class: 'gk-wl-step' });
    clueEl = GK.el('p', { class: 'gk-wl-clue' });
    tilesEl = GK.el('div', { class: 'gk-wl-tiles' });
    keysEl = GK.el('div', { class: 'gk-wl-keys' });
    'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function (ch) {
      var kb = GK.el('button', { type: 'button', class: 'gk-wl-key', text: ch.toUpperCase(), 'aria-label': 'Letter ' + ch.toUpperCase() });
      kb.dataset.ch = ch; keyDrag(kb); keysEl.appendChild(kb);
    });
    var hb = GK.el('button', { type: 'button', class: 'gk-tool gk-wl-hint', text: '💡 Which letter?' });
    hb.addEventListener('click', function () { if (busy) return; GK.sfx.tap(); showSpot(); f.say('Change the glowing letter. Read the clue again.'); });
    panel.appendChild(stepEl); panel.appendChild(clueEl); panel.appendChild(tilesEl); panel.appendChild(keysEl); panel.appendChild(hb);
    wrap.appendChild(panel);
    f.area.appendChild(wrap);
  }

  function showSpot() { var p = diff(word(k), word(k + 1)); tiles.forEach(function (t, i) { t.classList.toggle('spot', i === p); }); }

  function drawTiles() {
    tilesEl.innerHTML = ''; tiles = [];
    word(k).split('').forEach(function (ch, i) {
      var t = GK.el('button', { type: 'button', class: 'gk-wl-tile', text: ch.toUpperCase(), 'aria-label': 'Change letter ' + (i + 1) + ', ' + ch.toUpperCase() });
      t.addEventListener('click', function () { if (busy) return; pickTile(i); });
      tilesEl.appendChild(t); tiles.push(t);
    });
    sel = null;
  }

  function pickTile(i) {
    sel = i; GK.sfx.tap();
    tiles.forEach(function (t, j) { t.classList.toggle('sel', j === i); });
    f.say('Now pick a new letter for that spot.');
  }

  function showStep() {
    stepEl.textContent = 'Ladder ' + (li + 1) + ' of 5   •   Step ' + (k + 1) + ' of ' + (ladder.length - 1);
    clueEl.innerHTML = '';
    clueEl.appendChild(GK.el('span', { text: 'Clue: ' })); clueEl.appendChild(document.createTextNode(ladder[k + 1][1]));
    drawTiles();
  }

  function startLadder() {
    ladder = LADDERS[f.level][li]; k = 0; tries = 0; busy = false;
    drawScene(); showStep();
    f.say(li === 0 ? 'Tap a letter in the word, then tap a new letter. Or drag a letter onto the word.' : 'New mountain! Climb from ' + word(0).toUpperCase() + ' to ' + word(ladder.length - 1).toUpperCase() + '.');
    GK.solve = function () {
      if (busy) return;
      var p = diff(word(k), word(k + 1)); sel = p; put(word(k + 1)[p]);
    };
  }

  function put(ch) {
    if (busy) return;
    if (sel == null) { GK.bad(); f.say('First tap the letter in the word you want to change.', 'bad'); tilesEl.classList.remove('nudge'); void tilesEl.offsetWidth; tilesEl.classList.add('nudge'); return; }
    var cur = word(k), p = sel;
    if (cur[p] === ch) { f.say('That is the same letter. Pick a different one.'); return; }
    var nw = cur.slice(0, p) + ch + cur.slice(p + 1), ans = word(k + 1), t = tiles[p];
    swaps++;
    t.textContent = ch.toUpperCase(); t.classList.remove('flip', 'sel'); void t.offsetWidth; t.classList.add('flip');
    GK.sfx.flip();
    busy = true;
    if (nw === ans) { setTimeout(climb, 320); return; }
    tries++; GK.bad();
    var right = diff(cur, ans);
    var msg = p === right ? 'Right spot! But ' + nw.toUpperCase() + ' does not match the clue. Try another letter there.' : 'Hmm, ' + nw.toUpperCase() + ' does not fit the clue. Maybe keep the ' + cur[p].toUpperCase() + ' and change a different letter.';
    if (tries >= CFG[f.level].spot) { msg += ' The glowing letter is the one to change.'; }
    f.say(msg, 'bad');
    goat.classList.remove('hmm'); void goat.getBBox(); goat.classList.add('hmm');
    setTimeout(function () {
      t.textContent = cur[p].toUpperCase(); t.classList.remove('flip'); t.classList.add('no'); setTimeout(function () { t.classList.remove('no'); }, 400);
      sel = null; busy = false;
      if (tries >= CFG[f.level].spot) showSpot();
    }, 750);
  }

  function climb() {
    k++; tries = 0;
    var r = rungs[k];
    r.t.textContent = word(k).toUpperCase(); r.g.classList.add('on', 'pop');
    moveGoat(k, true); GK.sfx.count(k * 3);
    tiles.forEach(function (t) { t.classList.add('ok'); });
    if (k === ladder.length - 1) {
      GK.good(tilesEl); goat.classList.add('yay');
      f.say('Summit! ' + ladder.map(function (x) { return x[0].toUpperCase(); }).join(' > '), 'good');
      li++; f.progress(li);
      setTimeout(function () {
        if (li >= 5) GK.finish(f, { title: 'Five summits!', text: 'Pip climbed five mountains with you, and you made ' + swaps + ' letter swaps. Now try making a ladder of your own on paper for a friend.', sheet: root.dataset.sheet, onReplay: start });
        else startLadder();
      }, 1900);
      return;
    }
    GK.sfx.good();
    f.say(GK.pick(['Up you go! ', 'Hop! ', 'Nice climb! ']) + word(k - 1).toUpperCase() + ' became ' + word(k).toUpperCase() + '.', 'good');
    setTimeout(function () { busy = false; showStep(); }, 800);
  }

  function keyDrag(kb) {
    var ghost = null, sx, sy, dragged = false;
    kb.addEventListener('click', function () { if (dragged) { dragged = false; return; } put(kb.dataset.ch); });
    kb.addEventListener('pointerdown', function (e) { if (busy) return; sx = e.clientX; sy = e.clientY; dragged = false; kb.setPointerCapture(e.pointerId); });
    kb.addEventListener('pointermove', function (e) {
      if (!kb.hasPointerCapture(e.pointerId)) return;
      if (!ghost && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10) {
        dragged = true; ghost = GK.el('span', { class: 'gk-wl-ghost', text: kb.textContent }); document.body.appendChild(ghost);
      }
      if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
    });
    function end(e) {
      if (!ghost) return;
      ghost.remove(); ghost = null;
      var hit = document.elementFromPoint(e.clientX, e.clientY), i = tiles.indexOf(hit);
      if (i >= 0 && !busy) { sel = i; put(kb.dataset.ch); }
      else f.say('Drop the letter right on top of a letter in the word.');
    }
    kb.addEventListener('pointerup', end);
    kb.addEventListener('pointercancel', function () { if (ghost) { ghost.remove(); ghost = null; } });
  }

  function start() {
    li = 0; swaps = 0; f.progress(0);
    buildPanel(); startLadder();
  }

  f = GK.frame({ root: root, rounds: 5, levels: [{ key: 'three', label: '3 letter ladders' }, { key: 'four', label: '4 letter ladders' }, { key: 'riddle', label: 'Riddle ladders' }], onLevel: start });
  start();
})();
