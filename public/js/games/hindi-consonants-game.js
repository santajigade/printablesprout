/* Gappu's Letter Pond: a Hindi consonants (vyanjan) game for ages 3 to 8.
   A picture floats in on a lily pad with its Hindi word missing the first letter.
   Drag or tap the right consonant to finish the word. Every word was checked in
   two sources during the run. Original art, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // w: word, r: romanized, e: English, s: first sound, p: picture
  var WORDS = [
    { w: 'कमल', r: 'kamal', e: 'lotus', s: 'ka', p: 'lotus' },
    { w: 'कबूतर', r: 'kabootar', e: 'pigeon', s: 'ka', p: 'pigeon' },
    { w: 'खरगोश', r: 'khargosh', e: 'rabbit', s: 'kha', p: 'rabbit' },
    { w: 'गमला', r: 'gamla', e: 'flowerpot', s: 'ga', p: 'pot' },
    { w: 'घर', r: 'ghar', e: 'house', s: 'gha', p: 'house' },
    { w: 'घड़ी', r: 'ghadi', e: 'clock', s: 'gha', p: 'clock' },
    { w: 'चम्मच', r: 'chammach', e: 'spoon', s: 'cha', p: 'spoon' },
    { w: 'जल', r: 'jal', e: 'water', s: 'ja', p: 'water' },
    { w: 'झरना', r: 'jharna', e: 'waterfall', s: 'jha', p: 'falls' },
    { w: 'टमाटर', r: 'tamatar', e: 'tomato', s: 'ta', p: 'tomato' },
    { w: 'डमरू', r: 'damru', e: 'small hand drum', s: 'da', p: 'damru' },
    { w: 'तरबूज', r: 'tarbooj', e: 'watermelon', s: 'ta (soft t)', p: 'melon' },
    { w: 'नल', r: 'nal', e: 'water tap', s: 'na', p: 'tap' },
    { w: 'पतंग', r: 'patang', e: 'kite', s: 'pa', p: 'kite' },
    { w: 'फल', r: 'phal', e: 'fruit', s: 'pha', p: 'fruit' },
    { w: 'बकरी', r: 'bakri', e: 'goat', s: 'ba', p: 'goat' },
    { w: 'भालू', r: 'bhalu', e: 'bear', s: 'bha', p: 'bear' },
    { w: 'मछली', r: 'machhli', e: 'fish', s: 'ma', p: 'fish' },
    { w: 'रस्सी', r: 'rassi', e: 'rope', s: 'ra', p: 'rope' },
    { w: 'लड्डू', r: 'laddu', e: 'laddoo sweets', s: 'la', p: 'laddu' },
  ];
  var TWINS = { 'क': ['फ', 'ब'], 'ख': ['ष', 'र'], 'ग': ['म', 'श'], 'घ': ['ध', 'छ'], 'च': ['ज', 'व'], 'ज': ['च', 'झ'], 'झ': ['ज', 'म'], 'ट': ['ढ', 'ठ'], 'ड': ['ङ', 'ठ'], 'त': ['न', 'ल'], 'न': ['त', 'म'], 'प': ['ष', 'फ'], 'फ': ['प', 'क'], 'ब': ['व', 'क'], 'भ': ['म', 'ग'], 'म': ['भ', 'स'], 'र': ['स', 'व'], 'ल': ['न', 'त'] };
  var LEVELS = [
    { key: 'ka', label: 'क to झ', from: 0, to: 9, rounds: 9, choices: 3 },
    { key: 'ta', label: 'ट to ल', from: 9, to: 20, rounds: 10, choices: 3 },
    { key: 'twins', label: 'Look-alike letters', from: 0, to: 20, rounds: 10, choices: 4 },
  ];
  var PADS = ['#7cc46a', '#5fb0a8', '#9bc95a', '#6bb88a'];

  var P = {
    lotus: '<ellipse cx="60" cy="96" rx="50" ry="12" fill="#5fae5a" stroke="#2f6a32" stroke-width="3"/><path d="M60 92 C40 90 30 70 36 56 C48 62 56 76 60 92Z M60 92 C80 90 90 70 84 56 C72 62 64 76 60 92Z" fill="#f59ac0" stroke="#b0436f" stroke-width="3" stroke-linejoin="round"/><path d="M60 92 C46 80 46 50 60 32 C74 50 74 80 60 92Z" fill="#f9b8d4" stroke="#b0436f" stroke-width="3" stroke-linejoin="round"/><path d="M60 92 C38 88 18 78 16 66 C34 64 50 76 60 92Z M60 92 C82 88 102 78 104 66 C86 64 70 76 60 92Z" fill="#ef7fae" stroke="#b0436f" stroke-width="3" stroke-linejoin="round"/>',
    pigeon: '<path d="M30 78 Q20 98 8 100 Q28 104 44 92Z" fill="#8a94a8" stroke="#4a5060" stroke-width="3" stroke-linejoin="round"/><ellipse cx="58" cy="76" rx="32" ry="22" fill="#b6bfd0" stroke="#4a5060" stroke-width="3"/><path d="M40 72 Q58 60 76 74 Q60 90 40 72Z" fill="#9aa4ba" stroke="#4a5060" stroke-width="2.5"/><circle cx="84" cy="50" r="16" fill="#b6bfd0" stroke="#4a5060" stroke-width="3"/><path d="M76 62 Q86 70 92 62" fill="#7ac0a0" stroke="none"/><path d="M99 48 L110 52 L99 56Z" fill="#f2a541" stroke="#a8621a" stroke-width="2" stroke-linejoin="round"/><circle cx="88" cy="46" r="3.5" fill="#222"/><path d="M52 96 V108 M64 96 V108" stroke="#e07a5a" stroke-width="4" stroke-linecap="round"/>',
    rabbit: '<ellipse cx="44" cy="30" rx="9" ry="26" fill="#fff" stroke="#6a6070" stroke-width="3" transform="rotate(-12 44 30)"/><ellipse cx="44" cy="32" rx="4" ry="18" fill="#f6b8c8" transform="rotate(-12 44 32)"/><ellipse cx="68" cy="30" rx="9" ry="26" fill="#fff" stroke="#6a6070" stroke-width="3" transform="rotate(12 68 30)"/><ellipse cx="68" cy="32" rx="4" ry="18" fill="#f6b8c8" transform="rotate(12 68 32)"/><ellipse cx="60" cy="90" rx="34" ry="24" fill="#fff" stroke="#6a6070" stroke-width="3"/><circle cx="58" cy="62" r="22" fill="#fff" stroke="#6a6070" stroke-width="3"/><circle cx="50" cy="58" r="3.5" fill="#222"/><circle cx="66" cy="58" r="3.5" fill="#222"/><path d="M55 67 L61 67 L58 71Z" fill="#f08aa8"/><path d="M58 71 Q54 76 50 74 M58 71 Q62 76 66 74" fill="none" stroke="#6a6070" stroke-width="2"/><circle cx="92" cy="92" r="8" fill="#fff" stroke="#6a6070" stroke-width="3"/>',
    pot: '<path d="M60 58 Q40 30 46 14 Q60 30 60 58Z M60 58 Q82 34 92 30 Q82 52 60 58Z M60 58 Q36 50 24 38 Q44 36 60 58Z" fill="#6cc04a" stroke="#2f6a32" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="26" r="10" fill="#f2c14e" stroke="#a8821a" stroke-width="3"/><circle cx="60" cy="26" r="4" fill="#c2541b"/><rect x="28" y="56" width="64" height="14" rx="4" fill="#d66a3c" stroke="#8a3a1a" stroke-width="3"/><path d="M34 70 H86 L78 108 H42Z" fill="#e0804a" stroke="#8a3a1a" stroke-width="3" stroke-linejoin="round"/><path d="M44 86 Q60 92 76 86" fill="none" stroke="#f2b07a" stroke-width="4" stroke-linecap="round"/>',
    house: '<path d="M14 58 L60 18 L106 58Z" fill="#e2574c" stroke="#8a2a22" stroke-width="3" stroke-linejoin="round"/><rect x="24" y="56" width="72" height="50" fill="#f7e0a8" stroke="#8a6a2a" stroke-width="3"/><rect x="52" y="74" width="18" height="32" rx="3" fill="#a8683a" stroke="#6a3a18" stroke-width="3"/><circle cx="66" cy="90" r="2" fill="#f2c14e"/><rect x="31" y="66" width="15" height="15" fill="#8fd0f0" stroke="#3a6a8a" stroke-width="3"/><rect x="76" y="66" width="14" height="15" fill="#8fd0f0" stroke="#3a6a8a" stroke-width="3"/><rect x="78" y="26" width="10" height="20" fill="#a8683a" stroke="#6a3a18" stroke-width="3"/><path d="M8 106 H112" stroke="#5fae5a" stroke-width="6" stroke-linecap="round"/>',
    clock: '<circle cx="60" cy="62" r="44" fill="#4fa3d1" stroke="#25607e" stroke-width="3"/><circle cx="60" cy="62" r="35" fill="#fff" stroke="#25607e" stroke-width="3"/><path d="M60 32 V38 M60 86 V92 M30 62 H36 M84 62 H90" stroke="#25607e" stroke-width="4" stroke-linecap="round"/><path d="M60 62 V42 M60 62 L76 70" stroke="#222" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="62" r="4" fill="#e2574c"/><path d="M40 104 L34 114 M80 104 L86 114" stroke="#25607e" stroke-width="5" stroke-linecap="round"/>',
    spoon: '<g transform="rotate(-35 60 60)"><ellipse cx="60" cy="32" rx="20" ry="26" fill="#d9e0ea" stroke="#5a6678" stroke-width="3"/><ellipse cx="54" cy="26" rx="6" ry="10" fill="#fff" opacity=".8"/><path d="M55 56 L53 112 Q60 118 67 112 L65 56Z" fill="#c8d0dc" stroke="#5a6678" stroke-width="3" stroke-linejoin="round"/></g>',
    water: '<path d="M60 10 C60 10 24 54 24 76 A36 36 0 0 0 96 76 C96 54 60 10 60 10Z" fill="#5ab4ea" stroke="#1f6a9a" stroke-width="3" stroke-linejoin="round"/><path d="M42 72 Q42 90 56 96" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/><circle cx="48" cy="62" r="4" fill="#fff" opacity=".8"/>',
    falls: '<path d="M6 30 Q20 14 40 22 L40 92 L6 92Z" fill="#8a8f9a" stroke="#4a4f5a" stroke-width="3" stroke-linejoin="round"/><path d="M80 22 Q100 12 114 28 V92 H80Z" fill="#8a8f9a" stroke="#4a4f5a" stroke-width="3" stroke-linejoin="round"/><path d="M38 22 H82 V96 H38Z" fill="#6cc4f0" stroke="#1f6a9a" stroke-width="3"/><path d="M48 26 V90 M60 24 V94 M72 26 V90" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="12 8"/><ellipse cx="60" cy="100" rx="52" ry="14" fill="#4aa8de" stroke="#1f6a9a" stroke-width="3"/><circle cx="40" cy="96" r="5" fill="#fff"/><circle cx="78" cy="98" r="6" fill="#fff"/><circle cx="60" cy="94" r="4" fill="#fff"/><path d="M8 24 Q14 12 26 14" fill="#6cc04a" stroke="#2f6a32" stroke-width="3"/>',
    tomato: '<circle cx="60" cy="66" r="40" fill="#e8453c" stroke="#8a1f1a" stroke-width="3"/><path d="M60 30 L52 20 L60 26 L66 16 L66 28 L80 24 L68 34 L78 40 L62 36 L50 42 L56 34 L42 30Z" fill="#4caf50" stroke="#2a6a2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 26 V12" stroke="#2a6a2a" stroke-width="4" stroke-linecap="round"/><ellipse cx="42" cy="56" rx="8" ry="12" fill="#fff" opacity=".35"/>',
    damru: '<path d="M30 20 H90 L64 60 L90 100 H30 L56 60Z" fill="#e8a04a" stroke="#7a4a1a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="60" cy="20" rx="30" ry="7" fill="#f7e0b0" stroke="#7a4a1a" stroke-width="3"/><ellipse cx="60" cy="100" rx="30" ry="7" fill="#f7e0b0" stroke="#7a4a1a" stroke-width="3"/><path d="M38 36 L82 36 M38 84 H82" stroke="#c2541b" stroke-width="3"/><rect x="52" y="54" width="16" height="12" rx="3" fill="#c2541b" stroke="#7a2a10" stroke-width="2.5"/><path d="M68 60 Q90 56 100 40 M52 60 Q30 64 22 80" fill="none" stroke="#7a4a1a" stroke-width="2.5"/><circle cx="101" cy="38" r="5" fill="#f2c14e" stroke="#7a4a1a" stroke-width="2"/><circle cx="21" cy="82" r="5" fill="#f2c14e" stroke="#7a4a1a" stroke-width="2"/>',
    melon: '<ellipse cx="50" cy="56" rx="40" ry="30" fill="#3f9a3a" stroke="#1f5a1f" stroke-width="3"/><path d="M22 40 Q30 56 22 74 M40 28 Q48 56 40 84 M60 27 Q66 56 60 85 M78 34 Q84 56 78 78" fill="none" stroke="#2a6a24" stroke-width="5"/><path d="M58 96 A34 34 0 0 1 114 96Z" fill="#ef4f5a" stroke="#1f5a1f" stroke-width="3" stroke-linejoin="round"/><path d="M58 96 H114" stroke="#7ac05a" stroke-width="5"/><path d="M76 86 l2 4 M86 80 l1 4 M96 84 l-1 4 M104 90 l-2 3" stroke="#222" stroke-width="3" stroke-linecap="round"/>',
    tap: '<rect x="10" y="26" width="16" height="30" rx="3" fill="#9aa6b4" stroke="#4a5462" stroke-width="3"/><path d="M26 34 H70 Q86 34 86 50 V60 H72 V50 Q72 48 70 48 H26Z" fill="#c8d0dc" stroke="#4a5462" stroke-width="3" stroke-linejoin="round"/><rect x="44" y="20" width="10" height="14" fill="#9aa6b4" stroke="#4a5462" stroke-width="3"/><rect x="34" y="14" width="30" height="8" rx="4" fill="#e2574c" stroke="#8a2a22" stroke-width="3"/><path d="M79 66 C79 66 70 78 70 84 A9 9 0 0 0 88 84 C88 78 79 66 79 66Z" fill="#5ab4ea" stroke="#1f6a9a" stroke-width="2.5"/><path d="M79 100 C79 100 74 107 74 110 A5 5 0 0 0 84 110 C84 107 79 100 79 100Z" fill="#5ab4ea" stroke="#1f6a9a" stroke-width="2"/>',
    kite: '<path d="M60 8 L96 46 L60 92 L24 46Z" fill="#f2c14e" stroke="#8a6a1a" stroke-width="3" stroke-linejoin="round"/><path d="M60 8 L60 92 M24 46 H96" stroke="#8a6a1a" stroke-width="2.5"/><path d="M60 8 L96 46 L60 46Z" fill="#e2574c"/><path d="M24 46 L60 92 L60 46Z" fill="#3d8fd1"/><path d="M60 8 L96 46 L60 92 L24 46Z" fill="none" stroke="#8a6a1a" stroke-width="3" stroke-linejoin="round"/><path d="M60 92 Q50 100 60 106 T62 118" fill="none" stroke="#6a4a2a" stroke-width="2.5"/><path d="M52 100 L60 104 L52 108Z M66 108 L58 112 L66 116Z" fill="#7bb661"/>',
    fruit: '<path d="M20 70 H100 Q96 104 60 106 Q24 104 20 70Z" fill="#c9883f" stroke="#7a4a1f" stroke-width="3" stroke-linejoin="round"/><circle cx="44" cy="58" r="16" fill="#e8453c" stroke="#8a1f1a" stroke-width="3"/><path d="M44 42 V36" stroke="#6a4a2a" stroke-width="3" stroke-linecap="round"/><path d="M58 64 Q66 30 96 34 Q78 44 74 66Z" fill="#f5d23c" stroke="#a88d1b" stroke-width="3" stroke-linejoin="round"/><circle cx="76" cy="64" r="7" fill="#8a4fb8" stroke="#4a2a68" stroke-width="2"/><circle cx="86" cy="62" r="7" fill="#8a4fb8" stroke="#4a2a68" stroke-width="2"/><circle cx="81" cy="54" r="7" fill="#8a4fb8" stroke="#4a2a68" stroke-width="2"/><path d="M28 84 Q60 92 92 84" fill="none" stroke="#a5672a" stroke-width="3"/>',
    goat: '<ellipse cx="54" cy="70" rx="34" ry="20" fill="#f4efe6" stroke="#6a6050" stroke-width="3"/><path d="M32 86 V108 M44 88 V108 M66 88 V108 M78 86 V108" stroke="#6a6050" stroke-width="5" stroke-linecap="round"/><path d="M20 64 Q14 58 18 52" fill="none" stroke="#6a6050" stroke-width="3"/><path d="M80 52 Q86 30 98 34 Q110 40 106 58 Q100 70 86 66Z" fill="#f4efe6" stroke="#6a6050" stroke-width="3" stroke-linejoin="round"/><path d="M88 36 Q84 20 92 14 M98 34 Q100 20 108 18" fill="none" stroke="#8a7050" stroke-width="4" stroke-linecap="round"/><path d="M82 42 Q70 40 72 48 Q78 50 84 46" fill="#e8d8c0" stroke="#6a6050" stroke-width="2.5"/><circle cx="98" cy="46" r="3" fill="#222"/><path d="M100 66 Q100 78 94 80 Q92 72 96 66" fill="#d8ccb6" stroke="#6a6050" stroke-width="2"/>',
    bear: '<circle cx="30" cy="30" r="14" fill="#9a6a42" stroke="#5a3a22" stroke-width="3"/><circle cx="30" cy="30" r="7" fill="#d8a878"/><circle cx="90" cy="30" r="14" fill="#9a6a42" stroke="#5a3a22" stroke-width="3"/><circle cx="90" cy="30" r="7" fill="#d8a878"/><circle cx="60" cy="64" r="42" fill="#a8774f" stroke="#5a3a22" stroke-width="3"/><ellipse cx="60" cy="80" rx="20" ry="15" fill="#e8c49a" stroke="#5a3a22" stroke-width="2.5"/><ellipse cx="60" cy="73" rx="7" ry="5" fill="#3a2418"/><path d="M60 78 V84 M52 88 Q60 94 68 88" fill="none" stroke="#3a2418" stroke-width="2.5" stroke-linecap="round"/><circle cx="44" cy="56" r="5" fill="#222"/><circle cx="76" cy="56" r="5" fill="#222"/><circle cx="45.5" cy="54.5" r="1.5" fill="#fff"/><circle cx="77.5" cy="54.5" r="1.5" fill="#fff"/>',
    fish: '<path d="M88 60 L114 38 L110 60 L114 82Z" fill="#f2a541" stroke="#a8621a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="56" cy="60" rx="40" ry="26" fill="#f58a3a" stroke="#a8521a" stroke-width="3"/><path d="M50 36 Q62 22 74 38Z M52 84 Q62 98 72 82Z" fill="#f2a541" stroke="#a8621a" stroke-width="3" stroke-linejoin="round"/><path d="M44 42 Q54 60 44 78 M60 40 Q70 60 60 80" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><circle cx="30" cy="54" r="6" fill="#fff" stroke="#a8521a" stroke-width="2"/><circle cx="29" cy="54" r="3" fill="#222"/><path d="M18 66 Q22 70 26 68" fill="none" stroke="#a8521a" stroke-width="2.5" stroke-linecap="round"/>',
    rope: '<g fill="none" stroke-linecap="round"><path d="M60 64 m-40 0 a40 30 0 1 0 80 0 a40 30 0 1 0 -80 0 M60 64 m-28 0 a28 20 0 1 0 56 0 a28 20 0 1 0 -56 0 M60 64 m-15 0 a15 10 0 1 0 30 0 a15 10 0 1 0 -30 0" stroke="#7a5228" stroke-width="12"/><path d="M60 64 m-40 0 a40 30 0 1 0 80 0 a40 30 0 1 0 -80 0 M60 64 m-28 0 a28 20 0 1 0 56 0 a28 20 0 1 0 -56 0 M60 64 m-15 0 a15 10 0 1 0 30 0 a15 10 0 1 0 -30 0" stroke="#d6a560" stroke-width="7" stroke-dasharray="6 4"/><path d="M100 64 Q110 90 92 110" stroke="#7a5228" stroke-width="12"/><path d="M100 64 Q110 90 92 110" stroke="#d6a560" stroke-width="7" stroke-dasharray="6 4"/></g>',
    laddu: '<ellipse cx="60" cy="98" rx="52" ry="12" fill="#d9e0ea" stroke="#5a6678" stroke-width="3"/><circle cx="38" cy="80" r="18" fill="#f2a032" stroke="#a8621a" stroke-width="3"/><circle cx="82" cy="80" r="18" fill="#f2a032" stroke="#a8621a" stroke-width="3"/><circle cx="60" cy="54" r="18" fill="#f5b240" stroke="#a8621a" stroke-width="3"/><g fill="#c2731a"><circle cx="32" cy="76" r="2"/><circle cx="42" cy="86" r="2"/><circle cx="44" cy="74" r="2"/><circle cx="78" cy="76" r="2"/><circle cx="88" cy="84" r="2"/><circle cx="84" cy="72" r="2"/><circle cx="54" cy="50" r="2"/><circle cx="64" cy="60" r="2"/><circle cx="66" cy="48" r="2"/></g><path d="M56 40 l2 -6 l3 6" fill="#7bb661"/>',
  };

  var f, L, deck, round, cur, done, busy = false, wrongs, slot, tiles, stage, card, wordEl, helpEl, gappu, garland, beads = [];

  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function first(w) { return w.charAt(0); }
  function rest(w) { return w.slice(1); }

  function gappuSvg() {
    return '<svg class="gk-hv-gappu" viewBox="0 0 170 150" role="img" aria-label="Gappu the baby elephant">' +
      '<g class="gk-hv-spray" fill="#7fd0ff"><circle cx="150" cy="18" r="6"/><circle cx="162" cy="34" r="5"/><circle cx="140" cy="6" r="4"/><circle cx="160" cy="8" r="4"/><circle cx="128" cy="14" r="5"/></g>' +
      '<ellipse cx="70" cy="104" rx="52" ry="36" fill="#9fb2c8" stroke="#4a5a70" stroke-width="3"/>' +
      '<path d="M36 128 V146 H54 V132 M86 132 V146 H104 V128" fill="#9fb2c8" stroke="#4a5a70" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M18 100 Q4 104 8 116" fill="none" stroke="#4a5a70" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="gk-hv-ear"><path d="M78 48 Q46 30 40 64 Q42 94 76 88Z" fill="#b8c8da" stroke="#4a5a70" stroke-width="3" stroke-linejoin="round"/><path d="M70 56 Q52 50 50 66 Q52 82 70 80Z" fill="#f2c4d0"/></g>' +
      '<circle cx="102" cy="66" r="34" fill="#a8bad0" stroke="#4a5a70" stroke-width="3"/>' +
      '<g class="gk-hv-trunk"><path d="M128 76 Q144 82 146 64 Q148 40 140 26" fill="none" stroke="#4a5a70" stroke-width="17" stroke-linecap="round"/><path d="M128 76 Q144 82 146 64 Q148 40 140 26" fill="none" stroke="#a8bad0" stroke-width="11" stroke-linecap="round"/></g>' +
      '<g class="gk-hv-eye"><circle cx="112" cy="58" r="6" fill="#222"/><circle cx="114" cy="56" r="2" fill="#fff"/></g>' +
      '<path d="M104 80 Q112 88 122 82" fill="none" stroke="#4a5a70" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="96" cy="76" r="6" fill="#f2a8b8" opacity=".7"/>' +
      '<path d="M84 34 Q96 22 108 32" fill="#f2c14e" stroke="#a8821a" stroke-width="2.5"/>' +
      '</svg>';
  }

  function buildLevel() {
    L = lv(); round = 0; done = 0; beads = [];
    var pool = WORDS.slice(L.from, L.to);
    deck = GK.shuffle(pool).slice(0, L.rounds);
    while (deck.length < L.rounds) deck.push(GK.pick(pool));
    f.area.innerHTML = '';
    garland = GK.el('div', { class: 'gk-hv-garland', 'aria-label': 'Letters found' });
    for (var i = 0; i < L.rounds; i++) garland.appendChild(GK.el('span', { class: 'gk-hv-bead' }));
    f.area.appendChild(garland);
    stage = GK.el('div', { class: 'gk-hv-world' });
    stage.innerHTML = '<svg class="gk-hv-bg" viewBox="0 0 800 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="800" height="380" fill="#ffe8c4"/><circle cx="660" cy="70" r="40" fill="#ffd36b"/>' +
      '<path d="M0 170 Q120 120 240 160 T480 150 T800 150 V380 H0Z" fill="#a8d88a"/>' +
      '<path d="M0 220 Q200 190 400 214 T800 206 V380 H0Z" fill="#7cc4e8"/>' +
      '<path d="M40 250 q40 -10 80 0 M520 300 q50 -10 100 0 M300 340 q40 -8 80 0" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>' +
      '<ellipse cx="90" cy="330" rx="50" ry="12" fill="#5fae5a"/><ellipse cx="720" cy="300" rx="44" ry="11" fill="#5fae5a"/>' +
      '<path d="M720 296 c-10 -14 -4 -26 0 -30 c4 4 10 16 0 30z" fill="#f59ac0"/>' +
      '<path d="M20 170 q10 -40 24 0 M60 160 q8 -30 18 0 M770 150 q10 -40 22 0" fill="#5fae5a"/></svg>';
    var g = GK.el('div', { class: 'gk-hv-gbox' }); g.innerHTML = gappuSvg(); gappu = g.firstChild; stage.appendChild(g);
    card = GK.el('div', { class: 'gk-hv-card' });
    stage.appendChild(card);
    var line = GK.el('div', { class: 'gk-hv-line' });
    slot = GK.el('span', { class: 'gk-hv-slot', 'aria-label': 'Missing first letter' });
    wordEl = GK.el('span', { class: 'gk-hv-rest', lang: 'hi' });
    line.appendChild(slot); line.appendChild(wordEl);
    stage.appendChild(line);
    helpEl = GK.el('p', { class: 'gk-hv-help' });
    stage.appendChild(helpEl);
    f.area.appendChild(stage);
    tiles = GK.el('div', { class: 'gk-hv-tiles', role: 'group', 'aria-label': 'Letter lily pads' });
    f.area.appendChild(tiles);
    f.progress(0, L.rounds);
    next();
  }

  function next() {
    if (round >= L.rounds) { end(); return; }
    cur = deck[round]; wrongs = 0;
    var ans = first(cur.w), opts = [ans];
    if (L.key === 'twins') {
      (TWINS[ans] || []).forEach(function (t) { if (opts.indexOf(t) < 0) opts.push(t); });
    }
    var pool = GK.shuffle(WORDS.slice(L.from, L.to).map(function (x) { return first(x.w); }));
    for (var i = 0; i < pool.length && opts.length < L.choices; i++) if (opts.indexOf(pool[i]) < 0) opts.push(pool[i]);
    opts = GK.shuffle(opts.slice(0, L.choices));
    card.innerHTML = '<svg viewBox="0 0 120 120" role="img" aria-label="' + cur.e + '">' + P[cur.p] + '</svg>';
    card.classList.remove('in', 'yay'); void card.offsetWidth; card.classList.add('in');
    slot.textContent = ''; slot.className = 'gk-hv-slot';
    wordEl.textContent = rest(cur.w);
    wordEl.classList.remove('whole');
    helpEl.textContent = 'For grown-ups: ' + cur.w + ' (' + cur.r + ') means ' + cur.e + '.';
    tiles.innerHTML = '';
    opts.forEach(function (o, k) {
      var b = GK.el('button', { type: 'button', class: 'gk-hv-tile', lang: 'hi', 'aria-label': 'Letter ' + o, text: o });
      b.style.setProperty('--pad', PADS[k % PADS.length]);
      b.dataset.l = o;
      dragify(b);
      tiles.appendChild(b);
    });
    f.say(round === 0 ? 'Say the word for the picture. Drag the letter it starts with into the box, or just tap it.' : 'What does the ' + cur.e + ' start with? Say it slowly.');
  }

  function dragify(b) {
    var sx, sy, drag = false, id = null;
    b.addEventListener('pointerdown', function (e) {
      if (busy) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; drag = false;
      try { b.setPointerCapture(id); } catch (x) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (id !== e.pointerId) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!drag && Math.abs(dx) + Math.abs(dy) > 8) { drag = true; b.classList.add('drag'); GK.sfx.tap(); }
      if (drag) {
        b.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.08)';
        var r = slot.getBoundingClientRect(), over = e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30;
        slot.classList.toggle('hover', over);
      }
    });
    function up(e) {
      if (id !== e.pointerId) return;
      id = null;
      var r = slot.getBoundingClientRect(), over = e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30;
      slot.classList.remove('hover');
      b.classList.remove('drag');
      if (drag) { b.dataset.dragged = '1'; if (over) choose(b); else { b.style.transform = ''; } }
    }
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', function (e) { if (id === e.pointerId) { id = null; b.classList.remove('drag'); b.style.transform = ''; } });
    b.addEventListener('click', function () {
      if (b.dataset.dragged) { delete b.dataset.dragged; return; }
      choose(b);
    });
  }

  function choose(b) {
    if (busy) return;
    var ans = first(cur.w);
    if (b.dataset.l === ans) { right(b); return; }
    wrongs++;
    GK.bad(); GK.flash(b, false);
    b.style.transform = '';
    gappu.classList.remove('hmm'); void gappu.getBBox(); gappu.classList.add('hmm');
    var tip = 'That is ' + b.dataset.l + '. Say ' + cur.w + ' slowly. It starts with the sound "' + cur.s + '".';
    if (wrongs >= 2) {
      tiles.querySelectorAll('.gk-hv-tile').forEach(function (t) { if (t.dataset.l === ans) t.classList.add('glow'); });
      tip = 'Look for the glowing lily pad. ' + cur.w + ' starts with ' + ans + '.';
    }
    f.say(tip, 'bad');
  }

  function right(b) {
    busy = true;
    var r1 = b.getBoundingClientRect(), r2 = slot.getBoundingClientRect();
    if (!REDUCED) {
      var cur0 = b.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/), ox = cur0 ? +cur0[1] : 0, oy = cur0 ? +cur0[2] : 0;
      b.style.transition = 'transform .3s ease-in, opacity .3s';
      b.style.transform = 'translate(' + (ox + r2.left + r2.width / 2 - r1.left - r1.width / 2) + 'px,' + (oy + r2.top + r2.height / 2 - r1.top - r1.height / 2) + 'px) scale(.8)';
      b.style.opacity = '0';
    } else b.style.visibility = 'hidden';
    GK.good(slot);
    setTimeout(function () {
      slot.textContent = ''; slot.classList.add('filled');
      wordEl.textContent = cur.w; wordEl.classList.add('whole');
      card.classList.add('yay');
      gappu.classList.remove('yay'); void gappu.getBBox(); gappu.classList.add('yay');
      var bead = garland.children[round];
      if (bead) { bead.textContent = first(cur.w); bead.setAttribute('lang', 'hi'); bead.classList.add('on'); }
      round++; done++;
      f.progress(done, L.rounds);
      GK.sfx.count(done + 4);
      f.say(cur.w + '! ' + first(cur.w) + ' for ' + cur.e + '. Gappu adds a flower to his garland.', 'good');
    }, REDUCED ? 50 : 300);
    setTimeout(function () { busy = false; next(); }, REDUCED ? 1200 : 2000);
  }

  function end() {
    var found = [];
    deck.forEach(function (d) { var c = first(d.w); if (found.indexOf(c) < 0) found.push(c); });
    GK.finish(f, {
      title: 'Gappu has a flower garland!',
      text: 'You found ' + L.rounds + ' first letters: ' + found.join(' ') + '. ' + (L.key !== 'twins' ? 'Try the next level for more letters.' : 'You spotted the look-alike letters too!'),
      sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again',
    });
  }

  GK.solve = function () {
    if (busy || !tiles || !document.body.contains(tiles)) return;
    var ans = first(cur.w), t = null;
    tiles.querySelectorAll('.gk-hv-tile').forEach(function (x) { if (x.dataset.l === ans) t = x; });
    if (t) choose(t);
  };

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 10, onLevel: buildLevel });
  buildLevel();
})();
