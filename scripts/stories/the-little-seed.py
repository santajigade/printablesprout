import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-little-seed'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
PIA = dict(skin='#e0ac82', hair='#6b3a1f', shirt='#f2b134', pants='#2f8f83', shoes='#d7263d', pony=True)
PAPA = dict(skin='#e0ac82', hair='#3b2416', top='#3d73b8', skirt='#4a4a5e', glasses=False, bun=False)
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'
BEAN = '#b5653c'
ROOTC = '#f6eed6'
GREEN = '#5cae3e'


def _repose(out, skin, poses, sh, w, r):
    dk = _mix(skin, -.12)
    for side, hand_at in poses:
        if not hand_at: continue
        sx = sh[0] * side
        pat = r'<path d="M%d %d Q [-\d.]+ [-\d.]+ [-\d.]+ [-\d.]+" stroke="[^"]*" stroke-width="%d"[^>]*/><circle cx="[-\d.]+" cy="[-\d.]+" r="%d" fill="[^"]*"/>' % (sx, sh[1], w, r)
        m = re.search(pat, out)
        hx, hy = hand_at
        new = (f'<path d="M{sx} {sh[1]} Q {(sx+hx)/2 + 12*side} {(sh[1]+hy)/2 + 10} {hx} {hy}" stroke="{dk}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
               f'<circle cx="{hx}" cy="{hy}" r="{r}" fill="{F(skin)}"/>')
        out = out.replace(m.group(0), '', 1)
        k = out.rindex('</g>'); out = out[:k] + new + out[k:]
    return out


def _extra(out, svg):
    k = out.rindex('</g>'); return out[:k] + svg + out[k:]


MOUTHS = {'oh': '<ellipse cx="0" cy="-236" rx="9" ry="12" fill="#8a3a2a"/>',
          'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>'}


def child(x, base, s=1, left=None, right=None, mouth='smile', extra='', **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = _extra(out, MOUTHS[mouth])
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    return _extra(out, extra) if extra else out


def adult(x, base, s=1, left=None, right=None, extra='', **kw):
    out = _repose(re.sub(SHINE, '', grown_up(x, base, s, **kw)), kw['skin'], ((-1, left), (1, right)), (46, -236), 22, 14)
    out = _extra(out, '<path d="M-22 -300 Q 0 -288 22 -300" stroke="#3b2416" stroke-width="7" fill="none" stroke-linecap="round"/>')  # Papa's mustache
    return _extra(out, extra) if extra else out


def bean(x, y, s=1, r=0, c=BEAN, big=False):
    """A kidney bean shape with a small pale eye (hilum)."""
    sw = _mix(c, -.3)
    inner = (f'<path d="M-34 -4 C -36 -26 -6 -30 4 -18 C 12 -10 22 -26 34 -12 C 46 4 30 26 0 24 C -24 22 -33 12 -34 -4 Z" fill="{F(c)}" stroke="{sw}" stroke-width="2.5"/>'
             f'<ellipse cx="6" cy="-14" rx="7" ry="3.5" fill="#f3e2c6" transform="rotate(-20 6 -14)"/>'
             f'<path d="M-20 -14 Q -10 -22 0 -18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".45"/>')
    if big:  # wrinkles of a seed coat soaking up water
        inner += f'<path d="M-22 2 q 6 -4 12 0 q 6 4 12 0 M-4 12 q 6 -4 12 0" stroke="{sw}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>'
    return g(inner, x, y, s, r)


def leafy(x, y, s=1, r=0):
    return g(f'<path d="M0 0 C 18 -16 50 -18 66 0 C 50 18 18 16 0 0 Z" fill="{F(GREEN)}"/><path d="M4 0 H 58" stroke="{_mix(GREEN, -.35)}" stroke-width="2.5" stroke-linecap="round"/>', x, y, s, r)


def root(x, y, length, s=1):
    """A wiggly white root growing down from (x, y) with tiny hairs."""
    pts = [(x, y)]
    d = f'M{x} {y}'
    cx, cy = x, y
    step = length / 4
    for i in range(4):
        nx, ny = cx + (12 if i % 2 == 0 else -10) * s, cy + step
        d += f' Q {cx + (16 if i % 2 == 0 else -14) * s} {cy + step / 2} {nx} {ny}'
        cx, cy = nx, ny
        pts.append((cx, cy))
    hairs = ''
    if length > 60:
        for (px, py) in pts[1:-1]:
            hairs += f'<path d="M{px} {py} l {-14*s} {8*s} M{px} {py} l {14*s} {10*s}" stroke="{ROOTC}" stroke-width="{2.5*s}" stroke-linecap="round"/>'
    return f'<path d="{d}" stroke="{_mix(ROOTC, -.15)}" stroke-width="{9*s}" fill="none" stroke-linecap="round"/><path d="{d}" stroke="{ROOTC}" stroke-width="{6*s}" fill="none" stroke-linecap="round"/>' + hairs


def jar(x, bottom, w=200, h=280, stage=0, label=''):
    """Clear glass jar packed with damp paper towel; one bean pressed against the glass.
    stage 0 dry bean, 1 swollen and wrinkled, 2 root and a hooked shoot, 3 tall plant with leaves."""
    top = bottom - h
    bx, by = x - 10, bottom - h * 0.52
    plant = ''
    if stage == 0:
        plant = bean(bx, by, 1.0)
    elif stage == 1:
        plant = bean(bx, by, 1.18, big=True)
    elif stage == 2:
        plant = (root(bx - 6, by + 18, 110, 1.0) +
                 f'<path d="M{bx+14} {by-14} Q {bx+30} {by-70} {bx+10} {by-92} Q {bx-4} {by-104} {bx-14} {by-86}" stroke="{F(GREEN, "cyl")}" stroke-width="11" fill="none" stroke-linecap="round"/>'
                 + bean(bx, by, 1.2, big=True))
    else:
        plant = (root(bx - 6, by + 18, 84, 1.0) + root(bx + 10, by + 18, 64, .8) +
                 f'<path d="M{bx+10} {by-10} Q {bx+34} {by-120} {bx+18} {by-250}" stroke="{F(GREEN, "cyl")}" stroke-width="13" fill="none" stroke-linecap="round"/>'
                 + bean(bx, by, 1.2, big=True)
                 + leafy(bx + 18, by - 250, 1.15, -30) + leafy(bx + 18, by - 250, 1.15, -150)
                 + leafy(bx + 22, by - 160, .8, -10))
    towel = ''.join(f'<path d="M{x-w/2+18} {y} q 20 -6 40 0 t 40 0 t 40 0 t 40 0" stroke="#e3ddcf" stroke-width="3" fill="none"/>' for y in range(int(top + 40), int(bottom - 20), 34))
    return (shadow(x, bottom + 4, w * 0.6, 14, .22) +
            f'<rect x="{x-w/2+10}" y="{top+16}" width="{w-20}" height="{h-26}" rx="20" fill="{F("#fbf8f0", "vert")}"/>' + towel +
            f'<rect x="{x-w/2+10}" y="{bottom-46}" width="{w-20}" height="36" rx="14" fill="#9fd3f0" opacity=".45"/>'
            + plant +
            f'<rect x="{x-w/2}" y="{top}" width="{w}" height="{h}" rx="28" fill="#e6f4fb" opacity=".22" stroke="#8fc0dd" stroke-width="6"/>'
            f'<path d="M{x-w/2+20} {top+40} V {bottom-60}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
            f'<path d="M{x+w/2-22} {top+60} V {top+110}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
            f'<ellipse cx="{x}" cy="{top+2}" rx="{w/2-4}" ry="13" fill="none" stroke="#8fc0dd" stroke-width="7"/>'
            + (f'<rect x="{x-58}" y="{bottom-38}" width="116" height="30" rx="8" fill="#fffaf0" stroke="#e8742c" stroke-width="3"/><text x="{x}" y="{bottom-17}" text-anchor="middle" font-family="{FONT}" font-size="17" font-weight="bold" fill="#c2541b">{label}</text>' if label else ''))


def room(wall_c='#fdf3e2', floor='#c99a6b'):
    return (f'<rect width="1200" height="800" fill="{F(wall_c, "vert")}"/><rect y="610" width="1200" height="190" fill="{F(floor, "vert")}"/><rect y="604" width="1200" height="12" fill="{_mix(floor, -.2)}"/>')


def towel_roll(x, y):
    return (shadow(x, y + 2, 50, 8, .2) + f'<rect x="{x-46}" y="{y-60}" width="92" height="60" rx="10" fill="{F("#ffffff", "cyl")}" stroke="#ddd6c8" stroke-width="2"/>'
            f'<ellipse cx="{x+46}" cy="{y-30}" rx="10" ry="30" fill="#f3efe6" stroke="#ddd6c8" stroke-width="2"/><ellipse cx="{x+46}" cy="{y-30}" rx="4" ry="11" fill="#c9b79a"/>')


def bean_bowl(x, top):
    beans = ''.join(bean(x - 46 + i * 23, top - 8 - (i % 2) * 9, .5, (i * 37) % 60 - 30) for i in range(5))
    return beans + f'<path d="M{x-70} {top} Q {x} {top+70} {x+70} {top} Z" fill="{F("#3d8fd1", "vert")}"/><ellipse cx="{x}" cy="{top}" rx="70" ry="9" fill="{_mix("#3d8fd1", -.2)}"/>'


def cup(x, y, r=0):
    return g(f'<path d="M-22 -30 H 22 L 18 22 H -18 Z" fill="{F("#e85d75", "cyl")}"/><path d="M22 -18 q 16 4 12 20 q -2 10 -14 10" stroke="#c4475d" stroke-width="5" fill="none"/>', x, y, 1, r)


def drips(x, y):
    return ''.join(f'<path d="M{x+dx} {y+dy} q -5 9 0 12 q 5 -3 0 -12 Z" fill="#7cc4ef"/>' for dx, dy in ((0, 0), (8, 22), (-6, 40)))


def sill_window(x, y, w=420, h=300, view='#cfe9f7', sun_=True):
    out = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="#ffffff"/><rect x="{x+16}" y="{y+16}" width="{w-32}" height="{h-32}" rx="6" fill="{F(view, "sky")}"/>')
    if sun_:
        out += f'<circle cx="{x+w-90}" cy="{y+80}" r="40" fill="{F("#ffd34d")}"/>' + cloud(x + 60, y + 110, .7)
    out += (f'<rect x="{x+w/2-6}" y="{y+16}" width="12" height="{h-32}" fill="#ffffff"/>'
            f'<rect x="{x-30}" y="{y+h-4}" width="{w+60}" height="30" rx="8" fill="{F("#e9d3b0", "vert")}"/>')
    return out


# 1. Kitchen: Pia holds up a dry bean, Papa gets the jar ready
s = Scene()
s.add(room(), sill_window(70, 80, 330, 250), f'<rect x="840" y="70" width="300" height="150" rx="8" fill="{F("#e9d3b0", "vert")}"/>')
s.add(''.join(f'<rect x="{852 + i*96}" y="82" width="84" height="126" rx="6" fill="{F("#f3e2c6", "vert")}"/><circle cx="{920 + i*96}" cy="150" r="5" fill="#8d5a2b"/>' for i in range(3)))
s.add(table(480, 600, 440))
s.add(jar(690, 602, 170, 240, 0), towel_roll(550, 600), bean_bowl(840, 588))
s.add(adult(1040, 770, 1.02, left=(-110, -250), right=(66, -150), extra=cup(-122, -222, 0), **PAPA))
s.add(child(300, 770, 1.0, arm_up=True, mouth='grin', extra=bean(70, -262, .62), **PIA))
s.add(f'<path d="M140 470 l 0 -26 M127 457 l 26 0" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/><path d="M420 430 l 0 -22 M409 419 l 22 0" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/>')
s.save(SLUG, 'girl-and-dad-put-bean-seed-in-glass-jar',
       'In a sunny kitchen Pia grins and holds up a dry brown bean while Papa holds a cup of water next to a clear glass jar packed with damp paper towel, a bowl of beans and a paper towel roll')

# 2. Windowsill close up: the bean has a white root and a hooked green shoot
s = Scene(bg='#fdf3e2')
s.add(sill_window(300, 60, 600, 460))
s.add(jar(600, 540, 250, 330, 2, 'Day 4'))
s.add(f'<rect x="0" y="560" width="1200" height="240" fill="{F("#c99a6b", "vert")}"/>')
# labels with arrows
s.add(f'<text x="880" y="470" font-family="{FONT}" font-size="34" font-weight="bold" fill="#8d5a2b">root</text><path d="M872 460 Q 760 470 620 470" stroke="#8d5a2b" stroke-width="4" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>')
s.add(f'<text x="880" y="250" font-family="{FONT}" font-size="34" font-weight="bold" fill="#3f8a2a">shoot</text><path d="M872 242 Q 760 236 640 254" stroke="#3f8a2a" stroke-width="4" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>')
s.add(child(170, 860, 1.2, left=(-40, -150), right=(70, -210), mouth='oh', **PIA))
s.save(SLUG, 'bean-seed-sprouts-white-root-in-jar-on-windowsill',
       'On a sunny windowsill a clear jar labeled Day 4 shows the bean with a long white root growing down and a curled green shoot, while Pia looks on with a surprised face')

# 3. Two green leaves: Pia cheers, Papa holds her seed diary
diary = (f'<g transform="translate(-150,-250) rotate(-6)"><rect x="-70" y="-56" width="140" height="112" rx="8" fill="#ffffff" stroke="#c9b79a" stroke-width="3"/>'
         f'<text x="0" y="-30" text-anchor="middle" font-family="{FONT}" font-size="17" font-weight="bold" fill="#3a2a20">My Seed Diary</text>'
         + ''.join(bean(-44 + i * 30, 6, .32) for i in range(4))
         + f'<path d="M-44 20 v 18 M-14 16 v 24 M16 8 v 34" stroke="#c9b79a" stroke-width="3"/><path d="M46 36 V 0" stroke="{GREEN}" stroke-width="4"/>'
         + leafy(46, 0, .4, -40) + leafy(46, 0, .4, -140) + '</g>')
s = Scene()
s.add(room('#fdf0e3'), sill_window(370, 70, 460, 300))
s.add(table(360, 600, 480))
s.add(jar(600, 602, 190, 250, 3))
s.add(child(210, 770, 1.0, left=(-80, -280), right=(80, -280), mouth='grin', **PIA))
s.add(adult(1020, 770, 1.02, left=(-120, -240), right=(-40, -200), extra=diary, **PAPA))
s.add(''.join(f'<path d="M{x} {y} l 0 -22 M{x-11} {y-11} l 22 0" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/>' for x, y in ((470, 150), (740, 120), (520, 60))))
s.save(SLUG, 'girl-cheers-bean-plant-with-green-leaves-in-jar',
       'In the kitchen Pia cheers with both arms up beside a jar where the bean has grown a tall green stem with leaves and long white roots, while Papa holds up her seed diary with drawings of each day')
print('ok')
