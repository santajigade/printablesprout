/* Hungry Croc Compare: greater than, less than and equal to.
   Moss the crocodile always opens his mouth toward the bigger number. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var ROUNDS = 10;
  var LEVELS = [
    { key: 'twenty', label: 'Up to 20' },
    { key: 'hundred', label: 'Up to 99' },
    { key: 'thousand', label: 'Up to 999' },
    { key: 'sums', label: 'Sums' },
  ];
  var f, done, task, busy = false, scene, drag = null, misses = 0, eqBtn;

  function R(a, b) { return GK.rand(a, b); }

  /* ---------- Making the two numbers ---------- */
  function makeTask() {
    var L = f.level, a, b, t;
    if (L === 'twenty') {
      a = R(0, 20); do { b = R(0, 20); } while (b === a || (done < 4 && Math.abs(a - b) < 3));
      return { a: a, b: b, la: String(a), lb: String(b) };
    }
    if (L === 'hundred') {
      if (done === 4 || done === 8) { a = R(10, 99); b = a; }
      else if (Math.random() < 0.45) { t = R(1, 9) * 10; a = t + R(0, 9); do { b = t + R(0, 9); } while (b === a); }
      else if (Math.random() < 0.4) { var x = R(1, 9), y = R(1, 9); while (x === y) y = R(1, 9); a = x * 10 + y; b = y * 10 + x; }
      else { a = R(10, 99); do { b = R(10, 99); } while (b === a); }
      return { a: a, b: b, la: String(a), lb: String(b) };
    }
    if (L === 'thousand') {
      var r = Math.random();
      if (done === 6) { a = R(100, 999); b = a; }
      else if (r < 0.35) { t = R(1, 9) * 100; a = t + R(0, 99); do { b = t + R(0, 99); } while (b === a); }
      else if (r < 0.6) { t = R(1, 9) * 100 + R(0, 9) * 10; a = t + R(0, 9); do { b = t + R(0, 9); } while (b === a); }
      else if (r < 0.8) { var h = R(1, 9), d1 = R(0, 9), d2 = R(0, 9); while (d1 === d2) d2 = R(0, 9); a = h * 100 + d1 * 10 + d2; b = h * 100 + d2 * 10 + d1; }
      else { a = R(100, 999); do { b = R(100, 999); } while (b === a); }
      return { a: a, b: b, la: String(a), lb: String(b) };
    }
    // sums: work out each side first
    var p = R(2, 12), q = R(2, 9), s = p + q, minus = done >= 5 && Math.random() < 0.5;
    if (minus) { p = R(8, 20); q = R(1, Math.min(9, p - 1)); s = p - q; }
    var kind = Math.random(), other;
    if (kind < 0.3 || done === 3 || done === 7) other = s;
    else { do { other = s + GK.pick([-3, -2, -1, 1, 2, 3]); } while (other < 0); }
    var exp = p + (minus ? ' − ' : ' + ') + q, said = p + (minus ? ' minus ' : ' plus ') + q;
    if (done >= 6 && Math.random() < 0.6) { // both sides are sums
      var u = R(1, Math.max(1, other - 1)), v = other - u;
      if (Math.random() < 0.5) return { a: s, b: other, la: exp, lb: u + ' + ' + v, sa: said, sb: u + ' plus ' + v };
      return { a: other, b: s, la: u + ' + ' + v, lb: exp, sa: u + ' plus ' + v, sb: said };
    }
    if (Math.random() < 0.5) return { a: s, b: other, la: exp, lb: String(other), sa: said };
    return { a: other, b: s, la: String(other), lb: exp, sb: said };
  }
  function answer() { return task.a > task.b ? 'L' : task.a < task.b ? 'R' : 'E'; }

  /* ---------- The swamp scene ---------- */
  function svgScene() {
    var lilies = '';
    for (var i = 0; i < ROUNDS; i++) {
      var x = 75 + i * 50;
      lilies += '<g class="gk-gc-lily" data-i="' + i + '" transform="translate(' + x + ' 306)"><path d="M0 0 m-17 0 a17 8 0 1 0 34 0 a17 8 0 1 0 -34 0 M0 0 L15 -3" fill="#6fb35b" stroke="#3d7a32" stroke-width="2"/>' +
        '<g class="gk-gc-bloom"><circle cx="-5" cy="-6" r="5" fill="#f7a8c8"/><circle cx="5" cy="-6" r="5" fill="#f7a8c8"/><circle cx="0" cy="-11" r="5" fill="#fbc3da"/><circle cx="0" cy="-6" r="3" fill="#f6d24a"/></g></g>';
    }
    var teethUp = '', teethDown = '';
    for (var k = 0; k < 6; k++) { var tx = 32 + k * 9; teethUp += 'M' + tx + ' 6 l4 7 l4 -7 '; teethDown += 'M' + tx + ' 8 l4 -7 l4 7 '; }
    return '<svg class="gk-gc-svg" viewBox="0 0 600 330" role="img" aria-label="A swamp with a green crocodile between two lily pads with numbers">' +
      '<defs><linearGradient id="gcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6f7"/><stop offset="1" stop-color="#e8f7ef"/></linearGradient>' +
      '<linearGradient id="gcWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc7c1"/><stop offset="1" stop-color="#3f9c9a"/></linearGradient></defs>' +
      '<rect width="600" height="330" fill="url(#gcSky)"/>' +
      '<circle cx="530" cy="46" r="26" fill="#ffd95c"/><circle cx="530" cy="46" r="36" fill="#ffd95c" opacity=".25"/>' +
      '<path d="M0 140 Q60 112 130 132 T260 128 T400 134 T600 124 V160 H0Z" fill="#9fd28a"/>' +
      '<rect y="150" width="600" height="180" fill="url(#gcWater)"/>' +
      '<g stroke="#e9fbff" stroke-width="3" stroke-linecap="round" opacity=".55" fill="none"><path d="M40 180 q14 -6 28 0"/><path d="M250 300 q14 -6 28 0"/><path d="M520 176 q14 -6 28 0"/><path d="M300 170 q10 -5 20 0"/></g>' +
      '<g fill="#5c9a3e"><path d="M14 150 q4 -60 8 0z"/><path d="M26 150 q6 -80 10 0z"/><path d="M572 150 q4 -66 8 0z"/><path d="M584 150 q5 -50 9 0z"/></g>' +
      '<g fill="#8a5a33"><rect x="20" y="78" width="6" height="26" rx="3"/><rect x="578" y="88" width="6" height="24" rx="3"/></g>' +
      pad('L', 125) + pad('R', 475) +
      '<g transform="translate(300 218) scale(1.25)"><g class="gk-gc-lunge"><g class="gk-gc-croc">' +
        '<ellipse cx="-4" cy="40" rx="78" ry="9" fill="#2e7f7c" opacity=".45"/>' +
        '<path d="M-44 2 Q-86 -4 -102 18 Q-74 12 -44 22 Z" fill="#5bab4f" stroke="#2f6b2a" stroke-width="3" stroke-linejoin="round"/>' +
        '<ellipse cx="-34" cy="30" rx="10" ry="7" fill="#4c9842" stroke="#2f6b2a" stroke-width="3"/><ellipse cx="12" cy="30" rx="10" ry="7" fill="#4c9842" stroke="#2f6b2a" stroke-width="3"/>' +
        '<g class="gk-gc-body"><ellipse cx="-12" cy="6" rx="48" ry="26" fill="#5bab4f" stroke="#2f6b2a" stroke-width="3"/>' +
        '<ellipse cx="-10" cy="20" rx="36" ry="10" fill="#d9ef9f"/>' +
        '<g fill="#4c9842"><circle cx="-40" cy="-14" r="5"/><circle cx="-24" cy="-19" r="5"/><circle cx="-8" cy="-20" r="5"/><circle cx="8" cy="-17" r="5"/></g></g>' +
        '<path d="M22 8 L90 12 Q96 22 84 26 L24 26 Z" fill="#5bab4f" stroke="#2f6b2a" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M30 16 Q55 22 80 17" stroke="#e86f8a" stroke-width="6" stroke-linecap="round" fill="none"/>' +
        '<path d="' + teethDown.replace(/ 8 /g, ' 12 ') + '" fill="#fff" stroke="#c9c9c9" stroke-width="1"/>' +
        '<g class="gk-gc-jaw"><path d="' + teethUp + '" fill="#fff" stroke="#c9c9c9" stroke-width="1"/>' +
          '<path d="M18 -14 Q60 -22 94 -2 Q98 8 88 10 L22 10 Z" fill="#62b456" stroke="#2f6b2a" stroke-width="3" stroke-linejoin="round"/>' +
          '<circle cx="86" cy="-4" r="2.5" fill="#2f6b2a"/>' +
          '<circle cx="34" cy="-22" r="13" fill="#62b456" stroke="#2f6b2a" stroke-width="3"/>' +
          '<circle cx="35" cy="-23" r="8" fill="#fff"/><circle class="gk-gc-pupil" cx="38" cy="-23" r="4" fill="#233"/><circle cx="39.5" cy="-25" r="1.4" fill="#fff"/>' +
          '<path class="gk-gc-lid" d="M26 -30 Q35 -36 44 -30 L44 -23 L26 -23 Z" fill="#62b456"/>' +
          '<ellipse cx="58" cy="0" rx="7" ry="4" fill="#f59fae" opacity=".7"/></g>' +
        '<text class="gk-gc-zz" x="40" y="-52" font-size="22" font-weight="800" fill="#2f6b2a">z z</text>' +
      '</g></g></g>' +
      '<text class="gk-gc-sym" x="300" y="135" text-anchor="middle" font-size="64" font-weight="800" fill="#c2541b" stroke="#fff" stroke-width="5" paint-order="stroke"></text>' +
      lilies + '</svg>';
  }
  function pad(side, x) {
    return '<g class="gk-gc-pad" data-side="' + side + '" transform="translate(' + x + ' 222)" tabindex="-1">' +
      '<g class="gk-gc-bob"><ellipse cx="0" cy="22" rx="104" ry="34" fill="#6fb35b" stroke="#3d7a32" stroke-width="3"/>' +
      '<path d="M0 22 L96 12" stroke="#3d7a32" stroke-width="3"/>' +
      '<g class="gk-gc-vis"></g>' +
      '<g class="gk-gc-card"><rect x="-82" y="-112" width="164" height="70" rx="20" fill="#fffdf5" stroke="#c98a3a" stroke-width="4"/>' +
      '<text class="gk-gc-num" x="0" y="-62" text-anchor="middle" font-size="44" font-weight="800" fill="#33302b"></text></g>' +
      '<g class="gk-gc-snack" transform="translate(84 26)"><g class="gk-gc-fish"><path d="M-16 0 Q0 -14 16 0 Q0 14 -16 0 Z M16 0 L26 -8 L26 8 Z" fill="#f2a541" stroke="#b36b14" stroke-width="2.5"/><circle cx="-7" cy="-2" r="2" fill="#233"/></g></g>' +
      '</g></g>';
  }
  function q(sel) { return scene.querySelector(sel); }
  function NS(tag, attrs) { var n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }

  // place value pictures under the number: dots for up to 20, tens rods and ones cubes for up to 99
  function drawVis(g, n) {
    g.innerHTML = '';
    if (f.level === 'twenty') {
      for (var i = 0; i < n; i++) {
        var row = Math.floor(i / 10), col = i % 10;
        g.appendChild(NS('circle', { cx: -54 + col * 12, cy: 10 + row * 13, r: 5, fill: '#e2574c', stroke: '#fff', 'stroke-width': 1.5 }));
      }
    } else if (f.level === 'hundred') {
      var t = Math.floor(n / 10), o = n % 10, w = t * 9 + (o ? 4 + Math.ceil(o / 3) * 9 : 0), x0 = -w / 2;
      for (var j = 0; j < t; j++) g.appendChild(NS('rect', { x: x0 + j * 9, y: -8, width: 7, height: 42, rx: 2, fill: '#3e7cc0', stroke: '#fff', 'stroke-width': 1 }));
      for (var k = 0; k < o; k++) g.appendChild(NS('rect', { x: x0 + t * 9 + 4 + Math.floor(k / 3) * 9, y: 27 - (k % 3) * 9, width: 7, height: 7, rx: 1.5, fill: '#f2a541', stroke: '#fff', 'stroke-width': 1 }));
    }
  }

  /* ---------- Rounds ---------- */
  function setup() {
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-gc-world' });
    wrap.innerHTML = svgScene();
    scene = wrap.querySelector('svg');
    f.area.appendChild(wrap);
    var sentence = GK.el('p', { class: 'gk-gc-sentence', 'aria-live': 'polite' });
    f.area.appendChild(sentence);
    var btns = GK.el('div', { class: 'gk-gc-btns' });
    [['L', '>', 'greater than: the left side is bigger'], ['E', '=', 'equal to: both sides are the same'], ['R', '<', 'less than: the right side is bigger']].forEach(function (b) {
      var btn = GK.el('button', { type: 'button', class: 'gk-gc-btn', 'aria-label': b[2], 'data-c': b[0] }, [GK.el('span', { class: 'gk-gc-glyph', text: b[1] }), GK.el('small', { text: b[0] === 'E' ? 'same' : b[0] === 'L' ? 'left wins' : 'right wins' })]);
      btn.addEventListener('click', function () { choose(b[0], btn); });
      btns.appendChild(btn);
    });
    f.area.appendChild(btns);
    // tap a lily pad: Moss chomps toward it
    scene.querySelectorAll('.gk-gc-pad').forEach(function (p) {
      p.addEventListener('click', function () { if (!drag || !drag.moved) choose(p.getAttribute('data-side')); });
    });
    // drag the croc left or right
    var croc = q('.gk-gc-croc');
    croc.style.cursor = 'grab';
    croc.addEventListener('pointerdown', function (e) { if (busy) return; drag = { x: e.clientX, moved: false, side: null }; croc.setPointerCapture && croc.setPointerCapture(e.pointerId); e.preventDefault(); });
    croc.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 18) { drag.moved = true; var s = dx < 0 ? 'L' : 'R'; if (s !== drag.side) { drag.side = s; face(s, true); GK.sfx.tap(); } }
    });
    function up() { if (!drag) return; var d = drag; drag = null; if (d.moved && d.side) choose(d.side); }
    croc.addEventListener('pointerup', up); croc.addEventListener('pointercancel', function () { drag = null; face(null, false); });
  }

  function face(side, open) {
    var c = q('.gk-gc-croc');
    c.classList.toggle('left', side === 'L');
    c.classList.toggle('open', !!open);
  }

  function round() {
    task = makeTask(); misses = 0; busy = false;
    ['L', 'R'].forEach(function (s) {
      var p = q('.gk-gc-pad[data-side="' + s + '"]'), lab = s === 'L' ? task.la : task.lb, val = s === 'L' ? task.a : task.b;
      var num = p.querySelector('.gk-gc-num');
      num.textContent = lab;
      num.setAttribute('font-size', lab.length > 7 ? 30 : lab.length > 4 ? 36 : 44);
      drawVis(p.querySelector('.gk-gc-vis'), val);
      p.classList.remove('eaten', 'wob', 'win');
      p.setAttribute('aria-label', (s === 'L' ? 'Left: ' : 'Right: ') + lab);
    });
    q('.gk-gc-sym').textContent = '';
    q('.gk-gc-croc').classList.remove('sleep');
    face(null, false);
    f.area.querySelector('.gk-gc-sentence').textContent = '?';
    f.area.querySelectorAll('.gk-gc-btn').forEach(function (b) { b.classList.remove('gk-ok', 'gk-no'); });
    var tip = { twenty: 'Moss eats the bigger number. Tap it, drag Moss toward it, or tap a symbol.', hundred: 'Compare the tens first. Same tens? Then compare the ones.', thousand: 'Start with the hundreds. If they match, look at the tens, then the ones.', sums: 'Work out each side first, then feed Moss the bigger one.' }[f.level];
    if (done === 0) f.say(tip);
  }

  function said(side) { var s = side === 'L' ? task.sa : task.sb; return s ? s + ' (' + (side === 'L' ? task.a : task.b) + ')' : (side === 'L' ? task.la : task.lb); }
  function words(c) { return c === 'L' ? 'is greater than' : c === 'R' ? 'is less than' : 'is equal to'; }

  function choose(c, btn) {
    if (busy || !task) return;
    var right = answer();
    var sentence = f.area.querySelector('.gk-gc-sentence');
    if (!btn) btn = f.area.querySelector('.gk-gc-btn[data-c="' + c + '"]');
    if (c === right) {
      busy = true;
      GK.flash(btn, true);
      var glyph = c === 'L' ? '>' : c === 'R' ? '<' : '=';
      if (c === 'E') {
        face(null, false); GK.sfx.match();
        q('.gk-gc-croc').classList.add('happy');
      } else {
        face(c, true); GK.sfx.pop();
        setTimeout(function () { q('.gk-gc-lunge').classList.add(c === 'L' ? 'go-l' : 'go-r'); GK.sfx.match(); }, 220);
        setTimeout(function () { q('.gk-gc-croc').classList.remove('open'); q('.gk-gc-pad[data-side="' + c + '"]').classList.add('eaten'); }, 420);
        setTimeout(function () { q('.gk-gc-lunge').classList.remove('go-l', 'go-r'); }, 700);
      }
      q('.gk-gc-pad[data-side="L"]').classList.toggle('win', c !== 'R');
      q('.gk-gc-pad[data-side="R"]').classList.toggle('win', c !== 'L');
      q('.gk-gc-sym').textContent = glyph;
      sentence.textContent = task.la + '  ' + glyph + '  ' + task.lb;
      GK.good(btn);
      done++;
      var lily = scene.querySelector('.gk-gc-lily[data-i="' + (done - 1) + '"]'); if (lily) lily.classList.add('on');
      q('.gk-gc-body').style.transform = 'scale(' + (1 + done * 0.025) + ')';
      f.progress(done);
      f.say(said('L') + ' ' + words(c) + ' ' + said('R') + '. ' + (c === 'E' ? 'Moss smiles: no snack, it is a tie!' : 'Chomp! Yum.'), 'good');
      setTimeout(function () {
        q('.gk-gc-croc').classList.remove('happy');
        if (done >= ROUNDS) { end(); return; }
        round();
      }, 1300);
    } else {
      misses++;
      GK.bad(); GK.flash(btn, false);
      if (c !== 'E') { var p = q('.gk-gc-pad[data-side="' + c + '"]'); p.classList.remove('wob'); void p.getBoundingClientRect(); p.classList.add('wob'); }
      face(null, false);
      q('.gk-gc-croc').classList.add('shake'); setTimeout(function () { q('.gk-gc-croc').classList.remove('shake'); }, 450);
      f.say(hint(c), 'bad');
    }
  }

  function hint(c) {
    var a = task.a, b = task.b, L = f.level;
    if (c === 'E') return 'Moss sniffs: these are not the same. One side is bigger. Look again!';
    if (L === 'sums') return 'Hmm, not that one. Work out each side: the left is ' + (task.sa ? task.sa : a) + ', the right is ' + (task.sb ? task.sb : b) + '.' + (misses > 1 ? ' That makes ' + a + ' and ' + b + '.' : '');
    if (L === 'twenty') return misses > 1 ? 'Count the dots. Which pad has more? ' + Math.max(a, b) + ' is more than ' + Math.min(a, b) + '.' : 'Moss wants the bigger number. Which one comes later when you count?';
    if (a === b) return 'Look closely at every digit. Are they really different?';
    var sa = String(a), sb = String(b), names = sa.length === 3 ? ['hundreds', 'tens', 'ones'] : ['tens', 'ones'];
    for (var i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) {
      return (i ? 'The ' + names.slice(0, i).join(' and the ') + ' match. ' : '') + 'Compare the ' + names[i] + ': ' + sa[i] + ' and ' + sb[i] + '.';
    }
    return 'Try again!';
  }

  function end() {
    q('.gk-gc-croc').classList.add('sleep');
    f.say('Moss is full and sleepy. Zzz.', 'good');
    setTimeout(function () {
      var next = { twenty: 'Try Up to 99 next, with tens and ones.', hundred: 'Ready for three digit numbers in Up to 999?', thousand: 'Now try Sums: work out each side first.', sums: 'You are a comparing champion!' }[f.level];
      GK.finish(f, { title: 'Moss is full!', text: 'You fed Moss ' + ROUNDS + ' snacks and grew 10 water lilies. ' + next, sheet: root.dataset.sheet, onReplay: start });
    }, 900);
  }

  function start() { done = 0; f.progress(0, ROUNDS); setup(); round(); }

  GK.solve = function () { if (!busy && task && f.area.querySelector('.gk-gc-world')) choose(answer()); };

  f = GK.frame({ root: root, rounds: ROUNDS, levels: LEVELS, onLevel: start });
  start();
})();
