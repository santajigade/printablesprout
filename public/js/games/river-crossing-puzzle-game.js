/* Paddle's River Crossing: logic ferry puzzles (ages 9 to 10).
   Load the raft, row it across, and never leave a bank in trouble. Eight puzzles in four
   levels, from Gran Bunny's market trip to a race against the sunset.
   Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SAIL = REDUCED ? 250 : 900;
  var LEVELS = [
    { key: 'l1', label: '1 Market trips' },
    { key: 'l2', label: '2 Beaver family' },
    { key: 'l3', label: '3 Kittens and puppies' },
    { key: 'l4', label: '4 Race the sunset' },
  ];
  var SKY = { l1: ['#9fd8ff', '#e8f7ff'], l2: ['#8fd0f5', '#fff6d6'], l3: ['#a9c8f0', '#ffe6c4'], l4: ['#ffb46b', '#ffe3a3'] };

  /* ---------- Characters (drawn in a 100 x 100 box) ---------- */
  function eyes(a, b, y, r) { r = r || 4; return '<circle cx="' + a + '" cy="' + y + '" r="' + r + '" fill="#2b2118"/><circle cx="' + b + '" cy="' + y + '" r="' + r + '" fill="#2b2118"/><circle cx="' + (a + 1.3) + '" cy="' + (y - 1.4) + '" r="1.3" fill="#fff"/><circle cx="' + (b + 1.3) + '" cy="' + (y - 1.4) + '" r="1.3" fill="#fff"/>'; }
  function smile(x, y, w) { return '<path d="M' + (x - w) + ' ' + y + ' q' + w + ' ' + (w * .8) + ' ' + (w * 2) + ' 0" fill="none" stroke="#2b2118" stroke-width="2.4" stroke-linecap="round"/>'; }
  function cheeks(a, b, y) { return '<circle cx="' + a + '" cy="' + y + '" r="4" fill="#ff9aa8" opacity=".6"/><circle cx="' + b + '" cy="' + y + '" r="4" fill="#ff9aa8" opacity=".6"/>'; }
  var ST = ' stroke="#4a3426" stroke-width="2.5"';
  var DRAW = {
    bunny: function () {
      return '<ellipse cx="38" cy="22" rx="8" ry="20" fill="#efeaf5"' + ST + '/><ellipse cx="62" cy="22" rx="8" ry="20" fill="#efeaf5"' + ST + '/><ellipse cx="38" cy="24" rx="3.5" ry="13" fill="#f7b6c6"/><ellipse cx="62" cy="24" rx="3.5" ry="13" fill="#f7b6c6"/>' +
        '<ellipse cx="50" cy="78" rx="24" ry="18" fill="#efeaf5"' + ST + '/><circle cx="50" cy="50" r="20" fill="#efeaf5"' + ST + '/>' +
        '<ellipse cx="50" cy="31" rx="24" ry="5" fill="#f2c66d"' + ST + '/><path d="M37 31 q13 -16 26 0z" fill="#f2c66d"' + ST + '/><rect x="38" y="26" width="24" height="4" fill="#e2574c"/>' +
        eyes(43, 57, 48) + '<circle cx="50" cy="55" r="2.6" fill="#e77a93"/>' + smile(46, 59, 4) + cheeks(37, 63, 56);
    },
    hen: function () {
      return '<path d="M48 26 q4 -10 9 -2 q4 -8 8 1 q-3 6 -8 7z" fill="#e2463f"/><ellipse cx="50" cy="66" rx="28" ry="24" fill="#fffaf2"' + ST + '/><circle cx="56" cy="40" r="15" fill="#fffaf2"' + ST + '/>' +
        '<path d="M70 40 l10 4 l-10 4z" fill="#f5a623"' + ST + '/><path d="M64 49 q3 7 -2 9 q-3 -3 2 -9z" fill="#e2463f"/>' + eyes(53, 63, 37, 3) +
        '<path d="M28 62 q14 -8 22 6 q-12 6 -22 -6z" fill="#efe4d2"' + ST + '/><path d="M42 90 v6 M58 90 v6" stroke="#f5a623" stroke-width="4" stroke-linecap="round"/>';
    },
    corn: function () {
      return '<path d="M24 46 q26 -10 52 0 l6 44 q-32 10 -64 0z" fill="#c99a5b"' + ST + '/><path d="M30 60 h40" stroke="#a8773b" stroke-width="2.5"/>' +
        '<ellipse cx="40" cy="34" rx="8" ry="16" fill="#ffd23f"' + ST + ' transform="rotate(-14 40 34)"/><ellipse cx="60" cy="33" rx="8" ry="16" fill="#ffd23f"' + ST + ' transform="rotate(12 60 33)"/>' +
        '<path d="M36 24 l8 2 M35 32 l9 1 M36 40 l8 1 M56 24 l8 -2 M56 32 l8 0 M56 40 l8 -1" stroke="#e0a800" stroke-width="2"/><path d="M33 46 q-8 -14 2 -24 M67 46 q8 -14 -2 -24" fill="none" stroke="#6fb446" stroke-width="4" stroke-linecap="round"/>';
    },
    hay: function () {
      return '<rect x="14" y="40" width="72" height="50" rx="10" fill="#f2cf63"' + ST + '/><path d="M20 52 h60 M18 64 h64 M20 76 h60" stroke="#d6a933" stroke-width="2.5"/><path d="M36 40 v50 M64 40 v50" stroke="#b5532f" stroke-width="4"/>' +
        '<path d="M22 40 l-4 -8 M34 40 l2 -9 M50 40 l-2 -10 M66 40 l4 -8 M78 40 l5 -6" stroke="#e8bd45" stroke-width="3" stroke-linecap="round"/>';
    },
    puppy: function () {
      return '<ellipse cx="50" cy="76" rx="24" ry="17" fill="#e0a868"' + ST + '/><circle cx="50" cy="46" r="21" fill="#e0a868"' + ST + '/>' +
        '<ellipse cx="29" cy="46" rx="7" ry="15" fill="#8c5a33"' + ST + ' transform="rotate(14 29 46)"/><ellipse cx="71" cy="46" rx="7" ry="15" fill="#8c5a33"' + ST + ' transform="rotate(-14 71 46)"/>' +
        '<ellipse cx="50" cy="56" rx="11" ry="8" fill="#f6dcb8"/>' + eyes(42, 58, 43) + '<ellipse cx="50" cy="52" rx="4.5" ry="3.4" fill="#2b2118"/>' + smile(46, 58, 4) +
        '<path d="M73 74 q12 -6 10 -18" fill="none" stroke="#4a3426" stroke-width="5" stroke-linecap="round"/>';
    },
    goat: function () {
      return '<ellipse cx="50" cy="76" rx="25" ry="17" fill="#f4f0e6"' + ST + '/><path d="M38 30 q-6 -14 -14 -12 q6 2 8 14z M62 30 q6 -14 14 -12 q-6 2 -8 14z" fill="#b9ae9c"' + ST + '/>' +
        '<ellipse cx="50" cy="46" rx="17" ry="20" fill="#f4f0e6"' + ST + '/><ellipse cx="28" cy="40" rx="10" ry="5" fill="#f4f0e6"' + ST + '/><ellipse cx="72" cy="40" rx="10" ry="5" fill="#f4f0e6"' + ST + '/>' +
        eyes(43, 57, 42) + '<ellipse cx="50" cy="55" rx="7" ry="5" fill="#f3c9c0"/><path d="M46 64 q4 12 8 0z" fill="#d8cfbd"' + ST + '/>';
    },
    cabbage: function () {
      return '<circle cx="50" cy="60" r="32" fill="#7ccf62"' + ST + '/><path d="M24 54 q26 -30 52 0 M28 70 q22 -26 44 0" fill="#a6e38c"' + ST + '/><circle cx="50" cy="52" r="12" fill="#c8f0a8"' + ST + '/><path d="M50 40 v24" stroke="#5aa845" stroke-width="2"/>' +
        eyes(42, 58, 66, 3) + smile(46, 72, 4);
    },
    beaver: function () {
      return '<ellipse cx="78" cy="80" rx="12" ry="18" fill="#6b4226"' + ST + ' transform="rotate(30 78 80)"/><path d="M72 72 l12 14 M76 66 l10 14" stroke="#4e2f1a" stroke-width="2"/>' +
        '<ellipse cx="46" cy="74" rx="26" ry="20" fill="#a8693a"' + ST + '/><circle cx="46" cy="42" r="21" fill="#a8693a"' + ST + '/><circle cx="29" cy="26" r="6" fill="#a8693a"' + ST + '/><circle cx="63" cy="26" r="6" fill="#a8693a"' + ST + '/>' +
        '<ellipse cx="46" cy="52" rx="12" ry="9" fill="#e6c39a"/>' + eyes(38, 54, 38) + '<ellipse cx="46" cy="47" rx="4" ry="3" fill="#2b2118"/><rect x="41" y="55" width="10" height="9" rx="2" fill="#fff"' + ST + '/><path d="M46 55 v9" stroke="#4a3426" stroke-width="1.5"/>';
    },
    kitten: function () {
      return '<ellipse cx="50" cy="76" rx="22" ry="17" fill="#f3a35b"' + ST + '/><path d="M32 40 l2 -20 l14 12z M68 40 l-2 -20 l-14 12z" fill="#f3a35b"' + ST + '/><circle cx="50" cy="46" r="20" fill="#f3a35b"' + ST + '/>' +
        '<path d="M36 34 l6 4 M64 34 l-6 4 M50 28 v6" stroke="#c9702a" stroke-width="3" stroke-linecap="round"/>' + eyes(42, 58, 45) + '<path d="M47 52 h6 l-3 3z" fill="#e77a93"/>' + smile(46, 57, 4) +
        '<path d="M30 52 h-12 M30 56 l-11 3 M70 52 h12 M70 56 l11 3" stroke="#4a3426" stroke-width="1.6"/><path d="M71 80 q16 -2 12 -20" fill="none" stroke="#f3a35b" stroke-width="7" stroke-linecap="round"/>';
    },
    duck: function () {
      return '<ellipse cx="50" cy="72" rx="28" ry="20" fill="#ffd84d"' + ST + '/><circle cx="50" cy="40" r="18" fill="#ffd84d"' + ST + '/><path d="M58 44 q16 0 18 6 q-8 6 -18 2z" fill="#f59a2f"' + ST + '/>' +
        eyes(44, 56, 36, 3.4) + '<path d="M30 68 q12 -10 22 4" fill="none" stroke="#e6b62e" stroke-width="3"/><path d="M50 22 q2 -8 8 -6" fill="none" stroke="#ffd84d" stroke-width="4" stroke-linecap="round"/>';
    },
    hedgehog: function () {
      var s = '<path d="M14 80 l4 -16 l-6 -8 l12 -2 l-2 -14 l12 4 l4 -14 l10 10 l8 -12 l6 14 l12 -8 l0 14 l12 -2 l-6 12 l8 8 l-10 6 z" fill="#8a5a3c"' + ST + '/>';
      return s + '<ellipse cx="54" cy="72" rx="26" ry="18" fill="#f1d3ae"' + ST + '/><ellipse cx="76" cy="70" rx="10" ry="8" fill="#f1d3ae"' + ST + '/>' + eyes(56, 70, 64, 3.2) + '<circle cx="86" cy="70" r="3.6" fill="#2b2118"/>' + smile(62, 76, 4) +
        '<path d="M42 90 v5 M62 90 v5" stroke="#4a3426" stroke-width="4" stroke-linecap="round"/>';
    },
    turtle: function () {
      return '<ellipse cx="80" cy="64" rx="12" ry="10" fill="#9bd36a"' + ST + '/><path d="M18 76 q32 -60 64 0z" fill="#3f9b5a"' + ST + '/><path d="M36 76 l6 -22 h16 l6 22 M42 54 l8 -10 l8 10" fill="none" stroke="#2b6f3d" stroke-width="2.5"/>' +
        '<rect x="16" y="74" width="68" height="8" rx="4" fill="#9bd36a"' + ST + '/><path d="M26 82 v10 M70 82 v10" stroke="#9bd36a" stroke-width="7" stroke-linecap="round"/>' + eyes(78, 86, 61, 2.6) + smile(80, 68, 3);
    },
  };
  function art(kind, small) {
    var t = small ? ' transform="translate(13 22) scale(.74)"' : '';
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><ellipse cx="50" cy="95" rx="30" ry="5" fill="#000" opacity=".15"/><g' + t + '>' + DRAW[kind]() + '</g></svg>';
  }

  /* ---------- Puzzles ---------- */
  function has(b, id) { return b.some(function (c) { return c.id === id; }); }
  function count(b, k) { return b.filter(function (c) { return c.kind === k; }).length; }
  var PUZ = {
    l1: [
      { title: 'Gran Bunny\'s market trip', story: 'Gran Bunny is taking a hen, a bag of corn and a bale of hay to the market on the far bank.',
        rules: ['Only Gran Bunny can row. The raft holds Gran Bunny and one more.', 'Never leave the hen alone with the corn. She pecks it all up!'],
        cap: 2, chars: [{ id: 'gran', kind: 'bunny', name: 'Gran Bunny', row: 1, stay: 1 }, { id: 'hen', kind: 'hen', name: 'the hen' }, { id: 'corn', kind: 'corn', name: 'the corn' }, { id: 'hay', kind: 'hay', name: 'the hay' }],
        check: function (b) { if (has(b, 'hen') && has(b, 'corn') && !has(b, 'gran')) return { m: 'Peck, peck! The hen would gobble the corn without Gran Bunny there.', who: ['hen', 'corn'] }; } },
      { title: 'The puppy, the goat and the cabbage', story: 'Now Gran Bunny brings her puppy, her goat and a big cabbage across.',
        rules: ['Only Gran Bunny can row. The raft holds Gran Bunny and one more.', 'Left alone, the puppy chases the goat.', 'Left alone, the goat munches the cabbage.'],
        cap: 2, chars: [{ id: 'gran', kind: 'bunny', name: 'Gran Bunny', row: 1, stay: 1 }, { id: 'pup', kind: 'puppy', name: 'the puppy' }, { id: 'goat', kind: 'goat', name: 'the goat' }, { id: 'cab', kind: 'cabbage', name: 'the cabbage' }],
        check: function (b) {
          if (has(b, 'gran')) return;
          if (has(b, 'pup') && has(b, 'goat')) return { m: 'Woof! The puppy would chase the goat all over the bank.', who: ['pup', 'goat'] };
          if (has(b, 'goat') && has(b, 'cab')) return { m: 'Munch! The goat would eat the cabbage for lunch.', who: ['goat', 'cab'] };
        } },
    ],
    l2: [
      { title: 'Papa Beaver goes to the picnic', story: 'Papa Beaver and his two kits, Twig and Pebble, want to reach the picnic on the far bank.',
        rules: ['The raft holds ONE grown-up beaver, or TWO kits.', 'Anyone can row, but somebody has to ride the raft every trip.'],
        cap: 2, chars: [{ id: 'papa', kind: 'beaver', name: 'Papa Beaver', w: 2, tag: 'big' }, { id: 'twig', kind: 'beaver', name: 'Twig', small: 1, tag: 'kit' }, { id: 'peb', kind: 'beaver', name: 'Pebble', small: 1, tag: 'kit' }] },
      { title: 'The whole beaver family', story: 'Mama Beaver is coming too. Get both grown-ups and both kits across.',
        rules: ['The raft holds ONE grown-up beaver, or TWO kits.', 'Anyone can row, but somebody has to ride the raft every trip.'],
        cap: 2, chars: [{ id: 'papa', kind: 'beaver', name: 'Papa Beaver', w: 2, tag: 'big' }, { id: 'mama', kind: 'beaver', name: 'Mama Beaver', w: 2, tag: 'big' }, { id: 'twig', kind: 'beaver', name: 'Twig', small: 1, tag: 'kit' }, { id: 'peb', kind: 'beaver', name: 'Pebble', small: 1, tag: 'kit' }] },
    ],
    l3: [
      { title: 'Two kittens, two puppies', story: 'Two kittens and two playful puppies are going to the far bank for a nap in the sun.',
        rules: ['The raft holds two. Anyone can row.', 'On either bank, puppies may never outnumber kittens (if any kittens are there). Riders on a docked raft count for that bank.'],
        cap: 2, chars: [{ id: 'k1', kind: 'kitten', name: 'a kitten' }, { id: 'k2', kind: 'kitten', name: 'a kitten' }, { id: 'p1', kind: 'puppy', name: 'a puppy' }, { id: 'p2', kind: 'puppy', name: 'a puppy' }], check: pups },
      { title: 'Three kittens, three puppies', story: 'More friends heard about the sunny bank. Now three kittens and three puppies need to cross.',
        rules: ['The raft holds two. Anyone can row.', 'On either bank, puppies may never outnumber kittens (if any kittens are there). Riders on a docked raft count for that bank.'],
        cap: 2, chars: [{ id: 'k1', kind: 'kitten', name: 'a kitten' }, { id: 'k2', kind: 'kitten', name: 'a kitten' }, { id: 'k3', kind: 'kitten', name: 'a kitten' }, { id: 'p1', kind: 'puppy', name: 'a puppy' }, { id: 'p2', kind: 'puppy', name: 'a puppy' }, { id: 'p3', kind: 'puppy', name: 'a puppy' }], check: pups },
    ],
    l4: [
      { title: 'Lantern party at sunset', story: 'Four friends must reach the lantern party before the sun sets in 17 minutes.',
        rules: ['The raft holds two. It moves at the speed of the SLOWER rider.', 'Somebody must row the raft back each time.', 'Each badge shows how many minutes that friend takes to cross.'],
        cap: 2, limit: 17, chars: [{ id: 'bun', kind: 'bunny', name: 'Hop the bunny', t: 1 }, { id: 'duk', kind: 'duck', name: 'Dot the duck', t: 2 }, { id: 'hed', kind: 'hedgehog', name: 'Bristle the hedgehog', t: 5 }, { id: 'tur', kind: 'turtle', name: 'Shelly the turtle', t: 10 }] },
      { title: 'Last ferry before dark', story: 'Four more friends want to see the lanterns. This time the sun sets in 15 minutes.',
        rules: ['The raft holds two. It moves at the speed of the SLOWER rider.', 'Somebody must row the raft back each time.', 'Careful: the trick from the last puzzle is not the fastest here!'],
        cap: 2, limit: 15, chars: [{ id: 'kit', kind: 'kitten', name: 'Pounce the kitten', t: 1 }, { id: 'hen', kind: 'hen', name: 'Clucky the hen', t: 3 }, { id: 'goa', kind: 'goat', name: 'Nibbles the goat', t: 4 }, { id: 'bea', kind: 'beaver', name: 'Chomp the beaver', t: 6 }] },
    ],
  };
  function pups(b) { var k = count(b, 'kitten'), p = count(b, 'puppy'); if (k > 0 && p > k) return { m: 'Too many puppies! They would bounce all over the kittens on that bank.', who: b.map(function (c) { return c.id; }) }; }

  /* ---------- Solver (Dijkstra over who is on which bank) ---------- */
  function bankOf(P, mask, s) { return P.chars.filter(function (c, i) { return ((mask >> i) & 1) === s; }); }
  function safe(P, mask) { if (!P.check) return null; return P.check(bankOf(P, mask, 0)) || P.check(bankOf(P, mask, 1)); }
  function loadOk(P, set) {
    if (!set.length) return 'empty';
    var w = 0; set.forEach(function (i) { w += P.chars[i].w || 1; });
    if (w > P.cap) return 'full';
    if (!set.some(function (i) { return !P.rowers || P.chars[i].row; })) return 'row';
    return null;
  }
  function cost(P, set) { if (!P.limit) return 1; var m = 0; set.forEach(function (i) { m = Math.max(m, P.chars[i].t); }); return m; }
  function moves(P, mask, raft) {
    var on = [], out = [];
    P.chars.forEach(function (c, i) { if (((mask >> i) & 1) === raft) on.push(i); });
    on.forEach(function (a, x) { out.push([a]); on.slice(x + 1).forEach(function (b) { out.push([a, b]); }); });
    return out.filter(function (s) { return !loadOk(P, s); });
  }
  function apply(mask, set) { set.forEach(function (i) { mask ^= 1 << i; }); return mask; }
  function plan(P, mask, raft) {
    var full = (1 << P.chars.length) - 1, dist = {}, prev = {}, q = [[0, mask, raft]], key = function (m, r) { return m * 2 + r; };
    dist[key(mask, raft)] = 0;
    while (q.length) {
      q.sort(function (a, b) { return a[0] - b[0]; });
      var cur = q.shift(), d = cur[0], m = cur[1], r = cur[2];
      if (d > dist[key(m, r)]) continue;
      if (m === full) { var path = [], k = key(m, r); while (prev[k]) { path.unshift(prev[k].set); k = prev[k].from; } return { cost: d, path: path }; }
      moves(P, m, r).forEach(function (s) {
        var nm = apply(m, s), nr = 1 - r;
        if (safe(P, nm)) return;
        var nd = d + cost(P, s), nk = key(nm, nr);
        if (dist[nk] == null || nd < dist[nk]) { dist[nk] = nd; prev[nk] = { from: key(m, r), set: s }; q.push([nd, nm, nr]); }
      });
    }
    return null;
  }

  /* ---------- Scene ---------- */
  var SLOT = [[8, 150], [138, 150], [8, 315], [138, 315], [8, 480], [138, 480]], RAFT_X = [262, 468], RAFT_Y = 455;
  function scene(lv) {
    var s = SKY[lv];
    return '<svg class="gk-rc-bg" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><linearGradient id="rcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s[0] + '"/><stop offset="1" stop-color="' + s[1] + '"/></linearGradient>' +
      '<linearGradient id="rcWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc1e8"/><stop offset="1" stop-color="#2f86c4"/></linearGradient></defs>' +
      '<rect width="1000" height="700" fill="url(#rcSky)"/>' +
      '<circle class="gk-rc-sun" cx="820" cy="80" r="44" fill="#ffd54a"/>' +
      '<g class="gk-rc-cloud" fill="#fff" opacity=".9"><ellipse cx="160" cy="70" rx="56" ry="20"/><ellipse cx="196" cy="56" rx="34" ry="22"/><ellipse cx="560" cy="48" rx="46" ry="16"/><ellipse cx="588" cy="38" rx="28" ry="17"/></g>' +
      '<path d="M0 170 q160 -80 330 -10 q170 -70 340 0 q170 -60 330 -10 v120 h-1000z" fill="#9ccf7a"/>' +
      '<rect y="215" width="1000" height="485" fill="url(#rcWater)"/>' +
      '<g class="gk-rc-waves" fill="none" stroke="#bfeaff" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M330 300 q20 -10 40 0 t40 0"/><path d="M560 360 q20 -10 40 0 t40 0"/><path d="M390 560 q20 -10 40 0 t40 0"/><path d="M600 640 q20 -10 40 0 t40 0"/><path d="M300 450 q20 -10 40 0"/><path d="M640 250 q20 -10 40 0"/></g>' +
      '<path d="M0 200 h250 q30 160 10 500 h-260z" fill="#7cc35a"/><path d="M250 200 q30 160 10 500 h-14 q22 -330 -10 -500z" fill="#b98a55"/>' +
      '<path d="M1000 200 h-250 q-30 160 -10 500 h260z" fill="#7cc35a"/><path d="M750 200 q-30 160 -10 500 h14 q-22 -330 10 -500z" fill="#b98a55"/>' +
      '<g fill="#5aa845"><path d="M20 690 q4 -40 10 -50 q2 30 -2 50z"/><path d="M980 690 q-4 -40 -10 -50 q-2 30 2 50z"/><path d="M262 692 q-2 -30 6 -44 q0 30 2 44z"/></g>' +
      '<g fill="#ff8fb1"><circle cx="40" cy="640" r="6"/><circle cx="212" cy="660" r="6"/><circle cx="960" cy="630" r="6"/><circle cx="790" cy="660" r="6"/></g>' +
      '<g transform="translate(866 212)"><rect x="-4" y="-50" width="8" height="54" fill="#8a5a33"/><rect x="-50" y="-70" width="100" height="30" rx="8" fill="#f6e0b5" stroke="#8a5a33" stroke-width="4"/><path d="M-30 -55 h52 m-12 -8 l12 8 l-12 8" fill="none" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/></g>' +
      '<g class="gk-rc-lant">' + [780, 840, 900, 960].map(function (x, i) { return '<path d="M' + (x - 30) + ' 150 q30 14 60 0" fill="none" stroke="#6a4b2e" stroke-width="2"/><rect x="' + (x - 9) + '" y="156" width="18" height="24" rx="6" fill="' + ['#ff7a59', '#ffd54a', '#7fd3ff', '#c08cff'][i] + '" stroke="#6a4b2e" stroke-width="2"/>'; }).join('') + '</g>' +
      '<g transform="translate(500 205)"><ellipse cx="0" cy="18" rx="70" ry="24" fill="#8c97a3"/><ellipse cx="-10" cy="10" rx="50" ry="16" fill="#aab4be"/>' +
      '<g class="gk-rc-pad"><ellipse cx="0" cy="-22" rx="26" ry="30" fill="#8b5a3a" stroke="#4a3426" stroke-width="3"/><ellipse cx="0" cy="-14" rx="16" ry="20" fill="#e8c9a3"/><circle cx="0" cy="-60" r="22" fill="#8b5a3a" stroke="#4a3426" stroke-width="3"/>' +
      '<circle cx="-17" cy="-76" r="6" fill="#8b5a3a" stroke="#4a3426" stroke-width="3"/><circle cx="17" cy="-76" r="6" fill="#8b5a3a" stroke="#4a3426" stroke-width="3"/><ellipse cx="0" cy="-52" rx="13" ry="9" fill="#e8c9a3"/>' +
      '<g class="gk-rc-eyes"><circle cx="-8" cy="-64" r="3.6" fill="#2b2118"/><circle cx="8" cy="-64" r="3.6" fill="#2b2118"/></g><ellipse cx="0" cy="-56" rx="4" ry="3" fill="#2b2118"/><path class="gk-rc-mouth" d="M-6 -49 q6 6 12 0" fill="none" stroke="#2b2118" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M-14 -54 h-14 M14 -54 h14" stroke="#4a3426" stroke-width="1.5"/><g class="gk-rc-arms"><path d="M-24 -28 q-14 -4 -16 -18" fill="none" stroke="#8b5a3a" stroke-width="9" stroke-linecap="round"/><path d="M24 -28 q14 -4 16 -18" fill="none" stroke="#8b5a3a" stroke-width="9" stroke-linecap="round"/></g>' +
      '<rect x="-30" y="-92" width="60" height="9" rx="4" fill="#2f5d8a"/><path d="M-18 -92 q18 -22 36 0z" fill="#2f5d8a"/><rect x="-8" y="-99" width="16" height="7" rx="3" fill="#fff"/></g></g>' +
      '</svg>';
  }
  var RAFT_SVG = '<svg viewBox="0 0 270 80" aria-hidden="true" focusable="false"><ellipse cx="135" cy="70" rx="135" ry="10" fill="#1f5f8f" opacity=".35"/>' +
    '<g class="gk-rc-oar"><path d="M10 30 l-30 40" stroke="#6b4226" stroke-width="7" stroke-linecap="round"/><ellipse cx="-24" cy="72" rx="10" ry="5" fill="#8a5a33"/></g>' +
    [0, 1, 2, 3, 4].map(function (i) { return '<rect x="6" y="' + (24 + i * 8) + '" width="258" height="10" rx="5" fill="' + (i % 2 ? '#b98048' : '#c99358') + '" stroke="#6b4226" stroke-width="2"/>'; }).join('') +
    '<path d="M40 26 v-26 M230 26 v-26" stroke="#6b4226" stroke-width="4"/><path d="M40 4 h190" stroke="#e8d4a8" stroke-width="3"/><path d="M230 0 l26 8 l-26 8z" fill="#ff7a59"/></svg>';

  /* ---------- Game state ---------- */
  var f, P, lv, pi, side, onRaft, raft, trips, mins, hist, busy, world, nodes, raftEl, ui = {}, best, tok = 0;

  function begin() {
    lv = f.level; pi = 0; tok++;
    f.progress(0, 2); load();
  }
  function load() {
    P = PUZ[lv][pi]; P.rowers = P.chars.some(function (c) { return c.row; });
    side = P.chars.map(function () { return 0; }); raft = 0; trips = 0; mins = 0; hist = []; busy = false;
    onRaft = P.chars.filter(function (c) { return c.stay; }).map(function (c) { return P.chars.indexOf(c); });
    var sol = plan(P, 0, 0); best = sol ? sol.cost : 0;
    build();
    f.say(P.limit ? 'Plan the trips so everyone crosses by minute ' + P.limit + '.' : 'Tap a friend to put them on the raft, then press Row across.');
  }
  function build() {
    var A = f.area; A.innerHTML = '';
    var card = GK.el('div', { class: 'gk-rc-card' }, [
      GK.el('h3', { text: 'Puzzle ' + (pi + 1) + ' of 2: ' + P.title }),
      GK.el('p', { text: P.story }),
      GK.el('ul', {}, P.rules.map(function (r) { return GK.el('li', { text: r }); })),
    ]);
    world = GK.el('div', { class: 'gk-rc-world' });
    world.innerHTML = scene(lv);
    raftEl = GK.el('div', { class: 'gk-rc-raft', html: RAFT_SVG });
    world.appendChild(raftEl);
    nodes = P.chars.map(function (c, i) {
      var b = GK.el('button', { type: 'button', class: 'gk-rc-ch', 'aria-label': c.name + (c.t ? ', ' + c.t + ' minute' + (c.t > 1 ? 's' : '') : '') + (c.tag ? ', ' + c.tag : '') });
      b.innerHTML = art(c.kind, c.small) + (c.t ? '<span class="tag">' + c.t + ' min</span>' : c.tag ? '<span class="tag">' + c.tag + '</span>' : '');
      b.addEventListener('click', function () { tapChar(i); });
      world.appendChild(b); return b;
    });
    ui.stat = GK.el('p', { class: 'gk-rc-stat' });
    ui.row = GK.el('button', { type: 'button', class: 'gk-big gk-rc-go', text: 'Row across ➜', onclick: row });
    ui.undo = GK.el('button', { type: 'button', class: 'gk-tool', text: '↶ Undo', onclick: undo });
    ui.reset = GK.el('button', { type: 'button', class: 'gk-tool', text: 'Start over', onclick: function () { GK.sfx.flip(); load(); } });
    ui.hint = GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint', onclick: hint });
    A.appendChild(card); A.appendChild(world); A.appendChild(ui.stat);
    A.appendChild(GK.el('div', { class: 'gk-tools' }, [ui.row, ui.undo, ui.hint, ui.reset]));
    place(); status();
  }
  function pos(i) {
    var k = onRaft.indexOf(i);
    if (k >= 0) {
      var c = P.chars[i], x = RAFT_X[raft] + (c.w === 2 ? 70 : (onRaft.length === 1 ? 70 : 5 + k * 130));
      if (onRaft.length === 2 && P.chars[onRaft[0]].stay && k === 1) x = RAFT_X[raft] + 135;
      return [x, RAFT_Y - 118];
    }
    var s = SLOT[i]; return side[i] ? [1000 - s[0] - 130, s[1]] : s;
  }
  function place() {
    P.chars.forEach(function (c, i) {
      var p = pos(i), n = nodes[i];
      n.style.left = (p[0] / 10) + '%'; n.style.top = (p[1] / 7) + '%';
      n.classList.toggle('aboard', onRaft.indexOf(i) >= 0);
    });
    raftEl.style.left = (RAFT_X[raft] / 10) + '%';
    if (P.limit) {
      var sun = world.querySelector('.gk-rc-sun'), r = Math.min(mins / P.limit, 1);
      sun.setAttribute('cy', 80 + r * 120); sun.setAttribute('fill', r > .7 ? '#ff8a3d' : '#ffd54a');
    }
  }
  function status() {
    var t = 'Trips: ' + trips + (P.limit ? '' : '   (fewest possible: ' + best + ')');
    if (P.limit) t += '   Time: ' + mins + ' of ' + P.limit + ' minutes';
    ui.stat.textContent = t;
    ui.undo.disabled = !hist.length;
  }
  function pad(cls) {
    var p = world && world.querySelector('.gk-rc-pad'); if (!p) return;
    p.classList.remove('hop', 'oops'); void p.getBoundingClientRect(); p.classList.add(cls);
  }
  function list(ids) { var n = ids.map(function (i) { return P.chars[i].name; }); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0]; }

  function tapChar(i) {
    if (busy) return;
    var c = P.chars[i], k = onRaft.indexOf(i);
    clearGlow();
    if (k >= 0) {
      if (c.stay) { GK.sfx.bad(); f.say(cap(c.name) + ' is the only one who can row, so she stays on the raft.', 'bad'); return; }
      onRaft.splice(k, 1); GK.sfx.pop(); place(); f.say(cap(c.name) + ' hops back onto the bank.'); return;
    }
    if (side[i] !== raft) { GK.sfx.bad(); wob([i]); f.say('The raft is on the other bank. Row it over first.', 'bad'); return; }
    var w = 0; onRaft.forEach(function (j) { w += P.chars[j].w || 1; });
    if (w + (c.w || 1) > P.cap) { GK.sfx.bad(); wob([i]); f.say(P.chars.some(function (x) { return x.w === 2; }) ? 'No room! The raft holds one grown-up OR two kits.' : 'No room! The raft only holds two.', 'bad'); return; }
    onRaft.push(i); GK.sfx.tap(); place();
    f.say(cap(c.name) + ' climbs aboard.' + (c.t ? ' (' + c.t + ' min)' : ''));
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function wob(ids) {
    ids.forEach(function (i) { var n = nodes[i]; n.classList.remove('wob'); void n.offsetWidth; n.classList.add('wob'); });
  }
  function maskNow() { var m = 0; side.forEach(function (s, i) { if (s) m |= 1 << i; }); return m; }

  function row() {
    if (busy) return;
    clearGlow();
    var why = loadOk(P, onRaft);
    if (why === 'empty') { GK.sfx.bad(); f.say('Somebody has to ride the raft to row it.', 'bad'); return; }
    if (why === 'row') { GK.sfx.bad(); f.say('Only Gran Bunny can row this raft.', 'bad'); return; }
    var nm = apply(maskNow(), onRaft), bad = safe(P, nm);
    if (bad) {
      GK.sfx.bad(); pad('oops');
      wob(bad.who.map(function (id) { for (var i = 0; i < P.chars.length; i++) if (P.chars[i].id === id) return i; return 0; }));
      f.say(bad.m + ' Try a different load.', 'bad'); return;
    }
    var dt = cost(P, onRaft);
    if (P.limit && mins + dt > P.limit) { GK.sfx.bad(); pad('oops'); f.say('That trip takes ' + dt + ' min and would end at minute ' + (mins + dt) + '. The sun sets at ' + P.limit + '! Undo or start over.', 'bad'); return; }
    hist.push({ side: side.slice(), raft: raft, onRaft: onRaft.slice(), trips: trips, mins: mins });
    busy = true; GK.sfx.vroom();
    var who = onRaft.slice(); raft = 1 - raft; who.forEach(function (i) { side[i] = raft; });
    world.classList.add('sailing'); place();
    var my = tok;
    setTimeout(function () {
      if (my !== tok) return;
      world.classList.remove('sailing'); trips++; mins += dt;
      onRaft = onRaft.filter(function (i) { return P.chars[i].stay; });
      place(); status(); busy = false; GK.sfx.pop();
      if (side.every(function (s) { return s === 1; })) return solved();
      var moved = who.filter(function (i) { return !P.chars[i].stay; });
      f.say(moved.length ? cap(list(moved)) + (moved.length > 1 ? ' step' : ' steps') + ' onto the ' + (raft ? 'far' : 'near') + ' bank.' + (P.limit ? ' That trip took ' + dt + ' min.' : '') : 'Gran Bunny rows back alone.');
    }, SAIL);
  }
  function undo() {
    if (busy || !hist.length) return;
    var h = hist.pop(); side = h.side; raft = h.raft; onRaft = h.onRaft; trips = h.trips; mins = h.mins;
    GK.sfx.flip(); clearGlow(); place(); status(); f.say('Back one trip.');
  }
  function clearGlow() { nodes && nodes.forEach(function (n) { n.classList.remove('glow'); }); }
  function nextMove() { var p = plan(P, maskNow(), raft); return p && (!P.limit || mins + p.cost <= P.limit) ? p.path[0] : null; }
  function hint() {
    if (busy) return;
    var m = nextMove(); GK.sfx.note();
    if (!m) { f.say(P.limit ? 'Everyone cannot make it before sunset from here. Undo a few trips or start over.' : 'Hmm, try Undo.', 'bad'); return; }
    clearGlow(); m.forEach(function (i) { nodes[i].classList.add('glow'); });
    f.say('Hint: send ' + list(m) + ' across next.');
  }
  function solved() {
    busy = true; GK.sfx.match(); pad('hop');
    P.chars.forEach(function (c, i) { nodes[i].classList.add('cheer'); });
    var perfect = P.limit ? true : trips === best;
    f.say(P.limit ? 'Everyone made it at minute ' + mins + ', before sunset!' : perfect ? 'Everyone is across in ' + trips + ' trips, the fewest possible!' : 'Everyone is across in ' + trips + ' trips. It can be done in ' + best + '. Try again later!', 'good');
    f.progress(pi + 1, 2);
    var my = tok;
    var next = GK.el('button', { type: 'button', class: 'gk-big gk-rc-next', text: pi === 1 ? 'Finish level ★' : 'Next puzzle ➜' });
    next.addEventListener('click', function () { if (my === tok) advance(); });
    ui.row.replaceWith(next); next.focus({ preventScroll: true });
    if (window.innerWidth < 600) next.scrollIntoView({ block: 'nearest' });
  }
  function advance() {
    tok++;
    if (pi === 1) {
      var idx = LEVELS.map(function (l) { return l.key; }).indexOf(lv);
      var T = { l1: 'Gran Bunny made it to market!', l2: 'The beaver picnic can start!', l3: 'Everyone naps in the sun!', l4: 'The lantern party is on!' }[lv];
      GK.finish(f, { title: T, text: idx < 3 ? 'You planned every trip so nobody was left in trouble. Try level ' + (idx + 2) + ': ' + LEVELS[idx + 1].label.slice(2) + '.' : 'You beat the sunset twice. That is real planning: try trips in your head before you row.', sheet: root.dataset.sheet, onReplay: begin });
      return;
    }
    pi++; GK.sfx.pop(); load();
  }

  GK.solve = function () {
    if (busy) { var nx = f.area.querySelector('.gk-rc-next'); if (nx) nx.click(); return; }
    if (!f.area.querySelector('.gk-rc-world')) return;
    var m = nextMove();
    if (!m) { load(); m = nextMove(); }
    onRaft = m.slice(); place(); row();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 2, onLevel: begin });
  begin();
})();
