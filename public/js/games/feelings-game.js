/* Tulu's Feelings Garden: a feelings and emotions game for ages 3 to 5.
   Match feeling faces, build Tulu the bear's face for a feeling, then pick a
   calm-down idea when Tulu has a big feeling. Each right answer grows a flower.
   Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var FEEL = {
    happy: { word: 'happy', color: '#ffc83d', brow: 'soft', eyes: 'smile', mouth: 'smile', tip: 'A happy face has a big smile and smiling eyes.' },
    sad: { word: 'sad', color: '#4a9be8', brow: 'sad', eyes: 'dot', mouth: 'frown', tip: 'A sad face has a mouth that turns down, and sometimes a tear.' },
    angry: { word: 'angry', color: '#e8483b', brow: 'angry', eyes: 'dot', mouth: 'tight', tip: 'An angry face has eyebrows pulled down in the middle.' },
    scared: { word: 'scared', color: '#9b6ad8', brow: 'worry', eyes: 'wide', mouth: 'wavy', tip: 'A scared face has big wide eyes and a wobbly mouth.' },
    surprised: { word: 'surprised', color: '#f28a2e', brow: 'high', eyes: 'wide', mouth: 'o', tip: 'A surprised face has eyebrows way up and a round O mouth.' },
  };
  var KEYS = ['happy', 'sad', 'angry', 'scared', 'surprised'];
  var BROWS = { soft: 'happy', sad: 'sad', angry: 'angry', worry: 'scared', high: 'surprised' };
  var MOUTHS = { smile: 'happy', frown: 'sad', tight: 'angry', wavy: 'scared', o: 'surprised' };
  var FRIENDS = [
    { name: 'Bunny', fur: '#f6c6d6', dark: '#a86a82', ears: 'bunny' },
    { name: 'Kitty', fur: '#c9ccd6', dark: '#6a6e80', ears: 'cat' },
    { name: 'Mouse', fur: '#d8c7b4', dark: '#7a6450', ears: 'mouse' },
    { name: 'Puppy', fur: '#e8b37a', dark: '#8a5a2a', ears: 'pup' },
  ];
  var TULU = { name: 'Tulu', fur: '#e9a54a', dark: '#8a5418', ears: 'bear' };

  /* Situations: a small picture and a sentence for a grown-up to read */
  var SIT = {
    kite: { feel: 'happy', text: 'Tulu got a new kite!', art: '<path d="M50 14 L78 44 L50 78 L22 44Z" fill="#e8483b" stroke="#8a2a20" stroke-width="3"/><path d="M50 14 V78 M22 44 H78" stroke="#ffd23f" stroke-width="3"/><path d="M50 78 q-8 8 0 14 q8 6 0 12" fill="none" stroke="#555" stroke-width="2"/><path d="M46 88 l8 -4 M46 100 l8 -4" stroke="#3a8fd6" stroke-width="4"/>' },
    icecream: { feel: 'sad', text: 'Tulu dropped the ice cream.', art: '<path d="M14 92 Q50 80 86 92" fill="none" stroke="#7cc46a" stroke-width="6"/><ellipse cx="44" cy="86" rx="22" ry="9" fill="#ffb3c8"/><circle cx="40" cy="76" r="14" fill="#ffb3c8"/><path d="M58 70 L84 54 L80 82Z" fill="#e3a65a" stroke="#a8702a" stroke-width="2"/><path d="M64 70 L80 62 M66 78 L82 70" stroke="#a8702a" stroke-width="2"/>' },
    blocks: { feel: 'angry', text: 'Someone knocked down Tulu’s block tower.', art: '<rect x="14" y="76" width="22" height="22" rx="3" fill="#3a8fd6" transform="rotate(-12 25 87)"/><rect x="40" y="80" width="22" height="22" rx="3" fill="#ffd23f"/><rect x="66" y="70" width="22" height="22" rx="3" fill="#e8483b" transform="rotate(20 77 81)"/><rect x="34" y="52" width="22" height="22" rx="3" fill="#4fb35a" transform="rotate(35 45 63)"/><path d="M20 40 l6 6 M80 36 l-6 8 M50 26 v8" stroke="#555" stroke-width="3" stroke-linecap="round"/>' },
    thunder: { feel: 'scared', text: 'A big, loud thunderstorm!', art: '<ellipse cx="50" cy="40" rx="34" ry="18" fill="#8a93a8"/><circle cx="34" cy="34" r="14" fill="#8a93a8"/><circle cx="60" cy="28" r="16" fill="#8a93a8"/><path d="M52 52 L40 74 H52 L44 96 L68 66 H56 L64 52Z" fill="#ffd23f" stroke="#b8861a" stroke-width="2"/><path d="M24 64 l-4 10 M78 62 l-4 10" stroke="#4a9be8" stroke-width="4" stroke-linecap="round"/>' },
    gift: { feel: 'surprised', text: 'Pop! A present jumped open!', art: '<rect x="24" y="60" width="52" height="38" rx="4" fill="#4fb35a"/><rect x="45" y="60" width="10" height="38" fill="#ffd23f"/><path d="M50 60 V36" stroke="#555" stroke-width="3" stroke-dasharray="4 3"/><circle cx="50" cy="26" r="13" fill="#ff8fb3"/><circle cx="46" cy="24" r="2" fill="#222"/><circle cx="54" cy="24" r="2" fill="#222"/><circle cx="50" cy="31" r="3" fill="#222"/><path d="M18 30 l8 4 M82 30 l-8 4 M50 6 v6" stroke="#f28a2e" stroke-width="3" stroke-linecap="round"/>' },
    balloon: { feel: 'sad', text: 'Tulu’s balloon floated away.', art: '<ellipse cx="62" cy="30" rx="16" ry="20" fill="#e8483b"/><path d="M62 50 q-6 10 -2 18 q4 8 -4 16" fill="none" stroke="#555" stroke-width="2"/><path d="M14 92 Q50 82 86 92" fill="none" stroke="#7cc46a" stroke-width="6"/><circle cx="28" cy="72" r="10" fill="#e9a54a"/><path d="M28 62 l2 -10" stroke="#8a5418" stroke-width="3" stroke-linecap="round"/>' },
    night: { feel: 'scared', text: 'The room is very dark at night.', art: '<rect x="8" y="8" width="84" height="84" rx="12" fill="#2a2f66"/><path d="M66 22 a18 18 0 1 0 10 32 a14 14 0 1 1 -10 -32Z" fill="#ffe680"/><g fill="#fff"><circle cx="26" cy="26" r="2"/><circle cx="40" cy="50" r="2"/><circle cx="24" cy="74" r="2"/><circle cx="78" cy="78" r="2"/></g>' },
  };
  var CALM = {
    breathe: { good: true, label: 'Take 3 deep breaths', breath: true, art: '<circle cx="30" cy="50" r="18" fill="#e9a54a"/><path d="M52 40 q14 -6 26 0 M52 52 q16 0 30 0 M52 64 q14 6 26 0" fill="none" stroke="#4a9be8" stroke-width="5" stroke-linecap="round"/>' },
    teddy: { good: true, label: 'Belly breaths with a teddy', breath: true, art: '<circle cx="34" cy="30" r="9" fill="#b07a3c"/><circle cx="66" cy="30" r="9" fill="#b07a3c"/><circle cx="50" cy="48" r="22" fill="#c98a44"/><ellipse cx="50" cy="56" rx="9" ry="7" fill="#f2d2a8"/><circle cx="42" cy="44" r="3" fill="#222"/><circle cx="58" cy="44" r="3" fill="#222"/><path d="M36 76 q14 10 28 0" fill="none" stroke="#e8483b" stroke-width="5" stroke-linecap="round"/>' },
    sit: { good: true, label: 'Sit quietly with a grown-up', art: '<circle cx="34" cy="30" r="12" fill="#7a5a3a"/><rect x="22" y="44" width="24" height="34" rx="10" fill="#3a8fd6"/><circle cx="66" cy="44" r="9" fill="#e9a54a"/><rect x="57" y="55" width="18" height="24" rx="8" fill="#ffc83d"/><path d="M48 36 a6 6 0 0 1 10 0 a6 6 0 0 1 10 0 q0 8 -10 14 q-10 -6 -10 -14Z" fill="#ff6f8f"/>' },
    walk: { good: true, label: 'Go for a walk with a grown-up', art: '<path d="M14 84 Q50 74 86 84" fill="none" stroke="#7cc46a" stroke-width="6"/><path d="M30 66 h22 q10 0 12 8 h-34Z" fill="#3a8fd6"/><path d="M30 66 v-16 h12 v8" fill="#3a8fd6"/><path d="M60 46 h18 q8 0 10 6 h-28Z" fill="#e8483b"/><path d="M60 46 v-12 h10 v6" fill="#e8483b"/>' },
    say: { good: true, label: 'Say how you feel', art: '<path d="M16 22 h68 a8 8 0 0 1 8 8 v32 a8 8 0 0 1 -8 8 h-40 l-14 14 v-14 h-14 a8 8 0 0 1 -8 -8 v-32 a8 8 0 0 1 8 -8Z" fill="#fff" stroke="#4a9be8" stroke-width="4"/><circle cx="36" cy="46" r="5" fill="#4a9be8"/><circle cx="50" cy="46" r="5" fill="#4a9be8"/><circle cx="64" cy="46" r="5" fill="#4a9be8"/>' },
    throwit: { good: false, label: 'Throw the toys', why: 'Throwing toys can hurt someone or break things. Big feelings are OK, throwing is not.', art: '<rect x="20" y="56" width="20" height="20" rx="3" fill="#ffd23f" transform="rotate(-20 30 66)"/><circle cx="66" cy="34" r="12" fill="#e8483b"/><path d="M44 54 l14 -12 M46 66 l18 -8" stroke="#999" stroke-width="3" stroke-dasharray="4 4"/>' },
    yell: { good: false, label: 'Yell at a friend', why: 'Yelling at a friend can hurt their feelings. Try telling a grown-up instead.', art: '<circle cx="34" cy="50" r="18" fill="#e9a54a"/><ellipse cx="40" cy="56" rx="6" ry="8" fill="#5a2a10"/><path d="M58 36 l20 -8 M60 50 h24 M58 64 l20 8" stroke="#e8483b" stroke-width="5" stroke-linecap="round"/>' },
    stomp: { good: false, label: 'Kick the blocks over', why: 'Kicking things can hurt your feet and break toys. Let’s pick a calm idea.', art: '<rect x="54" y="50" width="20" height="20" rx="3" fill="#4fb35a" transform="rotate(25 64 60)"/><rect x="70" y="70" width="16" height="16" rx="3" fill="#3a8fd6"/><path d="M14 70 h26 q8 0 10 6 h-36Z" fill="#7a5a3a"/>' },
  };
  var GOOD = ['breathe', 'teddy', 'sit', 'walk', 'say'], BAD = ['throwit', 'yell', 'stomp'];

  var LEVELS = [
    { key: 'match', label: '1 Match faces', rounds: 8 },
    { key: 'build', label: '2 Make a face', rounds: 6 },
    { key: 'calm', label: '3 Calm down', rounds: 5 },
  ];
  var f, L, round, busy = false, cur, garden, stage, tulu, card, opts, picked, breaths, drag = null, skipClick = false;

  var gen = 0;
  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }

  /* ---------- Face art (head centered at 0,0, radius 50) ---------- */
  function ears(a) {
    var fur = a.fur, d = a.dark;
    if (a.ears === 'bunny') return '<ellipse cx="-22" cy="-62" rx="11" ry="32" fill="' + fur + '" stroke="' + d + '" stroke-width="3"/><ellipse cx="22" cy="-62" rx="11" ry="32" fill="' + fur + '" stroke="' + d + '" stroke-width="3"/><ellipse cx="-22" cy="-60" rx="5" ry="22" fill="#ffe0ea"/><ellipse cx="22" cy="-60" rx="5" ry="22" fill="#ffe0ea"/>';
    if (a.ears === 'cat') return '<path d="M-44 -18 L-38 -60 L-12 -44Z M44 -18 L38 -60 L12 -44Z" fill="' + fur + '" stroke="' + d + '" stroke-width="3" stroke-linejoin="round"/><path d="M-38 -26 L-35 -50 L-20 -42Z M38 -26 L35 -50 L20 -42Z" fill="#ffd0dc"/>';
    if (a.ears === 'mouse') return '<circle cx="-40" cy="-38" r="22" fill="' + fur + '" stroke="' + d + '" stroke-width="3"/><circle cx="40" cy="-38" r="22" fill="' + fur + '" stroke="' + d + '" stroke-width="3"/><circle cx="-40" cy="-38" r="12" fill="#ffd0dc"/><circle cx="40" cy="-38" r="12" fill="#ffd0dc"/>';
    if (a.ears === 'pup') return '<path d="M-36 -36 Q-66 -30 -56 12 Q-44 16 -36 -6Z M36 -36 Q66 -30 56 12 Q44 16 36 -6Z" fill="' + d + '"/>';
    return '<circle cx="-36" cy="-40" r="15" fill="' + fur + '" stroke="' + d + '" stroke-width="3"/><circle cx="36" cy="-40" r="15" fill="' + fur + '" stroke="' + d + '" stroke-width="3"/><circle cx="-36" cy="-40" r="7" fill="#f6d3a0"/><circle cx="36" cy="-40" r="7" fill="#f6d3a0"/>';
  }
  function browSvg(k) {
    var s = ' fill="none" stroke="#3a2410" stroke-width="4.5" stroke-linecap="round"/>';
    if (k === 'soft') return '<path d="M-28 -24 Q-19 -27 -10 -25"' + s + '<path d="M10 -25 Q19 -27 28 -24"' + s;
    if (k === 'sad') return '<path d="M-28 -20 L-10 -28"' + s + '<path d="M10 -28 L28 -20"' + s;
    if (k === 'angry') return '<path d="M-28 -28 L-9 -19"' + s + '<path d="M9 -19 L28 -28"' + s;
    if (k === 'worry') return '<path d="M-28 -30 Q-20 -40 -10 -36"' + s + '<path d="M10 -36 Q20 -40 28 -30"' + s;
    return '<path d="M-28 -32 Q-19 -50 -10 -34"' + s + '<path d="M10 -34 Q19 -50 28 -32"' + s;
  }
  function eyesSvg(k, feel) {
    if (k === 'smile') return '<path d="M-26 -10 Q-19 -18 -12 -10 M12 -10 Q19 -18 26 -10" fill="none" stroke="#2a1408" stroke-width="4.5" stroke-linecap="round"/>';
    if (k === 'wide') return '<circle cx="-19" cy="-10" r="9" fill="#fff" stroke="#2a1408" stroke-width="2.5"/><circle cx="19" cy="-10" r="9" fill="#fff" stroke="#2a1408" stroke-width="2.5"/><circle cx="-19" cy="-9" r="4.5" fill="#2a1408"/><circle cx="19" cy="-9" r="4.5" fill="#2a1408"/>';
    var e = '<circle cx="-19" cy="-9" r="6" fill="#2a1408"/><circle cx="19" cy="-9" r="6" fill="#2a1408"/><circle cx="-17" cy="-11" r="2" fill="#fff"/><circle cx="21" cy="-11" r="2" fill="#fff"/>';
    if (feel === 'sad') e += '<path d="M-22 0 q-4 8 0 11 q4 -3 0 -11Z" fill="#7cc3ef" stroke="#3a8fd6" stroke-width="1.5"/>';
    return e;
  }
  function mouthSvg(k) {
    var s = ' fill="none" stroke="#2a1408" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
    if (k === 'smile') return '<path d="M-18 16 Q0 34 18 16Z" fill="#a8323a" stroke="#2a1408" stroke-width="3.5" stroke-linejoin="round"/><path d="M-8 24 Q0 30 8 24" fill="#ff8a9a"/>';
    if (k === 'frown') return '<path d="M-14 28 Q0 16 14 28"' + s;
    if (k === 'tight') return '<path d="M-14 22 Q-7 19 0 22 Q7 25 14 22"' + s;
    if (k === 'wavy') return '<path d="M-16 24 q4 -5 8 0 q4 5 8 0 q4 -5 8 0 q4 5 8 0" transform="translate(0 0)"' + s;
    return '<ellipse cx="0" cy="22" rx="8" ry="10" fill="#a8323a" stroke="#2a1408" stroke-width="3.5"/>';
  }
  function head(a, feel, parts) {
    var F = FEEL[feel] || FEEL.happy, p = parts || { brow: F.brow, eyes: F.eyes, mouth: F.mouth };
    var cheeks = feel === 'angry' ? '#ff6a5a' : '#ff9a8a';
    var muzzle = a.ears === 'bear' || a.ears === 'pup' ? '<ellipse cx="0" cy="16" rx="26" ry="20" fill="#f6d3a0"/>' : '';
    return ears(a) +
      '<circle r="50" fill="' + a.fur + '" stroke="' + a.dark + '" stroke-width="3.5"/>' + muzzle +
      '<circle cx="-32" cy="12" r="7" fill="' + cheeks + '" opacity="' + (feel === 'angry' ? '.9' : '.55') + '"/><circle cx="32" cy="12" r="7" fill="' + cheeks + '" opacity="' + (feel === 'angry' ? '.9' : '.55') + '"/>' +
      '<g class="gk-fg-brow">' + (p.brow ? browSvg(p.brow) : '') + '</g>' +
      '<g class="gk-fg-eyes">' + eyesSvg(p.eyes || 'dot', feel) + '</g>' +
      '<ellipse cx="0" cy="6" rx="6" ry="4.5" fill="#3a2410"/>' +
      '<g class="gk-fg-mouth">' + (p.mouth ? mouthSvg(p.mouth) : '') + '</g>';
  }
  function tuluSvg(feel, parts) {
    return '<svg class="gk-fg-tulu" viewBox="-80 -100 160 230" role="img" aria-label="Tulu the bear">' +
      '<ellipse cx="0" cy="122" rx="54" ry="8" fill="rgba(40,70,20,.25)"/>' +
      '<ellipse cx="0" cy="78" rx="44" ry="44" fill="' + TULU.fur + '" stroke="' + TULU.dark + '" stroke-width="3.5"/>' +
      '<ellipse cx="0" cy="86" rx="26" ry="28" fill="#f6d3a0"/>' +
      '<ellipse class="gk-fg-arm gk-fg-arml" cx="-42" cy="66" rx="12" ry="22" fill="' + TULU.fur + '" stroke="' + TULU.dark + '" stroke-width="3"/>' +
      '<ellipse class="gk-fg-arm gk-fg-armr" cx="42" cy="66" rx="12" ry="22" fill="' + TULU.fur + '" stroke="' + TULU.dark + '" stroke-width="3"/>' +
      '<ellipse cx="-22" cy="118" rx="16" ry="9" fill="' + TULU.dark + '"/><ellipse cx="22" cy="118" rx="16" ry="9" fill="' + TULU.dark + '"/>' +
      '<g class="gk-fg-head">' + head(TULU, feel, parts) + '</g></svg>';
  }
  function friendSvg(a, feel, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="-80 -100 160 160" aria-hidden="true" focusable="false">' + head(a, feel) + '</svg>';
  }
  function flowerSvg(feel, withFace) {
    var c = FEEL[feel].color, petals = '';
    for (var i = 0; i < 6; i++) petals += '<ellipse cx="0" cy="-34" rx="16" ry="24" fill="' + c + '" stroke="rgba(0,0,0,.18)" stroke-width="2" transform="rotate(' + (i * 60) + ')"/>';
    return '<svg viewBox="-60 -60 120 170" aria-hidden="true" focusable="false"><path d="M0 30 V108" stroke="#3a8a3a" stroke-width="7"/><path d="M0 80 q-24 -6 -30 -24 q22 0 30 18 M0 92 q24 -6 30 -24 q-22 0 -30 18" fill="#5fb35a"/>' + petals +
      (withFace ? '<g transform="scale(.62)"><circle r="46" fill="#fff6d8"/>' + faceOnly(feel) + '</g>' : '<circle r="18" fill="#fff6d8"/>') + '</svg>';
  }
  function faceOnly(feel) { var F = FEEL[feel]; return browSvg(F.brow) + eyesSvg(F.eyes, feel) + '<ellipse cx="0" cy="6" rx="6" ry="4.5" fill="#3a2410"/>' + mouthSvg(F.mouth); }

  /* ---------- World ---------- */
  function buildLevel() {
    L = lv(); round = 0; busy = false; gen++; breathing = false;
    f.area.innerHTML = '';
    var world = GK.el('div', { class: 'gk-fg-world' });
    world.innerHTML = '<svg class="gk-fg-bg" viewBox="0 0 700 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="700" height="420" fill="#cdeeff"/><circle cx="610" cy="64" r="38" fill="#ffe36a"/><circle cx="610" cy="64" r="52" fill="#ffe36a" opacity=".25"/>' +
      '<g fill="#fff"><ellipse cx="140" cy="60" rx="54" ry="18"/><ellipse cx="176" cy="48" rx="34" ry="18"/><ellipse cx="420" cy="90" rx="46" ry="14"/></g>' +
      '<path d="M0 260 Q160 210 350 250 T700 236 V420 H0Z" fill="#9fdc7a"/><path d="M0 330 Q200 300 400 330 T700 320 V420 H0Z" fill="#7cc95e"/>' +
      '<rect x="40" y="150" width="22" height="130" rx="8" fill="#9a6a3a"/><circle cx="51" cy="130" r="56" fill="#5fb35a"/><circle cx="20" cy="160" r="30" fill="#5fb35a"/><circle cx="86" cy="156" r="32" fill="#5fb35a"/>' +
      '<g fill="#ff6f8f"><circle cx="24" cy="120" r="6"/><circle cx="70" cy="104" r="6"/><circle cx="84" cy="150" r="6"/></g></svg>';
    stage = GK.el('div', { class: 'gk-fg-stage' });
    world.appendChild(stage);
    garden = GK.el('div', { class: 'gk-fg-garden', 'aria-label': 'Feelings garden' });
    for (var i = 0; i < L.rounds; i++) garden.appendChild(GK.el('span', { class: 'gk-fg-plot' }));
    world.appendChild(garden);
    f.area.appendChild(world);
    nextRound();
  }

  function setStage(html) { stage.innerHTML = html; }
  function plant(feel) {
    var plot = garden.children[round];
    if (!plot) return;
    plot.innerHTML = flowerSvg(feel, false);
    plot.classList.add('on');
    plot.setAttribute('aria-label', FEEL[feel].word + ' flower');
  }

  function nextRound() {
    busy = false; picked = {}; breaths = 0;
    f.progress(round, L.rounds);
    if (round >= L.rounds) return done();
    if (L.key === 'match') roundMatch();
    else if (L.key === 'build') roundBuild();
    else roundCalm();
  }

  /* ---------- Level 1: match the face ---------- */
  var matchOrder = [];
  function roundMatch() {
    if (round === 0) matchOrder = GK.shuffle(KEYS).concat(GK.shuffle(KEYS)).slice(0, L.rounds);
    var feel = matchOrder[round], friend = FRIENDS[round % FRIENDS.length];
    cur = { feel: feel, friend: friend };
    var others = GK.shuffle(KEYS.filter(function (k) { return k !== feel; })).slice(0, 2);
    var choices = GK.shuffle([feel].concat(others));
    setStage('');
    var top = GK.el('div', { class: 'gk-fg-top' });
    var fbox = GK.el('div', { class: 'gk-fg-friend gk-fg-drop', html: friendSvg(friend, feel, 'gk-fg-fsvg') + '<span class="gk-fg-basket" aria-hidden="true"></span>' });
    fbox.setAttribute('aria-label', friend.name + ' feels ' + feel);
    var tbox = GK.el('div', { class: 'gk-fg-tbox', html: tuluSvg('happy') });
    top.appendChild(tbox); top.appendChild(fbox);
    stage.appendChild(top);
    tulu = tbox.firstChild;
    opts = GK.el('div', { class: 'gk-fg-opts', role: 'group', 'aria-label': 'Feeling flowers' });
    choices.forEach(function (k) {
      var b = GK.el('button', { type: 'button', class: 'gk-fg-opt gk-fg-flower', 'aria-label': k + ' face flower', html: flowerSvg(k, true) + '<span class="gk-fg-word">' + k + '</span>' });
      b.dataset.k = k;
      hookDrag(b, fbox, function () { chooseMatch(k, b); });
      opts.appendChild(b);
    });
    stage.appendChild(opts);
    f.say(round === 0 ? 'Look at ' + friend.name + '’s face. Drag the flower with the same face to ' + friend.name + '.' : friend.name + ' is here. How does ' + friend.name + ' feel? Find the flower with the same face.');
  }
  function chooseMatch(k, b) {
    if (busy) return;
    if (k === cur.feel) {
      busy = true; GK.good(b); b.classList.add('gk-fg-gone');
      tulu.classList.add('gk-fg-hop');
      plant(k);
      f.say('Yes! ' + cur.friend.name + ' feels ' + k + '. ' + FEEL[k].tip, 'good');
      round++;
      later(nextRound, REDUCED ? 1100 : 2300);
    } else {
      GK.bad(); GK.flash(b, false); b.classList.add('gk-fg-dim');
      tulu.classList.remove('gk-fg-tilt'); void tulu.getBoundingClientRect(); tulu.classList.add('gk-fg-tilt');
      f.say('Hmm, that flower looks ' + k + '. Look at ' + cur.friend.name + '’s mouth and eyebrows again.', 'bad');
    }
  }

  /* ---------- Level 2: make Tulu's face ---------- */
  var buildOrder = [];
  function roundBuild() {
    if (round === 0) buildOrder = GK.shuffle(['kite', 'icecream', 'blocks', 'thunder', 'gift']).concat([GK.pick(['kite', 'gift', 'icecream'])]);
    var s = SIT[buildOrder[round]], feel = s.feel, F = FEEL[feel];
    cur = { feel: feel, sit: s, brow: null, mouth: null };
    setStage('');
    var top = GK.el('div', { class: 'gk-fg-top' });
    card = GK.el('div', { class: 'gk-fg-card', html: '<svg viewBox="0 0 100 100" aria-hidden="true">' + s.art + '</svg><p>' + s.text + '<br><strong style="color:' + F.color + '">Tulu feels ' + feel + '.</strong></p>' });
    var tbox = GK.el('div', { class: 'gk-fg-tbox gk-fg-big gk-fg-drop', html: tuluSvg(feel, { eyes: 'dot' }) });
    top.appendChild(card); top.appendChild(tbox);
    stage.appendChild(top);
    tulu = tbox.firstChild;
    opts = GK.el('div', { class: 'gk-fg-opts gk-fg-parts', role: 'group', 'aria-label': 'Face pieces' });
    var browKeys = Object.keys(BROWS), mouthKeys = Object.keys(MOUTHS);
    var bChoices = GK.shuffle([F.brow].concat(GK.shuffle(browKeys.filter(function (k) { return k !== F.brow; })).slice(0, 2)));
    var mChoices = GK.shuffle([F.mouth].concat(GK.shuffle(mouthKeys.filter(function (k) { return k !== F.mouth; })).slice(0, 2)));
    function piece(kind, k) {
      var art = kind === 'brow' ? browSvg(k) : mouthSvg(k);
      var vb = kind === 'brow' ? '-36 -50 72 34' : '-26 8 52 30';
      var b = GK.el('button', { type: 'button', class: 'gk-fg-opt gk-fg-piece', 'aria-label': (kind === 'brow' ? 'eyebrows that look ' : 'mouth that looks ') + (kind === 'brow' ? BROWS[k] : MOUTHS[k]), html: '<svg viewBox="' + vb + '" aria-hidden="true">' + art + '</svg>' });
      b.dataset.kind = kind; b.dataset.k = k;
      hookDrag(b, tbox, function () { choosePiece(kind, k, b); });
      return b;
    }
    var rowB = GK.el('div', { class: 'gk-fg-row' }, [GK.el('span', { class: 'gk-fg-lab', text: 'Eyebrows' })].concat(bChoices.map(function (k) { return piece('brow', k); })));
    var rowM = GK.el('div', { class: 'gk-fg-row' }, [GK.el('span', { class: 'gk-fg-lab', text: 'Mouth' })].concat(mChoices.map(function (k) { return piece('mouth', k); })));
    opts.appendChild(rowB); opts.appendChild(rowM);
    stage.appendChild(opts);
    f.say(s.text + ' Tulu feels ' + feel + '. Drag the eyebrows and the mouth onto Tulu to make a ' + feel + ' face.');
  }
  function redrawTulu() {
    var parts = { brow: cur.brow, mouth: cur.mouth, eyes: cur.brow && cur.mouth ? FEEL[cur.feel].eyes : 'dot' };
    var box = tulu.parentNode; box.innerHTML = tuluSvg(cur.brow && cur.mouth ? cur.feel : 'none', parts); tulu = box.firstChild;
  }
  function choosePiece(kind, k, b) {
    if (busy || cur[kind]) return;
    var ok = (kind === 'brow' ? BROWS[k] : MOUTHS[k]) === cur.feel;
    if (!ok) {
      GK.bad(); GK.flash(b, false); b.classList.add('gk-fg-dim');
      var looks = kind === 'brow' ? BROWS[k] : MOUTHS[k];
      f.say((kind === 'brow' ? 'Those eyebrows look' : 'That mouth looks') + ' more ' + looks + '. ' + FEEL[cur.feel].tip, 'bad');
      return;
    }
    cur[kind] = k; GK.sfx.pop(); b.classList.add('gk-fg-gone');
    redrawTulu();
    if (cur.brow && cur.mouth) {
      busy = true; GK.good(tulu);
      tulu.classList.add('gk-fg-hop');
      plant(cur.feel);
      f.say('That is a ' + cur.feel + ' face! Now make your own ' + cur.feel + ' face, just like Tulu.', 'good');
      round++;
      later(nextRound, REDUCED ? 1300 : 2600);
    } else {
      f.say('Good! Now the ' + (cur.brow ? 'mouth' : 'eyebrows') + '.');
    }
  }

  /* ---------- Level 3: calm down ---------- */
  var calmOrder = [];
  function roundCalm() {
    if (round === 0) calmOrder = GK.shuffle(['blocks', 'icecream', 'thunder', 'balloon', 'night']);
    var s = SIT[calmOrder[round]], feel = s.feel;
    var goods = GK.shuffle(GOOD).slice(0, 2);
    if (round === 0 && goods.indexOf('breathe') < 0 && goods.indexOf('teddy') < 0) goods[0] = 'breathe';
    var choices = GK.shuffle(goods.concat([GK.pick(BAD)]));
    cur = { feel: feel, sit: s };
    setStage('');
    var top = GK.el('div', { class: 'gk-fg-top' });
    card = GK.el('div', { class: 'gk-fg-card', html: '<svg viewBox="0 0 100 100" aria-hidden="true">' + s.art + '</svg><p>' + s.text + '<br><strong style="color:' + FEEL[feel].color + '">Tulu feels ' + feel + '.</strong></p>' });
    var tbox = GK.el('div', { class: 'gk-fg-tbox gk-fg-big gk-fg-drop', html: tuluSvg(feel) });
    tbox.appendChild(GK.el('span', { class: 'gk-fg-storm', 'aria-hidden': 'true' }));
    top.appendChild(card); top.appendChild(tbox);
    stage.appendChild(top);
    tulu = tbox.firstChild;
    opts = GK.el('div', { class: 'gk-fg-opts', role: 'group', 'aria-label': 'Ideas for Tulu' });
    choices.forEach(function (k) {
      var c = CALM[k];
      var b = GK.el('button', { type: 'button', class: 'gk-fg-opt gk-fg-idea', html: '<svg viewBox="0 0 100 100" aria-hidden="true">' + c.art + '</svg><span>' + c.label + '</span>' });
      b.dataset.k = k;
      hookDrag(b, tbox, function () { chooseCalm(k, b); });
      opts.appendChild(b);
    });
    stage.appendChild(opts);
    f.say(s.text + ' Tulu feels ' + feel + '. It is OK to feel ' + feel + '. What can help Tulu feel calm? Drag an idea to Tulu.');
  }
  function chooseCalm(k, b) {
    if (busy) return;
    var c = CALM[k];
    if (!c.good) {
      GK.bad(); GK.flash(b, false); b.classList.add('gk-fg-dim');
      tulu.classList.remove('gk-fg-tilt'); void tulu.getBoundingClientRect(); tulu.classList.add('gk-fg-tilt');
      f.say(c.why, 'bad'); return;
    }
    busy = true; GK.sfx.pop(); b.classList.add('gk-fg-gone');
    if (c.breath) return startBreaths(k);
    calmDone(b, c.label);
  }
  function calmDone(b, label) {
    var box = tulu.parentNode;
    box.classList.add('gk-fg-calm');
    box.querySelector('.gk-fg-tulu').outerHTML = tuluSvg('happy');
    tulu = box.querySelector('.gk-fg-tulu');
    tulu.classList.add('gk-fg-hop');
    GK.good(tulu);
    plant(cur.feel);
    f.say('Great idea! ' + label + '. Tulu feels calm now. Big feelings get smaller.', 'good');
    round++;
    later(nextRound, REDUCED ? 1300 : 2600);
  }
  var breathKind;
  function startBreaths(k) {
    breathKind = k; breaths = 0;
    opts.innerHTML = '';
    var ball = GK.el('button', { type: 'button', class: 'gk-fg-breath', html: '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M50 98 q-6 8 0 14" stroke="#777" stroke-width="2" fill="none"/><ellipse class="gk-fg-bb" cx="50" cy="52" rx="34" ry="42" fill="' + FEEL[cur.feel].color + '"/><ellipse cx="38" cy="36" rx="7" ry="12" fill="#fff" opacity=".5"/><path d="M46 94 h8 l-4 6Z" fill="' + FEEL[cur.feel].color + '"/></svg><span>Breathe</span>' });
    ball.addEventListener('click', breathe);
    var dots = GK.el('div', { class: 'gk-fg-bdots', 'aria-hidden': 'true' }, [GK.el('span'), GK.el('span'), GK.el('span')]);
    opts.appendChild(GK.el('div', { class: 'gk-fg-bwrap' }, [ball, dots]));
    tulu.parentNode.classList.add('gk-fg-breathing');
    if (k === 'teddy') tulu.parentNode.appendChild(GK.el('span', { class: 'gk-fg-teddy', 'aria-hidden': 'true', html: '<svg viewBox="16 16 68 66">' + CALM.teddy.art + '</svg>' }));
    f.say(k === 'teddy' ? 'Teddy sits on Tulu’s belly. Tap the balloon and breathe in slowly with Tulu, then out. Do it 3 times.' : 'Tap the balloon and breathe in slowly with Tulu, then breathe out. Do it 3 times.');
    busy = false;
  }
  var breathing = false;
  function breathe() {
    if (breathing || breaths >= 3) return;
    breathing = true;
    var ball = opts.querySelector('.gk-fg-breath'), lab = ball.querySelector('span');
    ball.classList.remove('out'); ball.classList.add('in'); lab.textContent = 'In...';
    tulu.classList.add('gk-fg-in'); tulu.parentNode.classList.add('gk-fg-inbox');
    GK.sfx.note();
    var t = REDUCED ? 500 : 1500;
    later(function () {
      ball.classList.remove('in'); ball.classList.add('out'); lab.textContent = 'Out...';
      tulu.classList.remove('gk-fg-in'); tulu.parentNode.classList.remove('gk-fg-inbox');
      GK.sfx.flip();
      later(function () {
        breathing = false; breaths++;
        var d = opts.querySelectorAll('.gk-fg-bdots span'); if (d[breaths - 1]) d[breaths - 1].classList.add('on');
        GK.sfx.count(breaths * 3);
        ball.classList.remove('out'); lab.textContent = 'Breathe';
        if (breaths >= 3) { busy = true; tulu.parentNode.classList.remove('gk-fg-breathing'); calmDone(ball, breathKind === 'teddy' ? 'Belly breaths with a teddy' : 'Three deep breaths'); }
        else f.say(breaths === 1 ? 'One slow breath. Tap again for two.' : 'Two breaths. One more!');
      }, t);
    }, t);
  }

  /* ---------- Drag or tap ---------- */
  function hookDrag(b, target, act) {
    b.addEventListener('click', function () { if (skipClick) { skipClick = false; return; } act(); });
    b.addEventListener('pointerdown', function (e) {
      if (busy || b.classList.contains('gk-fg-gone')) return;
      var r = b.getBoundingClientRect();
      drag = { b: b, x: e.clientX, y: e.clientY, moved: false, ghost: null, ox: e.clientX - r.left, oy: e.clientY - r.top };
      try { b.setPointerCapture(e.pointerId); } catch (er) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (!drag || drag.b !== b) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 10) {
        drag.moved = true;
        drag.ghost = b.cloneNode(true); drag.ghost.className += ' gk-fg-ghost';
        var r = b.getBoundingClientRect(); drag.ghost.style.width = r.width + 'px'; drag.ghost.style.height = r.height + 'px';
        document.body.appendChild(drag.ghost); b.classList.add('gk-fg-lift');
      }
      if (drag.moved) {
        drag.ghost.style.left = (e.clientX - drag.ox) + 'px'; drag.ghost.style.top = (e.clientY - drag.oy) + 'px';
        var tr = target.getBoundingClientRect();
        target.classList.toggle('gk-fg-over', e.clientX > tr.left && e.clientX < tr.right && e.clientY > tr.top && e.clientY < tr.bottom);
      }
    });
    function end(e) {
      if (!drag || drag.b !== b) return;
      var d = drag; drag = null;
      b.classList.remove('gk-fg-lift'); target.classList.remove('gk-fg-over');
      if (d.ghost) d.ghost.remove();
      if (!d.moved) return;
      skipClick = true; setTimeout(function () { skipClick = false; }, 80);
      var tr = target.getBoundingClientRect();
      if (e && e.type === 'pointerup' && e.clientX > tr.left - 20 && e.clientX < tr.right + 20 && e.clientY > tr.top - 20 && e.clientY < tr.bottom + 20) act();
      else f.say('Drop it right on top, or just tap it.');
    }
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
  }

  function done() {
    var names = { match: 'matched ' + L.rounds + ' feeling faces', build: 'made ' + L.rounds + ' faces for Tulu', calm: 'helped Tulu calm down ' + L.rounds + ' times' };
    var keep = garden.cloneNode(true); keep.classList.add('gk-fg-keep');
    GK.finish(f, {
      title: 'Your feelings garden is in bloom!',
      text: 'You ' + names[L.key] + ', and every answer grew a flower. All feelings are OK. Try the next level, or make a happy, sad or surprised face in the mirror together.',
      sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again',
    });
    var end = f.area.querySelector('.gk-end'); if (end) end.insertBefore(keep, end.querySelector('h2'));
  }

  /* Test hook: one correct move */
  GK.solve = function () {
    if (busy || !opts || !document.body.contains(opts)) return;
    if (L.key === 'match') { var b = opts.querySelector('[data-k="' + cur.feel + '"]'); if (b) chooseMatch(cur.feel, b); return; }
    if (L.key === 'build') {
      var F = FEEL[cur.feel], kind = cur.brow ? 'mouth' : 'brow', k = kind === 'brow' ? F.brow : F.mouth;
      var p = opts.querySelector('[data-kind="' + kind + '"][data-k="' + k + '"]'); if (p) choosePiece(kind, k, p); return;
    }
    if (opts.querySelector('.gk-fg-breath')) { breathe(); return; }
    var g = Array.prototype.filter.call(opts.querySelectorAll('.gk-fg-idea'), function (x) { return CALM[x.dataset.k].good; })[0];
    if (g) chooseCalm(g.dataset.k, g);
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 8, onLevel: buildLevel });
  buildLevel();
})();
