/* Juno's Compass Map Quest (ages 9 to 10).
   Juno the fox delivers parcels on her cargo bike around Maple Town. Follow compass
   directions, use the map scale to turn meters into blocks, plan routes around
   roadworks on a battery budget and name the direction between places with all
   8 compass points. Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'compass', label: '1 Compass points' },
    { key: 'scale', label: '2 Map scale' },
    { key: 'plan', label: '3 Plan the route' },
  ];
  var ROUNDS = { compass: 8, scale: 8, plan: 6 };
  var COLS = 6, ROWS = 5, INK = '#2b2f3a';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PLACES = [
    { c: 0, r: 0, n: 'School', e: '\uD83C\uDFEB', col: '#ffd23f' },
    { c: 3, r: 0, n: 'Bakery', e: '\uD83E\uDDC1', col: '#ff9fb4' },
    { c: 5, r: 0, n: 'Library', e: '\uD83D\uDCDA', col: '#8ecbff' },
    { c: 1, r: 1, n: 'Park', e: '\uD83C\uDF33', col: '#9be07a' },
    { c: 4, r: 1, n: 'Duck Pond', e: '\uD83E\uDD86', col: '#7fd6e8' },
    { c: 0, r: 2, n: 'Fire Station', e: '\uD83D\uDE92', col: '#ff8a7a' },
    { c: 2, r: 2, n: 'Post Office', e: '\uD83D\uDCEE', col: '#ffffff' },
    { c: 5, r: 2, n: 'Museum', e: '\uD83C\uDFDB\uFE0F', col: '#e0c9ff' },
    { c: 1, r: 3, n: 'Farm Stand', e: '\uD83C\uDF3D', col: '#ffe08a' },
    { c: 3, r: 3, n: 'Zoo', e: '\uD83E\uDD92', col: '#ffc77a' },
    { c: 0, r: 4, n: 'Train Station', e: '\uD83D\uDE82', col: '#c9d3e0' },
    { c: 2, r: 4, n: 'Clock Tower', e: '\uD83D\uDD70\uFE0F', col: '#f2d6a2' },
    { c: 5, r: 4, n: 'Ice Cream Shop', e: '\uD83C\uDF66', col: '#ffd0e6' },
  ];
  var DIRS = {
    N: { dc: 0, dr: -1, w: 'North' }, S: { dc: 0, dr: 1, w: 'South' },
    E: { dc: 1, dr: 0, w: 'East' }, W: { dc: -1, dr: 0, w: 'West' },
    NE: { w: 'Northeast' }, NW: { w: 'Northwest' }, SE: { w: 'Southeast' }, SW: { w: 'Southwest' },
  };
  var ANG = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
  function X(c) { return 50 + c * 100; }
  function Y(r) { return 50 + r * 100; }
  function placeAt(c, r) { for (var i = 0; i < PLACES.length; i++) if (PLACES[i].c === c && PLACES[i].r === r) return i; return -1; }
  function ek(a, b) { var s = [a.c + ',' + a.r, b.c + ',' + b.r].sort(); return s[0] + '|' + s[1]; }
  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 400) : ms); }

  var f, sc = {}, rounds, ri, cur, pos, start, trail, phase, busy, misses, tok = 0, idleT, stamps, blocked, rode, facing = 1;
  function L() { return f.level; }

  /* ---------- Route helpers ---------- */
  function inside(c, r) { return c >= 0 && c < COLS && r >= 0 && r < ROWS; }
  function bfs(a, b, blk) {
    var q = [[a.c, a.r]], prev = {}, seen = {}; seen[a.c + ',' + a.r] = 1;
    while (q.length) {
      var n = q.shift();
      if (n[0] === b.c && n[1] === b.r) {
        var path = [], k = n[0] + ',' + n[1];
        while (k) { var p = k.split(','); path.unshift({ c: +p[0], r: +p[1] }); k = prev[k]; }
        return path;
      }
      ['N', 'E', 'S', 'W'].forEach(function (d) {
        var c = n[0] + DIRS[d].dc, r = n[1] + DIRS[d].dr, key = c + ',' + r;
        if (!inside(c, r) || seen[key] || (blk && blk[ek({ c: n[0], r: n[1] }, { c: c, r: r })])) return;
        seen[key] = 1; prev[key] = n[0] + ',' + n[1]; q.push([c, r]);
      });
    }
    return null;
  }
  function dirBetween(a, b) {
    var dx = b.c - a.c, dy = a.r - b.r, ns = dy > 0 ? 'N' : dy < 0 ? 'S' : '', ew = dx > 0 ? 'E' : dx < 0 ? 'W' : '';
    return ns + ew;
  }
  function legsFor(a, b) {
    var dx = b.c - a.c, dy = b.r - a.r, legs = [];
    var h = dx ? { d: dx > 0 ? 'E' : 'W', n: Math.abs(dx) } : null, v = dy ? { d: dy > 0 ? 'S' : 'N', n: Math.abs(dy) } : null;
    if (h) legs.push(h); if (v) legs.push(v);
    return Math.random() < .5 ? legs.reverse() : legs;
  }
  function walkLegs(a, legs) {
    var c = a.c, r = a.r;
    for (var i = 0; i < legs.length; i++) { c += DIRS[legs[i].d].dc * legs[i].n; r += DIRS[legs[i].d].dr * legs[i].n; if (!inside(c, r)) return null; }
    return { c: c, r: r };
  }
  function threeLegs(a) {
    for (var t = 0; t < 200; t++) {
      var d1 = GK.pick(['N', 'S', 'E', 'W']), hor = d1 === 'E' || d1 === 'W';
      var d2 = GK.pick(hor ? ['N', 'S'] : ['E', 'W']), d3 = GK.pick(hor ? ['E', 'W'] : ['N', 'S']);
      var legs = [{ d: d1, n: GK.rand(1, 3) }, { d: d2, n: GK.rand(1, 3) }, { d: d3, n: GK.rand(1, 2) }];
      if (d3 === d1) continue;
      var p = walkLegs(a, legs.slice(0, 1)), q = p && walkLegs(a, legs.slice(0, 2)), e = q && walkLegs(a, legs);
      if (!e) continue;
      var pi = placeAt(e.c, e.r);
      if (pi >= 0 && !(e.c === a.c && e.r === a.r)) return { legs: legs, t: pi };
    }
    return null;
  }
  function plan(lv) {
    var out = [], here = PLACES[6], last = [];
    for (var i = 0; i < ROUNDS[lv]; i++) {
      var o = { from: here, scale: lv === 'compass' ? 0 : lv === 'scale' ? [100, 100, 200, 200, 50, 50, 50, 100][i] : 100 };
      if (lv === 'scale' && i >= 5) {
        var tl = threeLegs(here);
        if (tl) { o.legs = tl.legs; o.t = tl.t; }
      }
      if (o.t == null) {
        var opts = PLACES.map(function (p, k) { return k; }).filter(function (k) {
          var p = PLACES[k]; if (p === here || last.indexOf(k) >= 0) return false;
          var dx = Math.abs(p.c - here.c), dy = Math.abs(p.r - here.r);
          if (lv === 'plan') return dx + dy >= 2 && (dx === 0 || dy === 0 || (dx <= 2 * dy && dy <= 2 * dx));
          return dx + dy >= 1;
        });
        o.t = GK.pick(opts); o.legs = legsFor(here, PLACES[o.t]);
      }
      if (lv === 'plan') o.blk = roadworks(here, PLACES[o.t], i);
      last.push(o.t); if (last.length > 3) last.shift();
      here = PLACES[o.t]; out.push(o);
    }
    return out;
  }
  function roadworks(a, b, i) {
    var want = 3 + Math.min(i, 3);
    for (var t = 0; t < 300; t++) {
      var blk = {}, n = 0, base = bfs(a, b, null);
      /* block one edge on a straight route first, so the obvious way is closed */
      var k = GK.rand(0, base.length - 2); blk[ek(base[k], base[k + 1])] = 1; n++;
      while (n < want) {
        var c = GK.rand(0, COLS - 1), r = GK.rand(0, ROWS - 1), d = GK.pick(['E', 'S']), c2 = c + DIRS[d].dc, r2 = r + DIRS[d].dr;
        if (!inside(c2, r2)) continue;
        var key = ek({ c: c, r: r }, { c: c2, r: r2 }); if (blk[key]) continue;
        blk[key] = 1; n++;
      }
      var p = bfs(a, b, blk);
      if (p && p.length - 1 <= base.length + 3) return blk;
    }
    return {};
  }

  /* ---------- Art ---------- */
  function juno() {
    var st = ' stroke="' + INK + '" stroke-width="2.5"';
    return '<g class="gk-mq-juno"><g class="gk-mq-flip"><g class="gk-mq-hop">' +
      '<circle cx="-16" cy="12" r="11" fill="#fff"' + st + '/><circle cx="-16" cy="12" r="3" fill="' + INK + '"/>' +
      '<circle cx="18" cy="12" r="11" fill="#fff"' + st + '/><circle cx="18" cy="12" r="3" fill="' + INK + '"/>' +
      '<path d="M-16 12 L-2 -2 L14 -2 L18 12 M-2 -2 L2 12" fill="none" stroke="#2f9be1" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="6" y="-16" width="20" height="14" rx="3" fill="#c48a4a"' + st + '/><path d="M16 -16 v14 M6 -9 h20" stroke="#ffd23f" stroke-width="2.5"/>' +
      '<path d="M-24 -6 q-14 -2 -16 -14 q10 2 16 8" fill="#ff8a3d"' + st + '/>' +
      '<ellipse cx="-8" cy="-10" rx="10" ry="12" fill="#ff8a3d"' + st + '/>' +
      '<path d="M-10 -24 l-6 -14 l10 6 M0 -26 l4 -14 l4 12" fill="#ff8a3d"' + st + '/>' +
      '<circle cx="-4" cy="-28" r="11" fill="#ff8a3d"' + st + '/>' +
      '<path d="M2 -26 q8 2 10 6 q-6 4 -12 0Z" fill="#fff4e6"' + st + '/><circle cx="11" cy="-21" r="2" fill="' + INK + '"/>' +
      '<circle class="gk-mq-eye" cx="0" cy="-31" r="2.2" fill="' + INK + '"/>' +
      '<path d="M-14 -40 q10 -10 20 0 q-10 -3 -20 0Z" fill="#2f9be1"' + st + '/>' +
      '<text class="gk-mq-zz" x="10" y="-44" font-size="16" font-weight="800" fill="#6a7aa8">z</text>' +
      '</g></g></g>';
  }
  function blocks() {
    var o = '', hc = ['#ffb3a7', '#ffe08a', '#a7d8ff', '#c9b3ff', '#b8f0b0'];
    for (var c = 0; c < COLS - 1; c++) for (var r = 0; r < ROWS - 1; r++) {
      var x = X(c) + 16, y = Y(r) + 16, s = (c * 7 + r * 3) % 4;
      o += '<rect x="' + x + '" y="' + y + '" width="68" height="68" rx="10" fill="' + (s === 3 ? '#a8dc8a' : '#d9efc4') + '"/>';
      if (s === 3) o += '<circle cx="' + (x + 22) + '" cy="' + (y + 30) + '" r="12" fill="#5fb84a"/><circle cx="' + (x + 46) + '" cy="' + (y + 42) + '" r="10" fill="#4ca33c"/>';
      else {
        var col = hc[(c + r * 2) % 5];
        o += '<path d="M' + (x + 30) + ' ' + (y + 34) + ' l10 -10 l10 10 v16 h-20Z" fill="' + col + '" stroke="#8a7a6a" stroke-width="2"/>' +
          '<path d="M' + (x + 48) + ' ' + (y + 52) + ' l7 -7 l7 7 v12 h-14Z" fill="' + hc[(c + r + 2) % 5] + '" stroke="#8a7a6a" stroke-width="2"/>' +
          '<circle cx="' + (x + 14) + '" cy="' + (y + 54) + '" r="7" fill="#6cc04a"/>';
      }
    }
    return o;
  }
  function roads() {
    var o = '', i;
    for (i = 0; i < COLS; i++) o += '<path d="M' + X(i) + ' 30 V' + (Y(ROWS - 1) + 20) + '"/>';
    for (i = 0; i < ROWS; i++) o += '<path d="M30 ' + Y(i) + ' H' + (X(COLS - 1) + 20) + '"/>';
    return '<g stroke="#9aa3b2" stroke-width="30" stroke-linecap="round">' + o + '</g><g stroke="#fff" stroke-width="2.5" stroke-dasharray="8 10" opacity=".8">' + o + '</g>';
  }
  function places() {
    return PLACES.map(function (p, i) {
      return '<g class="gk-mq-place" data-p="' + i + '" transform="translate(' + X(p.c) + ' ' + Y(p.r) + ')"><g class="gk-mq-pin">' +
        '<circle r="27" fill="' + p.col + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<text y="11" text-anchor="middle" class="gk-mq-emo">' + p.e + '</text></g></g>';
    }).join('');
  }
  function scene() {
    return '<svg class="gk-mq-map" viewBox="0 0 600 548" role="img" aria-label="Map of Maple Town with streets, places and Juno the fox on her cargo bike">' +
      '<rect width="600" height="548" fill="#c6e7a8"/>' + blocks() + roads() +
      '<g class="gk-mq-blk"></g><g class="gk-mq-hint"></g>' +
      '<polyline class="gk-mq-trail" fill="none" stroke="#ff7043" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 12"/>' +
      places() +
      '<g class="gk-mq-target"></g>' +
      '<g class="gk-mq-jw">' + juno() + '</g><g class="gk-mq-fx"></g>' +
      '<rect x="0" y="500" width="600" height="48" fill="#fdf6e3"/><path d="M0 500 H600" stroke="#c9b98f" stroke-width="3"/>' +
      '<g class="gk-mq-scale"></g>' +
      '<g transform="translate(560 524)"><circle r="18" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/><path d="M0 -14 l7 16 l-7 -5 l-7 5Z" fill="#e53935"/><text y="12" text-anchor="middle" font-size="11" font-weight="800" fill="' + INK + '">N</text></g>' +
      '</svg>';
  }
  function scaleBar() {
    var s = cur.scale, o = '<g transform="translate(24 512)">';
    if (!s) o += '<text x="0" y="20" class="gk-mq-st">Each street step between corners = 1 block</text>';
    else o += '<rect x="0" y="4" width="50" height="10" fill="' + INK + '"/><rect x="50" y="4" width="50" height="10" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
      '<text x="0" y="30" class="gk-mq-sn">0</text><text x="100" y="30" text-anchor="middle" class="gk-mq-sn">' + s + ' m</text>' +
      '<text x="140" y="24" class="gk-mq-st">Scale: 1 block = ' + s + ' meters</text>';
    sc.scale.innerHTML = o + '</g>';
  }
  function roadworksArt() {
    var o = '';
    Object.keys(blocked).forEach(function (k) {
      var p = k.split('|').map(function (s) { var a = s.split(','); return { c: +a[0], r: +a[1] }; });
      var x = (X(p[0].c) + X(p[1].c)) / 2, y = (Y(p[0].r) + Y(p[1].r)) / 2, v = p[0].c === p[1].c;
      o += '<g transform="translate(' + x + ' ' + y + ')' + (v ? ' rotate(90)' : '') + '"><rect x="-6" y="-17" width="12" height="34" fill="#ff7043" stroke="' + INK + '" stroke-width="2"/>' +
        '<path d="M-6 -10 l12 -6 M-6 0 l12 -6 M-6 10 l12 -6" stroke="#fff" stroke-width="3"/>' +
        '<path d="M-24 10 l5 -16 l5 16Z M14 -6 l5 -16 l5 16Z" fill="#ff9800" stroke="' + INK + '" stroke-width="1.5"/></g>';
    });
    sc.blk.innerHTML = o;
  }
  function moveJuno(instant) {
    var g = sc.jw;
    g.style.transition = instant || REDUCED ? 'none' : '';
    g.style.transform = 'translate(' + X(pos.c) + 'px,' + (Y(pos.r) - 2) + 'px)';
    sc.svg.querySelector('.gk-mq-flip').style.transform = 'scaleX(' + facing + ')';
    sc.trail.setAttribute('points', trail.map(function (p) { return X(p.c) + ',' + Y(p.r); }).join(' '));
  }
  function mood(c) { var j = sc.svg.querySelector('.gk-mq-juno'); j.classList.remove('yay', 'hmm', 'nap'); void j.getBoundingClientRect(); if (c) j.classList.add(c); }
  function wake() { clearTimeout(idleT); var j = sc.svg && sc.svg.querySelector('.gk-mq-juno'); if (j && j.classList.contains('nap')) mood(''); var my = tok; idleT = setTimeout(function () { if (my === tok) mood('nap'); }, 14000); }

  /* ---------- Panel ---------- */
  function amount(n) { return cur.scale ? (n * cur.scale) + ' m' : n + (n === 1 ? ' block' : ' blocks'); }
  function cardHtml() {
    var lv = L(), from = cur.from, t = PLACES[cur.t];
    if (lv === 'plan') {
      if (phase === 'dir') return '<p class="gk-mq-kick">Compass check</p><p class="gk-mq-big">Which direction is the ' + t.e + ' ' + t.n + ' from the ' + from.e + ' ' + from.n + '?</p><p class="gk-mq-small">Tap one of the 8 compass points.</p>';
      return '<p class="gk-mq-kick">Parcel for the</p><p class="gk-mq-big">' + t.e + ' ' + t.n + '</p><p class="gk-mq-small">Roadworks block some streets. Juno\'s battery lasts exactly <b>' + cur.battery + ' m</b>, so find a shortest route. 1 block = 100 m.</p>';
    }
    var steps = cur.legs.map(function (l, i) { return '<li><span class="gk-mq-arrow" style="transform:rotate(' + ANG[l.d] + 'deg)">\u2191</span> ' + (i ? 'Then ride' : 'Ride') + ' <b>' + amount(l.n) + '</b> ' + DIRS[l.d].w + (i < cur.legs.length - 1 ? ',' : '.') + '</li>'; }).join('');
    return '<p class="gk-mq-kick">Start at the ' + from.e + ' ' + from.n + '</p><ol class="gk-mq-steps">' + steps + '</ol><p class="gk-mq-small">Then drop the parcel. Who ordered it?</p>';
  }
  function info() {
    var lv = L(), d = trail.length - 1, o;
    if (lv === 'compass') o = 'Ridden: <b>' + d + (d === 1 ? ' block' : ' blocks') + '</b>';
    else if (lv === 'scale') o = 'Ridden: <b>' + d + (d === 1 ? ' block' : ' blocks') + '</b>';
    else { var left = cur.battery - d * 100; o = 'Battery: <b>' + left + ' m</b> left <span class="gk-mq-bat"><i style="width:' + Math.max(0, left / cur.battery * 100) + '%"></i></span>'; }
    sc.info.innerHTML = o;
  }
  function card() { sc.card.innerHTML = cardHtml(); sc.card.classList.remove('gk-mq-pop'); void sc.card.offsetWidth; sc.card.classList.add('gk-mq-pop'); }
  function stampRow() {
    sc.stamps.innerHTML = '';
    for (var i = 0; i < rounds.length; i++) sc.stamps.appendChild(GK.el('span', { class: 'gk-mq-stamp' + (i < stamps.length ? ' on' : '') + (i === stamps.length - 1 ? ' new' : ''), text: i < stamps.length ? stamps[i] : '' }));
  }
  function pad() {
    var o = GK.el('div', { class: 'gk-mq-pad', role: 'group', 'aria-label': 'Compass rose: ride or answer' });
    ['NW', 'N', 'NE', 'W', '', 'E', 'SW', 'S', 'SE'].forEach(function (d) {
      if (!d) { o.appendChild(GK.el('div', { class: 'gk-mq-rose', 'aria-hidden': 'true', html: '<svg viewBox="-40 -40 80 80"><circle r="36" fill="#fff" stroke="' + INK + '" stroke-width="3"/><path d="M0 -30 L6 0 L0 30 L-6 0Z M-30 0 L0 -6 L30 0 L0 6Z" fill="#e8edf5" stroke="#9aa3b2" stroke-width="1.5"/><g class="gk-mq-needle"><path d="M0 -28 L7 0 L-7 0Z" fill="#e53935"/><path d="M0 28 L7 0 L-7 0Z" fill="#6a7486"/><circle r="4" fill="' + INK + '"/></g></svg>' })); return; }
      var b = GK.el('button', { type: 'button', class: 'gk-mq-dir' + (d.length > 1 ? ' mid' : ''), 'data-d': d, 'aria-label': DIRS[d].w, html: '<b>' + d + '</b><small>' + DIRS[d].w + '</small>' });
      b.addEventListener('click', function () { press(d, b); });
      o.appendChild(b);
    });
    return o;
  }
  function padState() {
    sc.pad.querySelectorAll('.gk-mq-dir').forEach(function (b) {
      var d = b.dataset.d, on = phase === 'dir' ? true : d.length === 1 && canGo(d);
      b.disabled = !on || busy;
    });
    sc.deliver.disabled = busy || phase === 'dir';
    sc.back.disabled = busy || phase === 'dir' || trail.length < 2;
  }
  function needle(d) { var n = sc.pad.querySelector('.gk-mq-needle'); if (n) n.style.transform = 'rotate(' + ANG[d] + 'deg)'; }

  /* ---------- Moving ---------- */
  function canGo(d) {
    var c = pos.c + DIRS[d].dc, r = pos.r + DIRS[d].dr;
    return inside(c, r);
  }
  function step(d, quiet) {
    if (busy || phase !== 'ride') return false;
    wake();
    var c = pos.c + DIRS[d].dc, r = pos.r + DIRS[d].dr;
    if (!inside(c, r)) { if (!quiet) { GK.bad(); f.say('That is the edge of town. Try another way.', 'bad'); } return false; }
    if (blocked[ek(pos, { c: c, r: r })]) { GK.bad(); mood('hmm'); f.say('Roadworks! That street is closed. Find a way around.', 'bad'); return false; }
    var back = trail.length > 1 && trail[trail.length - 2].c === c && trail[trail.length - 2].r === r;
    if (!back && L() === 'plan' && trail.length * 100 > cur.battery) {
      GK.bad(); mood('hmm'); f.say('The battery is empty. Tap Back to start and look for a shorter route.', 'bad'); return false;
    }
    if (DIRS[d].dc) facing = DIRS[d].dc;
    if (back) trail.pop(); else trail.push({ c: c, r: r });
    pos = { c: c, r: r }; needle(d);
    if (!quiet) GK.sfx.tap();
    moveJuno(); info(); padState();
    var pi = placeAt(c, r);
    if (!quiet) f.say(pi >= 0 ? 'Juno is at the ' + PLACES[pi].n + '.' : 'Juno rode one block ' + DIRS[d].w.toLowerCase() + '.');
    return true;
  }
  function press(d, b) {
    if (busy) return;
    if (phase === 'dir') return answer(d, b);
    step(d);
  }
  function backToStart() {
    if (busy) return; GK.sfx.pop(); wake();
    trail = [{ c: start.c, r: start.r }]; pos = { c: start.c, r: start.r };
    moveJuno(); info(); padState(); f.say('Back at the ' + cur.from.n + '. Try again.');
  }
  function routeText(a, b) {
    var dx = b.c - a.c, dy = a.r - b.r, parts = [];
    if (dy) parts.push(amount(Math.abs(dy)) + ' ' + (dy > 0 ? 'north' : 'south'));
    if (dx) parts.push(amount(Math.abs(dx)) + ' ' + (dx > 0 ? 'east' : 'west'));
    return parts.join(' and ') || 'nowhere yet';
  }
  function deliver() {
    if (busy || phase !== 'ride') return; wake();
    var t = PLACES[cur.t];
    if (pos.c === t.c && pos.r === t.r) return win();
    misses++; GK.bad(); mood('hmm');
    var pi = placeAt(pos.c, pos.r), here = pi >= 0 ? 'the ' + PLACES[pi].n : 'this corner';
    if (L() === 'plan') f.say('This is ' + here + ', not the ' + t.n + '. Look for the ' + t.e + ' on the map.', 'bad');
    else f.say('Nobody at ' + here + ' ordered this parcel. From the start Juno rode ' + routeText(start, pos) + '. Check the card' + (cur.scale ? ' and the scale' : '') + '.', 'bad');
    if (misses >= 2 && L() !== 'plan') showRoute();
  }
  function showRoute() {
    var pts = [start], c = start.c, r = start.r;
    cur.legs.forEach(function (l) { c += DIRS[l.d].dc * l.n; r += DIRS[l.d].dr * l.n; pts.push({ c: c, r: r }); });
    sc.hint.innerHTML = '<polyline points="' + pts.map(function (p) { return X(p.c) + ',' + Y(p.r); }).join(' ') + '" fill="none" stroke="#2f9be1" stroke-width="5" stroke-dasharray="10 8" opacity=".75"/>';
    f.say('Here is a hint: follow the blue dashes.', 'bad');
  }
  function win() {
    busy = true; padState();
    var t = PLACES[cur.t], pin = sc.svg.querySelector('[data-p="' + cur.t + '"] .gk-mq-pin');
    GK.good(sc.deliver); mood('yay'); pin.classList.add('yay');
    sc.fx.innerHTML = '<g class="gk-mq-parcel" transform="translate(' + X(t.c) + ' ' + Y(t.r) + ')"><rect x="-12" y="-46" width="24" height="18" rx="3" fill="#c48a4a" stroke="' + INK + '" stroke-width="2"/><path d="M0 -46 v18" stroke="#ffd23f" stroke-width="3"/></g>';
    var dist = trail.length - 1;
    if (L() === 'plan') {
      f.say('Delivered to the ' + t.n + ' with ' + (cur.battery - dist * 100) + ' m of battery left!', 'good');
      later(function () { sc.fx.innerHTML = ''; pin.classList.remove('yay'); phase = 'dir'; busy = false; card(); padState(); f.say('Now the compass check. From the ' + cur.from.n + ', which way is the ' + t.n + '?'); }, 1300);
      return;
    }
    f.say('Delivered! The ' + t.n + ' ordered it. ' + (cur.scale ? dist + ' blocks at ' + cur.scale + ' m each = ' + (dist * cur.scale) + ' m.' : 'Juno rode ' + dist + (dist === 1 ? ' block.' : ' blocks.')), 'good');
    later(function () { pin.classList.remove('yay'); done(t); }, 1500);
  }
  function answer(d, b) {
    var t = PLACES[cur.t], want = dirBetween(cur.from, t);
    wake();
    if (d === want) {
      busy = true; GK.good(b); GK.flash(b, true); needle(d); mood('yay');
      f.say('Yes! The ' + t.n + ' is ' + DIRS[d].w.toLowerCase() + ' of the ' + cur.from.n + ': ' + routeText(cur.from, t) + '.', 'good');
      later(function () { done(t); }, 1500);
      return;
    }
    misses++; GK.bad(); GK.flash(b, false); mood('hmm');
    var dx = t.c - cur.from.c, dy = cur.from.r - t.r;
    f.say(misses >= 2 ? 'Hint: the ' + t.n + ' is ' + routeText(cur.from, t) + ' of the ' + cur.from.n + '. Put the two words together.' : 'Not quite. Is the ' + t.n + ' farther north or south, and is it east or west?' + (dx && dy ? ' Use both.' : ''), 'bad');
  }
  function done(t) {
    stamps.push(t.e); stampRow(); GK.sfx.coin();
    ri++; f.progress(ri, rounds.length);
    later(function () { if (ri >= rounds.length) return end(); next(); }, 500);
  }
  function next() {
    cur = rounds[ri]; phase = 'ride'; busy = false; misses = 0;
    start = { c: cur.from.c, r: cur.from.r }; pos = { c: start.c, r: start.r }; trail = [{ c: start.c, r: start.r }];
    blocked = cur.blk || {};
    if (L() === 'plan') cur.battery = (bfs(start, PLACES[cur.t], blocked).length - 1) * 100;
    sc.hint.innerHTML = ''; sc.fx.innerHTML = '';
    sc.tgt.innerHTML = L() === 'plan' ? '<circle class="gk-mq-ring" cx="' + X(PLACES[cur.t].c) + '" cy="' + Y(PLACES[cur.t].r) + '" r="34" fill="none" stroke="#e53935" stroke-width="4" stroke-dasharray="6 6"/>' : '';
    roadworksArt(); scaleBar(); card(); info(); moveJuno(ri === 0); padState(); wake();
    var lv = L();
    if (lv === 'compass') f.say('Read the card, then ride with the compass buttons or drag Juno along the streets.');
    else if (lv === 'scale') f.say('Use the scale: how many blocks is ' + amount(cur.legs[0].n) + '?');
    else f.say('Find the ' + PLACES[cur.t].n + ' and plan a route around the roadworks.');
  }
  function end() {
    GK.finish(f, {
      title: 'Every parcel delivered!',
      text: 'Juno made ' + stamps.length + ' deliveries around Maple Town: ' + stamps.join(' ') + '. You read compass directions' + (L() !== 'compass' ? ', used the map scale' : '') + (L() === 'plan' ? ', planned the shortest routes and named all 8 compass points' : '') + '.',
      sheet: root.dataset.sheet, onReplay: function () { begin(L()); },
    });
  }

  /* ---------- Dragging Juno along the streets ---------- */
  function svgPt(e) { var m = sc.svg.getScreenCTM(); if (!m) return null; var p = sc.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m.inverse()); }
  function dragSetup() {
    var on = false;
    sc.svg.addEventListener('pointerdown', function (e) {
      var p = svgPt(e); if (!p || busy || phase !== 'ride') return;
      if (Math.hypot(p.x - X(pos.c), p.y - Y(pos.r)) < 50) { on = true; try { sc.svg.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); }
    });
    sc.svg.addEventListener('pointermove', function (e) {
      if (!on) return; var p = svgPt(e); if (!p) return;
      var best = null, bd = 1e9;
      ['N', 'E', 'S', 'W'].forEach(function (d) {
        var c = pos.c + DIRS[d].dc, r = pos.r + DIRS[d].dr; if (!inside(c, r)) return;
        var dd = Math.hypot(p.x - X(c), p.y - Y(r)); if (dd < bd) { bd = dd; best = d; }
      });
      if (best && bd < 42) step(best);
    });
    function up() { on = false; }
    sc.svg.addEventListener('pointerup', up); sc.svg.addEventListener('pointercancel', up);
  }

  function begin(lv) {
    tok++; clearTimeout(idleT);
    rounds = plan(lv); ri = 0; stamps = []; facing = 1;
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-mq-wrap' });
    var mapBox = GK.el('div', { class: 'gk-mq-mapbox', html: scene() });
    var side = GK.el('div', { class: 'gk-mq-side' });
    sc.card = GK.el('div', { class: 'gk-mq-card', 'aria-live': 'polite' });
    sc.info = GK.el('p', { class: 'gk-mq-info' });
    sc.pad = pad();
    sc.deliver = GK.el('button', { type: 'button', class: 'gk-big gk-mq-go', text: '\uD83D\uDCE6 Drop the parcel' });
    sc.back = GK.el('button', { type: 'button', class: 'gk-mq-back', text: '\u21BA Back to start' });
    sc.deliver.addEventListener('click', deliver); sc.back.addEventListener('click', backToStart);
    sc.stamps = GK.el('div', { class: 'gk-mq-stamps', 'aria-label': 'Delivery stamps' });
    var btns = GK.el('div', { class: 'gk-mq-btns' }, [sc.deliver, sc.back]);
    side.appendChild(sc.card); side.appendChild(sc.info); side.appendChild(sc.pad); side.appendChild(btns);
    wrap.appendChild(side); wrap.appendChild(mapBox);
    f.area.appendChild(wrap); f.area.appendChild(sc.stamps);
    sc.svg = mapBox.querySelector('svg'); sc.jw = sc.svg.querySelector('.gk-mq-jw'); sc.trail = sc.svg.querySelector('.gk-mq-trail');
    sc.blk = sc.svg.querySelector('.gk-mq-blk'); sc.hint = sc.svg.querySelector('.gk-mq-hint'); sc.scale = sc.svg.querySelector('.gk-mq-scale');
    sc.tgt = sc.svg.querySelector('.gk-mq-target'); sc.fx = sc.svg.querySelector('.gk-mq-fx');
    dragSetup(); f.progress(0, rounds.length); stampRow(); next();
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 8, onLevel: begin });
  GK.solve = function () {
    if (busy || !cur) return;
    var t = PLACES[cur.t];
    if (phase === 'dir') { var d = dirBetween(cur.from, t); answer(d, sc.pad.querySelector('[data-d="' + d + '"]')); return; }
    if (pos.c === t.c && pos.r === t.r) { deliver(); return; }
    if (trail.length > 1) { trail = [{ c: start.c, r: start.r }]; pos = { c: start.c, r: start.r }; }
    var path = bfs(pos, t, blocked);
    for (var i = 1; i < path.length; i++) {
      var a = path[i - 1], b = path[i], dd = b.c > a.c ? 'E' : b.c < a.c ? 'W' : b.r > a.r ? 'S' : 'N';
      step(dd, true);
    }
  };
  begin(LEVELS[0].key);
})();
