import sys, math; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix, _cheeks
SLUG = 'the-north-wind-and-the-sun'
WIND, SUN = '#dbe5f0', '#ffcf3f'
MAN = dict(skin='#d9a07a', hair='#5a3420', top='#3d6fb8', skirt='#5b4a3a', glasses=False, bun=False)
CLOAK, CAP = '#c8323c', '#8d5a2b'

def eye_pair(y, dx, r=9, look=0):
    return ''.join(f'<ellipse cx="{sx*dx+look}" cy="{y}" rx="{r*0.75:.1f}" ry="{r}" fill="{INK}"/><circle cx="{sx*dx+look+2.5}" cy="{y-4}" r="{r*0.3:.1f}" fill="#fff"/>' for sx in (-1, 1))

def north_wind(x, y, s=1, mood='proud', blow=False):
    """A big puffy cloud with a face. It faces right. mood: proud, puff, tired, kind."""
    puffs = ((-120, 30, 58), (-60, -30, 80), (30, -55, 90), (115, -15, 72), (150, 40, 52), (-150, 60, 40), (60, 50, 70), (-40, 50, 70))
    body = ''.join(f'<circle cx="{px}" cy="{py}" r="{pr}" fill="{F(WIND)}"/>' for px, py, pr in puffs)
    body += f'<rect x="-150" y="20" width="300" height="80" rx="40" fill="{F(WIND, "vert")}"/>'
    fx = 20
    face = ''
    if mood == 'tired':
        face += f'<path d="M{fx-48} 0 q 12 8 24 0 M{fx+24} 0 q 12 8 24 0" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    else:
        face += g(eye_pair(0, 36, 10, 6), fx, 0)
    if mood == 'proud':
        face += f'<path d="M{fx-56} -26 L {fx-20} -18 M{fx+20} -18 L {fx+56} -26" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
        face += f'<path d="M{fx-18} 38 Q {fx+6} 54 {fx+30} 36" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    if mood == 'puff':
        face += f'<path d="M{fx-56} -22 L {fx-22} -28 M{fx+22} -28 L {fx+56} -22" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
        face += f'<circle cx="{fx-46}" cy="34" r="26" fill="#c9d8ea"/><circle cx="{fx+66}" cy="34" r="26" fill="#c9d8ea"/>'
        face += f'<ellipse cx="{fx+20}" cy="42" rx="13" ry="16" fill="#5a3a3a"/>'
    if mood == 'tired':
        face += f'<ellipse cx="{fx+10}" cy="42" rx="16" ry="10" fill="#5a3a3a"/>'
    if mood == 'kind':
        face += f'<path d="M{fx-14} 36 Q {fx+4} 50 {fx+22} 36" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    if mood != 'puff':
        face += g(_cheeks(24, 52, 12), fx, 0)
    out = body + face
    if blow:
        out += wind_lines(fx + 40, 42)
    return g(out, x, y, s)

def wind_lines(x0, y0):
    out = ''
    for i, (dy, ln, w) in enumerate(((-40, 520, 10), (0, 640, 12), (44, 560, 10), (90, 460, 8))):
        y = y0 + dy
        out += f'<path d="M{x0} {y} C {x0+ln*0.3} {y-40} {x0+ln*0.6} {y+40} {x0+ln} {y}" stroke="#ffffff" stroke-width="{w}" fill="none" stroke-linecap="round" opacity=".9"/>'
        cx = x0 + ln
        out += f'<path d="M{cx} {y} q 30 -4 30 -28 q -2 -22 -22 -20 q -16 4 -10 18" stroke="#ffffff" stroke-width="{w-2}" fill="none" stroke-linecap="round" opacity=".9"/>'
    return out

def sun_face(x, y, r=90, mood='smile', look=0):
    out = sun(x, y, r, SUN)
    out += g(eye_pair(-r*0.1, r*0.3, r*0.11, look), x, y)
    out += f'<circle cx="{x-r*0.5:.0f}" cy="{y+r*0.25:.0f}" r="{r*0.14:.0f}" fill="#f28b5b" opacity=".55" filter="url(#blush)"/><circle cx="{x+r*0.5:.0f}" cy="{y+r*0.25:.0f}" r="{r*0.14:.0f}" fill="#f28b5b" opacity=".55" filter="url(#blush)"/>'
    out += f'<path d="M{x-r*0.28:.0f} {y+r*0.3:.0f} Q {x} {y+r*0.58:.0f} {x+r*0.28:.0f} {y+r*0.3:.0f}" stroke="{INK}" stroke-width="{max(4, r*0.06):.0f}" fill="none" stroke-linecap="round"/>'
    return out

def cap(tilt=0):
    return (f'<g transform="rotate({tilt} 0 -352)"><path d="M-62 -350 C -60 -420 60 -420 62 -350 Z" fill="{F(CAP)}"/>'
            f'<ellipse cx="14" cy="-350" rx="82" ry="13" fill="{F(_mix(CAP, -.15), "vert")}"/><circle cx="0" cy="-408" r="9" fill="{_mix(CAP, -.2)}"/></g>')

def cloak(wrapped=False):
    out = f'<path d="M-44 -272 Q 0 -286 44 -272 L 80 -100 Q 0 -84 -80 -100 Z" fill="{F(CLOAK, "cyl")}"/>'
    out += f'<path d="M-28 -268 Q 0 -250 28 -268" stroke="{_mix(CLOAK, -.3)}" stroke-width="5" fill="none"/>'
    if wrapped:
        out += f'<path d="M30 -262 Q 4 -190 -40 -104" stroke="{_mix(CLOAK, -.35)}" stroke-width="5" fill="none"/>'
        out += f'<path d="M-50 -210 Q -10 -196 22 -214" stroke="{_mix(CLOAK, -.3)}" stroke-width="4" fill="none"/>'
        out += f'<circle cx="-14" cy="-206" r="15" fill="{F(MAN["skin"])}"/><circle cx="16" cy="-190" r="15" fill="{F(MAN["skin"])}"/>'
    else:
        out += f'<path d="M0 -266 V -94" stroke="{_mix(CLOAK, -.3)}" stroke-width="4"/><circle cx="0" cy="-262" r="8" fill="{F("#f2b134")}"/>'
    return out

def shiver():
    return ''.join(f'<path d="M{sx*96} {y} q {sx*10} -10 0 -20 q {-sx*10} -10 0 -20" stroke="#5a7fa8" stroke-width="5" fill="none" stroke-linecap="round"/>' for sx, y in ((-1, -230), (1, -250), (-1, -160), (1, -170)))

def traveler(x, base, s=1, wrapped=False, tilt=0, cold=False):
    inner = grown_up(0, 0, 1, **MAN) + cloak(wrapped) + cap(tilt)
    if cold:
        inner += shiver() + f'<ellipse cx="0" cy="-298" rx="22" ry="13" fill="{MAN["skin"]}"/>'
        inner += f'<path d="M-16 -298 q 4 -6 8 0 q 4 6 8 0 q 4 -6 8 0 q 4 6 8 0" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    return g(inner, x, base, s)

def sitting_traveler(x, base, s=1):
    """Sitting on the grass facing us, legs stretched out to the left, cloak folded beside him with his cap on it."""
    upper = f'<clipPath id="upper"><rect x="-200" y="-520" width="400" height="408"/></clipPath>'
    pants = MAN["skirt"]
    legs = (f'<rect x="-150" y="-122" width="186" height="30" rx="14" fill="{F(pants, "vert")}"/><rect x="-140" y="-94" width="176" height="30" rx="14" fill="{F(pants, "vert")}"/>'
            f'<ellipse cx="-150" cy="-118" rx="13" ry="24" fill="{F(INK)}"/><ellipse cx="-140" cy="-88" rx="13" ry="22" fill="{F(INK)}"/>')
    body = f'<defs>{upper}</defs><g clip-path="url(#upper)">{grown_up(0, 0, 1, **MAN)}</g>{legs}'
    folded = (f'<g transform="translate(140,-84)"><rect x="-70" y="-24" width="140" height="44" rx="14" fill="{F(CLOAK, "vert")}"/>'
              f'<path d="M-60 -2 H 60" stroke="{_mix(CLOAK, -.3)}" stroke-width="4"/><circle cx="40" cy="-12" r="7" fill="{F("#f2b134")}"/></g>')
    capg = f'<g transform="translate(130,138) scale(.7)">{cap(0)}</g>'
    return g(shadow(0, -62, 200, 26) + body + folded + capg, x, base, s)

def road(top_x, bottom_l, bottom_r, y0=560):
    return f'<path d="M{top_x-14} {y0} Q {top_x-120} 660 {bottom_l} 800 H {bottom_r} Q {top_x+40} 660 {top_x+14} {y0} Z" fill="{F("#e3c99a", "vert")}"/>'

def hills():
    return (f'<path d="M0 560 Q 220 430 470 540 Q 700 450 900 520 Q 1060 470 1200 520 V 600 H 0 Z" fill="{F("#7fb85a", "vert")}"/>')

def bent_tree(x, base, s=1, lean=0):
    crown = '#4f9a45'
    inner = (shadow(0, 4, 110) + f'<path d="M-20 0 Q -10 -90 {lean*0.6:.0f} -170 L {lean*0.6+26:.0f} -170 Q 10 -90 20 0 Z" fill="{F("#8d5a2b", "cyl")}"/>'
             f'<circle cx="{lean-60}" cy="-210" r="78" fill="{F(crown)}"/><circle cx="{lean+60}" cy="-220" r="82" fill="{F(_mix(crown, .08))}"/>'
             f'<circle cx="{lean}" cy="-290" r="86" fill="{F(crown)}"/>')
    return g(inner, x, base, s)

def flying_leaf(x, y, r, c):
    return leaf(x, y, .75, r, c, _mix(c, -.3))

# 1. The North Wind and the Sun argue high above a traveler on the road
s = Scene(sky='#8fc8ee')
s.add(hills(), ground('#8cc867', 600, wave=12), road(640, 470, 820, 585))
s.add(bent_tree(180, 660, .7), bent_tree(1040, 650, .62))
s.add(north_wind(320, 210, 1.0, 'proud'))
s.add(sun_face(900, 200, 95, look=-6))
s.add(traveler(660, 760, .48))
s.save(SLUG, 'north-wind-cloud-and-smiling-sun-arguing-above-traveler-on-road',
       'A puffy North Wind cloud with a proud face and a smiling Sun argue in the sky above a traveler in a red cloak walking down a country road')

# 2. Whoosh! The traveler holds his cloak tight in the cold wind
s = Scene(sky='#9fb3c8')
s.add(hills().replace('#7fb85a', '#86a86a'), ground('#93b56e', 610, wave=10), road(760, 520, 960, 600))
s.add(bent_tree(150, 690, .78, lean=70), bent_tree(1080, 660, .6, lean=60))
s.add(cloud(950, 120, 1.1, '#eef2f6'), f'<g opacity=".95">{sun(1000, 150, 50, SUN)}</g>', cloud(930, 150, 1.25, '#f3f6f9'))
s.add(north_wind(260, 210, 1.0, 'puff', blow=True))
s.add(traveler(760, 770, .9, wrapped=True, tilt=12, cold=True))
for lx, ly, lr, lc in ((540, 300, 30, '#e8742c'), (620, 400, -40, '#f2b134'), (980, 330, 60, '#d7263d'), (1100, 420, 10, '#e8742c'), (470, 450, 80, '#7cb342'), (1040, 520, -20, '#f2b134')):
    s.add(flying_leaf(lx, ly, lr, lc))
s.save(SLUG, 'north-wind-blowing-cold-air-traveler-holding-red-cloak-tight',
       'The North Wind puffs its cheeks and blows cold air down the road while the traveler shivers and holds his red cloak tight, with leaves flying')

# 3. The Sun shines gently and the traveler rests in the shade with his cloak off
s = Scene(sky='#ffe7a8')
s.add(f'<circle cx="230" cy="170" r="230" fill="#fff4c2" opacity=".55"/>')
s.add(hills().replace('#7fb85a', '#8cc867'), ground('#9fd16e', 600, wave=12), road(420, 240, 520, 585))
s.add(sun_face(230, 170, 100, look=8))
s.add(north_wind(1020, 120, .5, 'kind'))
s.add(f'<path d="M930 150 q -40 -14 -80 0 M930 176 q -50 -10 -100 4" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>')
s.add(f'<ellipse cx="860" cy="720" rx="280" ry="50" fill="#5e8f45" opacity=".45"/>')
s.add(bent_tree(930, 700, 1.15))
s.add(sitting_traveler(700, 780, .92))
s.add(leaf(600, 760, .5, 30, '#f28bb4', '#c95a86'), leaf(1120, 760, .5, -20, '#f2b134', '#b8862b'))
s.save(SLUG, 'warm-sun-shining-traveler-resting-in-tree-shade-cloak-off',
       'The smiling Sun shines warmly while the traveler sits in the cool shade of a big tree with his red cloak folded beside him and his cap off')
print('ok')
