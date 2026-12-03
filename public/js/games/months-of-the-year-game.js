(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  /* Months of the Year: spin the Year Wheel at the fair so the right gondola reaches the gate.
     Facts: 12 months, January (1) to December (12). 31 days: January, March, May, July, August,
     October, December. 30 days: April, June, September, November. February: 28, or 29 in a leap year. */
  var M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var COL = ['#5fa8e8', '#f07aa8', '#7cc767', '#f2c230', '#e86f5a', '#4fc1b8', '#f39a3c', '#9a7be0', '#c9a14a', '#e0574a', '#8a6d4f', '#3f8f5a'];
  var ROUNDS = { fill: 8, around: 10, jump: 10 };
  var NS = 'http://www.w3.org/2000/svg';
  var CX = 300, CY = 190, R = 155;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var f, done, task, busy, pos, anim, svg, cabs, rimLights, juno, gate, sign, stepTag, known, riders, idleT, drag, fireLayer;

  function E(t, a, k) { return GK.el(t, a, k); }
  function S(t, a) { var n = document.createElementNS(NS, t); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function wrap(i) { return ((i % 12) + 12) % 12; }
  function at() { return wrap(Math.round(pos)); }

  /* ---------- Art ---------- */
  function sceneSvg() {
    svg = S('svg', { viewBox: '0 0 600 470', class: 'gk-mw-svg', role: 'img', 'aria-label': 'A big wheel at the fair with twelve month gondolas' });
    svg.innerHTML =
      '<defs><linearGradient id="mwsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd7a8"/><stop offset=".55" stop-color="#ffeccc"/><stop offset="1" stop-color="#fff6e4"/></linearGradient>' +
      '<radialGradient id="mwhub" cx=".4" cy=".35"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#f2a541"/></radialGradient></defs>' +
      '<rect width="600" height="470" fill="url(#mwsky)"/>' +
      '<circle cx="520" cy="70" r="30" fill="#ffe17a"/><circle cx="520" cy="70" r="44" fill="#ffe17a" opacity=".3"/>' +
      '<g fill="#fff" opacity=".9"><ellipse cx="90" cy="64" rx="40" ry="13"/><ellipse cx="118" cy="54" rx="24" ry="13"/><ellipse cx="455" cy="150" rx="30" ry="10"/></g>' +
      '<path d="M0 360 Q90 320 180 352 T380 340 T600 330 L600 470 L0 470 Z" fill="#a8d88a"/>' +
      '<path d="M0 410 Q150 380 300 404 T600 396 L600 470 L0 470 Z" fill="#86c46a"/>' +
      '<g class="gk-mw-tent"><path d="M14 402 L58 340 L102 402 Z" fill="#f07aa8" stroke="#2a2522" stroke-width="3" stroke-linejoin="round"/><path d="M36 402 L58 340 L80 402" fill="#fff" stroke="#2a2522" stroke-width="3" stroke-linejoin="round"/><path d="M58 340 V322 L74 328 L58 334" fill="#f2c230" stroke="#2a2522" stroke-width="2.5" stroke-linejoin="round"/></g>' +
      '<g stroke="#2a2522" stroke-width="2" fill="none" opacity=".55"><path d="M0 26 Q60 46 120 24 Q180 46 240 26"/><path d="M360 22 Q420 42 480 20 Q540 42 600 20"/></g>' +
      '<g class="gk-mw-flags">' + [20, 50, 80, 110, 140, 170, 200, 380, 410, 440, 470, 500, 530, 560].map(function (x, i) { var y = x < 300 ? 30 + Math.sin((x % 120) / 120 * Math.PI) * 10 : 26 + Math.sin(((x - 360) % 120) / 120 * Math.PI) * 10; return '<path d="M' + x + ' ' + y + ' l10 0 l-5 12 z" fill="' + COL[i % 12] + '"/>'; }).join('') + '</g>' +
      '<g stroke="#6b4a2b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M' + (CX - 92) + ' 420 L' + CX + ' ' + CY + ' L' + (CX + 92) + ' 420"/></g>' +
      '<g stroke="#8a5a22" stroke-width="5" stroke-linecap="round"><path d="M' + (CX - 60) + ' 345 H' + (CX + 60) + '"/></g>';
    var spin = S('g', { class: 'gk-mw-spin' });
    var sp = '';
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; sp += '<path d="M' + CX + ' ' + CY + ' L' + (CX + R * Math.sin(a)).toFixed(1) + ' ' + (CY + R * Math.cos(a)).toFixed(1) + '"/>'; }
    spin.innerHTML = '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="none" stroke="#2f5d8a" stroke-width="9"/>' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="' + (R - 26) + '" fill="none" stroke="#2f5d8a" stroke-width="4" stroke-dasharray="10 8"/>' +
      '<g stroke="#2f5d8a" stroke-width="4">' + sp + '</g>';
    rimLights = [];
    for (i = 0; i < 12; i++) {
      var b = (i + .5) * Math.PI / 6, c = S('circle', { cx: (CX + (R - 26) * Math.sin(b)).toFixed(1), cy: (CY + (R - 26) * Math.cos(b)).toFixed(1), r: 8, class: 'gk-mw-bulb' });
      spin.appendChild(c); rimLights.push(c);
    }
    svg.appendChild(spin);
    var hub = S('g', {});
    hub.innerHTML = '<circle cx="' + CX + '" cy="' + CY + '" r="30" fill="url(#mwhub)" stroke="#2a2522" stroke-width="4"/>' +
      '<text x="' + CX + '" y="' + (CY + 8) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#2a2522">12</text>';
    svg.appendChild(hub);
    // the gate the gondola stops at
    gate = S('g', { class: 'gk-mw-gate' });
    gate.innerHTML = '<rect x="' + (CX - 62) + '" y="424" width="124" height="16" rx="6" fill="#d9c6ad" stroke="#2a2522" stroke-width="3"/>' +
      '<path class="gk-mw-arrow" d="M' + (CX - 12) + ' 456 L' + CX + ' 444 L' + (CX + 12) + ' 456 Z" fill="#e0574a" stroke="#2a2522" stroke-width="2.5" stroke-linejoin="round"/>';
    svg.appendChild(gate);
    cabs = [];
    var layer = S('g', {});
    for (i = 0; i < 12; i++) { var g = cab(i); layer.appendChild(g); cabs.push(g); }
    svg.appendChild(layer);
    juno = junoSvg(); svg.appendChild(juno);
    fireLayer = S('g', {}); svg.appendChild(fireLayer);
    return svg;
  }
  function cab(i) {
    var g = S('g', { class: 'gk-mw-cab' });
    g.innerHTML = '<line x1="0" y1="0" x2="0" y2="10" stroke="#2a2522" stroke-width="3"/>' +
      '<g class="gk-mw-box"><path class="gk-mw-roof" d="M-36 18 Q0 2 36 18 Z" stroke="#2a2522" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect class="gk-mw-body" x="-36" y="17" width="72" height="50" rx="12" stroke="#2a2522" stroke-width="3"/>' +
      '<rect x="-26" y="22" width="52" height="20" rx="7" fill="#fff8e6" stroke="#2a2522" stroke-width="2"/>' +
      '<g class="gk-mw-rider"></g>' +
      '<rect x="-25" y="45" width="50" height="20" rx="9" fill="#fff" opacity=".88"/>' +
      '<text class="gk-mw-lbl" x="0" y="61" text-anchor="middle" font-size="18" font-weight="800" fill="#2a2522"></text>' +
      '<g class="gk-mw-dd"><circle cx="31" cy="20" r="12" fill="#fff" stroke="#2a2522" stroke-width="2.5"/><text x="31" y="25" text-anchor="middle" font-size="13" font-weight="800" fill="#2a2522"></text></g></g>';
    return g;
  }
  function riderSvg(i) {
    var c = ['#c98a5a', '#9a9aa8', '#f2a541', '#e7d3b0', '#7a5a3a', '#d98aa0'][i % 6];
    return '<g class="gk-mw-pop"><circle cx="-9" cy="26" r="4" fill="' + c + '" stroke="#2a2522" stroke-width="2"/><circle cx="9" cy="26" r="4" fill="' + c + '" stroke="#2a2522" stroke-width="2"/>' +
      '<circle cx="0" cy="33" r="9" fill="' + c + '" stroke="#2a2522" stroke-width="2.2"/><circle cx="-3.5" cy="31.5" r="1.6" fill="#2a2522"/><circle cx="3.5" cy="31.5" r="1.6" fill="#2a2522"/>' +
      '<path d="M-3 35.5 Q0 38.5 3 35.5" fill="none" stroke="#2a2522" stroke-width="1.6" stroke-linecap="round"/></g>';
  }
  function junoSvg() {
    var g = S('g', { class: 'gk-mw-juno', transform: 'translate(530 350)' });
    g.innerHTML = '<g class="gk-mw-jbody">' +
      '<path d="M-6 66 L-36 64 L-30 56 L-42 50 L-32 44 L-44 36 L-32 30 L-40 20 L-26 18 L-28 6 L-14 10 L-10 -2 L2 8 L10 0 L14 14 L26 12 L22 26 L36 30 L24 40 L34 50 L20 56 L24 66 Z" fill="#7a5a3a" stroke="#2a2522" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="6" cy="44" rx="24" ry="24" fill="#f3dcb8" stroke="#2a2522" stroke-width="3"/>' +
      '<ellipse cx="30" cy="48" rx="12" ry="9" fill="#f3dcb8" stroke="#2a2522" stroke-width="3"/><circle cx="41" cy="46" r="4" fill="#2a2522"/>' +
      '<g class="gk-mw-eyes"><circle cx="8" cy="38" r="4" fill="#2a2522"/><circle cx="22" cy="38" r="4" fill="#2a2522"/><circle cx="9.5" cy="36.5" r="1.3" fill="#fff"/><circle cx="23.5" cy="36.5" r="1.3" fill="#fff"/></g>' +
      '<path class="gk-mw-mouth" d="M18 55 Q24 60 30 55" fill="none" stroke="#2a2522" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="0" cy="50" r="4" fill="#f59a9a" opacity=".8"/>' +
      '<path d="M-14 6 L0 -12 L14 6 Z" fill="#e0574a" stroke="#2a2522" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-13" r="4" fill="#f2c230" stroke="#2a2522" stroke-width="2"/>' +
      '<rect x="-4" y="66" width="10" height="10" rx="4" fill="#7a5a3a" stroke="#2a2522" stroke-width="2.5"/><rect x="12" y="66" width="10" height="10" rx="4" fill="#7a5a3a" stroke="#2a2522" stroke-width="2.5"/>' +
      '</g><g class="gk-mw-lever"><rect x="-58" y="54" width="18" height="24" rx="4" fill="#2f5d8a" stroke="#2a2522" stroke-width="3"/><path class="gk-mw-stick" d="M-49 56 L-60 30" stroke="#2a2522" stroke-width="4" stroke-linecap="round"/><circle class="gk-mw-knob" cx="-60" cy="28" r="7" fill="#e0574a" stroke="#2a2522" stroke-width="3"/></g>' +
      '<text class="gk-mw-zz" x="30" y="2" font-size="20" font-weight="800" fill="#2f5d8a">z z</text>';
    return g;
  }

  /* ---------- Wheel ---------- */
  function draw() {
    svg.querySelector('.gk-mw-spin').setAttribute('transform', 'rotate(' + (pos * 30).toFixed(2) + ' ' + CX + ' ' + CY + ')');
    for (var i = 0; i < 12; i++) {
      var a = (i - pos) * Math.PI / 6, x = CX + R * Math.sin(a), y = CY + R * Math.cos(a);
      var near = Math.max(0, 1 - Math.abs(wrapF(i - pos)) * 1.6);
      cabs[i].setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (1 + near * .22).toFixed(3) + ')');
    }
    var k = at();
    cabs.forEach(function (c, i) { c.classList.toggle('gk-mw-atgate', i === k); });
    if (cabs[k].nextSibling) cabs[k].parentNode.appendChild(cabs[k]);
    var word = known[k] ? M[k] : 'an empty seat';
    gateLbl.textContent = 'At the gate: ' + word + (f.level === 'jump' ? ', ' + daysText(k) : '');
    if (task && task.from != null) {
      var steps = Math.round(pos) - task.startPos;
      stepTag.textContent = steps === 0 ? 'Start' : (steps > 0 ? steps + ' month' + (steps > 1 ? 's' : '') + ' later' : (-steps) + ' month' + (steps < -1 ? 's' : '') + ' earlier');
      stepTag.style.visibility = 'visible';
    } else stepTag.style.visibility = 'hidden';
  }
  function wrapF(d) { d = d % 12; if (d > 6) d -= 12; if (d < -6) d += 12; return d; }
  function daysText(k) { return k === 1 ? '28 days (29 in a leap year)' : DAYS[k] + ' days'; }
  var gateLbl;
  function spinTo(target, ms) {
    cancelAnimationFrame(anim);
    var from = pos, t0 = performance.now(), lastStep = Math.round(pos);
    if (still || ms === 0) { pos = target; draw(); return; }
    ms = ms || Math.min(900, 260 + Math.abs(target - from) * 130);
    (function step(t) {
      var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      pos = from + (target - from) * e;
      if (Math.round(pos) !== lastStep) { lastStep = Math.round(pos); GK.sfx.tap(); }
      draw();
      if (p < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  function nudge(d) {
    if (busy) return;
    wake(); pullLever(d);
    var target = Math.round(pos) + d;
    if (task && task.from != null && Math.abs(target - task.startPos) > 11) { f.say('That is a whole year! Spin back a little.', 'bad'); return; }
    spinTo(target);
  }
  function pullLever(d) {
    var st = juno.querySelector('.gk-mw-lever');
    st.classList.remove('gk-mw-pull', 'gk-mw-push'); void st.getBoundingClientRect();
    st.classList.add(d > 0 ? 'gk-mw-pull' : 'gk-mw-push');
  }
  function angleAt(ev) {
    var r = svg.getBoundingClientRect(), sx = 600 / r.width;
    var x = (ev.clientX - r.left) * sx - CX, y = (ev.clientY - r.top) * sx - CY;
    return Math.atan2(x, y) * 180 / Math.PI;
  }
  function bindDrag() {
    svg.addEventListener('pointerdown', function (ev) {
      if (busy) return;
      cancelAnimationFrame(anim); wake();
      drag = { a: angleAt(ev), p: pos, last: Math.round(pos) };
      try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    svg.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var d = drag.a - angleAt(ev);
      if (d > 180) d -= 360; if (d < -180) d += 360;
      drag.a -= d; drag.p += d / 30;
      if (task && task.from != null) drag.p = Math.max(task.startPos - 11, Math.min(task.startPos + 11, drag.p));
      pos = drag.p;
      if (Math.round(pos) !== drag.last) { drag.last = Math.round(pos); GK.sfx.tap(); }
      draw();
    });
    function up() { if (!drag) return; drag = null; spinTo(Math.round(pos), 250); }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  }

  /* ---------- Juno ---------- */
  function mood(cls) {
    juno.classList.remove('gk-mw-cheer', 'gk-mw-oops', 'gk-mw-sleep'); void juno.getBoundingClientRect();
    if (cls) juno.classList.add(cls);
  }
  function wake() {
    if (juno.classList.contains('gk-mw-sleep')) { juno.classList.remove('gk-mw-sleep'); f.say('Juno wakes up. Let us spin!'); }
    clearTimeout(idleT); idleT = setTimeout(function () { if (!busy) mood('gk-mw-sleep'); }, 12000);
  }
  function firework() {
    if (still) return;
    var x = 80 + Math.random() * 440, y = 50 + Math.random() * 60, g = S('g', { class: 'gk-mw-fire', transform: 'translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')' });
    var s = '', col = GK.pick(COL);
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5; s += '<line x1="' + (Math.cos(a) * 6).toFixed(1) + '" y1="' + (Math.sin(a) * 6).toFixed(1) + '" x2="' + (Math.cos(a) * 24).toFixed(1) + '" y2="' + (Math.sin(a) * 24).toFixed(1) + '" stroke="' + col + '" stroke-width="4" stroke-linecap="round"/>'; }
    g.innerHTML = s; fireLayer.appendChild(g);
    setTimeout(function () { g.remove(); }, 1000);
  }

  /* ---------- Tasks ---------- */
  function fillOrder() { return GK.shuffle([1, 2, 4, 5, 7, 8, 10, 11]); }
  var deck;
  function newTask() {
    var L = f.level, x, n;
    if (L === 'fill') { x = deck[done]; return { ans: [x], text: 'Ticket: ' + M[x] + '. Spin the wheel to the empty seat where ' + M[x] + ' goes.', kind: 'fill' }; }
    if (L === 'around') {
      var kinds = done < 4 ? ['after', 'before'] : ['after', 'before', 'num', 'after', 'before', 'num', 'first', 'last'];
      var kd = done < 4 ? kinds[done % 2] : GK.pick(kinds);
      if (done === 5) kd = 'num';
      x = GK.rand(0, 11);
      if (done === 3) x = 0; // January: the year wraps back to December
      if (kd === 'after') return { ans: [wrap(x + 1)], text: 'Which month comes right after ' + M[x] + '?', start: x, from: null, hint: 'Find ' + M[x] + ', then go one month on.' };
      if (kd === 'before') return { ans: [wrap(x - 1)], text: 'Which month comes right before ' + M[x] + '?', start: x, hint: 'Find ' + M[x] + ', then go one month back.' };
      if (kd === 'num') { n = GK.rand(2, 12); return { ans: [n - 1], text: 'January is month number 1. Which month is month number ' + n + '?', start: GK.rand(0, 11), hint: 'Start at January and count ' + n + ' months: 1, 2, 3...' }; }
      if (kd === 'first') return { ans: [0], text: 'Which month starts the year?', start: GK.rand(3, 9), hint: 'It is month number 1.' };
      return { ans: [11], text: 'Which month ends the year?', start: GK.rand(2, 8), hint: 'It is month number 12, right before January.' };
    }
    var types = ['later', 'earlier', 'later', 'thirty', 'later', 'earlier', 'feb', 'next30', 'earlier', 'later'];
    var ty = types[done];
    x = GK.rand(0, 11);
    if (ty === 'later') { n = GK.rand(2, done < 5 ? 4 : 7); return { ans: [wrap(x + n)], text: 'It is ' + M[x] + ' now. What month will it be ' + n + ' months from now?', start: x, from: x, hint: 'Spin forward one month at a time and count to ' + n + '.' }; }
    if (ty === 'earlier') { n = GK.rand(2, done < 5 ? 4 : 6); return { ans: [wrap(x - n)], text: 'It is ' + M[x] + ' now. What month was it ' + n + ' months ago?', start: x, from: x, hint: 'Spin back one month at a time and count to ' + n + '.' }; }
    if (ty === 'thirty') return { ans: [3, 5, 8, 10], text: 'Find any month that has exactly 30 days.', start: GK.pick([0, 2, 4, 6]), hint: 'Watch the gate sign: it shows the days in each month.' };
    if (ty === 'feb') return { ans: [1], text: 'Find the month that has 28 days, or 29 in a leap year.', start: GK.rand(4, 9), hint: 'It is the shortest month, right after January.' };
    var s = GK.pick([0, 2, 4, 6, 7, 9]), a = s + 1; while (DAYS[wrap(a)] !== 30) a++;
    return { ans: [wrap(a)], text: 'It is ' + M[s] + '. Spin forward to the next month that has 30 days.', start: s, from: s, hint: 'Go forward one month at a time and read the days at the gate.' };
  }
  function show() {
    task = newTask();
    if (task.from != null) task.startPos = Math.round(pos) + wrapF(task.from - at());
    sign.textContent = task.text;
    sign.classList.remove('gk-mw-signin'); void sign.offsetWidth; sign.classList.add('gk-mw-signin');
    if (task.start != null) spinTo(Math.round(pos) + wrapF(task.start - at()), 700);
    else draw();
    busy = false;
  }

  /* ---------- Board ---------- */
  function board() {
    if (busy || !task) return;
    wake();
    var k = at();
    if (task.ans.indexOf(k) >= 0) return right(k);
    GK.bad(); mood('gk-mw-oops');
    var c = cabs[k].querySelector('.gk-mw-box'); c.classList.remove('gk-mw-wob'); void c.getBoundingClientRect(); c.classList.add('gk-mw-wob');
    if (task.kind === 'fill') {
      var want = task.ans[0];
      if (known[k]) f.say('That seat already has ' + M[k] + '. ' + M[want] + ' comes right after ' + M[want - 1] + '.', 'bad');
      else f.say('Not that seat. ' + M[want] + ' comes right after ' + M[want - 1] + ' and before ' + M[wrap(want + 1)] + '.', 'bad');
    } else f.say('That is ' + M[k] + '. ' + task.hint, 'bad');
  }
  function right(k) {
    busy = true; done++;
    GK.good(goBtn); mood('gk-mw-cheer'); firework(); setTimeout(firework, 250);
    if (!known[k]) { known[k] = true; label(k); }
    if (!riders[k]) { riders[k] = true; cabs[k].querySelector('.gk-mw-rider').innerHTML = riderSvg(k); }
    var bx = cabs[k].querySelector('.gk-mw-box'); bx.classList.remove('gk-mw-hop'); void bx.getBoundingClientRect(); bx.classList.add('gk-mw-hop');
    rimLights[(done - 1) % 12].classList.add('on');
    f.progress(done, ROUNDS[f.level]);
    var praise = task.kind === 'fill' ? M[k] + ' is in its seat. A rider hops in!' : 'Yes, ' + M[k] + '! All aboard!';
    if (f.level === 'jump' && task.from != null) praise = 'Yes, ' + M[k] + '! You counted ' + Math.abs(Math.round(pos) - task.startPos) + ' months.';
    f.say(praise, 'good');
    setTimeout(function () { if (done >= ROUNDS[f.level]) end(); else show(); }, 1100);
  }
  function label(k) {
    var c = cabs[k];
    c.querySelector('.gk-mw-lbl').textContent = M[k].slice(0, 3);
    c.querySelector('.gk-mw-body').style.fill = COL[k];
    c.querySelector('.gk-mw-roof').style.fill = COL[k];
    c.classList.remove('gk-mw-empty');
  }
  function end() {
    var lv = f.level;
    var txt = lv === 'fill' ? 'You put all 12 months in order, from January to December.' : lv === 'around' ? 'You found the months before and after, and the month numbers too.' : 'You counted months forward and back and found the 30 day months.';
    GK.finish(f, { title: 'The Year Wheel is full!', text: txt + ' Juno gives you a golden ticket.', sheet: root.dataset.sheet, onReplay: start });
    var box = f.area.querySelector('.gk-end');
    var strip = E('div', { class: 'gk-mw-strip', 'aria-label': 'The twelve months in order' });
    M.forEach(function (m, i) { var s = E('span', { text: m.slice(0, 3) }); s.style.background = COL[i]; strip.appendChild(s); });
    box.insertBefore(strip, box.querySelector('.gk-big'));
  }

  /* ---------- Build ---------- */
  var goBtn;
  function start() {
    done = 0; busy = true; pos = 0; task = null; riders = {}; known = {};
    clearTimeout(idleT);
    f.progress(0, ROUNDS[f.level]);
    f.area.innerHTML = '';
    var L = f.level;
    for (var i = 0; i < 12; i++) known[i] = L !== 'fill' || i % 3 === 0;
    if (L === 'fill') deck = fillOrder();
    sign = E('p', { class: 'gk-mw-sign', role: 'status' });
    var scene = E('div', { class: 'gk-mw-scene' });
    scene.appendChild(sceneSvg());
    stepTag = E('span', { class: 'gk-mw-steps', 'aria-hidden': 'true' });
    scene.appendChild(stepTag);
    for (i = 0; i < 12; i++) {
      cabs[i].querySelector('.gk-mw-dd').style.display = L === 'jump' ? '' : 'none';
      cabs[i].querySelector('.gk-mw-dd text').textContent = DAYS[i];
      if (known[i]) label(i); else { cabs[i].classList.add('gk-mw-empty'); cabs[i].querySelector('.gk-mw-lbl').textContent = '?'; }
    }
    gateLbl = E('p', { class: 'gk-mw-gatelbl', 'aria-live': 'polite' });
    var back = E('button', { type: 'button', class: 'gk-mw-nav', 'aria-label': 'Spin back one month', html: '<span aria-hidden="true">&#8634;</span> Back' });
    var next = E('button', { type: 'button', class: 'gk-mw-nav', 'aria-label': 'Spin forward one month', html: 'Next <span aria-hidden="true">&#8635;</span>' });
    goBtn = E('button', { type: 'button', class: 'gk-big gk-mw-go', text: L === 'fill' ? 'Load this seat' : 'All aboard!' });
    back.addEventListener('click', function () { nudge(-1); });
    next.addEventListener('click', function () { nudge(1); });
    goBtn.addEventListener('click', function () { GK.sfx.pop(); board(); });
    f.area.appendChild(sign); f.area.appendChild(scene); f.area.appendChild(gateLbl);
    f.area.appendChild(E('div', { class: 'gk-mw-ctrl' }, [back, goBtn, next]));
    bindDrag();
    draw();
    f.say(L === 'fill' ? 'Drag the wheel or use Back and Next. Bring the right seat to the gate.' : L === 'around' ? 'Spin to the answer, then press All aboard.' : 'Watch the counter as you spin. Every seat is one month.');
    wake();
    show();
  }

  f = GK.frame({ root: root, rounds: 8, levels: [
    { key: 'fill', label: 'Fill the wheel' }, { key: 'around', label: 'Before and after' }, { key: 'jump', label: 'Months from now' }
  ], onLevel: start });
  document.addEventListener('keydown', function (ev) {
    if (!svg || !document.body.contains(svg) || ev.target.closest && ev.target.closest('input,textarea')) return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); nudge(1); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); nudge(-1); }
  });
  GK.solve = function () {
    if (busy || !task) return;
    var k = task.ans[0];
    cancelAnimationFrame(anim); pos = Math.round(pos) + wrapF(k - at()); draw();
    board();
  };
  start();
})();
