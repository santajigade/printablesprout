/* Spot the Difference: help Hazel the owl detective find what changed between two pictures. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var NS = 'http://www.w3.org/2000/svg', INK = '#3b2a20', FONT = 'Trebuchet MS, Arial, sans-serif';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function s(tag, a, parent) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; }
  function st(o) { o = o || {}; o.stroke = o.stroke || INK; o['stroke-width'] = o['stroke-width'] || 3; o['stroke-linejoin'] = 'round'; o['stroke-linecap'] = 'round'; return o; }
  function C(g, cx, cy, r, fill, x) { return s('circle', st(Object.assign({ cx: cx, cy: cy, r: r, fill: fill }, x)), g); }
  function E(g, cx, cy, rx, ry, fill, x) { return s('ellipse', st(Object.assign({ cx: cx, cy: cy, rx: rx, ry: ry, fill: fill }, x)), g); }
  function R(g, x, y, w, h, fill, rx) { return s('rect', st({ x: x, y: y, width: w, height: h, rx: rx || 0, fill: fill }), g); }
  function P(g, d, fill, x) { return s('path', st(Object.assign({ d: d, fill: fill || 'none' }, x)), g); }
  function eye(g, x, y, r) { s('circle', { cx: x, cy: y, r: r || 3, fill: INK }, g); }

  /* ---------- objects: drawn around 0,0. c = current color ---------- */
  var ART = {
    sun: function (g, c) { for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; P(g, 'M' + (30 * Math.cos(a)).toFixed(1) + ' ' + (30 * Math.sin(a)).toFixed(1) + 'L' + (42 * Math.cos(a)).toFixed(1) + ' ' + (42 * Math.sin(a)).toFixed(1)); } C(g, 0, 0, 24, c); eye(g, -8, -3); eye(g, 8, -3); P(g, 'M-8 8 Q0 15 8 8'); },
    cloud: function (g, c) { P(g, 'M-40 12 Q-46 -6 -26 -8 Q-22 -26 0 -22 Q16 -32 28 -14 Q46 -12 40 12 Z', c); },
    house: function (g, c) { R(g, -40, -10, 80, 60, '#fff4d6'); P(g, 'M-50 -8 L0 -50 L50 -8 Z', c); R(g, -30, 12, 20, 38, '#a8673b', 3); R(g, 6, 6, 24, 20, '#bfe6ff', 2); P(g, 'M18 6 V26 M6 16 H30'); },
    tree: function (g, c) { R(g, -9, 10, 18, 50, '#a8673b', 3); C(g, 0, -14, 40, c); C(g, -14, -20, 6, '#e4573d'); C(g, 14, -6, 6, '#e4573d'); C(g, 4, -32, 6, '#e4573d'); },
    flower: function (g, c) { P(g, 'M0 0 V44', null, { stroke: '#3e8e41' }); P(g, 'M0 30 Q14 20 18 30 Q10 36 0 30', '#6bcf5b'); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; C(g, (13 * Math.cos(a)).toFixed(1), (13 * Math.sin(a)).toFixed(1), 9, c); } C(g, 0, 0, 8, '#ffd23f'); },
    butterfly: function (g, c) { E(g, -14, -8, 14, 12, c); E(g, 14, -8, 14, 12, c); E(g, -11, 10, 10, 8, c); E(g, 11, 10, 10, 8, c); E(g, 0, 2, 4, 16, INK); P(g, 'M-2 -12 Q-8 -24 -12 -24 M2 -12 Q8 -24 12 -24'); },
    snail: function (g, c) { P(g, 'M-30 14 Q-30 4 -18 4 L22 4 Q30 4 30 -4 L34 -14 M30 -4 L26 -16', '#c9e7a1'); C(g, -6, -8, 16, c); P(g, 'M-6 -8 m-8 0 a8 8 0 1 1 8 8 a4 4 0 1 1 -4 -4'); eye(g, 30, 0, 2.5); },
    bird: function (g, c) { E(g, 0, 0, 20, 14, c); C(g, 16, -10, 10, c); P(g, 'M24 -12 L34 -8 L24 -5 Z', '#ffb347'); eye(g, 18, -12, 2.5); P(g, 'M-6 -2 Q-12 -16 -22 -10 Q-16 0 -6 -2', '#fff'); P(g, 'M-18 4 L-30 0 L-26 10 Z', c); },
    ladybug: function (g, c) { C(g, 0, 0, 15, c); C(g, 0, -14, 7, INK); P(g, 'M0 -8 V14'); s('circle', { cx: -7, cy: 0, r: 3, fill: INK }, g); s('circle', { cx: 7, cy: 4, r: 3, fill: INK }, g); },
    cattail: function (g, c) { P(g, 'M0 50 V-30 M12 50 Q14 10 20 -10', null, { stroke: '#3e8e41' }); R(g, -6, -30, 12, 34, c, 6); R(g, 14, -14, 11, 28, c, 5); },
    frog: function (g, c) { E(g, 0, 22, 44, 12, '#5bbf6a'); E(g, 0, 4, 24, 18, c); C(g, -12, -12, 8, c); C(g, 12, -12, 8, c); C(g, -12, -12, 4, '#fff'); C(g, 12, -12, 4, '#fff'); eye(g, -12, -12, 2); eye(g, 12, -12, 2); P(g, 'M-10 6 Q0 14 10 6'); },
    duck: function (g, c) { E(g, 0, 6, 30, 16, c); C(g, 22, -16, 13, c); P(g, 'M33 -16 L46 -12 L33 -8 Z', '#ff9f43'); eye(g, 25, -19, 2.5); P(g, 'M-14 2 Q0 12 10 2'); },
    fish: function (g, c) { E(g, 0, 0, 24, 14, c); P(g, 'M-22 0 L-38 -12 L-38 12 Z', c); eye(g, 12, -3, 3); P(g, 'M-2 -10 Q4 0 -2 10'); },
    dragonfly: function (g, c) { E(g, -10, -8, 16, 6, '#e8f7ff', { transform: 'rotate(-15)' }); E(g, 10, -8, 16, 6, '#e8f7ff', { transform: 'rotate(15)' }); R(g, -3, -14, 6, 38, c, 3); C(g, 0, -16, 6, c); },
    lily: function (g, c) { E(g, 0, 10, 26, 8, '#5bbf6a'); P(g, 'M-16 4 Q-14 -14 0 4 Q14 -14 16 4 Z M-8 4 Q0 -22 8 4', c); },
    bee: function (g, c) { E(g, -4, -12, 7, 9, '#e8f7ff'); E(g, 6, -12, 7, 9, '#e8f7ff'); E(g, 0, 0, 14, 10, c); P(g, 'M-4 -9 V9 M4 -9 V9'); eye(g, 10, -2, 2); },
    boat: function (g, c) { P(g, 'M-40 10 L40 10 L28 30 L-28 30 Z', '#e4573d'); P(g, 'M0 8 V-40'); P(g, 'M4 -38 L36 4 L4 4 Z', c); P(g, 'M-4 -30 L-26 4 L-4 4 Z', c); },
    castle: function (g, c) { R(g, -36, -4, 72, 40, c); R(g, -36, -26, 20, 24, c); R(g, 16, -26, 20, 24, c); P(g, 'M-8 36 V18 Q0 8 8 18 V36'); P(g, 'M26 -26 V-46 L40 -40 L26 -36', '#e4573d'); },
    umbrella: function (g, c) { P(g, 'M0 -30 V44 Q0 52 -8 50'); P(g, 'M-44 -6 Q0 -60 44 -6 Q30 -14 22 -6 Q10 -16 0 -6 Q-10 -16 -22 -6 Q-30 -14 -44 -6 Z', c); },
    bucket: function (g, c) { P(g, 'M-20 -14 L20 -14 L14 18 L-14 18 Z', c); P(g, 'M-20 -14 Q-12 -38 20 -14'); P(g, 'M18 -12 L34 -26 L38 -22 L22 -8', '#ffd23f'); },
    crab: function (g, c) { P(g, 'M-22 6 L-34 16 M-20 10 L-30 22 M22 6 L34 16 M20 10 L30 22'); E(g, 0, 4, 24, 15, c); C(g, -32, -12, 9, c); C(g, 32, -12, 9, c); P(g, 'M-8 -10 V-18 M8 -10 V-18'); C(g, -8, -20, 4, '#fff'); C(g, 8, -20, 4, '#fff'); P(g, 'M-7 8 Q0 13 7 8'); },
    starfish: function (g, c) { var pt = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; pt.push((r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1)); } P(g, 'M' + pt.join(' L') + 'Z', c); eye(g, -4, -2, 2); eye(g, 4, -2, 2); },
    ball: function (g, c) { C(g, 0, 0, 20, '#fff'); P(g, 'M-20 0 Q0 -10 20 0 Q0 10 -20 0 Z', c); P(g, 'M0 -20 Q-8 0 0 20'); },
    gull: function (g, c) { P(g, 'M-26 0 Q-14 -14 0 0 Q14 -14 26 0', null, { stroke: c, 'stroke-width': 5 }); },
    moon: function (g, c) { P(g, 'M10 -28 A30 30 0 1 0 10 28 A24 24 0 1 1 10 -28 Z', c); eye(g, -12, -4, 2.5); },
    planet: function (g, c) { C(g, 0, 0, 26, c); E(g, 0, 0, 46, 10, 'none', { transform: 'rotate(-18)' }); P(g, 'M-14 -10 Q0 -4 14 -12 M-18 8 Q0 14 18 6'); },
    rocket: function (g, c) { P(g, 'M0 -54 Q24 -30 20 26 L-20 26 Q-24 -30 0 -54 Z', '#fff'); P(g, 'M-20 4 L-36 34 L-20 26 Z M20 4 L36 34 L20 26 Z', c); C(g, 0, -14, 10, '#bfe6ff'); P(g, 'M-10 28 L0 50 L10 28 Z', '#ffb347'); },
    satellite: function (g, c) { R(g, -10, -10, 20, 20, '#d9d9d9', 3); R(g, -44, -8, 30, 16, c); R(g, 14, -8, 30, 16, c); P(g, 'M0 -10 V-22'); C(g, 0, -24, 4, '#ffd23f'); },
    star: function (g, c) { var pt = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26; pt.push((r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1)); } P(g, 'M' + pt.join(' L') + 'Z', c); },
    comet: function (g, c) { P(g, 'M-6 -8 L-44 -20 M-6 0 L-48 0 M-6 8 L-44 20', null, { stroke: '#bfe6ff', 'stroke-width': 4 }); C(g, 4, 0, 12, c); },
    snowman: function (g, c) { C(g, 0, 34, 30, '#fff'); C(g, 0, -12, 22, '#fff'); eye(g, -7, -16); eye(g, 7, -16); P(g, 'M0 -10 L14 -7 L0 -5 Z', '#ff9f43'); P(g, 'M-20 4 Q0 14 20 4 L20 10 L26 30 L16 30 L14 12 Q0 18 -20 10 Z', c); R(g, -16, -48, 32, 16, INK); R(g, -24, -34, 48, 6, INK); },
    pine: function (g, c) { R(g, -7, 38, 14, 16, '#a8673b'); P(g, 'M0 -50 L26 -10 L14 -10 L34 22 L20 22 L40 42 L-40 42 L-20 22 L-34 22 L-14 -10 L-26 -10 Z', c); },
    sled: function (g, c) { R(g, -36, -10, 72, 14, c, 4); P(g, 'M-26 4 V14 M26 4 V14 M-40 14 H34 Q46 14 44 2'); },
    mitten: function (g, c) { P(g, 'M-14 20 L-14 -10 Q-14 -28 4 -28 Q18 -28 18 -8 L18 20 Z M18 -2 Q30 -8 28 6 L18 12', c); R(g, -16, 18, 36, 10, '#fff', 4); },
    snowflake: function (g, c) { for (var i = 0; i < 3; i++) P(g, 'M0 -18 V18 M-5 -12 L0 -8 L5 -12 M-5 12 L0 8 L5 12', null, { stroke: c === '#fff' ? '#7fb3e0' : c, transform: 'rotate(' + i * 60 + ')' }); },
    window: function (g, c) { R(g, -40, -32, 80, 64, '#bfe6ff', 4); P(g, 'M0 -32 V32 M-40 0 H40'); P(g, 'M-44 -36 Q-30 0 -44 36 L-20 36 Q-30 0 -20 -36 Z M44 -36 Q30 0 44 36 L20 36 Q30 0 20 -36 Z', c); },
    clock: function (g, c) { C(g, 0, 0, 24, c); C(g, 0, 0, 17, '#fff'); P(g, 'M0 0 V-12 M0 0 L9 4'); },
    cake: function (g, c) { R(g, -36, -10, 72, 40, '#f2c27b', 6); P(g, 'M-36 -4 Q-36 -22 0 -22 Q36 -22 36 -4 Q30 8 22 -2 Q12 8 0 -2 Q-12 8 -22 -2 Q-30 8 -36 -4 Z', c); C(g, 0, -28, 6, '#e4573d'); R(g, -44, 30, 88, 6, '#fff', 3); },
    cupcake: function (g, c) { P(g, 'M-18 4 L18 4 L12 30 L-12 30 Z', '#f2c27b'); P(g, 'M-6 4 L-4 30 M6 4 L4 30'); P(g, 'M-22 6 Q-24 -16 0 -18 Q24 -16 22 6 Z', c); C(g, 0, -22, 5, '#e4573d'); },
    teapot: function (g, c) { E(g, 0, 4, 28, 22, c); P(g, 'M26 0 Q40 -4 42 -16 M-26 -4 Q-42 0 -28 16'); E(g, 0, -18, 12, 5, c); C(g, 0, -25, 4, c); },
    cat: function (g, c) { E(g, 0, 10, 24, 16, c); C(g, 20, -10, 13, c); P(g, 'M10 -18 L12 -30 L20 -21 M24 -21 L32 -30 L32 -16', c); eye(g, 16, -11, 2); eye(g, 25, -11, 2); P(g, 'M-24 12 Q-40 4 -36 -12'); },
    plant: function (g, c) { P(g, 'M-14 0 L14 0 L10 24 L-10 24 Z', c); P(g, 'M0 0 Q-20 -10 -18 -28 Q-4 -20 0 0 Q4 -24 18 -30 Q20 -10 0 0', '#6bcf5b'); },
    cookie: function (g, c) { C(g, 0, 0, 16, c); [[-6, -5], [5, -2], [-2, 7], [8, 8]].forEach(function (p) { s('circle', { cx: p[0], cy: p[1], r: 2.5, fill: '#6b3f22' }, g); }); },
    cup: function (g, c) { P(g, 'M-14 -12 L14 -12 L10 14 L-10 14 Z', c); P(g, 'M14 -6 Q26 -4 12 8'); P(g, 'M-4 -18 Q0 -24 -2 -30 M4 -18 Q8 -24 6 -30', null, { stroke: '#bbb' }); },
  };

  // id, art, x, y, size, colors [normal, changed], can flip, small (detective level only), name
  function O(a, x, y, k, c, flip, small, name) { return { art: a, x: x, y: y, k: k, c: c, flip: flip, small: small, name: name || a }; }
  var SCENES = [
    { key: 'garden', name: 'The garden', bg: ['#bfe6ff', '#9ad46a', 175], icon: 'flower', items: [
      O('sun', 335, 52, 1, ['#ffd23f', '#ff9f43']), O('cloud', 120, 46, 1, ['#fff', '#c9d6ff']), O('house', 85, 178, 1, ['#e4573d', '#5b8def'], true),
      O('tree', 305, 166, 1, ['#4caf50', '#f2a541']), O('flower', 180, 232, 0.9, ['#ff6fa5', '#9b6bff']), O('flower', 240, 246, 0.8, ['#ffd23f', '#ff6fa5']),
      O('butterfly', 205, 112, 1, ['#ff9f43', '#4fc3f7']), O('snail', 345, 270, 0.9, ['#f2a541', '#9b6bff'], true), O('bird', 245, 52, 0.75, ['#4fc3f7', '#e4573d'], true, true),
      O('ladybug', 140, 274, 0.8, ['#e4573d', '#ffd23f'], false, true) ] },
    { key: 'pond', name: 'The pond', bg: ['#cdeeff', '#6cc3e8', 150], icon: 'frog', items: [
      O('sun', 50, 46, 0.9, ['#ffd23f', '#ff9f43']), O('cloud', 190, 44, 0.9, ['#fff', '#c9d6ff']), O('cattail', 40, 210, 1, ['#8d5a3b', '#e4573d'], true),
      O('frog', 190, 214, 1, ['#6bcf5b', '#ffb347']), O('duck', 315, 168, 1, ['#ffd23f', '#fff'], true), O('fish', 110, 262, 0.9, ['#ff9f43', '#9b6bff'], true),
      O('dragonfly', 290, 86, 1, ['#4fc3f7', '#ff6fa5']), O('lily', 320, 262, 1, ['#ff9ed1', '#fff']), O('bee', 360, 52, 0.85, ['#ffd23f', '#9b6bff'], true, true),
      O('ladybug', 100, 120, 0.7, ['#e4573d', '#ffd23f'], false, true) ] },
    { key: 'beach', name: 'The beach', bg: ['#bfe6ff', '#f5d99a', 160, '#5ec8e5'], icon: 'starfish', items: [
      O('sun', 50, 50, 0.9, ['#ffd23f', '#ff9f43']), O('boat', 300, 110, 1, ['#fff', '#ffd23f'], true), O('castle', 110, 205, 1, ['#f2c27b', '#ff9ed1'], true),
      O('umbrella', 300, 200, 1, ['#e4573d', '#4fc3f7']), O('bucket', 205, 248, 1, ['#4fc3f7', '#6bcf5b'], true), O('crab', 55, 266, 0.9, ['#ff6f4f', '#9b6bff']),
      O('starfish', 360, 268, 1, ['#ffb347', '#ff6fa5']), O('ball', 250, 196, 0.9, ['#ff6fa5', '#ffd23f']), O('gull', 175, 56, 0.9, [INK, '#e4573d'], false, true),
      O('cloud', 120, 110, 0.6, ['#fff', '#c9d6ff'], false, true) ] },
    { key: 'space', name: 'Outer space', bg: ['#1e2a5a', '#2c3a75', 260], icon: 'rocket', items: [
      O('moon', 60, 62, 1, ['#f5f0d0', '#ffb347'], true), O('planet', 310, 70, 1, ['#ff9f43', '#6bcf5b']), O('rocket', 200, 160, 1, ['#e4573d', '#4fc3f7']),
      O('satellite', 90, 205, 1, ['#4fc3f7', '#ffd23f']), O('star', 330, 205, 1, ['#ffd23f', '#ff6fa5']), O('comet', 165, 52, 1, ['#ffd23f', '#ff9ed1'], true),
      O('planet', 270, 262, 0.6, ['#6bcf5b', '#9b6bff']), O('star', 40, 268, 0.6, ['#fff', '#ffd23f'], false, true), O('star', 370, 130, 0.5, ['#fff', '#ff9f43'], false, true),
      O('star', 230, 72, 0.5, ['#ffd23f', '#4fc3f7'], false, true) ] },
    { key: 'snow', name: 'Snow day', bg: ['#d6ecff', '#fbfdff', 190], icon: 'snowman', items: [
      O('snowman', 200, 186, 1, ['#e4573d', '#4fc3f7'], true), O('pine', 60, 168, 1, ['#3e9b5f', '#8fd16a']), O('pine', 340, 162, 1, ['#2f7d4f', '#ffb347']),
      O('sled', 300, 262, 1, ['#e4573d', '#ffd23f'], true), O('mitten', 100, 262, 1, ['#9b6bff', '#ff6fa5'], true), O('bird', 120, 70, 0.8, ['#e4573d', '#4fc3f7'], true),
      O('cloud', 290, 48, 0.9, ['#fff', '#c9d6ff']), O('snowflake', 230, 52, 1, ['#fff', '#ff9ed1'], false, true), O('star', 380, 34, 0.5, ['#ffd23f', '#9b6bff'], false, true),
      O('ball', 160, 280, 0.55, ['#4fc3f7', '#ff6fa5'], false, true) ] },
    { key: 'bakery', name: 'The bakery', bg: ['#ffe7c7', '#c98a5a', 230], icon: 'cupcake', items: [
      O('window', 90, 78, 1, ['#ff9ed1', '#6bcf5b']), O('clock', 310, 58, 1, ['#4fc3f7', '#ffd23f']), O('cake', 200, 196, 1, ['#ff9ed1', '#fff']),
      O('cupcake', 320, 202, 1, ['#9b6bff', '#ffd23f']), O('teapot', 75, 202, 1, ['#4fc3f7', '#e4573d'], true), O('cat', 225, 72, 1, ['#ffb347', '#9b9b9b'], true),
      O('plant', 365, 132, 0.9, ['#e4573d', '#9b6bff']), O('cookie', 140, 262, 0.8, ['#e0a96d', '#8d5a3b'], false, true), O('cup', 275, 262, 0.8, ['#fff', '#6bcf5b'], true, true),
      O('cookie', 345, 266, 0.6, ['#e0a96d', '#ffd23f'], false, true) ] },
  ];
  var LEVELS = [
    { key: 'easy', label: '1 Easy: 3 changes', n: 3, ops: ['hide', 'color'], small: false },
    { key: 'sharp', label: '2 Sharp eyes: 5', n: 5, ops: ['hide', 'color', 'flip', 'shrink'], small: false },
    { key: 'detective', label: '3 Detective: 7', n: 7, ops: ['hide', 'color', 'flip', 'shrink'], small: true },
  ];
  var CASES = 4;
  var SAY = { hide: 'is missing', color: 'changed color', flip: 'turned the other way', shrink: 'got smaller' };

  var f, lv, cases, ci, scene, diffs, found, miss, busy, picA, picB, owl, notes, files, idleT;

  function level() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }

  function drawItem(parent, it, op) {
    if (op === 'hide') return;
    var k = it.k * (op === 'shrink' ? 0.62 : 1), fx = op === 'flip' ? -1 : 1;
    var g = s('g', { transform: 'translate(' + it.x + ' ' + it.y + ') scale(' + (k * fx) + ' ' + k + ')' }, parent);
    ART[it.art](g, op === 'color' ? it.c[1] : it.c[0]);
  }
  function drawPic(changed) {
    var v = s('svg', { viewBox: '0 0 400 300', class: 'gk-sd-pic', role: 'img', 'aria-label': (changed ? 'Second' : 'First') + ' picture: ' + scene.name });
    var b = scene.bg;
    s('rect', { width: 400, height: 300, fill: b[0] }, v);
    if (b[3]) s('rect', { y: b[2] - 40, width: 400, height: 40, fill: b[3] }, v);
    s('path', { d: 'M0 ' + b[2] + ' Q100 ' + (b[2] - 10) + ' 200 ' + b[2] + ' T400 ' + b[2] + ' V300 H0 Z', fill: b[1] }, v);
    if (scene.key === 'space') for (var i = 0; i < 18; i++) s('circle', { cx: (i * 71) % 400, cy: (i * 47) % 250 + 10, r: 1.6, fill: '#fff', opacity: .7 }, v);
    if (scene.key === 'bakery') s('rect', { y: b[2] - 8, width: 400, height: 10, fill: '#a8673b' }, v);
    var items = s('g', {}, v);
    scene.items.forEach(function (it, idx) { var d = changed ? diffs.filter(function (x) { return x.idx === idx; })[0] : null; drawItem(items, it, d ? d.op : null); });
    s('g', { class: 'gk-sd-rings' }, v);
    v.addEventListener('pointerdown', function (e) { tap(v, e); });
    if (changed) { // keyboard: arrow keys move a magnifier, Enter checks the spot
      v.setAttribute('tabindex', '0');
      var cur = { x: 200, y: 150 }, cg = null;
      v.addEventListener('keydown', function (e) {
        var k = e.key, mv = { ArrowLeft: [-25, 0], ArrowRight: [25, 0], ArrowUp: [0, -25], ArrowDown: [0, 25] }[k];
        if (mv) { e.preventDefault(); cur.x = Math.max(10, Math.min(390, cur.x + mv[0])); cur.y = Math.max(10, Math.min(290, cur.y + mv[1])); }
        else if (k === 'Enter' || k === ' ') { e.preventDefault(); check(v, cur); return; }
        else return;
        if (!cg) cg = s('circle', { r: 22, fill: 'none', stroke: '#6b4a8a', 'stroke-width': 4, 'stroke-dasharray': '6 5' }, v);
        cg.setAttribute('cx', cur.x); cg.setAttribute('cy', cur.y);
      });
    }
    return v;
  }

  function pickDiffs() {
    var L = level(), pool = [];
    scene.items.forEach(function (it, idx) { if (!it.small || L.small) pool.push(idx); });
    pool = GK.shuffle(pool).slice(0, L.n);
    var ops = GK.shuffle(L.ops), used = {};
    return pool.map(function (idx, i) {
      var it = scene.items[idx], op = ops[i % ops.length];
      if (op === 'flip' && !it.flip) op = 'color';
      used[op] = 1;
      return { idx: idx, op: op, x: it.x, y: it.y, r: Math.max(30, 40 * it.k) };
    });
  }

  /* ---------- Hazel the owl and her notebook ---------- */
  function buildStrip() {
    var v = s('svg', { viewBox: '0 0 800 120', class: 'gk-sd-strip', 'aria-hidden': 'true' });
    s('rect', { width: 800, height: 120, rx: 18, fill: '#6b4a8a' }, v);
    for (var i = 0; i < 12; i++) s('circle', { cx: 40 + i * 68, cy: 14 + (i % 3) * 8, r: 2, fill: '#ffe9a8', opacity: .7 }, v);
    owl = s('g', { class: 'gk-sd-owl', transform: 'translate(70 64)' }, v);
    var body = s('g', { class: 'gk-sd-owlbody' }, owl);
    E(body, 0, 10, 38, 44, '#a8673b'); E(body, 0, 22, 24, 28, '#f5d99a');
    P(body, 'M-30 -24 L-38 -50 L-14 -34 Z M30 -24 L38 -50 L14 -34 Z', '#a8673b');
    var eyes = s('g', { class: 'gk-sd-eyes' }, body);
    C(eyes, -15, -14, 14, '#fff'); C(eyes, 15, -14, 14, '#fff');
    s('circle', { cx: -13, cy: -13, r: 6, fill: INK, class: 'gk-sd-pupil' }, eyes); s('circle', { cx: 17, cy: -13, r: 6, fill: INK, class: 'gk-sd-pupil' }, eyes);
    P(body, 'M-6 0 L0 8 L6 0 Z', '#ff9f43');
    // magnifying glass
    var mg = s('g', { transform: 'rotate(-30)' }, s('g', { class: 'gk-sd-glass' }, s('g', { transform: 'translate(40 22)' }, owl)));
    P(mg, 'M0 14 V40', null, { 'stroke-width': 7, stroke: '#6b3f22' }); C(mg, 0, 0, 15, '#d9f2ff', { 'stroke-width': 4 });
    var z = s('text', { x: 40, y: -36, 'font-size': 20, 'font-weight': 800, fill: '#ffe9a8', 'font-family': FONT, class: 'gk-sd-zzz' }, owl); z.textContent = 'z z';
    s('rect', { x: 140, y: 18, width: 380, height: 84, rx: 12, fill: '#fffaf0', stroke: INK, 'stroke-width': 3 }, v);
    var t = s('text', { x: 156, y: 40, 'font-size': 15, 'font-weight': 800, fill: '#6b4a8a', 'font-family': FONT }, v); t.textContent = 'Clues found';
    notes = s('g', {}, v);
    var t2 = s('text', { x: 545, y: 40, 'font-size': 15, 'font-weight': 800, fill: '#ffe9a8', 'font-family': FONT }, v); t2.textContent = 'Cases solved';
    files = s('g', {}, v);
    return v;
  }
  function owlFeel(k) {
    owl.classList.remove('yay', 'hmm', 'sleep'); void owl.getBBox();
    if (k) owl.classList.add(k);
    clearTimeout(idleT);
    idleT = setTimeout(function () { owl.classList.add('sleep'); }, 15000);
  }
  function drawNotes() {
    notes.innerHTML = '';
    var n = diffs.length, w = Math.min(46, 340 / n);
    for (var i = 0; i < n; i++) {
      var x = 172 + i * w + w / 2 - 23, on = i < found;
      var g = s('g', { class: on && i === found - 1 ? 'gk-sd-pop' : '' }, s('g', { transform: 'translate(' + (x + 6) + ' 72)' }, notes));
      C(g, 0, 0, 14, on ? '#ffd23f' : '#fff', { 'stroke-dasharray': on ? '' : '4 4' });
      if (on) P(g, 'M-6 0 L-1 5 L7 -5', null, { 'stroke-width': 3.5 });
    }
  }
  function drawFiles() {
    files.innerHTML = '';
    for (var i = 0; i < CASES; i++) {
      var g = s('g', { class: i === ci - 1 ? 'gk-sd-pop' : '' }, s('g', { transform: 'translate(' + (575 + i * 56) + ' 74)' }, files));
      s('rect', { x: -24, y: -24, width: 48, height: 48, rx: 10, fill: i < ci ? '#fffaf0' : 'rgba(255,255,255,.18)', stroke: '#ffe9a8', 'stroke-width': 3, 'stroke-dasharray': i < ci ? '' : '5 5' }, g);
      if (i < ci) ART[cases[i].icon](s('g', { transform: 'scale(.5)' }, g), cases[i].key === 'snow' ? '#e4573d' : '#ffb347');
    }
  }

  /* ---------- play ---------- */
  function startLevel() {
    lv = level(); ci = 0; cases = GK.shuffle(SCENES).slice(0, CASES);
    f.area.innerHTML = '';
    var wrap = GK.el('div', { class: 'gk-sd-wrap' });
    wrap.appendChild(buildStrip());
    var pics = GK.el('div', { class: 'gk-sd-pics' });
    wrap.appendChild(pics);
    var tools = GK.el('div', { class: 'gk-sd-tools' });
    var hint = GK.el('button', { type: 'button', class: 'gk-tool', text: '🔍 Ask Hazel for a hint' });
    hint.addEventListener('click', function () { GK.sfx.tap(); showHint(); });
    tools.appendChild(hint); wrap.appendChild(tools);
    f.area.appendChild(wrap);
    f.pics = pics;
    nextCase();
  }
  function nextCase() {
    if (ci >= CASES) {
      GK.finish(f, { title: 'Case closed, Detective!', text: 'You solved ' + CASES + ' picture cases and found ' + (CASES * lv.n) + ' differences with Hazel. Try the next level for trickier changes.', sheet: root.dataset.sheet, onReplay: startLevel });
      return;
    }
    scene = cases[ci]; diffs = pickDiffs(); found = 0; miss = 0; busy = false;
    f.pics.innerHTML = '';
    picA = drawPic(false); picB = drawPic(true);
    var a = GK.el('div', { class: 'gk-sd-frame' }), b = GK.el('div', { class: 'gk-sd-frame' });
    a.appendChild(picA); b.appendChild(picB);
    f.pics.appendChild(a); f.pics.appendChild(b);
    drawNotes(); drawFiles(); f.progress(found, diffs.length); owlFeel(null);
    f.say('Case ' + (ci + 1) + ': ' + scene.name + '. Find ' + diffs.length + ' things that changed in the second picture. Tap them on either picture.');
  }
  function point(v, e) {
    var m = v.getScreenCTM(); if (!m) return null;
    var p = v.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m.inverse());
  }
  function tap(v, e) {
    if (busy) return;
    var p = point(v, e); if (p) check(v, p);
  }
  function check(v, p) {
    if (busy) return;
    var best = null, bd = 1e9;
    diffs.forEach(function (d) { if (d.done) return; var dd = Math.hypot(d.x - p.x, d.y - p.y); if (dd < d.r && dd < bd) { bd = dd; best = d; } });
    if (best) hit(best);
    else {
      // already found here?
      for (var i = 0; i < diffs.length; i++) if (diffs[i].done && Math.hypot(diffs[i].x - p.x, diffs[i].y - p.y) < diffs[i].r) { GK.sfx.tap(); f.say('You already found that one. Keep looking!'); return; }
      oops(v, p);
    }
  }
  function ring(v, d, cls) {
    var g = v.querySelector('.gk-sd-rings');
    return s('circle', { cx: d.x, cy: d.y, r: d.r, fill: 'none', stroke: cls === 'hint' ? '#ffd23f' : '#e4307a', 'stroke-width': cls === 'hint' ? 5 : 6, 'stroke-dasharray': cls === 'hint' ? '10 8' : '', class: 'gk-sd-ring ' + (cls || ''), pathLength: 100 }, g);
  }
  function hit(d) {
    d.done = true; found++;
    [picA, picB].forEach(function (v) { v.querySelectorAll('.gk-sd-ring.hint').forEach(function (h) { h.remove(); }); ring(v, d); });
    GK.sfx.good(); owlFeel('yay');
    var it = scene.items[d.idx];
    drawNotes(); f.progress(found, diffs.length);
    var left = diffs.length - found;
    f.say('Yes! The ' + it.name + ' ' + SAY[d.op] + '. ' + (left ? left + ' more to find.' : 'That is all of them!'), 'good');
    if (!left) {
      busy = true;
      setTimeout(function () {
        GK.sfx.match(); f.pics.classList.add('solved');
        ci++; drawFiles();
        f.say('Case solved! Hazel stamps it in her case file.', 'good');
      }, 700);
      setTimeout(function () { f.pics.classList.remove('solved'); nextCase(); }, 2300);
    }
  }
  function oops(v, p) {
    miss++; GK.bad(); owlFeel('hmm');
    var q = s('text', { x: p.x, y: p.y, 'font-size': 30, 'font-weight': 800, fill: '#6b4a8a', 'text-anchor': 'middle', 'font-family': FONT, class: 'gk-sd-q' }, v.querySelector('.gk-sd-rings'));
    q.textContent = '?';
    setTimeout(function () { q.remove(); }, 900);
    f.say(miss % 3 === 0 ? 'Hmm, that looks the same in both. Try the hint button, or check one corner at a time.' : 'Hmm, that part looks the same. Look at colors, sizes and which way things face.', 'bad');
  }
  function showHint() {
    var d = diffs.filter(function (x) { return !x.done; })[0]; if (!d || busy) return;
    owlFeel('yay');
    [picA, picB].forEach(function (v) { if (!v.querySelector('.gk-sd-ring.hint')) ring(v, d, 'hint'); });
    var zone = (d.y < 150 ? 'top' : 'bottom') + ' ' + (d.x < 135 ? 'left' : d.x > 265 ? 'right' : 'middle');
    f.say('Hazel says: look near the ' + zone + ' of the picture, inside the yellow circle.');
  }

  GK.solve = function () {
    if (busy) return;
    var d = diffs.filter(function (x) { return !x.done; })[0];
    if (d) hit(d);
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 3, onLevel: function () { startLevel(); } });
  if (REDUCED) root.classList.add('gk-sd-calm');
  startLevel();
})();
