import sys; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix; from animals import sitter, bush
SLUG = 'washing-hands-superhero'
RUBY = dict(skin='#e8b48f', hair='#8a3f1f', shirt='#f2b134', pants='#3d6fb8', shoes='#d7263d', pony=True)
CAPE = '#d7263d'
GRAN = dict(skin='#e7b48c', hair='#c9c4be', top='#4f9d8f', skirt='#5b4a7a', glasses=True, bun=True)
PUP = dict(color='#d9a066', chest='#fff1dc', ears='none', snout=False)

def cape(x, base, s=1, wave=0):
    """Ruby's red cape, drawn just before her so it sits behind her body."""
    return g(f'<path d="M-30 -196 Q 0 -206 30 -196 L {84+wave} {-46+wave*0.3} Q {10+wave*0.4} -24 {-84+wave*0.6} {-50+wave*0.4} Z" fill="{F(CAPE)}"/>'
             f'<path d="M-20 -150 L {-50+wave*0.5} -60 M20 -150 L {54+wave*0.8} -60" stroke="{_mix(CAPE, -.25)}" stroke-width="4" fill="none" stroke-linecap="round"/>', x, base, s)

def badge():
    """A yellow star badge on Ruby's shirt."""
    return '<path d="M0 -158 l 7 14 l 15 2 l -11 10 l 3 15 l -14 -8 l -14 8 l 3 -15 l -11 -10 l 15 -2 Z" fill="#fff6a8" stroke="#d99a2b" stroke-width="2.5"/>'

def mud(points):
    return ''.join(f'<circle cx="{px}" cy="{py}" r="{r}" fill="#6d4c33" opacity=".85"/>' for px, py, r in points)

def ruby(x, base, s=1, arm_up=False, extra='', wave=0):
    return cape(x, base, s, wave) + kid(x, base, s, arm_up=arm_up, holding=badge() + extra, **RUBY)

def puppy(x, base, s=1, flip=False):
    ears = ''.join(f'<ellipse cx="{sx*52}" cy="-196" rx="20" ry="42" fill="{F("#9c6b3c")}" transform="rotate({sx*-18} {sx*52} -230)"/>' for sx in (-1, 1))
    spot = '<ellipse cx="-28" cy="-120" rx="20" ry="16" fill="#b98049" opacity=".8"/>'
    collar = f'<path d="M-40 -158 Q 0 -140 40 -158" stroke="#3d6fb8" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="0" cy="-146" r="8" fill="{F("#f2b134")}"/>'
    return sitter(x, base, s, flip=flip, **PUP) + g(ears + spot + collar, x, base, s)

def bubbles(pts, c='#ffffff'):
    return ''.join(f'<circle cx="{px}" cy="{py}" r="{r}" fill="{c}" fill-opacity=".85" stroke="#9cc7e6" stroke-width="2.5"/><circle cx="{px-r*0.35:.0f}" cy="{py-r*0.35:.0f}" r="{max(2, r*0.22):.0f}" fill="#ffffff"/>' for px, py, r in pts)

def note(x, y, s=1, c='#8e6bbf'):
    return g(f'<ellipse cx="0" cy="0" rx="12" ry="9" fill="{c}" transform="rotate(-20)"/><path d="M10 -3 V -46 Q 24 -40 26 -26" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>', x, y, s)

def sparkle(x, y, r=18, c='#fff6a8'):
    return f'<path d="M{x} {y-r} Q {x+r*0.18} {y-r*0.18} {x+r} {y} Q {x+r*0.18} {y+r*0.18} {x} {y+r} Q {x-r*0.18} {y+r*0.18} {x-r} {y} Q {x-r*0.18} {y-r*0.18} {x} {y-r} Z" fill="{c}" stroke="#e6b422" stroke-width="2"/>'

def tiles(y0, y1, c='#d8eef2'):
    out = f'<rect x="0" y="{y0}" width="1200" height="{y1-y0}" fill="{F(c, "vert")}"/>'
    for yy in range(y0, y1, 60): out += f'<path d="M0 {yy} H 1200" stroke="#ffffff" stroke-width="3" opacity=".8"/>'
    for xx in range(0, 1200, 60): out += f'<path d="M{xx} {y0} V {y1}" stroke="#ffffff" stroke-width="3" opacity=".8"/>'
    return out

# 1. Backyard: Ruby in her cape with muddy hands and Biscuit, Grandma calls snack time from the door
s = Scene(sky='#cfe9f7')
s.add(sun(110, 100, 48), cloud(380, 90, .8))
s.add(ground('#a8d47a', 600))
s.add(f'<rect x="780" y="110" width="420" height="510" fill="{F("#f3d9b1", "vert")}"/><path d="M760 120 H 1200" stroke="#c0504d" stroke-width="24"/>')
s.add(f'<rect x="880" y="250" width="190" height="370" rx="8" fill="#fff8ec"/><rect x="892" y="262" width="166" height="358" fill="{F("#f6e7c8", "vert")}"/><rect x="1066" y="250" width="40" height="370" fill="{F("#8d5a2b", "cyl")}"/>')
s.add(grown_up(975, 640, .95, **GRAN))
s.add(f'<ellipse cx="300" cy="700" rx="90" ry="26" fill="{F("#7a5232", "vert")}"/>' + mud([(240, 690, 14), (360, 694, 12), (310, 676, 10)]))
s.add(f'<g transform="rotate(-30 395 690)"><rect x="390" y="590" width="12" height="90" rx="6" fill="{F("#8d5a2b", "cyl")}"/><path d="M380 680 H 412 L 408 720 Q 396 734 384 720 Z" fill="{F("#9aa3ad")}"/></g>')
s.add(bush(80, 610, .7))
s.add(puppy(170, 760, .6))
s.add(ruby(560, 750, 1.1, arm_up=True, wave=-18, extra=mud([(-58, -110, 6), (-48, -98, 5), (64, -240, 6), (74, -230, 5), (-20, -14, 7), (22, -8, 6), (-12, -60, 5)])))
s.save(SLUG, 'girl-in-red-cape-with-muddy-hands-and-puppy-grandma-calls-snack-time',
       'Ruby in a red superhero cape with muddy hands playing in the backyard with her puppy Biscuit while Grandma calls from the kitchen door')

# 2. At the sink: Ruby scrubs with bubbles on her step stool, Grandma hums
s = Scene(sky='#eaf6fb')
s.add(tiles(0, 560))
s.add(f'<rect x="520" y="70" width="300" height="230" rx="24" fill="{F("#ffffff", "vert")}"/><rect x="538" y="88" width="264" height="194" rx="16" fill="{F("#bfe3f5", "vert")}"/><path d="M570 120 L 640 100 M570 160 L 700 110" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
s.add(f'<rect x="900" y="110" width="20" height="120" rx="8" fill="#b0b8c4"/><path d="M860 130 H 960" stroke="#b0b8c4" stroke-width="10" stroke-linecap="round"/><rect x="872" y="130" width="76" height="120" rx="14" fill="{F("#ffffff", "cyl")}"/>')
s.add(ruby(440, 622, 1.05))
s.add(f'<rect x="0" y="560" width="760" height="240" fill="{F("#e9eef2", "vert")}"/><rect x="0" y="548" width="760" height="24" rx="10" fill="{F("#ffffff", "vert")}"/>')
s.add(f'<ellipse cx="440" cy="572" rx="160" ry="20" fill="{F("#cfe3ee", "vert")}"/>')
s.add(f'<path d="M600 556 V 480 Q 600 456 572 456 H 556" stroke="#b0b8c4" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="588" y="540" width="26" height="18" rx="6" fill="#9aa3ad"/><path d="M556 470 V 540" stroke="#8fd0f0" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
s.add(f'<rect x="660" y="470" width="56" height="80" rx="14" fill="{F("#ff8fab", "cyl")}"/><rect x="678" y="446" width="20" height="28" rx="6" fill="#ffffff"/><path d="M688 446 H 710" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>')
s.add(bubbles([(372, 520, 18), (396, 500, 14), (360, 494, 11), (508, 520, 18), (486, 500, 14), (520, 492, 11), (440, 520, 12), (420, 440, 9), (470, 420, 11), (340, 430, 8), (520, 400, 9), (330, 540, 10), (540, 560, 9), (440, 566, 14)]))
s.add(grown_up(960, 800, 1.0, **GRAN))
s.add(note(820, 330, 1.0), note(1080, 300, 1.0, '#d7263d'), note(760, 420, .8, '#43a047'), note(1120, 420, .85, '#3d6fb8'))
s.save(SLUG, 'girl-scrubbing-soapy-hands-at-sink-grandma-humming',
       'Ruby at the sink scrubbing her soapy hands with bubbles floating up while Grandma hums along and music notes fill the air')

# 3. Captain Clean Hands: Ruby shows her clean hands at the snack table, Grandma claps, Biscuit watches
s = Scene(sky='#fdf3e3')
s.add(f'<rect x="0" y="0" width="1200" height="600" fill="{F("#fbe6c8", "vert")}"/>')
s.add(f'<rect x="0" y="600" width="1200" height="200" fill="{F("#c9a27e", "vert")}"/><rect x="0" y="592" width="1200" height="12" fill="#ffffff"/>')
s.add(window(820, 90, 280, 230))
s.add(ruby(400, 740, 1.12, arm_up=True, wave=22))
s.add(''.join(sparkle(px, py, r) for px, py, r in ((470, 400, 22), (520, 450, 14), (420, 370, 12), (310, 560, 16), (270, 600, 11))))
s.add(table(600, 520, 420))
s.add(f'<ellipse cx="760" cy="514" rx="90" ry="22" fill="{F("#ffffff")}"/>' + ''.join(f'<path d="M{px} 510 a 26 14 0 0 1 52 0 Z" fill="{F("#d7263d")}"/><path d="M{px+6} 506 a 20 8 0 0 1 40 0 Z" fill="#fff4d6"/>' for px in (700, 740, 780)))
s.add(f'<rect x="870" y="470" width="44" height="52" rx="10" fill="{F("#8fd0f0", "cyl")}"/>')
s.add(grown_up(1080, 780, .95, **GRAN))
s.add(f'<path d="M1010 610 l -16 -10 M1016 590 l -20 0 M1010 572 l -16 10" stroke="#e6b422" stroke-width="6" stroke-linecap="round"/>')
s.add(puppy(170, 780, .62))
s.save(SLUG, 'girl-superhero-showing-clean-hands-at-snack-table',
       'Ruby in her red cape holding up her clean hands in a superhero pose by the snack table with apple slices while Grandma claps and Biscuit watches')
print('ok')
