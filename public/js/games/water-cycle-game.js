/* Drip's Water Cycle Journey: a planning puzzle about the water cycle for ages 9 to 10.
   Use the sun, cold air, wind, rain and gravity to move Drip the water droplet from place
   to place. Every move is a real water cycle process. Plan the shortest trip for 3 stars.
   Facts checked on 2026-12-31 against the USGS Water Science School water cycle for kids
   page, the NOAA water cycle education page and the National Weather Service water cycle page.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var THE = ['the ocean', 'the farm field', 'the lake', 'the forest', 'the mountain'];
  var TOOLS = {
    heat: { label: 'Sun heat', icon: '☀️' },
    cool: { label: 'Cool air', icon: '❄️' },
    left: { label: 'Wind left', icon: '⬅️' },
    right: { label: 'Wind right', icon: '➡️' },
    fall: { label: 'Rain or snow', icon: '🌧️' },
    flow: { label: 'Flow downhill', icon: '〰️' },
    soak: { label: 'Soak in', icon: '⤵️' },
    roots: { label: 'Roots drink', icon: '🌱' },
  };
  var BADGES = [
    { k: 'evap', t: 'Evaporation' }, { k: 'cond', t: 'Condensation' }, { k: 'prec', t: 'Precipitation' },
    { k: 'run', t: 'Runoff and collection' }, { k: 'melt', t: 'Melting', lv: 1 }, { k: 'infil', t: 'Infiltration', lv: 2 },
    { k: 'gw', t: 'Groundwater flow', lv: 2 }, { k: 'trans', t: 'Transpiration', lv: 2 },
  ];
  var BASIC = ['heat', 'cool', 'left', 'right', 'fall', 'flow'];
  var LEVELS = [
    { key: 'rain', label: '1 Rain trips', tools: BASIC, trips: [
      { a: ['liquid', 0], g: ['liquid', 2], t: 'Fill the lake for the ducks', d: 'Drip is splashing in the ocean. The ducks need more water in their lake.' },
      { a: ['liquid', 2], g: ['liquid', 1], t: 'Rain on the thirsty farm field', d: 'The corn is drooping. Can Drip get from the lake to the field as rain?' },
      { a: ['liquid', 4], g: ['liquid', 0], t: 'Take the mountain stream home', d: 'Drip is in a stream high on the mountain. Find the shortest way back to the ocean.' },
      { a: ['liquid', 0], g: ['liquid', 3], t: 'Water the forest', d: 'The trees are far from the ocean. Plan a long trip through the sky.' },
    ] },
    { key: 'snow', label: '2 Snow trips', tools: BASIC, trips: [
      { a: ['liquid', 0], g: ['snow', 4], t: 'Build the mountain snowcap', d: 'The mountain top is freezing cold. Get Drip up there as snow.' },
      { a: ['snow', 4], g: ['liquid', 2], t: 'Spring melt fills the lake', d: 'Spring is here. Drip is snow on the mountain. Bring Drip to the lake, and watch out for too much sun.' },
      { a: ['liquid', 2], via: [['snow', 4]], g: ['liquid', 0], t: 'Snowcap first, then the ocean', d: 'Visit the snowcap (the gold star), then end the trip in the ocean.' },
      { a: ['liquid', 1], via: [['snow', 4]], g: ['liquid', 3], t: 'Snowcap first, then the forest', d: 'Drip is a puddle on the farm. Become snow on the mountain, then end up in the forest.' },
    ] },
    { key: 'under', label: '3 Underground', tools: BASIC.concat(['soak', 'roots']), trips: [
      { a: ['liquid', 2], g: ['ground', 1], t: 'Refill the water under the farm', d: 'The farm well is low. Drip has to end up as groundwater under the farm field.' },
      { a: ['ground', 3], g: ['cloud', 4], t: 'From tree roots to a mountain cloud', d: 'Drip is groundwater under the forest. Get Drip into a cloud over the mountain.' },
      { a: ['liquid', 0], via: [['ground', 3]], g: ['liquid', 2], t: 'Sneak into the lake from below', d: 'Travel underground through the forest soil (the gold star), then seep into the lake.' },
      { a: ['liquid', 0], via: [['snow', 4], ['plant', 3]], g: ['liquid', 0], t: 'The grand tour', d: 'Visit the snowcap and a forest tree (both gold stars) in any order, then come home to the ocean.' },
    ] },
  ];
  var LIQ = [[80, 384], [236, 380], [405, 388], [530, 384], [652, 318]];
  function pos(s, c) {
    if (s === 'liquid') return LIQ[c];
    if (s === 'vapor') return [80 + 160 * c, 250];
    if (s === 'cloud') return [80 + 160 * c, 104];
    if (s === 'snow') return [722, 182];
    if (s === 'ground') return [80 + 160 * c, 488];
    return c === 3 ? [572, 300] : [250, 346];
  }
  function where(s, c) {
    if (s === 'liquid') return c === 0 ? 'water in the ocean' : c === 2 ? 'water in the lake' : c === 4 ? 'a stream on the mountain slope' : 'a puddle on ' + THE[c];
    if (s === 'vapor') return 'water vapor above ' + THE[c];
    if (s === 'cloud') return 'a cloud droplet over ' + THE[c];
    if (s === 'snow') return 'snow on the mountain top';
    if (s === 'ground') return 'groundwater under ' + THE[c];
    return 'inside a ' + (c === 3 ? 'tree' : 'corn plant') + ' in ' + THE[c];
  }

  /* ---------- The rules of Drip's world ---------- */
  function step(st, t) {
    var s = st.s, c = st.c;
    if (t === 'heat') {
      if (s === 'liquid') return { s: 'vapor', c: c, p: 'Evaporation', b: 'evap', m: 'The sun warmed Drip in ' + THE[c] + ' until Drip turned into water vapor, a gas that floats up into the sky. That is evaporation.' };
      if (s === 'snow') return { s: 'liquid', c: 4, p: 'Melting', b: 'melt', m: 'Warm spring sun melted the snow. Drip is liquid water again, in a stream on the mountain slope.' };
      if (s === 'plant') return { s: 'vapor', c: c, p: 'Transpiration', b: 'trans', m: 'Drip reached a leaf and slipped out through a tiny hole into the air as vapor. Plants do this all day. That is transpiration.' };
      if (s === 'vapor') return { e: 'Drip is already water vapor, and warm air keeps vapor floating. What would turn vapor back into a droplet?' };
      if (s === 'cloud') return { e: 'Drip is a droplet in a cloud, high in the cold air. To come back down, the cloud has to drop its water.' };
      return { e: 'The sun cannot reach Drip deep in the ground. Something with roots could pull Drip up.' };
    }
    if (t === 'cool') {
      if (s === 'vapor') return { s: 'cloud', c: c, p: 'Condensation', b: 'cond', m: 'High up, the cold air cooled the vapor back into a tiny liquid droplet. Lots of tiny droplets make a cloud. That is condensation.' };
      if (s === 'cloud') return { e: 'Drip is already in a cloud. Move the cloud with the wind, or let it rain.' };
      if (s === 'snow') return { e: 'Brr! Drip is snow already. Snow needs warmth to melt.' };
      return { e: 'Cooling will not lift Drip off the ground. Liquid water needs heat to become vapor first.' };
    }
    if (t === 'left' || t === 'right') {
      var d = t === 'left' ? -1 : 1;
      if (s === 'vapor' || s === 'cloud') {
        var n = c + d;
        if (n < 0 || n > 4) return { e: 'That is the edge of Drip\'s world. Try blowing the other way.' };
        return { s: s, c: n, p: 'Wind', m: (s === 'cloud' ? 'The wind pushed Drip\'s cloud' : 'The wind carried the vapor') + ' over ' + THE[n] + '.' };
      }
      return { e: 'Wind moves vapor and clouds around the sky, but right now Drip is ' + where(s, c) + '.' };
    }
    if (t === 'fall') {
      if (s === 'cloud') {
        if (c === 4) return { s: 'snow', c: 4, p: 'Precipitation (snow)', b: 'prec', m: 'The cloud droplets joined into heavier drops. Over the freezing mountain top they came down as snow, and Drip landed on the snowcap. That is precipitation.' };
        return { s: 'liquid', c: c, p: 'Precipitation (rain)', b: 'prec', m: 'The cloud droplets joined into heavier drops and fell as rain on ' + THE[c] + '. That is precipitation.' };
      }
      if (s === 'vapor') return { e: 'Vapor is a gas, so it floats. It has to cool into a cloud droplet before it can fall.' };
      return { e: 'Drip is not in a cloud. Only clouds can rain or snow.' };
    }
    if (t === 'flow') {
      if (s === 'liquid') {
        if (c === 0) return { e: 'Drip is in the ocean, the lowest place of all. Water cannot flow any lower from here.' };
        var to = { 1: 0, 2: 0, 3: 2, 4: 3 }[c];
        if (c === 2) return { s: 'liquid', c: 0, p: 'Collection', b: 'run', m: 'Drip flowed out of the lake and down the river, past the farm, and collected in the ocean. Rivers carry water to the sea.' };
        if (to === 3) return { s: 'liquid', c: 3, p: 'Runoff', b: 'run', m: 'Drip ran down the steep mountain slope to the forest floor. Water flowing over land is called runoff.' };
        return { s: 'liquid', c: to, p: 'Runoff and collection', b: 'run', m: 'Drip ran downhill over the land and collected in ' + THE[to] + '. Water flowing over land is called runoff.' };
      }
      if (s === 'ground') {
        var g = c === 1 ? 0 : 2;
        return { s: 'liquid', c: g, p: 'Groundwater flow', b: 'gw', m: 'Groundwater moves slowly through spaces in soil and rock. Drip seeped sideways into the bottom of ' + THE[g] + '.' };
      }
      if (s === 'snow') return { e: 'Snow stays on the mountain until it melts. Warm it up first.' };
      if (s === 'plant') return { e: 'Drip is inside a plant now. Plants let water out through their leaves.' };
      return { e: 'Only water on the land or under it can flow downhill. Drip is up in the air.' };
    }
    if (t === 'soak') {
      if (s === 'liquid' && (c === 1 || c === 3)) return { s: 'ground', c: c, p: 'Infiltration', b: 'infil', m: 'Drip soaked into the soil and trickled down into tiny spaces between bits of dirt and rock. Now Drip is groundwater. That is infiltration.' };
      if (s === 'liquid' && c === 4) return { e: 'The mountain slope is steep rock, so water runs off instead of soaking in. Look for soft soil lower down.' };
      if (s === 'liquid') return { e: 'Drip is in open water. Soaking in needs soil, like the farm field or the forest floor.' };
      return { e: 'Drip has to be a puddle on soil to soak into the ground.' };
    }
    if (t === 'roots') {
      if (s === 'ground') return { s: 'plant', c: c, p: 'Root uptake', b: '', m: c === 3 ? 'A big tree drank Drip up through its roots and carried Drip up the trunk toward its leaves.' : 'The corn plants drank Drip up through their roots and up toward their leaves.' };
      return { e: 'Roots drink water from the soil. Drip has to be groundwater under the farm or the forest first.' };
    }
    return { e: 'Try another tool.' };
  }

  /* ---------- Planner: finds the shortest trip (for par, hints and the test hook) ---------- */
  function mark(s, c, m, trip) { (trip.via || []).forEach(function (v, i) { if (v[0] === s && v[1] === c) m |= 1 << i; }); return m; }
  function full(trip) { return (1 << (trip.via || []).length) - 1; }
  function isGoal(st, trip) { return st.s === trip.g[0] && st.c === trip.g[1] && st.m === full(trip); }
  function plan(from, trip, tools) {
    var q = [{ st: from, path: [] }], seen = {};
    seen[from.s + from.c + from.m] = 1;
    while (q.length) {
      var it = q.shift();
      if (isGoal(it.st, trip)) return it.path;
      for (var i = 0; i < tools.length; i++) {
        var r = step(it.st, tools[i]); if (r.e) continue;
        var ns = { s: r.s, c: r.c, m: mark(r.s, r.c, it.st.m, trip) }, k = ns.s + ns.c + ns.m;
        if (seen[k]) continue; seen[k] = 1; q.push({ st: ns, path: it.path.concat(tools[i]) });
      }
    }
    return [];
  }

  /* ---------- Art ---------- */
  function S(tag, attrs, html) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (html) n.innerHTML = html; return n; }
  function sceneHtml() {
    var h = '<defs><linearGradient id="gk-wc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc8f5"/><stop offset="1" stop-color="#e4f6ff"/></linearGradient>' +
      '<linearGradient id="gk-wc-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a95e0"/><stop offset="1" stop-color="#1d5fa8"/></linearGradient></defs>' +
      '<rect width="800" height="440" fill="url(#gk-wc-sky)"/>' +
      '<rect width="800" height="165" fill="#d8ecff" opacity=".45"/>' +
      '<path d="M0 165H800" stroke="#7aa6d6" stroke-width="2.5" stroke-dasharray="10 8"/>' +
      '<text x="420" y="156" text-anchor="middle" font-size="20" font-weight="700" fill="#4b77a8">cold air up high</text>' +
      '<text x="420" y="192" text-anchor="middle" font-size="20" font-weight="700" fill="#d98a1c" opacity=".8">warm air near the ground</text>' +
      '<path d="M232 96q6-6 12 0q6-6 12 0M600 70q5-5 10 0q5-5 10 0" stroke="#3d5a75" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<g class="gk-wc-sun"><g class="gk-wc-rays" stroke="#f2b31c" stroke-width="5" stroke-linecap="round">' +
      '<path d="M48 14V5M48 82V91M14 48H5M82 48H91M24 24L18 18M72 24L78 18M24 72L18 78M72 72L78 78"/></g>' +
      '<circle cx="48" cy="48" r="26" fill="#ffd54a" stroke="#e0a000" stroke-width="4"/>' +
      '<circle cx="40" cy="45" r="3.2" fill="#6b4a00"/><circle cx="56" cy="45" r="3.2" fill="#6b4a00"/><path d="M40 55q8 6 16 0" stroke="#6b4a00" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
      '<g fill="#fff" opacity=".7"><ellipse cx="300" cy="60" rx="36" ry="13"/><ellipse cx="322" cy="50" rx="22" ry="14"/><ellipse cx="520" cy="44" rx="30" ry="11"/></g>' +
      // mountain
      '<path d="M598 440L720 140L800 250V440Z" fill="#8f9bb2" stroke="#4a5470" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M690 214L720 140L756 196L744 204L732 194L718 210L704 200Z" fill="#fff" stroke="#4a5470" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M694 238q-20 40-34 70t-22 110" stroke="#5aa7e6" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>' +
      // ocean
      '<rect x="0" y="372" width="166" height="148" fill="url(#gk-wc-sea)"/>' +
      '<path d="M0 372q14-10 28 0t28 0 28 0 28 0 28 0 28 0" stroke="#bfe6ff" stroke-width="4" fill="none"/>' +
      '<path d="M18 416q10-6 20 0M110 430q10-6 20 0M50 494q10-6 20 0" stroke="#8cc9f5" stroke-width="3" fill="none"/>' +
      // land
      '<path d="M166 396H330Q360 396 368 408H446Q454 396 480 398H604L598 440H166Z" fill="#7cc35a" stroke="#3f7d2c" stroke-width="3"/>' +
      '<rect x="166" y="432" width="634" height="88" fill="#9b6b45"/>' +
      '<rect x="166" y="470" width="634" height="50" fill="#4f8fd6" opacity=".8"/>' +
      '<path d="M166 470q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" stroke="#9cc8ee" stroke-width="3" fill="none"/>' +
      '<g fill="#c99a6e"><circle cx="210" cy="452" r="4"/><circle cx="300" cy="460" r="3"/><circle cx="470" cy="448" r="4"/><circle cx="620" cy="458" r="3"/><circle cx="740" cy="450" r="4"/></g>' +
      '<g fill="#cfe6ff" opacity=".8"><circle cx="230" cy="500" r="3"/><circle cx="330" cy="492" r="3"/><circle cx="450" cy="506" r="3"/><circle cx="600" cy="496" r="3"/><circle cx="700" cy="508" r="3"/></g>' +
      '<text x="786" y="508" text-anchor="end" font-size="18" font-weight="700" fill="#fff">groundwater</text>' +
      // river from lake to ocean
      '<path d="M340 408C300 412 290 418 250 416S190 408 166 404" stroke="#4aa3e8" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      // lake
      '<ellipse cx="406" cy="410" rx="62" ry="16" fill="#3a95e0" stroke="#1d5fa8" stroke-width="3"/>' +
      '<path d="M372 408q8-4 16 0M412 414q8-4 16 0" stroke="#bfe6ff" stroke-width="3" fill="none"/>' +
      '<g class="gk-wc-duck"><ellipse cx="440" cy="402" rx="11" ry="7" fill="#fff" stroke="#555" stroke-width="2"/><circle cx="448" cy="394" r="5" fill="#fff" stroke="#555" stroke-width="2"/><path d="M452 394l6 1-6 2z" fill="#f2a541"/></g>' +
      // farm: barn and corn
      '<path d="M172 396V366L188 352L204 366V396Z" fill="#d6533f" stroke="#7a2a1e" stroke-width="3" stroke-linejoin="round"/><rect x="182" y="378" width="12" height="18" fill="#fff" stroke="#7a2a1e" stroke-width="2"/>' +
      '<g class="gk-wc-corn" stroke="#3f7d2c" stroke-width="3" stroke-linecap="round" fill="#8fd26a">';
    [222, 246, 270, 294, 316].forEach(function (x, i) {
      var top = 350 + (i % 2) * 8;
      h += '<path d="M' + x + ' 396V' + top + '"/><path d="M' + x + ' ' + (top + 18) + 'q-12-4-14-14q10 2 14 10M' + x + ' ' + (top + 30) + 'q12-4 14-14q-10 2-14 10"/><ellipse cx="' + (x + 3) + '" cy="' + (top + 8) + '" rx="4" ry="8" fill="#f2c94c" stroke="#b58a1a" stroke-width="2"/>';
    });
    h += '</g>' +
      // forest
      '<g stroke="#2f5d22" stroke-width="3"><rect x="500" y="356" width="10" height="42" fill="#8a5a36"/><circle cx="505" cy="344" r="26" fill="#5fb04a"/>' +
      '<rect x="563" y="330" width="16" height="68" fill="#8a5a36"/><circle cx="571" cy="300" r="46" fill="#4ea23e"/><circle cx="548" cy="290" r="20" fill="#68bf52"/><circle cx="596" cy="286" r="18" fill="#68bf52"/></g>' +
            '<g font-size="21" font-weight="800" fill="#fff" text-anchor="middle" stroke="#3b2a1a" stroke-width="4" paint-order="stroke" stroke-linejoin="round"><text x="80" y="460">Ocean</text><text x="236" y="460">Farm</text><text x="406" y="460">Lake</text><text x="560" y="460">Forest</text><text x="720" y="460">Mountain</text></g>';
    return h;
  }
  function dripHtml() {
    return '<g class="gk-wc-in">' +
      '<g class="gk-wc-puff" fill="#fff" stroke="#9db9d8" stroke-width="3"><circle cx="-34" cy="8" r="22"/><circle cx="34" cy="8" r="22"/><circle cx="-12" cy="-12" r="26"/><circle cx="16" cy="-14" r="24"/><rect x="-50" y="4" width="100" height="26" rx="13"/></g>' +
      '<g class="gk-wc-puff2" fill="#fff"><circle cx="-34" cy="8" r="19"/><circle cx="34" cy="8" r="19"/><circle cx="-12" cy="-12" r="23"/><circle cx="16" cy="-14" r="21"/><rect x="-48" y="6" width="96" height="22" rx="11"/></g>' +
      '<g class="gk-wc-flake" stroke="#7fb6e8" stroke-width="4" stroke-linecap="round"><path d="M0 -40V40M-35 -20L35 20M-35 20L35 -20"/></g>' +
      '<circle class="gk-wc-halo" r="30" fill="#5f8fc6" opacity=".5"/>' +
      '<circle class="gk-wc-glow" r="30" fill="#9be07a" opacity=".55"/>' +
      '<g class="gk-wc-wig" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"><path d="M-30 18q-6-8 0-16t0-16"/><path d="M30 18q6-8 0-16t0-16"/></g>' +
      '<path class="gk-wc-body" d="M0 -30C10 -16 22 -4 22 8A22 22 0 0 1 -22 8C-22 -4 -10 -16 0 -30Z" stroke-width="3.5"/>' +
      '<ellipse cx="-9" cy="-2" rx="4" ry="7" fill="#fff" opacity=".6"/>' +
      '<g class="gk-wc-eyes" fill="#1b3550"><circle cx="-7" cy="6" r="3.2"/><circle cx="7" cy="6" r="3.2"/></g>' +
      '<path class="gk-wc-smile" d="M-7 15q7 6 14 0" stroke="#1b3550" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
      '<ellipse class="gk-wc-o" cx="0" cy="17" rx="3.5" ry="4" fill="#1b3550"/>' +
      '</g>';
  }
  function flowerHtml(x, i) {
    var cols = ['#f26d8f', '#f2a541', '#b37be0', '#f2d14e'];
    return '<g class="gk-wc-flower" transform="translate(' + x + ' 434)"><path d="M0 0V-22" stroke="#3f7d2c" stroke-width="3"/>' +
      '<g fill="' + cols[i % 4] + '" stroke="#7a3550" stroke-width="1.5"><circle cx="0" cy="-30" r="6"/><circle cx="7" cy="-24" r="6"/><circle cx="-7" cy="-24" r="6"/><circle cx="4" cy="-17" r="6"/><circle cx="-4" cy="-17" r="6"/></g>' +
      '<circle cx="0" cy="-23" r="4" fill="#ffe27a"/></g>';
  }

  /* ---------- Game state ---------- */
  var f, L, tripI, trip, cur, hist, moves, par, stars, used, busy, svg, drip, marks, fxg, garden, cardT, cardD, cardGoal, cardNow, movesEl, logEl, badgeEl, toolBtns, ghost, drag, skipClick;

  function lvObj(k) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === k) return LEVELS[i]; return LEVELS[0]; }
  function lvIndex() { return LEVELS.indexOf(L); }

  function build() {
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-wc' });
    var card = GK.el('div', { class: 'gk-wc-card' });
    cardT = GK.el('h3', { class: 'gk-wc-title' }); cardD = GK.el('p', { class: 'gk-wc-desc' });
    cardGoal = GK.el('p', { class: 'gk-wc-goal' }); cardNow = GK.el('p', { class: 'gk-wc-now' });
    movesEl = GK.el('p', { class: 'gk-wc-moves' });
    card.appendChild(cardT); card.appendChild(cardD); card.appendChild(cardGoal); card.appendChild(cardNow); card.appendChild(movesEl);
    var world = GK.el('div', { class: 'gk-wc-world' });
    svg = S('svg', { viewBox: '0 0 800 520', class: 'gk-wc-svg', role: 'img', 'aria-label': 'A valley with the ocean, a farm field, a lake, a forest and a snowy mountain, with Drip the water droplet' }, sceneHtml());
    garden = S('g', {}); marks = S('g', {}); fxg = S('g', { 'aria-hidden': 'true' });
    drip = S('g', { class: 'gk-wc-drip' }, dripHtml());
    svg.appendChild(garden); svg.appendChild(marks); svg.appendChild(drip); svg.appendChild(fxg);
    world.appendChild(svg);
    var tools = GK.el('div', { class: 'gk-wc-tools' + (L.tools.length > 6 ? ' gk-wc-tools8' : ''), role: 'group', 'aria-label': 'Water cycle tools' });
    toolBtns = {};
    L.tools.forEach(function (t) {
      var b = GK.el('button', { type: 'button', class: 'gk-wc-tool gk-wc-t-' + t }, [GK.el('span', { class: 'gk-wc-ico', 'aria-hidden': 'true', text: TOOLS[t].icon }), GK.el('span', { text: TOOLS[t].label })]);
      b.addEventListener('click', function () { if (skipClick) { skipClick = false; return; } use(t, b); });
      b.addEventListener('pointerdown', function (e) { drag = { t: t, b: b, x: e.clientX, y: e.clientY, on: false, id: e.pointerId }; });
      toolBtns[t] = b; tools.appendChild(b);
    });
    var row = GK.el('div', { class: 'gk-wc-row' });
    var hint = GK.el('button', { type: 'button', class: 'gk-wc-small', text: '💡 Hint' });
    var undo = GK.el('button', { type: 'button', class: 'gk-wc-small', text: '↩ Undo' });
    var again = GK.el('button', { type: 'button', class: 'gk-wc-small', text: '🔄 Restart trip' });
    hint.addEventListener('click', doHint); undo.addEventListener('click', doUndo); again.addEventListener('click', function () { GK.sfx.pop(); startTrip(); });
    row.appendChild(hint); row.appendChild(undo); row.appendChild(again);
    logEl = GK.el('ol', { class: 'gk-wc-log', 'aria-label': 'Drip\'s trip so far' });
    badgeEl = GK.el('div', { class: 'gk-wc-badges', 'aria-label': 'Water cycle processes you have used' });
    BADGES.forEach(function (bd) {
      if ((bd.lv || 0) > lvIndex()) return;
      badgeEl.appendChild(GK.el('span', { class: 'gk-wc-badge', 'data-k': bd.k, text: bd.t }));
    });
    wrap.appendChild(card); wrap.appendChild(world); wrap.appendChild(tools); wrap.appendChild(row); wrap.appendChild(logEl); wrap.appendChild(badgeEl);
    f.area.appendChild(wrap);
  }

  function place(instant) {
    var p = pos(cur.s, cur.c);
    drip.setAttribute('class', 'gk-wc-drip st-' + cur.s + (instant ? ' gk-wc-now0' : ''));
    drip.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)';
    if (instant) { void drip.getBoundingClientRect(); drip.classList.remove('gk-wc-now0'); }
    cardNow.textContent = 'Drip is now: ' + where(cur.s, cur.c);
    movesEl.textContent = 'Moves: ' + moves + '   Best possible: ' + par;
    (trip.via || []).forEach(function (v, i) {
      var star = marks.querySelector('[data-via="' + i + '"]');
      if (star) star.classList.toggle('got', !!(cur.m & (1 << i)));
    });
  }

  function drawMarks() {
    marks.innerHTML = '';
    var g = pos(trip.g[0], trip.g[1]);
    marks.appendChild(S('g', { class: 'gk-wc-target', transform: 'translate(' + g[0] + ' ' + g[1] + ')' },
      '<circle r="40" fill="#fff" fill-opacity=".25" stroke="#ff7a59" stroke-width="4" stroke-dasharray="9 7" class="gk-wc-ring"/>' +
      '<path d="M26 -44V-12" stroke="#7a3a22" stroke-width="3"/><path d="M27 -44h22l-6 7 6 7h-22z" fill="#ff7a59" stroke="#7a3a22" stroke-width="2"/>'));
    (trip.via || []).forEach(function (v, i) {
      var p = pos(v[0], v[1]);
      marks.appendChild(S('g', { class: 'gk-wc-via', 'data-via': i, transform: 'translate(' + (p[0] - 34) + ' ' + (p[1] - 30) + ')' },
        '<path d="M0 -16L5 -5L17 -5L7 2L11 14L0 7L-11 14L-7 2L-17 -5L-5 -5Z" stroke="#8a6a10" stroke-width="2.5" stroke-linejoin="round"/>'));
    });
  }

  function startTrip() {
    trip = L.trips[tripI];
    cur = { s: trip.a[0], c: trip.a[1], m: 0 }; cur.m = mark(cur.s, cur.c, 0, trip);
    hist = []; moves = 0; busy = false;
    par = plan(cur, trip, L.tools).length;
    cardT.textContent = 'Trip ' + (tripI + 1) + ' of ' + L.trips.length + ': ' + trip.t;
    cardD.textContent = trip.d;
    cardGoal.innerHTML = '';
    cardGoal.appendChild(GK.el('strong', { text: 'Goal: ' }));
    cardGoal.appendChild(document.createTextNode('Drip as ' + where(trip.g[0], trip.g[1]) + ' (the orange flag).'));
    logEl.innerHTML = '';
    drawMarks(); place(true);
    f.progress(tripI, L.trips.length);
    f.say('Plan Drip\'s trip, then press a tool or drag it onto the valley. Shortest trip earns 3 stars.');
  }

  function hop(kind) {
    var inner = drip.querySelector('.gk-wc-in'); if (!inner || !inner.animate || REDUCED) return;
    if (kind === 'oops') inner.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(0)' }], { duration: 600 });
    else inner.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-16px) scale(1.08,.94)' }, { transform: 'translateY(0) scale(1)' }], { duration: 450, easing: 'ease-out' });
  }
  function mood(m) { drip.classList.remove('oops', 'yay'); if (m) { drip.classList.add(m); setTimeout(function () { drip.classList.remove(m); }, 1100); } }

  function anim(node, frames, ms, delay) {
    fxg.appendChild(node);
    if (node.animate && !REDUCED) node.animate(frames, { duration: ms, delay: delay || 0, easing: 'ease-out', fill: 'both' });
    setTimeout(function () { node.remove(); }, (REDUCED ? 500 : ms + (delay || 0) + 60));
  }
  function fx(r, from, to) {
    var a = pos(from.s, from.c), b = pos(to.s, to.c), i;
    if (r.p === 'Evaporation' || r.p === 'Transpiration' || r.p === 'Melting') {
      var sun = svg.querySelector('.gk-wc-sun'); sun.classList.add('hot'); setTimeout(function () { sun.classList.remove('hot'); }, 900);
      if (r.p !== 'Melting') for (i = 0; i < 3; i++) anim(S('path', { d: 'M' + (a[0] - 20 + i * 20) + ' ' + a[1] + 'q-8-12 0-24t0-24', stroke: '#fff', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }), [{ transform: 'translateY(0)', opacity: 0.95 }, { transform: 'translateY(-90px)', opacity: 0 }], 900, i * 120);
    }
    if (r.p === 'Condensation') for (i = 0; i < 6; i++) {
      var ang = i * Math.PI / 3, x = b[0] + Math.cos(ang) * 58, y = b[1] + Math.sin(ang) * 40;
      anim(S('path', { d: 'M' + x + ' ' + (y - 9) + 'v18M' + (x - 8) + ' ' + (y - 5) + 'l16 10M' + (x - 8) + ' ' + (y + 5) + 'l16 -10', stroke: '#5b9de0', 'stroke-width': 3, 'stroke-linecap': 'round' }), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.2)' }], 800, i * 50);
    }
    if (r.p === 'Wind') {
      var dir = b[0] > a[0] ? 1 : -1;
      for (i = 0; i < 3; i++) {
        var y2 = a[1] - 30 + i * 30, x0 = a[0] - dir * 60;
        anim(S('path', { d: 'M' + x0 + ' ' + y2 + 'h' + dir * 90 + 'q' + dir * 18 + ' 0 ' + dir * 18 + '-12', stroke: '#fff', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }), [{ transform: 'translateX(0)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'translateX(' + dir * 140 + 'px)', opacity: 0 }], 800, i * 90);
      }
    }
    if (r.b === 'prec') {
      var snow = to.s === 'snow';
      for (i = 0; i < 9; i++) {
        var dx = a[0] - 44 + i * 11, dy = a[1] + 30;
        var n = snow ? S('circle', { cx: dx, cy: dy, r: 5, fill: '#fff', stroke: '#7fb6e8', 'stroke-width': 2 }) : S('path', { d: 'M' + dx + ' ' + dy + 'c3 5 5 8 5 11a5 5 0 0 1-10 0c0-3 2-6 5-11z', fill: '#4fa7f0' });
        anim(n, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + (b[1] - dy - 10) + 'px)', opacity: 0.2 }], snow ? 1000 : 700, (i % 3) * 110);
      }
    }
    if (r.p === 'Infiltration' || r.p === 'Groundwater flow' || r.p.indexOf('ollection') >= 0) {
      var c = r.p === 'Infiltration' ? a : b;
      anim(S('ellipse', { cx: c[0], cy: c[1] + 14, rx: 14, ry: 5, fill: 'none', stroke: '#fff', 'stroke-width': 3 }), [{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(2.6)', opacity: 0 }], 800);
    }
    if (r.p === 'Root uptake') {
      var tree = svg.querySelector('.gk-wc-corn');
      anim(S('circle', { cx: b[0], cy: b[1], r: 50, fill: '#c8f5a6', opacity: 0.6 }), [{ transform: 'scale(.3)', opacity: 0.8 }, { transform: 'scale(1)', opacity: 0 }], 800);
      if (tree && from.c === 1) { tree.classList.add('gk-wc-perk'); setTimeout(function () { tree.classList.remove('gk-wc-perk'); }, 900); }
    }
  }
  function sfx(r) {
    var p = r.p;
    if (p === 'Evaporation' || p === 'Transpiration') GK.sfx.pop();
    else if (p === 'Condensation') GK.sfx.match();
    else if (p === 'Wind' || p === 'Melting') GK.sfx.flip();
    else if (r.b === 'prec') GK.sfx.note();
    else if (p.indexOf('ollection') >= 0 || p === 'Groundwater flow') GK.sfx.coin();
    else GK.sfx.count(moves);
  }

  function use(t, btn) {
    if (busy) return;
    var r = step(cur, t);
    if (r.e) {
      GK.bad(); if (btn) { GK.flash(btn, false); setTimeout(function () { btn.classList.remove('gk-no'); }, 700); } mood('oops'); hop('oops');
      f.say(r.e, 'bad');
      return;
    }
    busy = true;
    var from = cur;
    hist.push(cur);
    cur = { s: r.s, c: r.c, m: mark(r.s, r.c, from.m, trip) };
    moves++;
    fx(r, from, cur); sfx(r); place(false); mood('yay'); setTimeout(function () { hop(); }, 300);
    if (btn) { GK.flash(btn, true); setTimeout(function () { btn.classList.remove('gk-ok'); }, 700); }
    logEl.appendChild(GK.el('li', { class: 'gk-wc-chip' + (r.b ? ' k-' + r.b : ''), text: r.p }));
    if (r.b) { var bd = badgeEl.querySelector('[data-k="' + r.b + '"]'); if (bd && !bd.classList.contains('on')) { bd.classList.add('on'); } }
    var got = (cur.m & ~from.m) ? ' Gold star collected!' : '';
    f.say(r.m + got, got ? 'good' : '');
    setTimeout(function () { busy = false; if (isGoal(cur, trip)) tripDone(); }, REDUCED ? 250 : 760);
  }

  function tripDone() {
    busy = true;
    var st = moves <= par ? 3 : moves <= par + 3 ? 2 : 1;
    stars += st;
    GK.good(drip); mood('yay'); hop();
    var x = [212, 262, 306, 492][tripI] || 300;
    garden.insertAdjacentHTML('beforeend', flowerHtml(x, tripI));
    f.progress(tripI + 1, L.trips.length);
    var line = 'Trip done in ' + moves + ' moves. ' + (st === 3 ? 'That is the shortest trip possible! 3 stars.' : 'The shortest trip is ' + par + ' moves. ' + st + (st === 1 ? ' star.' : ' stars.') + ' Restart any time to try for 3.');
    f.say(line, 'good');
    setTimeout(function () {
      tripI++;
      if (tripI >= L.trips.length) {
        var names = [].map.call(badgeEl.querySelectorAll('.gk-wc-badge.on'), function (n) { return n.textContent.toLowerCase(); });
        GK.finish(f, {
          title: 'All ' + L.trips.length + ' trips done!',
          text: 'You earned ' + stars + ' of ' + (L.trips.length * 3) + ' stars and used ' + names.length + ' water cycle processes: ' + names.join(', ') + '. Drip is ready for the next level.',
          sheet: root.dataset.sheet,
          onReplay: function () { start(f.level); },
        });
        var end = f.area.querySelector('.gk-end');
        if (end) { marks.innerHTML = ''; fxg.innerHTML = ''; svg.setAttribute('class', 'gk-wc-svg gk-wc-endpic'); svg.setAttribute('aria-label', 'Drip\'s valley with a flower for every finished trip'); end.insertBefore(svg, end.querySelector('h2')); }
        return;
      }
      startTrip();
    }, REDUCED ? 1200 : 2100);
  }

  function doHint() {
    if (busy) return;
    var p = plan(cur, trip, L.tools); if (!p.length) return;
    var b = toolBtns[p[0]]; GK.sfx.tap();
    b.classList.remove('gk-wc-hint'); void b.offsetWidth; b.classList.add('gk-wc-hint');
    setTimeout(function () { b.classList.remove('gk-wc-hint'); }, 2200);
    f.say('Hint: try ' + TOOLS[p[0]].label + ' next. From here the trip can be done in ' + p.length + (p.length === 1 ? ' more move.' : ' more moves.'));
  }
  function doUndo() {
    if (busy || !hist.length) return;
    GK.sfx.tap(); cur = hist.pop(); moves--; if (logEl.lastChild) logEl.lastChild.remove();
    place(false); f.say('Back one step. Drip is ' + where(cur.s, cur.c) + ' again.');
  }

  /* drag a tool onto the valley */
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (!drag.on && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 14) {
      drag.on = true;
      ghost = GK.el('div', { class: 'gk-wc-ghost', 'aria-hidden': 'true', text: TOOLS[drag.t].icon });
      document.body.appendChild(ghost);
    }
    if (drag.on && ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
  });
  window.addEventListener('pointerup', function (e) {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.on) return;
    if (ghost) { ghost.remove(); ghost = null; }
    skipClick = true; setTimeout(function () { skipClick = false; }, 60);
    var r = svg && svg.getBoundingClientRect();
    if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) use(d.t, d.b);
  });
  window.addEventListener('pointercancel', function () { drag = null; if (ghost) { ghost.remove(); ghost = null; } });

  function start(key) {
    L = lvObj(key); tripI = 0; stars = 0; busy = false;
    build(); startTrip();
  }

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 4, onLevel: start });
  GK.solve = function () {
    if (busy || !trip || !f.area.querySelector('.gk-wc')) return;
    var p = plan(cur, trip, L.tools);
    if (p.length) use(p[0], toolBtns[p[0]]);
  };
  start(f.level);
})();
