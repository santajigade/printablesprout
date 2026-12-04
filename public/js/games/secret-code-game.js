/* Owl Code Club: number codes and shift codes with a cipher wheel.
   Quill the owl brings coded notes; each cracked note opens a treasure chest. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var ROUNDS = 8, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', NS = 'http://www.w3.org/2000/svg';
  var LEVELS = [
    { key: 'numbers', label: 'Number code' },
    { key: 'shift', label: 'Shift code' },
    { key: 'crack', label: 'Crack it' },
    { key: 'reply', label: 'Write in code' },
  ];
  var POOL = {
    numbers: ['OWL', 'HELLO', 'MOON', 'LOOK UP', 'GOOD JOB', 'TREE', 'STARS', 'MEET ME', 'HOOT', 'NEST', 'MAP', 'BIG TREE', 'SNACK', 'FOX', 'KITE', 'RAIN'],
    shift: ['OPEN THE BOX', 'GO LEFT', 'DIG HERE', 'THE KEY', 'LOOK DOWN', 'RED DOOR', 'JUMP', 'SMILE', 'NICE WORK', 'TOP SHELF', 'BLUE BAG', 'SING'],
    crack: ['THE MOON', 'THE MAP', 'BIG OAK', 'RED BOX', 'OLD SOCK', 'THE BELL', 'TWO OWLS', 'HOT SOUP', 'THE LAMP', 'BIG HAT', 'RED CUP', 'TWO KEYS'],
    reply: ['YES', 'SEE YOU', 'AT NOON', 'I AM HERE', 'ON MY WAY', 'THANK YOU', 'WE WIN', 'GOOD NIGHT', 'COME SOON', 'ALL SET'],
  };
  var f, done, list, task, busy = false, cur, misses, wheel, ui = {};

  function idx(ch) { return ABC.indexOf(ch); }
  function sh(ch, k) { return ABC[(idx(ch) + k + 26) % 26]; }

  /* ---------- Night scene with Quill and the chests ---------- */
  function sceneSVG() {
    var stars = '', chests = '';
    [[110, 22], [190, 50], [260, 18], [330, 44], [410, 24], [470, 58], [560, 30], [30, 60], [230, 74], [380, 80]].forEach(function (s, i) {
      stars += '<circle class="gk-cb-star" style="animation-delay:' + (i * 0.37).toFixed(2) + 's" cx="' + s[0] + '" cy="' + s[1] + '" r="' + (i % 3 ? 2 : 3) + '" fill="#fff6c8"/>';
    });
    for (var i = 0; i < ROUNDS; i++) {
      var x = 150 + i * 56;
      chests += '<g transform="translate(' + x + ' 118)"><g class="gk-cb-chest" data-i="' + i + '">' +
        '<g class="gk-cb-gem"><path d="M-8 -14 L0 -24 L8 -14 L0 -2 Z" fill="#6ee0f0" stroke="#1d8fa6" stroke-width="2"/><circle cx="-2" cy="-16" r="2" fill="#fff"/></g>' +
        '<rect x="-18" y="-8" width="36" height="22" rx="4" fill="#b5713a" stroke="#6b3d17" stroke-width="2.5"/>' +
        '<rect x="-18" y="-1" width="36" height="4" fill="#e8b84a"/>' +
        '<g class="gk-cb-lid"><path d="M-19 -8 Q-19 -22 0 -22 Q19 -22 19 -8 Z" fill="#c98446" stroke="#6b3d17" stroke-width="2.5"/></g>' +
        '<rect x="-4" y="-5" width="8" height="9" rx="2" fill="#f2c14e" stroke="#6b3d17" stroke-width="1.5"/></g></g>';
    }
    return '<svg class="gk-cb-scene" viewBox="0 0 600 170" role="img" aria-label="Night sky over a tree branch where an owl sits beside eight treasure chests">' +
      '<defs><linearGradient id="cbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2a5a"/><stop offset="1" stop-color="#4a3f86"/></linearGradient></defs>' +
      '<rect width="600" height="170" fill="url(#cbSky)"/>' + stars +
      '<circle cx="520" cy="44" r="24" fill="#fff3c4"/>' +
      '<circle cx="512" cy="40" r="4" fill="#ecdca0"/><circle cx="527" cy="54" r="3" fill="#ecdca0"/>' +
      '<path d="M0 140 Q150 122 300 136 T600 130 V150 Q300 158 0 156 Z" fill="#7a4f2c" stroke="#4e2f15" stroke-width="3"/>' +
      '<g fill="#4f9a4a"><ellipse cx="120" cy="150" rx="18" ry="8"/><ellipse cx="350" cy="152" rx="16" ry="7"/><ellipse cx="585" cy="146" rx="16" ry="7"/></g>' +
      '<g transform="translate(62 108)"><g class="gk-cb-owl">' +
        '<path d="M-24 -40 L-16 -58 L-8 -44 Z M24 -40 L16 -58 L8 -44 Z" fill="#8c5a33"/>' +
        '<ellipse cx="0" cy="0" rx="30" ry="38" fill="#a8703f" stroke="#5e3a1b" stroke-width="3"/>' +
        '<ellipse cx="0" cy="12" rx="18" ry="22" fill="#f1d9a8"/>' +
        '<path d="M-6 6 q6 4 12 0 M-8 16 q8 4 16 0 M-6 26 q6 4 12 0" stroke="#c89f63" stroke-width="2" fill="none"/>' +
        '<g class="gk-cb-wing"><path d="M-28 -6 Q-44 14 -26 30 Q-22 10 -28 -6 Z" fill="#8c5a33" stroke="#5e3a1b" stroke-width="2.5"/></g>' +
        '<g class="gk-cb-wing r"><path d="M28 -6 Q44 14 26 30 Q22 10 28 -6 Z" fill="#8c5a33" stroke="#5e3a1b" stroke-width="2.5"/></g>' +
        '<circle cx="-12" cy="-16" r="12" fill="#fff" stroke="#5e3a1b" stroke-width="2.5"/><circle cx="12" cy="-16" r="12" fill="#fff" stroke="#5e3a1b" stroke-width="2.5"/>' +
        '<circle class="gk-cb-eye" cx="-10" cy="-15" r="5.5" fill="#222"/><circle class="gk-cb-eye" cx="14" cy="-15" r="5.5" fill="#222"/>' +
        '<g class="gk-cb-lids"><rect x="-25" y="-29" width="50" height="14" fill="#a8703f"/></g>' +
        '<path d="M-4 -6 L4 -6 L0 2 Z" fill="#f2a541" stroke="#b36b14" stroke-width="1.5"/>' +
        '<path d="M-14 34 l-4 6 M-10 35 l0 7 M10 35 l0 7 M14 34 l4 6" stroke="#f2a541" stroke-width="3" stroke-linecap="round"/>' +
              '</g></g>' + chests + '</svg>';
  }

  /* ---------- Cipher wheel: outer ring = real letters, inner ring = code letters ---------- */
  function Wheel(host) {
    var w = { k: 0, ang: 0, lock: false };
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-150 -150 300 300'); svg.setAttribute('class', 'gk-cb-wheel');
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Code wheel');
    var html = '<circle r="146" fill="#ffe9b8" stroke="#a8703f" stroke-width="5"/>' +
      '<g class="gk-cb-inner"><circle r="104" fill="#5a4ea0" stroke="#3a2f78" stroke-width="4"/><circle r="104" fill="none" stroke="#7c70c4" stroke-width="2" stroke-dasharray="2 9"/></g>' +
      '<path d="M0 -149 L-9 -160 L9 -160 Z" fill="#c2541b"/>' +
      '<path class="gk-cb-mark" d="M-15 -146 L15 -146 L11 -64 L-11 -64 Z" fill="#f2a541" opacity=".35"/>' +
      '<circle class="gk-cb-hub" r="46" fill="#fffdf5" stroke="#a8703f" stroke-width="4"/>' +
      '<text class="gk-cb-hubt" y="8" text-anchor="middle" font-size="26" font-weight="800" fill="#3a2f78">A = A</text>' +
      '<text y="28" text-anchor="middle" font-size="11" font-weight="700" fill="#8a6a45">real = code</text>';
    svg.innerHTML = html;
    w.out = []; w.inn = [];
    var inner = svg.querySelector('.gk-cb-inner');
    for (var i = 0; i < 26; i++) {
      var a = i * Math.PI * 2 / 26;
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', (126 * Math.sin(a)).toFixed(1)); t.setAttribute('y', (-126 * Math.cos(a)).toFixed(1)); t.setAttribute('dominant-baseline', 'central');
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', '20'); t.setAttribute('font-weight', '800'); t.setAttribute('fill', '#5e3a1b');
      t.setAttribute('class', 'gk-cb-ol');
      t.textContent = ABC[i]; svg.insertBefore(t, svg.querySelector('.gk-cb-mark')); w.out.push(t);
      var u = document.createElementNS(NS, 'text');
      u.setAttribute('text-anchor', 'middle'); u.setAttribute('dominant-baseline', 'central'); u.setAttribute('font-size', '19'); u.setAttribute('font-weight', '800'); u.setAttribute('fill', '#fff');
      u.setAttribute('class', 'gk-cb-il');
      u.textContent = ABC[i]; inner.appendChild(u); w.inn.push(u);
    }
    function place(ang) { // ang in letter steps; inner letter i sits at position i - ang
      w.ang = ang;
      for (var i = 0; i < 26; i++) {
        var a = (i - ang) * Math.PI * 2 / 26;
        w.inn[i].setAttribute('x', (84 * Math.sin(a)).toFixed(1)); w.inn[i].setAttribute('y', (-84 * Math.cos(a)).toFixed(1));
      }
    }
    var anim = null;
    w.set = function (k, instant) {
      k = ((k % 26) + 26) % 26;
      var from = w.ang, to = k; var d = to - from; d = ((d % 26) + 39) % 26 - 13; to = from + d;
      w.k = k;
      svg.querySelector('.gk-cb-hubt').textContent = 'A = ' + ABC[k];
      if (anim) cancelAnimationFrame(anim);
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (instant || reduce) { place(k); return; }
      var t0 = performance.now();
      (function step(t) { var p = Math.min(1, (t - t0) / 220); p = 1 - Math.pow(1 - p, 3); place(from + (to - from) * p); if (p < 1) anim = requestAnimationFrame(step); else place(k); })(t0);
    };
    w.turn = function (dir) { if (w.lock) return; GK.sfx.scratch(); GK.sfx.tap(); w.set(w.k + dir); if (w.onturn) w.onturn(); };
    // drag to rotate
    var drag = null;
    function angAt(e) { var r = svg.getBoundingClientRect(); return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))); }
    svg.addEventListener('pointerdown', function (e) { if (w.lock) return; drag = { a0: angAt(e), k0: w.ang, last: w.k }; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var da = angAt(e) - drag.a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      var ang = drag.k0 - da * 26 / (2 * Math.PI);
      place(ang);
      var k = ((Math.round(ang) % 26) + 26) % 26;
      if (k !== drag.last) { drag.last = k; GK.sfx.scratch(); svg.querySelector('.gk-cb-hubt').textContent = 'A = ' + ABC[k]; }
    });
    function up() { if (!drag) return; var a = w.ang; drag = null; w.k = ((Math.round(a) % 26) + 26) % 26; w.ang = a; w.set(Math.round(a)); GK.sfx.tap(); if (w.onturn) w.onturn(); }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    w.glow = function (on) { svg.classList.toggle('ok', on); };
    w.mark = function (ring, ch) { // highlight the letter a child is hunting for
      w.out.concat(w.inn).forEach(function (t) { t.classList.remove('hunt'); });
      if (ch) (ring === 'out' ? w.out : w.inn)[idx(ch)].classList.add('hunt');
    };
    place(0);
    var box = GK.el('div', { class: 'gk-cb-wbox' });
    var left = GK.el('button', { type: 'button', class: 'gk-cb-turn', 'aria-label': 'Turn the inner ring back one letter', text: '◀' });
    var right = GK.el('button', { type: 'button', class: 'gk-cb-turn', 'aria-label': 'Turn the inner ring forward one letter', text: '▶' });
    left.addEventListener('click', function () { w.turn(-1); });
    right.addEventListener('click', function () { w.turn(1); });
    box.appendChild(svg);
    box.appendChild(GK.el('div', { class: 'gk-cb-turns' }, [left, GK.el('span', { text: 'Drag or turn the purple ring' }), right]));
    host.appendChild(box);
    return w;
  }

  /* ---------- Board ---------- */
  function setup() {
    f.area.innerHTML = '';
    var sc = GK.el('div', { class: 'gk-cb-sky' }); sc.innerHTML = sceneSVG(); f.area.appendChild(sc);
    ui.scene = sc;
    var desk = GK.el('div', { class: 'gk-cb-desk' });
    var note = GK.el('div', { class: 'gk-cb-note' });
    ui.task = GK.el('p', { class: 'gk-cb-task' });
    ui.msg = GK.el('div', { class: 'gk-cb-msg', 'aria-live': 'polite' });
    ui.keys = GK.el('div', { class: 'gk-cb-keys', role: 'group', 'aria-label': 'Letter keys' });
    ui.keyBtns = {};
    ABC.split('').forEach(function (ch) {
      var b = GK.el('button', { type: 'button', class: 'gk-cb-key', text: ch });
      b.addEventListener('click', function () { press(ch, b); });
      ui.keys.appendChild(b); ui.keyBtns[ch] = b;
    });
    note.appendChild(ui.task); note.appendChild(ui.msg); note.appendChild(ui.keys);
    var side = GK.el('div', { class: 'gk-cb-side' });
    desk.appendChild(note); desk.appendChild(side);
    f.area.appendChild(desk);
    wheel = null; ui.strip = null;
    if (f.level === 'numbers') {
      ui.strip = GK.el('div', { class: 'gk-cb-strip', role: 'img', 'aria-label': 'Key: A is 1, B is 2, and so on to Z is 26' });
      for (var i = 0; i < 26; i++) ui.strip.appendChild(GK.el('span', { class: 'gk-cb-sk' }, [GK.el('b', { text: ABC[i] }), GK.el('i', { text: String(i + 1) })]));
      side.appendChild(GK.el('p', { class: 'gk-cb-sidet', text: 'Club key' }));
      side.appendChild(ui.strip);
    } else {
      wheel = Wheel(side);
      wheel.onturn = checkWheel;
    }
  }

  function makeTask(text) {
    var L = f.level, k = 0;
    if (L === 'shift') k = GK.pick(done < 3 ? [1, 2, 3] : [2, 3, 4, 5, 6, 7]);
    if (L === 'crack') { do { k = GK.rand(1, 25); } while (k === 13 && Math.random() < 0.5); }
    if (L === 'reply') k = GK.pick([1, 2, 3, 4, 5, 6, 8, 10]);
    var cells = [], first = text.indexOf(' ');
    text.split('').forEach(function (ch, i) {
      if (ch === ' ') { cells.push({ sp: true }); return; }
      var c = { plain: ch };
      if (L === 'numbers') { c.show = String(idx(ch) + 1); c.want = ch; }
      else if (L === 'reply') { c.show = ch; c.want = sh(ch, k); }
      else { c.show = sh(ch, k); c.want = ch; }
      if (L === 'crack' && i < first) c.given = true;
      cells.push(c);
    });
    return { text: text, k: k, cells: cells, needWheel: L !== 'numbers', wheelOk: L === 'numbers' };
  }

  function round() {
    task = makeTask(list[done]); misses = 0; busy = false;
    var L = f.level;
    ui.task.innerHTML = '';
    var t = { numbers: 'Note ' + (done + 1) + ': every number is a letter. Tap the letters to read it.',
      shift: 'Note ' + (done + 1) + ': the key is A = ' + ABC[task.k] + '. Turn the wheel to the key, then decode.',
      crack: 'Note ' + (done + 1) + ': no key! The first word is ' + task.text.split(' ')[0] + '. Turn the wheel until it fits.',
      reply: 'Reply ' + (done + 1) + ': write this in code with the key A = ' + ABC[task.k] + '.' }[L];
    ui.task.textContent = t;
    ui.msg.innerHTML = '';
    var word = GK.el('span', { class: 'gk-cb-word' });
    task.cells.forEach(function (c) {
      if (c.sp) { ui.msg.appendChild(word); word = GK.el('span', { class: 'gk-cb-word' }); return; }
      c.box = GK.el('span', { class: 'gk-cb-ans', text: c.given ? c.want : '' });
      c.el = GK.el('span', { class: 'gk-cb-cell' + (c.given ? ' given' : '') + (L === 'reply' ? ' enc' : '') }, [GK.el('span', { class: 'gk-cb-code', text: c.show }), c.box]);
      word.appendChild(c.el);
    });
    ui.msg.appendChild(word);
    ui.msg.classList.remove('solved');
    if (wheel) { wheel.lock = false; wheel.glow(false); wheel.mark(null); wheel.set(0, true); }
    cur = -1; next();
    var lid = ui.scene.querySelector('.gk-cb-chest[data-i="' + done + '"]'); if (lid) lid.classList.add('now');
    if (task.needWheel) checkWheel(true);
    else f.say(done ? 'Next note from Quill!' : 'Quill found a note in number code. A = 1, B = 2, all the way to Z = 26.');
  }

  function next() {
    if (cur >= 0 && task.cells[cur]) task.cells[cur].el.classList.remove('cur');
    do { cur++; } while (cur < task.cells.length && (task.cells[cur].sp || task.cells[cur].given));
    var c = task.cells[cur];
    if (c) { c.el.classList.add('cur'); hunt(); }
    return c;
  }
  function hunt() {
    var c = task.cells[cur];
    if (!wheel || !task.wheelOk || !c) { if (wheel) wheel.mark(null); return; }
    wheel.mark(f.level === 'reply' ? 'out' : 'inn', c.show);
  }

  function checkWheel(silent) {
    if (!task || !task.needWheel || task.wheelOk) return;
    if (wheel.k === task.k) {
      task.wheelOk = true; wheel.lock = true; wheel.glow(true); GK.sfx.match(); owl('cheer');
      f.say(f.level === 'crack' ? 'Key found: A = ' + ABC[task.k] + '! Now decode the rest.' : 'Wheel set! ' + (f.level === 'reply' ? 'Find each real letter on the outside, write the code letter under it.' : 'Find each code letter on the purple ring, read the letter above it.'), 'good');
      hunt();
    } else if (!silent) {
      if (f.level === 'crack') {
        var c0 = task.cells[0];
        f.say('The code letter ' + c0.show + ' should sit under the real letter ' + c0.want + '. Keep turning.');
      } else f.say('The hub says A = ' + ABC[wheel.k] + '. Turn until it says A = ' + ABC[task.k] + '.');
    } else {
      f.say(f.level === 'crack' ? 'Look at the first word: the code letter ' + task.cells[0].show + ' stands for ' + task.cells[0].want + '. Turn the wheel so ' + task.cells[0].show + ' sits under ' + task.cells[0].want + '.' : f.level === 'reply' ? 'Set the wheel to A = ' + ABC[task.k] + ' first.' : 'Turn the purple ring until the hub says A = ' + ABC[task.k] + '.');
    }
  }

  function blink(btn, ok) { GK.flash(btn, ok); setTimeout(function () { btn.classList.remove('gk-ok', 'gk-no'); }, 450); }
  function press(ch, btn) {
    if (busy || !task) return;
    var c = task.cells[cur]; if (!c) return;
    if (!task.wheelOk) { GK.bad(); blink(btn, false); owl('puzzle'); checkWheel(true); return; }
    if (ch === c.want) {
      c.box.textContent = ch; c.el.classList.add('ok'); GK.sfx.pop(); blink(btn, true); misses = 0;
      if (!next()) win(); else if (Math.random() < 0.3) owl('nod');
    } else {
      misses++; GK.bad(); blink(btn, false); owl('puzzle');
      c.el.classList.remove('nope'); void c.el.offsetWidth; c.el.classList.add('nope');
      f.say(hint(c), 'bad');
    }
  }

  function hint(c) {
    var L = f.level;
    if (L === 'numbers') {
      if (misses > 1) { flashStrip(+c.show - 1); return c.show + ' is the letter ' + c.want + '. Look, it is lit up on the key.'; }
      return 'Find ' + c.show + ' on the club key. Hint: ' + (+c.show <= 13 ? 'it is in the first half, A to M.' : 'it is in the second half, N to Z.');
    }
    if (L === 'reply') return misses > 1 ? 'Real ' + c.show + ' sits above code ' + c.want + ' on the wheel.' : 'Find the real letter ' + c.show + ' on the outer ring (it glows). Which purple letter is under it?';
    return misses > 1 ? 'Code ' + c.show + ' sits under the real letter ' + c.want + '.' : 'Find ' + c.show + ' on the purple ring (it glows). Which letter is right above it?';
  }
  function flashStrip(i) { if (!ui.strip) return; var s = ui.strip.children[i]; s.classList.remove('lit'); void s.offsetWidth; s.classList.add('lit'); }

  function owl(kind) {
    var o = ui.scene && ui.scene.querySelector('.gk-cb-owl'); if (!o) return;
    o.classList.remove('cheer', 'puzzle', 'nod'); void o.getBoundingClientRect(); o.classList.add(kind);
  }

  function win() {
    busy = true; done++;
    ui.msg.classList.add('solved');
    var chest = ui.scene.querySelector('.gk-cb-chest[data-i="' + (done - 1) + '"]');
    if (chest) { chest.classList.remove('now'); chest.classList.add('open'); }
    if (wheel) wheel.mark(null);
    owl('cheer'); GK.good(ui.msg); setTimeout(function () { GK.sfx.coin(); }, 300);
    f.progress(done);
    var L = f.level;
    f.say(L === 'reply' ? 'Sent! Your reply in code: ' + task.cells.map(function (c) { return c.sp ? ' ' : c.want; }).join('') : 'Cracked it: "' + task.text + '". A chest pops open!', 'good');
    setTimeout(function () {
      if (done >= ROUNDS) {
        var nextL = { numbers: 'Try Shift code next and use the wheel.', shift: 'Ready to Crack it with no key?', crack: 'Now Write in code and send replies.', reply: 'You are a true code breaker!' }[L];
        GK.finish(f, { title: 'All 8 chests open!', text: 'You ' + (L === 'reply' ? 'sent 8 coded replies' : 'cracked 8 secret notes') + ' and collected 8 gems for the Owl Code Club. ' + nextL, sheet: root.dataset.sheet, onReplay: start });
        return;
      }
      round();
    }, 1700);
  }

  function start() {
    done = 0; busy = false; list = GK.shuffle(POOL[f.level]).slice(0, ROUNDS);
    f.progress(0, ROUNDS); setup(); round();
  }

  GK.solve = function () { // test hook: set the wheel and finish the current note
    if (busy || !task || !ui.msg || !ui.msg.isConnected) return;
    if (!task.wheelOk) { wheel.set(task.k, true); checkWheel(); }
    var guard = 60;
    while (!busy && task.cells[cur] && guard--) press(task.cells[cur].want, ui.keyBtns[task.cells[cur].want]);
  };

  f = GK.frame({ root: root, rounds: ROUNDS, levels: LEVELS, onLevel: start });
  start();
})();
