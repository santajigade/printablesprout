/* Train Timetable: an elapsed time game for ages 9 to 10.
   Hop along a time number line to drive Rosie the fox's train, read a timetable
   and work out trip times, arrival times and waits between trains.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var ROUNDS = 8;
  var LEVELS = [
    { key: 'howlong', label: '1 How long?' },
    { key: 'arrive', label: '2 When will it arrive?' },
    { key: 'table', label: '3 Read the timetable' },
    { key: 'change', label: '4 Change trains' },
  ];
  var HOPS = [{ m: 60, t: '+1 h' }, { m: 30, t: '+30 min' }, { m: 10, t: '+10 min' }, { m: 5, t: '+5 min' }];
  var TRAINS = [{ n: 'Red Robin', c: '#e2574c' }, { n: 'Blue Heron', c: '#3e7cc0' }, { n: 'Green Gecko', c: '#3fae7a' }, { n: 'Sunny Bee', c: '#e9a521' }, { n: 'Plum Owl', c: '#8e6cc8' }];
  var NS = 'http://www.w3.org/2000/svg';
  var f, done, task, busy = false, phase = '', scene, line, hops = [], misses = 0, ghost = null, idle = null;

  function R(a, b) { return GK.rand(a, b); }
  function q(s) { return f.area.querySelector(s); }
  function fmt(m) { m = ((m % 1440) + 1440) % 1440; var h = Math.floor(m / 60) % 12; if (h === 0) h = 12; var mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function dur(m) { var h = Math.floor(m / 60), mm = m % 60; return (h ? h + ' h' : '') + (h && mm ? ' ' : '') + (mm || !h ? mm + ' min' : ''); }
  function sayDur(m) { var h = Math.floor(m / 60), mm = m % 60; return (h ? h + (h === 1 ? ' hour' : ' hours') : '') + (h && mm ? ' and ' : '') + (mm || !h ? mm + ' minutes' : ''); }
  function svgEl(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function hopped() { return hops.reduce(function (s, h) { return s + h; }, 0); }

  /* ---------- Scene: hills, track, two stations and Rosie's train ---------- */
  function sceneSvg() {
    var tickets = '';
    for (var i = 0; i < ROUNDS; i++) tickets += '<g class="gk-tt-ticket" data-i="' + i + '" transform="translate(' + (18 + i * 40) + ' 14)"><rect width="34" height="22" rx="4" fill="#fff8e1" stroke="#c98a3a" stroke-width="2"/><circle class="gk-tt-punch" cx="17" cy="11" r="6" fill="#e2574c"/></g>';
    return '<svg class="gk-tt-scene" viewBox="0 0 800 300" role="img" aria-label="Rosie the fox drives a train from Hill Town station to Sea View station">' +
      '<defs><linearGradient id="ttSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3fb"/><stop offset="1" stop-color="#fdf3e0"/></linearGradient></defs>' +
      '<rect width="800" height="300" fill="url(#ttSky)"/>' +
      '<path d="M0 170 L90 96 L170 160 L280 70 L400 166 L520 88 L640 160 L730 104 L800 150 V300 H0Z" fill="#a9c9e6"/>' +
      '<path d="M262 84 L280 70 L298 84 L288 82 L280 90 L272 82Z M506 100 L520 88 L534 100 L526 98 L520 104 L514 98Z" fill="#fff"/>' +
      '<path d="M0 200 Q200 170 400 196 T800 190 V300 H0Z" fill="#9fd28a"/>' +
      '<path d="M0 236 Q240 216 520 236 T800 230 V300 H0Z" fill="#7fbf6a"/>' +
      '<g fill="#5c9a3e"><circle cx="210" cy="196" r="16"/><circle cx="228" cy="200" r="12"/><circle cx="590" cy="198" r="15"/><circle cx="350" cy="250" r="12"/></g>' +
      '<rect x="40" y="226" width="720" height="8" fill="#8a6a4a"/>' +
      (function () { var s = ''; for (var x = 44; x < 760; x += 22) s += '<rect x="' + x + '" y="222" width="10" height="16" rx="2" fill="#b08a64"/>'; return s; })() +
      '<rect x="40" y="220" width="720" height="4" fill="#666"/>' +
      station(70, 'Hill Town', 'dep') + station(730, 'Sea View', 'arr') +
      '<g class="gk-tt-junction" style="display:none"><rect x="372" y="186" width="56" height="34" rx="4" fill="#f6e1c4" stroke="#8a5a33" stroke-width="3"/><path d="M366 188 L400 166 L434 188Z" fill="#7aa35a" stroke="#4a6a33" stroke-width="3"/><rect x="352" y="146" width="96" height="20" rx="6" fill="#fff" stroke="#8a5a33" stroke-width="2"/><text x="400" y="161" text-anchor="middle" font-size="13" font-weight="800" fill="#7a4a20">Maple Junction</text></g>' +
      '<g class="gk-tt-trainpos"><g class="gk-tt-train">' +
        '<g class="gk-tt-steam"></g>' +
        '<rect x="-112" y="184" width="50" height="32" rx="6" fill="#f2a541" stroke="#333" stroke-width="3"/><rect x="-104" y="190" width="34" height="12" rx="3" fill="#dff3ff" stroke="#333" stroke-width="2"/>' +
        '<rect x="-58" y="184" width="50" height="32" rx="6" fill="#4a9fd8" stroke="#333" stroke-width="3"/><rect x="-50" y="190" width="34" height="12" rx="3" fill="#dff3ff" stroke="#333" stroke-width="2"/>' +
        '<rect class="gk-tt-engine" x="-4" y="178" width="70" height="38" rx="8" fill="#e2574c" stroke="#333" stroke-width="3"/>' +
        '<rect x="-2" y="160" width="34" height="26" rx="5" fill="#e2574c" stroke="#333" stroke-width="3"/><rect x="-6" y="154" width="42" height="8" rx="3" fill="#7a3a2a"/>' +
        '<rect x="44" y="162" width="12" height="18" rx="3" fill="#555" stroke="#333" stroke-width="2"/><path d="M66 200 L80 214 L66 214Z" fill="#999" stroke="#333" stroke-width="2"/>' +
        '<g class="gk-tt-fox"><path d="M4 168 L8 150 L16 162 Z M28 168 L24 150 L16 162 Z" fill="#e8772e" stroke="#7a3a14" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="16" cy="172" r="11" fill="#e8772e" stroke="#7a3a14" stroke-width="2"/><path d="M8 176 Q16 186 24 176 Q16 180 8 176Z" fill="#fff"/>' +
          '<g class="gk-tt-eyes"><circle cx="12" cy="170" r="2" fill="#222"/><circle cx="20" cy="170" r="2" fill="#222"/></g><circle cx="16" cy="176" r="1.8" fill="#222"/>' +
          '<rect x="4" y="156" width="24" height="7" rx="3" fill="#2f5d8a"/><rect x="2" y="161" width="16" height="3" rx="1.5" fill="#1f3d5a"/></g>' +
        '<g fill="#444" stroke="#222" stroke-width="2"><circle class="gk-tt-wheel" cx="-98" cy="218" r="7"/><circle class="gk-tt-wheel" cx="-74" cy="218" r="7"/><circle class="gk-tt-wheel" cx="-44" cy="218" r="7"/><circle class="gk-tt-wheel" cx="-20" cy="218" r="7"/><circle class="gk-tt-wheel" cx="12" cy="216" r="10"/><circle class="gk-tt-wheel" cx="46" cy="216" r="10"/></g>' +
      '</g></g>' +
      '<g>' + tickets + '</g></svg>';
  }
  function station(x, name, key) {
    return '<g class="gk-tt-st gk-tt-' + key + '">' +
      '<rect x="' + (x - 40) + '" y="176" width="80" height="44" rx="4" fill="#f6e1c4" stroke="#8a5a33" stroke-width="3"/>' +
      '<path d="M' + (x - 50) + ' 178 L' + x + ' 146 L' + (x + 50) + ' 178Z" fill="#c2541b" stroke="#7a3a14" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="' + (x - 12) + '" y="194" width="24" height="26" rx="3" fill="#8a5a33"/>' +
      '<rect x="' + (x - 46) + '" y="226" width="92" height="20" rx="5" fill="#fff" stroke="#8a5a33" stroke-width="2"/>' +
      '<text x="' + x + '" y="241" text-anchor="middle" font-size="14" font-weight="800" fill="#7a4a20">' + name + '</text>' +
      clock(x, 112, key) + '</g>';
  }
  function clock(x, y, key) {
    var ticks = '';
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; ticks += '<path d="M' + (x + Math.sin(a) * 24).toFixed(1) + ' ' + (y - Math.cos(a) * 24).toFixed(1) + ' L' + (x + Math.sin(a) * 28).toFixed(1) + ' ' + (y - Math.cos(a) * 28).toFixed(1) + '" stroke="#333" stroke-width="' + (i % 3 ? 1.5 : 3) + '"/>'; }
    return '<g class="gk-tt-clock" data-k="' + key + '"><path d="M' + x + ' ' + (y + 32) + ' V146" stroke="#8a5a33" stroke-width="4"/><circle cx="' + x + '" cy="' + y + '" r="32" fill="#fff" stroke="#2f5d8a" stroke-width="5"/>' + ticks +
      '<path class="gk-tt-hh" d="M' + x + ' ' + y + ' V' + (y - 15) + '" stroke="#222" stroke-width="5" stroke-linecap="round" style="transform-origin:' + x + 'px ' + y + 'px"/>' +
      '<path class="gk-tt-mh" d="M' + x + ' ' + y + ' V' + (y - 24) + '" stroke="#c2541b" stroke-width="3" stroke-linecap="round" style="transform-origin:' + x + 'px ' + y + 'px"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="#222"/>' +
      '<g class="gk-tt-qm"><circle cx="' + x + '" cy="' + y + '" r="30" fill="#fff"/><text x="' + x + '" y="' + (y + 13) + '" text-anchor="middle" font-size="38" font-weight="800" fill="#2f5d8a">?</text></g>' +
      '<rect x="' + (x - 34) + '" y="' + (y - 64) + '" width="68" height="24" rx="8" fill="#2f5d8a"/><text class="gk-tt-dig" x="' + x + '" y="' + (y - 46) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#fff"></text></g>';
  }
  function setClock(key, m, hidden) {
    var g = scene.querySelector('.gk-tt-clock[data-k="' + key + '"]');
    var mm = ((m % 720) + 720) % 720;
    g.querySelector('.gk-tt-hh').style.transform = 'rotate(' + (mm / 2) + 'deg)';
    g.querySelector('.gk-tt-mh').style.transform = 'rotate(' + ((m % 60) * 6) + 'deg)';
    g.querySelector('.gk-tt-qm').style.display = hidden ? '' : 'none';
    g.querySelector('.gk-tt-dig').textContent = hidden ? '?' : fmt(m);
  }
  function trainAt(frac) { scene.querySelector('.gk-tt-trainpos').style.transform = 'translateX(' + (110 + frac * 540) + 'px)'; }
  function fox(cls) { var t = scene.querySelector('.gk-tt-train'); t.classList.remove('cheer', 'puzzle', 'chug'); void t.getBoundingClientRect(); t.classList.add(cls); }
  function puff() {
    var s = scene.querySelector('.gk-tt-steam'), c = svgEl('circle', { class: 'gk-tt-puff', cx: 50, cy: 156, r: 9, fill: '#fff' });
    s.appendChild(c); setTimeout(function () { c.remove(); }, 1100);
  }
  function poke() {
    clearTimeout(idle);
    var t = scene && scene.querySelector('.gk-tt-train'); if (t) t.classList.remove('nap');
    idle = setTimeout(function () { var t2 = scene && scene.querySelector('.gk-tt-train'); if (t2 && phase !== 'end') { t2.classList.add('nap'); f.say('Rosie is resting her eyes. Make a move to wake her!'); } }, 25000);
  }

  /* ---------- The time number line ---------- */
  function drawLine() {
    var a = task.lineFrom, b = task.lineTo, W = 720, x0 = 40, s = W / (b - a);
    function X(m) { return x0 + (m - a) * s; }
    task.X = X;
    var g = '';
    g += '<rect x="0" y="0" width="800" height="150" rx="18" fill="#fffaf0"/>';
    g += '<path d="M' + x0 + ' 96 H' + (x0 + W) + '" stroke="#5a4a3a" stroke-width="4" stroke-linecap="round"/>';
    for (var m = a; m <= b; m += 5) {
      var big = m % 60 === 0, mid = m % 30 === 0, tall = big ? 16 : mid ? 11 : 6;
      g += '<path d="M' + X(m).toFixed(1) + ' ' + (96 - tall) + ' V' + (96 + tall) + '" stroke="#5a4a3a" stroke-width="' + (big ? 3 : 1.5) + '"/>';
      if (big) g += '<text x="' + X(m).toFixed(1) + '" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#5a4a3a">' + fmt(m) + '</text>';
      else if (mid && s * 30 > 60) g += '<text x="' + X(m).toFixed(1) + '" y="128" text-anchor="middle" font-size="13" fill="#8a7a6a">' + fmt(m) + '</text>';
    }
    (task.flags || []).forEach(function (fl) {
      fl = { m: fl.m, t: fl.t, c: fl.c, left: X(fl.m) > 690 ? true : X(fl.m) < 110 ? false : fl.left };
      g += '<g transform="translate(' + X(fl.m).toFixed(1) + ' 96)"><path d="M0 0 V-50" stroke="' + fl.c + '" stroke-width="3"/><path d="M0 -50 h' + (fl.left ? -68 : 68) + ' v24 h' + (fl.left ? 68 : -68) + 'z" fill="' + fl.c + '"/>' +
        '<text x="' + (fl.left ? -34 : 34) + '" y="-32" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">' + fl.t + '</text></g>';
    });
    g += '<g class="gk-tt-arcs"></g>';
    g += '<g class="gk-tt-marker" style="transform:translateX(' + X(task.from).toFixed(1) + 'px)"><circle cx="0" cy="96" r="10" fill="#e2574c" stroke="#fff" stroke-width="3"/></g>';
    line.innerHTML = g;
  }
  function drawHops() {
    var g = line.querySelector('.gk-tt-arcs'), X = task.X, at = task.from, s = '';
    hops.forEach(function (h, i) {
      var x1 = X(at), x2 = X(at + h), mx = (x1 + x2) / 2, top = 96 - Math.min(70, 18 + (x2 - x1) * 0.35);
      s += '<path class="gk-tt-arc' + (i === hops.length - 1 ? ' new' : '') + '" d="M' + x1.toFixed(1) + ' 92 Q' + mx.toFixed(1) + ' ' + top.toFixed(1) + ' ' + x2.toFixed(1) + ' 92" fill="none" stroke="' + (h === 60 ? '#2f5d8a' : h === 30 ? '#3fae7a' : h === 10 ? '#e9a521' : '#d6457a') + '" stroke-width="4" stroke-linecap="round"/>';
      if (x2 - x1 > 34) s += '<text x="' + mx.toFixed(1) + '" y="' + (top / 2 + 46).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#5a4a3a">' + (h === 60 ? '1 h' : h) + '</text>';
      at += h;
    });
    g.innerHTML = s;
    line.querySelector('.gk-tt-marker').style.transform = 'translateX(' + X(at).toFixed(1) + 'px)';
    var t = q('.gk-tt-count');
    if (t) t.textContent = 'Hops so far: ' + (hops.length ? dur(hopped()) : '0 min') + (task.goalDur ? '  (trip: ' + dur(task.goalDur) + ')' : '');
  }

  /* ---------- Making each round ---------- */
  function pickStart(step) { return R(6 * 60 / step, 14 * 60 / step) * step; }
  function makeTask() {
    var L = f.level, t = {};
    if (L === 'howlong') {
      var easy = done < 3, step = easy ? 30 : 5;
      t.from = pickStart(easy ? 30 : 5);
      t.len = easy ? R(1, 6) * 30 : R(3, 39) * 5;
      if (!easy && done >= 5) { t.from = R(10, 11) * 60 + R(6, 11) * 5; t.len = R(9, 30) * 5; } // cross noon
      t.to = t.from + t.len;
      t.target = t.to; t.question = 'The train leaves Hill Town at ' + fmt(t.from) + ' and gets to Sea View at ' + fmt(t.to) + '. How long is the trip?';
      t.flags = [{ m: t.from, t: fmt(t.from), c: '#3fae7a', left: true }, { m: t.to, t: fmt(t.to), c: '#2f5d8a' }];
      t.choose = 'dur'; t.steps = ['hop', 'choose']; void step;
    } else if (L === 'arrive') {
      t.from = pickStart(5); t.len = R(4, 33) * 5;
      if (done >= 4 && Math.random() < 0.5) { t.from = R(11 * 12 - 6, 11 * 12 + 11) * 5; }
      t.to = t.from + t.len; t.goalDur = t.len; t.target = t.to;
      t.question = 'The train leaves at ' + fmt(t.from) + '. The trip takes ' + dur(t.len) + '. What time will it get to Sea View?';
      t.flags = [{ m: t.from, t: fmt(t.from), c: '#3fae7a', left: true }];
      t.choose = 'time'; t.hideArr = true; t.steps = ['hop', 'choose'];
    } else if (L === 'table') {
      var first = R(8, 12) * 60 + R(0, 3) * 15, rows = [], at = first;
      var tr = GK.shuffle(TRAINS).slice(0, 4);
      for (var i = 0; i < 4; i++) {
        var len = R(7, 30) * 5;
        rows.push({ n: tr[i].n, c: tr[i].c, dep: at, arr: at + len });
        at += R(4, 9) * 5 + (i === 1 ? 20 : 0);
      }
      // a slow train can arrive after a later fast one, so read both columns
      t.rows = rows;
      if (done % 2 === 0) {
        var k = R(1, 3), dl = rows[k].arr + R(0, 2) * 5;
        var ok = rows.filter(function (r) { return r.arr <= dl; });
        var pick = ok.reduce(function (b, r) { return r.dep > b.dep ? r : b; });
        t.rowAns = pick; t.ask = 'You must be at Sea View by ' + fmt(dl) + '. Which is the LATEST train you can take and still be on time?';
        t.rowHint = 'Look at the Arrives column first. Which trains get there at ' + fmt(dl) + ' or earlier? Of those, pick the one that leaves last.';
      } else {
        var kk = R(0, 2), reach = rows[kk].dep + R(1, 4) * 5;
        if (reach >= rows[kk + 1].dep) reach = rows[kk + 1].dep - 5;
        t.rowAns = rows[kk + 1]; t.ask = 'You get to the Hill Town platform at ' + fmt(reach) + '. Which is the NEXT train you can catch?';
        t.rowHint = 'Look at the Leaves column. Find the first time that is later than ' + fmt(reach) + '.';
      }
      t.steps = ['row', 'hop', 'choose']; t.choose = 'dur';
    } else { // change trains
      var d1 = pickStart(5), l1 = R(5, 15) * 5, wait = R(1, 7) * 5, l2 = R(5, 15) * 5;
      if (done >= 4 && Math.random() < 0.6) d1 = R(10 * 12 + 6, 11 * 12 + 4) * 5;
      t.from = d1; t.a1 = d1 + l1; t.d2 = t.a1 + wait; t.to = t.d2 + l2; t.wait = wait; t.len = t.to - t.from; t.target = t.to;
      t.question = 'Leave Hill Town at ' + fmt(t.from) + ', reach Maple Junction at ' + fmt(t.a1) + ', change trains, leave again at ' + fmt(t.d2) + ' and reach Sea View at ' + fmt(t.to) + '. How long is the whole journey?';
      t.flags = [{ m: t.from, t: fmt(t.from), c: '#3fae7a', left: true }, { m: t.a1, t: fmt(t.a1), c: '#e9a521', left: true }, { m: t.d2, t: fmt(t.d2), c: '#8e6cc8' }, { m: t.to, t: fmt(t.to), c: '#2f5d8a' }];
      t.choose = 'dur'; t.steps = ['hop', 'choose', 'wait'];
    }
    return t;
  }
  function fromRow(t, r) {
    t.from = r.dep; t.to = r.arr; t.len = r.arr - r.dep; t.target = t.to;
    t.question = 'The ' + r.n + ' leaves at ' + fmt(r.dep) + ' and arrives at ' + fmt(r.arr) + '. Hop to find how long the trip is.';
    t.flags = [{ m: t.from, t: fmt(t.from), c: '#3fae7a', left: true }, { m: t.to, t: fmt(t.to), c: '#2f5d8a' }];
  }

  /* ---------- Round flow ---------- */
  function newRound() {
    task = makeTask(); hops = []; misses = 0; busy = false; task.stepI = 0;
    scene.querySelector('.gk-tt-junction').style.display = f.level === 'change' ? '' : 'none';
    trainAt(0); fox('chug');
    var tb = q('.gk-tt-table'); tb.innerHTML = ''; tb.style.display = 'none';
    q('.gk-tt-pick').innerHTML = '';
    poke();
    nextStep();
  }
  function nextStep() {
    phase = task.steps[task.stepI];
    var card = q('.gk-tt-task'), chips = q('.gk-tt-chips'), pickEl = q('.gk-tt-pick');
    line.style.display = 'none'; chips.style.display = 'none'; q('.gk-tt-count').style.display = 'none'; pickEl.innerHTML = '';
    if (phase === 'row') {
      setClock('dep', task.rows[0].dep, true); setClock('arr', task.rows[0].arr, true);
      card.textContent = task.ask;
      var tb = q('.gk-tt-table'); tb.style.display = '';
      var tbl = GK.el('div', { class: 'gk-tt-board', role: 'group', 'aria-label': 'Timetable' });
      tbl.appendChild(GK.el('div', { class: 'gk-tt-head' }, [GK.el('span', { text: 'Train' }), GK.el('span', { text: 'Leaves Hill Town' }), GK.el('span', { text: 'Arrives Sea View' })]));
      task.rows.forEach(function (r) {
        var b = GK.el('button', { type: 'button', class: 'gk-tt-row' }, [GK.el('span', { class: 'gk-tt-tn' }, [GK.el('i', { style: 'background:' + r.c }), r.n]), GK.el('span', { text: fmt(r.dep) }), GK.el('span', { text: fmt(r.arr) })]);
        b.addEventListener('click', function () { pickRow(r, b); });
        r.btn = b; tbl.appendChild(b);
      });
      tb.appendChild(tbl);
      f.say(task.stepI === 0 && done === 0 ? 'Read the timetable like a station master. Tap the train you need.' : 'Tap a train on the timetable.');
      return;
    }
    if (phase === 'hop') {
      q('.gk-tt-table').style.display = 'none';
      var span0 = Math.floor(task.from / 60) * 60, span1 = Math.ceil(task.target / 60) * 60;
      if (span1 - span0 < 120) span1 = span0 + 120;
      task.lineFrom = span0; task.lineTo = span1;
      if (f.level === 'arrive') task.flags = [{ m: task.from, t: fmt(task.from), c: '#3fae7a', left: true }];
      setClock('dep', task.from, false); setClock('arr', task.to, !!task.hideArr);
      card.textContent = task.question;
      line.style.display = ''; chips.style.display = ''; q('.gk-tt-count').style.display = '';
      drawLine(); drawHops();
      chips.querySelectorAll('.gk-tt-chip').forEach(function (c) { c.style.display = (f.level === 'howlong' && done < 3 && +c.dataset.m < 30) ? 'none' : ''; });
      f.say(done === 0 && task.stepI === 0 ? 'Tap or drag the hop cards onto the time line. Each hop moves the train. Big hops first, then small ones!' : 'Hop from ' + fmt(task.from) + (task.hideArr ? ' for ' + dur(task.len) + '.' : ' to ' + fmt(task.target) + '.'));
      return;
    }
    // choose: a duration, an arrival time or the wait
    var opts, right, label;
    if (phase === 'wait') {
      right = task.wait; card.textContent = 'You got to Maple Junction at ' + fmt(task.a1) + ' and the next train left at ' + fmt(task.d2) + '. How long did you wait?';
      opts = distract(right, true); label = dur;
      line.style.display = ''; drawHops();
    } else if (task.choose === 'time') {
      right = task.to; card.textContent = 'You hopped ' + dur(task.len) + ' from ' + fmt(task.from) + '. What time does the train get to Sea View?';
      var pool = [right + 60, right - 60, right + 10, right - 10, right + 40]; // + 40 is the slip of counting 100 minutes in an hour
      opts = [right].concat(GK.shuffle(pool).slice(0, 2)); label = fmt;
      line.style.display = '';
    } else {
      right = task.len; card.textContent = 'Add up your hops. How long is ' + (f.level === 'change' ? 'the whole journey' : 'the trip') + '?';
      opts = distract(right, false); label = dur;
      line.style.display = '';
    }
    task.right = right;
    GK.shuffle(opts).forEach(function (v) {
      var b = GK.el('button', { type: 'button', class: 'gk-tt-opt', text: label(v) });
      b.addEventListener('click', function () { choose(v, b); });
      pickEl.appendChild(b);
    });
  }
  function distract(right, small) {
    var pool = small ? [right + 5, right + 10, right - 5, right + 15] : [right + 60, right - 60, right + 10, right - 10, right + 40, right - 40];
    pool = pool.filter(function (v) { return v > 0 && v !== right; });
    return [right].concat(GK.shuffle(pool).slice(0, 2));
  }

  function pickRow(r, b) {
    if (busy || phase !== 'row') return;
    poke();
    if (r === task.rowAns) {
      GK.flash(b, true); GK.sfx.coin(); fox('cheer');
      f.say('Yes! The ' + r.n + ' is your train. All aboard!', 'good');
      fromRow(task, r); busy = true;
      setTimeout(function () { busy = false; task.stepI++; nextStep(); }, 900);
    } else {
      misses++; GK.bad(); GK.flash(b, false); fox('puzzle');
      f.say((r.arr > (task.rowAns.arr) && task.ask.indexOf('LATEST') > 0 && r.dep > task.rowAns.dep ? 'That train gets in too late. ' : 'Not that one. ') + task.rowHint, 'bad');
    }
  }

  function hop(m, src) {
    if (busy || phase !== 'hop') return;
    poke();
    var goal = task.hideArr ? task.len : task.target - task.from, now = hopped();
    if (now + m > goal) {
      GK.bad(); fox('puzzle'); if (src) GK.flash(src, false);
      f.say('That hop goes too far! ' + (task.hideArr ? 'You only have ' + dur(goal - now) + ' of the trip left.' : 'From ' + fmt(task.from + now) + ' to ' + fmt(task.target) + ' is only ' + dur(goal - now) + '.') + ' Try a smaller hop.', 'bad');
      return;
    }
    hops.push(m); GK.sfx.count(Math.min(20, hops.length * 2)); puff();
    drawHops();
    trainAt(hopped() / goal);
    if (hopped() === goal) {
      busy = true; GK.sfx.vroom(); fox('cheer');
      if (task.hideArr) f.say('The trip is done! Now, what time is it at Sea View?', 'good');
      else f.say('Sea View! You hopped ' + hops.map(function (h) { return h === 60 ? '1 h' : h + ' min'; }).join(' + ') + '.', 'good');
      setTimeout(function () { busy = false; task.stepI++; nextStep(); }, 900);
    } else f.say('Now it is ' + fmt(task.from + hopped()) + '.');
  }
  function undo() {
    if (busy || phase !== 'hop' || !hops.length) return;
    hops.pop(); GK.sfx.pop(); drawHops();
    trainAt(hopped() / (task.hideArr ? task.len : task.target - task.from));
    f.say('Hop taken back. Now it is ' + fmt(task.from + hopped()) + '.');
  }

  function choose(v, b) {
    if (busy) return;
    poke();
    if (v === task.right) {
      GK.flash(b, true); GK.good(b); fox('cheer');
      if (phase === 'choose' && task.hideArr) setClock('arr', task.to, false);
      task.stepI++;
      if (task.stepI < task.steps.length) {
        busy = true;
        f.say(dur(task.len) + ' in all. Well done! One more question.', 'good');
        setTimeout(function () { busy = false; nextStep(); }, 900);
        return;
      }
      busy = true; done++;
      f.progress(done);
      var tk = scene.querySelector('.gk-tt-ticket[data-i="' + (done - 1) + '"]'); if (tk) tk.classList.add('on');
      var msg = phase === 'wait' ? 'Right! You waited ' + sayDur(task.wait) + ' at Maple Junction.' : task.choose === 'time' ? 'Right! ' + fmt(task.from) + ' plus ' + sayDur(task.len) + ' is ' + fmt(task.to) + '.' : 'Right! The ' + (f.level === 'change' ? 'journey' : 'trip') + ' takes ' + sayDur(task.len) + '.';
      f.say(msg + ' Ticket punched!', 'good');
      setTimeout(function () { if (done >= ROUNDS) end(); else newRound(); }, 1700);
    } else {
      misses++; GK.bad(); GK.flash(b, false); fox('puzzle');
      var h;
      if (phase === 'wait') h = 'Count on from ' + fmt(task.a1) + ' to ' + fmt(task.d2) + '. Those are the yellow and purple flags.';
      else if (task.choose === 'time') h = 'Start at ' + fmt(task.from) + ' and count on ' + dur(task.len) + '. Remember: an hour has 60 minutes, not 100.' + (misses > 1 ? ' Look where the red dot stopped on the line.' : '');
      else h = 'Add the hops: ' + hops.map(function (x) { return x === 60 ? '1 h' : x + ' min'; }).join(' + ') + '. Every 60 minutes makes 1 hour.';
      f.say(h, 'bad');
    }
  }

  function end() {
    phase = 'end'; clearTimeout(idle);
    var next = { howlong: 'Next, try When will it arrive?', arrive: 'Ready to Read the timetable?', table: 'Now try Change trains, the hardest level.', change: 'You are a real station master!' }[f.level];
    GK.finish(f, { title: 'All 8 tickets punched!', text: 'Rosie\'s train made every trip on time. ' + next, sheet: root.dataset.sheet, onReplay: start });
  }

  /* drag a hop card onto the time line */
  function chipDown(e, c) {
    if (busy || phase !== 'hop') return;
    var m = +c.dataset.m;
    ghost = { m: m, c: c, x: e.clientX, y: e.clientY, moved: false, el: null };
    try { c.setPointerCapture(e.pointerId); } catch (er) {}
  }
  function chipMove(e) {
    if (!ghost) return;
    if (!ghost.moved && Math.abs(e.clientX - ghost.x) + Math.abs(e.clientY - ghost.y) < 10) return;
    if (!ghost.moved) { ghost.moved = true; ghost.el = GK.el('div', { class: 'gk-tt-ghost', text: ghost.c.textContent }); document.body.appendChild(ghost.el); }
    ghost.el.style.left = e.clientX + 'px'; ghost.el.style.top = e.clientY + 'px';
    line.classList.toggle('drop', over(e));
  }
  function over(e) { var r = line.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 30 && e.clientY < r.bottom + 30; }
  function chipUp(e) {
    if (!ghost) return;
    var g = ghost; ghost = null; line.classList.remove('drop');
    if (g.el) g.el.remove();
    if (!g.moved) { hop(g.m, g.c); return; }
    if (over(e)) hop(g.m, g.c);
  }

  function start() {
    done = 0; f.progress(0, ROUNDS); clearTimeout(idle);
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-tt-world' }); wrap.innerHTML = sceneSvg(); scene = wrap.querySelector('svg');
    f.area.appendChild(wrap);
    f.area.appendChild(GK.el('p', { class: 'gk-tt-task' }));
    f.area.appendChild(GK.el('div', { class: 'gk-tt-table' }));
    var lw = GK.el('div', { class: 'gk-tt-linewrap' });
    lw.innerHTML = '<svg class="gk-tt-line" viewBox="0 0 800 150" role="img" aria-label="Time number line"></svg>';
    line = lw.querySelector('svg');
    f.area.appendChild(lw);
    f.area.appendChild(GK.el('p', { class: 'gk-tt-count' }));
    var chips = GK.el('div', { class: 'gk-tt-chips' });
    HOPS.forEach(function (h) {
      var c = GK.el('button', { type: 'button', class: 'gk-tt-chip c' + h.m, 'data-m': String(h.m), text: h.t });
      c.addEventListener('pointerdown', function (e) { chipDown(e, c); });
      c.addEventListener('pointermove', chipMove);
      c.addEventListener('pointerup', chipUp);
      c.addEventListener('pointercancel', function () { if (ghost && ghost.el) ghost.el.remove(); ghost = null; });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hop(h.m, c); } });
      chips.appendChild(c);
    });
    var u = GK.el('button', { type: 'button', class: 'gk-tt-chip undo', text: '↩ Undo' });
    u.addEventListener('click', undo);
    chips.appendChild(u);
    f.area.appendChild(chips);
    f.area.appendChild(GK.el('div', { class: 'gk-tt-pick' }));
    newRound();
  }

  GK.solve = function () {
    if (busy || !task || phase === 'end') return;
    if (phase === 'row') { pickRow(task.rowAns, task.rowAns.btn); return; }
    if (phase === 'hop') {
      var goal = task.hideArr ? task.len : task.target - task.from, n = 0;
      while (phase === 'hop' && !busy && n++ < 30) { var left = goal - hopped(); for (var i = 0; i < HOPS.length; i++) if (HOPS[i].m <= left) { hop(HOPS[i].m); break; } }
      return;
    }
    var btns = f.area.querySelectorAll('.gk-tt-opt');
    for (var j = 0; j < btns.length; j++) if (btns[j].textContent === (phase !== 'wait' && task.choose === 'time' ? fmt(task.right) : dur(task.right))) { btns[j].click(); return; }
  };

  f = GK.frame({ root: root, rounds: ROUNDS, levels: LEVELS, onLevel: start });
  start();
})();
