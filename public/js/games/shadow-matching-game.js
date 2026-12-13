/* Nell's Shadow Show: a shadow matching game for ages 3 to 8.
   Drag the toy from the stage onto the shadow it makes. Look closely for
   missing parts, then turn the toy to fit shadows that are turned around.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SH = '#2e2446', O = ' stroke="#3a2f4a" stroke-width="3" stroke-linejoin="round"';

  /* Each thing: main parts (always in the shadow), extra parts with a name (left out to make look-alike shadows), details (color only). */
  var THINGS = [
    { k: 'cat', name: 'cat', parts: [
      ['<path d="M34 84 Q12 84 14 64 Q15 54 22 54" fill="none" stroke="#d98a2a" stroke-width="8" stroke-linecap="round"/>', 'tail'],
      ['<ellipse cx="50" cy="70" rx="22" ry="19" fill="#f2b45c"' + O + '/>'],
      ['<path d="M45 28 L46 9 L57 22Z" fill="#f2b45c"' + O + '/>', 'ear'],
      ['<path d="M64 22 L75 9 L74 30Z" fill="#f2b45c"' + O + '/>', 'ear'],
      ['<circle cx="60" cy="35" r="16" fill="#f2b45c"' + O + '/>']],
      det: '<circle cx="55" cy="32" r="2.6" fill="#3a2f4a"/><circle cx="67" cy="32" r="2.6" fill="#3a2f4a"/><path d="M58 39 h4 l-2 3z" fill="#e66a8a"/><path d="M48 40 h-10 M48 43 h-9 M72 40 h10 M72 43 h9" stroke="#3a2f4a" stroke-width="1.5"/><path d="M40 86 v-6 M58 86 v-6" stroke="#3a2f4a" stroke-width="2"/>' },
    { k: 'fish', name: 'fish', parts: [
      ['<path d="M70 50 L91 32 L91 68Z" fill="#3f8fd0"' + O + '/>', 'tail'],
      ['<path d="M36 36 Q48 16 62 36Z" fill="#3f8fd0"' + O + '/>', 'top fin'],
      ['<path d="M42 64 Q50 80 58 64Z" fill="#3f8fd0"' + O + '/>', 'bottom fin'],
      ['<ellipse cx="46" cy="50" rx="30" ry="18" fill="#6cc0f0"' + O + '/>']],
      det: '<circle cx="28" cy="46" r="4" fill="#fff" stroke="#3a2f4a" stroke-width="2"/><circle cx="27" cy="46" r="2" fill="#3a2f4a"/><path d="M38 40 Q44 50 38 60" fill="none" stroke="#3a2f4a" stroke-width="2"/><path d="M50 46 q4 4 0 8 M58 46 q4 4 0 8" fill="none" stroke="#2f6fb0" stroke-width="2"/>' },
    { k: 'teapot', name: 'teapot', parts: [
      ['<path d="M70 46 Q92 46 84 66 Q80 74 70 72" fill="none" stroke="#b9442c" stroke-width="7" stroke-linecap="round"/>', 'handle'],
      ['<path d="M30 64 L10 42 L17 39 L35 55Z" fill="#e2735a"' + O + '/>', 'spout'],
      ['<path d="M37 45 Q50 30 63 45Z" fill="#c9563e"' + O + '/><circle cx="50" cy="33" r="4.5" fill="#c9563e"' + O + '/>', 'lid'],
      ['<rect x="37" y="76" width="26" height="8" rx="3" fill="#c9563e"' + O + '/><ellipse cx="50" cy="62" rx="24" ry="19" fill="#e2735a"' + O + '/>']],
      det: '<path d="M34 58 Q50 66 66 58" fill="none" stroke="#fff3c4" stroke-width="4"/><circle cx="42" cy="54" r="2.5" fill="#fff3c4"/><circle cx="58" cy="54" r="2.5" fill="#fff3c4"/>' },
    { k: 'umbrella', name: 'umbrella', parts: [
      ['<path d="M50 50 V80 Q50 89 42 89 Q35 89 35 82" fill="none" stroke="#6b4a2a" stroke-width="5" stroke-linecap="round"/>', 'handle'],
      ['<path d="M50 28 V14" stroke="#6b4a2a" stroke-width="4" stroke-linecap="round"/>', 'tip'],
      ['<path d="M12 50 Q50 6 88 50 Q82 43 75 50 Q69 43 62.5 50 Q56 43 50 50 Q44 43 37.5 50 Q31 43 25 50 Q19 43 12 50Z" fill="#9b6ad6"' + O + '/>']],
      det: '<path d="M50 28 Q38 34 37.5 50 M50 28 Q62 34 62.5 50 M50 28 V50" fill="none" stroke="#6a3fa6" stroke-width="2"/>' },
    { k: 'snail', name: 'snail', parts: [
      ['<path d="M20 60 L13 40 M29 58 L31 38" stroke="#6f8f3a" stroke-width="3.5" stroke-linecap="round"/><circle cx="13" cy="39" r="3.5" fill="#6f8f3a"/><circle cx="31" cy="37" r="3.5" fill="#6f8f3a"/>', 'feelers'],
      ['<path d="M12 84 Q8 60 23 57 Q35 57 35 70 L84 74 Q93 82 84 85Z" fill="#b6d77a"' + O + '/>'],
      ['<circle cx="58" cy="54" r="22" fill="#e0a85a"' + O + '/>']],
      det: '<path d="M58 54 m0 0 a5 5 0 1 1 5 4 a10 10 0 1 1 -11 -12 a15 15 0 1 1 19 18" fill="none" stroke="#9a5a2a" stroke-width="2.5"/><circle cx="20" cy="67" r="2.5" fill="#3a2f4a"/><path d="M18 74 q4 3 8 0" fill="none" stroke="#3a2f4a" stroke-width="2"/>' },
    { k: 'boat', name: 'sailboat', parts: [
      ['<path d="M52 12 L66 17 L52 22Z" fill="#e2574c"' + O + '/>', 'flag'],
      ['<path d="M46 26 L46 64 L22 64Z" fill="#7bb6e8"' + O + '/>', 'small sail'],
      ['<rect x="47" y="12" width="5" height="60" fill="#8a5a36"' + O + '/><path d="M55 18 L55 64 L86 64Z" fill="#fff4d6"' + O + '/><path d="M12 70 H88 L77 87 H23Z" fill="#c2541b"' + O + '/>']],
      det: '<circle cx="34" cy="78" r="3" fill="#fff4d6"/><circle cx="50" cy="78" r="3" fill="#fff4d6"/><circle cx="66" cy="78" r="3" fill="#fff4d6"/>' },
    { k: 'rocket', name: 'rocket', parts: [
      ['<path d="M38 62 L23 82 L38 78Z" fill="#e2574c"' + O + '/>', 'fin'],
      ['<path d="M62 62 L77 82 L62 78Z" fill="#e2574c"' + O + '/>', 'fin'],
      ['<path d="M43 78 Q50 97 57 78Z" fill="#f2a541"' + O + '/>', 'flame'],
      ['<path d="M50 8 Q69 28 64 79 H36 Q31 28 50 8Z" fill="#eef2f7"' + O + '/>']],
      det: '<circle cx="50" cy="40" r="7.5" fill="#8fd0ff" stroke="#3a2f4a" stroke-width="3"/><path d="M41 22 Q50 16 59 22" fill="none" stroke="#e2574c" stroke-width="4"/><path d="M38 66 H62" stroke="#c9d3dc" stroke-width="3"/>' },
    { k: 'key', name: 'key', parts: [
      ['<path d="M70 54 V66 H77 V54Z" fill="#e0a82a"' + O + '/>', 'tooth'],
      ['<path d="M80 54 V63 H87 V54Z" fill="#e0a82a"' + O + '/>', 'tooth'],
      ['<rect x="40" y="45" width="47" height="10" rx="3" fill="#f2c14e"' + O + '/><path fill-rule="evenodd" d="M12 50a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z M21 50a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill="#f2c14e"' + O + '/>']],
      det: '<path d="M16 42 Q20 36 28 35" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/>' },
    { k: 'house', name: 'house', parts: [
      ['<rect x="63" y="20" width="11" height="22" fill="#a85a3a"' + O + '/>', 'chimney'],
      ['<path d="M50 86 V92 H86 V86Z" fill="#8a5a36"' + O + '/>', 'step'],
      ['<rect x="22" y="48" width="56" height="40" fill="#f6d9a8"' + O + '/><path d="M12 51 L50 17 L88 51Z" fill="#e2574c"' + O + '/>']],
      det: '<rect x="43" y="62" width="14" height="26" rx="2" fill="#8a5a36" stroke="#3a2f4a" stroke-width="2"/><rect x="27" y="56" width="12" height="12" fill="#8fd0ff" stroke="#3a2f4a" stroke-width="2"/><rect x="61" y="56" width="12" height="12" fill="#8fd0ff" stroke="#3a2f4a" stroke-width="2"/><circle cx="54" cy="76" r="1.6" fill="#f2c14e"/>' },
    { k: 'tree', name: 'pine tree', parts: [
      ['<path d="M50 1 l3.5 7 h7.5 l-6 4.6 l2.4 7.4 l-7.4 -4.6 l-7.4 4.6 l2.4 -7.4 l-6 -4.6 h7.5z" fill="#f2c14e"' + O + '/>', 'star'],
      ['<rect x="44" y="76" width="12" height="15" fill="#8a5a36"' + O + '/>', 'trunk'],
      ['<path d="M50 42 L85 78 H15Z" fill="#3f8a3a"' + O + '/><path d="M50 24 L76 57 H24Z" fill="#4c9a4a"' + O + '/><path d="M50 12 L70 37 H30Z" fill="#5aad56"' + O + '/>']],
      det: '<circle cx="38" cy="68" r="3" fill="#e2574c"/><circle cx="62" cy="50" r="3" fill="#2f86d6"/><circle cx="58" cy="72" r="3" fill="#f2c14e"/><circle cx="44" cy="32" r="2.6" fill="#e2574c"/>' },
    { k: 'mushroom', name: 'mushroom', parts: [
      ['<path d="M71 90 Q72 79 76 79 Q80 79 81 90Z" fill="#fff4e0"' + O + '/><path d="M65 80 Q76 62 88 80Z" fill="#f2a541"' + O + '/>', 'little mushroom'],
      ['<path d="M38 50 Q33 80 40 90 H60 Q67 80 62 50Z" fill="#fff4e0"' + O + '/><path d="M10 52 Q12 15 50 13 Q88 15 90 52 Z" fill="#e2574c"' + O + '/>']],
      det: '<circle cx="34" cy="34" r="6" fill="#fff"/><circle cx="56" cy="26" r="5" fill="#fff"/><circle cx="72" cy="40" r="6" fill="#fff"/><circle cx="48" cy="44" r="4" fill="#fff"/><circle cx="45" cy="66" r="2" fill="#3a2f4a"/><circle cx="55" cy="66" r="2" fill="#3a2f4a"/><path d="M46 73 q4 3 8 0" fill="none" stroke="#3a2f4a" stroke-width="2"/>' },
    { k: 'bird', name: 'bird', parts: [
      ['<path d="M28 56 L7 47 L11 64Z" fill="#3f7fc8"' + O + '/>', 'tail'],
      ['<path d="M74 37 L88 42 L74 47Z" fill="#f2a541"' + O + '/>', 'beak'],
      ['<path d="M40 71 V87 M51 71 V87 M36 87 H44 M47 87 H55" stroke="#d98a2a" stroke-width="3.5" stroke-linecap="round"/>', 'legs'],
      ['<ellipse cx="44" cy="58" rx="21" ry="15" fill="#5aa0e6"' + O + '/><circle cx="64" cy="40" r="12" fill="#5aa0e6"' + O + '/>']],
      det: '<circle cx="67" cy="37" r="2.6" fill="#3a2f4a"/><path d="M32 56 Q44 48 54 58 Q44 66 32 56Z" fill="#3f7fc8" stroke="#3a2f4a" stroke-width="2"/>' },
    { k: 'rabbit', name: 'rabbit', parts: [
      ['<ellipse cx="29" cy="20" rx="6" ry="16" fill="#efe6dc"' + O + '/>', 'ear'],
      ['<ellipse cx="43" cy="18" rx="6" ry="16" fill="#efe6dc"' + O + '/>', 'ear'],
      ['<circle cx="80" cy="68" r="7" fill="#fff"' + O + '/>', 'tail'],
      ['<ellipse cx="55" cy="68" rx="24" ry="19" fill="#efe6dc"' + O + '/><circle cx="36" cy="44" r="14" fill="#efe6dc"' + O + '/>']],
      det: '<ellipse cx="29" cy="20" rx="2.5" ry="10" fill="#f3b6c0"/><ellipse cx="43" cy="18" rx="2.5" ry="10" fill="#f3b6c0"/><circle cx="31" cy="41" r="2.4" fill="#3a2f4a"/><circle cx="24" cy="48" r="2" fill="#e66a8a"/><path d="M44 84 q6 -6 12 0" fill="none" stroke="#3a2f4a" stroke-width="2"/>' },
    { k: 'car', name: 'car', parts: [
      ['<path d="M28 54 L36 37 H64 L75 54Z" fill="#2f86d6"' + O + '/>', 'roof'],
      ['<rect x="84" y="58" width="6" height="6" rx="2" fill="#f2c14e"' + O + '/>', 'light'],
      ['<circle cx="28" cy="74" r="9" fill="#3a3a44"' + O + '/>', 'wheel'],
      ['<circle cx="72" cy="74" r="9" fill="#3a3a44"' + O + '/>', 'wheel'],
      ['<path d="M10 67 Q10 54 22 54 H78 Q88 54 88 66 V72 H10Z" fill="#3f9ae6"' + O + '/>']],
      det: '<path d="M38 52 L42 41 H49 V52Z M54 52 V41 H62 L69 52Z" fill="#8fd0ff"/><circle cx="28" cy="74" r="3" fill="#c9d3dc"/><circle cx="72" cy="74" r="3" fill="#c9d3dc"/><path d="M50 58 V66" stroke="#2f6fb0" stroke-width="2"/>' },
    { k: 'elephant', name: 'elephant', parts: [
      ['<path d="M17 48 Q8 64 15 82" fill="none" stroke="#8f9cb0" stroke-width="8" stroke-linecap="round"/>', 'trunk'],
      ['<path d="M82 52 L91 66" stroke="#8f9cb0" stroke-width="3.5" stroke-linecap="round"/>', 'tail'],
      ['<rect x="33" y="64" width="11" height="22" rx="3" fill="#a7b3c4"' + O + '/><rect x="64" y="64" width="11" height="22" rx="3" fill="#a7b3c4"' + O + '/><ellipse cx="55" cy="55" rx="28" ry="20" fill="#a7b3c4"' + O + '/><circle cx="28" cy="44" r="15" fill="#a7b3c4"' + O + '/>'],
      ['<ellipse cx="38" cy="42" rx="9" ry="13" fill="#bcc6d4"' + O + '/>', 'ear']],
      det: '<circle cx="23" cy="40" r="2.4" fill="#3a2f4a"/><path d="M33 86 h11 M64 86 h11" stroke="#fff" stroke-width="2"/>' },
    { k: 'plane', name: 'airplane', parts: [
      ['<path d="M15 46 L10 26 H19 L28 44Z" fill="#e2574c"' + O + '/>', 'tail'],
      ['<path d="M42 52 L58 76 H67 L60 52Z" fill="#c9d3dc"' + O + '/>', 'wing'],
      ['<path d="M10 50 Q10 43 21 43 H79 Q92 46 92 50 Q92 54 79 57 H21 Q10 57 10 50Z" fill="#eef2f7"' + O + '/>']],
      det: '<circle cx="40" cy="49" r="2.6" fill="#8fd0ff"/><circle cx="50" cy="49" r="2.6" fill="#8fd0ff"/><circle cx="60" cy="49" r="2.6" fill="#8fd0ff"/><path d="M80 46 Q86 47 88 50 H80Z" fill="#8fd0ff"/>' },
  ];

  var LEVELS = [
    { key: 'find', label: 'Find the shadow', rounds: 8, mode: 'find' },
    { key: 'look', label: 'Look closely', rounds: 10, mode: 'look' },
    { key: 'turn', label: 'Turn it to fit', rounds: 8, mode: 'turn' },
  ];

  var f, L, round, deck, cur, opts, busy, world, wall, bulbs, stageBox, toy, toyWrap, nell, rotBtns, angle, done, wrongs;
  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }

  function svgOf(t, drop, color, rot) {
    var s = '';
    t.parts.forEach(function (p, i) { if (drop !== i) s += p[0]; });
    if (color) s += t.det;
    else s = s.replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, '$1="' + SH + '"');
    return '<svg viewBox="-4 -4 108 108" aria-hidden="true" focusable="false"><g transform="rotate(' + (rot || 0) + ' 50 50)">' + s + '</g></svg>';
  }
  function extras(t) { var r = []; t.parts.forEach(function (p, i) { if (p[1]) r.push(i); }); return r; }

  function nellSvg() {
    return '<svg class="gk-sm-nell" viewBox="0 0 120 130" role="img" aria-label="Nell the owl">' +
      '<ellipse cx="60" cy="124" rx="34" ry="5" fill="rgba(0,0,0,.25)"/>' +
      '<g class="gk-sm-wing gk-sm-wl"><path d="M28 64 Q8 84 22 108 Q30 96 34 80Z" fill="#8a5a8a" stroke="#3a2f4a" stroke-width="3"/></g>' +
      '<g class="gk-sm-wing gk-sm-wr"><path d="M92 64 Q112 84 98 108 Q90 96 86 80Z" fill="#8a5a8a" stroke="#3a2f4a" stroke-width="3"/></g>' +
      '<g class="gk-sm-head"><path d="M26 70 Q22 30 34 22 L38 34 Q60 26 82 34 L86 22 Q98 30 94 70 Q94 118 60 120 Q26 118 26 70Z" fill="#b07ab0" stroke="#3a2f4a" stroke-width="3.5"/>' +
      '<ellipse cx="60" cy="94" rx="20" ry="20" fill="#e8c8e8"/><path d="M50 88 q5 4 10 0 q5 4 10 0 M48 98 q6 4 12 0 q6 4 12 0" fill="none" stroke="#b07ab0" stroke-width="2"/>' +
      '<circle cx="45" cy="55" r="13" fill="#fff" stroke="#3a2f4a" stroke-width="3"/><circle cx="75" cy="55" r="13" fill="#fff" stroke="#3a2f4a" stroke-width="3"/>' +
      '<g class="gk-sm-eyes"><circle cx="46" cy="56" r="6" fill="#3a2f4a"/><circle cx="74" cy="56" r="6" fill="#3a2f4a"/><circle cx="48" cy="54" r="2" fill="#fff"/><circle cx="76" cy="54" r="2" fill="#fff"/></g>' +
      '<path d="M56 64 L64 64 L60 74Z" fill="#f2a541" stroke="#3a2f4a" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M40 24 Q60 4 80 24 Q60 18 40 24Z" fill="#e2574c" stroke="#3a2f4a" stroke-width="2.5"/><circle cx="60" cy="10" r="4" fill="#f2c14e" stroke="#3a2f4a" stroke-width="2"/></g>' +
      '<path d="M48 118 l-4 6 M54 119 v6 M66 119 v6 M72 118 l4 6" stroke="#f2a541" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }
  function lampSvg() {
    return '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M14 54 H46 L40 46 H20Z" fill="#6b4a2a" stroke="#3a2f4a" stroke-width="2.5"/><rect x="27" y="28" width="6" height="18" fill="#8a5a36" stroke="#3a2f4a" stroke-width="2"/><path d="M12 30 L20 8 H40 L48 30Z" fill="#f2c14e" stroke="#3a2f4a" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="30" cy="30" rx="18" ry="4" fill="#fff6c8" stroke="#3a2f4a" stroke-width="2"/></svg>';
  }

  function react(cls) { nell.classList.remove('yay', 'hmm'); void nell.getBoundingClientRect(); nell.classList.add(cls); }

  function buildLevel() {
    L = lv(); round = 0; busy = false; done = [];
    var pool = L.mode === 'look' ? THINGS.filter(function (t) { return extras(t).length >= 2; }) : THINGS;
    deck = GK.shuffle(pool);
    while (deck.length < L.rounds) deck = deck.concat(GK.shuffle(pool));
    f.area.innerHTML = '';
    world = GK.el('div', { class: 'gk-sm-world' });
    world.appendChild(GK.el('div', { class: 'gk-sm-curtain l', 'aria-hidden': 'true' }));
    world.appendChild(GK.el('div', { class: 'gk-sm-curtain r', 'aria-hidden': 'true' }));
    bulbs = GK.el('div', { class: 'gk-sm-bulbs', 'aria-hidden': 'true' });
    for (var i = 0; i < L.rounds; i++) bulbs.appendChild(GK.el('span', { class: 'gk-sm-bulb' }));
    world.appendChild(bulbs);
    wall = GK.el('div', { class: 'gk-sm-wall', role: 'group', 'aria-label': 'Shadows on the screen' });
    world.appendChild(wall);
    var stage = GK.el('div', { class: 'gk-sm-stage' });
    var nb = GK.el('div', { class: 'gk-sm-nellbox' }); nb.innerHTML = nellSvg(); nell = nb.firstChild;
    stage.appendChild(nb);
    stageBox = GK.el('div', { class: 'gk-sm-spot' });
    stageBox.appendChild(GK.el('div', { class: 'gk-sm-lamp', html: lampSvg() }));
    toyWrap = GK.el('div', { class: 'gk-sm-toywrap' });
    toy = GK.el('button', { type: 'button', class: 'gk-sm-toy' });
    toyWrap.appendChild(toy);
    stageBox.appendChild(toyWrap);
    rotBtns = GK.el('div', { class: 'gk-sm-rot' });
    var left = GK.el('button', { type: 'button', class: 'gk-tool', 'aria-label': 'Turn the toy left', text: '↺ Turn' });
    var right = GK.el('button', { type: 'button', class: 'gk-tool', 'aria-label': 'Turn the toy right', text: 'Turn ↻' });
    left.addEventListener('click', function () { spin(-90); });
    right.addEventListener('click', function () { spin(90); });
    rotBtns.appendChild(left); rotBtns.appendChild(right);
    stageBox.appendChild(rotBtns);
    stage.appendChild(stageBox);
    var tools = GK.el('div', { class: 'gk-tools gk-sm-tools' });
    var hint = GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint' });
    hint.addEventListener('click', showHint);
    tools.appendChild(hint);
    stage.appendChild(tools);
    world.appendChild(stage);
    f.area.appendChild(world);
    toy.addEventListener('pointerdown', dragStart);
    toy.addEventListener('click', function () { if (!dragged) { GK.sfx.tap(); f.say(L.mode === 'turn' ? 'Turn the ' + cur.name + ' with the turn buttons, then drag it onto its shadow.' : 'Drag the ' + cur.name + ' onto its shadow, or tap the shadow you choose.'); } });
    toy.addEventListener('keydown', function (e) { if (L.mode === 'turn' && (e.key === 'r' || e.key === 'R')) { e.preventDefault(); spin(90); } });
    nextRound();
  }

  function nextRound() {
    busy = false; wrongs = 0; angle = 0;
    cur = deck[round];
    var others = GK.shuffle(THINGS.filter(function (t) { return t !== cur; }));
    opts = [];
    if (L.mode === 'find') {
      opts = [{ t: cur, drop: -1, rot: 0, ok: true }, { t: others[0], drop: -1, rot: 0 }, { t: others[1], drop: -1, rot: 0 }];
    } else if (L.mode === 'look') {
      var ex = GK.shuffle(extras(cur));
      opts = [{ t: cur, drop: -1, rot: 0, ok: true }, { t: cur, drop: ex[0], rot: 0 }, { t: cur, drop: ex[1], rot: 0 }, { t: others[0], drop: -1, rot: 0 }];
    } else {
      var rs = [90, 180, 270];
      opts = [{ t: cur, drop: -1, rot: GK.pick(rs), ok: true }, { t: others[0], drop: -1, rot: GK.pick([0, 90, 180, 270]) }, { t: others[1], drop: -1, rot: GK.pick([0, 90, 180, 270]) }];
    }
    opts = GK.shuffle(opts);
    wall.innerHTML = '';
    wall.className = 'gk-sm-wall n' + opts.length;
    opts.forEach(function (o, i) {
      var b = GK.el('button', { type: 'button', class: 'gk-sm-shadow', 'aria-label': 'Shadow ' + (i + 1) + ' of ' + opts.length });
      b.innerHTML = svgOf(o.t, o.drop, false, o.rot) + '<span class="gk-sm-lit">' + svgOf(o.t, o.drop, true, o.rot) + '</span>';
      b.addEventListener('click', function () { if (!dragged) choose(o, b); });
      o.el = b;
      wall.appendChild(b);
    });
    toy.innerHTML = svgOf(cur, -1, true, 0);
    toy.setAttribute('aria-label', 'The ' + cur.name + (L.mode === 'turn' ? ', turned 0 degrees' : ''));
    setAngle(0, true);
    toyWrap.classList.remove('gone'); toyWrap.style.transform = '';
    toy.classList.remove('in'); void toy.offsetWidth; toy.classList.add('in');
    rotBtns.style.display = L.mode === 'turn' ? '' : 'none';
    f.progress(round, L.rounds);
    if (round === 0) f.say(L.mode === 'find' ? 'Nell puts a ' + cur.name + ' by the lamp. Drag it onto the shadow it makes!' :
      L.mode === 'look' ? 'Some shadows are missing a part. Check every part of the ' + cur.name + ' before you drop it.' :
      'The shadows are turned around! Turn the ' + cur.name + ' until it fits, then drag it onto its shadow.');
    else f.say(L.mode === 'turn' ? 'Find the shadow of the ' + cur.name + ', then turn it to fit.' : 'Which shadow belongs to the ' + cur.name + '?');
  }

  function setAngle(a, instant) {
    angle = a;
    if (instant) { toy.style.transition = 'none'; toy.style.transform = 'rotate(' + a + 'deg)'; void toy.offsetWidth; toy.style.transition = ''; }
    else toy.style.transform = 'rotate(' + a + 'deg)';
    if (L.mode === 'turn') toy.setAttribute('aria-label', 'The ' + cur.name + ', turned ' + (((a % 360) + 360) % 360) + ' degrees');
  }
  function spin(d) { if (busy) return; GK.sfx.flip(); setAngle(angle + d); }
  function norm(a) { return ((a % 360) + 360) % 360; }

  /* ---------- Dragging ---------- */
  var drag = null, dragged = false;
  function dragStart(e) {
    if (busy || e.button > 0) return;
    dragged = false;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    toy.setPointerCapture(e.pointerId);
    toy.addEventListener('pointermove', dragMove);
    toy.addEventListener('pointerup', dragEnd);
    toy.addEventListener('pointercancel', dragEnd);
  }
  function dragMove(e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.abs(dx) + Math.abs(dy) < 8) return;
    if (!dragged) { dragged = true; toyWrap.classList.add('drag'); GK.sfx.pop(); }
    toyWrap.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.06)';
    var hit = under(e.clientX, e.clientY);
    opts.forEach(function (o) { o.el.classList.toggle('hover', o === hit); });
  }
  function dragEnd(e) {
    toy.removeEventListener('pointermove', dragMove);
    toy.removeEventListener('pointerup', dragEnd);
    toy.removeEventListener('pointercancel', dragEnd);
    toyWrap.classList.remove('drag');
    opts.forEach(function (o) { o.el.classList.remove('hover'); });
    if (!drag) return;
    drag = null;
    if (!dragged) return;
    var hit = under(e.clientX, e.clientY);
    if (hit) choose(hit, hit.el);
    else { toyWrap.style.transform = ''; f.say('Drop the ' + cur.name + ' right on top of a shadow.'); }
    setTimeout(function () { dragged = false; }, 50);
  }
  function under(x, y) {
    for (var i = 0; i < opts.length; i++) {
      var r = opts[i].el.getBoundingClientRect();
      if (x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6) return opts[i];
    }
    return null;
  }

  /* ---------- Checking ---------- */
  function flyTo(btn) {
    var a = toyWrap.getBoundingClientRect(), b = btn.getBoundingClientRect();
    var cur0 = toyWrap.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
    var ox = cur0 ? +cur0[1] : 0, oy = cur0 ? +cur0[2] : 0;
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2) + ox, dy = (b.top + b.height / 2) - (a.top + a.height / 2) + oy;
    toyWrap.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + (b.width / a.width).toFixed(3) + ')';
  }

  function choose(o, btn) {
    if (busy) return;
    if (o.ok && (L.mode !== 'turn' || norm(angle) === norm(o.rot))) { right(o, btn); return; }
    wrongs++;
    GK.bad(); GK.flash(btn, false); react('hmm');
    toyWrap.style.transform = '';
    var msg;
    if (o.ok) msg = 'Yes, that is the ' + cur.name + '\'s shadow! But it is turned a different way. Turn the ' + cur.name + ' and try again.';
    else if (o.t === cur && o.drop >= 0) msg = 'So close! That shadow has no ' + cur.parts[o.drop][1] + '. Your ' + cur.name + ' has ' + (cur.parts[o.drop][1] === 'legs' ? 'legs' : 'a ' + cur.parts[o.drop][1]) + '.';
    else msg = 'Hmm, that shadow looks like a ' + o.t.name + '. Look for the shape of a ' + cur.name + '.';
    if (wrongs >= 2 && !o.ok) { msg += ' Nell is pointing at the right one.'; hintGlow(); }
    f.say(msg, 'bad');
  }

  function right(o, btn) {
    busy = true;
    GK.sfx.match();
    flyTo(btn);
    setTimeout(function () {
      toyWrap.classList.add('gone');
      btn.classList.add('lit');
      GK.good(btn); react('yay');
      bulbs.children[round].classList.add('on');
      done.push(cur.name);
      round++;
      f.progress(round, L.rounds);
      f.say(GK.pick(['That is the ' + cur.name + '! The shadow comes to life.', 'A perfect match! Nell claps for the ' + cur.name + '.', 'Yes! The ' + cur.name + ' fits its shadow exactly.']), 'good');
      setTimeout(function () {
        if (round >= L.rounds) {
          GK.finish(f, {
            title: 'The shadow show is a hit!',
            text: 'You matched ' + L.rounds + ' shadows' + (L.mode === 'turn' ? ', even the turned ones' : L.mode === 'look' ? ' and spotted every missing part' : '') + '. ' +
              (L.mode === 'find' ? 'Try Look closely next for tricky look-alikes.' : L.mode === 'look' ? 'Try Turn it to fit next.' : 'Nell says you have super shape eyes.'),
            sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again',
          });
          return;
        }
        nextRound();
      }, REDUCED ? 700 : 1400);
    }, REDUCED ? 60 : 420);
  }

  function hintGlow() {
    opts.forEach(function (o) { o.el.classList.toggle('tip', !!o.ok); });
  }
  function showHint() {
    if (busy) return;
    GK.sfx.pop();
    var good = opts.filter(function (o) { return o.ok; })[0];
    if (L.mode === 'turn' && norm(angle) !== norm(good.rot)) {
      var diff = norm(good.rot - angle);
      f.say('Nell says: press ' + (diff === 270 ? '↺ Turn once.' : diff === 90 ? 'Turn ↻ once.' : 'a turn button two times.'));
      return;
    }
    if (L.mode === 'look') {
      var main = cur.parts.filter(function (p) { return p[1]; }).map(function (p) { return p[1]; });
      var uniq = main.filter(function (x, i) { return main.indexOf(x) === i; });
      f.say('Nell says: count the parts. Your ' + cur.name + ' has ' + uniq.join(', ') + '. Find the shadow with all of them.');
      hintGlow();
      return;
    }
    hintGlow();
    f.say('Nell is pointing at the right shadow. Drag the ' + cur.name + ' there!');
  }

  f = GK.frame({ root: root, levels: LEVELS, rounds: 8, onLevel: buildLevel });
  buildLevel();

  GK.solve = function () {
    if (busy || !opts || !wall || !document.body.contains(wall)) return;
    var good = opts.filter(function (o) { return o.ok; })[0];
    if (L.mode === 'turn') setAngle(good.rot, true);
    choose(good, good.el);
  };
})();
