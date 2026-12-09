/* Animal Homes: an animal homes game for ages 3 to 5.
   Lumi the firefly walks the meadow with her lantern, helping lost animals
   find their homes: nest, tree hole, web, hive, lodge, cave, burrow, ant hill,
   tunnel and den. Drag (or tap) each animal to its home. Every animal that gets
   home lights a lantern and stays in the picture. Facts checked against
   NPS, USGS, National Geographic Education, state wildlife and university pages.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'first', label: '1 First homes', rounds: 6 },
    { key: 'busy', label: '2 Busy meadow', rounds: 10 },
    { key: 'who', label: '3 Who lives here?', rounds: 8 },
  ];
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  var HOMES = {
    nest: { x: 238, y: 150, name: 'nest', tx: 238, ty: 196, sx: 236, sy: 136, ss: .55 },
    hole: { x: 122, y: 215, name: 'tree hole', tx: 122, ty: 262, sx: 122, sy: 214, ss: .42 },
    web: { x: 321, y: 250, name: 'web', tx: 321, ty: 194, sx: 321, sy: 252, ss: .5 },
    hive: { x: 485, y: 244, name: 'hive', tx: 485, ty: 190, sx: 530, sy: 248, ss: .42 },
    lodge: { x: 580, y: 290, name: 'lodge', tx: 580, ty: 342, sx: 584, sy: 256, ss: .55 },
    cave: { x: 745, y: 252, name: 'cave', tx: 745, ty: 192, sx: 745, sy: 262, ss: .6 },
    burrow: { x: 180, y: 420, name: 'burrow', tx: 180, ty: 470, sx: 184, sy: 412, ss: .78 },
    anthill: { x: 405, y: 420, name: 'ant hill', tx: 470, ty: 380, sx: 438, sy: 434, ss: .48 },
    tunnel: { x: 555, y: 502, name: 'tunnel', tx: 555, ty: 545, sx: 560, sy: 500, ss: .56 },
    den: { x: 720, y: 446, name: 'den', tx: 720, ty: 500, sx: 722, sy: 440, ss: .78 },
  };
  var ANIMALS = {
    bird: { name: 'bird', home: 'nest', fact: 'Many birds build a nest up in a tree.' },
    bee: { name: 'honey bee', home: 'hive', fact: 'Honey bees live in a hive and store honey in the comb.' },
    beaver: { name: 'beaver', home: 'lodge', fact: 'Beavers build a lodge of sticks and mud in the pond.' },
    rabbit: { name: 'rabbit', home: 'burrow', fact: 'Rabbits dig a burrow under the ground.' },
    fox: { name: 'fox', home: 'den', fact: 'Foxes dig a den to raise their babies, called kits.' },
    spider: { name: 'spider', home: 'web', fact: 'Many spiders spin a silk web to catch bugs.' },
    bat: { name: 'bat', home: 'cave', fact: 'Many bats rest in caves in the day. Some rest in trees.' },
    ant: { name: 'ant', home: 'anthill', fact: 'Ants live in a nest under the ground. The pile on top is the ant hill.' },
    mole: { name: 'mole', home: 'tunnel', fact: 'Moles dig tunnels under the ground and find food there.' },
    owl: { name: 'screech owl', home: 'hole', fact: 'Little screech owls live in holes in trees.' },
  };
  var FIRST = ['bird', 'bee', 'beaver', 'rabbit', 'fox', 'spider'];

  /* ---------- Art (each animal drawn around 0,0 in a 100 by 100 box) ---------- */
  var EYE = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#222"/><circle cx="' + (x + r * .35) + '" cy="' + (y - r * .35) + '" r="' + r * .38 + '" fill="#fff"/>'; };
  var CHEEK = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#f48fb1" opacity=".7"/>'; };
  var ART = {
    bird: '<path d="M-26 4 l-20 -12 l4 20Z" fill="#2f6fb0"/><ellipse cx="0" cy="8" rx="30" ry="24" fill="#4a90d9"/><ellipse cx="8" cy="15" rx="17" ry="13" fill="#f4a261"/><path d="M-18 -2 q16 -6 22 12 q-14 10 -26 0Z" fill="#2f6fb0"/><circle cx="18" cy="-14" r="18" fill="#4a90d9"/>' + EYE(23, -17, 4) + CHEEK(16, -7) + '<path d="M34 -15 l14 4 l-14 5Z" fill="#f2c14e"/><path d="M-4 31 v8 M6 31 v8" stroke="#c2741b" stroke-width="3"/>',
    bee: '<ellipse cx="-6" cy="-22" rx="13" ry="17" fill="#e8f6ff" stroke="#9cc7e0" stroke-width="2" transform="rotate(-20 -6 -22)"/><ellipse cx="10" cy="-24" rx="11" ry="15" fill="#e8f6ff" stroke="#9cc7e0" stroke-width="2" transform="rotate(20 10 -24)"/><ellipse cx="-4" cy="4" rx="28" ry="20" fill="#f6c945"/><path d="M-14 -14 v36 M0 -16 v40" stroke="#3a2a1a" stroke-width="7"/><path d="M-32 4 l-9 0" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="-2" r="15" fill="#f6c945"/>' + EYE(30, -5, 3.6) + CHEEK(26, 5) + '<path d="M24 -16 q-2 -12 -8 -16 M30 -16 q4 -12 10 -14" stroke="#3a2a1a" stroke-width="2.5" fill="none"/>',
    beaver: '<ellipse cx="-34" cy="24" rx="16" ry="9" fill="#5a3a20" transform="rotate(-18 -34 24)"/><path d="M-44 20 l20 8 M-40 28 l14 -8" stroke="#3a2410" stroke-width="1.5"/><ellipse cx="-4" cy="12" rx="30" ry="24" fill="#9a6234"/><ellipse cx="2" cy="18" rx="16" ry="14" fill="#c08a5a"/><circle cx="18" cy="-12" r="19" fill="#a86c3a"/><circle cx="6" cy="-28" r="6" fill="#7a4a24"/><circle cx="28" cy="-27" r="6" fill="#7a4a24"/>' + EYE(22, -15, 3.8) + CHEEK(14, -4) + '<ellipse cx="34" cy="-8" rx="7" ry="5" fill="#3a2410"/><rect x="27" y="-1" width="9" height="9" rx="2" fill="#fff" stroke="#3a2410" stroke-width="1.5"/>',
    rabbit: '<circle cx="-28" cy="12" r="8" fill="#fff"/><ellipse cx="-4" cy="14" rx="27" ry="22" fill="#cdbba8"/><ellipse cx="8" cy="-40" rx="7" ry="20" fill="#cdbba8" transform="rotate(-10 8 -40)"/><ellipse cx="8" cy="-40" rx="3.5" ry="14" fill="#f7b8c4" transform="rotate(-10 8 -40)"/><ellipse cx="24" cy="-38" rx="7" ry="20" fill="#cdbba8" transform="rotate(14 24 -38)"/><ellipse cx="24" cy="-38" rx="3.5" ry="14" fill="#f7b8c4" transform="rotate(14 24 -38)"/><circle cx="16" cy="-8" r="17" fill="#d9c8b6"/>' + EYE(21, -11, 3.6) + CHEEK(13, -1) + '<ellipse cx="31" cy="-5" rx="3.5" ry="2.6" fill="#e2788a"/><ellipse cx="4" cy="34" rx="10" ry="5" fill="#bba893"/>',
    fox: '<path d="M-24 10 q-30 -2 -30 -28 q14 6 28 14Z" fill="#e8742c"/><path d="M-54 -18 q4 8 12 10 q-10 0 -12 -10Z" fill="#fff"/><ellipse cx="-4" cy="14" rx="28" ry="19" fill="#e8742c"/><ellipse cx="4" cy="20" rx="14" ry="10" fill="#fff3e6"/><path d="M4 -24 l4 -20 l12 14Z M24 -26 l12 -16 l2 20Z" fill="#c95a1a"/><circle cx="20" cy="-10" r="17" fill="#e8742c"/><path d="M14 -2 q14 10 28 -6 q-10 -4 -16 -6Z" fill="#fff3e6"/>' + EYE(20, -14, 3.6) + CHEEK(14, -3) + '<circle cx="41" cy="-8" r="4" fill="#3a2410"/>',
    spider: '<g stroke="#4a3a6a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-10 0 q-22 -14 -32 0 M-10 6 q-24 -2 -34 14 M-8 12 q-18 10 -24 26 M-6 -6 q-16 -22 -30 -18 M10 0 q22 -14 32 0 M10 6 q24 -2 34 14 M8 12 q18 10 24 26 M6 -6 q16 -22 30 -18"/></g><circle cx="0" cy="8" r="18" fill="#7a5aa8"/><circle cx="0" cy="-14" r="13" fill="#8a6ab8"/><circle cx="-5" cy="-16" r="5" fill="#fff"/><circle cx="5" cy="-16" r="5" fill="#fff"/><circle cx="-4" cy="-15" r="2.6" fill="#222"/><circle cx="6" cy="-15" r="2.6" fill="#222"/><path d="M-4 -8 q4 3 8 0" stroke="#3a2a4a" stroke-width="2" fill="none"/><circle cx="-6" cy="10" r="3" fill="#b89ae0"/><circle cx="6" cy="16" r="3" fill="#b89ae0"/>',
    bat: '<path d="M-10 -4 q-20 -22 -44 -10 q8 6 6 14 q8 -4 12 4 q8 -6 14 2 q6 -6 12 0Z" fill="#5a4a7a"/><path d="M10 -4 q20 -22 44 -10 q-8 6 -6 14 q-8 -4 -12 4 q-8 -6 -14 2 q-6 -6 -12 0Z" fill="#5a4a7a"/><ellipse cx="0" cy="4" rx="14" ry="18" fill="#7a6a9a"/><path d="M-10 -12 l-2 -14 l10 8Z M10 -12 l2 -14 l-10 8Z" fill="#7a6a9a"/>' + EYE(-5, -4, 3.2) + EYE(6, -4, 3.2) + '<path d="M-3 4 q3 3 6 0" stroke="#2a2040" stroke-width="2" fill="none"/>' + CHEEK(-9, 4) + CHEEK(10, 4),
    ant: '<g stroke="#5a2414" stroke-width="3" fill="none" stroke-linecap="round"><path d="M-4 8 l-10 18 M2 8 l0 20 M6 6 l12 18 M-4 2 l-14 -10 M18 -14 q4 -16 14 -20 M24 -10 q10 -12 18 -10"/></g><circle cx="-22" cy="6" r="13" fill="#b5452a"/><circle cx="0" cy="4" r="8" fill="#b5452a"/><circle cx="20" cy="-4" r="12" fill="#c8553a"/>' + EYE(24, -7, 3.2) + CHEEK(18, 2),
    mole: '<ellipse cx="-2" cy="8" rx="32" ry="24" fill="#5a4a46"/><ellipse cx="4" cy="14" rx="18" ry="12" fill="#6e5e5a"/><ellipse cx="14" cy="30" rx="11" ry="7" fill="#f7a8b8"/><ellipse cx="-16" cy="30" rx="11" ry="7" fill="#f7a8b8"/><ellipse cx="34" cy="4" rx="10" ry="7" fill="#f7a8b8"/><circle cx="42" cy="3" r="3" fill="#e2788a"/><circle cx="20" cy="-4" r="2.6" fill="#222"/>' + CHEEK(24, 6),
    owl: '<ellipse cx="0" cy="8" rx="25" ry="30" fill="#8a6a4a"/><path d="M-20 -14 l-6 -20 l14 10Z M20 -14 l6 -20 l-14 10Z" fill="#8a6a4a"/><ellipse cx="0" cy="-6" rx="21" ry="16" fill="#d9c0a0"/><circle cx="-9" cy="-7" r="8" fill="#ffd54f"/><circle cx="9" cy="-7" r="8" fill="#ffd54f"/><circle cx="-8" cy="-7" r="4.2" fill="#222"/><circle cx="10" cy="-7" r="4.2" fill="#222"/><circle cx="-6.5" cy="-8.5" r="1.5" fill="#fff"/><circle cx="11.5" cy="-8.5" r="1.5" fill="#fff"/><path d="M-3 0 l3 6 l3 -6Z" fill="#f2a541"/><path d="M-10 16 l4 4 l4 -4 M2 16 l4 4 l4 -4 M-4 26 l4 4 l4 -4" stroke="#5a3e24" stroke-width="2" fill="none"/>',
  };
  function animalSvg(k, cls) { return '<svg viewBox="-55 -55 110 110" class="' + (cls || '') + '" aria-hidden="true">' + ART[k] + '</svg>'; }

  function scene() {
    var s = '<svg viewBox="0 0 800 560" class="gk-ah-svg" role="img" aria-label="A meadow with a tree, a pond, a rocky hill and the ground cut away to show burrows and tunnels">' +
      '<defs><linearGradient id="gk-ah-sky" x1="0" y1="0" x2="0" y2="1"><stop class="gk-ah-s1" offset="0" stop-color="#9fd8ff"/><stop class="gk-ah-s2" offset="1" stop-color="#e4f6ff"/></linearGradient>' +
      '<radialGradient id="gk-ah-glow"><stop offset="0" stop-color="#fff7a8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe066" stop-opacity=".5"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="800" height="320" fill="url(#gk-ah-sky)"/>' +
      '<circle class="gk-ah-sun" cx="612" cy="80" r="34" fill="#ffe08a"/>' +
      '<g fill="#fff" opacity=".9" class="gk-ah-cloud"><ellipse cx="360" cy="90" rx="44" ry="18"/><ellipse cx="390" cy="78" rx="28" ry="20"/><ellipse cx="660" cy="56" rx="34" ry="14"/></g>' +
      // rocky hill and cave
      '<path d="M636 306 Q672 150 740 128 Q790 120 800 140 V306Z" fill="#a3aab4" stroke="#6a727e" stroke-width="4"/>' +
      '<path d="M690 180 l18 6 M760 160 l16 10 M668 240 l14 -4" stroke="#7a828e" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M708 306 V262 Q745 196 782 262 V306Z" fill="#2e2a3a"/><path d="M716 300 V264 Q745 214 774 264 V300" fill="none" stroke="#4a4458" stroke-width="3"/>' +
      // soil
      '<rect y="304" width="800" height="256" fill="#b07a44"/><path d="M0 390 Q200 376 400 392 T800 386 V560 H0Z" fill="#9a6838"/><path d="M0 480 Q220 468 420 484 T800 476 V560 H0Z" fill="#875a30"/>' +
      '<g fill="#c89a68"><circle cx="60" cy="360" r="6"/><circle cx="300" cy="420" r="5"/><circle cx="640" cy="380" r="7"/><circle cx="470" cy="540" r="6"/><circle cx="90" cy="520" r="5"/><circle cx="780" cy="530" r="6"/></g>' +
      // burrow
      '<path d="M182 306 Q140 350 172 404" stroke="#5e3c20" stroke-width="30" fill="none" stroke-linecap="round"/><ellipse cx="182" cy="420" rx="60" ry="34" fill="#5e3c20"/><ellipse cx="182" cy="438" rx="44" ry="10" fill="#d9b884" opacity=".8"/>' +
      // ant nest
      '<path d="M405 306 Q394 340 408 370 Q430 400 420 430 Q400 460 408 488" stroke="#5e3c20" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="384" cy="372" rx="28" ry="13" fill="#5e3c20"/><ellipse cx="438" cy="436" rx="30" ry="14" fill="#5e3c20"/><ellipse cx="392" cy="490" rx="26" ry="12" fill="#5e3c20"/><g fill="#fff8e0"><ellipse cx="380" cy="374" rx="5" ry="3"/><ellipse cx="392" cy="372" rx="5" ry="3"/><ellipse cx="386" cy="492" rx="5" ry="3"/></g>' +
      // mole tunnel
      '<path d="M462 520 Q500 480 540 504 T620 498 Q650 494 668 470" stroke="#5e3c20" stroke-width="30" fill="none" stroke-linecap="round"/>' +
      // fox den
      '<path d="M650 308 Q640 370 690 420" stroke="#5e3c20" stroke-width="34" fill="none" stroke-linecap="round"/><ellipse cx="722" cy="448" rx="64" ry="38" fill="#5e3c20"/><ellipse cx="722" cy="468" rx="48" ry="10" fill="#c9a26a" opacity=".8"/>' +
      // grass
      '<path d="M0 300 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V314 H0Z" fill="#7cc35a"/>' +
      '<ellipse cx="182" cy="308" rx="20" ry="8" fill="#3e2814"/><ellipse cx="650" cy="310" rx="22" ry="9" fill="#3e2814"/>' +
      // pond and lodge
      '<ellipse cx="580" cy="314" rx="64" ry="20" fill="#5eaed2" stroke="#3f8fbc" stroke-width="3"/><path d="M546 316 Q580 244 616 316Z" fill="#8a5a2b" stroke="#5a3a1a" stroke-width="3"/><path d="M556 300 l24 -8 M566 282 l26 6 M572 268 l18 4 M560 308 l40 -2 M590 300 l18 6" stroke="#5a3a1a" stroke-width="3" stroke-linecap="round"/>' +
      // ant hill
      '<path d="M372 308 Q405 262 438 308Z" fill="#c99a62" stroke="#8a5a2b" stroke-width="3"/><circle cx="405" cy="288" r="4" fill="#5e3c20"/><g fill="#a87a48"><circle cx="392" cy="300" r="2"/><circle cx="414" cy="298" r="2"/><circle cx="402" cy="304" r="2"/></g>' +
      // hive
      '<path d="M462 306 l6 -32 M508 306 l-6 -32" stroke="#7a4a1f" stroke-width="6" stroke-linecap="round"/><rect x="452" y="212" width="66" height="62" rx="6" fill="#f2c14e" stroke="#a8741f" stroke-width="3"/><path d="M452 232 h66 M452 252 h66" stroke="#d9a52e" stroke-width="3"/><rect x="444" y="204" width="82" height="13" rx="4" fill="#c2541b"/><rect x="474" y="262" width="24" height="6" rx="3" fill="#5a3a1a"/>' +
      // web between posts
      '<rect x="270" y="196" width="12" height="112" rx="4" fill="#9a6a3a"/><rect x="360" y="196" width="12" height="112" rx="4" fill="#9a6a3a"/>' +
      '<g stroke="#7a8a9a" stroke-width="1.6" fill="none"><path d="M282 214 L360 288 M360 214 L282 288 M321 206 V296 M282 250 H360"/><circle cx="321" cy="250" r="12"/><circle cx="321" cy="250" r="24"/><circle cx="321" cy="250" r="36"/></g>' +
      // tree
      '<path d="M92 308 Q104 220 108 120 H136 Q140 220 154 308Z" fill="#8a5a2b"/><path d="M136 196 Q200 178 270 164" stroke="#8a5a2b" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="122" cy="215" rx="17" ry="23" fill="#3a2414" stroke="#6a4420" stroke-width="4"/>' +
      '<g fill="#5bb055"><circle cx="122" cy="80" r="58"/><circle cx="66" cy="110" r="38"/><circle cx="182" cy="106" r="40"/></g><g fill="#6cc463"><circle cx="110" cy="56" r="30"/><circle cx="160" cy="80" r="24"/></g>' +
      '<path d="M208 172 q30 14 62 -2 q-4 -16 -31 -16 q-27 0 -31 18Z" fill="#a8743f" stroke="#6a4420" stroke-width="3"/><path d="M212 168 q26 -6 54 0 M216 176 q20 4 46 -4" stroke="#6a4420" stroke-width="2" fill="none"/>' +
      '<path class="gk-ah-rope" d="M0 22 Q200 62 400 30 T800 24" stroke="#8a6a4a" stroke-width="3" fill="none"/><g class="gk-ah-lanterns"></g>' +
      '<g class="gk-ah-stickers"></g><g class="gk-ah-tags"></g><g class="gk-ah-hits"></g>' +
      '<g class="gk-ah-lumi" style="transform: translate(300px, 120px)"><g class="gk-ah-lumib"><circle r="40" fill="url(#gk-ah-glow)" class="gk-ah-lglow"/><ellipse cx="-8" cy="-16" rx="12" ry="8" fill="#e8f6ff" opacity=".85" transform="rotate(-30 -8 -16)"/><ellipse cx="6" cy="-18" rx="12" ry="8" fill="#e8f6ff" opacity=".85" transform="rotate(30 6 -18)"/><circle cx="-10" cy="6" r="11" fill="#fff27a"/><ellipse cx="4" cy="0" rx="12" ry="10" fill="#4a5a7a"/><circle cx="14" cy="-6" r="10" fill="#5a6a8a"/><circle cx="17" cy="-8" r="3" fill="#fff"/><circle cx="17.6" cy="-8" r="1.6" fill="#222"/><path d="M14 -1 q3 2 6 -1" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M18 -15 q2 -8 8 -10 M12 -15 q-2 -8 2 -12" stroke="#4a5a7a" stroke-width="2" fill="none"/><circle cx="26" cy="-25" r="2.5" fill="#fff27a"/></g></g>' +
      '</svg>';
    return s;
  }

  var f, L, rounds, done, svg, tray, ask, busy, queue, slots, target, sel, lanterns, lumi, drag = null, idleT;
  function svgEl(t, a) { var n = document.createElementNS(NS, t); for (var k in a) n.setAttribute(k, a[k]); return n; }
  function lvl() { return LEVELS.filter(function (l) { return l.key === f.level; })[0]; }
  function an(k) { return ANIMALS[k]; }
  function article(w) { return /^[aeiou]/.test(w) ? 'an ' : 'a '; }

  function toScreen(x, y) {
    var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
    var p = svg.createSVGPoint(); p.x = x; p.y = y; p = p.matrixTransform(m); return { x: p.x, y: p.y };
  }
  function toSvg(cx, cy) {
    var m = svg.getScreenCTM(); if (!m) return { x: -999, y: -999 };
    var p = svg.createSVGPoint(); p.x = cx; p.y = cy; p = p.matrixTransform(m.inverse()); return { x: p.x, y: p.y };
  }
  function homeAt(cx, cy) {
    var p = toSvg(cx, cy), best = null, bd = 95;
    for (var k in HOMES) { var h = HOMES[k], d = Math.hypot(h.x - p.x, h.y - p.y); if (d < bd) { bd = d; best = k; } }
    return best;
  }
  function lumiTo(h) { moveLumi(Math.min(768, h.x + 60), h.y - 24); }
  function moveLumi(x, y) { lumi.style.transform = 'translate(' + x + 'px, ' + y + 'px)'; }
  function lumiMood(m) {
    lumi.classList.remove('happy', 'no');
    if (m) { try { lumi.getBBox(); } catch (x) {} lumi.classList.add(m); }
    clearTimeout(idleT);
    idleT = setTimeout(function () { if (svg && svg.isConnected) hintGlow(); }, 9000);
  }
  function hintGlow() {
    var k = L.key === 'who' ? target : (slots[0] && an(slots[0]).home);
    if (!k) return;
    var h = HOMES[k]; lumiTo(h);
    f.say('Lumi flies to a home. Is it the one you need?');
  }

  /* ---------- Lanterns (progress) ---------- */
  function buildLanterns() {
    var g = svg.querySelector('.gk-ah-lanterns'), rope = svg.querySelector('.gk-ah-rope'), len = rope.getTotalLength();
    g.innerHTML = ''; lanterns = [];
    for (var i = 0; i < rounds; i++) {
      var p = rope.getPointAtLength(len * (i + 1) / (rounds + 1));
      var lg = svgEl('g', { class: 'gk-ah-lan', transform: 'translate(' + p.x + ' ' + p.y + ')' });
      lg.innerHTML = '<circle class="gk-ah-langlow" cy="20" r="26" fill="url(#gk-ah-glow)"/><path d="M0 0 v6" stroke="#8a6a4a" stroke-width="2"/><rect x="-9" y="5" width="18" height="4" rx="1" fill="#7a5a3a"/><rect class="gk-ah-lanb" x="-10" y="9" width="20" height="24" rx="8" fill="#e8e2d6" stroke="#7a5a3a" stroke-width="2"/><rect x="-7" y="33" width="14" height="4" rx="1" fill="#7a5a3a"/>';
      g.appendChild(lg); lanterns.push(lg);
    }
  }
  function lightUp() {
    var lg = lanterns[done - 1]; if (lg) lg.classList.add('on');
    var t = done / rounds;
    var mix = function (a, b) { return '#' + [0, 2, 4].map(function (i) { var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16); return ('0' + Math.round(x + (y - x) * t).toString(16)).slice(-2); }).join(''); };
    svg.querySelector('.gk-ah-s1').setAttribute('stop-color', mix('9fd8ff', 'f7a072'));
    svg.querySelector('.gk-ah-s2').setAttribute('stop-color', mix('e4f6ff', 'ffe3a8'));
    svg.querySelector('.gk-ah-sun').setAttribute('cy', String(80 + 70 * t));
  }

  /* ---------- Homes ---------- */
  function buildHits() {
    var g = svg.querySelector('.gk-ah-hits'); g.innerHTML = '';
    Object.keys(HOMES).forEach(function (k) {
      var h = HOMES[k];
      var c = svgEl('circle', { cx: h.x, cy: h.y, r: 56, class: 'gk-ah-hit', 'data-home': k, tabindex: '0', role: 'button', 'aria-label': h.name });
      c.addEventListener('click', function () { tapHome(k); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapHome(k); } });
      g.appendChild(c);
    });
  }
  function showTag(k, on) {
    var g = svg.querySelector('.gk-ah-tags'), t = g.querySelector('[data-k="' + k + '"]');
    if (!t) {
      var h = HOMES[k], w = h.name.length * 11 + 22;
      t = svgEl('g', { 'data-k': k, class: 'gk-ah-tag', transform: 'translate(' + h.tx + ' ' + h.ty + ')' });
      t.innerHTML = '<rect x="' + (-w / 2) + '" y="-14" width="' + w + '" height="28" rx="10" fill="#fffaf0" stroke="#8a5a2b" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="19" font-weight="800" fill="#5a3a1a">' + h.name + '</text>';
      g.appendChild(t);
    }
    t.classList.toggle('on', on !== false);
  }
  function addSticker(k) {
    var h = HOMES[an(k).home], g = svg.querySelector('.gk-ah-stickers');
    var s = svgEl('g', { transform: 'translate(' + h.sx + ' ' + h.sy + ') scale(' + h.ss + ')' });
    var inner = svgEl('g', { class: 'gk-ah-stick' }); inner.innerHTML = ART[k];
    s.appendChild(inner); g.appendChild(s);
  }

  /* ---------- Tray ---------- */
  function renderTray() {
    tray.innerHTML = '';
    slots.forEach(function (k) {
      var b = GK.el('button', { type: 'button', class: 'gk-ah-pet' + (sel === k ? ' sel' : ''), 'data-k': k, 'aria-label': an(k).name + (L.key === 'who' ? '' : ', drag to its home') });
      b.innerHTML = animalSvg(k) + '<span>' + an(k).name + '</span>';
      b.addEventListener('pointerdown', function (e) { startDrag(e, k, b); });
      b.addEventListener('click', function () { if (swallow) { swallow = false; return; } tapPet(k, b); });
      tray.appendChild(b);
    });
    if (L.key === 'who') ask.textContent = 'Who lives in the ' + HOMES[target].name + '?';
    else if (slots.length === 1) ask.textContent = 'Help the ' + an(slots[0]).name + ' get home!';
    else ask.textContent = 'Pick an animal and take it home.';
  }
  var swallow = false;
  function startDrag(e, k, b) {
    if (busy || (e.button != null && e.button > 0)) return;
    drag = { k: k, b: b, x0: e.clientX, y0: e.clientY, ghost: null, id: e.pointerId };
    try { b.setPointerCapture(e.pointerId); } catch (x) {}
    b.addEventListener('pointermove', onMove); b.addEventListener('pointerup', onUp); b.addEventListener('pointercancel', onUp);
  }
  function onMove(e) {
    if (!drag) return;
    if (!drag.ghost && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) {
      drag.ghost = GK.el('div', { class: 'gk-ah-ghost', html: animalSvg(drag.k) });
      document.body.appendChild(drag.ghost); drag.b.classList.add('lift'); GK.sfx.pop();
    }
    if (drag.ghost) {
      drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
      var hk = homeAt(e.clientX, e.clientY);
      svg.querySelectorAll('.gk-ah-hit').forEach(function (c) { c.classList.toggle('over', c.getAttribute('data-home') === hk); });
    }
  }
  function onUp(e) {
    var d = drag; drag = null; if (!d) return;
    d.b.removeEventListener('pointermove', onMove); d.b.removeEventListener('pointerup', onUp); d.b.removeEventListener('pointercancel', onUp);
    svg.querySelectorAll('.gk-ah-hit.over').forEach(function (c) { c.classList.remove('over'); });
    if (!d.ghost) return;
    swallow = true; setTimeout(function () { swallow = false; }, 50);
    var hk = homeAt(e.clientX, e.clientY);
    if (L.key === 'who' && hk) hk = target;
    if (hk) tryHome(d.k, hk, d.b, d.ghost);
    else { flyBack(d.ghost, d.b); f.say('Drop the ' + an(d.k).name + ' right on a home.'); }
  }
  function tapPet(k, b) {
    if (busy) return;
    GK.sfx.tap();
    if (L.key === 'who') { tryHome(k, target, b, null); return; }
    sel = sel === k ? null : k;
    tray.querySelectorAll('.gk-ah-pet').forEach(function (x) { x.classList.toggle('sel', x.getAttribute('data-k') === sel); });
    if (sel) f.say('Now tap the ' + an(sel).name + '’s home.');
  }
  function tapHome(hk) {
    if (busy) return;
    if (L.key === 'who') { f.say('Tap or drag an animal from the row below.'); return; }
    if (!sel) { GK.sfx.tap(); f.say('That is the ' + HOMES[hk].name + '. Pick an animal first.'); showTag(hk); setTimeout(function () { if (!svg.querySelector('[data-k="' + hk + '"].done')) showTag(hk, false); }, 1600); return; }
    var b = tray.querySelector('[data-k="' + sel + '"]');
    tryHome(sel, hk, b, null);
  }

  /* ---------- Answers ---------- */
  function flyer(b) {
    var r = b.getBoundingClientRect();
    var g = GK.el('div', { class: 'gk-ah-ghost', html: animalSvg(b.getAttribute('data-k')) });
    g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height / 2) + 'px';
    document.body.appendChild(g); return g;
  }
  function flyBack(g, b) {
    var r = b.getBoundingClientRect();
    g.classList.add('fly'); g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height / 2) + 'px';
    setTimeout(function () { g.remove(); b.classList.remove('lift'); }, REDUCED ? 60 : 380);
  }
  function tryHome(k, hk, b, g) {
    if (busy) return;
    busy = true; sel = null;
    var right = an(k).home === hk;
    if (!g) g = flyer(b);
    b.classList.add('lift');
    var h = HOMES[hk], p = toScreen(h.x, h.y);
    void g.offsetWidth; g.classList.add('fly'); g.style.left = p.x + 'px'; g.style.top = p.y + 'px';
    if (right) {
      lumiTo(h);
      setTimeout(function () {
        g.remove(); addSticker(k); showTag(hk); var tg = svg.querySelector('.gk-ah-tag[data-k="' + hk + '"]'); if (tg) tg.classList.add('done');
        var hit = svg.querySelector('.gk-ah-hit[data-home="' + hk + '"]'); if (hit) { hit.classList.add('home'); hit.classList.remove('ask'); }
        GK.sfx.match(); GK.good(b); lumiMood('happy');
        done++; f.progress(done, rounds); lightUp();
        f.say('Yes! ' + an(k).fact, 'good');
        slots = slots.filter(function (x) { return x !== k; });
        setTimeout(next, REDUCED ? 700 : 1500);
      }, REDUCED ? 80 : 520);
    } else {
      setTimeout(function () {
        var hit = svg.querySelector('.gk-ah-hit[data-home="' + hk + '"]');
        if (hit) { hit.classList.remove('wob'); void hit.getBBox(); hit.classList.add('wob'); }
        GK.bad(); lumiMood('no');
        var name = an(k).name;
        f.say(L.key === 'who'
          ? 'Not the ' + name + '. ' + an(k).fact + ' Who would live in the ' + h.name + '?'
          : 'Hmm, the ' + name + ' does not live in the ' + h.name + '. ' + an(k).fact, 'bad');
        GK.flash(b, false);
        flyBack(g, b);
        setTimeout(function () { busy = false; }, REDUCED ? 100 : 420);
      }, REDUCED ? 60 : 420);
    }
  }

  function next() {
    busy = false; sel = null;
    if (done >= rounds) return win();
    svg.querySelectorAll('.gk-ah-hit.ask').forEach(function (c) { c.classList.remove('ask'); });
    if (L.key === 'first') { slots = [queue[done]]; }
    else if (L.key === 'busy') { while (slots.length < 3 && queue.length) slots.push(queue.shift()); }
    else {
      target = queue[done];
      var owner = Object.keys(ANIMALS).filter(function (k) { return ANIMALS[k].home === target; })[0];
      var others = GK.shuffle(Object.keys(ANIMALS).filter(function (k) { return k !== owner; })).slice(0, 2);
      slots = GK.shuffle([owner].concat(others));
      var hit = svg.querySelector('.gk-ah-hit[data-home="' + target + '"]'); if (hit) hit.classList.add('ask');
      showTag(target); var h = HOMES[target]; lumiTo(h);
    }
    renderTray();
    if (done === 0) f.say(L.key === 'who' ? 'Lumi is shining on a home. Drag or tap the animal that lives there.' : 'Drag the animal to its home, or tap the animal and then tap its home.');
    lumiMood();
  }
  function win() {
    clearTimeout(idleT);
    var pic = svg.cloneNode(true); pic.removeAttribute('role'); pic.setAttribute('aria-hidden', 'true');
    var hits = pic.querySelector('.gk-ah-hits'); if (hits) hits.remove();
    GK.finish(f, {
      title: 'Everyone is home!',
      text: L.key === 'who' ? 'You matched ' + rounds + ' homes with the animals that live there.' : 'You helped ' + rounds + ' animals find their homes, and every lantern is glowing.',
      sheet: root.dataset.sheet, onReplay: start,
    });
    var end = f.area.querySelector('.gk-end');
    if (end) { var box = GK.el('div', { class: 'gk-ah-endpic' }); box.appendChild(pic); end.insertBefore(box, end.children[1]); }
  }

  function start() {
    clearTimeout(idleT);
    L = lvl(); rounds = L.rounds; done = 0; busy = false; sel = null; slots = [];
    if (L.key === 'first') queue = GK.shuffle(FIRST);
    else if (L.key === 'busy') queue = GK.shuffle(Object.keys(ANIMALS));
    else queue = GK.shuffle(Object.keys(HOMES)).slice(0, rounds);
    f.area.innerHTML = '';
    var world = GK.el('div', { class: 'gk-ah-world', html: scene() });
    svg = world.querySelector('svg'); lumi = svg.querySelector('.gk-ah-lumi');
    ask = GK.el('p', { class: 'gk-ah-ask', 'aria-live': 'polite' });
    tray = GK.el('div', { class: 'gk-ah-tray' });
    f.area.appendChild(world); f.area.appendChild(ask); f.area.appendChild(tray);
    buildLanterns(); buildHits();
    f.progress(0, rounds);
    next();
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 6, onLevel: start });
  start();

  GK.solve = function () {
    if (busy || done >= rounds || !slots.length) return;
    var k = L.key === 'who' ? slots.filter(function (x) { return ANIMALS[x].home === target; })[0] : slots[0];
    var b = tray.querySelector('[data-k="' + k + '"]');
    if (b) tryHome(k, ANIMALS[k].home, b, null);
  };
})();
