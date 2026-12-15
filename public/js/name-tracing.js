// Name tracing worksheet maker: draws a printable SVG worksheet from a child's name (or a class list).
(function () {
  var F = window.NT_FONTS, root = document.getElementById('nt');
  if (!F || !root) return;
  var form = root.querySelector('#nt-form'), preview = root.querySelector('#nt-sheet'), count = root.querySelector('#nt-count');
  var FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif', W = 850;
  var SIZES = { big: 84, medium: 62, small: 46 };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function opts() {
    var v = function (n) { var el = form.elements[n]; return el ? (el.type === 'checkbox' ? el.checked : el.value) : ''; };
    return { name: v('name'), list: v('list'), cs: v('case'), style: v('style'), size: v('size'), paper: v('paper'), fade: v('fade'), picture: v('picture'), trace: v('trace') };
  }
  function clean(name, cs, font) {
    name = (name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    if (cs === 'upper') name = name.toUpperCase();
    else if (cs === 'lower') name = name.toLowerCase();
    else name = name.toLowerCase().replace(/(^|[\s'-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
    return name.split('').filter(function (c) { return font.g[c]; }).join('');
  }
  function textWidth(str, font) { var w = 0; for (var i = 0; i < str.length; i++) w += font.g[str[i]][0]; return w; }
  // Glyph paths use only M and L, so place them with absolute numbers (keeps dots evenly spaced at any size)
  function glyphs(str, font, x, base, s, upto) {
    var out = '';
    for (var i = 0; i < str.length && i < upto; i++) {
      var g = font.g[str[i]];
      if (g[1]) {
        var n = 0;
        out += g[1].replace(/-?\d+(\.\d+)?/g, function (m) { n++; return n % 2 ? (x + (+m) * s).toFixed(1) : (base - (+m) * s).toFixed(1); }) + ' ';
      }
      x += g[0] * s;
    }
    return out.trim();
  }
  function star(cx, cy, r) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); }
    return '<polygon points="' + p.join(' ') + '" fill="#fff" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/>';
  }

  function sheet(o, rawName) {
    var font = F[o.style] || F.print, H = o.paper === 'a4' ? 1202 : 1100;
    var name = clean(rawName, o.cs, font), sample = !name;
    if (sample) name = clean('Ava', o.cs, font);
    var left = 62, right = W - 62 - 64, avail = right - left - 16;
    var cap = SIZES[o.size] || SIZES.medium, s = cap / font.cap;
    var tw = textWidth(name, font);
    if (tw * s > avail) s = avail / tw;
    var asc = font.asc * s, desc = font.desc * s, pad = Math.max(16, font.cap * s * 0.32);
    var rowH = asc + desc + pad;
    var top = 172, bottom = o.picture ? H - 300 : H - 70;
    var rows = Math.max(3, Math.min(10, Math.floor((bottom - top) / rowH)));
    var extra = ((bottom - top) - rows * rowH) / rows;
    rowH += Math.min(extra, rowH * 0.6); pad += Math.min(extra, rowH * 0.6);
    top += ((bottom - top) - rows * rowH) / 2;
    // Cursive strokes overlap themselves, so cursive always traces over light gray letters
    var gray = o.trace === 'gray' || o.style === 'cursive';
    var dot = Math.max(2.6, font.cap * s * 0.075), gap = Math.max(5.5, font.cap * s * 0.14);
    var svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Name tracing worksheet for ' + esc(sample ? 'a sample name' : name) + '">'];
    svg.push('<rect x="20" y="20" width="810" height="' + (H - 40) + '" rx="28" fill="#fff" stroke="#222" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>');
    var title = sample ? 'My Name Practice' : name + "'s Name Practice";
    var tsize = title.length > 26 ? 34 : 44;
    svg.push('<text x="425" y="94" text-anchor="middle" font-family="' + FONT + '" font-size="' + tsize + '" font-weight="700" fill="#fff" stroke="#222" stroke-width="3" paint-order="stroke">' + esc(title) + '</text>');
    svg.push('<text x="425" y="134" text-anchor="middle" font-family="' + FONT + '" font-size="19" fill="#222">' + (gray ? 'Trace the gray letters' : 'Trace the dots') + ', then write it on your own. Color a star for each row you finish!</text>');
    svg.push(star(62, 82, 20), star(788, 82, 20));
    for (var r = 0; r < rows; r++) {
      var y0 = top + r * rowH + pad / 2, base = y0 + asc;
      var yTop = base - font.cap * s, yMid = base - font.xh * s;
      svg.push('<line x1="' + left + '" y1="' + yTop.toFixed(1) + '" x2="' + right + '" y2="' + yTop.toFixed(1) + '" stroke="#5b8db8" stroke-width="2"/>');
      svg.push('<line x1="' + left + '" y1="' + yMid.toFixed(1) + '" x2="' + right + '" y2="' + yMid.toFixed(1) + '" stroke="#8fb9d6" stroke-width="2" stroke-dasharray="12 9"/>');
      svg.push('<line x1="' + left + '" y1="' + base.toFixed(1) + '" x2="' + right + '" y2="' + base.toFixed(1) + '" stroke="#d9603b" stroke-width="2.5"/>');
      var x = left + 12, kind, upto = name.length;
      if (r === 0) kind = 'model';
      else if (o.fade && r === rows - 1) kind = 'blank';
      else if (o.fade && r === rows - 2 && rows > 3) { kind = 'dots'; upto = 1; }
      else kind = 'dots';
      if (kind === 'model') svg.push('<path d="' + glyphs(name, font, x, base, s, upto) + '" fill="none" stroke="#222" stroke-width="' + (dot * 0.85).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>');
      else if (kind === 'dots' && gray) svg.push('<path d="' + glyphs(name, font, x, base, s, upto) + '" fill="none" stroke="#cfc6bb" stroke-width="' + (dot * 1.15).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>');
      else if (kind === 'dots') svg.push('<path d="' + glyphs(name, font, x, base, s, upto) + '" fill="none" stroke="#6b6158" stroke-width="' + dot.toFixed(1) + '" stroke-linecap="round" stroke-dasharray="0 ' + gap.toFixed(1) + '"/>');
      svg.push(star(right + 38, (yTop + base) / 2, Math.min(24, (base - yTop) * 0.42 + 6)));
    }
    if (o.picture) {
      var by = H - 282;
      svg.push('<rect x="62" y="' + by + '" width="726" height="212" rx="20" fill="#fff" stroke="#222" stroke-width="3"/>');
      svg.push('<text x="86" y="' + (by + 38) + '" font-family="' + FONT + '" font-size="24" font-weight="700" fill="#222">' + esc(sample ? 'Draw yourself here!' : 'This is me, ' + name + '!') + '</text>');
      svg.push('<text x="764" y="' + (by + 38) + '" text-anchor="end" font-family="' + FONT + '" font-size="17" fill="#6b6158">How many letters? ____</text>');
    }
    svg.push('<text x="805" y="' + (H - 32) + '" text-anchor="end" font-family="' + FONT + '" font-size="13" fill="#888">printablesprout.com</text>');
    svg.push('</svg>');
    return svg.join('');
  }

  function names(o) {
    var list = (o.list || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 40);
    return list.length ? list : [o.name];
  }
  function draw() {
    var o = opts(), n = names(o);
    preview.innerHTML = sheet(o, n[0]);
    if (count) count.textContent = n.length > 1 ? n.length + ' pages will print, one for each name. The preview shows the first.' : '';
  }
  function print() {
    var o = opts(), n = names(o);
    var old = document.getElementById('nt-print'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'nt-print';
    box.innerHTML = n.map(function (x) { return '<div class="nt-page">' + sheet(o, x) + '</div>'; }).join('');
    document.body.appendChild(box);
    var st = document.getElementById('nt-page-size');
    if (!st) { st = document.createElement('style'); st.id = 'nt-page-size'; document.head.appendChild(st); }
    st.textContent = '@page { size: ' + (o.paper === 'a4' ? 'A4' : 'letter') + ' portrait; margin: 0.3in; }';
    window.print();
  }
  form.addEventListener('input', draw);
  form.addEventListener('change', draw);
  form.addEventListener('submit', function (e) { e.preventDefault(); print(); });
  window.addEventListener('afterprint', function () { var b = document.getElementById('nt-print'); if (b) b.remove(); });
  draw();
})();
