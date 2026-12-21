/* Flick's Movie Theater: a story sequencing game for ages 6 to 8.
   Drag picture frames onto the film strip in story order, then roll the film and
   watch your own cartoon. If a frame is out of order, the film jams and Flick the
   firefly says why.  */
(() => {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var LEVELS = [
    { key: 'three', label: '1 First, next, last' },
    { key: 'four', label: '2 Read and order' },
    { key: 'end', label: '3 Pick the ending' },
  ];
  var WORDS = { three: ['First', 'Next', 'Last'], four: ['First', 'Next', 'Then', 'Last'], end: ['First', 'Next', 'Then', 'After that', 'In the end'] };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var K = '#3a2a22', NS = 'http://www.w3.org/2000/svg';

  /* Drawing helpers (each picture is 240 x 150) */
  function e(x, y, rx, ry, c, a) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + (ry || rx) + '" fill="' + c + '" ' + (a || 'stroke="' + K + '" stroke-width="2"') + '/>'; }
  function r(x, y, w, h, c, q, a) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q || 0) + '" fill="' + c + '" ' + (a || 'stroke="' + K + '" stroke-width="2"') + '/>'; }
  function p(d, c, s, w) { return '<path d="' + d + '" fill="' + (c || 'none') + '" stroke="' + (s || K) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function g(x, y, s, o, rot) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')' + (rot ? ' rotate(' + rot + ')' : '') + '">' + o + '</g>'; }
  var N = 'stroke="none"';
  var SUN = e(205, 26, 24, 24, '#ffe27a', N) + e(205, 26, 16, 16, '#ffd034', N);
  function cloud(x, y, c) { return e(x, y, 22, 9, c || '#fff', N) + e(x + 8, y - 7, 13, 10, c || '#fff', N); }
  function day(sun) { return r(0, 0, 240, 150, '#aee0ff', 0, N) + (sun === 0 ? '' : SUN) + cloud(50, 26) + p('M-5 108 Q60 88 130 104 T245 98 V155 H-5Z', '#8fd06a', '#5fa844'); }
  function snow(sun) { return r(0, 0, 240, 150, '#c5dcf5', 0, N) + (sun ? SUN : '') + p('M-5 104 Q70 88 140 102 T245 96 V155 H-5Z', '#fff', '#a9c3de') + (sun ? '' : [20, 58, 96, 140, 176, 222, 40, 120, 200].map(function (x, i) { return e(x, 12 + i * 23 % 76, 2.5, 2.5, '#fff', N); }).join('')); }
  function room(night) {
    return r(0, 0, 240, 150, night ? '#4a4a86' : '#ffe9c9', 0, N) + r(0, 112, 240, 40, night ? '#33335f' : '#d9a566', 0, N) + r(160, 16, 56, 50, night ? '#1d1d4a' : '#aee0ff', 4) + (night ? e(196, 32, 8, 8, '#fff3c4', N) + e(174, 48, 1.5, 1.5, '#fff', N) + e(182, 28, 1.5, 1.5, '#fff', N) : e(200, 30, 7, 7, '#ffd034', N)) + p('M188 16 V66 M160 41 H216');
  }
  function gray() { return r(0, 0, 240, 150, '#a9b8c8', 0, N) + cloud(60, 26, '#7e8c9c') + cloud(120, 20, '#8896a6') + cloud(180, 28, '#7e8c9c') + p('M-5 108 Q60 88 130 104 T245 98 V155 H-5Z', '#7ab35e', '#558a40'); }
  function rain() { var o = ''; for (var i = 0; i < 26; i++) o += 'M' + (i * 67 % 233 + 6) + ' ' + (38 + i * i * 13 % 84) + ' l-4 11 '; return p(o, 0, '#3f7fc0', 2.5); }
  var TREE = p('M190 122 L194 70 H206 L210 122Z', '#a5713f') + e(200, 48, 34, 30, '#5fb04a') + e(178, 62, 18, 15, '#6cc055', N);

  var COL = { bear: '#b47a48', fox: '#f28c3f', bunny: '#f1ebf4', cat: '#959cb4', pup: '#e0b06a', mouse: '#c3c6d4' };
  /* animal: feet at (x, y); o.m = mood, o.up = arms up, o.f = extra art */
  function who(t, x, y, s, o) {
    o = o || {}; var c = o.c || COL[t], ear = '', m = o.m;
    if (t === 'bear') ear = e(-15, -72, 7, 7, c) + e(15, -72, 7, 7, c);
    if (t === 'fox') ear = p('M-20 -64 L-18 -88 L-4 -74Z M20 -64 L18 -88 L4 -74Z', c);
    if (t === 'cat') ear = p('M-20 -62 L-17 -84 L-4 -73Z M20 -62 L17 -84 L4 -73Z', c);
    if (t === 'bunny') ear = e(-8, -88, 6, 18, c) + e(9, -88, 6, 18, c) + e(-8, -87, 2.5, 11, '#f7b6c6', N) + e(9, -87, 2.5, 11, '#f7b6c6', N);
    if (t === 'mouse') ear = e(-17, -72, 12, 12, c) + e(17, -72, 12, 12, c) + e(-17, -72, 6, 6, '#f7b6c6', N) + e(17, -72, 6, 6, '#f7b6c6', N);
    if (t === 'pup') ear = '';
    var tail = t === 'fox' ? p('M12 -12 Q42 -10 38 -40 Q24 -34 14 -22Z', c) : t === 'cat' ? p('M14 -10 Q34 -8 30 -34', 0, c, 6) : t === 'mouse' ? p('M12 -6 Q34 -2 36 -20', 0, '#e59aa8', 3) : t === 'pup' ? p('M13 -14 Q28 -20 28 -34', 0, c, 7) : '';
    var arms = o.up ? p('M-14 -30 L-28 -50 M14 -30 L28 -50', 0, K, 9) + p('M-14 -30 L-28 -50 M14 -30 L28 -50', 0, c, 6) : p('M-14 -30 L-25 -17 M14 -30 L25 -17', 0, K, 9) + p('M-14 -30 L-25 -17 M14 -30 L25 -17', 0, c, 6);
    var eyes = m === 'sleep' ? p('M-11 -56 q4 4 8 0 M3 -56 q4 4 8 0') : e(-7, -57, m === 'wow' ? 4 : 3, m === 'wow' ? 5 : 3.5, '#2a1a12', N) + e(7, -57, m === 'wow' ? 4 : 3, m === 'wow' ? 5 : 3.5, '#2a1a12', N) + e(-6, -58, 1, 1, '#fff', N) + e(8, -58, 1, 1, '#fff', N);
    var mouth = m === 'sad' ? p('M-5 -41 Q0 -46 5 -41') : m === 'wow' ? e(0, -42, 3.5, 4, '#b0404a') : m === 'sleep' ? '' : p('M-6 -45 Q0 -38 6 -45');
    return g(x, y, s, tail + e(-8, -3, 8, 5, c) + e(8, -3, 8, 5, c) + e(0, -21, 17, 21, c) + e(0, -18, 10, 13, 'rgba(255,255,255,.55)', N) + (o.top || '') + arms + ear + e(0, -56, 20, 18, c) +
      (t === 'pup' ? e(-19, -56, 7, 14, '#a9713f') + e(19, -56, 7, 14, '#a9713f') : '') + e(0, -46, 9, 7, '#fff8ee', N) + e(0, -50, 3, 2.3, '#4a2a22', N) + eyes + mouth + (m === 'sad' ? p('M-12 -65 l7 -3 M12 -65 l-7 -3') : '') + e(-14, -48, 3.5, 2.5, '#f7a0a0', N) + e(14, -48, 3.5, 2.5, '#f7a0a0', N) + (o.f || ''), o.rot);
  }
  var SCARF = r(-14, -40, 28, 7, '#e2334f', 3) + r(5, -38, 7, 18, '#e2334f', 2);
  function ball(x, y, q) { return e(x, y, q, q, '#fff', 'stroke="#86a6c8" stroke-width="2.5"'); }
  function hat(x, y, rot) { return g(x, y, 1, r(-20, -4, 40, 6, '#3a3a5a', 2) + r(-13, -26, 26, 23, '#3a3a5a', 2) + r(-13, -11, 26, 6, '#e2334f', 0, N), rot); }
  function pot(x, y) { return p('M' + (x - 18) + ' ' + (y - 26) + ' L' + (x - 13) + ' ' + y + ' H' + (x + 13) + ' L' + (x + 18) + ' ' + (y - 26) + 'Z', '#d9774a') + r(x - 21, y - 33, 42, 9, '#e88c5c', 3); }
  function flower(x, y, s) { var o = ''; for (var i = 0; i < 7; i++) o += '<g transform="rotate(' + i * 51.4 + ')">' + e(0, -15, 7, 11, '#ffc52e') + '</g>'; return g(x, y, s, o + e(0, 0, 9, 9, '#8a4a22')); }
  function nest(x, y) { return g(x, y, 1, p('M-42 -20 Q0 -6 42 -20 Q40 11 0 11 Q-40 11 -42 -20Z', '#c08a4a') + p('M-46 -20 l20 6 M46 -21 l-20 7 M-30 -5 l16 8 M-8 -7 l18 6 M12 6 l18 -10', 0, '#8a5a2a', 2.5)); }
  function bubbles() { return [[84, 88, 9], [100, 80, 12], [118, 86, 10], [134, 80, 12], [152, 88, 9], [70, 60, 6], [168, 52, 7], [180, 74, 4]].map((b) => e(b[0], b[1], b[2], b[2], '#eefaff', 'stroke="#8ac4e6" stroke-width="2"')).join(''); }
  function cake(x, y, k) { return r(x - 30, y - 30, 60, 30, '#e8b06a', 5) + (k ? p('M' + (x - 30) + ' ' + (y - 18) + ' V' + (y - 28) + ' q0 -8 8 -8 h44 q8 0 8 8 v10 q-6 9 -12 0 q-6 9 -12 0 q-6 9 -12 0 q-6 9 -12 0 q-6 9 -12 0Z', '#ffb3cf') : ''); }
  function table(y) { return r(20, y, 200, 9, '#b9804a', 3) + r(34, y + 9, 9, 60, '#9a6636') + r(196, y + 9, 9, 60, '#9a6636'); }
  function kite(x, y, s, rot) { return g(x, y, s, p('M0 -28 L20 0 L0 32 L-20 0Z', '#e2334f') + p('M0 -28 L20 0 H-20Z', '#ffc52e') + p('M0 -28 V32 M-20 0 H20') + p('M0 32 q12 10 0 20 t0 18', 0, '#3f7fc0', 3) + e(6, 46, 5, 3, '#3f7fc0', N) + e(-4, 62, 5, 3, '#3f7fc0', N), rot); }
  function bed(over) { return r(24, 58, 10, 64, '#9a6636', 3) + r(26, 92, 150, 24, '#c98a52', 4) + r(168, 76, 10, 46, '#9a6636', 3) + r(36, 78, 42, 18, '#fff', 8) + (over || ''); }
  function quilt(c) { return p('M74 84 Q120 72 170 88 V112 H74Z', c || '#6fa8e8') + p('M100 80 V112 M136 80 V112', 0, 'rgba(255,255,255,.6)', 3); }
  function box(x, y, s, open) { return g(x, y, s, r(-34, -48, 68, 48, '#d8a262', 2) + (open ? p('M-34 -48 L-50 -62 H-14 L-4 -48 M34 -48 L50 -62 H14 L4 -48', '#e8bc82') : p('M0 -48 V0 M-34 -30 H34', 0, '#e2334f', 6))); }
  function wheel(x, y, q) { return e(x, y, q, q, '#4a4a5a') + e(x, y, q * .45, q * .45, '#ffc52e'); }
  function wagon(x, y, n) { return r(x - 36, y - 32, 72, 20, '#e2334f', 3) + wheel(x - 22, y - 8, 10) + (n > 1 ? wheel(x + 22, y - 8, 10) + p('M' + (x + 36) + ' ' + (y - 22) + ' l20 -18', 0, K, 4) : ''); }
  function mitt(x, y, s, rot) { return g(x, y, s, p('M-8 8 V-6 Q-8 -16 1 -16 Q9 -16 9 -4 Q17 -8 17 0 Q16 6 9 7 V8Z', '#e2334f') + r(-10, 7, 21, 7, '#fff', 3), rot); }
  function prints(a) { return a.map((q) => e(q[0], q[1], 4, 2.5, '#a9c3de', N)).join(''); }
  function tower(x, y, n) { var o = '', c = ['#e2334f', '#ffc52e', '#4a90d8', '#6cc055']; for (var i = 0; i < n; i++) o += r(x - 11 + (i % 3 - 1) * 2, y - 22 * (i + 1), 22, 22, c[i % 4], 3); return o; }
  function blk(x, y, c, a) { return g(x, y, 1, r(-11, -11, 22, 22, c, 3), a); }
  function basket(x, y) { return p('M' + (x - 16) + ' ' + (y - 18) + ' Q' + x + ' ' + (y - 48) + ' ' + (x + 16) + ' ' + (y - 18), 0, '#8a5a2a', 4) + p('M' + (x - 22) + ' ' + (y - 20) + ' H' + (x + 22) + ' L' + (x + 17) + ' ' + y + ' H' + (x - 17) + 'Z', '#c98a4b') + p('M' + (x - 19) + ' ' + (y - 11) + ' h38', 0, '#8a5a2a'); }
  function apple(x, y) { return e(x, y, 7, 7, '#e2334f') + p('M' + x + ' ' + (y - 7) + ' l2 -5'); }
  function blanket() { return p('M34 124 L70 106 H176 L198 124 L176 142 H56Z', '#fff') + p('M60 111 H186 M48 124 H198 M50 134 H186 M92 106 L82 142 M122 106 V142 M152 106 L164 142', 0, '#e2334f', 4); }
  function drum(x, y, s) { return g(x, y, s, r(-22, -28, 44, 28, '#e2334f', 4) + e(0, -28, 22, 7, '#fff8ee') + p('M-20 -22 L-8 -3 L4 -22 L16 -3', 0, '#ffd034', 3)); }
  function notes(a) { return a.map((q) => p('M' + q[0] + ' ' + q[1] + ' v-14 l9 -3 v13', 0, '#5a3a9a', 2.5) + e(q[0] - 3, q[1], 4, 3, '#5a3a9a', N) + e(q[0] + 6, q[1] - 4, 4, 3, '#5a3a9a', N)).join(''); }
  function curtain(open) { return r(0, 0, 240, 150, '#4a2a5a', 0, N) + r(0, 116, 240, 34, '#c98a52', 0, N) + (open ? p('M60 0 H180 L214 120 H26Z', 'rgba(255,220,130,.6)', 'none') + p('M0 0 H46 Q40 70 10 118 H0Z M240 0 H194 Q200 70 230 118 H240Z', '#d43a50', '#8a1e30') : p('M104 0 H240 V120 H104Z', '#d43a50', '#8a1e30') + p('M130 0 V120 M158 0 V120 M186 0 V120 M214 0 V120', 0, '#a82a3e', 4)); }
  var STICKS = p('M-26 -18 L-12 -34 M26 -18 L12 -34', 0, '#e8b878', 4);
  var PJ = r(-15, -36, 30, 28, '#9ad0f5', 8) + e(-6, -26, 2.5, 2.5, '#ffd034', N) + e(6, -20, 2.5, 2.5, '#ffd034', N) + e(-4, -14, 2.5, 2.5, '#ffd034', N);

  /* Pictures used in more than one story */
  function roll(t) { return snow() + who(t, 78, 132, .95, { top: SCARF }) + ball(134, 106, 28) + p('M10 138 H96', 0, '#a9c3de', 3); }
  function eatCake(t) { return room() + who(t, 60, 100, .8) + who('mouse', 186, 100, .7, { up: 1 }) + table(94) + p('M104 94 L108 70 H132 L136 94Z', '#e8b06a') + p('M106 80 L108 66 H132 L134 80Z', '#ffb3cf') + e(74, 91, 13, 4, '#fff') + e(168, 91, 13, 4, '#fff') + e(76, 88, 3, 2, '#e8b06a', N) + e(164, 88, 3, 2, '#e8b06a', N); }
  function stuck(t) { return day(0) + TREE + kite(188, 50, .8, 24) + p('M182 78 Q150 100 128 92', 0, '#fff', 2) + who(t, 90, 132, .95, { m: 'sad' }); }
  function wakeUp(t) { return room() + p('M160 66 L60 150 H140 L216 66Z', 'rgba(255,240,150,.45)', 'none') + bed(quilt()) + who(t, 62, 112, .8, { up: 1, top: PJ }) + quilt(); }

  /* Stories: c = frames in order [caption, hint if shown too early, picture], e = endings [caption, why, picture], first is best */
  var STORIES = {
 three: [
 { t: 'The Melting Snowman', c: [
  ['Bunny rolls a big ball of snow.', '', () => roll('bunny')],
  ['Bunny builds a snowman with a hat.', 'The snowman is already built, but nobody has rolled any snow yet!', () => snow() + ball(150, 112, 26) + ball(150, 74, 19) + ball(150, 46, 14) + hat(150, 36) + e(145, 44, 2, 2, K, N) + e(155, 44, 2, 2, K, N) + p('M150 49 l14 3 l-14 2Z', '#f28c3f') + p('M132 74 L112 58 M168 74 L188 58', 0, '#8a5a2a', 3) + who('bunny', 70, 132, .95, { up: 1, top: SCARF })],
  ['The sun comes out and the snowman melts.', 'The snowman is melting, but Bunny has not built him yet!', () => snow(1) + e(150, 122, 48, 12, '#9ccbf0', 'stroke="#6aa3d0" stroke-width="2"') + ball(150, 112, 14) + hat(152, 104, 14) + p('M122 122 l14 3 l-14 2Z', '#f28c3f') + p('M176 120 L196 112', 0, '#8a5a2a', 3) + who('bunny', 66, 132, .95, { m: 'wow' })],
 ] },
 { t: 'The Little Seed', c: [
  ['Bear puts a seed in a pot.', '', () => day() + pot(150, 130) + who('bear', 88, 134, .95) + e(120, 88, 5, 4, '#8a5a2a') + p('M126 90 Q142 84 148 92', 0, '#8a5a2a', 2) + e(150, 98, 17, 3, '#5a3a22', N)],
  ['Bear waters it and a tiny sprout pops up.', 'Look, a sprout! But no one has put a seed in the pot yet.', () => day() + pot(160, 130) + p('M160 98 V82', 0, '#3f8a3a', 4) + e(153, 82, 7, 4, '#6cc055') + e(167, 80, 7, 4, '#6cc055') + who('bear', 74, 134, .95) + r(100, 82, 24, 20, '#4a90d8', 4) + p('M124 88 L138 76', 0, '#4a90d8', 5) + p('M142 80 l2 8 M148 80 l3 9 M137 82 l0 8', 0, '#3f7fc0', 2.5)],
  ['A tall yellow flower opens.', 'The flower is all grown up already! It has to start out small.', () => day() + pot(156, 134) + p('M156 102 V50', 0, '#3f8a3a', 5) + e(144, 80, 11, 5, '#6cc055') + e(168, 72, 11, 5, '#6cc055') + flower(156, 42, 1.15) + who('bear', 78, 134, .95, { up: 1 })],
 ] },
 { t: 'Muddy Pup', c: [
  ['Pup jumps in a mud puddle.', '', () => day() + e(130, 130, 62, 13, '#8a5a32') + who('pup', 128, 122, .95, { up: 1, m: 'wow' }) + p('M74 112 l-10 -18 M186 112 l12 -18 M92 104 l-6 -14 M168 104 l6 -14', 0, '#8a5a32', 6) + e(116, 92, 4, 4, '#8a5a32', N) + e(136, 100, 5, 4, '#8a5a32', N)],
  ['Pup sits in a bubble bath.', 'Pup is in the bath, but he is not dirty yet!', () => room() + who('pup', 118, 112, 1) + bubbles() + r(58, 90, 122, 38, '#fff', 14) + r(52, 86, 134, 9, '#dfe8f2', 4) + e(118, 37, 12, 7, '#eefaff', 'stroke="#8ac4e6" stroke-width="2"')],
  ['Pup dries off in a fluffy towel.', 'Pup is drying off, but he did not get wet yet!', () => room() + who('pup', 118, 134, 1.05) + p('M92 90 Q118 104 144 90 L152 132 H84Z', '#ff9fc0') + p('M88 122 H148', 0, '#fff', 4) + p('M66 62 v12 M60 68 h12 M170 88 v12 M164 94 h12', 0, '#ffb020', 3)],
 ] },
 { t: 'Hello, Chick!', c: [
  ['Mouse finds an egg in a nest.', '', () => day() + e(158, 98, 21, 27, '#fff3dc') + nest(158, 124) + who('mouse', 74, 134, .95)],
  ['Crack! The egg starts to open.', 'The egg is cracking already! Start with an egg that is still whole.', () => day() + e(158, 98, 21, 27, '#fff3dc') + p('M138 94 l8 -7 l8 8 l8 -8 l8 8 l8 -6', 0, K, 3) + p('M154 92 l5 8 l6 -8Z', '#ffa02a') + nest(158, 124) + who('mouse', 74, 134, .95, { m: 'wow' })],
  ['A fluffy chick hops out.', 'The chick is out, but the egg has not cracked yet!', () => day() + e(158, 90, 24, 23, '#ffdf4a') + e(150, 84, 3, 3.5, '#2a1a12', N) + e(166, 84, 3, 3.5, '#2a1a12', N) + p('M153 91 l5 7 l6 -7Z', '#ffa02a') + p('M154 67 q4 -10 6 0', 0, '#e0a800', 3) + p('M133 92 l-13 -9 M183 92 l13 -9', 0, '#ffdf4a', 8) + nest(158, 124) + p('M100 132 q2 -16 18 -16 l4 7 l5 -5 l2 14Z M192 134 q0 -13 14 -14 l5 14Z', '#fff3dc') + who('mouse', 62, 134, .95, { up: 1 })],
 ] },
 ],
 four: [
 { t: 'Fox Bakes a Cake', c: [
  ['Fox mixes flour, eggs and milk in a big bowl.', '', () => room() + who('fox', 90, 100, .9) + table(94) + p('M116 72 H168 Q164 94 142 94 T116 72Z', '#7ac0e8') + p('M150 74 L166 46', 0, '#a5713f', 5) + r(186, 70, 20, 24, '#fff', 3) + e(62, 88, 6, 7, '#fff3dc') + e(74, 89, 6, 6, '#fff3dc')],
  ['The batter is ready, so Fox slides the pan into the oven.', 'The pan is going into the oven, but the batter is not mixed yet!', () => room() + r(128, 50, 86, 84, '#dfe3ec', 5) + r(138, 74, 66, 46, '#ffb04a', 4) + r(146, 92, 50, 12, '#8a8fa0', 2) + e(171, 91, 23, 5, '#ffe7a8') + e(144, 61, 4, 4, '#e2334f') + e(160, 61, 4, 4, '#e2334f') + who('fox', 82, 136, 1)],
  ['When the cake is cool, Fox covers it with pink frosting.', 'Fox is frosting a baked cake, but it has not been in the oven yet!', () => room() + who('fox', 78, 100, .9) + table(94) + cake(150, 94, 1) + p('M116 62 L128 58', 0, '#b8bcc8', 5) + e(196, 86, 13, 8, '#ffb3cf')],
  ['Fox and Mouse eat until one slice is left.', 'Most of the cake is eaten! Nobody has finished making it yet.', () => eatCake('fox')],
 ] },
 { t: 'The Runaway Kite', c: [
  ['Cat ties a blue tail onto a new kite.', '', () => room() + kite(152, 78, 1, 14) + who('cat', 84, 134, 1)],
  ['Outside, the wind lifts the kite high.', 'The kite is flying, but it does not have its tail yet!', () => day() + kite(166, 38, .75, 18) + p('M160 60 Q140 90 104 84', 0, '#fff', 2.5) + who('cat', 78, 134, .95, { up: 1 }) + p('M20 60 h34 q8 0 8 -7 M12 72 h30', 0, '#fff', 3)],
  ['A big gust blows the kite into a tree.', 'The kite is stuck in a tree, but it has not flown up yet!', () => stuck('cat')],
  ['Bear pokes with a long stick until the kite drops down.', 'Bear is getting the kite down, but it is not stuck yet!', () => day(0) + TREE + kite(160, 78, .7, 40) + who('bear', 98, 134, 1.05, { up: 1 }) + p('M126 84 L178 38', 0, '#8a5a2a', 5) + who('cat', 40, 134, .85, { up: 1 })],
 ] },
 { t: 'Good Night, Bunny', c: [
  ['The sky gets dark and Bunny puts on star pajamas.', '', () => room(1) + r(30, 40, 46, 82, '#9a6636', 3) + e(68, 82, 3, 3, '#ffd034') + who('bunny', 122, 136, 1.05, { top: PJ }) + p('M84 20 l3 7 l7 0 l-6 5 l2 7 l-6 -4 l-6 4 l2 -7 l-6 -5 l7 0Z', '#ffd034', 'none')],
  ['In pajamas, Bunny climbs into bed with a book.', 'Bunny is in bed in pajamas. She has to put them on first!', () => room(1) + e(66, 60, 58, 46, 'rgba(255,230,140,.35)', N) + bed() + who('bunny', 62, 114, .8, { top: PJ }) + quilt() + p('M66 80 L88 74 L110 80 V98 L88 92 L66 98Z', '#e2334f') + p('M88 74 V92')],
  ['She closes the book and falls fast asleep.', 'Bunny is asleep with the book closed, but she has not read it yet!', () => room(1) + bed() + g(98, 101, 1, who('bunny', 0, 0, .78, { m: 'sleep' }), -82) + quilt() + r(126, 120, 32, 8, '#e2334f', 2) + '<text x="98" y="54" font-size="20" font-weight="800" fill="#fff">z z z</text>'],
  ['Morning sun fills the room and Bunny stretches.', 'Good morning? Bunny has not gone to sleep yet!', () => wakeUp('bunny')],
 ] },
 { t: 'What Is in the Box?', c: [
  ['A big box with a red ribbon comes for Bear.', '', () => day() + box(152, 134, 1.15) + who('bear', 72, 134, 1, { m: 'wow' })],
  ['Bear opens the box and finds boards and wheels.', 'The box is open, but it has not come to Bear yet!', () => day() + p('M136 84 L128 44 h12 l6 40Z M160 84 L176 48 l10 4 l-14 34Z', '#e2334f') + wheel(154, 74, 12) + box(152, 134, 1.15, 1) + who('bear', 66, 134, 1, { up: 1 })],
  ['He puts the pieces together, but one wheel is still missing.', 'Bear is building, but he has not found the pieces yet!', () => day() + wagon(140, 130, 1) + wheel(206, 128, 11) + who('bear', 66, 134, 1) + p('M88 112 L104 106', 0, '#ffc52e', 5) + p('M104 106 l9 -3', 0, '#8a8fa0', 4)],
  ['With all the wheels on, Bear zooms down the hill.', 'Bear is riding a finished wagon, but he has not built it yet!', () => r(0, 0, 240, 150, '#aee0ff', 0, N) + SUN + p('M-5 60 L245 140 V155 H-5Z', '#8fd06a', '#5fa844') + g(116, 100, 1, who('bear', 0, -14, .85, { up: 1 }) + wagon(0, 6, 2), 18) + p('M20 50 h30 M10 38 h26 M30 26 h24', 0, '#fff', 4)],
 ] },
 ],
 end: [
 { t: 'The Lost Mitten', c: [
  ['Mouse plays in the snow in two red mittens.', '', () => snow() + who('mouse', 120, 134, 1.15, { up: 1, f: mitt(-30, -56, .9) + mitt(30, -56, .9) })],
  ['At home, she sees that one mitten is gone.', 'A mitten is gone, but Mouse has not been outside with them yet!', () => room() + who('mouse', 112, 136, 1.15, { m: 'sad', f: mitt(28, -14, .9, 160) }) + '<text x="66" y="70" font-size="34" font-weight="800" fill="#c2541b">?</text>'],
  ['She follows her own footprints back outside to look.', 'Mouse is looking for a mitten, but she has not lost it yet!', () => snow() + prints([[30, 140], [48, 132], [66, 138], [84, 130], [172, 128], [190, 120], [206, 126], [224, 116]]) + who('mouse', 128, 134, 1.05, { f: mitt(28, -14, .8, 160) })],
  ['There it is, high on a branch! She cannot reach it.', 'She found the mitten, but she has not gone out to look yet!', () => snow() + p('M240 40 Q196 44 156 40 M200 42 l-14 -14', 0, '#8a5a2a', 8) + mitt(164, 56, 1.1) + who('mouse', 104, 136, 1.05, { up: 1, m: 'wow' })],
 ], e: [
  ['A kind bird flies up and drops the mitten into her paws.', '', () => snow(1) + who('mouse', 92, 136, 1.1, { up: 1 }) + mitt(122, 66, 1) + g(158, 46, 1, e(0, 0, 22, 14, '#4a90d8') + e(20, -9, 10, 10, '#4a90d8') + e(23, -11, 2, 2, '#2a1a12', N) + p('M29 -9 l10 3 l-10 4Z', '#ffa02a') + p('M-4 -4 Q-12 -30 -26 -28 Q-22 -8 -12 0Z', '#7ab6f0') + p('M-20 2 l-16 -4 l4 10Z', '#4a90d8'))],
  ['Mouse eats cake at a party.', 'Yum, but the mitten is still up on the branch! A good ending solves the problem.', () => eatCake('mouse')],
  ['Mouse puts on two mittens and goes home.', 'Two mittens? One is still up on the branch! How did she get it down?', () => snow() + p('M150 120 V84 L184 58 L218 84 V120Z', '#e8a868') + r(176, 92, 18, 28, '#8a5a2a', 2) + who('mouse', 88, 136, 1.1, { f: mitt(-28, -14, .9, 160) + mitt(28, -14, .9, 160) })],
 ] },
 { t: 'Crash Goes the Tower', c: [
  ['Bear starts a tower with two blocks.', '', () => room() + who('bear', 80, 136, 1.05) + tower(146, 138, 2) + r(184, 118, 20, 20, '#6cc055', 3) + r(206, 118, 20, 20, '#ffc52e', 3)],
  ['He adds more blocks until it is taller than he is.', 'The tower is tall already! Bear has to start with a few blocks.', () => room() + who('bear', 80, 136, 1.05, { up: 1 }) + tower(142, 138, 6)],
  ['Pup runs in with a wagging tail, right by the tall tower.', 'Pup is running by a tall tower, but Bear has not made it tall yet!', () => room() + who('bear', 46, 136, 1, { m: 'wow' }) + tower(108, 138, 6) + who('pup', 176, 138, 1, { up: 1 }) + p('M212 100 q8 -6 4 -14 M220 104 q12 -8 7 -22', 0, '#c2541b', 3)],
  ['Bump! All the blocks crash to the floor.', 'Crash! But what bumped the tower? Something must happen first.', () => room() + who('bear', 48, 134, 1, { m: 'sad' }) + who('pup', 196, 134, 1, { m: 'sad' }) + blk(108, 124, '#e2334f', 20) + blk(134, 132, '#ffc52e', 50) + blk(90, 142, '#4a90d8', 8) + blk(156, 138, '#6cc055', 70) + blk(124, 106, '#4a90d8', 38)],
 ], e: [
  ['Pup says sorry, and they build a new tower together.', '', () => room() + who('bear', 62, 136, 1.05, { up: 1 }) + tower(122, 138, 5) + who('pup', 182, 136, 1.05, { up: 1 }) + p('M122 18 l4 7 l8 1 l-6 6 l2 8 l-8 -4 l-8 4 l2 -8 l-6 -6 l8 -1Z', '#ffd034')],
  ['Bear wakes up in the morning.', 'Good morning, but the blocks are still on the floor and Bear is still sad. Pick an ending that fixes it.', () => wakeUp('bear')],
  ['Bear takes a kite out, and it gets stuck in a tree.', 'That is a new problem from another movie! What about the blocks?', () => stuck('bear')],
 ] },
 { t: 'The Rainy Picnic', c: [
  ['Fox packs apples and bread in a basket.', '', () => room() + who('fox', 76, 100, .9) + table(94) + basket(140, 94) + apple(174, 87) + apple(190, 87) + r(92, 82, 22, 12, '#d9a05a', 5)],
  ['She carries the full basket to the park.', 'The basket is full, but Fox has not packed it yet!', () => day() + TREE + p('M-5 140 Q80 120 160 150', 0, '#e8cf98', 14) + who('fox', 92, 134, 1.05) + basket(126, 132)],
  ['Fox spreads a blanket on the dry grass.', 'The blanket is out at the park, but Fox is not at the park yet!', () => day() + who('fox', 60, 112, .9) + blanket() + basket(150, 126)],
  ['Plip, plop! Rain falls on the blanket.', 'The blanket is getting wet, but Fox has not spread it out yet!', () => gray() + who('fox', 60, 112, .9, { m: 'sad' }) + blanket() + basket(150, 126) + rain()],
 ], e: [
  ['Fox runs home and has the picnic inside, with friends.', '', () => room() + who('fox', 50, 116, .9) + who('bunny', 196, 116, .85) + blanket() + basket(120, 122) + apple(84, 122) + apple(160, 122) + p('M166 22 l-3 9 M178 26 l-3 9 M200 44 l-3 9 M206 24 l-3 9 M172 48 l-3 9', 0, '#3f7fc0', 2.5)],
  ['Fox rolls a big ball of snow.', 'Snow? It was a rainy picnic! And everyone is still hungry.', () => roll('fox')],
  ['Fox bakes a cake in the oven.', 'What about the wet blanket and the full basket? The ending should finish this story.', () => STORIES.four[0].c[1][2]()],
 ] },
 { t: 'Cat’s First Show', c: [
  ['Cat sees a sign for a big show.', '', () => day() + r(134, 34, 74, 66, '#fff3c4', 4) + r(166, 100, 9, 36, '#8a5a2a') + '<text x="171" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#c2541b">SHOW</text>' + drum(171, 92, .8) + who('cat', 78, 136, 1.05, { m: 'wow' })],
  ['She plays her drum at home every day to get ready.', 'Cat is getting ready, but she does not know about the show yet!', () => room() + who('cat', 104, 136, 1.05, { f: STICKS }) + drum(104, 138, 1) + notes([[40, 60], [62, 88], [150, 92]])],
  ['On show day, she hides behind the curtain. Her knees shake.', 'It is show day! Cat still needs time to get ready.', () => curtain() + who('cat', 72, 138, 1.05, { m: 'sad' }) + p('M50 116 q-5 4 0 8 M94 116 q5 4 0 8 M46 128 q-5 4 0 8 M98 128 q5 4 0 8', 0, '#fff', 2.5)],
  ['Cat steps out into the light and forgets the beat!', 'Cat is on the stage, but she was not behind the curtain yet!', () => curtain(1) + who('cat', 120, 128, 1, { m: 'wow' }) + drum(166, 128, .9) + '<text x="82" y="56" font-size="28" font-weight="800" fill="#ffe27a">?</text>'],
 ], e: [
  ['Mouse taps the beat, Cat remembers, and everyone claps.', '', () => curtain(1) + who('cat', 120, 122, .95, { f: STICKS }) + drum(120, 124, .9) + notes([[60, 60], [172, 56], [84, 36]]) + who('mouse', 48, 156, .8, { up: 1 }) + who('bear', 192, 158, .8, { up: 1 })],
  ['Cat sees a sign for a big show.', 'She already saw the sign! That is how the story started.', () => STORIES.end[3].c[0][2]()],
  ['Cat eats cake with Mouse.', 'Cake is nice, but Cat is still on the stage with no beat! What helps her remember?', () => eatCake('cat')],
 ] },
 ],
};

  /* State */
  var f, sc = {}, tok = 0, stories, si, S, slots, locked, stage, sel, cuts, idleT, endPick;
  function later(fn, ms) { var my = tok; setTimeout(() => { if (my === tok) fn(); }, ms); }
  function pic(a, extra) { return '<svg viewBox="0 0 240 150" aria-hidden="true"' + (extra || '') + '>' + a + '</svg>'; }
  function art(i) { return S.c[i][2](); }

  function flick() {
   return '<g class="gk-mv-flick"><g class="gk-mv-glow">' + e(0, 14, 40, 40, 'rgba(255,240,120,.35)', N) + e(0, 14, 26, 26, 'rgba(255,240,120,.5)', N) + '</g>' +
    '<g class="gk-mv-wings">' + e(-17, -6, 15, 9, '#dff3ff', 'stroke="#7aa8c8" stroke-width="2" transform="rotate(24 -17 -6)"') + e(17, -6, 15, 9, '#dff3ff', 'stroke="#7aa8c8" stroke-width="2" transform="rotate(-24 17 -6)"') + '</g>' +
    e(0, 14, 12, 17, '#ffe34a') + p('M-11 9 Q0 14 11 9 M-11 19 Q0 24 11 19', 0, '#d9a800') + e(0, -12, 15, 14, '#6a4a8a') + p('M-6 -25 Q-10 -36 -17 -36 M6 -25 Q10 -36 17 -36') + e(-17, -36, 3, 3, '#ffe34a') + e(17, -36, 3, 3, '#ffe34a') +
    '<g class="gk-mv-eyes">' + e(-5, -14, 4.5, 5.5, '#fff', N) + e(6, -14, 4.5, 5.5, '#fff', N) + e(-4, -13, 2.5, 3, '#222', N) + e(7, -13, 2.5, 3, '#222', N) + '</g>' + p('M-5 -5 Q1 0 6 -5', 0, '#fff', 2.5) + '</g>';
  }
  function head(x, c, k) { return '<g class="gk-mv-fan" style="animation-delay:-' + x % 7 * .1 + 's">' + (k ? e(x - 9, 392, 5, 17, c, N) + e(x + 9, 392, 5, 17, c, N) : e(x - 13, 402, 8, 8, c, N) + e(x + 13, 402, 8, 8, c, N)) + e(x, 418, 19, 18, c, N) + '</g>'; }
  function theater() {
   var o = '<svg class="gk-mv-hall" viewBox="0 0 560 420" role="img" aria-label="A little movie theater with red curtains, a film projector lit by Flick the firefly, and a wall for four movie posters">' +
    r(0, 0, 560, 420, '#2e2752', 0, N) + r(0, 300, 560, 120, '#3b3168', 0, N);
   for (var i = 0; i < 15; i++) o += '<circle class="gk-mv-bulb" style="animation-delay:-' + i % 3 * .4 + 's" cx="' + (28 + i * 36) + '" cy="14" r="6" fill="#ffd95a"/>';
   o += r(84, 34, 392, 252, '#17132c', 10, 'stroke="#d9a93a" stroke-width="7"') + '<g class="gk-mv-screen"></g>' +
    '<g class="gk-mv-cl">' + p('M0 26 H280 V292 H0Z', '#d43a50', '#8a1e30', 3) + p('M40 26 V292 M90 26 V292 M140 26 V292 M190 26 V292 M240 26 V292', 0, '#a82a3e', 6) + '</g><g class="gk-mv-cr">' + p('M280 26 H560 V292 H280Z', '#d43a50', '#8a1e30', 3) + p('M320 26 V292 M370 26 V292 M420 26 V292 M470 26 V292 M520 26 V292', 0, '#a82a3e', 6) + '</g>' +
    '<path class="gk-mv-beam" d="M432 336 L96 46 H466Z" fill="#fff7b0"/>';
   for (i = 0; i < 4; i++) o += '<g transform="translate(' + (22 + i * 94) + ' 306)">' + r(0, 0, 84, 56, '#241e44', 5, 'stroke="#d9a93a" stroke-width="3" stroke-dasharray="6 5"') + '<g class="gk-mv-poster" data-i="' + i + '"></g></g>';
   return o + '<g class="gk-mv-proj">' + r(404, 338, 118, 56, '#8fa3c8', 12) + r(384, 350, 24, 26, '#5a6a8a', 4) + '<g class="gk-mv-reel" style="transform-origin:436px 326px">' + e(436, 326, 18, 18, '#cfd8ea') + e(436, 317, 4.5, 4.5, '#5a6a8a', N) + e(428, 331, 4.5, 4.5, '#5a6a8a', N) + e(444, 331, 4.5, 4.5, '#5a6a8a', N) + '</g>' + e(490, 356, 26, 26, '#4a3a76') + '</g><g transform="translate(490 356)"><g class="gk-mv-fbody">' + flick() + '</g></g>' +
    head(40, '#1c1738', 1) + head(112, '#1c1738') + head(190, '#1c1738', 1) + head(268, '#1c1738') + head(342, '#1c1738', 1) + '</svg>';
  }
  function show(a) { sc.screen.innerHTML = '<svg class="gk-mv-frame" x="88" y="38" width="384" height="244" viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice">' + a + '</svg>'; }
  function hall(c, on) { sc.hall.classList.toggle(c, on); }
  function flickDo(c) { sc.flick.classList.remove('hop', 'fizz', 'nap'); if (c) { void sc.flick.getBBox(); sc.flick.classList.add(c); } }
  function wake() { if (sc.flick.classList.contains('nap')) flickDo(''); clearTimeout(idleT); var my = tok; idleT = setTimeout(() => { if (my === tok && stage === 'sort') { flickDo('nap'); f.say('Flick dimmed the lights. What happened first in the story?'); } }, 25000); }

  /* Film strip and tray */
  function cap() { return f.level !== 'three'; }
  function cardBtn(i, small) {
   var b = GK.el('button', { type: 'button', class: 'gk-mv-card' + (small ? ' small' : '') + (stage === 'end' ? ' end' : ''), 'data-c': String(i), 'aria-label': (stage === 'end' ? S.e : S.c)[i][0] });
   b.innerHTML = pic(stage === 'end' && !small ? S.e[i][2]() : art(i)); if (cap() && !small) b.appendChild(GK.el('span', { text: (stage === 'end' ? S.e : S.c)[i][0] }));
   b.addEventListener('pointerdown', function (ev) { grab(ev, b, i); });
   b.addEventListener('click', () => { if (b._drag) { b._drag = false; return; } tapCard(i, small); });
   return b;
  }
  function strip() {
   sc.strip.innerHTML = '';
   var W = WORDS[f.level], n = S.c.length + (S.e ? 1 : 0);
   sc.strip.className = 'gk-mv-strip n' + n;
   for (var s = 0; s < n; s++) {
    var cell = GK.el('div', { class: 'gk-mv-cell', 'data-s': String(s) }), last = s === S.c.length;
    cell.appendChild(GK.el('span', { class: 'gk-mv-w', text: W[s] }));
    if (last) cell.appendChild(endPick != null ? GK.el('div', { class: 'gk-mv-card small lock', html: pic(S.e[endPick][2]()) }) : GK.el('div', { class: 'gk-mv-hole' + (stage === 'end' ? ' now' : ''), text: '🎬' }));
    else if (slots[s] == null) cell.appendChild(GK.el('div', { class: 'gk-mv-hole', text: String(s + 1) }));
    else { var c = stage === 'end' ? GK.el('div', { class: 'gk-mv-card small lock', html: pic(art(slots[s])) }) : cardBtn(slots[s], true); if (s < locked) { c.classList.add('lock'); c.disabled = true; } cell.appendChild(c); }
    sc.strip.appendChild(cell);
   }
  }
  function tray() {
   sc.tray.innerHTML = ''; sc.tray.className = 'gk-mv-tray n' + (stage === 'end' ? 3 : S.c.length) + (cap() ? ' cap' : '');
   if (stage === 'end') sc.ends.forEach(function (i) { sc.tray.appendChild(cardBtn(i)); });
   else if (stage !== 'done') sc.mix.forEach(function (i) { sc.tray.appendChild(slots.indexOf(i) >= 0 ? GK.el('div', { class: 'gk-mv-gap' }) : cardBtn(i)); });
   sc.tray.style.display = stage === 'done' || (stage !== 'end' && slots.indexOf(null) < 0) ? 'none' : '';
  }
  function draw() { strip(); tray(); btn(); }
  function btn() {
   var full = slots.indexOf(null) < 0;
   sc.go.style.display = stage === 'end' ? 'none' : ''; sc.go.disabled = stage === 'play' || (stage === 'sort' && !full);
   sc.go.textContent = stage === 'done' ? (si + 1 < stories.length ? 'Next movie ▶' : 'Opening night! 🎉') : stage === 'play' ? '🎞️ Rolling...' : full ? '🎬 Roll the film!' : 'Fill the film strip';
   sc.go.classList.toggle('ready', (stage === 'sort' && full) || stage === 'done');
  }
  function put(i, s) {
   if (stage !== 'sort' || s < locked) return;
   var from = slots.indexOf(i), was = slots[s];
   if (from >= 0) slots[from] = was; slots[s] = i; GK.sfx.flip(); wake(); draw();
   f.say(slots.indexOf(null) < 0 ? 'The strip is full. Tell the story in your head, then roll the film!' : WORDS[f.level][s] + ': ' + S.c[i][0]);
  }
  function tapCard(i, small) {
   if (stage === 'end') return ending(i);
   if (stage !== 'sort') return;
   if (small) { slots[slots.indexOf(i)] = null; GK.sfx.pop(); wake(); draw(); f.say('Back to the table. Where does it go?'); return; }
   put(i, slots.indexOf(null));
  }
  function grab(ev, b, i) {
   if ((stage !== 'sort' && stage !== 'end') || b.disabled || ev.button > 0) return;
   var x0 = ev.clientX, y0 = ev.clientY, ghost = null, over = null, w = b.offsetWidth;
   b._drag = false;
   function cellAt(e2) { var n = document.elementFromPoint(e2.clientX, e2.clientY); n = n && n.closest ? n.closest('.gk-mv-cell') : null; if (!n && document.elementFromPoint(e2.clientX, e2.clientY - 40)) { n = document.elementFromPoint(e2.clientX, e2.clientY - 40).closest('.gk-mv-cell'); } return n; }
   function mv(e2) {
    if (!ghost) {
     if (Math.abs(e2.clientX - x0) + Math.abs(e2.clientY - y0) < 9) return;
     ghost = GK.el('div', { class: 'gk-mv-ghost', html: b.querySelector('svg').outerHTML }); ghost.style.width = Math.min(170, w) + 'px'; document.body.appendChild(ghost); b.classList.add('lift'); GK.sfx.pop();
    }
    ghost.style.left = e2.clientX + 'px'; ghost.style.top = e2.clientY + 'px';
    var n = cellAt(e2); if (n !== over) { if (over) over.classList.remove('hover'); over = n; if (n) n.classList.add('hover'); }
   }
   function up(e2) {
    window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    if (!ghost) return;
    ghost.remove(); b.classList.remove('lift'); b._drag = true; setTimeout(() => { b._drag = false; }, 60);
    if (over) over.classList.remove('hover');
    if (e2.type === 'pointercancel') return;
    var n = cellAt(e2), s = n ? +n.getAttribute('data-s') : -1;
    if (stage === 'end') { if (s === S.c.length) ending(i); return; }
    if (s >= 0 && s < S.c.length) put(i, s);
    else if (slots.indexOf(i) >= 0) { slots[slots.indexOf(i)] = null; draw(); }
   }
   window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }

  /* Playing the movie */
  function mark(s, c) { var n = sc.strip.children[s]; if (n) n.classList.add(c); }
  function roll_() {
   if (stage === 'done') { GK.sfx.pop(); si++; if (si >= stories.length) return finish(); return next(); }
   if (stage !== 'sort' || slots.indexOf(null) >= 0) return;
   stage = 'play'; draw(); sc.tray.style.display = 'none'; hall('open', true); hall('run', true); flickDo('');
   playFrom(0);
  }
  function playFrom(s) {
   if (s >= S.c.length) { locked = s; if (S.e) return askEnd(); return premiere(); }
   var c = slots[s]; show(art(c)); GK.sfx.count(s * 3 + 3); mark(s, 'now');
   if (c !== s) return later(() => { cut(s, c); }, 500);
   f.say(WORDS[f.level][s] + ': ' + S.c[c][0]);
   later(() => { if (sc.strip.children[s]) { sc.strip.children[s].classList.remove('now'); mark(s, 'fine'); } playFrom(s + 1); }, cap() ? 2300 : 1900);
  }
  function cut(s, c) {
   cuts++; hall('run', false); hall('jam', true); GK.sfx.bad(); flickDo('fizz'); mark(s, 'oops');
   f.say('Cut! ' + S.c[c][1], 'bad');
   later(() => {
    hall('jam', false); hall('open', false); locked = s;
    for (var q = s; q < slots.length; q++) slots[q] = null;
    stage = 'sort'; draw(); wake();
   }, 3400);
  }
  function askEnd() {
   hall('run', false); stage = 'end'; sc.ends = GK.shuffle([0, 1, 2]); draw(); GK.sfx.match(); flickDo('hop');
   f.say('Great order! But the last frame is missing. Which ending solves the problem?', 'good');
  }
  function ending(i) {
   if (stage !== 'end') return;
   endPick = i; stage = 'play'; hall('run', true); show(S.e[i][2]()); strip(); btn(); sc.tray.style.display = 'none'; GK.sfx.count(15);
   if (i === 0) { f.say('In the end: ' + S.e[0][0]); return later(premiere, 2300); }
   later(() => {
    cuts++; hall('run', false); hall('jam', true); GK.sfx.bad(); flickDo('fizz'); f.say('Hmm. ' + S.e[i][1], 'bad');
    later(() => { hall('jam', false); endPick = null; stage = 'end'; draw(); }, 3400);
   }, 900);
  }
  function lastArt(T) { return T.e ? T.e[0][2]() : T.c[T.c.length - 1][2](); }
  function premiere() {
   stage = 'done'; hall('run', false); hall('party', true); flickDo('hop'); GK.good(sc.go); GK.sfx.win();
   sc.hall.querySelector('.gk-mv-poster[data-i="' + si + '"]').innerHTML = '<g class="gk-mv-hang"><svg x="3" y="3" width="78" height="50" viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice">' + lastArt(S) + '</svg></g>';
   f.progress(si + 1, stories.length); draw();
   f.say('It is a hit! Now you be the storyteller: ' + (f.level === 'three' ? 'First..., Next..., Last...' : 'First..., Next..., Then..., ' + (S.e ? 'In the end...' : 'Last...')), 'good');
  }

  function next() {
   tok++; S = stories[si]; slots = S.c.map(() => null); locked = 0; stage = 'sort'; endPick = null;
   var id = S.c.map(function (x, i) { return i; }); do { sc.mix = GK.shuffle(id); } while (sc.mix.every(function (v, i) { return v === i; }));
   ['open', 'run', 'jam', 'party'].forEach(function (c) { hall(c, false); });
   sc.title.textContent = '🎟️ Movie ' + (si + 1) + ': ' + S.t; draw(); flickDo('');
   f.say(si === 0 ? (cap() ? 'The film frames are mixed up! Read each one, then put them in order.' : 'The film frames are mixed up! Drag them onto the strip: first, next, last.') : 'New movie! What happened first?'); wake();
  }
  function begin() {
   tok++; stories = STORIES[f.level]; stories = [stories[0]].concat(GK.shuffle(stories.slice(1))); si = 0; cuts = 0; f.area.innerHTML = '';
   sc.title = GK.el('p', { class: 'gk-mv-title' });
   var w = GK.el('div', { class: 'gk-mv-world', html: theater() }); sc.hall = w.firstChild;
   sc.screen = sc.hall.querySelector('.gk-mv-screen'); sc.flick = sc.hall.querySelector('.gk-mv-fbody');
   sc.strip = GK.el('div', { class: 'gk-mv-strip' }); sc.tray = GK.el('div', { class: 'gk-mv-tray' });
   sc.go = GK.el('button', { type: 'button', class: 'gk-mv-go', onclick: roll_ });
   [sc.title, w, sc.strip, sc.tray, sc.go].forEach(function (n) { f.area.appendChild(n); });
   f.progress(0, stories.length); next();
  }
  function finish() {
   tok++; clearTimeout(idleT);
   GK.finish(f, { title: 'Opening night at Flick’s theater!', text: 'You put 4 movies in order' + (cuts ? ' and fixed ' + cuts + (cuts === 1 ? ' film jam' : ' film jams') : ' with no film jams at all') + '. Pick a poster and tell its story to someone.', sheet: root.dataset.sheet, onReplay: begin });
   f.area.querySelector('.gk-end').prepend(GK.el('div', { class: 'gk-mv-wall', html: stories.map((T) => '<div class="gk-mv-post">' + pic(lastArt(T)) + '<b>' + T.t + '</b></div>').join('') }));
  }

  /* Test hook: one correct move */
  GK.solve = () => {
   if (stage === 'sort') { for (var s = locked; s < S.c.length; s++) if (slots[s] !== s) { put(s, s); return; } roll_(); }
   else if (stage === 'end') ending(0);
   else if (stage === 'done') roll_();
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 4, onLevel: begin });
  begin();
})();
