import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'a-letter-for-grandma'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
AVA = dict(skin='#c98d68', hair='#2b1d14', shirt='#5b8fd6', pants='#5b4a7a', shoes='#3a2a20', pony=True)
MOM = dict(skin='#c48660', hair='#2b1d14', top='#e85d75', skirt='#3d5a80', glasses=False, bun=True)
GRANDMA = dict(skin='#d39a72', hair='#d9d6d0', top='#8e6bbf', skirt='#5b4a7a', glasses=True, bun=True)
PAPER = '#fffdf6'


def person(x, base, s=1, left=None, right=None, **kw):
    """grown_up with optional arm poses: left/right = (hx, hy) hand position in local coords (shoulders at +-46, -236)."""
    out = grown_up(x, base, s, **kw)
    skin = kw.get('skin', '#e7b48c'); dk = _mix(skin, -.12)
    for side, hand_at in ((-1, left), (1, right)):
        if not hand_at: continue
        old = re.search(r'<path d="M%d -236 Q %d -196 %d -152"[^>]*/><circle cx="%d" cy="-146" r="14" fill="[^"]*"/>' % (46*side, 66*side, 66*side, 66*side), out).group(0)
        hx, hy = hand_at; sx = 46 * side
        new = (f'<path d="M{sx} -236 Q {(sx+hx)/2 + 14*side} {(-236+hy)/2 + 12} {hx} {hy}" stroke="{dk}" stroke-width="22" fill="none" stroke-linecap="round"/>'
               f'<circle cx="{hx}" cy="{hy}" r="14" fill="{F(skin)}"/>')
        out = out.replace(old, new)
    return out


def heart(x, y, r=16, c='#e85d75'):
    return f'<path d="M{x} {y+r*1.1} C {x-r*1.9} {y-r*.2} {x-r*.9} {y-r*1.5} {x} {y-r*.5} C {x+r*.9} {y-r*1.5} {x+r*1.9} {y-r*.2} {x} {y+r*1.1} Z" fill="{F(c)}"/>'


def scribble(x, y, w, n=3, gap=28, c='#7a8aa8', sw=4):
    """Lines of pretend handwriting."""
    out = ''
    for i in range(n):
        ww = w * (1 - .18 * (i % 2))
        pts = ' '.join(f'{x + k:.0f} {y + i*gap + 4*math.sin(k/9):.1f}' for k in range(0, int(ww), 6))
        out += f'<polyline points="{pts}" stroke="{c}" stroke-width="{sw}" fill="none" stroke-linecap="round"/>'
    return out


def letter_page(x, y, w=200, h=250, r=0, drawing=True):
    inner = (f'<rect x="4" y="6" width="{w}" height="{h}" rx="6" fill="#000" opacity=".12"/><rect x="0" y="0" width="{w}" height="{h}" rx="6" fill="{F(PAPER, "vert")}" stroke="#e0d8c4" stroke-width="2"/>'
             + scribble(18, 26, w * .35, 1, c='#5b8fd6', sw=3) + scribble(18, 56, w * .7, 4 if drawing else 6, 22, '#5b8fd6', 3))
    if drawing:
        inner += (f'<circle cx="{w*.32}" cy="{h*.74}" r="14" fill="#c98d68"/><path d="M{w*.32-14} {h*.74+16} h 28 l 6 40 h -40 Z" fill="#5b8fd6"/>'
                  f'<circle cx="{w*.62}" cy="{h*.72}" r="16" fill="#d39a72"/><circle cx="{w*.62}" cy="{h*.72-18}" r="8" fill="#d9d6d0"/><path d="M{w*.62-16} {h*.72+18} h 32 l 6 44 h -44 Z" fill="#8e6bbf"/>'
                  + heart(w * .47, h * .62, 9))
    return g(inner, x, y, 1, r)


def window_view(x, y, w, h, snow=True):
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="#ffffff"/><rect x="{x+14}" y="{y+14}" width="{w-28}" height="{h-28}" rx="6" fill="{F("#a9d8f2" if not snow else "#cfe3f0", "sky")}"/>'
    if snow:
        out += f'<path d="M{x+14} {y+h-60} Q {x+w/2} {y+h-100} {x+w-14} {y+h-70} V {y+h-14} H {x+14} Z" fill="#ffffff"/>'
        out += ''.join(f'<circle cx="{x+30+(i*53)%(w-60)}" cy="{y+30+(i*37)%(h-110)}" r="{4+i%3}" fill="#ffffff"/>' for i in range(14))
    else:
        out += f'<circle cx="{x+w-70}" cy="{y+70}" r="30" fill="{F("#ffd34d")}"/>' + cloud(x + 50, y + 90, .5)
    out += f'<rect x="{x+w/2-5}" y="{y+14}" width="10" height="{h-28}" fill="#ffffff"/><rect x="{x+14}" y="{y+h/2-5}" width="{w-28}" height="10" fill="#ffffff"/>'
    return out


def crayon(x, y, c, r=0):
    return g(f'<rect x="0" y="0" width="60" height="14" rx="4" fill="{F(c, "vert")}"/><path d="M60 0 L 76 7 L 60 14 Z" fill="{_mix(c, -.2)}"/><rect x="10" y="0" width="8" height="14" fill="#ffffff" opacity=".45"/>', x, y, 1, r)


def label(x, y, text, w, color='#c2541b'):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="54" rx="27" fill="#ffffff" stroke="{color}" stroke-width="4"/>'
            f'<text x="{x+w/2}" y="{y+37}" text-anchor="middle" font-family="{FONT}" font-size="28" font-weight="bold" fill="{color}">{text}</text>')


def arrow(x1, y1, x2, y2, color='#c2541b'):
    a = math.atan2(y2 - y1, x2 - x1); L = 18
    p1 = (x2 - L * math.cos(a - .45), y2 - L * math.sin(a - .45)); p2 = (x2 - L * math.cos(a + .45), y2 - L * math.sin(a + .45))
    return (f'<path d="M{x1} {y1} L {x2} {y2}" stroke="{color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 10"/>'
            f'<path d="M{x2} {y2} L {p1[0]:.1f} {p1[1]:.1f} L {p2[0]:.1f} {p2[1]:.1f} Z" fill="{color}"/>')


# 1. Ava writes her letter at the kitchen table while Mom helps; snow outside
s = Scene(bg='#fbefc9')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#fbefc9", "vert")}"/>')
s.add(f'<rect x="0" y="620" width="1200" height="180" fill="{F("#c9a27e", "vert")}"/>')
s.add(window_view(110, 90, 330, 280, snow=True))
# a little wall calendar with a heart
s.add(f'<rect x="980" y="110" width="140" height="160" rx="10" fill="#ffffff" stroke="#e0d8c4" stroke-width="3"/><rect x="980" y="110" width="140" height="38" rx="10" fill="{F("#d7263d", "vert")}"/>'
      + ''.join(f'<rect x="{994+(i%4)*30}" y="{162+(i//4)*28}" width="22" height="20" rx="3" fill="#f3ead8"/>' for i in range(12)) + heart(1068, 222, 9))
s.add(kid(520, 720, 1.05, holding='<rect x="48" y="-136" width="10" height="56" rx="4" fill="#f2b134" transform="rotate(30 53 -108)"/>', **AVA))
s.add(person(860, 790, .95, left=(-80, -200), **MOM))
s.add(table(260, 596, 680))
s.add(g(f'<rect x="4" y="5" width="190" height="62" rx="6" fill="#000" opacity=".12"/><rect x="0" y="0" width="190" height="62" rx="6" fill="{F(PAPER, "vert")}" stroke="#e0d8c4" stroke-width="2"/>' + scribble(16, 18, 110, 2, 20, '#5b8fd6', 3) + heart(160, 36, 9), 450, 536, 1, -3))
s.add(g(f'<rect x="0" y="0" width="150" height="60" rx="6" fill="{F(PAPER, "vert")}" stroke="#e0d8c4" stroke-width="2"/>' + scribble(16, 20, 100, 2, 20, '#5b8fd6', 3), 300, 540, 1, 6))
s.add(crayon(660, 572, '#d7263d', -8), crayon(668, 588, '#43a047', 4))
s.add(f'<rect x="770" y="538" width="96" height="64" rx="6" fill="{F("#fff6e2", "vert")}" stroke="#d9c7a0" stroke-width="2"/><path d="M772 540 L 818 574 L 864 540" stroke="#d9c7a0" stroke-width="3" fill="none"/>')
s.save(SLUG, 'girl-writing-a-letter-to-grandma-at-kitchen-table-with-mom',
       'Ava in a blue shirt writes a letter at the kitchen table with crayons and paper while Mom leans in to help and snow falls outside the window')

# 2. How to address the envelope: return address, stamp and Grandma's address
s = Scene(bg='#dff0f7')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#dff0f7", "vert")}"/>')
s.add(f'<rect x="0" y="640" width="1200" height="160" fill="{F("#b97a45", "vert")}"/><rect x="0" y="632" width="1200" height="16" rx="6" fill="{F("#d39a62", "vert")}"/>')
ex, ey, ew, eh = 90, 170, 740, 420
s.add(shadow(ex + ew / 2, ey + eh + 20, ew * .5, 20, .2))
s.add(f'<rect x="{ex}" y="{ey}" width="{ew}" height="{eh}" rx="14" fill="{F("#fff6e2", "vert")}" stroke="#d9c7a0" stroke-width="3"/>')
# return address, top left
s.add(scribble(ex + 36, ey + 50, 190, 3, 30, '#5b4a7a', 5))
# stamp, top right, with a scalloped edge and a little cardinal on a branch (original art)
sx, sy = ex + ew - 150, ey + 30
s.add(f'<rect x="{sx-6}" y="{sy-6}" width="122" height="142" fill="#ffffff"/>'
      + ''.join(f'<circle cx="{sx-6+i*12.2:.1f}" cy="{sy-6}" r="5" fill="#fff6e2"/><circle cx="{sx-6+i*12.2:.1f}" cy="{sy+136}" r="5" fill="#fff6e2"/>' for i in range(11))
      + ''.join(f'<circle cx="{sx-6}" cy="{sy-6+i*14.2:.1f}" r="5" fill="#fff6e2"/><circle cx="{sx+116}" cy="{sy-6+i*14.2:.1f}" r="5" fill="#fff6e2"/>' for i in range(11))
      + f'<rect x="{sx+6}" y="{sy+6}" width="98" height="118" fill="{F("#bfe3f5", "sky")}"/>'
      + f'<path d="M{sx+10} {sy+96} Q {sx+60} {sy+80} {sx+100} {sy+100}" stroke="#6b4a2e" stroke-width="6" fill="none" stroke-linecap="round"/>'
      + f'<ellipse cx="{sx+56}" cy="{sy+70}" rx="22" ry="17" fill="{F("#d7263d")}"/><circle cx="{sx+72}" cy="{sy+52}" r="12" fill="{F("#d7263d")}"/><path d="M{sx+68} {sy+40} L {sx+74} {sy+30} L {sx+78} {sy+42} Z" fill="#d7263d"/>'
      + f'<path d="M{sx+82} {sy+52} L {sx+94} {sy+56} L {sx+82} {sy+60} Z" fill="#f2b134"/><circle cx="{sx+75}" cy="{sy+50}" r="2.6" fill="{INK}"/><path d="M{sx+36} {sy+72} L {sx+18} {sy+86} L {sx+24} {sy+70} Z" fill="#b01e30"/>')
# Grandma's address in the middle, parallel to the long side
s.add(scribble(ex + 250, ey + 220, 280, 3, 40, '#2b3a55', 7))
# labels
s.add(label(40, 60, 'Your address', 250), arrow(150, 118, 150, ey + 34))
s.add(label(560, 60, 'Stamp', 150), arrow(640, 118, sx - 14, sy + 30))
s.add(label(250, 680, "Grandma's name and address", 440), arrow(470, 676, 470, ey + 310))
s.add(kid(1010, 760, 1.0, arm_up=True, holding='<rect x="62" y="-300" width="12" height="62" rx="4" fill="#3d5a80" transform="rotate(-20 68 -270)"/>', **AVA))
s.save(SLUG, 'how-to-address-an-envelope-return-address-stamp-and-grandma-address',
       'A big envelope with labels showing your return address in the top left corner, the stamp in the top right corner and Grandma\'s name and address in the middle, with Ava holding a pen')

# 3. Far away, Grandma puts the letter on her fridge and smiles
s = Scene(bg='#e9f3e1')
s.add(f'<rect x="0" y="0" width="1200" height="800" fill="{F("#e9f3e1", "vert")}"/>')
s.add(f'<rect x="0" y="640" width="1200" height="160" fill="{F("#a7c0d8", "vert")}"/>')
s.add(window_view(90, 100, 300, 260, snow=False))
s.add(f'<rect x="70" y="360" width="340" height="18" rx="6" fill="{F("#ffffff", "vert")}"/>')
s.add(f'<path d="M190 360 L 196 320 H 244 L 250 360 Z" fill="{F("#c8642b", "cyl")}"/>' + ''.join(leaf(220 + dx, 300 + dy, .8, r, '#5f9e45', '#3f7a2e') for dx, dy, r in ((-18, 0, -30), (0, -14, 0), (18, 0, 30))))
# counter with a mug
s.add(f'<rect x="60" y="460" width="420" height="200" rx="10" fill="{F("#ffffff", "vert")}"/><rect x="50" y="446" width="440" height="24" rx="8" fill="{F("#d39a62", "vert")}"/>'
      f'<rect x="80" y="500" width="180" height="130" rx="8" fill="none" stroke="#d6dde4" stroke-width="4"/><rect x="280" y="500" width="180" height="130" rx="8" fill="none" stroke="#d6dde4" stroke-width="4"/>'
      f'<rect x="380" y="396" width="50" height="52" rx="10" fill="{F("#5b8fd6", "cyl")}"/><path d="M430 408 q 22 2 0 26" stroke="#5b8fd6" stroke-width="7" fill="none"/>'
      f'<path d="M396 386 q -8 -14 0 -26 M412 386 q -8 -14 0 -26" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>')
# fridge with the letter, the drawing and magnets
fx = 820
s.add(shadow(fx + 150, 700, 160, 16, .18), f'<rect x="{fx}" y="80" width="300" height="620" rx="26" fill="{F("#f4f7fa", "cyl")}" stroke="#d6dde4" stroke-width="3"/>'
      f'<path d="M{fx} 300 H {fx+300}" stroke="#d6dde4" stroke-width="5"/><rect x="{fx+24}" y="200" width="16" height="80" rx="8" fill="#c7d0d9"/><rect x="{fx+24}" y="330" width="16" height="140" rx="8" fill="#c7d0d9"/>')
s.add(letter_page(fx + 70, 320, 170, 210, 4, drawing=True))
s.add(heart(fx + 158, 326, 13, '#d7263d'))
s.add(g(f'<rect x="0" y="0" width="120" height="96" rx="6" fill="{F(PAPER, "vert")}" stroke="#e0d8c4" stroke-width="2"/>' + scribble(14, 22, 86, 3, 22, '#5b8fd6', 3), fx + 150, 110, 1, -6))
s.add(f'<circle cx="{fx+206}" cy="118" r="11" fill="{F("#43a047")}"/>')
s.add(person(640, 760, 1.0, left=(-60, -320), right=(60, -320), **GRANDMA))
s.add(heart(560, 240, 18), heart(720, 200, 14, '#d7263d'), heart(660, 150, 11))
s.save(SLUG, 'grandma-smiling-with-granddaughters-letter-on-her-fridge',
       'Grandma with gray hair and glasses smiles with her hands by her cheeks next to her fridge, where Ava\'s letter and drawing hang under a heart magnet')
print('ok')
