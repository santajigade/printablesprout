import sys; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'leo-and-the-sparkly-teeth'
PJ = '#3d6fb8'
LEO = dict(skin='#f0c7a0', hair='#3a2a20', shirt=PJ, pants=PJ, shoes='#f2b134', pony=False)
DAD = dict(skin='#d9a07a', hair='#2e221a', top='#d7263d', skirt='#3b3550', glasses=False, bun=False)
BRUSH = '#43a047'

def rocket(x, y, s=1, r=0):
    return g(f'<path d="M0 -12 Q 6 -4 5 8 L -5 8 Q -6 -4 0 -12 Z" fill="#ffffff"/><path d="M-5 4 L -9 10 L -5 9 Z M5 4 L 9 10 L 5 9 Z" fill="#f2b134"/><path d="M-3 9 L 0 15 L 3 9 Z" fill="#f28b2b"/>', x, y, s, r)

def pj_print():
    pts = [(-22, -160, 20), (18, -150, -15), (-10, -118, 10), (26, -104, 25), (-30, -96, -20), (-16, -60, 0), (16, -40, 15), (16, -74, -10)]
    return ''.join(rocket(x, y, 1, r) for x, y, r in pts)

def toothbrush_mouth():
    """Toothbrush in the raised hand, head at Leo's mouth, with a little foam."""
    return (f'<path d="M66 -238 L 14 -246" stroke="{F(BRUSH, "cyl")}" stroke-width="11" stroke-linecap="round"/>'
            f'<rect x="-4" y="-254" width="24" height="12" rx="4" fill="#ffffff" stroke="#9cc7e6" stroke-width="2"/>'
            f'<circle cx="-8" cy="-240" r="5" fill="#ffffff"/><circle cx="-14" cy="-234" r="4" fill="#ffffff"/><circle cx="-4" cy="-230" r="3" fill="#ffffff"/>')

def big_grin():
    return (f'<path d="M-26 -250 Q 0 -206 26 -250 Z" fill="#7a2e2e" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
            f'<path d="M-11 -233 Q 0 -239 11 -233 Q 0 -228 -11 -233 Z" fill="#e57373"/>'
            f'<path d="M-24 -249 Q 0 -244 24 -249 L 20 -238 Q 0 -232 -20 -238 Z" fill="#ffffff"/>'
            + f'<path d="M12 -252 l 2 -5 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 Z" fill="#fff6a8"/>')

def leo(x, base, s=1, arm_up=False, extra=''):
    return kid(x, base, s, arm_up=arm_up, holding=pj_print() + extra, **LEO)

def dad(x, base, s=1, brush=False):
    b = (f'<g transform="translate({x},{base}) scale({s})"><path d="M66 -150 L 66 -232" stroke="{BRUSH}" stroke-width="10" stroke-linecap="round"/>'
         f'<rect x="58" y="-252" width="16" height="26" rx="4" fill="#ffffff" stroke="#9cc7e6" stroke-width="2"/></g>') if brush else ''
    return grown_up(x, base, s, **DAD) + b

def sparkle(x, y, r=18, c='#fff6a8'):
    return f'<path d="M{x} {y-r} Q {x+r*0.18} {y-r*0.18} {x+r} {y} Q {x+r*0.18} {y+r*0.18} {x} {y+r} Q {x-r*0.18} {y+r*0.18} {x-r} {y} Q {x-r*0.18} {y-r*0.18} {x} {y-r} Z" fill="{c}"/>'

def note(x, y, s=1, c='#8e6bbf'):
    return g(f'<ellipse cx="0" cy="0" rx="12" ry="9" fill="{c}" transform="rotate(-20)"/><path d="M10 -3 V -46 Q 24 -40 26 -26" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>', x, y, s)

def tiles(y0, y1, c='#cfe8f2'):
    out = f'<rect x="0" y="{y0}" width="1200" height="{y1-y0}" fill="{F(c, "vert")}"/>'
    for yy in range(y0, y1, 60): out += f'<path d="M0 {yy} H 1200" stroke="#ffffff" stroke-width="3" opacity=".8"/>'
    for xx in range(0, 1200, 60): out += f'<path d="M{xx} {y0} V {y1}" stroke="#ffffff" stroke-width="3" opacity=".8"/>'
    return out

# 1. Leo zooms down the hall toward bed, Dad holds his toothbrush
s = Scene(sky='#f6e7c8')
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#c9a27e", "vert")}"/>')
s.add(f'<rect x="0" y="590" width="1200" height="14" fill="#ffffff"/>')
s.add(f'<rect x="820" y="180" width="300" height="420" rx="10" fill="{F("#ffe9c2", "vert")}"/><rect x="808" y="168" width="324" height="432" rx="12" fill="none" stroke="#ffffff" stroke-width="16"/>')
s.add(f'<rect x="860" y="470" width="230" height="90" rx="20" fill="{F("#8e6bbf", "vert")}"/><rect x="860" y="430" width="80" height="50" rx="20" fill="{F("#ffffff")}"/><rect x="850" y="400" width="24" height="200" rx="8" fill="{F("#b97a45", "cyl")}"/>')
s.add(f'<rect x="120" y="150" width="200" height="150" rx="10" fill="#ffffff"/><rect x="136" y="166" width="168" height="118" rx="6" fill="#1f2a5a"/>' + ''.join(sparkle(px, py, 8, '#fff6a8') for px, py in ((170, 200), (250, 190), (210, 250), (280, 260))) + f'<circle cx="190" cy="230" r="14" fill="{F("#fff4c2")}"/>')
s.add(dad(260, 760, 1.0, brush=True))
s.add(f'<g transform="rotate(8 620 740)">' + leo(620, 740, 1.05, arm_up=True) + '</g>')
s.add(f'<path d="M470 520 h -60 M480 570 h -80 M470 620 h -60" stroke="#b9a27e" stroke-width="7" stroke-linecap="round"/>')
s.save(SLUG, 'boy-in-rocket-pajamas-running-to-bed-dad-holding-toothbrush',
       'Leo in blue rocket pajamas running down the hall toward bed while Dad holds a green toothbrush and smiles')

# 2. Leo brushes on his step stool while Dad sings
s = Scene(sky='#eaf6fb')
s.add(tiles(0, 600))
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#9fb8c9", "vert")}"/>')
s.add(f'<rect x="90" y="90" width="300" height="280" rx="24" fill="{F("#ffffff", "vert")}"/><rect x="108" y="108" width="264" height="244" rx="16" fill="{F("#bfe3f5", "vert")}"/><path d="M140 140 L 200 120 M140 180 L 260 130" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
s.add(f'<rect x="200" y="470" width="80" height="230" rx="16" fill="{F("#ffffff", "cyl")}"/><path d="M90 430 H 390 Q 390 500 240 500 Q 90 500 90 430 Z" fill="{F("#ffffff", "vert")}"/><rect x="230" y="398" width="20" height="40" rx="6" fill="#b0b8c4"/><path d="M230 404 h -30" stroke="#b0b8c4" stroke-width="10" stroke-linecap="round"/>')
s.add(shadow(430, 770, 120), f'<rect x="330" y="640" width="200" height="40" rx="10" fill="{F("#f2b134", "vert")}"/><rect x="346" y="676" width="30" height="94" rx="8" fill="{F("#d99a2b", "cyl")}"/><rect x="484" y="676" width="30" height="94" rx="8" fill="{F("#d99a2b", "cyl")}"/>')
s.add(leo(430, 650, 1.0, arm_up=True, extra=toothbrush_mouth()))
s.add(dad(900, 770, 1.05))
s.add('<path d="M884 446 Q 900 472 916 446 Z" fill="#7a2e2e" stroke="#3a2a20" stroke-width="3.5" stroke-linejoin="round"/>')
s.add(note(780, 170, 1.1), note(1000, 120, 1.0, '#d7263d'), note(700, 260, .8, '#43a047'), note(1090, 260, .9, '#3d6fb8'))
s.save(SLUG, 'boy-brushing-teeth-on-step-stool-while-dad-sings',
       'Leo standing on a step stool at the bathroom sink brushing his teeth while Dad sings and music notes float around them')

# 3. Big sparkly smile in the mirror
s = Scene(sky='#eaf6fb')
s.add(tiles(0, 800, '#d6eef7'))
s.add(f'<rect x="140" y="40" width="920" height="720" rx="60" fill="{F("#cfeaf7", "vert")}"/>')
s.add(f'<path d="M220 160 L 380 100 M220 240 L 480 120" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity=".6"/>')
s.add(f'<g clip-path="url(#mirror)">' + leo(600, 1060, 2.2, extra=big_grin()) + '</g>')
s.add('<defs><clipPath id="mirror"><rect x="140" y="40" width="920" height="720" rx="60"/></clipPath></defs>')
s.add(f'<rect x="140" y="40" width="920" height="720" rx="60" fill="none" stroke="{F("#f2b134", "cyl")}" stroke-width="34"/>')
s.add(f'<rect x="140" y="40" width="920" height="720" rx="60" fill="none" stroke="#ffe08a" stroke-width="8"/>')
for px, py, r in ((330, 230, 34), (880, 220, 40), (300, 520, 26), (920, 520, 30), (470, 140, 20), (760, 130, 24), (600, 680, 22)):
    s.add(sparkle(px, py, r))
s.save(SLUG, 'boy-smiling-big-with-sparkly-clean-teeth-in-mirror',
       'Leo grinning in the bathroom mirror with shiny clean teeth and little sparkles all around')
print('ok')
