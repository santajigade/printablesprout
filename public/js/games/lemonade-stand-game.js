/* Milo's Lemonade Stand: a money and business game for ages 9 to 10.
   Read the weather and the customer chart, pick a price, decide how many pitchers to make,
   then work out sales and profit in Milo the meerkat's ledger. Reach the savings goal.
   Original art, no network, nothing stored. */
(function () {
  var root = document.getElementById('gk'); if (!root || !window.GK) return;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var PRICES = [25, 50, 75, 100];
  var CUPS = 10, MAXP = 6;
  var WEATHER = {
    hot: { name: 'Hot and sunny', icon: '☀️', d: [40, 32, 22, 12], sky: '#ffcf6b' },
    sunny: { name: 'Sunny', icon: '🌤️', d: [30, 24, 16, 8], sky: '#8fd3ff' },
    cloudy: { name: 'Cloudy', icon: '☁️', d: [20, 14, 8, 4], sky: '#b9c6d3' },
    rainy: { name: 'Rainy', icon: '🌧️', d: [8, 6, 3, 1], sky: '#8e9cab' },
    fair: { name: 'Fair day, hot', icon: '🎡', d: [60, 48, 33, 18], sky: '#ffc46b' },
  };
  var LEVELS = [
    { key: 'open', label: '1 Opening week', days: [['sunny', 200], ['hot', 200], ['cloudy', 200]], profitQ: false, tip: true },
    { key: 'weather', label: '2 Weather watch', days: [['cloudy', 200], ['hot', 200], ['rainy', 200], ['sunny', 200]], profitQ: true, tip: true },
    { key: 'fair', label: '3 Summer fair', days: [['hot', 300], ['sunny', 250], ['rainy', 300], ['fair', 300], ['cloudy', 200]], profitQ: true, tip: false },
  ];

  var f, L, day, saved, goal, price, pitchers, phase, busy, tok = 0, svg, panel, info, last, ledger, step;

  function later(fn, ms) { var my = tok; setTimeout(function () { if (my === tok) fn(); }, REDUCED ? Math.min(ms, 300) : ms); }
  function S(tag, a, parent) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; }
  function money(c) { return '$' + (Math.abs(c) / 100).toFixed(2); }
  function cents(c) { return c < 100 ? c + '¢' : money(c); }
  function pm(c) { return c < 0 ? money(c) + ' loss' : money(c); }
  function W() { return WEATHER[L.days[day][0]]; }
  function cost() { return L.days[day][1]; }
  function result(pi, n, w, c) { var sold = Math.min(n * CUPS, w.d[pi]); return { sold: sold, sales: sold * PRICES[pi], costs: n * c, profit: sold * PRICES[pi] - n * c }; }
  function best(w, c) {
    var b = { pi: 0, n: 0, profit: 0 };
    for (var pi = 0; pi < 4; pi++) for (var n = 0; n <= MAXP; n++) { var r = result(pi, n, w, c); if (r.profit > b.profit) b = { pi: pi, n: n, profit: r.profit }; }
    return b;
  }

  /* ---------- scene ---------- */
  function milo() {
    return '<g class="gk-ls-milo"><g class="gk-ls-bob">' +
      '<ellipse cx="0" cy="40" rx="34" ry="46" fill="#d9a86a" stroke="#7a5230" stroke-width="4"/><ellipse cx="0" cy="48" rx="20" ry="32" fill="#f3d6a8"/>' +
      '<g class="gk-ls-head"><ellipse cx="0" cy="-22" rx="30" ry="34" fill="#d9a86a" stroke="#7a5230" stroke-width="4"/>' +
      '<circle cx="-27" cy="-36" r="8" fill="#a8763f" stroke="#7a5230" stroke-width="3"/><circle cx="27" cy="-36" r="8" fill="#a8763f" stroke="#7a5230" stroke-width="3"/>' +
      '<ellipse cx="-12" cy="-26" rx="10" ry="12" fill="#6b4524"/><ellipse cx="12" cy="-26" rx="10" ry="12" fill="#6b4524"/>' +
      '<g class="gk-ls-eyes"><circle cx="-11" cy="-26" r="5.5" fill="#1d1410"/><circle cx="13" cy="-26" r="5.5" fill="#1d1410"/><circle cx="-9" cy="-28" r="2" fill="#fff"/><circle cx="15" cy="-28" r="2" fill="#fff"/></g>' +
      '<ellipse cx="1" cy="-4" rx="12" ry="10" fill="#f3d6a8"/><ellipse cx="1" cy="-9" rx="5" ry="3.5" fill="#1d1410"/><path class="gk-ls-mouth" d="M-6 -1 q7 7 14 0" fill="none" stroke="#1d1410" stroke-width="3" stroke-linecap="round"/></g>' +
      '<path class="gk-ls-wave" d="M30 30 q22 -16 26 -40" fill="none" stroke="#d9a86a" stroke-width="11" stroke-linecap="round"/>' +
      '</g></g>';
  }
  function buildScene() {
    var w = GK.el('div', { class: 'gk-ls-world' });
    w.innerHTML = '<svg class="gk-ls-scene" viewBox="0 0 800 380" role="img" aria-label="Milo the meerkat at a lemonade stand on a street, with a savings jar beside the stand">' +
      '<rect class="gk-ls-sky" width="800" height="380"/><g class="gk-ls-weather"></g>' +
      '<path d="M0 250 q140 -50 300 -12 q170 36 500 -20 V380 H0z" fill="#9fd48a"/><rect y="292" width="800" height="88" fill="#d8d2c4"/><rect y="292" width="800" height="8" fill="#bdb5a4"/>' +
      '<g transform="translate(400 0)">' +
      '<rect x="-150" y="80" width="10" height="150" fill="#b77b45"/><rect x="140" y="80" width="10" height="150" fill="#b77b45"/>' +
      '<path d="M-170 70 H170 L160 110 H-160z" fill="#ffffff" stroke="#c94a4a" stroke-width="4"/>' +
      '<path d="M-130 70 L-138 110 M-90 70 L-95 110 M-50 70 L-52 110 M-10 70 L-10 110 M30 70 L32 110 M70 70 L75 110 M110 70 L117 110" stroke="#e85c5c" stroke-width="18"/>' +
      '<path d="M-160 110 q16 18 32 0 q16 18 32 0 q16 18 32 0 q16 18 32 0 q16 18 32 0 q16 18 32 0 q16 18 32 0 q16 18 32 0 q16 18 32 0 q16 18 32 0" fill="#e85c5c" stroke="#c94a4a" stroke-width="3"/>' +
      '<g transform="translate(-40 140)">' + milo() + '</g>' +
      '<rect x="-160" y="200" width="320" height="100" rx="8" fill="#f2c36b" stroke="#9a6a2e" stroke-width="5"/><rect x="-160" y="196" width="320" height="16" rx="6" fill="#c98a3e" stroke="#9a6a2e" stroke-width="4"/>' +
      '<g transform="translate(0 255)"><ellipse rx="90" ry="26" fill="#fff4b8" stroke="#9a6a2e" stroke-width="3"/><text class="gk-ls-signt" y="8">LEMONADE</text></g>' +
      '<g class="gk-ls-pitchers" transform="translate(20 196)"></g>' +
      '<g transform="translate(130 140)"><rect x="-30" y="-24" width="60" height="44" rx="8" fill="#fff" stroke="#9a6a2e" stroke-width="4"/><text class="gk-ls-pricet" y="6">50¢</text><path d="M0 20 V56" stroke="#9a6a2e" stroke-width="5"/></g>' +
      '</g>' +
      '<g transform="translate(680 170)"><rect x="-40" y="-6" width="80" height="14" rx="5" fill="#b77b45"/><path d="M-38 6 H38 V110 q0 16 -16 16 H-22 q-16 0 -16 -16z" fill="#e9f7ff" fill-opacity=".7" stroke="#5a8fb0" stroke-width="5"/>' +
      '<clipPath id="gk-ls-jc"><path d="M-35 8 H35 V110 q0 13 -13 13 H-22 q-13 0 -13 -13z"/></clipPath><g clip-path="url(#gk-ls-jc)"><rect class="gk-ls-fill" x="-40" y="126" width="80" height="0" fill="#ffc93c"/></g>' +
      '<path d="M-48 20 H48" stroke="#e85c5c" stroke-width="3" stroke-dasharray="6 5"/><text class="gk-ls-goalt" y="-16" x="0">GOAL</text><text class="gk-ls-savet" y="150">$0.00</text></g>' +
      '<g class="gk-ls-walk"></g><g class="gk-ls-fx"></g>' +
      '</svg>';
    return w;
  }
  function drawWeather() {
    var key = L.days[day][0], w = W(), g = svg.querySelector('.gk-ls-weather');
    svg.querySelector('.gk-ls-sky').setAttribute('fill', w.sky);
    var s = '';
    if (key === 'hot' || key === 'sunny' || key === 'fair') {
      s += '<g transform="translate(90 70)"><g class="gk-ls-sun">';
      for (var k = 0; k < 10; k++) s += '<path d="M-6 -44 L0 -60 L6 -44z" fill="#ffb21e" transform="rotate(' + k * 36 + ')"/>';
      s += '<circle r="40" fill="#ffd23f" stroke="#f29a1d" stroke-width="4"/>' + (key === 'sunny' ? '' : '<path d="M-14 6 q14 12 28 0" fill="none" stroke="#c46a10" stroke-width="4" stroke-linecap="round"/><circle cx="-12" cy="-6" r="4" fill="#c46a10"/><circle cx="12" cy="-6" r="4" fill="#c46a10"/>') + '</g></g>';
    }
    function cloud(x, y, c) { return '<g transform="translate(' + x + ' ' + y + ')"><g class="gk-ls-cloud"><circle cx="-26" cy="6" r="22" fill="' + c + '"/><circle cx="4" cy="-8" r="30" fill="' + c + '"/><circle cx="34" cy="6" r="22" fill="' + c + '"/><rect x="-26" y="6" width="60" height="22" fill="' + c + '"/></g></g>'; }
    if (key === 'sunny') s += cloud(560, 60, '#fff');
    if (key === 'cloudy') s += cloud(140, 60, '#eef2f6') + cloud(470, 46, '#f6f8fa') + cloud(720, 80, '#e3e9ef');
    if (key === 'rainy') { s += cloud(160, 56, '#9aa7b4') + cloud(520, 44, '#a7b3bf'); for (var r = 0; r < 26; r++) s += '<path class="gk-ls-rain" style="animation-delay:' + (r % 7) * 0.13 + 's" d="M' + (20 + r * 30) + ' ' + (100 + (r * 37) % 120) + ' l-6 16" stroke="#e3f0fb" stroke-width="3" stroke-linecap="round"/>'; }
    if (key === 'fair') {
      s += '<path d="M200 30 q200 50 400 0" fill="none" stroke="#7a5230" stroke-width="2"/>';
      var cols = ['#e85c5c', '#5b8def', '#ffc93c', '#7bb661'];
      for (var b = 0; b < 9; b++) { var x = 220 + b * 42, y = 30 + 50 * (1 - Math.pow((x - 400) / 200, 2)) * 0.5; s += '<path d="M' + (x - 10) + ' ' + y + ' h20 l-10 20z" fill="' + cols[b % 4] + '"/>'; }
      s += '<g class="gk-ls-ball"><path d="M740 120 q-6 40 8 90" fill="none" stroke="#7a5230" stroke-width="2"/><ellipse cx="740" cy="100" rx="20" ry="25" fill="#e85c5c"/></g>';
    }
    g.innerHTML = s;
  }
  function drawPitchers(n) {
    var g = svg.querySelector('.gk-ls-pitchers'), s = '';
    for (var i = 0; i < n; i++) {
      var x = -150 + i * 46 + (i > 2 ? 136 : 0);
      s += '<g class="gk-ls-pit" transform="translate(' + x + ' 0)"><path d="M-14 -44 H14 L18 0 H-18z" fill="#fff59d" fill-opacity=".9" stroke="#4d7fa0" stroke-width="3"/><path d="M14 -36 q12 4 6 22" fill="none" stroke="#4d7fa0" stroke-width="3"/><circle cx="-4" cy="-18" r="5" fill="#ffd23f" stroke="#c9a22a" stroke-width="2"/></g>';
    }
    g.innerHTML = s;
  }
  function drawJar(anim) {
    var h = Math.max(0, Math.min(1, saved / goal)) * 106;
    var r = svg.querySelector('.gk-ls-fill');
    r.style.transition = anim && !REDUCED ? 'all .8s ease-out' : 'none';
    r.setAttribute('y', 126 - h); r.setAttribute('height', h);
    svg.querySelector('.gk-ls-savet').textContent = money(saved) + (saved < 0 ? ' owed' : '');
    svg.querySelector('.gk-ls-goalt').textContent = 'GOAL ' + money(goal);
  }
  function setPrice(pi) { price = pi; svg.querySelector('.gk-ls-pricet').textContent = cents(PRICES[pi]); }
  function react(cls) { var m = svg.querySelector('.gk-ls-milo'); m.classList.remove('yay', 'hmm'); void m.getBoundingClientRect(); m.classList.add(cls); }

  /* ---------- planning ---------- */
  function updateInfo() {
    info.innerHTML = '<span>Day <b>' + (day + 1) + '</b> of ' + L.days.length + '</span><span>' + W().icon + ' ' + W().name + '</span><span>Saved <b>' + money(saved) + '</b> of ' + money(goal) + '</span>';
  }
  function planPanel() {
    phase = 'plan'; busy = false;
    updateInfo(); drawWeather(); f.progress(day, L.days.length);
    panel.innerHTML = '';
    var w = W(), c = cost();
    var chart = GK.el('div', { class: 'gk-ls-chart' }, [GK.el('h3', { text: 'Customer chart: people who will buy today at each price' })]);
    var rows = [];
    PRICES.forEach(function (p, i) {
      var bar = GK.el('span', { class: 'gk-ls-bar' }); bar.style.width = (w.d[i] / 60 * 100) + '%';
      var row = GK.el('div', { class: 'gk-ls-row' }, [GK.el('b', { text: cents(p) }), GK.el('span', { class: 'gk-ls-track' }, [bar]), GK.el('i', { text: w.d[i] + ' people' })]);
      rows.push(row); chart.appendChild(row);
    });
    var slider = GK.el('input', { type: 'range', min: '0', max: '3', step: '1', value: String(price), class: 'gk-ls-range', 'aria-label': 'Price for one cup' });
    var pval = GK.el('b', { class: 'gk-ls-big' });
    var nval = GK.el('b', { class: 'gk-ls-big' });
    var calc = GK.el('p', { class: 'gk-ls-calc' });
    function refresh() {
      setPrice(+slider.value); pval.textContent = cents(PRICES[price]) + ' a cup';
      rows.forEach(function (r, i) { r.classList.toggle('on', i === price); });
      nval.textContent = pitchers + (pitchers === 1 ? ' pitcher' : ' pitchers');
      calc.innerHTML = 'Cups ready: <b>' + pitchers * CUPS + '</b> &nbsp;·&nbsp; Lemonade costs ' + pitchers + ' × ' + money(c) + ' = <b>' + money(pitchers * c) + '</b>';
      drawPitchers(pitchers);
    }
    slider.addEventListener('input', function () { GK.sfx.tap(); refresh(); });
    var minus = GK.el('button', { type: 'button', class: 'gk-tool gk-ls-step', 'aria-label': 'One pitcher less', text: '−', onclick: function () { if (pitchers > 0) { pitchers--; GK.sfx.pop(); refresh(); } } });
    var plus = GK.el('button', { type: 'button', class: 'gk-tool gk-ls-step', 'aria-label': 'One pitcher more', text: '+', onclick: function () { if (pitchers < MAXP) { pitchers++; GK.sfx.pop(); refresh(); } } });
    var open = GK.el('button', { type: 'button', class: 'gk-big gk-ls-open', text: '🍋 Open the stand', onclick: openStand });
    var controls = GK.el('div', { class: 'gk-ls-controls' }, [
      GK.el('div', { class: 'gk-ls-box' }, [GK.el('span', { class: 'gk-ls-lab', text: 'Slide to set the price' }), pval, slider, GK.el('div', { class: 'gk-ls-ticks' }, PRICES.map(function (p) { return GK.el('span', { text: cents(p) }); }))]),
      GK.el('div', { class: 'gk-ls-box' }, [GK.el('span', { class: 'gk-ls-lab', text: 'Make pitchers (' + CUPS + ' cups each, ' + money(c) + ' each)' }), GK.el('div', { class: 'gk-ls-stepper' }, [minus, nval, plus])]),
    ]);
    panel.appendChild(chart); panel.appendChild(controls); panel.appendChild(calc); panel.appendChild(open);
    refresh();
    var tips = { 0: 'Sell only what people will buy. Leftover lemonade gets poured out at night.', 1: 'More cups than buyers means wasted lemonade.' };
    if (L.key === 'fair' && day === 0) f.say('Lemons cost more at the fair: ' + money(c) + ' a pitcher today. Plan carefully!');
    else if (L.days[day][0] === 'rainy') f.say('Rain! Few people want lemonade. Is it worth opening at all? Zero pitchers is allowed.');
    else if (L.days[day][0] === 'fair') f.say('The fair is in town! Big crowds today. Lemons cost ' + money(c) + ' a pitcher.');
    else f.say(day === 0 && L.key === 'open' ? 'Read the chart. Cheap lemonade sells more cups, but each cup earns less. ' + tips[0] : 'Pick a price and how many pitchers to make. ' + tips[1]);
  }

  /* ---------- selling day ---------- */
  function openStand() {
    if (busy || phase !== 'plan') return;
    busy = true; phase = 'sell'; GK.sfx.pop();
    last = result(price, pitchers, W(), cost());
    panel.querySelectorAll('button, input').forEach(function (b) { b.disabled = true; });
    if (pitchers === 0) { f.say('Milo stays home today. No costs, no sales: profit $0.00.'); later(function () { afterDay(); }, 900); return; }
    f.say('The stand is open!');
    var walk = svg.querySelector('.gk-ls-walk'); walk.innerHTML = '';
    var people = W().d[0], buyers = last.sold, shown = Math.min(12, Math.max(4, Math.round(people / 4)));
    var shownBuy = Math.round(buyers / Math.max(1, people) * shown); if (buyers > 0 && shownBuy === 0) shownBuy = 1;
    var cols = ['#f29a8a', '#8ac6f2', '#b6e08a', '#d9a8f2', '#f2d08a', '#8af2d0'];
    var walkers = [];
    for (var i = 0; i < shown; i++) {
      var g = S('g', { class: 'gk-ls-cust' }, walk), c = cols[i % cols.length];
      g.innerHTML = '<ellipse cx="0" cy="-22" rx="16" ry="20" fill="' + c + '" stroke="#5a4a3a" stroke-width="3"/><circle cx="0" cy="-52" r="15" fill="' + c + '" stroke="#5a4a3a" stroke-width="3"/><circle cx="-10" cy="-64" r="6" fill="' + c + '" stroke="#5a4a3a" stroke-width="3"/><circle cx="10" cy="-64" r="6" fill="' + c + '" stroke="#5a4a3a" stroke-width="3"/><circle cx="-5" cy="-54" r="2.5"/><circle cx="5" cy="-54" r="2.5"/><path d="M-4 -46 q4 4 8 0" fill="none" stroke="#5a4a3a" stroke-width="2"/>';
      walkers.push({ g: g, buy: i < shownBuy, t: i * 220, done: false });
    }
    walkers = GK.shuffle(walkers).map(function (w, i) { w.t = i * 230; return w; });
    var t0 = performance.now(), total = walkers.length * 230 + 1700, my = tok, count = 0;
    if (REDUCED) { walk.innerHTML = ''; sellDone(); return; }
    (function frame(t) {
      if (my !== tok) return;
      var el = t - t0;
      walkers.forEach(function (w) {
        var u = el - w.t; if (u < 0) { w.g.setAttribute('transform', 'translate(-60 340)'); return; }
        var x, stop = w.buy ? 380 : 0;
        if (u < 700) x = -60 + (460) * (u / 700);
        else if (u < 700 + stop) { x = 400; if (!w.done) { w.done = true; GK.sfx.coin(); coinFly(); count++; } }
        else x = 400 + (500) * ((u - 700 - stop) / 900);
        var hop = Math.abs(Math.sin(u / 90)) * 6;
        w.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (340 - hop).toFixed(1) + ')');
      });
      if (el < total) requestAnimationFrame(frame); else { walk.innerHTML = ''; sellDone(); }
    })(t0);
    function coinFly() {
      var fx = svg.querySelector('.gk-ls-fx'), c = S('g', { transform: 'translate(400 250)' }, fx);
      c.innerHTML = '<g class="gk-ls-coin"><circle r="11" fill="#ffd23f" stroke="#c9a22a" stroke-width="3"/><path d="M-4 0 h8" stroke="#c9a22a" stroke-width="2"/></g>';
      setTimeout(function () { c.remove(); }, 900);
    }
  }
  function sellDone() {
    var r = last;
    react(r.sold >= pitchers * CUPS ? 'yay' : 'hmm');
    var left = pitchers * CUPS - r.sold;
    f.say('Milo sold ' + r.sold + ' cups' + (left > 0 ? ' and poured out ' + left + ' leftover cups.' : '. Sold out!'));
    later(function () { ledgerQ(0); }, 900);
  }

  /* ---------- ledger ---------- */
  function opts(right, wrongs) {
    var out = [right];
    wrongs.forEach(function (w) { if (out.indexOf(w) < 0 && out.length < 3) out.push(w); });
    var k = 1; while (out.length < 3) { var x = right + 100 * k * (k % 2 ? 1 : -1); if (out.indexOf(x) < 0) out.push(x); k++; }
    return GK.shuffle(out);
  }
  function ledgerQ(n) {
    phase = 'ledger'; busy = false; step = n;
    var r = last, p = PRICES[price];
    panel.innerHTML = '';
    var book = GK.el('div', { class: 'gk-ls-ledger' });
    book.appendChild(GK.el('h3', { text: '📒 Milo\'s ledger, day ' + (day + 1) }));
    var q, right, list;
    if (n === 0) {
      q = 'Sales: ' + r.sold + ' cups × ' + cents(p) + ' = ?';
      right = r.sales; list = opts(right, [r.sold * (p + 25), p > 25 ? r.sold * (p - 25) : r.sales + 500, pitchers * CUPS * p]);
      book.appendChild(GK.el('p', { class: 'gk-ls-q', text: q }));
      book.appendChild(GK.el('p', { class: 'gk-ls-hint', text: 'Tip: ' + cents(p) + ' is ' + (p === 25 ? 'a quarter of a dollar' : p === 50 ? 'half a dollar' : p === 75 ? 'three quarters of a dollar' : 'one dollar') + '.' }));
    } else {
      q = 'Profit: ' + money(r.sales) + ' sales − ' + money(r.costs) + ' costs = ?';
      right = r.profit; list = opts(right, [r.sales + r.costs, -right, right + 100]);
      book.appendChild(GK.el('p', { class: 'gk-ls-q', text: q }));
      book.appendChild(GK.el('p', { class: 'gk-ls-hint', text: 'Costs were ' + pitchers + ' pitchers × ' + money(cost()) + '. If costs are bigger than sales, it is a loss.' }));
    }
    ledger = { right: right, btns: [] };
    var row = GK.el('div', { class: 'gk-choices gk-ls-ans' });
    list.forEach(function (v) {
      var b = GK.el('button', { type: 'button', class: 'gk-choice', text: n === 0 ? money(v) : pm(v) });
      b.addEventListener('click', function () { answer(b, v); });
      ledger.btns.push({ b: b, v: v }); row.appendChild(b);
    });
    book.appendChild(row);
    panel.appendChild(book);
    f.say(n === 0 ? 'Work out how much money came in.' : 'Now take away what the lemonade cost.');
  }
  function answer(b, v) {
    if (busy || phase !== 'ledger') return;
    if (v === ledger.right) {
      busy = true; GK.good(b); GK.flash(b, true);
      if (step === 0 && L.profitQ) { f.say('Right! ' + money(v) + ' came in.', 'good'); later(function () { ledgerQ(1); }, 800); return; }
      f.say(step === 0 ? 'Right! Sales ' + money(last.sales) + ', costs ' + money(last.costs) + ', so profit is ' + pm(last.profit) + '.' : 'Right! Profit for the day: ' + pm(v) + '.', 'good');
      later(afterDay, 1100);
    } else {
      GK.bad(); GK.flash(b, false);
      f.say(step === 0 ? 'Not quite. Multiply the cups sold by the price of one cup.' : 'Not quite. Profit is sales minus costs. Check which number is bigger.', 'bad');
    }
  }
  function afterDay() {
    saved += last.profit; drawJar(true); react(last.profit > 0 ? 'yay' : 'hmm');
    if (last.profit > 0) GK.sfx.coin();
    var b = best(W(), cost());
    var msg = '';
    if (L.tip) msg = last.profit >= b.profit ? 'Perfect plan! That was the best profit possible today.' : 'Milo\'s tip: ' + cents(PRICES[b.pi]) + ' with ' + b.n + (b.n === 1 ? ' pitcher' : ' pitchers') + ' would have made ' + money(b.profit) + ' today.';
    else msg = 'Profit today: ' + pm(last.profit) + '.';
    day++;
    if (day >= L.days.length) { later(function () { weekOver(msg); }, 300); return; }
    panel.innerHTML = '';
    var nxt = GK.el('button', { type: 'button', class: 'gk-big', text: 'Next day ☀️', onclick: function () { GK.sfx.pop(); planPanel(); } });
    panel.appendChild(GK.el('div', { class: 'gk-ls-ledger' }, [GK.el('h3', { text: 'End of day ' + day }), GK.el('p', { class: 'gk-ls-q', text: msg }), nxt]));
    phase = 'next'; busy = false;
    f.say('Saved so far: ' + money(saved) + ' of the ' + money(goal) + ' goal.');
  }
  function weekOver(msg) {
    f.progress(L.days.length, L.days.length);
    if (saved >= goal) {
      GK.finish(f, {
        title: L.key === 'fair' ? 'Lemonade boss!' : 'Goal reached!',
        text: 'Milo saved ' + money(saved) + ' in ' + L.days.length + ' days. The goal was ' + money(goal) + '. You read the weather, set prices and kept the books like a real business owner.',
        sheet: root.dataset.sheet,
        onReplay: function () { start(L.key); },
      });
      return;
    }
    phase = 'retry'; busy = false;
    panel.innerHTML = '';
    var again = GK.el('button', { type: 'button', class: 'gk-big', text: 'Try the week again', onclick: function () { GK.sfx.pop(); start(L.key); } });
    panel.appendChild(GK.el('div', { class: 'gk-ls-ledger' }, [GK.el('h3', { text: 'The week is over' }), GK.el('p', { class: 'gk-ls-q', text: msg + ' Milo saved ' + money(saved) + ', but the goal is ' + money(goal) + '.' }), GK.el('p', { class: 'gk-ls-hint', text: 'Look for the price that gives the most money for the cups you make, and do not make more cups than people will buy.' }), again]));
    f.say('So close! The weather comes in the same order, so you can plan better this time.');
  }

  function start(key) {
    tok++;
    L = LEVELS.filter(function (l) { return l.key === key; })[0];
    day = 0; saved = 0; price = 1; pitchers = 2;
    var opt = 0; L.days.forEach(function (d) { opt += best(WEATHER[d[0]], d[1]).profit; });
    goal = Math.floor(opt * 0.75 / 100) * 100;
    f.area.innerHTML = '';
    info = GK.el('div', { class: 'gk-ls-info' });
    var w = buildScene(); svg = w.firstChild;
    panel = GK.el('div', { class: 'gk-ls-panel' });
    f.area.appendChild(info); f.area.appendChild(w); f.area.appendChild(panel);
    drawJar(false);
    planPanel();
  }

  f = GK.frame({ root: root, levels: LEVELS.map(function (l) { return { key: l.key, label: l.label }; }), rounds: 3, onLevel: start });
  start('open');

  GK.solve = function () {
    if (busy) return;
    if (phase === 'plan') {
      var b = best(W(), cost());
      pitchers = b.n;
      var s = panel.querySelector('.gk-ls-range'); s.value = String(b.pi); s.dispatchEvent(new Event('input'));
      openStand();
    } else if (phase === 'ledger') {
      ledger.btns.forEach(function (x) { if (x.v === ledger.right) x.b.click(); });
    } else if (phase === 'next' || phase === 'retry') {
      var btn = panel.querySelector('.gk-big'); if (btn) btn.click();
    }
  };
})();
