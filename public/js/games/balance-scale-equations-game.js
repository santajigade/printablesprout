/* Mystery Box Market: a balance scale equations game for ages 9 to 10.
   Take weights and boxes off a market scale, keep it level and find what one
   mystery box weighs. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg';
  var ROUNDS = 8;
  var LEVELS = [
    { key: 'take', label: '1 Take away' },
    { key: 'share', label: '2 Share' },
    { key: 'two', label: '3 Two steps' },
    { key: 'both', label: '4 Boxes on both sides' },
  ];
  var FRUIT = [
    { n: 'apples', c: '#e2483d', d: '#9b2a22' }, { n: 'oranges', c: '#f39a2b', d: '#a8621a' },
    { n: 'limes', c: '#7cc243', d: '#4a7f22' }, { n: 'plums', c: '#8a4fb8', d: '#572e78' },
    { n: 'lemons', c: '#f5d23c', d: '#a88d1b' }, { n: 'pears', c: '#b9d65a', d: '#71872c' },
    { n: 'peaches', c: '#f7a684', d: '#b5644a' }, { n: 'blueberries', c: '#4a64c8', d: '#2c3c82' },
  ];
  var SIZE = { box: [56, 52], w10: [52, 46], w5: [40, 36], w1: [26, 22] };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var f, done, eq, pans, start0, cart, stage, breakMode = false, sc = {}, ang = 0, vel = 0, target = 0, raf = 0, idleT = 0, tips = 0, fruitsWon = [];

  function R(a, b) { return GK.rand(a, b); }
  function svgEl(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function val(it) { return it.t === 'box' ? eq.x : it.v; }
  function sum(side) { return pans[side].reduce(function (s, it) { return s + val(it); }, 0); }
  function boxes(side) { return pans[side].filter(function (it) { return it.t === 'box'; }).length; }
  function wsum(side) { return pans[side].reduce(function (s, it) { return s + (it.t === 'box' ? 0 : it.v); }, 0); }
  function wts(n) { var a = []; while (n >= 10) { a.push({ t: 'w', v: 10 }); n -= 10; } if (n >= 5) { a.push({ t: 'w', v: 5 }); n -= 5; } while (n > 0) { a.push({ t: 'w', v: 1 }); n--; } return a; }
  function kg(n) { return n + ' kg'; }

  /* ---------- Equations for each level ---------- */
  function makeEq() {
    var L = f.level, x, k, a, m, c;
    if (L === 'take') { x = R(3, done < 4 ? 9 : 16); a = R(1, done < 3 ? 5 : 9); return { x: x, k: 1, a: a, m: 0, c: x + a }; }
    if (L === 'share') { k = R(2, done < 4 ? 3 : 4); x = R(2, k === 4 ? 8 : 9); return { x: x, k: k, a: 0, m: 0, c: k * x }; }
    if (L === 'two') { k = R(2, 3); x = R(2, k === 3 ? 8 : 10); a = R(1, 8); if (k * x + a > 36) a = 36 - k * x; return { x: x, k: k, a: a, m: 0, c: k * x + a }; }
    k = R(3, 4); m = R(1, k - 2 > 1 && done > 3 ? 2 : 1); x = R(2, 7); a = R(0, 6); c = (k - m) * x + a;
    if (done > 4 && Math.random() < 0.5) { a = R(1, 5); c = (k - m) * x + a; }
    return { x: x, k: k, a: a, m: m, c: c };
  }
  function eqText(e) {
    var l = (e.k > 1 ? e.k : '') + 'b' + (e.a ? ' + ' + e.a : '');
    var r = (e.m ? (e.m > 1 ? e.m : '') + 'b + ' : '') + e.c;
    return l + ' = ' + r;
  }

  /* ---------- Drawing ---------- */
  function itemSvg(it) {
    var g;
    if (it.t === 'box') {
      return '<rect x="-28" y="-52" width="56" height="52" rx="6" fill="#d39a58" stroke="#7a4a1f" stroke-width="3"/>' +
        '<path d="M-28 -40 H28 M-28 -12 H28" stroke="#a8702f" stroke-width="3"/>' +
        '<rect class="gk-bs-lid" x="-31" y="-58" width="62" height="12" rx="4" fill="#e3ad6b" stroke="#7a4a1f" stroke-width="3"/>' +
        '<text x="0" y="-15" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" stroke="#7a4a1f" stroke-width="1.5">?</text>';
    }
    if (it.v === 10) g = '<path d="M-10 -38 Q0 -54 10 -38" fill="none" stroke="#3a4656" stroke-width="5"/><path d="M-26 0 L-20 -38 H20 L26 0Z" fill="#4c5d72" stroke="#2a3442" stroke-width="3" stroke-linejoin="round"/><text x="0" y="-11" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">10</text>';
    else if (it.v === 5) g = '<path d="M-8 -30 Q0 -42 8 -30" fill="none" stroke="#3d6283" stroke-width="4"/><path d="M-20 0 L-15 -30 H15 L20 0Z" fill="#5f8fb8" stroke="#2f4e6c" stroke-width="3" stroke-linejoin="round"/><text x="0" y="-8" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">5</text>';
    else g = '<rect x="-12" y="-22" width="24" height="22" rx="4" fill="#f0b23a" stroke="#9a6a14" stroke-width="2.5"/><text x="0" y="-6" text-anchor="middle" font-size="14" font-weight="800" fill="#6a4508">1</text>';
    return g;
  }
  function size(it) { return SIZE[it.t === 'box' ? 'box' : 'w' + it.v]; }
  function layout(list) { // returns positions relative to the pan plate top, rows from the bottom up
    var order = list.map(function (it, i) { return i; }).sort(function (p, q) {
      var A = list[p], B = list[q], ra = A.t === 'box' ? 100 : A.v, rb = B.t === 'box' ? 100 : B.v; return rb - ra || p - q;
    });
    var rows = [[]], wid = 0, MAX = 200, pos = [];
    order.forEach(function (i) { var w = size(list[i])[0] + 4; if (wid + w > MAX && rows[rows.length - 1].length) { rows.push([]); wid = 0; } rows[rows.length - 1].push(i); wid += w; });
    var y = 0;
    rows.forEach(function (r) {
      var tot = r.reduce(function (s, i) { return s + size(list[i])[0] + 4; }, -4), x = -tot / 2, h = 0;
      r.forEach(function (i) { var s = size(list[i]); pos[i] = { x: x + s[0] / 2, y: -y }; x += s[0] + 4; h = Math.max(h, s[1] + (list[i].t === 'box' ? 7 : 2)); });
      y += h;
    });
    return pos;
  }

  function sceneSvg() {
    var shelf = '';
    for (var i = 0; i < ROUNDS; i++) {
      var sx = i < 4 ? 40 + i * 64 : 512 + (i - 4) * 64;
      shelf += '<g class="gk-bs-slot" data-i="' + i + '" transform="translate(' + sx + ' 74)"><ellipse cx="24" cy="2" rx="26" ry="6" fill="#c08a52" opacity=".5"/><g class="gk-bs-fr"></g></g>';
    }
    var stripes = '';
    for (var s = 0; s < 800; s += 80) stripes += '<path d="M' + s + ' 0 H' + (s + 40) + ' V30 Q' + (s + 20) + ' 44 ' + s + ' 30Z" fill="#e2574c"/><path d="M' + (s + 40) + ' 0 H' + (s + 80) + ' V30 Q' + (s + 60) + ' 44 ' + (s + 40) + ' 30Z" fill="#fff6e8"/>';
    return '<svg class="gk-bs-scene" viewBox="0 0 800 450" role="img" aria-label="A market scale with two pans, a mystery box and iron weights, and Otis the owl sitting on top">' +
      '<defs><linearGradient id="bsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0d6"/><stop offset="1" stop-color="#ffe2b8"/></linearGradient></defs>' +
      '<rect width="800" height="450" fill="url(#bsSky)"/>' +
      '<path d="M0 360 Q200 340 400 356 T800 350 V450 H0Z" fill="#e8c592"/><rect y="400" width="800" height="50" fill="#c99a63"/>' +
      '<path d="M0 400 H800" stroke="#a87a44" stroke-width="3"/>' +
      '<rect x="20" y="78" width="270" height="10" rx="4" fill="#9a6a3a"/><rect x="492" y="78" width="290" height="10" rx="4" fill="#9a6a3a"/>' +
      shelf + stripes +
      '<g class="gk-bs-basket" tabindex="-1"><path d="M690 372 L706 430 H780 L796 372Z" fill="#c9883f" stroke="#7a4a1f" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M700 392 H786 M704 410 H782" stroke="#a5672a" stroke-width="3"/><path d="M700 374 Q743 330 786 374" fill="none" stroke="#7a4a1f" stroke-width="4"/><g class="gk-bs-bitems"></g></g>' +
      '<path d="M372 420 L392 160 H408 L428 420Z" fill="#b07a45" stroke="#6a4520" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="340" y="414" width="120" height="18" rx="6" fill="#8a5a2e" stroke="#5a3a18" stroke-width="3"/>' +
      '<g class="gk-bs-pan" data-side="L"></g><g class="gk-bs-pan" data-side="R"></g>' +
      '<g class="gk-bs-beam"><rect x="-196" y="-8" width="392" height="16" rx="8" fill="#e0aa45" stroke="#8a5a1a" stroke-width="3"/>' +
        '<circle cx="-188" cy="0" r="7" fill="#8a5a1a"/><circle cx="188" cy="0" r="7" fill="#8a5a1a"/>' +
        '<path d="M-120 -4 V4 M-60 -4 V4 M60 -4 V4 M120 -4 V4" stroke="#8a5a1a" stroke-width="3"/></g>' +
      '<circle cx="400" cy="160" r="11" fill="#8a5a1a" stroke="#5a3a18" stroke-width="3"/>' +
      '<g class="gk-bs-needle"><path d="M400 160 V206" stroke="#c8372d" stroke-width="5" stroke-linecap="round"/></g>' +
      '<path d="M380 214 Q400 222 420 214" fill="none" stroke="#5a3a18" stroke-width="3"/><circle class="gk-bs-lamp" cx="400" cy="232" r="7" fill="#3fae7a" stroke="#1f6a42" stroke-width="2"/>' +
      '<g class="gk-bs-owlpos" transform="translate(400 118)"><g class="gk-bs-owl">' +
        '<path d="M-22 -26 L-30 -46 L-10 -32Z M22 -26 L30 -46 L10 -32Z" fill="#7a4e30" stroke="#4a2e18" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse class="gk-bs-wl" cx="-29" cy="4" rx="11" ry="22" fill="#7a4e30" stroke="#4a2e18" stroke-width="2"/><ellipse class="gk-bs-wr" cx="29" cy="4" rx="11" ry="22" fill="#7a4e30" stroke="#4a2e18" stroke-width="2"/>' +
        '<ellipse cx="0" cy="0" rx="30" ry="34" fill="#946040" stroke="#4a2e18" stroke-width="3"/><ellipse cx="0" cy="10" rx="19" ry="21" fill="#f3d9b1"/>' +
        '<path d="M-10 6 l4 4 l4 -4 M2 14 l4 4 l4 -4 M-8 22 l4 4 l4 -4" fill="none" stroke="#c9a27a" stroke-width="2"/>' +
        '<g class="gk-bs-eyes"><circle cx="-12" cy="-14" r="12" fill="#fff" stroke="#4a2e18" stroke-width="2"/><circle cx="12" cy="-14" r="12" fill="#fff" stroke="#4a2e18" stroke-width="2"/>' +
        '<circle class="gk-bs-pup" cx="-12" cy="-13" r="6" fill="#222"/><circle class="gk-bs-pup" cx="12" cy="-13" r="6" fill="#222"/><circle cx="-10" cy="-16" r="2" fill="#fff"/><circle cx="14" cy="-16" r="2" fill="#fff"/></g>' +
        '<path class="gk-bs-lids" d="M-24 -14 H24" stroke="#946040" stroke-width="0"/>' +
        '<path d="M-5 -4 L5 -4 L0 6Z" fill="#f2a541" stroke="#a8621a" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M-12 32 v6 M-8 32 v6 M8 32 v6 M12 32 v6" stroke="#f2a541" stroke-width="4" stroke-linecap="round"/>' +
        '<text class="gk-bs-zzz" x="30" y="-36" font-size="18" font-weight="800" fill="#6a5a8a">z z</text></g></g>' +
      '<g class="gk-bs-fx"></g></svg>';
  }

  function fruitPile(fr, scale) {
    var s = scale || 1, out = '';
    [[-12, -8], [12, -8], [0, -22], [-6, -6]].slice(0, 3).forEach(function (p, i) {
      out += '<circle cx="' + p[0] * s + '" cy="' + p[1] * s + '" r="' + 11 * s + '" fill="' + fr.c + '" stroke="' + fr.d + '" stroke-width="2"/>';
      if (i === 2) out += '<path d="M0 ' + (-33 * s) + ' q6 -6 12 -2 q-6 4 -12 2" fill="#5aa83a"/>';
    });
    return out;
  }

  /* ---------- Scale physics: a springy beam ---------- */
  function setTarget() {
    var d = sum('R') - sum('L');
    target = d === 0 ? 0 : Math.max(-13, Math.min(13, d * 1.4 + (d > 0 ? 4 : -4)));
    sc.lamp.setAttribute('fill', d === 0 ? '#3fae7a' : '#f2a541');
    sc.lamp.setAttribute('stroke', d === 0 ? '#1f6a42' : '#a8621a');
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step() {
    if (REDUCED) { ang = target; vel = 0; }
    else { vel += (target - ang) * 0.08; vel *= 0.86; ang += vel; }
    placeBeam();
    if (Math.abs(target - ang) > 0.02 || Math.abs(vel) > 0.02) raf = requestAnimationFrame(step); else { ang = target; placeBeam(); raf = 0; }
  }
  function placeBeam() {
    var r = ang * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    sc.beam.setAttribute('transform', 'translate(400 160) rotate(' + ang.toFixed(2) + ')');
    sc.needle.setAttribute('transform', 'rotate(' + (-ang * 1.6).toFixed(2) + ' 400 160)');
    sc.pan.L.setAttribute('transform', 'translate(' + (400 - 188 * c).toFixed(1) + ' ' + (160 - 188 * s).toFixed(1) + ')');
    sc.pan.R.setAttribute('transform', 'translate(' + (400 + 188 * c).toFixed(1) + ' ' + (160 + 188 * s).toFixed(1) + ')');
    sc.owl.setAttribute('transform', 'rotate(' + (ang * 0.7).toFixed(2) + ' 0 34)');
  }
  function panAnchor(side) { var r = ang * Math.PI / 180; return { x: 400 + (side === 'L' ? -188 : 188) * Math.cos(r), y: 160 + (side === 'L' ? -188 : 188) * Math.sin(r) }; }

  /* ---------- Pans and items ---------- */
  var PLATE = 152;
  function drawPans() {
    ['L', 'R'].forEach(function (side) {
      var g = sc.pan[side]; g.innerHTML = '';
      g.appendChild(svgEl('path', { d: 'M0 0 L-98 ' + (PLATE - 4) + ' M0 0 L98 ' + (PLATE - 4), stroke: '#8a6a3a', 'stroke-width': '2.5', fill: 'none' }));
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 6, fill: '#8a5a1a' }));
      var list = pans[side], pos = layout(list);
      list.forEach(function (it, i) {
        var ig = svgEl('g', { class: 'gk-bs-item' + (it.t === 'box' ? ' box' : ''), transform: 'translate(' + pos[i].x.toFixed(1) + ' ' + (PLATE - 2 + pos[i].y) + ')', tabindex: '0', role: 'button',
          'aria-label': (it.t === 'box' ? 'Mystery box' : it.v + ' kilogram weight') + ' on the ' + (side === 'L' ? 'left' : 'right') + ' pan' });
        ig.innerHTML = '<g class="gk-bs-in">' + itemSvg(it) + '</g>';
        it.el = ig; it.side = side; it.px = pos[i].x; it.py = PLATE - 2 + pos[i].y;
        hookItem(ig, it);
        g.appendChild(ig);
      });
      g.appendChild(svgEl('path', { d: 'M-110 ' + PLATE + ' Q0 ' + (PLATE + 28) + ' 110 ' + PLATE + 'Z', fill: '#c9a24a', stroke: '#7a5a1a', 'stroke-width': '3', 'stroke-linejoin': 'round' }));
      g.appendChild(svgEl('ellipse', { cx: 0, cy: PLATE, rx: 110, ry: 6, fill: '#e8c46a', stroke: '#7a5a1a', 'stroke-width': '3' }));
      // the plate is drawn after the items; move items above it
      list.forEach(function (it) { g.appendChild(it.el); });
    });
    var bi = sc.basket; bi.innerHTML = '';
    cart.slice(-6).forEach(function (c, i) {
      var t = svgEl('g', { transform: 'translate(' + (712 + i * 13) + ' ' + (388 - (i % 2) * 6) + ') scale(.45)' }); t.innerHTML = itemSvg(c.it); bi.appendChild(t);
    });
    sc.undo.disabled = !cart.length || stage !== 'play';
    if (sc.chips) {
      sc.chips.innerHTML = '';
      ['L', 'R'].forEach(function (side) {
        var g = GK.el('div', { class: 'gk-bs-chiprow' }, [GK.el('span', { class: 'gk-bs-chiplab', text: side === 'L' ? 'Left pan' : 'Right pan' })]);
        pans[side].slice().sort(function (a, b) { return (b.t === 'box' ? 100 : b.v) - (a.t === 'box' ? 100 : a.v); }).forEach(function (it) {
          var c = GK.el('button', { type: 'button', class: 'gk-bs-chip ' + (it.t === 'box' ? 'box' : 'w' + it.v), text: it.t === 'box' ? '?' : String(it.v), 'aria-label': (it.t === 'box' ? 'Mystery box' : it.v + ' kilograms') + ' on the ' + (side === 'L' ? 'left' : 'right') + ' pan' });
          c.disabled = stage !== 'play';
          c.addEventListener('click', function () { act(it); });
          g.appendChild(c);
        });
        sc.chips.appendChild(g);
      });
    }
    if (sc.now) {
      var lvl = sum('L') === sum('R');
      sc.now.textContent = 'Scale now: ' + sideText('L') + (lvl ? ' = ' : ' ≠ ') + sideText('R');
      sc.now.classList.toggle('off', !lvl);
    }
  }
  function sideText(side) {
    var b = boxes(side), w = wsum(side);
    if (!b && !w) return '0';
    return (b ? (b > 1 ? b : '') + 'b' : '') + (b && w ? ' + ' : '') + (w ? w : '');
  }

  function hookItem(ig, it) {
    var down = null;
    ig.addEventListener('pointerdown', function (e) {
      if (stage !== 'play') return;
      e.preventDefault(); try { ig.setPointerCapture(e.pointerId); } catch (er) {}
      down = { x: e.clientX, y: e.clientY, moved: false };
    });
    ig.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x, dy = e.clientY - down.y, k = 800 / sc.svg.getBoundingClientRect().width;
      if (Math.abs(dx) + Math.abs(dy) > 8) down.moved = true;
      ig.firstChild.setAttribute('transform', 'translate(' + (dx * k).toFixed(1) + ' ' + (dy * k).toFixed(1) + ')');
    });
    function up(e) {
      if (!down) return;
      var dx = e.clientX - down.x, dy = e.clientY - down.y, moved = down.moved; down = null;
      ig.firstChild.removeAttribute('transform');
      if (!moved || Math.abs(dx) + Math.abs(dy) > 30) act(it); else GK.sfx.tap();
    }
    ig.addEventListener('pointerup', up);
    ig.addEventListener('pointercancel', function () { down = null; ig.firstChild.removeAttribute('transform'); });
    ig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(it); } });
  }

  function act(it) {
    if (stage !== 'play') return;
    wake();
    if (breakMode) return breakIt(it);
    remove(it, true);
  }
  function breakIt(it) {
    if (it.t === 'box') { GK.bad(); f.say('Mystery boxes stay shut until the end. The hammer only breaks iron weights.', 'bad'); return; }
    if (it.v === 1) { GK.bad(); f.say('A 1 kg weight is as small as they come. It cannot break.', 'bad'); return; }
    var list = pans[it.side], i = list.indexOf(it), parts = it.v === 10 ? [5, 5] : [1, 1, 1, 1, 1];
    list.splice.apply(list, [i, 1].concat(parts.map(function (v) { return { t: 'w', v: v, side: it.side }; })));
    GK.sfx.scratch(); GK.sfx.pop();
    f.say(it.v === 10 ? 'Clink! 10 kg became two 5 kg weights. Same weight on the pan, so the scale does not move.' : 'Clink! 5 kg became five 1 kg weights. The scale stays the same.');
    drawPans(); setBreak(false);
  }

  function remove(it, byHand) {
    var side = it.side, list = pans[side], i = list.indexOf(it); if (i < 0) return;
    var wasLevel = sum('L') === sum('R');
    list.splice(i, 1); cart.push({ it: { t: it.t, v: it.v }, side: side });
    if (byHand) { fly(it); GK.sfx.pop(); }
    drawPans(); setTarget();
    if (!byHand) return;
    var level = sum('L') === sum('R');
    if (!level) {
      if (wasLevel) tips++;
      sc.owlg.classList.remove('gk-bs-whoa'); void sc.owlg.getBBox(); sc.owlg.classList.add('gk-bs-whoa');
      var other = side === 'L' ? 'right' : 'left';
      f.say('Whoa, it tipped! You took ' + (it.t === 'box' ? 'a box' : kg(it.v)) + ' off the ' + (side === 'L' ? 'left' : 'right') + '. Take the same weight off the ' + other + ' pan to make it level again.', 'bad');
    } else {
      GK.sfx.match(); hop();
      f.say(pick(['Level again! Both pans lost the same weight.', 'Balanced! Same off both sides keeps it fair.', 'Nice, the green light is on. Still level.']), 'good');
    }
    checkSolved();
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function fly(it) {
    if (REDUCED) return;
    var a = panAnchor(it.side), sx = a.x + it.px, sy = a.y + it.py, ex = 742, ey = 380;
    var g = svgEl('g', {}); g.innerHTML = itemSvg(it); sc.fx.appendChild(g);
    var t0 = performance.now();
    (function fr(t) {
      var p = Math.min(1, (t - t0) / 520), x = sx + (ex - sx) * p, y = sy + (ey - sy) * p - Math.sin(p * Math.PI) * 120, s = 1 - p * 0.5;
      g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (p * 200).toFixed(0) + ') scale(' + s.toFixed(2) + ')');
      if (p < 1) requestAnimationFrame(fr); else g.remove();
    })(t0);
  }

  function undo() {
    if (stage !== 'play' || !cart.length) return;
    wake();
    var c = cart.pop(); pans[c.side].push(c.it);
    GK.sfx.flip(); drawPans(); setTarget();
    f.say(sum('L') === sum('R') ? 'Put back. The scale is level.' : 'Put back. The scale is still tipped, so keep fixing it.');
  }
  function restart() {
    if (stage !== 'play') return;
    pans = { L: start0.L.map(function (x) { return { t: x.t, v: x.v }; }), R: start0.R.map(function (x) { return { t: x.t, v: x.v }; }) };
    cart = []; GK.sfx.flip(); drawPans(); setTarget(); setBreak(false);
    f.say('Fresh start: ' + eqText(eq) + '. The scale is level.');
  }

  /* ---------- Solving ---------- */
  function checkSolved() {
    if (sum('L') !== sum('R')) return;
    var bL = boxes('L'), bR = boxes('R');
    if (!bL && !bR) return;
    var boxSide = bL ? 'L' : 'R', other = bL ? 'R' : 'L';
    if (bL && bR) return;
    if (boxes(boxSide) === 1 && pans[boxSide].length === 1) return ask(boxSide, other);
    if (!pans[other].length || (!wsum('L') && !wsum('R'))) f.say('Hmm, no weights are left to compare. Tap Put back or Start over.', 'bad');
  }

  function ask(boxSide, other) {
    stage = 'ask'; drawPans(); sc.undo.disabled = true;
    var x = eq.x, opts = [x], cand = [x + 1, x - 1, eq.c, x + eq.a, x * 2, eq.c - x];
    GK.shuffle(cand).forEach(function (v) { if (opts.length < 4 && v > 0 && opts.indexOf(v) < 0) opts.push(v); });
    opts = GK.shuffle(opts);
    sc.ask.innerHTML = '';
    sc.ask.appendChild(GK.el('p', { class: 'gk-bs-ask', text: 'One box alone, and the scale is level! How heavy is one mystery box?' }));
    var ch = GK.el('div', { class: 'gk-choices gk-bs-choices' });
    opts.forEach(function (v) {
      var b = GK.el('button', { type: 'button', class: 'gk-choice', text: kg(v), 'data-v': String(v) });
      b.addEventListener('click', function () { answer(b, v, other); });
      ch.appendChild(b);
    });
    sc.ask.appendChild(ch); sc.ask.hidden = false; sc.tools.hidden = true;
    f.say('Add up the weights on the other pan. They weigh the same as the box.', 'good');
  }
  function answer(b, v, other) {
    if (stage !== 'ask') return;
    if (v !== eq.x) {
      GK.flash(b, false); GK.bad();
      var parts = pans[other].map(function (it) { return it.v; });
      f.say('Not quite. The other pan has ' + parts.join(' + ') + '. Add them up: that is what the box weighs.', 'bad');
      return;
    }
    stage = 'won'; GK.flash(b, true); GK.good(b);
    var fr = FRUIT[done % FRUIT.length];
    reveal(fr);
    done++; f.progress(done, ROUNDS);
    f.say('Yes! Each box holds ' + kg(eq.x) + ' of ' + fr.n + '. So in ' + eqText(eq) + ', b = ' + eq.x + '.', 'good');
    setTimeout(function () { if (done >= ROUNDS) end(); else round(); }, REDUCED ? 1400 : 2300);
  }
  function reveal(fr) {
    var it = pans.L[0] && pans.L[0].t === 'box' ? pans.L[0] : pans.R[0];
    if (it && it.el) {
      it.el.classList.add('open');
      var p = svgEl('g', { class: 'gk-bs-pop', transform: 'translate(0 -40)' }); p.innerHTML = fruitPile(fr, 1) + '<text x="0" y="-48" text-anchor="middle" font-size="20" font-weight="800" fill="#2f4a2a" stroke="#fff" stroke-width="4" paint-order="stroke">' + kg(eq.x) + '</text>';
      it.el.appendChild(p);
    }
    hop();
    var slot = sc.svg.querySelector('.gk-bs-slot[data-i="' + done + '"] .gk-bs-fr');
    if (slot) { slot.innerHTML = '<g transform="translate(24 0)">' + fruitPile(fr, 0.9) + '</g>'; slot.parentNode.classList.add('on'); }
    fruitsWon.push(fr.n);
  }

  function hop() { sc.owlg.classList.remove('gk-bs-hop'); void sc.owlg.getBBox(); sc.owlg.classList.add('gk-bs-hop'); }
  function wake() {
    sc.owlg.classList.remove('nap');
    clearTimeout(idleT); idleT = setTimeout(function () { if (sc.owlg && stage === 'play') sc.owlg.classList.add('nap'); }, 20000);
  }
  function setBreak(on) {
    breakMode = on; sc.hammer.setAttribute('aria-pressed', on ? 'true' : 'false'); sc.hammer.classList.toggle('on', on);
    sc.svg.classList.toggle('breaking', on);
  }

  /* ---------- Rounds ---------- */
  function begin() {
    done = 0; fruitsWon = []; tips = 0;
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-bs-world' }); wrap.innerHTML = sceneSvg();
    f.area.appendChild(wrap);
    sc.svg = wrap.querySelector('svg');
    sc.beam = sc.svg.querySelector('.gk-bs-beam'); sc.needle = sc.svg.querySelector('.gk-bs-needle'); sc.lamp = sc.svg.querySelector('.gk-bs-lamp');
    sc.pan = { L: sc.svg.querySelector('[data-side="L"]'), R: sc.svg.querySelector('[data-side="R"]') };
    sc.owl = sc.svg.querySelector('.gk-bs-owl'); sc.owlg = sc.owl; sc.fx = sc.svg.querySelector('.gk-bs-fx'); sc.basket = sc.svg.querySelector('.gk-bs-bitems');
    sc.svg.querySelector('.gk-bs-basket').addEventListener('click', undo);
    sc.eq = GK.el('p', { class: 'gk-bs-eq', 'aria-live': 'polite' });
    f.area.appendChild(sc.eq);
    sc.chips = GK.el('div', { class: 'gk-bs-chips' }); f.area.appendChild(sc.chips);
    sc.tools = GK.el('div', { class: 'gk-tools gk-bs-tools' });
    sc.hammer = GK.el('button', { type: 'button', class: 'gk-tool gk-bs-hammer', 'aria-pressed': 'false', text: '🔨 Break a weight' });
    sc.hammer.addEventListener('click', function () { if (stage !== 'play') return; GK.sfx.tap(); setBreak(!breakMode); f.say(breakMode ? 'Hammer ready. Tap a 10 kg or 5 kg weight to break it into smaller ones.' : 'Hammer put away. Tap or drag things off the pans.'); });
    sc.undo = GK.el('button', { type: 'button', class: 'gk-tool', text: '↩ Put back' }); sc.undo.addEventListener('click', undo);
    var rs = GK.el('button', { type: 'button', class: 'gk-tool', text: 'Start over' }); rs.addEventListener('click', restart);
    sc.tools.appendChild(sc.hammer); sc.tools.appendChild(sc.undo); sc.tools.appendChild(rs);
    f.area.appendChild(sc.tools);
    sc.ask = GK.el('div', { class: 'gk-bs-askbox' }); sc.ask.hidden = true; f.area.appendChild(sc.ask);
    ang = 0; vel = 0; f.progress(0, ROUNDS);
    round();
  }

  function round() {
    eq = makeEq(); stage = 'play'; cart = []; setBreak(false);
    var L = [], Rr = [];
    for (var i = 0; i < eq.k; i++) L.push({ t: 'box' });
    L = L.concat(wts(eq.a));
    for (var j = 0; j < eq.m; j++) Rr.push({ t: 'box' });
    Rr = Rr.concat(wts(eq.c));
    start0 = { L: L.map(function (x) { return { t: x.t, v: x.v }; }), R: Rr.map(function (x) { return { t: x.t, v: x.v }; }) };
    pans = { L: L, R: Rr };
    sc.ask.hidden = true; sc.tools.hidden = false;
    sc.eq.innerHTML = '';
    sc.eq.appendChild(GK.el('span', { class: 'gk-bs-eqt', text: eqText(eq) }));
    sc.eq.appendChild(GK.el('span', { class: 'gk-bs-eqh', text: 'b is one mystery box' }));
    sc.now = GK.el('span', { class: 'gk-bs-now' }); sc.eq.appendChild(sc.now);
    drawPans(); setTarget(); wake();
    var m = {
      take: 'Get the box alone on its pan. Take weights off, but keep the scale level!',
      share: eq.k + ' boxes weigh the same as ' + kg(eq.c) + '. Take boxes off, and take the right weight off the other pan too.',
      two: 'Two steps: first take the loose weights off both sides, then share out the boxes.',
      both: 'Boxes on both sides! Take a box off each pan first, then finish the job.',
    }[f.level];
    if (done === 0) f.say(m); else f.say('New order: ' + eqText(eq) + '. ' + (f.level === 'take' ? 'Get the box alone.' : 'Keep it level.'));
  }

  function end() {
    var lvl = LEVELS.filter(function (l) { return l.key === f.level; })[0].label.replace(/^\d /, '');
    GK.finish(f, {
      title: 'The market shelf is full!',
      text: 'You opened 8 mystery boxes on the ' + lvl + ' level and found ' + fruitsWon.slice(0, 3).join(', ') + ' and more. ' + (tips <= 3 ? 'You kept the scale level almost every time.' : 'Try the next level, or replay and tip the scale fewer times.'),
      sheet: root.dataset.sheet, onReplay: begin,
    });
  }

  /* ---------- Test hook: one correct move ---------- */
  function takeValue(side, v) {
    var guard = 0;
    while (v > 0 && guard++ < 60) {
      var list = pans[side], best = null;
      list.forEach(function (it) { if (it.t !== 'box' && it.v <= v && (!best || it.v > best.v)) best = it; });
      if (best) { remove(best, false); v -= best.v; continue; }
      var big = null; list.forEach(function (it) { if (it.t !== 'box' && it.v > v && (!big || it.v < big.v)) big = it; });
      if (!big) return;
      var i = list.indexOf(big), parts = big.v === 10 ? [5, 5] : [1, 1, 1, 1, 1];
      list.splice.apply(list, [i, 1].concat(parts.map(function (x) { return { t: 'w', v: x, side: side }; })));
    }
  }
  function takeBox(side) { var b = pans[side].filter(function (it) { return it.t === 'box'; })[0]; if (b) remove(b, false); }
  GK.solve = function () {
    if (stage === 'ask') { var b = sc.ask.querySelector('[data-v="' + eq.x + '"]'); if (b) b.click(); return; }
    if (stage !== 'play') return;
    if (sum('L') !== sum('R')) { restart(); return; }
    drawPans();
    if (boxes('L') && boxes('R')) { takeBox('L'); takeBox('R'); }
    else {
      var B = boxes('L') ? 'L' : 'R', O = B === 'L' ? 'R' : 'L', w = wsum(B);
      if (w) { takeValue(B, w); takeValue(O, w); }
      else { var k = boxes(B); for (var i = 1; i < k; i++) takeBox(B); takeValue(O, (k - 1) * eq.x); }
    }
    drawPans(); setTarget(); checkSolved();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: begin });
  begin();
})();
