/* Tilly's Bus Stop: an addition and subtraction game for ages 6 to 8.
   Riders hop on and off Tilly the bus at each stop. The child moves the riders,
   then works out how many are on board. Later levels steam up the windows,
   so the child has to think instead of count, and the last level hides the change.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var el = GK.el;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LEVELS = [
    { key: 'on', label: '1 Hop on', rounds: 8, max: 10 },
    { key: 'off', label: '2 On and off', rounds: 8, max: 12 },
    { key: 'steam', label: '3 Steamy windows', rounds: 8, max: 20 },
    { key: 'mystery', label: '4 Mystery stops', rounds: 8, max: 20 },
  ];
  var STOPS = ['Pond', 'Bakery', 'Library', 'Park', 'School', 'Market', 'Farm', 'Zoo'];
  var KINDS = ['bunny', 'cat', 'bear', 'frog', 'chick', 'mouse'];
  var COLS = { bunny: '#f4d6e4', cat: '#f6b26b', bear: '#c79a6b', frog: '#8fd17a', chick: '#ffe066', mouse: '#c9ccd6' };
  var CAP = 20;

  var f, round, plan, busy, gen = 0, S = {}, uid = 0;
  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function R(a, b) { return GK.rand(a, b); }
  var MINUS = '\u2212';
  function pl(n) { return n === 1 ? '1 rider gets' : n + ' riders get'; }

  /* ---------- Art ---------- */
  function riderSVG(k) {
    var c = COLS[k], s = '#5a4636', top = '';
    if (k === 'bunny') top = '<ellipse cx="13" cy="9" rx="4.5" ry="10" fill="' + c + '" stroke="' + s + '" stroke-width="2"/><ellipse cx="27" cy="9" rx="4.5" ry="10" fill="' + c + '" stroke="' + s + '" stroke-width="2"/><ellipse cx="13" cy="10" rx="2" ry="6" fill="#f59ab8"/><ellipse cx="27" cy="10" rx="2" ry="6" fill="#f59ab8"/>';
    if (k === 'cat') top = '<path d="M7 18 L9 4 L18 12Z M33 18 L31 4 L22 12Z" fill="' + c + '" stroke="' + s + '" stroke-width="2" stroke-linejoin="round"/>';
    if (k === 'bear') top = '<circle cx="9" cy="13" r="6" fill="' + c + '" stroke="' + s + '" stroke-width="2"/><circle cx="31" cy="13" r="6" fill="' + c + '" stroke="' + s + '" stroke-width="2"/>';
    if (k === 'frog') top = '<circle cx="12" cy="12" r="7" fill="' + c + '" stroke="' + s + '" stroke-width="2"/><circle cx="28" cy="12" r="7" fill="' + c + '" stroke="' + s + '" stroke-width="2"/>';
    if (k === 'chick') top = '<path d="M18 9 Q20 0 23 9 Q25 3 26 10" fill="none" stroke="' + s + '" stroke-width="2" stroke-linecap="round"/>';
    if (k === 'mouse') top = '<circle cx="8" cy="12" r="8" fill="' + c + '" stroke="' + s + '" stroke-width="2"/><circle cx="32" cy="12" r="8" fill="' + c + '" stroke="' + s + '" stroke-width="2"/><circle cx="8" cy="12" r="4" fill="#f5a3bd"/><circle cx="32" cy="12" r="4" fill="#f5a3bd"/>';
    var ey = k === 'frog' ? 12 : 22;
    var mouth = k === 'chick' ? '<path d="M17 27 L23 27 L20 31Z" fill="#f28c28" stroke="#b5561a" stroke-width="1"/>' : '<path d="M16 28 Q20 32 24 28" fill="none" stroke="#3a2a20" stroke-width="2" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' + top + '<ellipse cx="20" cy="25" rx="14" ry="13" fill="' + c + '" stroke="' + s + '" stroke-width="2"/><circle cx="14.5" cy="' + ey + '" r="2.6" fill="#2a2020"/><circle cx="25.5" cy="' + ey + '" r="2.6" fill="#2a2020"/><circle cx="15.3" cy="' + (ey - 0.9) + '" r=".9" fill="#fff"/><circle cx="26.3" cy="' + (ey - 0.9) + '" r=".9" fill="#fff"/><circle cx="10" cy="28" r="2.6" fill="#ff9aa8" opacity=".7"/><circle cx="30" cy="28" r="2.6" fill="#ff9aa8" opacity=".7"/>' + mouth + '</svg>';
  }

  var BUS = '<svg class="gk-bs-body" viewBox="0 0 440 230" aria-hidden="true">' +
    '<ellipse cx="220" cy="214" rx="205" ry="10" fill="rgba(0,0,0,.18)"/>' +
    '<path d="M24 22 H372 Q420 22 424 70 L428 176 Q428 192 412 192 H24 Q10 192 10 178 V36 Q10 22 24 22Z" fill="#ffc93c" stroke="#8a5a10" stroke-width="5"/>' +
    '<path d="M14 150 H426" stroke="#f08a24" stroke-width="12"/><path d="M14 162 H426" stroke="#fff3c4" stroke-width="3"/>' +
    '<rect x="22" y="38" width="280" height="100" rx="12" fill="#bfe6ff" stroke="#8a5a10" stroke-width="4"/>' +
        '<rect x="308" y="38" width="44" height="146" rx="6" fill="#ffe28a" stroke="#8a5a10" stroke-width="4"/>' +
    '<rect x="314" y="46" width="32" height="56" rx="4" fill="#bfe6ff" stroke="#8a5a10" stroke-width="2.5"/><rect x="314" y="110" width="32" height="56" rx="4" fill="#bfe6ff" stroke="#8a5a10" stroke-width="2.5"/>' +
    '<path d="M360 38 H378 Q410 40 414 80 V100 H360Z" fill="#bfe6ff" stroke="#8a5a10" stroke-width="4"/>' +
    '<g class="gk-bs-eyes"><ellipse cx="376" cy="70" rx="9" ry="12" fill="#fff" stroke="#3a2a20" stroke-width="2.5"/><ellipse cx="398" cy="70" rx="8" ry="11" fill="#fff" stroke="#3a2a20" stroke-width="2.5"/><circle class="gk-bs-pupil" cx="379" cy="72" r="4.5" fill="#2a2020"/><circle class="gk-bs-pupil" cx="400" cy="72" r="4" fill="#2a2020"/></g>' +
    '<path class="gk-bs-smile" d="M372 124 Q392 142 414 122" fill="none" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="418" cy="160" r="8" fill="#fff6c4" stroke="#8a5a10" stroke-width="3"/><circle cx="374" cy="116" r="6" fill="#ff9a8a" opacity=".7"/>' +
    '<g class="gk-bs-wheel" style="transform-origin:96px 192px"><circle cx="96" cy="192" r="27" fill="#3a3a44"/><circle cx="96" cy="192" r="11" fill="#c9ccd6"/><circle cx="96" cy="192" r="4" fill="#7a7a88"/><circle cx="96" cy="176" r="3" fill="#7a7a88"/></g>' +
    '<g class="gk-bs-wheel" style="transform-origin:384px 192px"><circle cx="384" cy="192" r="27" fill="#3a3a44"/><circle cx="384" cy="192" r="11" fill="#c9ccd6"/><circle cx="384" cy="192" r="4" fill="#7a7a88"/><circle cx="384" cy="176" r="3" fill="#7a7a88"/></g>' +
    '</svg>';

  var BG = '<svg class="gk-bs-bg" viewBox="0 0 760 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gkBsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e6f6ff"/></linearGradient></defs><rect width="760" height="420" fill="url(#gkBsSky)"/><circle cx="660" cy="62" r="30" fill="#ffe27a"/><g fill="#fff"><ellipse cx="140" cy="60" rx="46" ry="16"/><ellipse cx="170" cy="50" rx="30" ry="16"/><ellipse cx="470" cy="84" rx="40" ry="13"/><ellipse cx="496" cy="76" rx="24" ry="12"/></g><path d="M0 230 Q120 170 240 214 Q360 160 480 210 Q600 168 760 206 V420 H0Z" fill="#9ad67e"/><g stroke="#6a4a30" stroke-width="3"><rect x="70" y="170" width="60" height="56" fill="#ff9a8a"/><path d="M62 172 L100 140 L138 172Z" fill="#c2541b"/><rect x="520" y="160" width="70" height="66" fill="#a7c7ff"/><path d="M512 162 L555 128 L598 162Z" fill="#2f5d8a"/><rect x="640" y="176" width="50" height="50" fill="#ffe28a"/><path d="M632 178 L665 150 L698 178Z" fill="#7bb661"/></g><g fill="#fff8e0" stroke="#6a4a30" stroke-width="2"><rect x="88" y="186" width="16" height="16"/><rect x="540" y="180" width="18" height="18"/><rect x="656" y="190" width="16" height="16"/></g><rect y="300" width="760" height="120" fill="#5b5e6e"/><path d="M0 362 H760" stroke="#fff" stroke-width="6" stroke-dasharray="40 30"/><rect y="290" width="760" height="14" fill="#c9c2b6"/></svg>';

  /* ---------- Plans ---------- */
  function makePlan() {
    var L = f.level, list = [], i;
    for (i = 0; i < 8; i++) {
      var p = { mode: L };
      if (L === 'on') { p.start = R(1, 6); p.on = R(1, Math.min(4, 10 - p.start)); p.off = 0; p.extra = R(1, 2); }
      else if (L === 'off') {
        if (i % 2) { p.start = R(4, 12); p.off = R(1, Math.min(5, p.start - 1)); p.on = 0; p.extra = 0; }
        else { p.start = R(3, 8); p.on = R(2, Math.min(4, 12 - p.start)); p.off = 0; p.extra = R(1, 2); }
      } else if (L === 'steam') { p.start = R(6, 14); p.off = R(1, 4); p.on = R(2, Math.min(5, 20 - p.start + p.off)); p.extra = 1; }
      else {
        if (i % 2) { p.start = R(4, 10); p.on = R(2, 6); p.off = 0; p.target = p.start + p.on; p.extra = R(2, 3); }
        else { p.start = R(9, 18); p.off = R(2, 7); p.on = 0; p.target = p.start - p.off; p.extra = 0; }
      }
      p.end = p.start + p.on - p.off;
      list.push(p);
    }
    return list;
  }
  function rider(fromBus) { var k = GK.pick(KINDS); return { id: ++uid, k: k, fromBus: fromBus }; }

  /* ---------- Scene ---------- */
  function route() {
    var d = el('div', { class: 'gk-bs-route', 'aria-hidden': 'true' });
    STOPS.forEach(function (n, i) {
      d.appendChild(el('span', { class: 'gk-bs-rs' + (i < round ? ' done' : '') + (i === round ? ' now' : '') }, [el('i'), el('b', { text: n })]));
    });
    return d;
  }
  function signText(p) {
    if (p.mode === 'mystery') return p.on ? ['Some riders get on.', 'Leave with ' + p.target + ' on board.'] : ['Some riders get off.', 'Leave with ' + p.target + ' on board.'];
    var t = [];
    if (p.off) t.push(p.off + ' get off');
    if (p.on) t.push(p.on + ' get on');
    if (p.mode === 'steam') t = [p.off + ' get off', 'then ' + p.on + ' get on'];
    return t;
  }
  function build() {
    var p = plan[round];
    S.p = p; S.phase = 'act'; busy = false;
    S.bus = []; S.curb = [];
    for (var i = 0; i < p.start; i++) S.bus.push(rider(true));
    for (i = 0; i < p.on + p.extra; i++) S.curb.push(rider(false));
    var w = el('div', { class: 'gk-bs-world' }); w.innerHTML = BG;
    w.appendChild(route());
    S.board = el('div', { class: 'gk-bs-board' });
    S.seats = el('div', { class: 'gk-bs-seats' });
    S.steam = el('div', { class: 'gk-bs-steam', 'aria-hidden': 'true' });
    S.door = el('button', { type: 'button', class: 'gk-bs-door', 'aria-label': 'Bus door: let one rider off' });
    S.door.addEventListener('click', function () { if (S.bus.length) hopOff(S.bus[S.bus.length - 1]); else f.say('The bus is empty!'); });
    S.busEl = el('div', { class: 'gk-bs-bus' + (p.mode === 'steam' || p.mode === 'mystery' ? ' steamy' : ' roomy') });
    S.busEl.innerHTML = BUS;
    S.busEl.appendChild(S.seats); S.busEl.appendChild(S.steam); S.busEl.appendChild(S.door);
    var sign = el('div', { class: 'gk-bs-sign' }, [el('div', { class: 'gk-bs-signtop', text: '🚏 ' + STOPS[round] + ' stop' })].concat(signText(p).map(function (t) { return el('div', { class: 'gk-bs-signline', text: t }); })));
    S.curbEl = el('div', { class: 'gk-bs-curb', 'aria-label': 'Riders at the stop' });
    var stop = el('div', { class: 'gk-bs-stop' }, [sign, S.curbEl]);
    var busWrap = el('div', { class: 'gk-bs-buswrap' }, [S.board, S.busEl]);
    S.scene = el('div', { class: 'gk-bs-scene' }, [busWrap, stop]);
    w.appendChild(S.scene);
    S.controls = el('div', { class: 'gk-bs-controls' });
    f.area.innerHTML = '';
    f.area.appendChild(w); f.area.appendChild(S.controls);
    S.world = w;
    render();
    actControls();
    if (!RM) { S.busEl.classList.add('arrive'); }
    f.progress(round, 8);
    var first = round === 0;
    if (p.mode === 'on') f.say(first ? 'Tilly the bus stops at the ' + STOPS[round] + '. ' + pl(p.on) + ' on. Drag riders onto the bus or tap them.' : pl(p.on) + ' on here. Help them hop on.');
    else if (p.mode === 'off') f.say(p.off ? pl(p.off) + ' off. Tap a rider on the bus, or tap the door.' : pl(p.on) + ' on. Help them hop on.');
    else if (p.mode === 'steam') f.say(first ? 'The windows are steamy! The board says ' + p.start + ' on board. Do what the sign says, then work out the total.' : p.start + ' on board. Follow the sign.');
    else f.say(first ? 'Mystery stop! Work out how many riders must ' + (p.on ? 'get on' : 'get off') + ' so the bus leaves with ' + p.target + '.' : (p.on ? 'Who gets on? ' : 'Who gets off? ') + p.start + ' now, ' + p.target + ' when we leave.');
  }
  function render() {
    var p = S.p, hide = p.mode === 'steam' || p.mode === 'mystery';
    S.board.innerHTML = '';
    S.board.appendChild(el('span', { text: hide ? (S.phase === 'act' ? 'Arrived with ' + p.start + ' on board' : '? on board') : S.bus.length + ' on board' }));
    S.seats.innerHTML = '';
    var cap = lv().max > 12 ? CAP : 12;
    for (var i = 0; i < cap; i++) {
      var r = S.bus[i];
      if (r) S.seats.appendChild(riderBtn(r, true));
      else S.seats.appendChild(el('span', { class: 'gk-bs-empty' }));
    }
    S.curbEl.innerHTML = '';
    S.curb.forEach(function (r) { S.curbEl.appendChild(riderBtn(r, false)); });
    if (!S.curb.length) S.curbEl.appendChild(el('span', { class: 'gk-bs-curbnote', text: 'Riders who get off wait here.' }));
  }
  function riderBtn(r, onBus) {
    var b = el('button', { type: 'button', class: 'gk-bs-r k-' + r.k, 'data-id': r.id, 'aria-label': r.k + (onBus ? ' on the bus. Tap to get off' : ' at the stop. Tap to get on'), html: riderSVG(r.k) });
    b.addEventListener('pointerdown', function (e) { if (S.phase !== 'act' || busy) return; dragStart(e, r, onBus, b); });
    b.addEventListener('click', function () { if (S.dragged || S.phase !== 'act' || busy) return; if (onBus) hopOff(r); else hopOn(r); });
    return b;
  }
  function find(id) { return S.world && S.world.querySelector('[data-id="' + id + '"]'); }
  function fly(r, from, cb) {
    var to = find(r.id);
    if (!to || !from || RM || !to.animate) { cb && cb(); return; }
    var a = from, b = to.getBoundingClientRect();
    var g = el('div', { class: 'gk-bs-fly', html: riderSVG(r.k) });
    g.style.left = a.left + 'px'; g.style.top = a.top + 'px'; g.style.width = a.width + 'px'; g.style.height = a.height + 'px';
    document.body.appendChild(g); to.style.visibility = 'hidden';
    var dx = b.left - a.left, dy = b.top - a.top, sc = b.width / a.width;
    var an = g.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: 'translate(' + dx / 2 + 'px,' + (Math.min(0, dy) / 2 - 60) + 'px) scale(' + (1 + sc) / 2 * 1.15 + ') rotate(-10deg)' },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')' },
    ], { duration: 460, easing: 'ease-in-out' });
    an.onfinish = function () { g.remove(); to.style.visibility = ''; to.classList.add('land'); cb && cb(); };
  }
  function squash() { S.busEl.classList.remove('boing'); void S.busEl.offsetWidth; S.busEl.classList.add('boing'); }
  function hopOn(r) {
    if (S.bus.length >= (lv().max > 12 ? CAP : 12)) { f.say('The bus is full!'); return; }
    var src = find(r.id), rect = src && src.getBoundingClientRect();
    S.curb.splice(S.curb.indexOf(r), 1); S.bus.push(r);
    render(); GK.sfx.pop(); GK.sfx.count(S.bus.length); squash();
    fly(r, rect);
    tally();
  }
  function hopOff(r) {
    var src = find(r.id), rect = src && src.getBoundingClientRect();
    S.bus.splice(S.bus.indexOf(r), 1); S.curb.push(r);
    render(); GK.sfx.flip(); squash();
    fly(r, rect);
    tally();
  }
  function counts() {
    var ons = S.bus.filter(function (r) { return !r.fromBus; }).length, offs = S.curb.filter(function (r) { return r.fromBus; }).length;
    return { ons: ons, offs: offs };
  }
  function tally() {
    var p = S.p, c = counts();
    if (p.mode === 'mystery' || p.mode === 'steam') { f.say(c.offs + ' off, ' + c.ons + ' on so far.'); return; }
    f.say(S.bus.length + ' on board now.');
  }
  function dragStart(e, r, onBus, btn) {
    S.dragged = false;
    var sx = e.clientX, sy = e.clientY, ghost = null, r0 = btn.getBoundingClientRect();
    function mv(ev) {
      if (!ghost && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) {
        ghost = el('div', { class: 'gk-bs-fly drag', html: riderSVG(r.k) });
        ghost.style.width = Math.max(44, r0.width) + 'px'; ghost.style.height = Math.max(44, r0.height) + 'px';
        document.body.appendChild(ghost); btn.classList.add('lift'); S.dragged = true;
      }
      if (ghost) { ghost.style.left = (ev.clientX - 22) + 'px'; ghost.style.top = (ev.clientY - 22) + 'px'; ev.preventDefault(); }
    }
    function up(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!ghost) return;
      ghost.remove(); btn.classList.remove('lift');
      setTimeout(function () { S.dragged = false; }, 60);
      var tgt = onBus ? S.curbEl : S.busEl, b = tgt.getBoundingClientRect();
      if (ev.clientX >= b.left - 10 && ev.clientX <= b.right + 10 && ev.clientY >= b.top - 20 && ev.clientY <= b.bottom + 10) {
        if (onBus) hopOff(r); else hopOn(r);
      }
    }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }

  /* ---------- Controls ---------- */
  function actControls() {
    S.controls.innerHTML = '';
    var reset = el('button', { type: 'button', class: 'gk-tool', text: '↺ Start this stop over' });
    reset.addEventListener('click', function () {
      if (busy) return;
      var all = S.bus.concat(S.curb);
      S.bus = all.filter(function (r) { return r.fromBus; }); S.curb = all.filter(function (r) { return !r.fromBus; });
      render(); GK.sfx.flip(); f.say('Back to the start of this stop.');
    });
    var go = el('button', { type: 'button', class: 'gk-big', text: 'Close the doors 🚌' });
    go.addEventListener('click', closeDoors);
    S.controls.appendChild(reset); S.controls.appendChild(go);
  }
  function busDo(c) { S.busEl.classList.remove('happy', 'hmm'); void S.busEl.offsetWidth; S.busEl.classList.add(c); }
  function closeDoors() {
    if (busy || S.phase !== 'act') return;
    var p = S.p, c = counts();
    if (p.mode === 'mystery') {
      if (S.bus.length === p.target) {
        busy = true; GK.good(S.busEl); busDo('happy');
        var n = p.on ? c.ons : c.offs;
        S.log.push(p.start + (p.on ? ' + ' : ' ' + MINUS + ' ') + n + ' = ' + p.target);
        showTicket(p.start + (p.on ? ' + ' : ' ' + MINUS + ' ') + n + ' = ' + p.target, 'Yes! ' + n + ' riders got ' + (p.on ? 'on' : 'off') + '. ' + p.start + (p.on ? ' plus ' : ' take away ') + n + ' makes ' + p.target + '.');
        later(drive, 1500);
      } else {
        GK.bad(); busDo('hmm');
        S.board.innerHTML = ''; S.board.appendChild(el('span', { class: 'peek', text: S.bus.length + ' on board' }));
        f.say('Tilly peeks: ' + S.bus.length + ' on board, but we need ' + p.target + '. ' + (S.bus.length > p.target ? 'Too many. Let some off.' : 'Too few. Let some on.'), 'bad');
        later(function () { if (S.phase === 'act') render(); }, 2200);
      }
      return;
    }
    var msg = '';
    if (c.offs !== p.off) msg = c.offs + ' got off, but the sign says ' + (p.off || 'no one') + (p.off ? ' get off.' : ' gets off.');
    else if (c.ons !== p.on) msg = c.ons + ' got on, but the sign says ' + p.on + ' get on.';
    if (msg) { GK.bad(); busDo('hmm'); f.say(msg + ' Fix it, then close the doors.', 'bad'); return; }
    GK.sfx.match(); busDo('happy');
    S.phase = 'ask'; render(); askControls();
    var hide = p.mode === 'steam';
    f.say(hide ? 'Doors closed. The windows are too steamy to count. How many are on board now?' : 'Doors closed! How many riders are on board now? Tap the number.');
  }
  function askControls() {
    var max = lv().max;
    S.controls.innerHTML = '';
    var pad = el('div', { class: 'gk-bs-pad', role: 'group', 'aria-label': 'Pick how many riders are on board' });
    for (var n = 0; n <= max; n++) (function (n) {
      var b = el('button', { type: 'button', class: 'gk-bs-num', text: String(n) });
      b.addEventListener('click', function () { answer(n, b); });
      pad.appendChild(b);
    })(n);
    S.controls.appendChild(el('div', { class: 'gk-bs-ticketmachine' }, [el('div', { class: 'gk-bs-tmtop', text: '🎫 Ticket machine: how many on board?' }), pad]));
  }
  function eq(p) {
    if (p.mode === 'steam') return p.start + ' ' + MINUS + ' ' + p.off + ' + ' + p.on + ' = ' + p.end;
    return p.start + (p.on ? ' + ' + p.on : ' ' + MINUS + ' ' + p.off) + ' = ' + p.end;
  }
  function answer(n, b) {
    if (busy || S.phase !== 'ask') return;
    var p = S.p;
    if (n === p.end) {
      busy = true; GK.good(b); busDo('happy'); GK.flash(b, true);
      S.phase = 'done'; render();
      S.board.innerHTML = ''; S.board.appendChild(el('span', { class: 'peek', text: p.end + ' on board' }));
      showTicket(eq(p), 'Right! ' + eq(p).replace(MINUS, 'minus') + '.'); S.log.push(eq(p));
      later(drive, 1500);
    } else {
      GK.bad(); busDo('hmm'); GK.flash(b, false);
      var h;
      if (p.mode === 'steam') h = 'Start with ' + p.start + '. Take away ' + p.off + ' to get ' + (p.start - p.off) + ', then add ' + p.on + '.';
      else if (p.on) h = 'Count on from ' + p.start + ': ' + seq(p.start + 1, p.start + Math.min(p.on, 2)).join(', ') + (p.on > 2 ? '...' : '') + ' One number for each rider who got on.';
      else h = 'Count back from ' + p.start + ': ' + seq2(p.start - 1, p.start - Math.min(p.off, 2)).join(', ') + (p.off > 2 ? '...' : '') + ' One number for each rider who got off.';
      f.say((n > p.end ? 'Too many. ' : 'Too few. ') + h, 'bad');
    }
  }
  function seq(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  function seq2(a, b) { var o = []; for (var i = a; i >= b; i--) o.push(i); return o; }
  function showTicket(text, say) {
    var t = el('div', { class: 'gk-bs-ticket', text: text });
    S.world.appendChild(t);
    f.say(say, 'good');
  }
  function drive() {
    GK.sfx.vroom();
    var rs = S.world.querySelectorAll('.gk-bs-rs')[round]; if (rs) { rs.classList.add('done', 'pop'); }
    S.curbEl.querySelectorAll('.gk-bs-r').forEach(function (x) { x.classList.add('wave'); });
    if (!RM) S.busEl.classList.add('leave');
    later(next, RM ? 300 : 1000);
  }
  function next() {
    round++;
    if (round >= 8) {
      var txt = { on: 'Every stop, you counted on to find the new total.', off: 'On and off, plus and minus. Tilly\'s riders all got home!', steam: 'Steamy windows could not stop you. You did take away and add in your head.', mystery: 'Eight mystery stops solved. You found the missing numbers!' }[f.level];
      GK.finish(f, { title: 'Tilly reached the Zoo!', text: txt, sheet: root.dataset.sheet, onReplay: start });
      var end = f.area.querySelector('.gk-end');
      if (end) {
        var trip = el('div', { class: 'gk-bs-trip', 'aria-hidden': 'true' });
        var mini = el('div', { class: 'gk-bs-mini', html: BUS });
        var line = el('div', { class: 'gk-bs-tickets' });
        (S.log || []).forEach(function (t) { line.appendChild(el('span', { text: t })); });
        trip.appendChild(mini); trip.appendChild(line);
        end.insertBefore(trip, end.children[1]);
      }
      return;
    }
    build();
  }
  function start() { gen++; round = 0; busy = false; S.log = []; plan = makePlan(); build(); }

  GK.solve = function () {
    if (busy || !S.busEl || !document.body.contains(S.busEl)) return;
    var p = S.p;
    if (S.phase === 'act') {
      var all = S.bus.concat(S.curb);
      var stay = all.filter(function (r) { return r.fromBus; }), fresh = all.filter(function (r) { return !r.fromBus; });
      var offN = p.mode === 'mystery' ? (p.on ? 0 : p.start - p.target) : p.off, onN = p.mode === 'mystery' ? (p.on ? p.target - p.start : 0) : p.on;
      S.bus = stay.slice(offN).concat(fresh.slice(0, onN));
      S.curb = stay.slice(0, offN).concat(fresh.slice(onN));
      render(); closeDoors(); return;
    }
    if (S.phase === 'ask') { var b = S.controls.querySelectorAll('.gk-bs-num')[p.end]; answer(p.end, b); }
  };

  f = GK.frame({ root: root, rounds: 8, levels: LEVELS, onLevel: start });
  start();
})();
