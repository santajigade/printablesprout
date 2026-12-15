/* Chiu's Picture Line: a Marathi picture words game for ages 6 to 8.
   Pictures hang on Chiu the sparrow's washing line in gray. Read the Marathi
   word card and drag it onto its picture to paint it in color. The last level
   turns it around: read a word and find its picture among look-alike words.
   Every word was checked in two word lists during the run. Original art,
   no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // tiny SVG helpers
  function at(f, k, w) { return ' fill="' + f + '" stroke="' + (k || '#3a2a1a') + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round"'; }
  function C(x, y, r, f, k) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + at(f, k) + '/>'; }
  function E(x, y, rx, ry, f, k, rot) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + at(f, k) + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '/>'; }
  function P(d, f, k, w) { return '<path d="' + d + '"' + at(f, k, w) + ' stroke-linecap="round"/>'; }
  function eye(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#222"/><circle cx="' + (x + 1.3) + '" cy="' + (y - 1.4) + '" r="1.4" fill="#fff"/>'; }
  function face(part) { // a child's face with one part glowing
    var s = '#f2c4a0', k = '#9a5a3a', g = '<circle cx="' + part[0] + '" cy="' + part[1] + '" r="' + part[2] + '" fill="#ffe14d" opacity=".75"/>';
    return P('M26 54 Q26 14 60 14 Q94 14 94 54 Q86 30 60 28 Q34 30 26 54Z', '#4a2e1e', '#2a1a10') + g +
      E(25, 62, 8, 12, s, k) + E(95, 62, 8, 12, s, k) + C(60, 62, 34, s, k) + P('M34 46 Q46 26 60 30 Q76 26 88 46 Q80 32 60 34 Q42 32 34 46Z', '#4a2e1e', '#2a1a10', 2) +
      '<ellipse cx="47" cy="58" rx="6" ry="7" fill="#fff" stroke="#3a2a1a" stroke-width="2"/><ellipse cx="73" cy="58" rx="6" ry="7" fill="#fff" stroke="#3a2a1a" stroke-width="2"/>' + eye(47, 59) + eye(73, 59) +
      P('M60 60 Q55 72 60 74 Q64 75 66 72', 'none', k) + P('M48 82 Q60 92 72 82', 'none', '#b0436f') + (part[3] || '');
  }
  var PIC = {
    cat: P('M86 96 Q114 88 106 58', 'none', '#9a5a1a', 7) + E(60, 88, 30, 22, '#f2a541', '#9a5a1a') + P('M40 40 L40 12 L58 30Z M80 40 L80 12 L62 30Z', '#f2a541', '#9a5a1a') + C(60, 50, 25, '#f2a541', '#9a5a1a') + P('M50 30 L54 40 M60 27 V38 M70 30 L66 40', 'none', '#c2731a') + eye(50, 48) + eye(70, 48) + P('M56 57 H64 L60 62Z', '#f08aa8', '#9a5a1a', 2) + P('M60 62 Q55 68 50 66 M60 62 Q65 68 70 66 M30 54 L46 56 M30 62 L46 60 M90 54 L74 56 M90 62 L74 60', 'none', '#6a3a10', 2),
    dog: E(60, 102, 28, 14, '#c8915a', '#6a3a1a') + C(60, 58, 28, '#d8a46a', '#6a3a1a') + E(32, 60, 10, 22, '#8a5a32', '#4a2a10', 15) + E(88, 60, 10, 22, '#8a5a32', '#4a2a10', -15) + E(60, 74, 16, 12, '#f6dcb4', '#6a3a1a') + E(60, 66, 7, 5, '#222', '#222') + P('M54 82 Q60 96 66 82Z', '#f08aa8', '#b0436f', 2) + eye(48, 50) + eye(72, 50),
    cow: P('M30 34 Q18 26 20 14 Q30 24 40 28 M90 34 Q102 26 100 14 Q90 24 80 28', '#f2e2b8', '#7a6a4a') + E(26, 44, 12, 7, '#fff', '#3a3a3a', -20) + E(94, 44, 12, 7, '#fff', '#3a3a3a', 20) + E(60, 56, 30, 34, '#fff', '#3a3a3a') + P('M36 36 Q48 30 50 44 Q42 52 34 46Z M76 62 Q90 58 88 74 Q80 76 76 62Z', '#3a3a3a', '#3a3a3a', 1) + E(60, 82, 24, 16, '#f6b8c0', '#8a4a5a') + E(52, 82, 3.5, 5, '#8a4a5a', '#8a4a5a') + E(68, 82, 3.5, 5, '#8a4a5a', '#8a4a5a') + eye(48, 52) + eye(72, 52),
    duck: P('M4 104 Q30 96 60 104 T116 104', 'none', '#3a8ad0', 4) + E(56, 80, 36, 22, '#f5d23c', '#a8821a') + P('M36 74 Q56 64 70 80 Q52 92 36 74Z', '#f2c120', '#a8821a', 2.5) + P('M24 70 L12 58 L22 82Z', '#f5d23c', '#a8821a') + C(82, 46, 18, '#f5d23c', '#a8821a') + P('M98 44 L116 50 L98 56Z', '#f28c28', '#a85a10') + eye(86, 42),
    horse: P('M48 22 L44 6 L56 18Z M72 22 L76 6 L64 18Z', '#a8683a', '#5a3218') + E(60, 60, 22, 40, '#b8784a', '#5a3218') + P('M60 18 Q44 26 48 50 Q54 34 60 30 Q66 34 72 50 Q76 26 60 18Z', '#4a2a14', '#2a1408', 2) + E(60, 90, 18, 14, '#e0b48a', '#5a3218') + E(53, 92, 2.5, 4, '#5a3218', '#5a3218') + E(67, 92, 2.5, 4, '#5a3218', '#5a3218') + eye(48, 56) + eye(72, 56),
    hen: P('M30 64 Q6 50 12 30 Q22 46 34 52 Q16 36 24 20 Q34 42 42 52Z', '#7a3a1a', '#4a2008') + E(58, 76, 32, 26, '#d9673a', '#7a2a10') + P('M42 72 Q58 60 72 76 Q56 88 42 72Z', '#b84a22', '#7a2a10', 2) + C(82, 44, 16, '#d9673a', '#7a2a10') + P('M74 30 Q76 20 82 26 Q86 18 90 28 Q96 24 94 34Z', '#e8302a', '#8a1a10', 2) + P('M96 44 L110 48 L96 52Z', '#f2b632', '#a8721a', 2) + P('M94 54 Q98 64 92 64 Q88 58 94 54Z', '#e8302a', '#8a1a10', 2) + eye(86, 40) + P('M50 100 V112 M64 100 V112 M46 112 H54 M60 112 H68', 'none', '#e8a020', 4),
    mouse: P('M24 92 Q6 96 10 78 Q14 66 26 72', 'none', '#8a7a8a', 3) + E(60, 84, 34, 24, '#b8b0c0', '#5a5068') + C(38, 40, 16, '#b8b0c0', '#5a5068') + C(38, 40, 9, '#f6b8c8', '#f6b8c8') + C(82, 40, 16, '#b8b0c0', '#5a5068') + C(82, 40, 9, '#f6b8c8', '#f6b8c8') + C(60, 58, 22, '#c8c0d0', '#5a5068') + eye(52, 54) + eye(68, 54) + C(60, 66, 4, '#f08aa8', '#b0436f') + P('M40 64 L52 66 M40 70 L52 68 M80 64 L68 66 M80 70 L68 68', 'none', '#5a5068', 1.5),
    elephant: P('M36 30 Q4 30 6 66 Q10 92 40 82Z M84 30 Q116 30 114 66 Q110 92 80 82Z', '#b8c8da', '#4a5a70') + C(60, 54, 30, '#a8bad0', '#4a5a70') + P('M60 64 Q52 86 58 104 Q62 112 70 106', 'none', '#4a5a70', 16) + P('M60 64 Q52 86 58 104 Q62 112 70 106', 'none', '#a8bad0', 10) + P('M46 74 Q40 84 44 90 M74 74 Q80 84 76 90', 'none', '#e8e0cc', 5) + eye(48, 46) + eye(72, 46),
    monkey: C(26, 54, 12, '#8a5a32', '#4a2a10') + C(26, 54, 6, '#f2c4a0', '#f2c4a0') + C(94, 54, 12, '#8a5a32', '#4a2a10') + C(94, 54, 6, '#f2c4a0', '#f2c4a0') + C(60, 56, 34, '#8a5a32', '#4a2a10') + P('M60 46 Q40 30 36 56 Q34 86 60 90 Q86 86 84 56 Q80 30 60 46Z', '#f2c4a0', '#9a5a3a', 2.5) + eye(50, 54) + eye(70, 54) + E(60, 70, 6, 3, '#9a5a3a', '#9a5a3a') + P('M48 78 Q60 88 72 78', 'none', '#7a3a1a', 2.5),
    parrot: P('M54 92 L44 118 L58 98 L62 118 L66 94Z', '#2a7ad0', '#1a4a8a', 2) + E(60, 70, 22, 30, '#3cb84a', '#1f6a2a') + P('M44 62 Q58 70 54 98 Q40 88 44 62Z', '#2a9a3a', '#1f6a2a', 2) + C(64, 34, 18, '#3cb84a', '#1f6a2a') + P('M78 30 Q96 32 90 50 Q84 44 78 44Z', '#f2a020', '#8a5a10') + C(70, 28, 6, '#fff', '#1f6a2a') + eye(70, 28) + P('M56 46 Q64 52 74 46', 'none', '#e8302a', 4),
    lion: '<path d="M60 8 L70 20 L86 14 L88 32 L106 34 L98 50 L112 62 L98 72 L106 88 L88 90 L84 106 L70 98 L60 112 L50 98 L36 106 L32 90 L14 88 L22 72 L8 62 L22 50 L14 34 L32 32 L34 14 L50 20Z"' + at('#c8742a', '#7a3a10') + '/>' + C(60, 60, 30, '#f5c04a', '#8a5a10') + C(38, 36, 7, '#f5c04a', '#8a5a10') + C(82, 36, 7, '#f5c04a', '#8a5a10') + eye(49, 54) + eye(71, 54) + P('M54 64 H66 L60 71Z', '#6a3a1a', '#6a3a1a', 2) + P('M60 71 Q54 80 48 76 M60 71 Q66 80 72 76', 'none', '#6a3a1a', 2.5),
    frog: P('M16 96 Q4 108 20 110 H40 M104 96 Q116 108 100 110 H80', 'none', '#2f7a2a', 6) + E(60, 82, 44, 28, '#5cbf4a', '#2f6a2a') + C(38, 48, 15, '#5cbf4a', '#2f6a2a') + C(82, 48, 15, '#5cbf4a', '#2f6a2a') + C(38, 46, 8, '#fff', '#2f6a2a') + C(82, 46, 8, '#fff', '#2f6a2a') + eye(38, 47) + eye(82, 47) + P('M32 78 Q60 100 88 78', 'none', '#1f4a1a', 3) + E(60, 94, 20, 8, '#b8e890', '#b8e890'),
    butterfly: E(38, 42, 26, 22, '#f28c28', '#8a3a10', -30) + E(82, 42, 26, 22, '#f28c28', '#8a3a10', 30) + E(40, 82, 18, 16, '#e84a8a', '#8a1a4a', 30) + E(80, 82, 18, 16, '#e84a8a', '#8a1a4a', -30) + C(32, 40, 7, '#ffe14d', '#8a3a10') + C(88, 40, 7, '#ffe14d', '#8a3a10') + E(60, 62, 7, 32, '#4a3a5a', '#2a1a3a') + P('M56 32 Q48 14 40 12 M64 32 Q72 14 80 12', 'none', '#2a1a3a', 2.5) + C(40, 12, 3, '#2a1a3a', '#2a1a3a') + C(80, 12, 3, '#2a1a3a', '#2a1a3a'),
    ant: P('M40 70 L22 52 M40 74 L18 80 M44 78 L32 104 M76 70 L94 52 M76 74 L100 80 M72 78 L84 104 M92 48 Q100 30 108 30 M96 52 Q112 40 116 44', 'none', '#3a1a10', 3.5) + C(24, 76, 18, '#a84a2a', '#5a1a08') + C(58, 74, 13, '#a84a2a', '#5a1a08') + C(90, 60, 15, '#a84a2a', '#5a1a08') + eye(96, 56),
    owl: P('M34 30 L30 8 L48 22Z M86 30 L90 8 L72 22Z', '#8a5a32', '#4a2a10') + P('M60 16 Q24 16 24 62 Q24 108 60 110 Q96 108 96 62 Q96 16 60 16Z', '#a8743e', '#4a2a10') + E(60, 82, 22, 22, '#f2dcb0', '#8a5a32', 0) + P('M50 78 q4 4 8 0 M62 78 q4 4 8 0 M56 90 q4 4 8 0', 'none', '#a8743e', 2) + C(44, 48, 14, '#fff', '#4a2a10') + C(76, 48, 14, '#fff', '#4a2a10') + C(44, 48, 7, '#222', '#222') + C(76, 48, 7, '#222', '#222') + C(46, 46, 2, '#fff', '#fff') + C(78, 46, 2, '#fff', '#fff') + P('M55 60 L65 60 L60 70Z', '#f2a020', '#8a5a10', 2),
    deer: P('M42 32 Q30 18 34 4 M36 20 Q24 18 20 8 M78 32 Q90 18 86 4 M84 20 Q96 18 100 8', 'none', '#7a4a1a', 5) + E(32, 44, 14, 7, '#c8844a', '#6a3a1a', -25) + E(88, 44, 14, 7, '#c8844a', '#6a3a1a', 25) + P('M40 36 Q60 26 80 36 Q86 70 70 100 Q60 108 50 100 Q34 70 40 36Z', '#c8844a', '#6a3a1a') + E(60, 94, 12, 10, '#f2dcb8', '#6a3a1a') + E(60, 92, 5, 3.5, '#222', '#222') + eye(50, 54) + eye(70, 54) + C(54, 40, 3, '#f6e4c4', '#f6e4c4') + C(66, 44, 3, '#f6e4c4', '#f6e4c4'),
    camel: P('M42 76 V108 M54 78 V108 M70 78 V108 M82 76 V108', 'none', '#8a5a2a', 6) + P('M24 70 Q22 54 34 50 Q46 20 60 46 Q72 22 84 50 Q90 56 88 72 Q60 84 24 70Z', '#d9a95a', '#8a5a2a') + P('M84 60 Q100 52 98 30 L110 26 Q118 28 114 36 L106 38 Q108 60 88 72Z', '#d9a95a', '#8a5a2a') + eye(106, 30) + P('M22 64 Q12 70 16 82', 'none', '#8a5a2a', 3),
    bee: E(42, 36, 18, 12, '#d6f0ff', '#5a8aaa', -30) + E(66, 34, 16, 11, '#d6f0ff', '#5a8aaa', 20) + P('M104 70 L116 72 L104 76Z', '#3a2a1a', '#3a2a1a', 2) + E(62, 70, 42, 28, '#f5c81e', '#6a4a10') + P('M46 44 Q40 70 46 96 M64 42 Q58 70 64 98 M82 46 Q76 70 82 94', 'none', '#3a2a1a', 8) + C(24, 66, 16, '#3a2a1a', '#3a2a1a') + C(20, 62, 5, '#fff', '#fff') + C(19, 63, 2.5, '#222', '#222') + P('M22 50 Q16 36 8 34 M28 52 Q28 38 22 30', 'none', '#3a2a1a', 2.5),
    crow: P('M30 70 Q8 80 4 98 Q22 92 36 84Z', '#2a2a34', '#101018') + E(56, 72, 34, 24, '#3a3a46', '#101018') + P('M38 66 Q58 56 76 74 Q56 90 38 66Z', '#2a2a34', '#101018', 2) + C(82, 44, 18, '#3a3a46', '#101018') + P('M98 40 L118 48 L98 54Z', '#8a8a96', '#3a3a46', 2) + C(86, 40, 5, '#fff', '#fff') + C(87, 40, 2.5, '#222', '#222') + P('M50 96 V110 M64 96 V110', 'none', '#3a3a46', 4),
    sun: P('M60 6 V20 M60 100 V114 M6 60 H20 M100 60 H114 M22 22 L32 32 M88 88 L98 98 M98 22 L88 32 M22 98 L32 88', 'none', '#e89a10', 6) + C(60, 60, 34, '#ffd23c', '#d08a10') + eye(48, 54) + eye(72, 54) + P('M46 70 Q60 82 74 70', 'none', '#b0436f', 3) + C(40, 66, 5, '#f8a878', '#f8a878') + C(80, 66, 5, '#f8a878', '#f8a878'),
    star: '<path d="M60 8 L74 42 L110 44 L82 66 L92 102 L60 82 L28 102 L38 66 L10 44 L46 42Z"' + at('#ffd23c', '#c08a10') + '/>' + eye(50, 56) + eye(70, 56) + P('M52 68 Q60 74 68 68', 'none', '#b0436f', 2.5),
    moon: P('M78 12 Q32 14 30 60 Q32 106 78 108 Q44 92 44 60 Q44 28 78 12Z', '#fbe37a', '#c0a020') + eye(46, 50) + P('M40 70 Q44 74 48 70', 'none', '#b0436f', 2.5) + P('M92 30 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3Z M98 78 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2Z', '#ffd23c', '#c08a10', 1.5),
    hand: P('M36 64 L36 26 Q36 18 43 18 Q50 18 50 26 L50 56 M50 50 L50 16 Q50 8 57 8 Q64 8 64 16 L64 54 M64 52 L64 20 Q64 12 71 12 Q78 12 78 20 L78 58 M78 58 L78 34 Q78 26 85 26 Q92 26 92 34 L92 76', '#f2c4a0', '#a8684a') + P('M36 60 Q36 44 28 40 Q16 38 18 52 Q26 78 40 96 Q52 112 72 110 Q92 108 92 76 L92 58 L36 58Z', '#f2c4a0', '#a8684a') + P('M50 56 V46 M64 56 V44 M78 58 V48', 'none', '#a8684a', 2.5),
    ear: face([22, 62, 20]),
    eye: face([60, 58, 26]),
    nose: face([60, 70, 15]),
    pig: P('M34 38 L28 12 L52 28Z M86 38 L92 12 L68 28Z', '#f6a8b8', '#a84a62') + C(60, 62, 38, '#f9bccb', '#a84a62') + E(60, 76, 18, 13, '#f48aa4', '#a84a62') + E(53, 76, 3.5, 5, '#8a2a42', '#8a2a42') + E(67, 76, 3.5, 5, '#8a2a42', '#8a2a42') + eye(46, 52) + eye(74, 52),
    donkey: P('M42 32 Q32 2 46 4 Q52 14 52 34Z M78 32 Q88 2 74 4 Q68 14 68 34Z', '#9a9aa8', '#4a4a58') + P('M46 12 Q46 24 49 30 M74 12 Q74 24 71 30', 'none', '#f6b8c8', 4) + E(60, 62, 24, 36, '#a8a8b8', '#4a4a58') + E(60, 92, 20, 15, '#e8e4ec', '#4a4a58') + E(53, 94, 2.5, 4, '#4a4a58', '#4a4a58') + E(67, 94, 2.5, 4, '#4a4a58', '#4a4a58') + eye(48, 58) + eye(72, 58) + P('M56 28 L60 36 L64 28', 'none', '#4a4a58', 3),
    rabbit: '<ellipse cx="44" cy="30" rx="9" ry="26" fill="#fff" stroke="#6a6070" stroke-width="3" transform="rotate(-12 44 30)"/><ellipse cx="44" cy="32" rx="4" ry="18" fill="#f6b8c8" transform="rotate(-12 44 32)"/><ellipse cx="68" cy="30" rx="9" ry="26" fill="#fff" stroke="#6a6070" stroke-width="3" transform="rotate(12 68 30)"/><ellipse cx="68" cy="32" rx="4" ry="18" fill="#f6b8c8" transform="rotate(12 68 32)"/><ellipse cx="60" cy="90" rx="34" ry="24" fill="#fff" stroke="#6a6070" stroke-width="3"/><circle cx="58" cy="62" r="22" fill="#fff" stroke="#6a6070" stroke-width="3"/><circle cx="50" cy="58" r="3.5" fill="#222"/><circle cx="66" cy="58" r="3.5" fill="#222"/><path d="M55 67 L61 67 L58 71Z" fill="#f08aa8"/><path d="M58 71 Q54 76 50 74 M58 71 Q62 76 66 74" fill="none" stroke="#6a6070" stroke-width="2"/><circle cx="92" cy="92" r="8" fill="#fff" stroke="#6a6070" stroke-width="3"/>',
    goat: '<ellipse cx="54" cy="70" rx="34" ry="20" fill="#f4efe6" stroke="#6a6050" stroke-width="3"/><path d="M32 86 V108 M44 88 V108 M66 88 V108 M78 86 V108" stroke="#6a6050" stroke-width="5" stroke-linecap="round"/><path d="M20 64 Q14 58 18 52" fill="none" stroke="#6a6050" stroke-width="3"/><path d="M80 52 Q86 30 98 34 Q110 40 106 58 Q100 70 86 66Z" fill="#f4efe6" stroke="#6a6050" stroke-width="3" stroke-linejoin="round"/><path d="M88 36 Q84 20 92 14 M98 34 Q100 20 108 18" fill="none" stroke="#8a7050" stroke-width="4" stroke-linecap="round"/><path d="M82 42 Q70 40 72 48 Q78 50 84 46" fill="#e8d8c0" stroke="#6a6050" stroke-width="2.5"/><circle cx="98" cy="46" r="3" fill="#222"/><path d="M100 66 Q100 78 94 80 Q92 72 96 66" fill="#d8ccb6" stroke="#6a6050" stroke-width="2"/>',
    bear: '<circle cx="30" cy="30" r="14" fill="#9a6a42" stroke="#5a3a22" stroke-width="3"/><circle cx="30" cy="30" r="7" fill="#d8a878"/><circle cx="90" cy="30" r="14" fill="#9a6a42" stroke="#5a3a22" stroke-width="3"/><circle cx="90" cy="30" r="7" fill="#d8a878"/><circle cx="60" cy="64" r="42" fill="#a8774f" stroke="#5a3a22" stroke-width="3"/><ellipse cx="60" cy="80" rx="20" ry="15" fill="#e8c49a" stroke="#5a3a22" stroke-width="2.5"/><ellipse cx="60" cy="73" rx="7" ry="5" fill="#3a2418"/><path d="M60 78 V84 M52 88 Q60 94 68 88" fill="none" stroke="#3a2418" stroke-width="2.5" stroke-linecap="round"/><circle cx="44" cy="56" r="5" fill="#222"/><circle cx="76" cy="56" r="5" fill="#222"/><circle cx="45.5" cy="54.5" r="1.5" fill="#fff"/><circle cx="77.5" cy="54.5" r="1.5" fill="#fff"/>',
    fish: '<path d="M88 60 L114 38 L110 60 L114 82Z" fill="#f2a541" stroke="#a8621a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="56" cy="60" rx="40" ry="26" fill="#f58a3a" stroke="#a8521a" stroke-width="3"/><path d="M50 36 Q62 22 74 38Z M52 84 Q62 98 72 82Z" fill="#f2a541" stroke="#a8621a" stroke-width="3" stroke-linejoin="round"/><path d="M44 42 Q54 60 44 78 M60 40 Q70 60 60 80" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><circle cx="30" cy="54" r="6" fill="#fff" stroke="#a8521a" stroke-width="2"/><circle cx="29" cy="54" r="3" fill="#222"/><path d="M18 66 Q22 70 26 68" fill="none" stroke="#a8521a" stroke-width="2.5" stroke-linecap="round"/>',
  };

  // w: Marathi word, r: rough English spelling, e: English, p: picture
  var W = {};
  [['मांजर', 'manjar', 'cat', 'cat'], ['कुत्रा', 'kutra', 'dog', 'dog'], ['गाय', 'gaay', 'cow', 'cow'], ['बदक', 'badak', 'duck', 'duck'],
    ['घोडा', 'ghoda', 'horse', 'horse'], ['कोंबडी', 'kombdi', 'hen', 'hen'], ['बकरी', 'bakri', 'goat', 'goat'], ['उंदीर', 'undir', 'mouse', 'mouse'],
    ['हत्ती', 'hatti', 'elephant', 'elephant'], ['माकड', 'makad', 'monkey', 'monkey'], ['पोपट', 'popat', 'parrot', 'parrot'], ['सिंह', 'sinha', 'lion', 'lion'],
    ['बेडूक', 'beduk', 'frog', 'frog'], ['ससा', 'sasa', 'rabbit', 'rabbit'], ['फुलपाखरू', 'phulpakhru', 'butterfly', 'butterfly'], ['मुंगी', 'mungi', 'ant', 'ant'],
    ['घुबड', 'ghubad', 'owl', 'owl'], ['अस्वल', 'asval', 'bear', 'bear'], ['हरिण', 'harin', 'deer', 'deer'], ['उंट', 'unt', 'camel', 'camel'],
    ['मासा', 'masa', 'fish', 'fish'], ['मधमाशी', 'madhmashi', 'bee', 'bee'], ['कावळा', 'kavla', 'crow', 'crow'], ['कान', 'kaan', 'ear', 'ear'],
    ['हात', 'haat', 'hand', 'hand'], ['सूर्य', 'surya', 'sun', 'sun'], ['तारा', 'tara', 'star', 'star'], ['चंद्र', 'chandra', 'moon', 'moon'],
    ['नाक', 'naak', 'nose', 'nose'], ['डोळा', 'dola', 'eye', 'eye'], ['डुक्कर', 'dukkar', 'pig', 'pig'], ['गाढव', 'gadhav', 'donkey', 'donkey']
  ].forEach(function (a) { W[a[0]] = { w: a[0], r: a[1], e: a[2], p: a[3] }; });
  var FARM = ['मांजर', 'कुत्रा', 'गाय', 'बदक', 'घोडा', 'कोंबडी', 'बकरी', 'उंदीर', 'डुक्कर', 'गाढव'];
  var FOREST = ['हत्ती', 'माकड', 'पोपट', 'सिंह', 'बेडूक', 'ससा', 'फुलपाखरू', 'मुंगी', 'घुबड', 'अस्वल', 'हरिण', 'उंट'];
  // look-alike sets: the word to read, then three pictures whose words look or sound close
  var TWINS = [
    ['मासा', 'मांजर', 'माकड', 'मधमाशी'], ['माकड', 'मासा', 'मांजर', 'मुंगी'], ['मुंगी', 'मधमाशी', 'माकड', 'मासा'],
    ['कान', 'कावळा', 'कोंबडी', 'कुत्रा'], ['कावळा', 'कान', 'कोंबडी', 'कुत्रा'], ['हात', 'हत्ती', 'हरिण', 'घोडा'],
    ['हत्ती', 'हात', 'हरिण', 'उंट'], ['घोडा', 'घुबड', 'गाढव', 'गाय'], ['घुबड', 'घोडा', 'गाढव', 'बदक'],
    ['बदक', 'बकरी', 'बेडूक', 'पोपट'], ['बेडूक', 'बदक', 'बकरी', 'डुक्कर'], ['उंट', 'उंदीर', 'हत्ती', 'ससा'],
    ['उंदीर', 'उंट', 'डुक्कर', 'ससा'], ['डोळा', 'डुक्कर', 'नाक', 'कान'], ['सूर्य', 'ससा', 'चंद्र', 'तारा'],
    ['चंद्र', 'सूर्य', 'तारा', 'ससा'], ['नाक', 'कान', 'हात', 'डोळा'], ['तारा', 'चंद्र', 'सूर्य', 'हात'],
  ];
  var LEVELS = [
    { key: 'farm', label: '1. Farm words', rounds: 8 },
    { key: 'forest', label: '2. Forest walk', rounds: 12 },
    { key: 'twins', label: '3. Look-alike words', rounds: 10 },
  ];
  var CARD = ['#ffd35c', '#9fe0c8', '#ffb8a8', '#c8c0ff'];

  var f, L, round, busy = false, wrongs, stage, tray, line, help, chiu, frames, queue, cur, sign;

  function pic(key, label) { return '<svg viewBox="0 0 120 120" role="img" aria-label="' + label + '">' + PIC[key] + '</svg>'; }

  function chiuSvg() {
    return '<svg class="gk-mw-chiu" viewBox="0 0 140 120" role="img" aria-label="Chiu the sparrow">' +
      P('M22 64 L2 40 L10 70 L0 84 L26 78Z', '#7a4a24', '#4a2a10') +
      '<ellipse cx="62" cy="72" rx="42" ry="32"' + at('#a8683a', '#4a2a10') + '/>' +
      '<path d="M40 82 Q62 104 92 84 Q90 66 62 70 Q44 72 40 82Z" fill="#f6e2c0"/>' +
      '<g class="gk-mw-wing"><path d="M34 62 Q58 46 80 66 Q60 84 34 62Z"' + at('#7a4a24', '#4a2a10') + '/><path d="M44 62 L70 68 M48 56 L72 64" stroke="#f6e2c0" stroke-width="2.5" stroke-linecap="round"/></g>' +
      '<circle cx="98" cy="44" r="24"' + at('#a8683a', '#4a2a10') + '/>' +
      '<path d="M84 26 Q98 16 114 28 Q100 30 84 36Z" fill="#6a3a1a"/>' +
      '<path d="M86 52 Q98 64 112 54 Q104 70 92 66Z" fill="#f6e2c0"/>' +
      '<path d="M118 42 L136 48 L118 54Z"' + at('#f2a020', '#8a5a10', 2) + '/>' +
      '<g class="gk-mw-blink"><circle cx="104" cy="40" r="5" fill="#222"/><circle cx="106" cy="38" r="1.8" fill="#fff"/></g>' +
      '<circle cx="96" cy="54" r="5" fill="#f6a0a8" opacity=".6"/>' +
      '<path d="M54 102 V114 M70 102 V114 M48 114 H58 M64 114 H76" stroke="#e8902a" stroke-width="4" stroke-linecap="round"/></svg>';
  }

  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function pop(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function hop() { pop(chiu, 'yay'); }
  function hmm() { pop(chiu, 'hmm'); }

  function buildLevel() {
    L = lv(); round = 0; busy = false;
    f.area.innerHTML = '';
    line = GK.el('div', { class: 'gk-mw-line', 'aria-label': 'Pictures painted so far' });
    for (var i = 0; i < L.rounds; i++) line.appendChild(GK.el('span', { class: 'gk-mw-peg' }));
    f.area.appendChild(line);
    var world = GK.el('div', { class: 'gk-mw-world gk-mw-' + L.key });
    world.innerHTML = '<svg class="gk-mw-bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="mwsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe4ff"/><stop offset="1" stop-color="#fff2d6"/></linearGradient></defs>' +
      '<rect width="800" height="400" fill="url(#mwsky)"/>' +
      (L.key === 'forest' ? '<path d="M0 230 Q100 120 200 220 Q300 110 400 210 Q500 120 600 215 Q700 110 800 220 V400 H0Z" fill="#7cbf6a"/><path d="M0 280 Q160 220 320 270 T800 260 V400 H0Z" fill="#5ea852"/>' +
        '<path d="M60 300 l30 -90 l30 90z M680 290 l34 -110 l34 110z M560 320 l24 -70 l24 70z" fill="#3f8a3a"/>' :
        '<path d="M0 250 Q200 190 400 240 T800 230 V400 H0Z" fill="#a8d88a"/><path d="M0 300 Q260 260 520 300 T800 290 V400 H0Z" fill="#8cc870"/>' +
        '<g transform="translate(640 150)"><rect x="0" y="40" width="110" height="80" fill="#f2d6a0" stroke="#8a5a2a" stroke-width="4"/><path d="M-12 44 L55 -8 L122 44Z" fill="#c2541b" stroke="#7a2a10" stroke-width="4" stroke-linejoin="round"/><rect x="42" y="72" width="26" height="48" rx="4" fill="#8a5a2a"/><rect x="12" y="58" width="22" height="20" fill="#8fd0f0" stroke="#8a5a2a" stroke-width="3"/></g>') +
      '<circle cx="90" cy="70" r="34" fill="#ffd96b" opacity=".9"/>' +
      '<path d="M40 330 q14 -18 28 0 M500 350 q12 -16 24 0 M300 370 q14 -18 28 0" fill="#4f9a3a"/></svg>';
    var cb = GK.el('div', { class: 'gk-mw-cbox' }); cb.innerHTML = chiuSvg(); chiu = cb.firstChild;
    stage = GK.el('div', { class: 'gk-mw-stage' });
    help = GK.el('p', { class: 'gk-mw-help' });
    world.appendChild(cb); world.appendChild(stage); world.appendChild(help);
    f.area.appendChild(world);
    tray = GK.el('div', { class: 'gk-mw-tray', role: 'group', 'aria-label': L.key === 'twins' ? 'Picture cards' : 'Word cards' });
    f.area.appendChild(tray);
    f.progress(0, L.rounds);
    if (L.key === 'farm') queue = GK.shuffle(FARM).slice(0, L.rounds);
    else if (L.key === 'forest') queue = GK.shuffle(FOREST);
    else queue = GK.shuffle(TWINS).slice(0, L.rounds);
    next();
  }

  function next() {
    if (round >= L.rounds) { end(); return; }
    wrongs = 0; stage.innerHTML = ''; tray.innerHTML = ''; frames = [];
    if (L.key === 'twins') return nextTwin();
    var words = L.key === 'farm' ? [queue[round]] : queue.slice(round, round + 4);
    words.forEach(function (w) {
      var fr = GK.el('button', { type: 'button', class: 'gk-mw-frame', 'aria-label': 'Picture of a ' + W[w].e });
      fr.innerHTML = '<span class="gk-mw-clip" aria-hidden="true"></span>' + pic(W[w].p, 'picture of a ' + W[w].e) + '<span class="gk-mw-tag" lang="mr"></span>';
      fr.dataset.w = w;
      stage.appendChild(fr); frames.push(fr);
      pop(fr, 'in');
    });
    var opts = words.slice();
    if (L.key === 'farm') {
      GK.shuffle(FARM.filter(function (x) { return x !== words[0] && !(/घोडा|गाढव/.test(x) && /घोडा|गाढव/.test(words[0])); })).slice(0, 2).forEach(function (x) { opts.push(x); });
    }
    GK.shuffle(opts).forEach(function (w, k) {
      var b = GK.el('button', { type: 'button', class: 'gk-mw-card', lang: 'mr', 'aria-label': 'Word card ' + w, text: w });
      b.style.setProperty('--c', CARD[k % CARD.length]);
      b.dataset.w = w;
      dragify(b, frames, drop);
      tray.appendChild(b);
    });
    help.textContent = 'For grown-ups: the cards say ' + opts.map(function (w) { return w + ' (' + W[w].r + ')'; }).join(', ') + '.';
    if (L.key === 'farm') f.say(round === 0 ? 'Read the word cards. Drag the word that names the picture onto it, or tap the card.' : 'Which card names this picture?');
    else f.say(round === 0 ? 'Four pictures from the forest. Drag each word onto its picture. Tap a card, then tap a picture, works too.' : 'Here is a new forest corner. Match all four words.');
  }

  function nextTwin() {
    cur = queue[round];
    sign = GK.el('div', { class: 'gk-mw-sign' });
    sign.innerHTML = '<span class="gk-mw-word" lang="mr">' + cur[0] + '</span><span class="gk-mw-basket" aria-hidden="true"></span>';
    stage.appendChild(sign); frames = [sign];
    pop(sign, 'in');
    GK.shuffle(cur).forEach(function (w) {
      var b = GK.el('button', { type: 'button', class: 'gk-mw-pcard', 'aria-label': W[w].e });
      b.innerHTML = pic(W[w].p, W[w].e);
      b.dataset.w = w;
      dragify(b, frames, drop);
      tray.appendChild(b);
    });
    help.textContent = 'For grown-ups: say it as "' + W[cur[0]].r + '".';
    f.say(round === 0 ? 'Chiu holds up a word. Read it carefully, then drag its picture to the sign or tap it. The words look alike!' : 'Read every letter. Which picture is ' + cur[0] + '?');
  }

  // drag a piece onto one of the targets; tap works too
  var picked = null;
  function hit(e, t) { var r = t.getBoundingClientRect(); return e.clientX > r.left - 16 && e.clientX < r.right + 16 && e.clientY > r.top - 16 && e.clientY < r.bottom + 16; }
  function dragify(b, targets, onDrop) {
    var sx, sy, drag = false, id = null;
    function over(e) { var o = null; targets.forEach(function (t) { if (!t.classList.contains('done') && hit(e, t)) o = t; }); return o; }
    b.addEventListener('pointerdown', function (e) {
      if (busy || b.disabled) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; drag = false;
      try { b.setPointerCapture(id); } catch (x) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (id !== e.pointerId) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!drag && Math.abs(dx) + Math.abs(dy) > 8) { drag = true; b.classList.add('drag'); GK.sfx.tap(); }
      if (drag) {
        b.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.06) rotate(-3deg)';
        var o = over(e); targets.forEach(function (t) { t.classList.toggle('hover', t === o); });
      }
    });
    function up(e) {
      if (id !== e.pointerId) return;
      id = null; b.classList.remove('drag');
      targets.forEach(function (t) { t.classList.remove('hover'); });
      if (drag) { b.dataset.dragged = '1'; var o = over(e); if (o) onDrop(b, o); else b.style.transform = ''; }
    }
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', function (e) { if (id === e.pointerId) { id = null; b.classList.remove('drag'); b.style.transform = ''; } });
    b.addEventListener('click', function () {
      if (b.dataset.dragged) { delete b.dataset.dragged; return; }
      if (busy || b.disabled) return;
      var open = targets.filter(function (t) { return !t.classList.contains('done'); });
      if (open.length === 1) { onDrop(b, open[0]); return; }
      GK.sfx.tap();
      tray.querySelectorAll('.picked').forEach(function (x) { x.classList.remove('picked'); });
      picked = b; b.classList.add('picked');
      f.say('Now tap the picture for ' + b.dataset.w + '.');
    });
  }
  function frameTap(e) {
    var fr = e.currentTarget;
    if (!picked || busy || fr.classList.contains('done')) return;
    var b = picked; picked = null; b.classList.remove('picked');
    drop(b, fr);
  }

  function drop(b, target) {
    if (busy) return;
    var ok = L.key === 'twins' ? b.dataset.w === cur[0] : b.dataset.w === target.dataset.w;
    if (ok) return right(b, target);
    wrongs++;
    GK.bad(); GK.flash(b, false); hmm();
    b.style.transform = '';
    var tip;
    if (L.key === 'twins') {
      tip = 'That is ' + b.dataset.w + ' (' + W[b.dataset.w].e + '). Look again at every letter of ' + cur[0] + '.';
    } else {
      var want = W[target.dataset.w];
      tip = 'That card says ' + b.dataset.w + ', ' + W[b.dataset.w].e + '. This picture is a ' + want.e + '. Its word starts with ' + want.w.charAt(0) + '.';
    }
    if (wrongs >= 2) {
      var ans = L.key === 'twins' ? cur[0] : target.dataset.w;
      tray.querySelectorAll('button').forEach(function (t) { if (t.dataset.w === ans) t.classList.add('glow'); });
      tip += ' Look for the glowing card.';
    }
    f.say(tip, 'bad');
  }

  function right(b, target) {
    busy = true;
    var w = L.key === 'twins' ? cur[0] : b.dataset.w, r1 = b.getBoundingClientRect(), r2 = target.getBoundingClientRect();
    if (!REDUCED) {
      var m = b.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/), ox = m ? +m[1] : 0, oy = m ? +m[2] : 0;
      b.style.transition = 'transform .3s ease-in, opacity .3s';
      b.style.transform = 'translate(' + (ox + r2.left + r2.width / 2 - r1.left - r1.width / 2) + 'px,' + (oy + r2.top + r2.height / 2 - r1.top - r1.height / 2) + 'px) scale(.5)';
      b.style.opacity = '0';
    } else b.style.visibility = 'hidden';
    b.disabled = true;
    tray.querySelectorAll('.glow').forEach(function (x) { x.classList.remove('glow'); });
    GK.good(target);
    setTimeout(function () {
      target.classList.add('done');
      if (L.key !== 'twins') b.style.display = 'none';
      if (L.key === 'twins') {
        target.querySelector('.gk-mw-basket').innerHTML = pic(W[w].p, W[w].e);
        pop(target, 'yay');
      } else {
        target.querySelector('.gk-mw-tag').textContent = w;
        pop(target, 'yay');
      }
      hop();
      var peg = line.children[round];
      if (peg) { peg.innerHTML = pic(W[w].p, W[w].e); peg.classList.add('on'); }
      round++;
      f.progress(round, L.rounds);
      GK.sfx.count(round + 3);
      help.textContent = w + ' (' + W[w].r + ') means ' + W[w].e + '.';
      f.say(w + '! ' + (L.key === 'twins' ? 'You read it right, it is the ' + W[w].e + '.' : 'The ' + W[w].e + ' is painted in color.') + ' Chiu pegs it on the line.', 'good');
      var left = frames.filter(function (x) { return !x.classList.contains('done'); }).length;
      if (left > 0) { busy = false; wrongs = 0; return; }
      setTimeout(function () { busy = false; next(); }, REDUCED ? 700 : 1150);
    }, REDUCED ? 40 : 300);
  }

  function end() {
    var t = L.key === 'farm' ? 'Chiu’s farm line is full!' : L.key === 'forest' ? 'The forest is full of color!' : 'Sharp eyes! No look-alike word fooled you.';
    GK.finish(f, {
      title: t,
      text: 'You read ' + L.rounds + ' Marathi words' + (L.key === 'twins' ? ' and found every picture.' : ' and painted every picture. ') + (L.key !== 'twins' ? 'Try the next level for new words.' : ''),
      sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again',
    });
  }

  GK.solve = function () {
    if (busy || !tray || !document.body.contains(tray)) return;
    var fr = frames.filter(function (x) { return !x.classList.contains('done'); })[0]; if (!fr) return;
    var ans = L.key === 'twins' ? cur[0] : fr.dataset.w, b = null;
    tray.querySelectorAll('button').forEach(function (x) { if (x.dataset.w === ans && !x.disabled) b = x; });
    if (b) drop(b, fr);
  };

  // frames accept taps after a card is picked (forest level)
  root.addEventListener('click', function (e) {
    var fr = e.target.closest && e.target.closest('.gk-mw-frame');
    if (fr) frameTap({ currentTarget: fr });
  });

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 8, onLevel: buildLevel });
  buildLevel();
})();
