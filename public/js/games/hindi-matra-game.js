/* Mithu's Matra Mango Tree: a Hindi matra (vowel sign) game for ages 6 to 10.
   Add the missing matra to finish a picture word, build whole words sign by
   sign, then fix Mithu the parrot's mix-ups. Every word was checked in two
   sources during the run. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var el = GK.el;

  // s: syllables as [consonant, matra]; '' means no matra (inherent short a)
  var WORDS = [
    { w: 'गाय', r: 'gaay', e: 'cow', p: 'cow', s: [['ग', 'ा'], ['य', '']] },
    { w: 'हाथी', r: 'haathi', e: 'elephant', p: 'elephant', s: [['ह', 'ा'], ['थ', 'ी']] },
    { w: 'टमाटर', r: 'tamaatar', e: 'tomato', p: 'tomato', s: [['ट', ''], ['म', 'ा'], ['ट', ''], ['र', '']] },
    { w: 'सेब', r: 'seb', e: 'apple', p: 'apple', s: [['स', 'े'], ['ब', '']] },
    { w: 'केला', r: 'kela', e: 'banana', p: 'banana', s: [['क', 'े'], ['ल', 'ा']] },
    { w: 'तितली', r: 'titli', e: 'butterfly', p: 'butterfly', s: [['त', 'ि'], ['त', ''], ['ल', 'ी']] },
    { w: 'मछली', r: 'machhli', e: 'fish', p: 'fish', s: [['म', ''], ['छ', ''], ['ल', 'ी']] },
    { w: 'बकरी', r: 'bakri', e: 'goat', p: 'goat', s: [['ब', ''], ['क', ''], ['र', 'ी']] },
    { w: 'भालू', r: 'bhaalu', e: 'bear', p: 'bear', s: [['भ', 'ा'], ['ल', 'ू']] },
    { w: 'कबूतर', r: 'kabootar', e: 'pigeon', p: 'pigeon', s: [['क', ''], ['ब', 'ू'], ['त', ''], ['र', '']] },
    { w: 'मोर', r: 'mor', e: 'peacock', p: 'peacock', s: [['म', 'ो'], ['र', '']] },
    { w: 'तोता', r: 'tota', e: 'parrot', p: 'parrot', s: [['त', 'ो'], ['त', 'ा']] },
    { w: 'फूल', r: 'phool', e: 'flower', p: 'flower', s: [['फ', 'ू'], ['ल', '']] },
    { w: 'पौधा', r: 'paudha', e: 'plant', p: 'plant', s: [['प', 'ौ'], ['ध', 'ा']] },
    { w: 'गुलाब', r: 'gulaab', e: 'rose', p: 'rose', s: [['ग', 'ु'], ['ल', 'ा'], ['ब', '']] },
    { w: 'किताब', r: 'kitaab', e: 'book', p: 'book', s: [['क', 'ि'], ['त', 'ा'], ['ब', '']] },
  ];
  var ROOT = { 'ग': 'g', 'य': 'y', 'ह': 'h', 'थ': 'th', 'ट': 't', 'म': 'm', 'र': 'r', 'स': 's', 'ब': 'b', 'क': 'k', 'ल': 'l', 'त': 't', 'छ': 'chh', 'भ': 'bh', 'फ': 'ph', 'प': 'p', 'ध': 'dh' };
  var M = {
    'ा': { s: 'aa', name: 'aa (आ)', where: 'a standing line after the letter' },
    'ि': { s: 'i', name: 'short i (इ)', where: 'a line with a hook, written before the letter' },
    'ी': { s: 'ee', name: 'long ee (ई)', where: 'a line with a hook, written after the letter' },
    'ु': { s: 'u', name: 'short u (उ)', where: 'a small hook under the letter' },
    'ू': { s: 'oo', name: 'long oo (ऊ)', where: 'a bigger hook under the letter' },
    'े': { s: 'e', name: 'e (ए)', where: 'one slanted stroke on top' },
    'ै': { s: 'ai', name: 'ai (ऐ)', where: 'two slanted strokes on top' },
    'ो': { s: 'o', name: 'o (ओ)', where: 'a standing line with one stroke on top' },
    'ौ': { s: 'au', name: 'au (औ)', where: 'a standing line with two strokes on top' },
    '': { s: 'a', name: 'no sign', where: 'just the letter with its own short a sound' },
  };
  var TWIN = { 'ि': 'ी', 'ी': 'ि', 'ु': 'ू', 'ू': 'ु', 'े': 'ै', 'ो': 'ौ', 'ा': '' };
  var SET_A = ['ा', 'ि', 'ी'], SET_B = ['ु', 'ू', 'े', 'ै', 'ो', 'ौ'], ALL = ['ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ै', 'ो', 'ौ'];
  var LEVELS = [
    { key: 'a', label: '1 आ इ ई signs', rounds: 10 },
    { key: 'b', label: '2 उ ऊ ए ओ औ signs', rounds: 9 },
    { key: 'build', label: '3 Build the word', rounds: 8 },
    { key: 'fix', label: '4 Fix the mix-up', rounds: 8 },
  ];
  // [word index, syllable index] for the one-sign levels
  var PLAN_A = [[0, 0], [7, 2], [5, 0], [1, 1], [6, 2], [2, 1], [4, 1], [15, 0], [8, 0], [13, 1]];
  var PLAN_B = [[12, 0], [3, 0], [14, 0], [10, 0], [8, 1], [11, 0], [9, 1], [13, 0], [4, 0]];
  var PLAN_BUILD = [1, 4, 11, 8, 5, 14, 13, 15];

  var PIC = { "tomato": "<circle cx=\"60\" cy=\"66\" r=\"40\" fill=\"#e8453c\" stroke=\"#8a1f1a\" stroke-width=\"3\"/><path d=\"M60 30 L52 20 L60 26 L66 16 L66 28 L80 24 L68 34 L78 40 L62 36 L50 42 L56 34 L42 30Z\" fill=\"#4caf50\" stroke=\"#2a6a2a\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><path d=\"M60 26 V12\" stroke=\"#2a6a2a\" stroke-width=\"4\" stroke-linecap=\"round\"/><ellipse cx=\"42\" cy=\"56\" rx=\"8\" ry=\"12\" fill=\"#fff\" opacity=\".35\"/>", "fish": "<path d=\"M88 60 L114 38 L110 60 L114 82Z\" fill=\"#f2a541\" stroke=\"#a8621a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"56\" cy=\"60\" rx=\"40\" ry=\"26\" fill=\"#f58a3a\" stroke=\"#a8521a\" stroke-width=\"3\"/><path d=\"M50 36 Q62 22 74 38Z M52 84 Q62 98 72 82Z\" fill=\"#f2a541\" stroke=\"#a8621a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M44 42 Q54 60 44 78 M60 40 Q70 60 60 80\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" opacity=\".6\"/><circle cx=\"30\" cy=\"54\" r=\"6\" fill=\"#fff\" stroke=\"#a8521a\" stroke-width=\"2\"/><circle cx=\"29\" cy=\"54\" r=\"3\" fill=\"#222\"/><path d=\"M18 66 Q22 70 26 68\" fill=\"none\" stroke=\"#a8521a\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>", "goat": "<ellipse cx=\"54\" cy=\"70\" rx=\"34\" ry=\"20\" fill=\"#f4efe6\" stroke=\"#6a6050\" stroke-width=\"3\"/><path d=\"M32 86 V108 M44 88 V108 M66 88 V108 M78 86 V108\" stroke=\"#6a6050\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M20 64 Q14 58 18 52\" fill=\"none\" stroke=\"#6a6050\" stroke-width=\"3\"/><path d=\"M80 52 Q86 30 98 34 Q110 40 106 58 Q100 70 86 66Z\" fill=\"#f4efe6\" stroke=\"#6a6050\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M88 36 Q84 20 92 14 M98 34 Q100 20 108 18\" fill=\"none\" stroke=\"#8a7050\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M82 42 Q70 40 72 48 Q78 50 84 46\" fill=\"#e8d8c0\" stroke=\"#6a6050\" stroke-width=\"2.5\"/><circle cx=\"98\" cy=\"46\" r=\"3\" fill=\"#222\"/><path d=\"M100 66 Q100 78 94 80 Q92 72 96 66\" fill=\"#d8ccb6\" stroke=\"#6a6050\" stroke-width=\"2\"/>", "bear": "<circle cx=\"30\" cy=\"30\" r=\"14\" fill=\"#9a6a42\" stroke=\"#5a3a22\" stroke-width=\"3\"/><circle cx=\"30\" cy=\"30\" r=\"7\" fill=\"#d8a878\"/><circle cx=\"90\" cy=\"30\" r=\"14\" fill=\"#9a6a42\" stroke=\"#5a3a22\" stroke-width=\"3\"/><circle cx=\"90\" cy=\"30\" r=\"7\" fill=\"#d8a878\"/><circle cx=\"60\" cy=\"64\" r=\"42\" fill=\"#a8774f\" stroke=\"#5a3a22\" stroke-width=\"3\"/><ellipse cx=\"60\" cy=\"80\" rx=\"20\" ry=\"15\" fill=\"#e8c49a\" stroke=\"#5a3a22\" stroke-width=\"2.5\"/><ellipse cx=\"60\" cy=\"73\" rx=\"7\" ry=\"5\" fill=\"#3a2418\"/><path d=\"M60 78 V84 M52 88 Q60 94 68 88\" fill=\"none\" stroke=\"#3a2418\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><circle cx=\"44\" cy=\"56\" r=\"5\" fill=\"#222\"/><circle cx=\"76\" cy=\"56\" r=\"5\" fill=\"#222\"/><circle cx=\"45.5\" cy=\"54.5\" r=\"1.5\" fill=\"#fff\"/><circle cx=\"77.5\" cy=\"54.5\" r=\"1.5\" fill=\"#fff\"/>", "pigeon": "<path d=\"M30 78 Q20 98 8 100 Q28 104 44 92Z\" fill=\"#8a94a8\" stroke=\"#4a5060\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"58\" cy=\"76\" rx=\"32\" ry=\"22\" fill=\"#b6bfd0\" stroke=\"#4a5060\" stroke-width=\"3\"/><path d=\"M40 72 Q58 60 76 74 Q60 90 40 72Z\" fill=\"#9aa4ba\" stroke=\"#4a5060\" stroke-width=\"2.5\"/><circle cx=\"84\" cy=\"50\" r=\"16\" fill=\"#b6bfd0\" stroke=\"#4a5060\" stroke-width=\"3\"/><path d=\"M76 62 Q86 70 92 62\" fill=\"#7ac0a0\" stroke=\"none\"/><path d=\"M99 48 L110 52 L99 56Z\" fill=\"#f2a541\" stroke=\"#a8621a\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"88\" cy=\"46\" r=\"3.5\" fill=\"#222\"/><path d=\"M52 96 V108 M64 96 V108\" stroke=\"#e07a5a\" stroke-width=\"4\" stroke-linecap=\"round\"/>", "cow": "<ellipse cx=\"54\" cy=\"70\" rx=\"36\" ry=\"22\" fill=\"#fff\" stroke=\"#5a4a40\" stroke-width=\"3\"/><path d=\"M38 56 Q48 50 52 62 Q44 72 36 64Z M62 74 Q74 66 80 76 Q72 88 62 82Z\" fill=\"#5a4a40\"/><path d=\"M28 88 V108 M40 90 V108 M68 90 V108 M80 88 V108\" stroke=\"#5a4a40\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M18 62 Q10 70 14 84\" fill=\"none\" stroke=\"#5a4a40\" stroke-width=\"3\"/><path d=\"M80 36 Q72 26 76 20 M104 36 Q112 26 108 20\" fill=\"none\" stroke=\"#c8a060\" stroke-width=\"4\" stroke-linecap=\"round\"/><ellipse cx=\"92\" cy=\"52\" rx=\"16\" ry=\"19\" fill=\"#fff\" stroke=\"#5a4a40\" stroke-width=\"3\"/><path d=\"M76 42 L64 38 L72 50Z M108 42 L118 38 L112 50Z\" fill=\"#fff\" stroke=\"#5a4a40\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><ellipse cx=\"93\" cy=\"66\" rx=\"13\" ry=\"9\" fill=\"#f4b8c0\" stroke=\"#5a4a40\" stroke-width=\"2.5\"/><circle cx=\"88\" cy=\"66\" r=\"2\" fill=\"#5a4a40\"/><circle cx=\"98\" cy=\"66\" r=\"2\" fill=\"#5a4a40\"/><circle cx=\"86\" cy=\"48\" r=\"3\" fill=\"#222\"/><circle cx=\"100\" cy=\"48\" r=\"3\" fill=\"#222\"/>", "elephant": "<ellipse cx=\"56\" cy=\"68\" rx=\"38\" ry=\"28\" fill=\"#9aa6b8\" stroke=\"#4a5262\" stroke-width=\"3\"/><path d=\"M28 86 V108 H40 V92 M64 94 V108 H76 V88\" fill=\"#9aa6b8\" stroke=\"#4a5262\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M18 62 Q12 68 14 78\" fill=\"none\" stroke=\"#4a5262\" stroke-width=\"3\"/><path d=\"M104 58 Q116 80 108 96 Q104 104 96 98\" fill=\"none\" stroke=\"#4a5262\" stroke-width=\"12\" stroke-linecap=\"round\"/><path d=\"M104 58 Q116 80 108 96 Q104 104 96 98\" fill=\"none\" stroke=\"#9aa6b8\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"90\" cy=\"50\" r=\"22\" fill=\"#9aa6b8\" stroke=\"#4a5262\" stroke-width=\"3\"/><path d=\"M78 36 Q54 28 58 56 Q64 72 80 62Z\" fill=\"#b6c0d0\" stroke=\"#4a5262\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"96\" cy=\"44\" r=\"3.5\" fill=\"#222\"/><path d=\"M98 64 Q94 72 86 72\" fill=\"none\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\"/>", "apple": "<path d=\"M60 36 C40 22 14 34 18 64 C22 94 44 108 60 100 C76 108 98 94 102 64 C106 34 80 22 60 36Z\" fill=\"#e8453c\" stroke=\"#8a1f1a\" stroke-width=\"3\"/><path d=\"M60 36 Q58 22 64 12\" fill=\"none\" stroke=\"#6a4a2a\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M64 22 Q80 8 92 18 Q80 30 64 22Z\" fill=\"#6cc04a\" stroke=\"#2f6a32\" stroke-width=\"2.5\"/><ellipse cx=\"38\" cy=\"58\" rx=\"7\" ry=\"12\" fill=\"#fff\" opacity=\".4\"/>", "banana": "<path d=\"M22 34 Q20 92 70 100 Q100 102 108 82 Q76 88 56 72 Q38 56 34 30Z\" fill=\"#f5d23c\" stroke=\"#a88d1b\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M30 46 Q38 80 72 90\" fill=\"none\" stroke=\"#e0b820\" stroke-width=\"3\"/><path d=\"M24 34 L30 20 L36 32Z\" fill=\"#6a5a2a\" stroke=\"#4a3a1a\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M104 84 L114 82 L108 92Z\" fill=\"#6a5a2a\"/>", "butterfly": "<path d=\"M58 60 C40 20 8 22 14 48 C18 64 40 66 58 62Z\" fill=\"#f2a541\" stroke=\"#a8621a\" stroke-width=\"3\"/><path d=\"M62 60 C80 20 112 22 106 48 C102 64 80 66 62 62Z\" fill=\"#f2a541\" stroke=\"#a8621a\" stroke-width=\"3\"/><path d=\"M58 64 C36 66 22 86 34 98 C46 104 56 84 58 66Z\" fill=\"#e2574c\" stroke=\"#8a2a22\" stroke-width=\"3\"/><path d=\"M62 64 C84 66 98 86 86 98 C74 104 64 84 62 66Z\" fill=\"#e2574c\" stroke=\"#8a2a22\" stroke-width=\"3\"/><circle cx=\"32\" cy=\"44\" r=\"6\" fill=\"#fff\"/><circle cx=\"88\" cy=\"44\" r=\"6\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"66\" rx=\"5\" ry=\"22\" fill=\"#5a3a22\"/><path d=\"M58 46 Q50 30 44 28 M62 46 Q70 30 76 28\" fill=\"none\" stroke=\"#5a3a22\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>", "peacock": "<path d=\"M60 92 L10 50 Q14 18 40 10 Q60 4 80 10 Q106 18 110 50Z\" fill=\"#3fa36a\" stroke=\"#1f6a40\" stroke-width=\"3\" stroke-linejoin=\"round\"/><g fill=\"#2a6ad0\" stroke=\"#1a3a80\" stroke-width=\"2\"><circle cx=\"30\" cy=\"40\" r=\"7\"/><circle cx=\"48\" cy=\"22\" r=\"7\"/><circle cx=\"72\" cy=\"22\" r=\"7\"/><circle cx=\"90\" cy=\"40\" r=\"7\"/><circle cx=\"36\" cy=\"62\" r=\"6\"/><circle cx=\"84\" cy=\"62\" r=\"6\"/></g><g fill=\"#f2c14e\"><circle cx=\"30\" cy=\"40\" r=\"3\"/><circle cx=\"48\" cy=\"22\" r=\"3\"/><circle cx=\"72\" cy=\"22\" r=\"3\"/><circle cx=\"90\" cy=\"40\" r=\"3\"/><circle cx=\"36\" cy=\"62\" r=\"2.5\"/><circle cx=\"84\" cy=\"62\" r=\"2.5\"/></g><ellipse cx=\"60\" cy=\"86\" rx=\"14\" ry=\"20\" fill=\"#2a6ad0\" stroke=\"#1a3a80\" stroke-width=\"3\"/><path d=\"M60 70 Q56 56 62 48\" fill=\"none\" stroke=\"#2a6ad0\" stroke-width=\"9\" stroke-linecap=\"round\"/><circle cx=\"62\" cy=\"46\" r=\"8\" fill=\"#2a6ad0\" stroke=\"#1a3a80\" stroke-width=\"2.5\"/><path d=\"M69 45 L78 48 L69 51Z\" fill=\"#f2a541\"/><circle cx=\"64\" cy=\"44\" r=\"2\" fill=\"#fff\"/><path d=\"M58 39 L54 30 M62 38 L62 28 M66 39 L70 30\" stroke=\"#1a3a80\" stroke-width=\"2\"/><path d=\"M54 104 V114 M66 104 V114\" stroke=\"#a8621a\" stroke-width=\"3\"/>", "parrot": "<path d=\"M50 90 L40 116 L56 100 L60 116 L62 96Z\" fill=\"#3a9a4a\" stroke=\"#1f5a2a\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><ellipse cx=\"58\" cy=\"66\" rx=\"22\" ry=\"32\" fill=\"#5cc45a\" stroke=\"#1f6a32\" stroke-width=\"3\"/><path d=\"M44 60 Q50 90 66 92 Q56 72 44 60Z\" fill=\"#3a9a4a\"/><circle cx=\"64\" cy=\"34\" r=\"18\" fill=\"#5cc45a\" stroke=\"#1f6a32\" stroke-width=\"3\"/><path d=\"M76 30 Q92 32 88 50 Q82 44 74 44Z\" fill=\"#e2574c\" stroke=\"#8a2a22\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><circle cx=\"68\" cy=\"30\" r=\"3.5\" fill=\"#222\"/><path d=\"M48 42 Q60 50 76 46\" fill=\"none\" stroke=\"#e2574c\" stroke-width=\"3\"/><path d=\"M20 100 H100\" stroke=\"#8a5a2a\" stroke-width=\"6\" stroke-linecap=\"round\"/>", "flower": "<path d=\"M60 70 V114\" stroke=\"#3a8a3a\" stroke-width=\"5\"/><path d=\"M60 96 Q40 84 34 94 Q46 104 60 100Z\" fill=\"#6cc04a\" stroke=\"#2f6a32\" stroke-width=\"2.5\"/><g fill=\"#f59ac0\" stroke=\"#b0436f\" stroke-width=\"2.5\"><circle cx=\"60\" cy=\"26\" r=\"16\"/><circle cx=\"84\" cy=\"42\" r=\"16\"/><circle cx=\"76\" cy=\"66\" r=\"16\"/><circle cx=\"44\" cy=\"66\" r=\"16\"/><circle cx=\"36\" cy=\"42\" r=\"16\"/></g><circle cx=\"60\" cy=\"48\" r=\"13\" fill=\"#f2c14e\" stroke=\"#a8821a\" stroke-width=\"3\"/>", "plant": "<path d=\"M34 76 H86 L80 112 H40Z\" fill=\"#e0804a\" stroke=\"#8a3a1a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><rect x=\"30\" y=\"70\" width=\"60\" height=\"10\" rx=\"3\" fill=\"#d66a3c\" stroke=\"#8a3a1a\" stroke-width=\"3\"/><path d=\"M60 72 V34\" stroke=\"#3a8a3a\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M60 50 Q30 50 26 28 Q50 24 60 50Z\" fill=\"#6cc04a\" stroke=\"#2f6a32\" stroke-width=\"3\"/><path d=\"M60 40 Q88 42 96 18 Q68 14 60 40Z\" fill=\"#7cd05a\" stroke=\"#2f6a32\" stroke-width=\"3\"/><path d=\"M60 62 Q80 64 84 52 Q68 48 60 62Z\" fill=\"#6cc04a\" stroke=\"#2f6a32\" stroke-width=\"2.5\"/>", "rose": "<path d=\"M60 64 V114\" stroke=\"#3a8a3a\" stroke-width=\"5\"/><path d=\"M60 90 Q80 78 88 88 Q76 100 60 94Z\" fill=\"#6cc04a\" stroke=\"#2f6a32\" stroke-width=\"2.5\"/><path d=\"M60 70 C34 70 26 46 32 30 C44 36 50 34 60 24 C70 34 76 36 88 30 C94 46 86 70 60 70Z\" fill=\"#e0344a\" stroke=\"#8a1a2a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M48 44 Q60 30 72 44 Q66 56 60 50 Q54 56 48 44Z\" fill=\"#f05a6a\" stroke=\"#8a1a2a\" stroke-width=\"2.5\"/><path d=\"M54 46 Q60 40 66 46\" fill=\"none\" stroke=\"#8a1a2a\" stroke-width=\"2.5\"/>", "book": "<path d=\"M60 30 Q40 20 14 26 V96 Q40 90 60 100Z\" fill=\"#4fa3d1\" stroke=\"#25607e\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M60 30 Q80 20 106 26 V96 Q80 90 60 100Z\" fill=\"#7cc0e8\" stroke=\"#25607e\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M24 40 Q40 36 52 42 M24 54 Q40 50 52 56 M24 68 Q40 64 52 70 M68 42 Q80 36 96 40 M68 56 Q80 50 96 54 M68 70 Q80 64 96 68\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\".8\"/><path d=\"M60 30 V100\" stroke=\"#25607e\" stroke-width=\"3\"/>" };

  var f, round, busy = false, gen = 0, S = {}, skipClick = false;
  function later(fn, t) { var g = gen; setTimeout(function () { if (g === gen) fn(); }, t); }
  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function sound(syl) { return ROOT[syl[0]] + M[syl[1]].s; }

  var MITHU = '<g class="gk-hm-mithu"><path d="M214 112 L206 140 L218 126 L222 142 L226 118Z" fill="#3a9a4a" stroke="#1f5a2a" stroke-width="2" stroke-linejoin="round"/><ellipse cx="222" cy="92" rx="15" ry="22" fill="#5cc45a" stroke="#1f6a32" stroke-width="2.5"/><path class="gk-hm-wing" d="M210 84 Q206 108 224 112 Q220 94 210 84Z" fill="#3a9a4a" stroke="#1f6a32" stroke-width="2"/><circle cx="228" cy="68" r="13" fill="#5cc45a" stroke="#1f6a32" stroke-width="2.5"/><path d="M238 64 Q250 66 246 80 Q242 74 236 74Z" fill="#e2574c" stroke="#8a2a22" stroke-width="2" stroke-linejoin="round"/><circle cx="231" cy="64" r="3" fill="#222"/><circle cx="232" cy="63" r="1" fill="#fff"/><path d="M216 74 Q226 80 238 76" fill="none" stroke="#e2574c" stroke-width="2.5"/></g>';
  var SPOTS = [[52, 46], [88, 30], [126, 22], [164, 30], [200, 42], [70, 74], [108, 60], [146, 56], [184, 66], [124, 88]];
  function treeSvg(n) {
    var m = '';
    for (var i = 0; i < n; i++) m += '<g class="gk-hm-mango" transform="translate(' + SPOTS[i][0] + ' ' + SPOTS[i][1] + ')"><path d="M0 -10 Q2 -14 6 -15" stroke="#4a6a20" stroke-width="2" fill="none"/><ellipse cx="0" cy="0" rx="8" ry="10" fill="#f6b830" stroke="#b5741a" stroke-width="2"/><ellipse cx="-3" cy="-3" rx="2" ry="3.5" fill="#fff" opacity=".5"/></g>';
    return '<svg class="gk-hm-tree" viewBox="0 0 260 160" aria-hidden="true"><path d="M112 160 Q118 120 110 96 L140 96 Q132 120 140 160Z" fill="#9a6232" stroke="#6a3f14" stroke-width="3"/><path d="M200 120 Q180 110 140 112" fill="none" stroke="#9a6232" stroke-width="9" stroke-linecap="round"/><g fill="#5aa84a" stroke="#3a7a2a" stroke-width="3"><circle cx="60" cy="56" r="36"/><circle cx="196" cy="56" r="34"/><circle cx="128" cy="40" r="44"/><circle cx="100" cy="78" r="34"/><circle cx="160" cy="78" r="34"/></g><g fill="#78c060"><circle cx="112" cy="22" r="10"/><circle cx="182" cy="40" r="8"/><circle cx="56" cy="40" r="8"/></g>' + m + MITHU + '</svg>';
  }

  /* ---------- Scene ---------- */
  function build(word, total) {
    S.word = word;
    var card = el('div', { class: 'gk-hm-card' });
    card.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true">' + PIC[word.p] + '</svg>';
    S.cap = el('div', { class: 'gk-hm-cap' }, [el('b', { text: word.r }), el('span', { text: word.e })]);
    card.appendChild(S.cap);
    S.treeBox = el('div', { class: 'gk-hm-treebox', html: treeSvg(total) });
    var sky = el('div', { class: 'gk-hm-sky' }, [card, S.treeBox]);
    S.tiles = el('div', { class: 'gk-hm-word', role: 'group', 'aria-label': 'The word' });
    S.tray = el('div', { class: 'gk-hm-tray', role: 'group', 'aria-label': 'Matra signs' });
    var w = el('div', { class: 'gk-hm-world' }, [sky, el('div', { class: 'gk-hm-branch' }, [S.tiles])]);
    f.area.innerHTML = '';
    f.area.appendChild(w);
    f.area.appendChild(S.tray);
    var mangos = S.treeBox.querySelectorAll('.gk-hm-mango');
    for (var i = 0; i < round && i < mangos.length; i++) mangos[i].classList.add('on');
  }
  function mithu(cls) {
    var g = S.treeBox && S.treeBox.querySelector('.gk-hm-mithu'); if (!g) return;
    g.classList.remove('hop', 'tilt'); void g.getBBox; g.getBoundingClientRect(); g.classList.add(cls);
    later(function () { g.classList.remove(cls); }, 800);
  }
  function drawTiles() {
    S.tiles.innerHTML = '';
    S.cur.forEach(function (m, i) {
      var c = S.word.s[i][0];
      var hole = (S.mode === 'one' && i === S.slot && !S.done) || (S.mode === 'build' && S.cur[i] === null);
      var t = el('button', { type: 'button', class: 'gk-hm-tile' + (hole ? ' hole' : '') + (S.sel === i ? ' sel' : '') + (S.locked && S.locked[i] ? ' ok' : ''), 'data-i': i });
      t.appendChild(el('span', { class: 'gk-hm-dev', text: c + (m || '') }));
      t.setAttribute('aria-label', 'Letter ' + (i + 1) + ': ' + c + (m || ''));
      t.addEventListener('click', function () { tileTap(i); });
      S.tiles.appendChild(t);
    });
  }
  function drawTray(list, withNone) {
    S.tray.innerHTML = '';
    var items = list.slice(); if (withNone) items.push('');
    items.forEach(function (m) {
      var b = el('button', { type: 'button', class: 'gk-hm-chip' + (m === '' ? ' none' : ''), 'aria-label': 'Sign ' + M[m].name });
      b.appendChild(el('span', { class: 'gk-hm-dev', text: m === '' ? '◌' : '◌' + m }));
      b.appendChild(el('small', { text: m === '' ? 'no sign' : M[m].s }));
      b.addEventListener('pointerdown', function (e) { chipDown(e, m, b); });
      b.addEventListener('click', function () { if (skipClick) { skipClick = false; return; } chipTap(m, b); });
      S.tray.appendChild(b);
    });
  }
  function chipDown(e, m, b) {
    if (busy) return;
    var sx = e.clientX, sy = e.clientY, ghost = null;
    function mv(ev) {
      if (!ghost && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) {
        ghost = el('div', { class: 'gk-hm-ghost' }, [el('span', { class: 'gk-hm-dev', text: m === '' ? '◌' : '◌' + m })]);
        document.body.appendChild(ghost);
      }
      if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ev.preventDefault(); }
    }
    function up(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (!ghost) return;
      ghost.remove(); skipClick = true; setTimeout(function () { skipClick = false; }, 50);
      var hit = -1;
      Array.prototype.forEach.call(S.tiles.children, function (t, i) {
        var r = t.getBoundingClientRect();
        if (ev.clientX >= r.left - 6 && ev.clientX <= r.right + 6 && ev.clientY >= r.top - 30 && ev.clientY <= r.bottom + 30) hit = i;
      });
      if (hit < 0) { f.say('Drop the sign on a letter.'); return; }
      if (S.mode === 'one') { if (hit !== S.slot) { f.say('Put it on the glowing letter.'); return; } }
      else S.sel = hit;
      chipTap(m, b);
    }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up);
  }

  /* ---------- Levels 1 and 2: one missing sign ---------- */
  function oneRound() {
    var plan = (f.level === 'a' ? PLAN_A : PLAN_B)[round];
    var word = WORDS[plan[0]];
    S = { mode: 'one', slot: plan[1], tries: 0 };
    build(word, lv().rounds);
    S.cur = word.s.map(function (x, i) { return i === S.slot ? '' : x[1]; });
    drawTiles();
    drawTray(f.level === 'a' ? SET_A : SET_B, false);
    f.progress(round, lv().rounds);
    f.say('Say "' + word.r + '" (' + word.e + '). Which sign goes on the glowing letter ' + word.s[S.slot][0] + '?');
  }
  function oneTry(m, b) {
    var syl = S.word.s[S.slot];
    if (m === syl[1]) {
      S.cur[S.slot] = m; S.done = true; drawTiles(); winWord(b);
    } else {
      S.tries++; GK.bad(); mithu('tilt'); GK.flash(b, false);
      var heard = ROOT[syl[0]] + M[m].s;
      var msg = syl[0] + m + ' says "' + heard + '". Listen again: "' + S.word.r + '".';
      if (S.tries >= 2) msg += ' Hint: this part says "' + sound(syl) + '", so it needs the ' + M[syl[1]].name + ' sign, ' + M[syl[1]].where + '.';
      f.say(msg, 'bad');
      if (S.tries >= 2) Array.prototype.forEach.call(S.tray.children, function (c) { if (c.getAttribute('aria-label') === 'Sign ' + M[syl[1]].name) c.classList.add('glow'); });
    }
  }

  /* ---------- Level 3: build the whole word ---------- */
  function buildRound() {
    var word = WORDS[PLAN_BUILD[round]];
    S = { mode: 'build', sel: 0, tries: 0 };
    build(word, lv().rounds);
    S.cur = word.s.map(function () { return null; });
    S.locked = word.s.map(function () { return false; });
    drawTiles();
    drawTray(ALL, true);
    var check = el('button', { type: 'button', class: 'gk-big gk-hm-read', text: 'Read my word' });
    check.addEventListener('click', checkBuild);
    f.area.appendChild(check);
    f.progress(round, lv().rounds);
    f.say('Build "' + word.r + '" (' + word.e + '). Tap a letter, then tap its sign. Letters with only a short a get "no sign".');
  }
  function buildPut(m) {
    var i = S.sel; if (i == null || S.locked[i]) { f.say('Tap a letter first.'); return; }
    S.cur[i] = m; GK.sfx.pop();
    var next = -1;
    for (var k = 1; k <= S.cur.length; k++) { var j = (i + k) % S.cur.length; if (S.cur[j] === null) { next = j; break; } }
    S.sel = next < 0 ? null : next;
    drawTiles();
    var t = S.tiles.children[i]; if (t) t.classList.add('gk-hm-pop');
    f.say(next < 0 ? 'All letters have a sign. Press Read my word.' : S.word.s[i][0] + m + ' says "' + ROOT[S.word.s[i][0]] + M[m].s + '". Next letter.');
  }
  function checkBuild() {
    if (busy) return;
    var wrong = [];
    S.cur.forEach(function (m, i) {
      if (m === null || m !== S.word.s[i][1]) wrong.push(i); else S.locked[i] = true;
    });
    if (!wrong.length) { S.done = true; S.sel = null; drawTiles(); return winWord(S.tiles); }
    S.tries++; GK.bad(); mithu('tilt');
    wrong.forEach(function (i) { if (S.cur[i] !== null) S.cur[i] = null; });
    S.sel = wrong[0]; drawTiles();
    wrong.forEach(function (i) { GK.flash(S.tiles.children[i], false); });
    var i0 = wrong[0], syl = S.word.s[i0];
    f.say((S.cur.length - wrong.length) + ' of ' + S.cur.length + ' letters are right and turned green. ' + (S.tries >= 2 ? 'Letter ' + syl[0] + ' says "' + sound(syl) + '", so it takes ' + M[syl[1]].name + '.' : 'Say "' + S.word.r + '" slowly and fix the empty letters.'), 'bad');
  }

  /* ---------- Level 4: fix the mix-up ---------- */
  function fixRound() {
    var wi = (round * 5 + 3) % WORDS.length, word = WORDS[wi];
    var cand = [];
    word.s.forEach(function (x, i) { if (TWIN[x[1]] !== undefined) cand.push(i); });
    var bad = cand[round % cand.length];
    S = { mode: 'fix', bad: bad, sel: null, tries: 0 };
    build(word, lv().rounds);
    S.cur = word.s.map(function (x, i) { return i === bad ? TWIN[x[1]] : x[1]; });
    drawTiles();
    drawTray(ALL, true);
    f.progress(round, lv().rounds);
    f.say('Mithu wrote "' + word.e + '" but one sign is wrong. Tap the wrong letter, then pick the right sign.');
  }
  function fixPut(m, b) {
    if (S.sel == null) { f.say('First tap the letter Mithu got wrong.'); return; }
    var syl = S.word.s[S.bad];
    if (m === syl[1]) { S.cur[S.bad] = m; S.done = true; S.sel = null; drawTiles(); winWord(b); }
    else { S.tries++; GK.bad(); mithu('tilt'); GK.flash(b, false); f.say(syl[0] + m + ' says "' + ROOT[syl[0]] + M[m].s + '", but the word says "' + sound(syl) + '" here. Try another sign.', 'bad'); }
  }

  /* ---------- Shared taps ---------- */
  function tileTap(i) {
    if (busy || S.done) return;
    if (S.mode === 'one') { if (i !== S.slot) f.say('That letter is already right. Find a sign for the glowing one.'); return; }
    if (S.mode === 'build') { if (S.locked[i]) return; S.sel = i; S.cur[i] = null; GK.sfx.tap(); drawTiles(); f.say('Letter ' + S.word.s[i][0] + ' picked. Now tap a sign.'); return; }
    if (i === S.bad) { S.sel = i; GK.sfx.tap(); drawTiles(); S.tiles.children[i].classList.add('sel'); f.say('Yes, that one looks wrong! Say "' + S.word.r + '" and pick the right sign.', 'good'); }
    else { S.tries++; GK.bad(); mithu('tilt'); GK.flash(S.tiles.children[i], false); f.say(S.word.s[i][0] + (S.cur[i] || '') + ' is right. Say "' + S.word.r + '" slowly and look again.', 'bad'); }
  }
  function chipTap(m, b) {
    if (busy || S.done) return;
    if (S.mode === 'one') return oneTry(m, b);
    if (S.mode === 'build') return buildPut(m);
    return fixPut(m, b);
  }
  function winWord(from) {
    busy = true; GK.good(from); mithu('hop');
    S.tiles.classList.add('gk-hm-done');
    S.cap.insertBefore(el('strong', { class: 'gk-hm-big', text: S.word.w }), S.cap.firstChild);
    var mangos = S.treeBox.querySelectorAll('.gk-hm-mango');
    if (mangos[round]) mangos[round].classList.add('on', 'new');
    f.progress(round + 1, lv().rounds);
    f.say(S.word.w + ' (' + S.word.r + ') means ' + S.word.e + '. A new mango grows!', 'good');
    later(nextRound, 1500);
  }

  /* ---------- Flow ---------- */
  function playRound() {
    busy = false;
    if (f.level === 'build') buildRound(); else if (f.level === 'fix') fixRound(); else oneRound();
  }
  function nextRound() { round++; if (round >= lv().rounds) return end(); playRound(); }
  function end() {
    gen++; busy = false;
    var t = { a: 'The tree is full of mangoes!', b: 'Every sign in its place!', build: 'Word builder!', fix: 'Mithu says thank you!' }[f.level];
    var x = { a: 'You used the aa, i and ee signs to finish 10 words. Try the next level for u, oo, e and o.', b: 'You finished 9 words with signs above and below the letters.', build: 'You built 8 whole Hindi words, one sign at a time.', fix: 'You found and fixed 8 spelling mix-ups. That is real proofreading!' }[f.level];
    GK.finish(f, { title: t, text: x, sheet: root.dataset.sheet, onReplay: function () { start(f.level); } });
  }
  function start(key) { gen++; round = 0; S = {}; if (key) f.level = key; playRound(); }

  GK.solve = function () {
    if (busy || !S.word || S.done) return;
    if (S.mode === 'one') return oneTry(S.word.s[S.slot][1], S.tray.firstChild);
    if (S.mode === 'build') {
      for (var i = 0; i < S.cur.length; i++) if (S.cur[i] !== S.word.s[i][1]) { S.sel = i; buildPut(S.word.s[i][1]); return; }
      return checkBuild();
    }
    if (S.sel == null) return tileTap(S.bad);
    fixPut(S.word.s[S.bad][1], S.tray.firstChild);
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 10, onLevel: function (k) { start(k); } });
  start('a');
})();
