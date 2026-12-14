/* Pocket Money Planner: a budgeting game for ages 9 to 10.
   Help Mabel the mouse shop on a budget, work out her change, save up over four
   weeks for something big, and find the best deals for a party.
   Original art, made up prices, no network calls, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = [
    { key: 'trip', label: '1. Shop trip', rounds: 4 },
    { key: 'save', label: '2. Save up', rounds: 8 },
    { key: 'party', label: '3. Party deals', rounds: 3 },
  ];

  /* ---------- Art ---------- */
  var ICON = {
    notebook: '<rect x="14" y="8" width="34" height="44" rx="4" fill="#4f8fe0" stroke="#24456e" stroke-width="3"/><path d="M14 16h-4M14 26h-4M14 36h-4M14 46h-4" stroke="#24456e" stroke-width="3" stroke-linecap="round"/><rect x="22" y="16" width="18" height="8" rx="2" fill="#fff"/>',
    pencil: '<g transform="rotate(-35 30 30)"><rect x="24" y="6" width="12" height="38" fill="#ffc93c" stroke="#8a5a10" stroke-width="3"/><path d="M24 44 L30 56 L36 44Z" fill="#f3d2a2" stroke="#8a5a10" stroke-width="3" stroke-linejoin="round"/><rect x="24" y="4" width="12" height="7" fill="#f28ba8" stroke="#8a5a10" stroke-width="3"/></g>',
    crayons: '<path d="M18 10 l4 -6 l4 6z" fill="#e2574c"/><path d="M28 10 l4 -6 l4 6z" fill="#4f8fe0"/><path d="M38 10 l4 -6 l4 6z" fill="#5dbb63"/><rect x="12" y="10" width="36" height="42" rx="4" fill="#ffcf4a" stroke="#8a5a10" stroke-width="3"/><path d="M12 24h36" stroke="#5dbb63" stroke-width="5"/>',
    apple: '<circle cx="30" cy="34" r="18" fill="#e2574c" stroke="#7a1e18" stroke-width="3"/><path d="M30 16 q2 -8 6 -10" stroke="#6a4420" stroke-width="3" fill="none"/><path d="M32 14 q10 -6 14 2 q-10 4 -14 -2z" fill="#6cc25a" stroke="#2f6a26" stroke-width="2"/><ellipse cx="23" cy="28" rx="4" ry="6" fill="#fff" opacity=".4"/>',
    juice: '<rect x="16" y="14" width="28" height="40" rx="4" fill="#ff9f43" stroke="#8a4a10" stroke-width="3"/><path d="M36 14 L40 2" stroke="#e2574c" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="34" r="8" fill="#ffd84d" stroke="#8a4a10" stroke-width="2"/>',
    cookie: '<circle cx="30" cy="30" r="22" fill="#d9a05a" stroke="#7a4a1a" stroke-width="3"/><circle cx="22" cy="24" r="3.5" fill="#5a3418"/><circle cx="36" cy="22" r="3" fill="#5a3418"/><circle cx="34" cy="38" r="3.5" fill="#5a3418"/><circle cx="22" cy="38" r="2.5" fill="#5a3418"/>',
    stickers: '<rect x="8" y="10" width="44" height="40" rx="6" fill="#fff" stroke="#6a4aa0" stroke-width="3"/><path d="M20 18 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#ffd84d" stroke="#a07a10" stroke-width="1.5"/><circle cx="40" cy="38" r="7" fill="#f28ba8" stroke="#a0405a" stroke-width="2"/>',
    ball: '<circle cx="30" cy="30" r="22" fill="#4fc3c8" stroke="#1e6a6e" stroke-width="3"/><path d="M8 30 q22 -14 44 0" stroke="#fff" stroke-width="6" fill="none"/><path d="M10 38 q20 10 40 0" stroke="#e2574c" stroke-width="5" fill="none"/>',
    yoyo: '<path d="M30 4 V18" stroke="#6a4420" stroke-width="2.5"/><circle cx="30" cy="36" r="20" fill="#8e6ad8" stroke="#3e2a70" stroke-width="3"/><circle cx="30" cy="36" r="9" fill="#ffd84d" stroke="#3e2a70" stroke-width="3"/>',
    ticket: '<path d="M6 16 H54 V26 a4 4 0 0 0 0 8 V44 H6 V34 a4 4 0 0 0 0 -8Z" fill="#ffe08a" stroke="#8a6a10" stroke-width="3"/><rect x="16" y="22" width="22" height="13" rx="3" fill="#4f8fe0"/><circle cx="20" cy="38" r="2.5" fill="#333"/><circle cx="34" cy="38" r="2.5" fill="#333"/><path d="M44 18 V42" stroke="#8a6a10" stroke-width="2" stroke-dasharray="3 3"/>',
    seeds: '<rect x="14" y="8" width="32" height="44" rx="3" fill="#f6efe0" stroke="#6a4420" stroke-width="3"/><circle cx="30" cy="24" r="8" fill="#ffd84d" stroke="#a07a10" stroke-width="2"/><path d="M30 32 V44" stroke="#3f8a3a" stroke-width="3"/><path d="M30 40 q-7 -1 -8 -6 q6 0 8 6" fill="#6cc25a"/>',
    cup: '<path d="M16 12 H44 L40 52 H20Z" fill="#f28ba8" stroke="#8a2a4a" stroke-width="3" stroke-linejoin="round"/><path d="M18 24 H42" stroke="#fff" stroke-width="4"/><circle cx="30" cy="38" r="4" fill="#fff"/>',
    plate: '<ellipse cx="30" cy="32" rx="25" ry="18" fill="#fff" stroke="#3a6aa0" stroke-width="3"/><ellipse cx="30" cy="32" rx="15" ry="10" fill="none" stroke="#8fc0f0" stroke-width="3"/>',
    balloon: '<ellipse cx="30" cy="24" rx="16" ry="19" fill="#5dbb63" stroke="#2a6a2e" stroke-width="3"/><path d="M27 43 h6 l-3 4z" fill="#2a6a2e"/><path d="M30 47 q-6 6 0 12" stroke="#6a6a6a" stroke-width="2" fill="none"/><ellipse cx="24" cy="18" rx="4" ry="6" fill="#fff" opacity=".45"/>',
    hat: '<path d="M30 4 L48 52 H12Z" fill="#8e6ad8" stroke="#3e2a70" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="5" r="5" fill="#ffd84d" stroke="#a07a10" stroke-width="2"/><circle cx="26" cy="30" r="3" fill="#ffd84d"/><circle cx="35" cy="42" r="3" fill="#ffd84d"/>',
    kite: '<path d="M30 4 L48 24 L30 44 L12 24Z" fill="#e2574c" stroke="#7a1e18" stroke-width="3" stroke-linejoin="round"/><path d="M30 4 V44 M12 24 H48" stroke="#ffd84d" stroke-width="3"/><path d="M30 44 q-6 4 0 8 q6 4 0 8" stroke="#555" stroke-width="2" fill="none"/>',
    paints: '<path d="M8 32 q0 -24 26 -24 q20 0 20 16 q0 8 -8 8 q-6 0 -6 6 q0 12 -12 12 q-20 0 -20 -18z" fill="#f3d2a2" stroke="#8a5a2a" stroke-width="3"/><circle cx="20" cy="26" r="4" fill="#e2574c"/><circle cx="30" cy="18" r="4" fill="#4f8fe0"/><circle cx="42" cy="20" r="4" fill="#5dbb63"/><circle cx="20" cy="40" r="4" fill="#ffd84d"/>',
    book: '<path d="M8 14 q11 -6 22 0 v38 q-11 -6 -22 0z" fill="#5dbb63" stroke="#2a6a2e" stroke-width="3" stroke-linejoin="round"/><path d="M30 14 q11 -6 22 0 v38 q-11 -6 -22 0z" fill="#7fd685" stroke="#2a6a2e" stroke-width="3" stroke-linejoin="round"/>',
  };
  var NAME = { notebook: 'Notebook', pencil: 'Pencils', crayons: 'Crayons', apple: 'Apples', juice: 'Juice', cookie: 'Cookie', stickers: 'Stickers', ball: 'Bouncy ball', yoyo: 'Yo-yo', ticket: 'Bus ticket', seeds: 'Seeds', cup: 'Cups', plate: 'Plates', balloon: 'Balloons', hat: 'Party hats', kite: 'Kite', paints: 'Paint set', book: 'Story book' };
  var FANCY = { notebook: 'Glitter notebook', pencil: 'Glitter pencils', crayons: 'Jumbo crayons', apple: 'Big apple bag', juice: 'Fancy juice' };
  function icon(k, cls) { return '<svg class="' + (cls || 'gk-bg-ic') + '" viewBox="0 0 60 60" aria-hidden="true">' + ICON[k] + '</svg>'; }
  function mabelSvg() {
    return '<svg class="gk-bg-mabel" viewBox="0 0 130 140" role="img" aria-label="Mabel the mouse">' +
      '<ellipse cx="62" cy="134" rx="38" ry="5" fill="rgba(60,30,10,.2)"/>' +
      '<g class="gk-bg-mb">' +
      '<path d="M96 118 q26 -4 24 -26 q-2 -12 -12 -8" fill="none" stroke="#c48a8a" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="62" cy="102" rx="32" ry="32" fill="#b8b2c8" stroke="#4a4058" stroke-width="3.5"/>' +
      '<path d="M40 88 Q62 80 84 88 L88 128 Q62 136 36 128Z" fill="#5dbb63" stroke="#2a6a2e" stroke-width="3"/>' +
      '<rect x="52" y="100" width="20" height="14" rx="4" fill="#3f9a46" stroke="#2a6a2e" stroke-width="2"/>' +
      '<g class="gk-bg-arm"><ellipse cx="94" cy="98" rx="9" ry="7" fill="#f3c6cf" stroke="#4a4058" stroke-width="3"/></g>' +
      '<ellipse cx="30" cy="100" rx="9" ry="7" fill="#f3c6cf" stroke="#4a4058" stroke-width="3"/>' +
      '<circle cx="32" cy="26" r="18" fill="#b8b2c8" stroke="#4a4058" stroke-width="3.5"/><circle cx="32" cy="26" r="10" fill="#f3c6cf"/>' +
      '<circle cx="92" cy="26" r="18" fill="#b8b2c8" stroke="#4a4058" stroke-width="3.5"/><circle cx="92" cy="26" r="10" fill="#f3c6cf"/>' +
      '<ellipse cx="62" cy="52" rx="32" ry="28" fill="#c8c2d8" stroke="#4a4058" stroke-width="3.5"/>' +
      '<g class="gk-bg-eyes"><circle cx="50" cy="48" r="5" fill="#231c2e"/><circle cx="74" cy="48" r="5" fill="#231c2e"/><circle cx="51.5" cy="46.5" r="1.8" fill="#fff"/><circle cx="75.5" cy="46.5" r="1.8" fill="#fff"/></g>' +
      '<path class="gk-bg-shut" d="M45 48h10M69 48h10" stroke="#231c2e" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="62" cy="60" r="5" fill="#e0708a" stroke="#4a4058" stroke-width="2"/>' +
      '<path d="M54 68 Q62 74 70 68" fill="none" stroke="#4a4058" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M44 60 l-16 -3 M44 64 l-16 2 M80 60 l16 -3 M80 64 l16 2" stroke="#6a6078" stroke-width="2"/>' +
      '<circle cx="42" cy="64" r="5" fill="#f4a3b4" opacity=".6"/><circle cx="82" cy="64" r="5" fill="#f4a3b4" opacity=".6"/>' +
      '<path d="M40 30 Q62 18 84 30 Q62 26 40 30Z" fill="#e2574c"/>' +
      '</g><g class="gk-bg-zzz" fill="#7a6a9a" font-family="Trebuchet MS, Arial, sans-serif" font-weight="700"><text x="98" y="56" font-size="16">z</text><text x="110" y="44" font-size="12">z</text></g></svg>';
  }
  function jarSvg(frac, label) {
    var h = Math.max(0, Math.min(1, frac)) * 62, y = 86 - h;
    return '<svg class="gk-bg-jarsvg" viewBox="0 0 80 100" aria-hidden="true">' +
      '<rect x="18" y="6" width="44" height="10" rx="4" fill="#c98a4a" stroke="#6a4420" stroke-width="3"/>' +
      '<path d="M14 18 H66 Q72 20 72 30 V84 Q72 94 62 94 H18 Q8 94 8 84 V30 Q8 20 14 18Z" fill="#eaf6ff" stroke="#5a7a9a" stroke-width="3"/>' +
      '<rect class="gk-bg-fill" x="12" y="' + y + '" width="56" height="' + h + '" rx="6" fill="#ffd84d"/>' +
      (h > 8 ? '<g fill="#f0b62a" stroke="#a07a10" stroke-width="1.5"><ellipse cx="26" cy="' + (y + 6) + '" rx="8" ry="3"/><ellipse cx="44" cy="' + (y + 4) + '" rx="8" ry="3"/><ellipse cx="56" cy="' + (y + 7) + '" rx="7" ry="3"/></g>' : '') +
      '<path d="M16 28 V70" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
      '<rect x="20" y="44" width="40" height="18" rx="4" fill="#fff" stroke="#5a7a9a" stroke-width="2"/>' +
      '<text x="40" y="57" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-weight="700" font-size="11" fill="#2a3a4a">' + label + '</text></svg>';
  }

  /* ---------- State ---------- */
  var f, L, round, sc, basket, step, busy, el = {}, idleT, keyStr = '', stats;
  function lv() { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === f.level) return LEVELS[i]; return LEVELS[0]; }
  function cents() { return L.key === 'party'; }
  function money(c) { return cents() ? '$' + (c / 100).toFixed(2) : '$' + Math.round(c / 100); }
  function total() { return basket.reduce(function (s, it) { return s + it.price; }, 0); }

  function buildLevel() {
    L = lv(); round = 0; stats = { saved: 0, best: 0, goals: [] };
    f.progress(0, L.rounds); f.say('');
    f.area.innerHTML = '';
    var scene = GK.el('div', { class: 'gk-bg-scene gk-bg-' + L.key });
    scene.innerHTML = '<div class="gk-bg-awning" aria-hidden="true"></div>';
    var side = GK.el('div', { class: 'gk-bg-side' });
    el.mabel = GK.el('div', { class: 'gk-bg-mabelbox', html: mabelSvg() });
    el.jar = GK.el('div', { class: 'gk-bg-jar' });
    el.card = GK.el('div', { class: 'gk-bg-card' });
    side.appendChild(el.mabel); side.appendChild(el.jar); side.appendChild(el.card);
    var main = GK.el('div', { class: 'gk-bg-main' });
    el.plan = GK.el('div', { class: 'gk-bg-plan' });
    el.shelf = GK.el('div', { class: 'gk-bg-shelf', role: 'group', 'aria-label': 'Market stall' });
    el.basket = GK.el('div', { class: 'gk-bg-basket', 'aria-label': 'Basket' });
    el.tot = GK.el('div', { class: 'gk-bg-tot' });
    el.go = GK.el('button', { type: 'button', class: 'gk-big gk-bg-go' });
    el.go.addEventListener('click', checkout);
    var hint = GK.el('button', { type: 'button', class: 'gk-tool', text: '💡 Hint' });
    hint.addEventListener('click', showHint);
    el.pad = GK.el('div', { class: 'gk-bg-padwrap', hidden: 'hidden' });
    main.appendChild(el.plan); main.appendChild(el.shelf); main.appendChild(el.basket);
    el.row = GK.el('div', { class: 'gk-bg-row' }, [el.tot, hint, el.go]);
    main.appendChild(el.row);
    main.appendChild(el.pad);
    scene.appendChild(side); scene.appendChild(main);
    f.area.appendChild(scene);
    if (L.key === 'save') newGoal(); else newRound();
  }

  /* ---------- Scenario makers ---------- */
  function makeTrip() {
    var needs = GK.shuffle(['notebook', 'pencil', 'crayons', 'apple', 'juice']).slice(0, 2);
    var treats = GK.shuffle(['cookie', 'stickers', 'ball', 'yoyo']).slice(0, 2);
    var items = [], cheap = 0;
    needs.forEach(function (k) {
      var a = GK.rand(2, 5), b = a + GK.rand(3, 5);
      cheap += a;
      items.push({ k: k, need: k, price: a * 100, label: NAME[k] }, { k: k, need: k, price: b * 100, label: FANCY[k], fancy: true });
    });
    var tp = treats.map(function () { return GK.rand(2, 4); });
    treats.forEach(function (k, i) { items.push({ k: k, price: tp[i] * 100, label: NAME[k], treat: true }); });
    var keep = GK.rand(3, 6), wallet = cheap + Math.min.apply(null, tp) + keep + GK.rand(0, 1);
    return { needs: needs, items: GK.shuffle(items), wallet: wallet * 100, keep: keep * 100 };
  }
  function newGoal() {
    var gk = ['kite', 'paints', 'book'][stats.goals.length % 3];
    var weekly = 1000, wk = [];
    var needPool = GK.shuffle(['ticket', 'apple', 'juice', 'pencil', 'seeds', 'notebook']);
    for (var i = 0; i < 4; i++) wk.push({ need: needPool[i], price: GK.rand(1, 4) * 100, treats: GK.shuffle(['cookie', 'stickers', 'ball', 'yoyo']).slice(0, 2).map(function (k) { return { k: k, price: GK.rand(2, 5) * 100 }; }) });
    var free = 4 * weekly - wk.reduce(function (s, w) { return s + w.price; }, 0);
    var goal = free - GK.rand(4, 7) * 100;
    sc = { goal: gk, price: goal, weekly: weekly, weeks: wk, week: 0, jar: 0 };
    newWeek();
  }
  function bestParty(n, opts) {
    // cheapest way to get at least n of one thing from singles and packs
    var best = 1e9, pick = null;
    for (var a = 0; a <= Math.ceil(n / opts[1].size) + 1; a++) for (var b = 0; b <= Math.ceil(n / opts[2].size) + 1; b++) {
      var got = a * opts[1].size + b * opts[2].size, c = Math.max(0, n - got);
      var cost = c * opts[0].price + a * opts[1].price + b * opts[2].price;
      if (cost < best) { best = cost; pick = [c, a, b]; }
    }
    return { cost: best, pick: pick };
  }
  function makeParty() {
    var guests = GK.pick([5, 6, 7, 8, 9, 10, 12]);
    var needs = GK.shuffle(['cup', 'plate', 'balloon', 'hat']).slice(0, 3);
    var items = [], opt = 0, singles = 0, plans = {};
    needs.forEach(function (k) {
      var s = GK.pick([50, 75, 100, 125]), sz = GK.pick([[4, 6], [3, 8], [4, 10], [5, 8]]);
      var p1 = Math.round(sz[0] * s * (0.7 + Math.random() * 0.15) / 25) * 25;
      var p2 = Math.round(sz[1] * s * (0.5 + Math.random() * 0.15) / 25) * 25;
      var o = [{ size: 1, price: s }, { size: sz[0], price: p1 }, { size: sz[1], price: p2 }];
      o.forEach(function (x) { items.push({ k: k, need: k, size: x.size, price: x.price, label: x.size === 1 ? '1 ' + NAME[k].toLowerCase().replace(/s$/, '') : 'Pack of ' + x.size }); });
      var bp = bestParty(guests, o);
      plans[k] = { opts: o, pick: bp.pick }; opt += bp.cost; singles += guests * s;
    });
    var wallet = opt + GK.pick([25, 50, 75, 100]);
    if (singles <= wallet) wallet = opt + 25;
    return { guests: guests, needs: needs, items: items, wallet: wallet, best: opt, plans: plans };
  }

  /* ---------- Rounds ---------- */
  function newRound() {
    busy = false; basket = []; step = 'shop'; hidePad(); wake(); el.basket.classList.remove('party');
    sc = L.key === 'trip' ? makeTrip() : makeParty();
    el.plan.className = 'gk-bg-plan';
    drawShelf(sc.items); drawBasket();
    el.jar.innerHTML = jarSvg(stats.saved / 4000, money(stats.saved));
    if (L.key === 'trip') {
      el.card.innerHTML = '<p><strong>Wallet:</strong> ' + money(sc.wallet) + '</p><p><strong>Keep for the jar:</strong> at least ' + money(sc.keep) + '</p>';
      el.plan.innerHTML = '<span class="gk-bg-listh">Shopping list:</span> ' + sc.needs.map(function (k) { return '<span class="gk-bg-need" data-need="' + k + '">' + icon(k, 'gk-bg-mini') + NAME[k] + '</span>'; }).join('');
      f.say('Trip ' + (round + 1) + ': buy everything on the list and keep at least ' + money(sc.keep) + ' for the jar. A treat is fine if it fits!');
    } else {
      el.card.innerHTML = '<p><strong>Party money:</strong> ' + money(sc.wallet) + '</p><p><strong>Guests:</strong> ' + sc.guests + '</p>';
      el.plan.innerHTML = '<span class="gk-bg-listh">For ' + sc.guests + ' guests:</span> ' + sc.needs.map(function (k) { return '<span class="gk-bg-need" data-need="' + k + '">' + icon(k, 'gk-bg-mini') + NAME[k] + ' <b class="gk-bg-cnt">0/' + sc.guests + '</b></span>'; }).join('');
      f.say('Party ' + (round + 1) + ': get one of each thing for all ' + sc.guests + ' guests and spend no more than ' + money(sc.wallet) + '. Packs can be cheaper!');
    }
    el.go.textContent = 'Pay 🛒';
    idle();
  }
  function newWeek() {
    busy = false; basket = []; step = 'shop'; hidePad(); wake();
    var w = sc.weeks[sc.week];
    var items = [{ k: w.need, need: w.need, price: w.price, label: NAME[w.need] }].concat(w.treats.map(function (t) { return { k: t.k, price: t.price, label: NAME[t.k], treat: true }; }));
    drawShelf(items); drawBasket();
    el.jar.innerHTML = jarSvg(sc.jar / sc.price, money(sc.jar));
    el.card.innerHTML = '<p class="gk-bg-goal">' + icon(sc.goal, 'gk-bg-mini') + '<span><strong>Goal:</strong> ' + NAME[sc.goal] + ' ' + money(sc.price) + '</span></p><p><strong>Pocket money:</strong> ' + money(sc.weekly) + ' a week</p>';
    el.plan.className = 'gk-bg-plan weeks';
    el.plan.innerHTML = sc.weeks.map(function (x, i) {
      return '<span class="gk-bg-wk' + (i === sc.week ? ' now' : i < sc.week ? ' past' : '') + '"><b>Week ' + (i + 1) + '</b>' + icon(x.need, 'gk-bg-mini') + money(x.price) + '</span>';
    }).join('');
    f.say('Week ' + (sc.week + 1) + ' of 4: you get ' + money(sc.weekly) + '. Buy the ' + NAME[w.need].toLowerCase() + ' you need, then decide about treats. The ' + NAME[sc.goal].toLowerCase() + ' costs ' + money(sc.price) + '.');
    el.go.textContent = 'End the week 📅';
    idle();
  }

  function drawShelf(items) {
    el.shelf.innerHTML = '';
    items.forEach(function (it) {
      var b = GK.el('button', { type: 'button', class: 'gk-bg-item' + (it.fancy ? ' fancy' : '') + (it.treat ? ' treat' : ''), 'aria-label': it.label + ', ' + money(it.price) + '. Add to basket' });
      b.innerHTML = icon(it.k) + (it.size > 1 ? '<span class="gk-bg-pack">x' + it.size + '</span>' : '') + '<span class="gk-bg-lab">' + it.label + '</span><span class="gk-bg-tag">' + money(it.price) + '</span>';
      it.el = b;
      dragify(b, it);
      el.shelf.appendChild(b);
    });
  }
  function drawBasket() {
    el.basket.innerHTML = '<svg class="gk-bg-bsk" viewBox="0 0 80 50" aria-hidden="true"><path d="M8 18 H72 L64 46 H16Z" fill="#d9a05a" stroke="#6a4420" stroke-width="3" stroke-linejoin="round"/><path d="M14 26H66M18 36H62M30 18V46M50 18V46" stroke="#a8743a" stroke-width="2"/><path d="M22 18 Q40 -4 58 18" fill="none" stroke="#6a4420" stroke-width="4"/></svg>';
    if (!basket.length) el.basket.appendChild(GK.el('span', { class: 'gk-bg-empty', text: 'Drag or tap things to put them in the basket' }));
    basket.forEach(function (it, i) {
      var c = GK.el('button', { type: 'button', class: 'gk-bg-chip', 'aria-label': 'Take ' + it.label + ' out of the basket' });
      c.innerHTML = icon(it.k, 'gk-bg-mini') + '<span>' + (it.size > 1 ? 'x' + it.size : it.label) + '</span><b>' + money(it.price) + '</b>';
      c.addEventListener('click', function () { if (busy || step !== 'shop') return; GK.sfx.flip(); basket.splice(i, 1); drawBasket(); f.say('Back on the shelf.'); });
      el.basket.appendChild(c);
    });
    var t = total(), room = L.key === 'trip' ? sc.wallet - sc.keep : L.key === 'party' ? sc.wallet : sc.weekly;
    el.tot.innerHTML = 'Basket: <strong>' + money(t) + '</strong>';
    el.tot.classList.toggle('over', t > room);
    if (sc.needs) sc.needs.forEach(function (k) {
      var tag = el.plan.querySelector('[data-need="' + k + '"]'); if (!tag) return;
      var got = basket.filter(function (x) { return x.need === k; }).reduce(function (s, x) { return s + (x.size || 1); }, 0);
      if (L.key === 'party') { tag.querySelector('.gk-bg-cnt').textContent = got + '/' + sc.guests; tag.classList.toggle('ok', got >= sc.guests); }
      else tag.classList.toggle('ok', got > 0);
    });
  }

  function add(it) {
    if (busy || step !== 'shop') return;
    wake();
    if ((it.treat || L.key === 'trip') && basket.indexOf(it) >= 0) { GK.sfx.tap(); f.say('You already have that ' + it.label.toLowerCase() + '. One is plenty!'); return; }
    if (L.key !== 'party' && it.need && basket.some(function (x) { return x.need === it.need; })) { GK.sfx.tap(); f.say('The basket already has ' + NAME[it.need].toLowerCase() + '. Tap it in the basket to swap.'); return; }
    if (basket.length >= 16) { f.say('The basket is full! Tap something to take it out.'); return; }
    basket.push(it); GK.sfx.coin(); drawBasket();
    el.basket.classList.remove('bump'); void el.basket.offsetWidth; el.basket.classList.add('bump');
    f.say(it.label + ' for ' + money(it.price) + '. The basket now costs ' + money(total()) + '.');
    idle();
  }
  function dragify(b, it) {
    var sx, sy, ghost = null, pid = null, moved = false;
    b.addEventListener('pointerdown', function (e) { if (busy) return; sx = e.clientX; sy = e.clientY; pid = e.pointerId; moved = false; try { b.setPointerCapture(pid); } catch (er) {} });
    b.addEventListener('pointermove', function (e) {
      if (pid !== e.pointerId) return;
      if (!ghost && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10) { ghost = GK.el('div', { class: 'gk-bg-ghost', html: icon(it.k) }); document.body.appendChild(ghost); moved = true; }
      if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; var r = el.basket.getBoundingClientRect(); el.basket.classList.toggle('hover', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 20 && e.clientY < r.bottom); }
    });
    function end(e) {
      if (pid !== e.pointerId) return; pid = null;
      if (ghost) { ghost.remove(); ghost = null; var on = el.basket.classList.contains('hover'); el.basket.classList.remove('hover'); if (on && e.type === 'pointerup') add(it); }
    }
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    b.addEventListener('click', function () { if (moved) { moved = false; return; } add(it); });
  }

  /* ---------- Checkout ---------- */
  function checkout() {
    if (busy || step !== 'shop') return;
    wake();
    var t = total(), msg = null;
    if (L.key === 'trip') {
      var miss = sc.needs.filter(function (k) { return !basket.some(function (x) { return x.need === k; }); });
      if (miss.length) msg = 'The list still needs ' + miss.map(function (k) { return NAME[k].toLowerCase(); }).join(' and ') + '.';
      else if (t > sc.wallet) msg = 'That costs ' + money(t) + ' but the wallet has only ' + money(sc.wallet) + '. Put something back.';
      else if (sc.wallet - t < sc.keep) msg = 'After paying ' + money(t) + ', only ' + money(sc.wallet - t) + ' would be left, but we want to keep ' + money(sc.keep) + '. Try a cheaper version, or skip a treat.';
    } else if (L.key === 'party') {
      var short = sc.needs.filter(function (k) { return basket.filter(function (x) { return x.need === k; }).reduce(function (s, x) { return s + x.size; }, 0) < sc.guests; });
      if (short.length) msg = 'Not enough ' + short.map(function (k) { return NAME[k].toLowerCase(); }).join(' or ') + ' for ' + sc.guests + ' guests yet.';
      else if (t > sc.wallet) msg = 'That is ' + money(t) + ', which is ' + money(t - sc.wallet) + ' over the party money. Look for packs that cost less for each one.';
    } else {
      var w = sc.weeks[sc.week];
      if (!basket.some(function (x) { return x.need === w.need; })) msg = 'This week Mabel needs the ' + NAME[w.need].toLowerCase() + '. Put it in the basket first.';
      else if (t > sc.weekly) msg = 'That is ' + money(t) + ' but the pocket money is ' + money(sc.weekly) + '.';
      else {
        var later = 0; for (var i = sc.week + 1; i < 4; i++) later += sc.weekly - sc.weeks[i].price;
        var most = sc.jar + (sc.weekly - t) + later;
        if (most < sc.price) msg = 'Careful! Even if Mabel skips every treat after this, the jar can only reach ' + money(most) + ' by week 4. The ' + NAME[sc.goal].toLowerCase() + ' costs ' + money(sc.price) + '. Put a treat back.';
      }
    }
    if (msg) { GK.bad(); react('huh'); f.say(msg, 'bad'); idle(); return; }
    GK.sfx.pop(); step = 'pay'; showPad();
  }

  function showPad() {
    keyStr = '';
    var t = total(), q;
    if (L.key === 'save') q = 'Pocket money ' + money(sc.weekly) + ', spent ' + money(t) + '. How much goes in the jar?';
    else q = 'Mabel pays with ' + money(sc.wallet) + '. The basket costs ' + money(t) + '. How much change should she get?';
    el.pad.hidden = false; el.shelf.hidden = true; el.row.hidden = true;
    el.pad.innerHTML = '';
    var box = GK.el('div', { class: 'gk-bg-receipt' });
    box.appendChild(GK.el('p', { class: 'gk-bg-rq', text: q }));
    el.screen = GK.el('div', { class: 'gk-bg-screen', 'aria-live': 'polite', text: '$' });
    box.appendChild(el.screen);
    var keys = GK.el('div', { class: 'gk-bg-keys' });
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', cents() ? '.' : '', '0', '⌫'].forEach(function (k) {
      if (!k) { keys.appendChild(GK.el('span')); return; }
      var b = GK.el('button', { type: 'button', class: 'gk-bg-key', text: k, 'aria-label': k === '⌫' ? 'Delete' : k });
      b.addEventListener('click', function () { press(k); });
      keys.appendChild(b);
    });
    box.appendChild(keys);
    var ok = GK.el('button', { type: 'button', class: 'gk-big', text: 'Check ✔' });
    ok.addEventListener('click', submit);
    var back = GK.el('button', { type: 'button', class: 'gk-tool', text: '↩ Change the basket' });
    back.addEventListener('click', function () { if (busy) return; GK.sfx.tap(); step = 'shop'; hidePad(); f.say('Back to shopping.'); });
    box.appendChild(GK.el('div', { class: 'gk-bg-row' }, [back, ok]));
    el.pad.appendChild(box);
    f.say(q);
    if (!REDUCED) el.pad.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function hidePad() { el.pad.hidden = true; el.pad.innerHTML = ''; el.shelf.hidden = false; el.row.hidden = false; }
  function press(k) {
    if (busy || step !== 'pay') return;
    GK.sfx.tap();
    if (k === '⌫') keyStr = keyStr.slice(0, -1);
    else if (k === '.') { if (keyStr.indexOf('.') < 0) keyStr += keyStr ? '.' : '0.'; }
    else if (keyStr.length < 6 && !(keyStr.indexOf('.') >= 0 && keyStr.split('.')[1].length >= 2)) keyStr += k;
    el.screen.textContent = '$' + keyStr;
  }
  function submit() {
    if (busy || step !== 'pay') return;
    var got = Math.round(parseFloat(keyStr || 'x') * 100);
    var t = total(), want = L.key === 'save' ? sc.weekly - t : sc.wallet - t;
    if (isNaN(got)) { f.say('Type an amount with the number keys first.'); return; }
    if (got !== want) {
      GK.bad(); react('huh'); GK.flash(el.screen, false);
      var tip = L.key === 'save' ? 'Start at ' + money(t) + ' and count up to ' + money(sc.weekly) + '.' :
        cents() ? 'Count up from ' + money(t) + ': first to the next whole dollar, then to ' + money(sc.wallet) + '.' : 'Count up from ' + money(t) + ' to ' + money(sc.wallet) + '.';
      f.say((got > want ? 'That is a bit too much. ' : 'That is not quite enough. ') + tip, 'bad');
      keyStr = ''; el.screen.textContent = '$';
      return;
    }
    busy = true; GK.good(el.screen); react('yay'); hidePad();
    if (L.key === 'save') endWeek(want); else endRound(want);
  }

  function coinsFly(n) {
    if (REDUCED) return;
    var r = el.jar.getBoundingClientRect();
    for (var i = 0; i < Math.min(n, 6); i++) (function (i) {
      setTimeout(function () {
        var c = GK.el('span', { class: 'gk-bg-coin', 'aria-hidden': 'true' });
        c.style.left = (r.left + r.width / 2) + 'px'; c.style.top = (r.top - 30) + 'px';
        document.body.appendChild(c); GK.sfx.coin();
        setTimeout(function () { c.remove(); }, 700);
      }, i * 140);
    })(i);
  }

  function endRound(change) {
    round++;
    if (L.key === 'trip') {
      stats.saved += change; coinsFly(change / 100);
      el.jar.innerHTML = jarSvg(stats.saved / 4000, money(stats.saved));
      f.say('Right, ' + money(change) + ' change! It all goes in the jar. ' + (total() === sc.wallet - sc.keep ? 'You spent right up to the limit.' : ''), 'good');
    } else {
      var best = total() === sc.best; if (best) stats.best++;
      f.say(best ? 'Correct change, and that is the cheapest way to get everything. Best deal!' : 'Correct change! Party is ready. (The very best deal was ' + money(sc.best) + '.)', 'good');
      el.basket.classList.add('party');
    }
    f.progress(round, L.rounds);
    setTimeout(function () {
      if (round >= L.rounds) {
        GK.finish(f, {
          title: L.key === 'trip' ? 'Smart shopper!' : 'Party planner pro!',
          text: L.key === 'trip' ? 'Mabel finished 4 trips with everything on her lists and saved ' + money(stats.saved) + ' in her jar. Next, try Save up.' : 'You shopped for 3 parties and found the very best deal ' + stats.best + ' of 3 times.',
          sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again',
        });
        return;
      }
      newRound();
    }, REDUCED ? 1000 : 2000);
  }

  function endWeek(saved) {
    sc.jar += saved; round++; coinsFly(saved / 100);
    el.jar.innerHTML = jarSvg(sc.jar / sc.price, money(sc.jar));
    f.progress(round, L.rounds);
    sc.week++;
    if (sc.week < 4) {
      var need = sc.price - sc.jar;
      f.say(money(saved) + ' into the jar. ' + (need > 0 ? money(need) + ' to go.' : 'The jar already has enough!'), 'good');
      setTimeout(newWeek, REDUCED ? 900 : 1700);
      return;
    }
    stats.goals.push(sc.goal);
    el.mabel.classList.add('got');
    el.card.innerHTML = '<p class="gk-bg-prize">' + icon(sc.goal, 'gk-bg-prizeic') + '</p>';
    f.say('Week 4 done! The jar has ' + money(sc.jar) + ', so Mabel buys the ' + NAME[sc.goal].toLowerCase() + ' for ' + money(sc.price) + (sc.jar > sc.price ? ' and keeps ' + money(sc.jar - sc.price) + '.' : '.'), 'good');
    setTimeout(function () {
      el.mabel.classList.remove('got');
      if (round >= L.rounds) {
        GK.finish(f, {
          title: 'Goals reached!',
          text: 'By planning ahead, Mabel saved up for the ' + stats.goals.map(function (k) { return NAME[k].toLowerCase(); }).join(' and the ') + '. Ready for Party deals?',
          sheet: root.dataset.sheet, onReplay: buildLevel, again: 'Play this level again',
        });
        return;
      }
      newGoal();
    }, REDUCED ? 1400 : 2600);
  }

  function showHint() {
    if (busy) return;
    GK.sfx.pop(); wake();
    if (step === 'pay') { f.say(L.key === 'save' ? 'Pocket money minus what you spent goes in the jar.' : 'Change is the money you paid with minus the cost.'); return; }
    if (L.key === 'trip') f.say('Add the cheapest version of each thing on the list first. Then see if ' + money(sc.wallet - sc.keep) + ' leaves room for a treat.');
    else if (L.key === 'save') {
      var later = 0; for (var i = sc.week + 1; i < 4; i++) later += sc.weekly - sc.weeks[i].price;
      var room = sc.jar + sc.weekly - sc.weeks[sc.week].price + later - sc.price;
      f.say('If you buy only what you need from now on, you will have ' + money(room) + ' more than the goal. That is your treat money for all the weeks left.');
    } else {
      var k = sc.needs.filter(function (k) { return basket.filter(function (x) { return x.need === k; }).reduce(function (s, x) { return s + x.size; }, 0) < sc.guests; })[0] || sc.needs[0];
      var o = sc.plans[k].opts;
      f.say(NAME[k] + ': one costs ' + money(o[0].price) + '. A pack of ' + o[1].size + ' is ' + money(Math.round(o[1].price / o[1].size)) + ' each, a pack of ' + o[2].size + ' is about ' + money(Math.round(o[2].price / o[2].size)) + ' each.');
    }
  }

  function react(kind) { var s = el.mabel && el.mabel.querySelector('svg'); if (!s) return; s.classList.remove('yay', 'huh', 'sleep'); void s.getBoundingClientRect(); s.classList.add(kind); }
  function wake() { var s = el.mabel && el.mabel.querySelector('svg'); if (s) s.classList.remove('sleep'); }
  function idle() { clearTimeout(idleT); idleT = setTimeout(function () { if (!busy && document.body.contains(el.mabel)) { react('sleep'); f.say('Mabel is napping on the stall. Tap something to wake her!'); } }, 25000); }

  document.addEventListener('keydown', function (e) {
    if (step !== 'pay' || !el.pad || el.pad.hidden) return;
    if (/^[0-9.]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('⌫');
    else if (e.key === 'Enter' && e.target && e.target.tagName !== 'BUTTON') submit();
  });

  f = GK.frame({ root: root, levels: LEVELS, rounds: 4, onLevel: buildLevel });
  buildLevel();

  GK.solve = function () {
    if (busy || !el.shelf || !document.body.contains(el.shelf)) return;
    if (step === 'pay') {
      var t = total(), want = L.key === 'save' ? sc.weekly - t : sc.wallet - t;
      keyStr = cents() ? (want / 100).toFixed(2) : String(want / 100);
      submit(); return;
    }
    var items = [].slice.call(el.shelf.querySelectorAll('.gk-bg-item'));
    basket = [];
    if (L.key === 'trip') sc.needs.forEach(function (k) { var c = sc.items.filter(function (x) { return x.need === k && !x.fancy; })[0]; basket.push(c); });
    else if (L.key === 'save') basket.push(items.length && sc.weeks[sc.week] ? { k: sc.weeks[sc.week].need, need: sc.weeks[sc.week].need, price: sc.weeks[sc.week].price, label: NAME[sc.weeks[sc.week].need] } : null);
    else sc.needs.forEach(function (k) {
      var p = sc.plans[k], o = p.opts;
      [0, 1, 2].forEach(function (j) { for (var n = 0; n < p.pick[j]; n++) basket.push(sc.items.filter(function (x) { return x.need === k && x.size === o[j].size; })[0]); });
    });
    drawBasket(); checkout();
  };
})();
