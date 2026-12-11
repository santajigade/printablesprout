import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-elves-and-the-shoemaker'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
SHOEMAKER = dict(skin='#e7b48c', hair='#e4e0da', top='#7a5a3a', skirt='#4a4a5a', glasses=True, bun=False)
WIFE = dict(skin='#eab894', hair='#a58a72', top='#4f8a72', skirt='#6a4a5a', glasses=False, bun=True)
ELF_A = dict(skin='#f1c29b', hair='#c8642b')   # the elf with orange hair
ELF_B = dict(skin='#d9a27a', hair='#3a2418')   # the elf with dark hair
LEATHER = '#8a4f2a'

def workshop(night=True, wall='#6b4c3a'):
    out = f'<rect x="0" y="0" width="1200" height="800" fill="{F(wall, "vert")}"/>'
    out += ''.join(f'<rect x="0" y="{y}" width="1200" height="3" fill="{_mix(wall, -.15)}" opacity=".6"/>' for y in range(60, 600, 62))
    out += f'<rect x="0" y="600" width="1200" height="200" fill="{F("#8a6a4a", "vert")}"/>'
    out += ''.join(f'<rect x="{x}" y="600" width="4" height="200" fill="#6f5238" opacity=".6"/>' for x in range(0, 1200, 120))
    return out

def snowy_night_window(x, y, w=230, h=200):
    out = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#d9c3a3"/>'
           f'<rect x="{x+14}" y="{y+14}" width="{w-28}" height="{h-28}" rx="6" fill="{F("#22305e", "sky")}"/>'
           f'<circle cx="{x+w-60}" cy="{y+60}" r="22" fill="{F("#fff4c2")}"/>')
    out += ''.join(f'<circle cx="{x + 28 + (i*71) % (w-56)}" cy="{y + 30 + (i*43) % (h-70)}" r="3.5" fill="#ffffff"/>' for i in range(14))
    out += f'<rect x="{x+14}" y="{y+h-44}" width="{w-28}" height="30" fill="#f4f7fb"/>'
    out += f'<rect x="{x+w/2-5}" y="{y+14}" width="10" height="{h-28}" fill="#d9c3a3"/><rect x="{x+14}" y="{y+h/2-5}" width="{w-28}" height="10" fill="#d9c3a3"/>'
    return out

def candle(x, y, glow=True):
    out = ''
    if glow:
        out += f'<circle cx="{x}" cy="{y-66}" r="120" fill="#ffd77a" opacity=".10"/><circle cx="{x}" cy="{y-66}" r="60" fill="#ffe7a3" opacity=".25"/>'
    out += (f'<ellipse cx="{x}" cy="{y}" rx="34" ry="10" fill="{F("#b7a18a")}"/>'
            f'<rect x="{x-12}" y="{y-56}" width="24" height="54" rx="5" fill="{F("#fbf1dc", "cyl")}"/>'
            f'<path d="M{x} {y-92} Q {x+14} {y-70} {x} {y-58} Q {x-14} {y-70} {x} {y-92} Z" fill="{F("#ffb43a")}"/><path d="M{x} {y-80} Q {x+6} {y-68} {x} {y-62} Q {x-6} {y-68} {x} {y-80} Z" fill="#fff3b0"/>')
    return out

def leather_apron(x, base, s=1, c='#a0663a'):
    a = (f'<path d="M-34 -250 H 34 L 38 -196 Q 54 -190 56 -178 L 62 -116 Q 0 -100 -62 -116 L -56 -178 Q -54 -190 -38 -196 Z" fill="{F(c)}"/>'
         f'<path d="M-24 -170 H 24 V -142 H -24 Z" fill="none" stroke="#6e3f1f" stroke-width="3" stroke-dasharray="6 5"/>')
    return g(a, x, base, s)

def shoe(x, y, s=1, c=LEATHER, flip=False):
    sx = -s if flip else s
    inner = (f'<path d="M-46 0 Q -50 -26 -30 -34 L -6 -38 Q 8 -60 26 -56 Q 36 -40 40 -22 Q 56 -18 58 -4 Q 58 6 46 6 H -40 Q -48 6 -46 0 Z" fill="{F(c)}"/>'
             f'<path d="M-48 4 H 56" stroke="{_mix(c, -.45)}" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M4 -42 L 14 -30 M12 -48 L 22 -36" stroke="#f2e6d0" stroke-width="3" stroke-linecap="round"/>')
    return f'<g transform="translate({x},{y}) scale({sx},{s})">{inner}</g>'

def leather_piece(x, y, s=1, r=0, c=LEATHER):
    return g(f'<path d="M-60 -30 Q -10 -50 50 -34 Q 76 -10 54 26 Q 0 42 -54 26 Q -78 0 -60 -30 Z" fill="{F(c)}"/>'
             f'<path d="M-36 -6 Q 0 -22 34 -8 Q 40 8 30 14 Q 0 22 -32 12 Q -42 2 -36 -6 Z" fill="none" stroke="#f2e6d0" stroke-width="3" stroke-dasharray="7 6"/>', x, y, s, r)

def elf(x, base, s=1, skin='#f1c29b', hair='#c8642b', shirt='#bfa67a', pants='#a68d63', shoes=None, arm_up=False, vest=None, holding='', patches=True):
    """Our own little elf: a small child shape with pointy ears. Rags before, new clothes after."""
    ears = (f'<path d="M-54 -286 L -104 -316 L -58 -246 Z" fill="{F(skin)}"/><path d="M54 -286 L 104 -316 L 58 -246 Z" fill="{F(skin)}"/>'
            f'<path d="M-62 -280 L -88 -296 L -62 -258 Z" fill="{_mix(skin, -.12)}"/><path d="M62 -280 L 88 -296 L 62 -258 Z" fill="{_mix(skin, -.12)}"/>')
    over = ''
    if patches:
        over += (f'<rect x="-22" y="-136" width="22" height="20" fill="{_mix(shirt, -.18)}" transform="rotate(-8 -11 -126)"/>'
                 f'<path d="M-30 -96 L -20 -86 L -10 -96 L 0 -86 L 10 -96 L 20 -86 L 30 -96" stroke="{_mix(shirt, -.3)}" stroke-width="3" fill="none"/>')
    if vest:
        over += (f'<path d="M-34 -184 Q -40 -160 -36 -96 L -8 -92 L -6 -184 Z" fill="{F(vest)}"/><path d="M34 -184 Q 40 -160 36 -96 L 8 -92 L 6 -184 Z" fill="{F(vest)}"/>'
                 f'<circle cx="12" cy="-160" r="4" fill="#ffd34d"/><circle cx="12" cy="-134" r="4" fill="#ffd34d"/><circle cx="12" cy="-108" r="4" fill="#ffd34d"/>')
    return g(ears, x, base, s) + kid(x, base, s, skin=skin, hair=hair, shirt=shirt, pants=pants, shoes=shoes or skin, pony=False, arm_up=arm_up, holding=holding) + g(over, x, base, s)

def curtain(x, y, w, h, c='#b23a3a'):
    folds = ''.join(f'<path d="M{x + i*w/6} {y+10} Q {x + i*w/6 + 14} {y + h/2} {x + i*w/6 - 6} {y+h}" stroke="{_mix(c, -.3)}" stroke-width="6" fill="none" opacity=".7"/>' for i in range(1, 6))
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{F(c, "cyl")}"/>' + folds +
            f'<rect x="{x-20}" y="{y-14}" width="{w+60}" height="18" rx="9" fill="{F("#5a3a28", "vert")}"/>')

def shelf(x, y, w=300, items=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="16" rx="5" fill="{F("#a8773f", "vert")}"/><path d="M{x+20} {y+16} l 0 30 l 30 -30 Z M{x+w-20} {y+16} l 0 30 l -30 -30 Z" fill="#8a5f2f"/>' + items

def notes(x, y):
    return (f'<g fill="#ffe28a"><circle cx="{x}" cy="{y}" r="9"/><rect x="{x+7}" y="{y-40}" width="4" height="40"/><path d="M{x+11} {y-40} q 16 6 14 22" stroke="#ffe28a" stroke-width="4" fill="none"/>'
            f'<circle cx="{x+50}" cy="{y-24}" r="9"/><rect x="{x+57}" y="{y-64}" width="4" height="40"/></g>')

# 1. The poor shoemaker cuts his very last piece of leather by candlelight
s = Scene()
s.add(workshop())
s.add(snowy_night_window(860, 90))
s.add(shelf(80, 200, 320, shoe(150, 196, .55, '#c9b49a') ))   # one old shoe form on an almost empty shelf
s.add(grown_up(560, 700, 1.0, **SHOEMAKER), leather_apron(560, 700, 1.0))
s.add(table(240, 548, 700, '#7a4f2c', '#a8773f'))
s.add(f'<g transform="translate(560,540) scale(1.2,.45)">' + leather_piece(0, 0) + '</g>')
s.add(f'<ellipse cx="500" cy="536" rx="18" ry="11" fill="{F(SHOEMAKER["skin"])}"/><ellipse cx="622" cy="534" rx="18" ry="11" fill="{F(SHOEMAKER["skin"])}"/>')
s.add(candle(820, 546))
s.add(f'<rect x="320" y="524" width="70" height="18" rx="6" fill="{F("#9aa5ad", "vert")}"/><rect x="384" y="527" width="34" height="12" rx="4" fill="#6e4a2a"/>')   # awl and wooden handle
s.add(f'<circle cx="290" cy="532" r="12" fill="{F("#e8d6b8")}"/><path d="M290 532 q 40 -30 80 -4" stroke="#e8d6b8" stroke-width="3" fill="none"/>')   # spool of thread
s.save(SLUG, 'poor-shoemaker-cutting-last-piece-of-leather-by-candlelight', 'An old shoemaker in a leather apron cutting his last piece of leather at a wooden workbench by candlelight on a snowy night')

# 2. Two little elves sew shoes at midnight while the shoemaker and his wife peek from behind a curtain
s = Scene()
s.add(workshop(wall='#4e3a33'))
s.add(snowy_night_window(880, 70, 220, 190))
s.add(grown_up(300, 650, .92, **SHOEMAKER), grown_up(392, 660, .8, **WIFE))
s.add(curtain(30, 90, 260, 570))
s.add(table(430, 520, 720, '#7a4f2c', '#a8773f'))
s.add(candle(1080, 518))
s.add(elf(640, 520, .5, **ELF_A, arm_up=True, holding='<rect x="58" y="-262" width="12" height="46" rx="4" fill="#6e4a2a"/><rect x="46" y="-276" width="40" height="20" rx="5" fill="#9aa5ad"/>'))
s.add(elf(880, 520, .5, **ELF_B, holding='<path d="M54 -104 q 30 -40 70 -10" stroke="#f2e6d0" stroke-width="3" fill="none"/><path d="M120 -116 l 16 -10" stroke="#cfd6dc" stroke-width="3"/>'))
s.add(shoe(760, 512, .8, LEATHER), shoe(530, 512, .7, LEATHER, flip=True), shoe(1000, 512, .7, '#6e3f1f'))
s.add(f'<text x="600" y="330" font-family="{FONT}" font-size="34" font-weight="bold" fill="#ffe28a" transform="rotate(-8 600 330)">tap tap</text>')
s.add(f'<text x="900" y="350" font-family="{FONT}" font-size="30" font-weight="bold" fill="#ffe28a" transform="rotate(6 900 350)">stitch!</text>')
s.save(SLUG, 'two-little-elves-sewing-shoes-at-midnight-shoemaker-and-wife-peeking', 'Two tiny elves in patched rags tapping and stitching shoes on the workbench at midnight while the shoemaker and his wife peek out from behind a red curtain')

# 3. Christmas time: the elves find their new tiny clothes and dance for joy
s = Scene()
s.add(workshop(wall='#5a4236'))
s.add(snowy_night_window(840, 60, 240, 200))
s.add(f'<path d="M60 70 Q 330 150 600 70" stroke="#2e7d32" stroke-width="14" fill="none" stroke-linecap="round"/>')
s.add(''.join(f'<circle cx="{110 + i*96}" cy="{98 + 26*math.sin(i*0.9)}" r="11" fill="{F(c)}"/>' for i, c in enumerate(['#d7263d', '#ffd34d', '#d7263d', '#ffd34d', '#d7263d'])))
s.add(grown_up(185, 650, .84, **SHOEMAKER), grown_up(268, 660, .74, **WIFE))
s.add(curtain(20, 120, 150, 540))
s.add(table(300, 560, 820, '#7a4f2c', '#a8773f'))
s.add(candle(1060, 558))
s.add(elf(520, 560, .58, **ELF_A, shirt='#d7263d', pants='#3d6fb8', shoes='#2e7d32', vest='#2e7d32', arm_up=True, patches=False))
s.add(elf(800, 560, .58, **ELF_B, shirt='#2e7d32', pants='#8e3fa8', shoes='#d7263d', vest='#f2b134', arm_up=True, patches=False))
s.add(notes(620, 250), notes(900, 230))
s.add(''.join(f'<path d="M{x} {y-16} L {x+5} {y-5} L {x+16} {y} L {x+5} {y+5} L {x} {y+16} L {x-5} {y+5} L {x-16} {y} L {x-5} {y-5} Z" fill="#fff1a8"/>' for x, y in ((420, 300), (700, 210), (960, 330), (680, 400))))
# the old rags left folded on the table
s.add(f'<rect x="940" y="528" width="80" height="30" rx="8" fill="{F("#bfa67a")}"/><rect x="950" y="510" width="60" height="22" rx="7" fill="{F("#a68d63")}"/>')
s.save(SLUG, 'happy-elves-dancing-in-new-tiny-clothes-christmas-gift', 'Two happy elves dancing on the workbench in tiny new coats, waistcoats, pants and shoes at Christmas time while the shoemaker and his wife smile from behind the curtain')
print('ok')
