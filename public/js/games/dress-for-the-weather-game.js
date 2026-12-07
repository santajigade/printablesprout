/* Dress Benji for the Weather: a weather clothes game for ages 3 to 5.
   Look out the window, then drag the right clothes onto Benji the bear cub
   so he can play outside. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var ROUNDS = 8;
  var LEVELS = [
    { key: 'sunsnow', label: '1 Sun or snow' },
    { key: 'rain', label: '2 Rainy days too' },
    { key: 'card', label: '3 Weather report' },
  ];
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BO_X = 290, BO_Y = 410;

  /* ---------- Clothes: an icon (100 x 100 box) and how it looks on Benji ---------- */
  function T(cx, cy, s, svg) { return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ') translate(-50 -50)">' + svg + '</g>'; }
  function mitten(x, y, s, fl) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s * fl) + ' ' + s + ')"><path d="M-12 -2 Q-23 -4 -19 -13 Q-15 -17 -10 -10" fill="#e2574c" stroke="#7a2a1f" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-12 14 V-6 Q-12 -21 0 -21 Q12 -21 12 -6 V14Z" fill="#e2574c" stroke="#7a2a1f" stroke-width="3"/><path d="M-6 -8 L-2 -12 L2 -8 L6 -12" fill="none" stroke="#fff" stroke-width="2"/>' +
      '<rect x="-14" y="9" width="28" height="9" rx="4" fill="#fff" stroke="#7a2a1f" stroke-width="2"/></g>';
  }
  function boot(x, y, s, fl, c, d, fur) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s * fl) + ' ' + s + ')"><path d="M-11 0 V-38 H11 V-13 Q24 -13 26 0Z" fill="' + c + '" stroke="' + d + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-11 -4 H26" stroke="' + d + '" stroke-width="3"/>' + (fur ? '<rect x="-14" y="-44" width="28" height="11" rx="5" fill="#fff" stroke="#9ab" stroke-width="2"/>' : '<rect x="-12" y="-40" width="24" height="5" rx="2" fill="' + d + '"/>') + '</g>';
  }
  function sandal(x, y, s, fl) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s * fl) + ' ' + s + ')"><ellipse cx="6" cy="-2" rx="19" ry="5" fill="#a8702f" stroke="#6a4520" stroke-width="2.5"/>' +
      '<path d="M-6 -5 Q4 -18 14 -5 M0 -9 L4 -16" fill="none" stroke="#3fae7a" stroke-width="4" stroke-linecap="round"/></g>';
  }
  function coat(c, d, rain) {
    return '<rect x="4" y="18" width="21" height="46" rx="10" fill="' + c + '" stroke="' + d + '" stroke-width="3" transform="rotate(10 15 18)"/>' +
      '<rect x="75" y="18" width="21" height="46" rx="10" fill="' + c + '" stroke="' + d + '" stroke-width="3" transform="rotate(-10 85 18)"/>' +
      '<path d="M18 18 Q50 8 82 18 L85 92 H15Z" fill="' + c + '" stroke="' + d + '" stroke-width="3" stroke-linejoin="round"/>' +
      (rain ? '<path d="M38 13 L50 30 L62 13" fill="none" stroke="' + d + '" stroke-width="3"/><path d="M50 30 V92" stroke="' + d + '" stroke-width="2.5"/><g fill="' + d + '"><rect x="54" y="42" width="10" height="4" rx="2"/><rect x="54" y="58" width="10" height="4" rx="2"/><rect x="54" y="74" width="10" height="4" rx="2"/></g>'
        : '<path d="M50 14 V92" stroke="' + d + '" stroke-width="3"/><path d="M17 40 Q50 46 83 40 M16 64 Q50 70 84 64" fill="none" stroke="' + d + '" stroke-width="2.5"/><rect x="38" y="10" width="24" height="10" rx="5" fill="#fff" stroke="' + d + '" stroke-width="2"/>');
  }
  var ITEMS = {
    sunHat: { name: 'Sun hat', z: 8, icon: '<ellipse cx="50" cy="64" rx="46" ry="13" fill="#f3d27a" stroke="#8a6a1a" stroke-width="3"/><path d="M26 63 Q26 30 50 30 Q74 30 74 63Z" fill="#f6dc8e" stroke="#8a6a1a" stroke-width="3"/><path d="M27 55 H73" stroke="#e2574c" stroke-width="7"/>' },
    sunglasses: { name: 'Sunglasses', z: 7, icon: '<path d="M44 48 Q50 42 56 48" fill="none" stroke="#333" stroke-width="4"/><rect x="12" y="38" width="32" height="26" rx="11" fill="#2a2f45" stroke="#111" stroke-width="3"/><rect x="56" y="38" width="32" height="26" rx="11" fill="#2a2f45" stroke="#111" stroke-width="3"/><path d="M18 46 L26 42 M62 46 L70 42" stroke="#9bd" stroke-width="3" stroke-linecap="round"/>' },
    sunscreen: { name: 'Sunscreen', z: 6, icon: '<rect x="40" y="10" width="20" height="16" rx="4" fill="#f2a541" stroke="#a8621a" stroke-width="3"/><rect x="31" y="24" width="38" height="66" rx="12" fill="#fff" stroke="#5a7a9a" stroke-width="3"/><circle cx="50" cy="54" r="9" fill="#f5c933"/><path d="M50 38 V42 M50 66 V70 M34 54 H38 M62 54 H66" stroke="#f2a541" stroke-width="3" stroke-linecap="round"/>' },
    raincoat: { name: 'Raincoat', z: 3, icon: coat('#f5c933', '#9a7a10', true) },
    rainBoots: { name: 'Rain boots', z: 3.5, icon: boot(32, 86, 1.4, -1, '#e2574c', '#8a2a1f') + boot(68, 86, 1.4, 1, '#e2574c', '#8a2a1f') },
    umbrella: { name: 'Umbrella', z: 9, icon: '<path d="M10 52 Q50 0 90 52 Q80 44 70 52 Q60 44 50 52 Q40 44 30 52 Q20 44 10 52Z" fill="#8e6cc8" stroke="#4e3478" stroke-width="3" stroke-linejoin="round"/><path d="M50 10 Q40 30 30 52 M50 10 Q60 30 70 52" fill="none" stroke="#4e3478" stroke-width="2"/><path d="M50 52 V86 Q50 94 42 92" fill="none" stroke="#555" stroke-width="5" stroke-linecap="round"/>' },
    winterCoat: { name: 'Winter coat', z: 3, icon: coat('#3fae7a', '#1f6a42', false) },
    winterHat: { name: 'Winter hat', z: 8, icon: '<path d="M20 70 Q20 26 50 26 Q80 26 80 70Z" fill="#4a7fd0" stroke="#24467a" stroke-width="3"/><path d="M34 34 V66 M50 28 V66 M66 34 V66" stroke="#6f9ae0" stroke-width="4"/><rect x="16" y="62" width="68" height="17" rx="7" fill="#2f5da8" stroke="#24467a" stroke-width="3"/><circle cx="50" cy="20" r="11" fill="#fff" stroke="#9ab" stroke-width="3"/>' },
    mittens: { name: 'Mittens', z: 5, icon: mitten(30, 56, 1.5, -1) + mitten(70, 56, 1.5, 1) },
    scarf: { name: 'Scarf', z: 4, icon: '<rect x="58" y="44" width="18" height="46" rx="6" fill="#e2574c" stroke="#7a2a1f" stroke-width="3"/><path d="M60 82 V94 M66 82 V94 M72 82 V94" stroke="#7a2a1f" stroke-width="2"/><rect x="12" y="32" width="76" height="22" rx="11" fill="#e2574c" stroke="#7a2a1f" stroke-width="3"/><path d="M30 34 V52 M46 34 V52 M62 66 H72" stroke="#fff" stroke-width="4"/>' },
    snowBoots: { name: 'Snow boots', z: 3.5, icon: boot(32, 86, 1.4, -1, '#8a5a3c', '#4a2e18', true) + boot(68, 86, 1.4, 1, '#8a5a3c', '#4a2e18', true) },
    sandals: { name: 'Sandals', z: 1, icon: sandal(30, 64, 1.6, -1) + sandal(70, 64, 1.6, 1) },
    shorts: { name: 'Shorts', z: 2, icon: '<path d="M18 28 H82 L88 80 H57 L50 52 L43 80 H12Z" fill="#4a9fd8" stroke="#24578a" stroke-width="3" stroke-linejoin="round"/><path d="M18 36 H82" stroke="#24578a" stroke-width="3"/>' },
  };
  // how each item sits on Benji (Benji's feet are at 0, 0)
  var WORN = {
    sunHat: function () { return T(0, -220, 1.4, ITEMS.sunHat.icon); },
    sunglasses: function () { return T(0, -176, 0.95, ITEMS.sunglasses.icon); },
    sunscreen: function () { return '<g class="gk-wx-shine"><ellipse cx="-30" cy="-152" rx="8" ry="4" fill="#fff"/><ellipse cx="30" cy="-152" rx="8" ry="4" fill="#fff"/><ellipse cx="0" cy="-166" rx="5" ry="3" fill="#fff"/><path d="M44 -206 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4z" fill="#ffe27a"/></g>'; },
    raincoat: function () { return T(0, -65, 1.55, ITEMS.raincoat.icon); },
    rainBoots: function () { return boot(-20, 0, 1.15, -1, '#e2574c', '#8a2a1f') + boot(20, 0, 1.15, 1, '#e2574c', '#8a2a1f'); },
    umbrella: function () { return '<path d="M61 -56 V-256" stroke="#555" stroke-width="5"/><path d="M61 -56 Q61 -46 53 -48" fill="none" stroke="#555" stroke-width="5" stroke-linecap="round"/>' + T(61, -262, 1.8, ITEMS.umbrella.icon.split('<path d="M50 52 V86')[0]); },
    winterCoat: function () { return T(0, -65, 1.55, ITEMS.winterCoat.icon); },
    winterHat: function () { return T(0, -228, 1.5, ITEMS.winterHat.icon); },
    mittens: function () { return mitten(-61, -52, 1.1, -1) + mitten(61, -52, 1.1, 1); },
    scarf: function () { return T(0, -111, 1.2, ITEMS.scarf.icon); },
    snowBoots: function () { return boot(-20, 0, 1.15, -1, '#8a5a3c', '#4a2e18', true) + boot(20, 0, 1.15, 1, '#8a5a3c', '#4a2e18', true); },
    sandals: function () { return sandal(-20, 0, 1.1, -1) + sandal(20, 0, 1.1, 1); },
    shorts: function () { return T(0, -32, 0.92, ITEMS.shorts.icon); },
  };

  var WEATHER = {
    sunny: { name: 'sunny and hot', right: ['sunHat', 'sunglasses', 'sunscreen'], wrong: ['mittens', 'scarf', 'winterHat', 'winterCoat', 'snowBoots'], bubble: 'Too hot!', goal: 'keep the sun off Benji' },
    rainy: { name: 'rainy', right: ['raincoat', 'rainBoots', 'umbrella'], wrong: ['sunglasses', 'sandals', 'sunHat'], bubble: 'I will get wet!', goal: 'keep Benji dry' },
    snowy: { name: 'snowy and cold', right: ['winterCoat', 'winterHat', 'mittens', 'scarf', 'snowBoots'], wrong: ['sandals', 'shorts', 'sunHat'], bubble: 'Brrr! Too cold!', goal: 'keep Benji warm' },
  };
  var YES = {
    sunHat: 'Sun hat on! The brim shades Benji\'s face.', sunglasses: 'Sunglasses on! They protect Benji\'s eyes from bright sun.', sunscreen: 'Rub, rub! Sunscreen helps protect Benji\'s fur and skin from sunburn.',
    raincoat: 'Raincoat on! Rain runs right off it.', rainBoots: 'Rain boots on! Benji\'s feet stay dry, even in puddles.', umbrella: 'Pop! The umbrella keeps rain off Benji\'s head.',
    winterCoat: 'Zip! A warm coat over layers keeps Benji cozy.', winterHat: 'Winter hat on! It keeps Benji\'s head and ears warm.', mittens: 'Mittens on! Mittens are warmer than gloves.',
    scarf: 'Scarf on! It keeps Benji\'s neck warm.', snowBoots: 'Snow boots on! Warm boots keep Benji\'s toes toasty.',
  };
  var NO = {
    sunny: function (it) { return ITEMS[it].name + ' on a hot sunny day? Benji would be way too hot! What keeps the sun off?'; },
    rainy: function (it) { return { sunglasses: 'Sunglasses on a dark rainy day? Benji can hardly see! What keeps Benji dry?', sandals: 'Sandals in the rain? Benji\'s toes would get soaked!', sunHat: 'A straw sun hat would get soggy in the rain!' }[it]; },
    snowy: function (it) { return { sandals: 'Sandals in the snow? Brrr, frozen toes!', shorts: 'Shorts in the snow? Benji\'s legs would get so cold!', sunHat: 'A straw sun hat will not keep Benji\'s ears warm.' }[it]; },
  };

  var f, done, plan, wx, need, worn, stage, sc = {}, btns = {}, drag = null, suppress = false, idleT = 0, stickers = [];

  /* ---------- Scene ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function weatherArt(kind, x, y, w, h, gy, fall) {
    var s = '', i;
    if (kind === 'sunny') {
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#8fd3ff"/>';
      var sx = x + w * 0.74, sy = y + h * 0.26, r = Math.min(w, h) * 0.11;
      s += '<g transform="translate(' + sx + ' ' + sy + ')"><g class="gk-wx-rays">';
      for (i = 0; i < 12; i++) s += '<rect x="-3" y="' + (-r * 1.9) + '" width="6" height="' + (r * 0.6) + '" rx="3" fill="#ffd23c" transform="rotate(' + i * 30 + ')"/>';
      s += '</g><circle r="' + r + '" fill="#ffd23c" stroke="#f2a541" stroke-width="3"/></g>';
      s += cloud(x + w * 0.25, y + h * 0.2, Math.min(w, h) / 420, '#fff');
      s += '<path d="M' + x + ' ' + gy + ' Q' + (x + w * 0.3) + ' ' + (gy - 26) + ' ' + (x + w * 0.6) + ' ' + (gy - 8) + ' T' + (x + w) + ' ' + (gy - 14) + ' V' + (y + h) + ' H' + x + 'Z" fill="#8fd36a"/>';
    } else if (kind === 'rainy') {
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#93a3b8"/>';
      s += '<path d="M' + x + ' ' + gy + ' Q' + (x + w * 0.4) + ' ' + (gy - 18) + ' ' + (x + w) + ' ' + (gy - 6) + ' V' + (y + h) + ' H' + x + 'Z" fill="#6f9a5a"/>';
      s += '<g style="--fall:' + fall + 'px">';
      for (i = 0; i < Math.round(w / 14); i++) { var dx = rnd(x, x + w), dy = rnd(y - fall, y + h - fall); s += '<path class="gk-wx-drop" style="animation-delay:-' + rnd(0, 1).toFixed(2) + 's" d="M' + dx.toFixed(0) + ' ' + dy.toFixed(0) + ' l-4 14" stroke="#e6f2ff" stroke-width="3" stroke-linecap="round"/>'; }
      s += '</g>' + cloud(x + w * 0.28, y + h * 0.14, Math.min(w, h) / 360, '#6c7a8e') + cloud(x + w * 0.7, y + h * 0.18, Math.min(w, h) / 400, '#7d8ba0');
    } else {
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#c3d6ea"/>';
      s += '<path d="M' + x + ' ' + gy + ' Q' + (x + w * 0.35) + ' ' + (gy - 24) + ' ' + (x + w * 0.7) + ' ' + (gy - 6) + ' T' + (x + w) + ' ' + (gy - 10) + ' V' + (y + h) + ' H' + x + 'Z" fill="#f7fbff"/>';
      s += cloud(x + w * 0.3, y + h * 0.14, Math.min(w, h) / 420, '#e9f0f7');
      s += '<g style="--fall:' + fall + 'px">';
      for (i = 0; i < Math.round(w / 16); i++) { s += '<circle class="gk-wx-flake" style="animation-delay:-' + rnd(0, 4).toFixed(2) + 's" cx="' + rnd(x, x + w).toFixed(0) + '" cy="' + rnd(y - fall, y + h - fall).toFixed(0) + '" r="' + rnd(2.5, 5).toFixed(1) + '" fill="#fff"/>'; }
      s += '</g>';
    }
    return s;
  }
  function cloud(x, y, s, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s.toFixed(2) + ')" fill="' + c + '"><ellipse cx="0" cy="10" rx="70" ry="24"/><circle cx="-26" cy="0" r="26"/><circle cx="12" cy="-10" r="34"/><circle cx="44" cy="6" r="22"/></g>';
  }
  function symbol(kind) {
    if (kind === 'sunny') { var r = ''; for (var i = 0; i < 8; i++) r += '<rect x="-3" y="-36" width="6" height="12" rx="3" fill="#f2a541" transform="rotate(' + i * 45 + ')"/>'; return r + '<circle r="18" fill="#ffd23c" stroke="#f2a541" stroke-width="3"/>'; }
    if (kind === 'rainy') return cloud(0, -10, 0.42, '#7d8ba0') + '<path d="M-16 14 l-5 12 M0 16 l-5 12 M16 14 l-5 12" stroke="#3e7cc0" stroke-width="4" stroke-linecap="round"/>';
    return '<g stroke="#3e7cc0" stroke-width="5" stroke-linecap="round"><path d="M0 -28 V28 M-24 -14 L24 14 M-24 14 L24 -14"/><path d="M-6 -22 L0 -16 L6 -22 M-6 22 L0 16 L6 22" stroke-width="3"/></g>';
  }
  function boSvg() {
    return '<g class="gk-wx-bopos" transform="translate(' + BO_X + ' ' + BO_Y + ')"><g class="gk-wx-bo">' +
      '<ellipse cx="0" cy="4" rx="62" ry="10" fill="#000" opacity=".12"/>' +
      '<rect x="-32" y="-46" width="24" height="46" rx="11" fill="#b97a4b" stroke="#6a3e1e" stroke-width="3"/><rect x="8" y="-46" width="24" height="46" rx="11" fill="#b97a4b" stroke="#6a3e1e" stroke-width="3"/>' +
      '<ellipse cx="-54" cy="-86" rx="14" ry="32" fill="#b97a4b" stroke="#6a3e1e" stroke-width="3" transform="rotate(14 -54 -86)"/><ellipse cx="54" cy="-86" rx="14" ry="32" fill="#b97a4b" stroke="#6a3e1e" stroke-width="3" transform="rotate(-14 54 -86)"/>' +
      '<rect x="-46" y="-126" width="92" height="98" rx="34" fill="#b97a4b" stroke="#6a3e1e" stroke-width="3"/><ellipse cx="0" cy="-74" rx="30" ry="34" fill="#f1d3a8"/>' +
      '<g class="gk-wx-head"><circle cx="-38" cy="-206" r="17" fill="#b97a4b" stroke="#6a3e1e" stroke-width="3"/><circle cx="38" cy="-206" r="17" fill="#b97a4b" stroke="#6a3e1e" stroke-width="3"/>' +
      '<circle cx="-38" cy="-206" r="8" fill="#f1d3a8"/><circle cx="38" cy="-206" r="8" fill="#f1d3a8"/>' +
      '<circle cx="0" cy="-165" r="52" fill="#b97a4b" stroke="#6a3e1e" stroke-width="3"/><ellipse cx="0" cy="-147" rx="25" ry="19" fill="#f1d3a8"/>' +
      '<ellipse cx="-32" cy="-150" rx="8" ry="5" fill="#f29a8a" opacity=".7"/><ellipse cx="32" cy="-150" rx="8" ry="5" fill="#f29a8a" opacity=".7"/>' +
      '<g class="gk-wx-eyes"><circle cx="-19" cy="-176" r="6.5" fill="#2a1a10"/><circle cx="19" cy="-176" r="6.5" fill="#2a1a10"/><circle cx="-17" cy="-178" r="2" fill="#fff"/><circle cx="21" cy="-178" r="2" fill="#fff"/></g>' +
      '<ellipse cx="0" cy="-156" rx="8" ry="6" fill="#3a2418"/><path class="gk-wx-mouth" d="M-9 -143 Q0 -134 9 -143" fill="none" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/>' +
      '</g><g class="gk-wx-wear"></g></g></g>' +
      '<g class="gk-wx-bubble" transform="translate(' + (BO_X + 110) + ' 150)"><path d="M-8 30 L-26 50 L4 34Z" fill="#fff" stroke="#8a6a4a" stroke-width="3" stroke-linejoin="round"/><rect x="-60" y="-26" width="150" height="58" rx="26" fill="#fff" stroke="#8a6a4a" stroke-width="3"/>' +
      '<text x="15" y="10" text-anchor="middle" font-size="19" font-weight="800" fill="#c2541b"></text></g>';
  }
  function sceneSvg() {
    var stk = '<rect x="50" y="12" width="356" height="48" rx="24" fill="#fff8ee" stroke="#e8cfa8" stroke-width="3"/>';
    for (var i = 0; i < ROUNDS; i++) stk += '<g class="gk-wx-stk" data-i="' + i + '" transform="translate(' + (80 + i * 42) + ' 36)"><circle r="16" fill="#f1e4d0" stroke="#d9c2a0" stroke-width="2" stroke-dasharray="4 3"/><g class="gk-wx-sym"></g></g>';
    return '<svg class="gk-wx-scene" viewBox="0 0 800 460" role="img" aria-label="Benji the bear cub stands in his room next to a window that shows the weather">' +
      '<defs><clipPath id="dwWin"><rect x="486" y="86" width="238" height="188" rx="6"/></clipPath><clipPath id="dwAll"><rect width="800" height="460"/></clipPath></defs>' +
      '<g class="gk-wx-out" clip-path="url(#dwAll)"></g><g class="gk-wx-extra"></g>' +
      '<g class="gk-wx-room">' +
        '<rect width="800" height="380" fill="#fde9c9"/>' + (function () { var d = ''; for (var x = 30; x < 800; x += 60) for (var y = 90; y < 370; y += 60) d += '<circle cx="' + (x + (y % 120 ? 30 : 0)) + '" cy="' + y + '" r="4" fill="#f6d6a6"/>'; return d; })() +
        '<rect y="372" width="800" height="88" fill="#d9a66b"/><path d="M0 380 H800 M0 414 H800" stroke="#b9854a" stroke-width="3"/><path d="M120 380 V414 M330 414 V460 M520 380 V414 M700 414 V460" stroke="#b9854a" stroke-width="3"/>' +
        '<rect x="44" y="168" width="124" height="208" rx="10" fill="#9a6a3a" stroke="#5a3a18" stroke-width="4"/><rect x="58" y="184" width="96" height="78" rx="8" fill="#b07c48"/><rect x="58" y="276" width="96" height="86" rx="8" fill="#b07c48"/><circle cx="146" cy="276" r="7" fill="#f2c14e" stroke="#8a6a1a" stroke-width="2"/>' +
        '<rect x="470" y="70" width="270" height="220" rx="14" fill="#fff" stroke="#8a6a4a" stroke-width="5"/>' +
        '<g class="gk-wx-win" clip-path="url(#dwWin)"></g>' +
        '<path d="M605 86 V274 M486 180 H724" stroke="#fff" stroke-width="8"/><rect x="460" y="286" width="290" height="16" rx="6" fill="#c98a4a" stroke="#7a4a1f" stroke-width="3"/>' +
        '<g class="gk-wx-curtain"></g>' +
        '<path d="M620 302 h40 l-6 30 h-28z" fill="#e2574c" stroke="#8a2a1f" stroke-width="3"/><path d="M640 302 q-14 -30 -2 -40 q10 12 2 40 q14 -26 22 -30 q4 18 -22 30" fill="#5aa83a"/>' +
      '</g>' + stk + boSvg() + '</svg>';
  }

  /* ---------- Rounds ---------- */
  function begin() {
    done = 0; stickers = [];
    var kinds = f.level === 'sunsnow' ? ['sunny', 'snowy'] : ['sunny', 'rainy', 'snowy'];
    plan = [];
    while (plan.length < ROUNDS) GK.shuffle(kinds).forEach(function (k) { if (plan.length < ROUNDS && plan[plan.length - 1] !== k) plan.push(k); });
    f.area.innerHTML = '';
    var w = GK.el('div', { class: 'gk-wx-world' }); w.innerHTML = sceneSvg(); f.area.appendChild(w);
    sc.svg = w.querySelector('svg'); sc.bo = sc.svg.querySelector('.gk-wx-bo'); sc.wear = sc.svg.querySelector('.gk-wx-wear');
    sc.win = sc.svg.querySelector('.gk-wx-win'); sc.cur = sc.svg.querySelector('.gk-wx-curtain'); sc.room = sc.svg.querySelector('.gk-wx-room');
    sc.out = sc.svg.querySelector('.gk-wx-out'); sc.extra = sc.svg.querySelector('.gk-wx-extra'); sc.bub = sc.svg.querySelector('.gk-wx-bubble');
    sc.count = GK.el('p', { class: 'gk-wx-count', 'aria-live': 'polite' });
    sc.closet = GK.el('div', { class: 'gk-wx-closet', role: 'group', 'aria-label': 'Benji\'s closet' });
    var box = GK.el('div', { class: 'gk-wx-closetbox' }, [GK.el('p', { class: 'gk-wx-ctitle', text: 'Benji\'s closet: drag or tap' }), sc.closet, sc.count]);
    f.area.appendChild(box);
    f.progress(0, ROUNDS);
    round();
  }

  function round() {
    wx = plan[done]; worn = []; stage = 'play';
    var W = WEATHER[wx], right = GK.shuffle(W.right);
    need = f.level === 'sunsnow' ? right.slice(0, 2) : f.level === 'rain' ? right.slice(0, 3) : right.slice();
    var wrong = GK.shuffle(W.wrong).slice(0, f.level === 'sunsnow' ? 2 : 3);
    sc.room.classList.remove('gone'); sc.bo.classList.remove('outside');
    sc.extra.innerHTML = ''; sc.wear.innerHTML = ''; hideBubble();
    sc.win.innerHTML = weatherArt(wx, 486, 86, 238, 188, 250, 190);
    sc.out.innerHTML = weatherArt(wx, 0, 0, 800, 460, 380, 460);
    if (f.level === 'card') {
      sc.cur.innerHTML = '<path d="M478 80 H605 Q590 180 600 286 H478Z" fill="#d97aa0" stroke="#9a3e66" stroke-width="3"/><path d="M732 80 H605 Q620 180 610 286 H732Z" fill="#d97aa0" stroke="#9a3e66" stroke-width="3"/>' +
        '<path d="M510 90 Q520 180 506 280 M560 90 Q570 180 556 280 M650 90 Q640 180 654 280 M700 90 Q690 180 704 280" fill="none" stroke="#c0628a" stroke-width="3"/>' +
        '<g class="gk-wx-card"><path d="M575 106 L605 84 L635 106" fill="none" stroke="#7a4a1f" stroke-width="3"/><rect x="545" y="106" width="120" height="104" rx="14" fill="#fff" stroke="#3e7cc0" stroke-width="4"/><g transform="translate(605 160)">' + symbol(wx) + '</g></g>';
      sc.svg.setAttribute('aria-label', 'Benji the bear cub in his room. The curtains are closed and a weather card shows a ' + (wx === 'sunny' ? 'sun' : wx === 'rainy' ? 'rain cloud' : 'snowflake'));
    } else {
      sc.cur.innerHTML = '';
      sc.svg.setAttribute('aria-label', 'Benji the bear cub in his room. Out the window it is ' + W.name);
    }
    sc.closet.innerHTML = ''; btns = {};
    GK.shuffle(need.concat(wrong)).forEach(function (k) {
      var b = GK.el('button', { type: 'button', class: 'gk-wx-item', 'aria-label': ITEMS[k].name, 'data-k': k });
      b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + ITEMS[k].icon + '</svg><span>' + ITEMS[k].name + '</span>';
      hook(b, k); btns[k] = b; sc.closet.appendChild(b);
    });
    counter(); wake();
    var ask = f.level === 'card' ? 'The curtains are shut! Read the weather card. ' : 'Look out the window. It is ' + W.name + '! ';
    f.say(ask + 'Find ' + need.length + ' things to ' + (f.level === 'card' ? 'get Benji ready.' : W.goal + '.'));
  }
  function counter() { sc.count.textContent = 'Benji is wearing ' + worn.length + ' of ' + need.length; }

  function drawWear() {
    var list = worn.slice().sort(function (a, b) { return ITEMS[a].z - ITEMS[b].z; });
    sc.wear.innerHTML = list.map(function (k) { return '<g class="gk-wx-on' + (k === worn[worn.length - 1] ? ' new' : '') + '">' + WORN[k]() + '</g>'; }).join('');
  }

  function tryWear(k, btn) {
    if (stage !== 'play' || worn.indexOf(k) >= 0) return;
    wake();
    if (need.indexOf(k) >= 0) {
      worn.push(k); drawWear(); btn.classList.add('used'); btn.disabled = true;
      GK.good(btn); mood('yay'); counter();
      if (worn.length === need.length) { stage = 'out'; f.say(YES[k] + ' Benji is ready. Out we go!', 'good'); setTimeout(goOut, 700); }
      else f.say(YES[k] + ' ' + (need.length - worn.length) + ' more to go.', 'good');
    } else {
      GK.flash(btn, false); GK.bad(); mood('no');
      showBubble(WEATHER[wx].bubble); f.say(NO[wx](k), 'bad');
    }
  }
  function mood(m) {
    sc.bo.classList.remove('yay', 'no'); void sc.bo.getBBox(); sc.bo.classList.add(m);
    var mouth = sc.bo.querySelector('.gk-wx-mouth');
    mouth.setAttribute('d', m === 'no' ? 'M-9 -138 Q0 -146 9 -138' : 'M-11 -144 Q0 -130 11 -144');
    clearTimeout(sc.mt); sc.mt = setTimeout(function () { mouth.setAttribute('d', 'M-9 -143 Q0 -134 9 -143'); }, 1300);
  }
  function showBubble(t) { sc.bub.querySelector('text').textContent = t; sc.bub.classList.add('on'); clearTimeout(sc.bt); sc.bt = setTimeout(hideBubble, 1800); }
  function hideBubble() { if (sc.bub) sc.bub.classList.remove('on'); }

  function goOut() {
    sc.room.classList.add('gone'); sc.bo.classList.add('outside'); mood('yay');
    var ex = '';
    if (wx === 'sunny') for (var i = 0; i < 6; i++) ex += '<g class="gk-wx-pop" style="animation-delay:' + (i * 0.12) + 's" transform="translate(' + (420 + i * 60) + ' ' + (396 + (i % 2) * 22) + ')"><path d="M0 0 V-26" stroke="#3a8a2a" stroke-width="4"/>' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-36" rx="7" ry="11" fill="' + ['#f2a541', '#e2574c', '#d97aa0'][i % 3] + '" transform="rotate(' + a + ' 0 -26)"/>'; }).join('') + '<circle cx="0" cy="-26" r="6" fill="#ffd23c"/></g>';
    else if (wx === 'rainy') ex = '<ellipse cx="' + BO_X + '" cy="' + (BO_Y + 4) + '" rx="120" ry="20" fill="#6d8fb8" opacity=".75"/><g class="gk-wx-ring"><ellipse cx="' + (BO_X - 40) + '" cy="' + (BO_Y + 4) + '" rx="20" ry="5" fill="none" stroke="#e6f2ff" stroke-width="3"/></g><g class="gk-wx-ring" style="animation-delay:.4s"><ellipse cx="' + (BO_X + 50) + '" cy="' + (BO_Y + 8) + '" rx="20" ry="5" fill="none" stroke="#e6f2ff" stroke-width="3"/></g>';
    else ex = '<g class="gk-wx-pop" transform="translate(580 420)"><circle cx="0" cy="-30" r="34" fill="#fff" stroke="#9ab" stroke-width="3"/><circle cx="0" cy="-90" r="24" fill="#fff" stroke="#9ab" stroke-width="3"/><circle cx="-8" cy="-94" r="3" fill="#333"/><circle cx="8" cy="-94" r="3" fill="#333"/><path d="M0 -88 l14 4 l-14 3z" fill="#f2a541"/><path d="M-22 -72 H22" stroke="#e2574c" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="-40" r="3" fill="#333"/><circle cx="0" cy="-26" r="3" fill="#333"/></g>';
    sc.extra.innerHTML = ex;
    GK.sfx.match();
    var st = sc.svg.querySelector('.gk-wx-stk[data-i="' + done + '"]');
    if (st) { st.querySelector('.gk-wx-sym').innerHTML = '<g transform="scale(.42)">' + symbol(wx) + '</g>'; st.classList.add('on'); st.querySelector('circle').setAttribute('fill', '#fff'); st.querySelector('circle').setAttribute('stroke-dasharray', ''); }
    done++; f.progress(done, ROUNDS); stickers.push(wx);
    f.say(wx === 'sunny' ? 'Benji plays in the sunshine with his hat and sunglasses. Sticker earned!' : wx === 'rainy' ? 'Splash! Benji stomps in puddles and stays dry. Sticker earned!' : 'Benji builds a snowman, warm from head to toe. Sticker earned!', 'good');
    setTimeout(function () { if (done >= ROUNDS) end(); else round(); }, REDUCED ? 1500 : 2600);
  }

  function end() {
    var n = { sunny: 0, rainy: 0, snowy: 0 }; stickers.forEach(function (s) { n[s]++; });
    var parts = []; if (n.sunny) parts.push(n.sunny + ' sunny'); if (n.rainy) parts.push(n.rainy + ' rainy'); if (n.snowy) parts.push(n.snowy + ' snowy');
    GK.finish(f, { title: 'Benji filled his sticker chart!', text: 'You dressed Benji for ' + (parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0]) + ' days. He played outside every time, just right for the weather.', sheet: root.dataset.sheet, onReplay: begin });
  }

  function wake() {
    sc.bo.classList.remove('sleepy');
    clearTimeout(idleT); idleT = setTimeout(function () { if (stage === 'play' && sc.bo) { sc.bo.classList.add('sleepy'); f.say('Benji is waiting. Drag something from the closet onto Benji.'); } }, 20000);
  }

  /* ---------- Drag from the closet onto Benji ---------- */
  function hook(b, k) {
    b.addEventListener('pointerdown', function (e) {
      if (stage !== 'play' || b.disabled) return;
      drag = { k: k, b: b, x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId };
      try { b.setPointerCapture(e.pointerId); } catch (er) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (!drag || drag.b !== b) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.ghost && Math.abs(dx) + Math.abs(dy) > 10) {
        drag.ghost = GK.el('div', { class: 'gk-wx-ghost', 'aria-hidden': 'true' });
        drag.ghost.innerHTML = '<svg viewBox="0 0 100 100">' + ITEMS[k].icon + '</svg>';
        document.body.appendChild(drag.ghost); b.classList.add('lift');
      }
      if (drag.ghost) {
        drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
        var over = overBo(e.clientX, e.clientY); sc.bo.classList.toggle('hover', over);
      }
    });
    b.addEventListener('pointerup', function (e) {
      if (!drag || drag.b !== b) return;
      var d = drag; drag = null; b.classList.remove('lift'); sc.bo.classList.remove('hover');
      if (!d.ghost) return; // a tap: the click event handles it
      suppress = true; setTimeout(function () { suppress = false; }, 50);
      if (overBo(e.clientX, e.clientY)) { d.ghost.remove(); tryWear(k, b); }
      else { var r = b.getBoundingClientRect(); d.ghost.classList.add('back'); d.ghost.style.left = (r.left + r.width / 2) + 'px'; d.ghost.style.top = (r.top + r.height / 2) + 'px'; setTimeout(function () { d.ghost.remove(); }, 300); GK.sfx.tap(); }
    });
    b.addEventListener('pointercancel', function () { if (drag && drag.ghost) drag.ghost.remove(); drag = null; b.classList.remove('lift'); });
    b.addEventListener('click', function () { if (suppress) return; tryWear(k, b); });
  }
  function overBo(x, y) {
    var r = sc.svg.getBoundingClientRect(), k = r.width / 800;
    var bx = r.left + BO_X * k, top = r.top + (BO_Y - 280) * k, bot = r.top + (BO_Y + 20) * k;
    return x > bx - 130 * k && x < bx + 130 * k && y > top && y < bot;
  }

  /* Test hook: put the next needed thing on Benji */
  GK.solve = function () {
    if (stage !== 'play') return;
    var k = need.filter(function (n) { return worn.indexOf(n) < 0; })[0];
    if (k && btns[k]) tryWear(k, btns[k]);
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: ROUNDS, onLevel: begin });
  begin();
})();
