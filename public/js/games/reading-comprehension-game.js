/* Juno's Clue Reader Detective Agency (reading comprehension game, ages 9 to 10).
   Juno the fox detective has three cases. Each case is a short original
   mystery in 4 parts. In every part the child taps the exact sentence that
   answers a clue question (finding text evidence); the clue card flies to the
   cork board. Then the child solves the case by dragging answer cards into
   the WHO, WHERE and WHY slots. Case 3 also asks which clue on the board
   proves each answer. Original stories and art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'c1', label: '1 The Missing Kite' },
    { key: 'c2', label: '2 The Vanishing Tomatoes' },
    { key: 'c3', label: '3 The Mystery Frog' },
  ];
  function P(title, sents, qs) { return { title: title, sents: sents, qs: qs }; }
  function Q(q, a, clue, hint) { return { q: q, a: a, clue: clue, hint: hint }; }
  var CASES = {
    c1: {
      title: 'The Case of the Missing Kite', color: '#2a7de1',
      parts: [
        P('The empty porch', [
          'On Saturday morning, Nora ran outside to fly her blue kite.',
          'But the kite was gone!',
          'She had left it on the back porch on Friday after school.',
          'Now the porch had only a soccer ball and a pair of rain boots.',
          'Juno the fox opened her notebook. "Every mystery leaves clues," she said.'],
          [Q('Find the clue: where was the kite last seen?', 2, 'Kite left on the back porch on Friday', 'Look for a sentence that names a place and a day.'),
           Q('Find the clue: when did Nora find out the kite was missing?', 0, 'Kite missing on Saturday morning', 'Look for the sentence that tells when Nora ran outside.')]),
        P('Strange marks', [
          'Juno looked closely at the porch steps.',
          'A short piece of blue kite string was caught on a rusty nail.',
          'Next to the steps were small, muddy footprints.',
          'They looked like the sneakers of a young child.',
          'The footprints went across the wet grass toward the red shed.'],
          [Q('Find the clue that shows the kite string broke.', 1, 'Blue string snagged on a nail', 'Which sentence talks about the string?'),
           Q('Find the clue that shows where the footprints went.', 4, 'Small footprints lead to the red shed', 'Look for a word that tells a direction, like "toward".')]),
        P('Inside the red shed', [
          'Nora pulled open the red shed door.',
          'The shed was Grandpa\'s workshop, full of glue, tape and string.',
          'Grandpa was not there, because he had walked to the store.',
          'On the workbench sat a spool of new blue string.',
          'Beside it was a note in big, wobbly letters: "SHHH! SURPRISE!"'],
          [Q('Find the clue that tells what is kept in the shed.', 1, 'The shed is a workshop full of string', 'Which sentence lists things inside the shed?'),
           Q('Find the clue that shows someone is planning a surprise.', 4, 'A secret note: SHHH! SURPRISE!', 'Look for something written down.')]),
        P('The surprise', [
          'Just then, Nora\'s little brother Sam ran in, with Grandpa right behind him.',
          'Sam\'s sneakers were covered in mud.',
          'He was holding the blue kite with a long, new string.',
          '"The old string snapped on the nail," Sam said. "I wanted to fix it before you woke up."',
          'Nora hugged Sam, and they flew the kite together all afternoon.'],
          [Q('Find the clue that shows who made the muddy footprints.', 1, 'Sam has muddy sneakers', 'The footprints were muddy. Who has muddy shoes?'),
           Q('Find the clue that tells why Sam took the kite.', 3, 'Sam wanted to fix the snapped string', 'Look for what Sam says.')]),
      ],
      finals: [
        { tag: 'WHO', q: 'Who took the kite?', opts: ['Sam, Nora\'s little brother', 'Grandpa', 'A hungry goat', 'Nora\'s friend Ava'], hint: 'Whose shoes matched the small, muddy footprints?' },
        { tag: 'WHERE', q: 'Where did the kite go?', opts: ['Grandpa\'s workshop in the red shed', 'Up into a tall tree', 'To the beach'], hint: 'Follow the footprints on your clue board.' },
        { tag: 'WHY', q: 'Why was it taken?', opts: ['To fix the broken string as a surprise', 'To fly it at the park', 'To hide it as a joke'], hint: 'Look at the note and at what Sam said.' },
      ],
      wrap: 'Sam borrowed the kite to fix its string as a surprise. Nobody was in trouble, and the kite flew higher than ever.',
    },
    c2: {
      title: 'The Case of the Vanishing Tomatoes', color: '#e0443a',
      parts: [
        P('Fewer tomatoes', [
          'Room 12 grows tomatoes in a garden box by the playground fence.',
          'On Monday, the class counted nine red tomatoes on the plant.',
          'On Tuesday morning, they counted only six.',
          'Every missing tomato had hung near the very top of the plant.',
          'Ms. Patel asked Juno the fox to help the class crack the case.'],
          [Q('Which clue helps you work out that three tomatoes went missing?', 2, 'Only 6 tomatoes on Tuesday (9 on Monday)', 'You need a number to compare with nine.'),
           Q('Which clue tells where on the plant the tomatoes went missing?', 3, 'The missing tomatoes grew at the top', 'Look for a sentence about a part of the plant.')]),
        P('No footprints', [
          'Juno checked the soft dirt around the garden box.',
          'There were no footprints or paw prints anywhere.',
          'On the fence post sat a half eaten tomato.',
          'It had small, pointy holes, as if something had poked it again and again.',
          'A tiny brown feather was stuck to the tomato skin.'],
          [Q('Which clue suggests the tomato taker did not walk to the plant?', 1, 'No footprints in the soft dirt', 'If something walked on soft dirt, what would it leave behind?'),
           Q('Which clue shows the taker poked the tomato instead of chewing it?', 3, 'Tomato has small, pointy holes', 'Look for words that describe the marks on the tomato.')]),
        P('The suspects', [
          'The class made a list of suspects.',
          'Biscuit, the class rabbit, had stayed in her cage inside the classroom all night.',
          'Mr. Green, the school gardener, had been away visiting his sister all week.',
          'A family of little brown birds had built a nest in the oak tree above the fence.',
          'All day long, the birds flew down to the playground and back up again.'],
          [Q('Which clue shows that Biscuit could not have taken the tomatoes?', 1, 'Biscuit was in her cage all night', 'Where was Biscuit at night?'),
           Q('Which clue tells who lives right above the garden?', 3, 'Brown birds nest in the tree above the fence', 'Look for a home near the fence.')]),
        P('The stakeout', [
          'On Wednesday, the class watched quietly from the window.',
          'Something small and brown swooped down and landed on top of the tomato plant.',
          'A moment later it was gone, and so was a bite of red tomato.',
          'The reddest, ripest tomatoes were always the first to vanish.',
          '"Bright red is easy to spot from up high," Juno said with a smile.'],
          [Q('Which clue shows the taker can fly?', 1, 'Something small swooped down', 'Find a word that describes moving through the air.'),
           Q('Which clue explains which tomatoes were taken first?', 3, 'The reddest tomatoes vanish first', 'Which tomatoes disappeared before the others?')]),
      ],
      finals: [
        { tag: 'WHO', q: 'Who took the tomatoes?', opts: ['The little brown birds', 'Biscuit the rabbit', 'Mr. Green the gardener', 'A kid from Room 12'], hint: 'The taker left a feather and no footprints, and it can fly.' },
        { tag: 'WHERE', q: 'Where did the taker come from?', opts: ['The nest in the oak tree', 'The classroom cage', 'Mr. Green\'s house'], hint: 'Who lives right above the fence?' },
        { tag: 'WHY', q: 'Why were the top tomatoes taken first?', opts: ['They were the reddest and easy to see from above', 'They were the smallest ones', 'The birds wanted to plant the seeds'], hint: 'Think about where the birds fly and which color is easy to spot.' },
      ],
      wrap: 'The birds were the tomato takers. Room 12 planted a second tomato plant by the oak tree, just for them.',
    },
    c3: {
      title: 'The Case of the Mystery Frog', color: '#2f9b4a', proof: true,
      parts: [
        P('A frog appears', [
          'On Thursday morning, a tiny green frog appeared in the corner of the library mural.',
          'The library closes at six o\'clock, and Mr. Hale, the librarian, locks the door himself.',
          'The frog was not on the wall when the art club left at five.',
          'At eight the next morning, the paint on the frog was still a little wet.',
          'Juno tapped her notebook. "This frog has a story," she said.'],
          [Q('Which clue shows the frog was painted after five o\'clock?', 2, 'No frog when the art club left at 5', 'Look for a time when the wall had no frog yet.'),
           Q('Which clue shows the paint was fresh?', 3, 'Paint still wet at 8 the next morning', 'How did the paint feel the next morning?')]),
        P('Two suspects', [
          'Rosa from the art club carries a jar of green paint in her backpack.',
          'But Rosa left at five to go to her cousin\'s wedding, where she danced until ten.',
          'Theo loves frogs and draws them on everything he owns.',
          'But Theo was home sick on Wednesday and never came to the library.',
          'Under the mural, Juno found a small paintbrush with a gold star on the handle.'],
          [Q('Which clue shows Rosa could not have painted the frog?', 1, 'Rosa was at a wedding until 10', 'Green paint is a clue, but where was Rosa that night?'),
           Q('Which clue is something the painter left behind?', 4, 'A gold star brush under the mural', 'Look for an object found near the wall.')]),
        P('The gold star', [
          'Juno asked Ms. Kay, the art teacher, about the gold star brush.',
          '"Every library helper got one at the summer party," she said.',
          'The library helpers are Mr. Hale and a teenager named Grace.',
          'On Wednesday, Grace\'s soccer game ended at seven, after the library was locked.',
          'Only Mr. Hale has a key to the library.'],
          [Q('Which clue rules out Grace?', 3, 'Grace played soccer until 7, after lockup', 'The library locks at six. When was Grace free?'),
           Q('Which clue shows who could get inside at night?', 4, 'Only Mr. Hale has a key', 'How could someone get through a locked door?')]),
        P('The circled date', [
          'Juno showed Mr. Hale the gold star brush, and his ears turned pink.',
          'On his desk was a calendar with Friday circled in green.',
          'Next to the circle he had written: "Library turns 50! Hide frogs for readers to find."',
          'Juno looked up and spotted a second tiny frog painted above the door.',
          '"You found my secret," said Mr. Hale with a grin.'],
          [Q('Which clue tells why the frog was painted?', 2, 'Note: Library turns 50, hide frogs', 'Look for words Mr. Hale wrote down.'),
           Q('Which clue shows there may be more frogs to find?', 3, 'A second frog above the door', 'Did Juno see any other frogs?')]),
      ],
      finals: [
        { tag: 'WHO', q: 'Who painted the frog?', opts: ['Mr. Hale, the librarian', 'Rosa from the art club', 'Theo, who loves frogs', 'Grace, the teen helper'], hint: 'The painter got inside a locked library at night.', proof: 5, proofHint: 'Which clue shows that only one person could get in?' },
        { tag: 'WHY', q: 'Why did he paint it?', opts: ['For a library birthday frog hunt', 'To cover a crack in the wall', 'Because Rosa asked him to'], hint: 'Read the note on the calendar again.', proof: 6, proofHint: 'Find the clue with words Mr. Hale wrote.' },
        { tag: 'NEXT', q: 'What will readers do on Friday?', opts: ['Hunt for hidden frogs', 'Paint the whole mural green', 'Help move the library'], hint: 'Juno found one more frog. What does that tell you?', proof: 7, proofHint: 'Which clue shows there is more than one frog?' },
      ],
      wrap: 'Mr. Hale painted the frogs for the library\'s 50th birthday. On Friday, readers hunted all over the library for tiny green frogs.',
    },
  };

  var f, cs, part, qi, phase, fi, step, busy, timers = [], sc = {}, clues = [], done, total, idleT;
  function later(fn, ms) { var t = setTimeout(fn, REDUCED ? Math.min(ms, 250) : ms); timers.push(t); return t; }
  function clear() { timers.forEach(clearTimeout); timers = []; clearTimeout(idleT); }

  var FOX = '<svg viewBox="0 0 120 130" aria-hidden="true"><g class="gk-cr-tail"><path d="M88 112 Q118 100 112 70 Q104 92 84 96Z" fill="#f07a2a" stroke="#9a4310" stroke-width="3" stroke-linejoin="round"/><path d="M112 70 Q114 80 106 86 Q104 76 112 70Z" fill="#fff"/></g>' +
    '<path d="M34 128 Q30 86 60 82 Q90 86 86 128Z" fill="#3a6f9e" stroke="#1f3f5e" stroke-width="3"/><path d="M52 84 L60 104 L68 84" fill="#fff" stroke="#1f3f5e" stroke-width="2"/>' +
    '<g class="gk-cr-head"><path d="M24 22 L38 50 L22 54Z M96 22 L82 50 L98 54Z" fill="#f07a2a" stroke="#9a4310" stroke-width="3" stroke-linejoin="round"/><path d="M28 32 L34 48 L26 50Z M92 32 L86 48 L94 50Z" fill="#ffd9c0"/>' +
    '<path d="M22 50 Q20 30 60 28 Q100 30 98 50 Q96 74 60 88 Q24 74 22 50Z" fill="#f07a2a" stroke="#9a4310" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M30 60 Q44 62 60 88 Q76 62 90 60 Q86 76 60 88 Q34 76 30 60Z" fill="#fff"/>' +
    '<path d="M30 30 Q60 6 90 30 L92 36 Q60 26 28 36Z" fill="#2f9b6e" stroke="#1a5a3e" stroke-width="3" stroke-linejoin="round"/><path d="M86 34 Q104 34 104 42 Q96 40 86 40Z" fill="#2f9b6e" stroke="#1a5a3e" stroke-width="2.5"/>' +
    '<g class="gk-cr-eyes"><ellipse cx="45" cy="54" rx="5" ry="6" fill="#222"/><ellipse cx="75" cy="54" rx="5" ry="6" fill="#222"/><circle cx="47" cy="52" r="1.8" fill="#fff"/><circle cx="77" cy="52" r="1.8" fill="#fff"/></g>' +
    '<ellipse cx="60" cy="74" rx="6" ry="4.5" fill="#222"/><path d="M53 80 Q60 85 67 80" fill="none" stroke="#222" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="34" cy="66" r="4" fill="#ff9aa8" opacity=".6"/><circle cx="86" cy="66" r="4" fill="#ff9aa8" opacity=".6"/></g>' +
    '<g class="gk-cr-glass"><path d="M18 120 L32 100" stroke="#6b4423" stroke-width="7" stroke-linecap="round"/><circle cx="38" cy="92" r="13" fill="#d9f2ff" fill-opacity=".7" stroke="#555" stroke-width="4"/><path d="M32 86 Q36 83 40 84" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></svg>';

  function start(level) {
    clear(); busy = false;
    cs = CASES[level]; part = 0; qi = 0; phase = 'read'; fi = 0; step = 'answer'; clues = []; done = 0;
    total = 8 + cs.finals.length * (cs.proof ? 2 : 1);
    build();
    loadPart(true);
  }

  function build() {
    f.area.innerHTML = '';
    var w = GK.el('div', { class: 'gk-cr-scene' });
    w.style.setProperty('--cr', cs.color);
    var top = GK.el('div', { class: 'gk-cr-top' });
    sc.fox = GK.el('div', { class: 'gk-cr-fox', html: FOX });
    sc.bub = GK.el('div', { class: 'gk-cr-bub' });
    top.appendChild(sc.fox); top.appendChild(sc.bub);
    var desk = GK.el('div', { class: 'gk-cr-desk' });
    sc.file = GK.el('div', { class: 'gk-cr-file' });
    var board = GK.el('div', { class: 'gk-cr-board' });
    board.appendChild(GK.el('h3', { class: 'gk-cr-bh', text: 'Clue board' }));
    sc.cards = GK.el('div', { class: 'gk-cr-cards' });
    sc.slots = [];
    for (var i = 0; i < 8; i++) {
      var c = GK.el('button', { type: 'button', class: 'gk-cr-card empty', disabled: 'disabled', 'aria-label': 'Empty clue spot' });
      c.style.setProperty('--tilt', ((i * 37) % 7 - 3) + 'deg');
      (function (n) { c.addEventListener('click', function () { pickProof(n); }); })(i);
      sc.cards.appendChild(c); sc.slots.push(c);
    }
    board.appendChild(sc.cards);
    desk.appendChild(sc.file); desk.appendChild(board);
    w.appendChild(top); w.appendChild(desk);
    f.area.appendChild(w);
    sc.scene = w;
  }

  function mood(m) {
    sc.fox.classList.remove('yay', 'hmm'); void sc.fox.offsetWidth;
    if (m) sc.fox.classList.add(m);
    clearTimeout(idleT);
    idleT = setTimeout(function () { sc.fox.classList.add('idle'); }, 15000);
    sc.fox.classList.remove('idle');
  }

  function bubble(title, q) { sc.bub.innerHTML = '<span class="gk-cr-case">' + title + '</span><b>' + q + '</b>'; }

  function loadPart(first) {
    var p = cs.parts[part];
    sc.file.innerHTML = '';
    sc.file.className = 'gk-cr-file' + (first || REDUCED ? '' : ' flip');
    sc.file.appendChild(GK.el('div', { class: 'gk-cr-clip', 'aria-hidden': 'true' }));
    sc.file.appendChild(GK.el('p', { class: 'gk-cr-pn', text: 'Part ' + (part + 1) + ' of 4' }));
    sc.file.appendChild(GK.el('h3', { class: 'gk-cr-ph', text: p.title }));
    var txt = GK.el('div', { class: 'gk-cr-text' });
    sc.sents = p.sents.map(function (s, i) {
      var b = GK.el('button', { type: 'button', class: 'gk-cr-sent', text: s });
      b.addEventListener('click', function () { pickSent(i); });
      txt.appendChild(b); txt.appendChild(document.createTextNode(' '));
      return b;
    });
    sc.file.appendChild(txt);
    if (!first) GK.sfx.flip();
    askQ();
  }

  function askQ() {
    var q = cs.parts[part].qs[qi];
    bubble(cs.title, q.q);
    f.progress(done, total);
    f.say(qi === 0 && part === 0 ? 'Read the case file, then tap the sentence that answers Juno\'s question.' : 'Clue ' + (part * 2 + qi + 1) + ' of 8. Tap the sentence that answers the question.');
    mood();
    busy = false;
  }

  function pickSent(i) {
    if (busy || phase !== 'read') return;
    var q = cs.parts[part].qs[qi], b = sc.sents[i];
    if (i !== q.a) {
      GK.flash(b, false); GK.bad(); mood('hmm');
      f.say('Hmm, that sentence does not answer it. ' + q.hint, 'no');
      return;
    }
    busy = true;
    b.classList.add('found');
    GK.good(b); mood('yay');
    var n = part * 2 + qi;
    clues.push(q.clue);
    fly(b, sc.slots[n], function () { fillCard(n, q.clue); });
    done++; f.progress(done, total);
    f.say('Good detective work! Clue added: ' + q.clue + '.', 'ok');
    later(function () {
      qi++;
      if (qi < 2) { askQ(); return; }
      qi = 0; part++;
      if (part < 4) loadPart(); else startSolve();
    }, 1700);
  }

  function fly(from, to, cb) {
    if (REDUCED || !from.getBoundingClientRect) { cb(); return; }
    var a = from.getBoundingClientRect(), z = to.getBoundingClientRect();
    var d = GK.el('div', { class: 'gk-cr-fly', 'aria-hidden': 'true', html: '🔍' });
    d.style.left = (a.left + a.width / 2 - 22) + 'px'; d.style.top = (a.top + a.height / 2 - 22) + 'px';
    document.body.appendChild(d);
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      d.style.transform = 'translate(' + (z.left + z.width / 2 - a.left - a.width / 2) + 'px,' + (z.top + z.height / 2 - a.top - a.height / 2) + 'px) scale(.6) rotate(20deg)';
    }); });
    later(function () { d.remove(); cb(); }, 650);
  }

  function fillCard(n, text) {
    var c = sc.slots[n];
    c.className = 'gk-cr-card new';
    c.innerHTML = '<span class="gk-cr-pin" aria-hidden="true"></span><span class="gk-cr-num">' + (n + 1) + '</span> ' + text;
    c.setAttribute('aria-label', 'Clue ' + (n + 1) + ': ' + text);
    GK.sfx.pop();
  }

  function startSolve() {
    phase = 'solve'; fi = 0; step = 'answer';
    sc.file.className = 'gk-cr-file solve' + (REDUCED ? '' : ' flip');
    sc.file.innerHTML = '';
    sc.file.appendChild(GK.el('div', { class: 'gk-cr-clip', 'aria-hidden': 'true' }));
    sc.file.appendChild(GK.el('h3', { class: 'gk-cr-ph', text: 'Solve the case' }));
    sc.fslots = cs.finals.map(function (fq) {
      var s = GK.el('div', { class: 'gk-cr-slot' }, [
        GK.el('span', { class: 'gk-cr-tag', text: fq.tag }),
        GK.el('span', { class: 'gk-cr-sq', text: fq.q }),
        GK.el('span', { class: 'gk-cr-drop', text: '?' }),
      ]);
      sc.file.appendChild(s);
      return s;
    });
    sc.tray = GK.el('div', { class: 'gk-cr-tray' });
    sc.file.appendChild(sc.tray);
    GK.sfx.flip();
    askFinal();
  }

  function askFinal() {
    var fq = cs.finals[fi];
    sc.fslots.forEach(function (s, i) { s.classList.toggle('on', i === fi); });
    sc.tray.innerHTML = '';
    f.progress(done, total);
    mood(); busy = false;
    if (step === 'answer') {
      bubble('Solve the case', fq.q);
      f.say('Use your clue board. Drag the right card into the ' + fq.tag + ' slot, or tap it.');
      GK.shuffle(fq.opts.map(function (o, i) { return { o: o, i: i }; })).forEach(function (x) {
        var b = GK.el('button', { type: 'button', class: 'gk-cr-opt', text: x.o });
        b.__i = x.i;
        dragify(b, function () { pickOpt(b); });
        sc.tray.appendChild(b);
      });
      setProofMode(false);
    } else {
      bubble('Prove it!', 'Which clue on the board proves "' + fq.opts[0] + '"?');
      f.say('Tap the clue card on the board that proves your answer.');
      sc.tray.appendChild(GK.el('p', { class: 'gk-cr-trayhint', text: 'Tap a clue card on the board ' + (window.innerWidth < 700 ? 'below' : 'to the right') + '.' }));
      setProofMode(true);
    }
  }

  function setProofMode(on) {
    sc.slots.forEach(function (c) { c.disabled = !on; c.classList.toggle('pick', on); });
  }

  function dragify(b, onPick) {
    var sx, sy, drag = false, moved = false;
    b.addEventListener('pointerdown', function (e) {
      if (busy) return;
      sx = e.clientX; sy = e.clientY; drag = true; moved = false;
      try { b.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    });
    b.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) > 10) { moved = true; b.classList.add('dragging'); }
      if (moved) b.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(-3deg)';
    });
    function up(e) {
      if (!drag) return; drag = false;
      if (!moved) return;
      b.classList.remove('dragging'); b.style.transform = '';
      b.__skip = Date.now();
      var z = sc.fslots[fi].getBoundingClientRect();
      if (e.clientX >= z.left - 20 && e.clientX <= z.right + 20 && e.clientY >= z.top - 30 && e.clientY <= z.bottom + 30) onPick();
      else { GK.sfx.tap(); f.say('Drop the card on the glowing ' + cs.finals[fi].tag + ' slot.'); }
    }
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', function () { drag = false; b.classList.remove('dragging'); b.style.transform = ''; });
    b.addEventListener('click', function () { if (b.__skip && Date.now() - b.__skip < 400) return; onPick(); });
  }

  function pickOpt(b) {
    if (busy || phase !== 'solve' || step !== 'answer') return;
    var fq = cs.finals[fi];
    if (b.__i !== 0) {
      GK.flash(b, false); GK.bad(); mood('hmm');
      f.say('Not quite. ' + fq.hint, 'no'); return;
    }
    busy = true;
    var d = sc.fslots[fi].querySelector('.gk-cr-drop');
    d.textContent = fq.opts[0]; d.classList.add('in');
    GK.good(d); mood('yay'); GK.sfx.match();
    done++; f.progress(done, total);
    f.say('Yes! ' + fq.opts[0] + '.', 'ok');
    later(function () {
      if (cs.proof) { step = 'proof'; askFinal(); }
      else nextFinal();
    }, 1300);
  }

  function pickProof(n) {
    if (busy || phase !== 'solve' || step !== 'proof') return;
    var fq = cs.finals[fi], c = sc.slots[n];
    if (n !== fq.proof) {
      GK.flash(c, false); GK.bad(); mood('hmm');
      f.say('That clue is true, but it does not prove this answer. ' + fq.proofHint, 'no'); return;
    }
    busy = true;
    c.classList.add('proved');
    sc.fslots[fi].querySelector('.gk-cr-drop').appendChild(GK.el('small', { text: 'Proof: clue ' + (n + 1) }));
    GK.good(c); mood('yay');
    done++; f.progress(done, total);
    f.say('Proved! Clue ' + (n + 1) + ' backs up your answer.', 'ok');
    later(nextFinal, 1300);
  }

  function nextFinal() {
    fi++; step = 'answer';
    if (fi < cs.finals.length) { askFinal(); return; }
    setProofMode(false);
    sc.fslots.forEach(function (s) { s.classList.remove('on'); });
    sc.tray.innerHTML = '';
    sc.file.appendChild(GK.el('div', { class: 'gk-cr-stamp', text: 'CASE CLOSED' }));
    GK.sfx.coin(); mood('yay');
    bubble(cs.title, 'Case closed!');
    f.say(cs.wrap, 'ok');
    later(end, 2600);
  }

  function end() {
    var board = sc.cards.outerHTML;
    var nextName = { c1: 'Try case 2, The Vanishing Tomatoes, where the clues need more thinking.', c2: 'Try case 3, The Mystery Frog, where you must prove every answer.', c3: 'You proved every answer with a clue, just like a real detective.' }[f.level];
    GK.finish(f, {
      title: 'Case closed, Detective!',
      text: cs.wrap + ' ' + nextName,
      sheet: root.dataset.sheet, onReplay: function () { start(f.level); },
    });
    var e = f.area.querySelector('.gk-end'), h = e && e.querySelector('h2');
    var eboard = GK.el('div', { class: 'gk-cr-endboard', html: board }); eboard.style.setProperty('--cr', cs.color);
    if (h) h.parentNode.insertBefore(eboard, h);
    var eb = f.area.querySelectorAll('.gk-cr-endboard button');
    for (var i = 0; i < eb.length; i++) { eb[i].disabled = true; eb[i].tabIndex = -1; }
  }

  GK.solve = function () {
    if (busy || !cs) return;
    if (phase === 'read') { pickSent(cs.parts[part].qs[qi].a); return; }
    if (step === 'answer') {
      var bs = sc.tray.querySelectorAll('.gk-cr-opt');
      for (var i = 0; i < bs.length; i++) if (bs[i].__i === 0) { pickOpt(bs[i]); return; }
    } else pickProof(cs.finals[fi].proof);
  };

  f = GK.frame({ root: root, levels: LEVELS, rounds: 11, onLevel: start });
  start(f.level);
})();
