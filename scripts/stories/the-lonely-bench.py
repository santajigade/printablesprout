import sys, math, re; sys.path.insert(0, 'scripts/stories'); from kit import *; from kit import _mix
SLUG = 'the-lonely-bench'
FONT = 'Trebuchet MS, Segoe UI, Arial, sans-serif'
ARLO = dict(skin='#a86b43', hair='#1e120c', shirt='#e8742c', pants='#3d5a80', shoes='#3a2a20', pony=False)
FELIX = dict(skin='#f1c29b', hair='#c9772f', shirt='#2fa3a3', pants='#4a4a5e', shoes='#7a2e3a', pony=False)
DEV = dict(skin='#c68a5e', hair='#2b1a14', shirt='#7cb342', pants='#3a3a52', shoes='#3a2a20', pony=False)
MEI = dict(skin='#f0cda8', hair='#1e1a18', shirt='#8e6bbf', pants='#2f4a6d', shoes='#f2b134', pony=True)
SHINE = r'<path d="M[^"]*" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>'
BENCH = '#3f8f5a'
BALL = '#d7263d'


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
          'grin': '<path d="M-15 -243 Q 0 -218 15 -243 Z" fill="#8a3a2a"/>',
          'talk': '<path d="M-12 -242 Q 0 -226 12 -242 Z" fill="#8a3a2a"/>',
          'flat': '<path d="M-9 -238 Q 0 -241 9 -238" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>'}


def seated(out):
    """Turn a standing kid() into one sitting: short bent legs."""
    out = re.sub(r'<rect x="-28" y="-92" width="24" height="80" rx="12" fill="([^"]*)"/><rect x="4" y="-92" width="24" height="80" rx="12" fill="[^"]*"/>',
                 r'<rect x="-30" y="-96" width="26" height="54" rx="13" fill="\1"/><rect x="4" y="-96" width="26" height="54" rx="13" fill="\1"/>', out)
    out = re.sub(r'<ellipse cx="[-\d.]+" cy="[-\d.]+" rx="[\d.]+" ry="[\d.]+" fill="#3a2a20" opacity="[\d.]+" filter="url\(#soft\)"/>', '', out)
    return out.replace('cy="-10" rx="22" ry="12"', 'cy="-40" rx="22" ry="12"')


def child(x, base, s=1, left=None, right=None, mouth='smile', down=False, sit=False, extra='', **kw):
    out = re.sub(SHINE, '', kid(x, base, s, **kw))
    if down:   # eyes looking down
        out = re.sub(r'<ellipse cx="-?19" cy="-266" rx="7" ry="10" fill="[^"]*"/>', '', out)
        out = re.sub(r'<circle cx="-?[0-9.]+" cy="-270" r="2.8" fill="#fff"/>', '', out)
        out = _extra(out, '<path d="M-28 -262 Q -19 -254 -10 -262 M10 -262 Q 19 -254 28 -262" stroke="#3a2a20" stroke-width="4.5" fill="none" stroke-linecap="round"/>')
    if mouth != 'smile':
        out = re.sub(r'<path d="M-13 -242 Q 0 -230 13 -242"[^>]*/>', '', out)
        out = _extra(out, MOUTHS[mouth])
    out = _repose(out, kw['skin'], ((-1, left), (1, right)), (34, -168), 20, 13)
    if sit: out = seated(out)
    return _extra(out, extra) if extra else out


def notebook(x, y, r=0, s=1, open_=False):
    if not open_:
        return g('<rect x="-38" y="-28" width="76" height="56" rx="5" fill="#ffffff" stroke="#9fb6cf" stroke-width="3"/>'
                 '<path d="M-26 -12 h 52 M-26 0 h 40 M-26 12 h 46" stroke="#c9d6e6" stroke-width="3"/>', x, y, s, r)
    # open comic notebook: two pages with panels and a little drawn robot
    return g('<rect x="-90" y="-56" width="180" height="112" rx="6" fill="#ffffff" stroke="#9fb6cf" stroke-width="3"/><path d="M0 -56 V 56" stroke="#9fb6cf" stroke-width="3"/>'
             '<rect x="-80" y="-46" width="70" height="42" fill="none" stroke="#3a2a20" stroke-width="2.5"/><rect x="-80" y="2" width="70" height="44" fill="none" stroke="#3a2a20" stroke-width="2.5"/>'
             '<rect x="10" y="-46" width="70" height="92" fill="none" stroke="#3a2a20" stroke-width="2.5"/>'
             '<rect x="32" y="-20" width="26" height="30" rx="4" fill="#f2b134" stroke="#3a2a20" stroke-width="2"/><rect x="36" y="-38" width="18" height="16" rx="3" fill="#9fb6cf" stroke="#3a2a20" stroke-width="2"/>'
             '<path d="M38 10 v 22 M52 10 v 22 M45 -38 v -6" stroke="#3a2a20" stroke-width="2.5"/><circle cx="45" cy="-46" r="3" fill="#d7263d"/>'
             '<circle cx="-56" cy="-24" r="8" fill="#d7263d"/><path d="M-70 30 q 12 -16 24 0" stroke="#3f8f5a" stroke-width="3" fill="none"/>', x, y, s, r)


def bench_back(x, seat, w=300):
    return (f'<rect x="{x-w/2+20}" y="{seat-120}" width="14" height="120" fill="{F("#4a4a4a", "cyl")}"/><rect x="{x+w/2-34}" y="{seat-120}" width="14" height="120" fill="{F("#4a4a4a", "cyl")}"/>'
            + ''.join(f'<rect x="{x-w/2}" y="{seat-118 + i*34}" width="{w}" height="24" rx="6" fill="{F(BENCH, "vert")}"/>' for i in range(3)))


def bench_seat(x, seat, w=300):
    return (shadow(x, seat + 70, w * 0.55, 14, .2) +
            f'<rect x="{x-w/2+24}" y="{seat+8}" width="14" height="62" fill="{F("#4a4a4a", "cyl")}"/><rect x="{x+w/2-38}" y="{seat+8}" width="14" height="62" fill="{F("#4a4a4a", "cyl")}"/>'
            f'<rect x="{x-w/2-6}" y="{seat-6}" width="{w+12}" height="20" rx="6" fill="{F(_mix(BENCH, .1), "vert")}"/>')


def fence(y, h=150):
    out = f'<rect x="0" y="{y}" width="1200" height="{h}" fill="#dfe6ea" opacity=".35"/>'
    out += ''.join(f'<path d="M{i} {y} l {h} {h} M{i+h} {y} l {-h} {h}" stroke="#a9b4bb" stroke-width="2" opacity=".8"/>' for i in range(-150, 1250, 34))
    out += f'<rect x="0" y="{y-6}" width="1200" height="10" rx="5" fill="{F("#9aa5ac", "vert")}"/>'
    out += ''.join(f'<rect x="{i-6}" y="{y-10}" width="12" height="{h+10}" rx="5" fill="{F("#8c979e", "cyl")}"/>' for i in range(40, 1200, 220))
    return out


def school(x, y):
    return (f'<rect x="{x}" y="{y}" width="520" height="190" fill="{F("#d9886a", "vert")}"/><rect x="{x-14}" y="{y-16}" width="548" height="22" rx="6" fill="#b5654a"/>'
            + ''.join(window(x + 26 + i * 124, y + 34, 96, 80, '#ffffff', '#cfe9f7') for i in range(4)))


def ball(x, y, r=30):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{F(BALL)}"/><path d="M{x-r*.85:.0f} {y-r*.3:.0f} Q {x} {y+r*.2:.0f} {x+r*.85:.0f} {y-r*.3:.0f}" stroke="{_mix(BALL, -.3)}" stroke-width="3" fill="none"/>')


def zoom(x, y, side=-1):
    return ''.join(f'<path d="M{x + side*20} {y + dy} h {side*44}" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".9"/>' for dy in (-16, 0, 16))


def yard(sky='#cfe9f7'):
    s = Scene(sky=sky)
    s.add(sun(1090, 90, 46), cloud(760, 80, .8), cloud(120, 60, .6))
    s.add(school(80, 170))
    s.add(f'<rect x="0" y="360" width="1200" height="440" fill="{F("#9ccf6e", "vert")}"/>')
    s.add(fence(250, 130))
    s.add(f'<rect x="0" y="380" width="1200" height="420" fill="{F("#a7d677", "vert")}"/>')
    return s


# ---------- 1. Kickball game; Felix alone on the bench by the fence ----------
s = yard()
s.add(bench_back(190, 470, 260), g(seated(child(0, 0, .62, left=(-14, -120), right=(14, -120), down=True, mouth='flat', extra=notebook(0, -128, 0, .8), **FELIX)), 190, 526))
s.add(bench_seat(190, 470, 260))
s.add(child(980, 560, .7, left=(-70, -230), right=(70, -230), mouth='talk', **MEI))
s.add(child(560, 600, .8, left=(-60, -150), right=(70, -140), mouth='grin', **DEV))
s.add(child(780, 770, 1.0, left=(-70, -150), right=(80, -170), mouth='grin', **ARLO))
s.add(ball(880, 750, 34), zoom(918, 750, 1))
s.save(SLUG, 'kids-play-kickball-while-boy-sits-alone-on-bench',
       'At recess Arlo kicks a red ball in a kickball game with Dev and Mei, while far away by the fence a boy named Felix sits alone on a green bench looking down at his notebook')

# ---------- 2. Arlo sits beside Felix; Felix shows his comic ----------
s = yard()
s.add(g(child(0, 0, .45, left=(-50, -200), right=(50, -200), mouth='grin', **DEV), 820, 420),
      g(child(0, 0, .42, left=(-50, -150), right=(50, -200), **MEI), 960, 430), ball(890, 330, 14))
s.add(bench_back(560, 560, 520))
s.add(g(seated(child(0, 0, 1.0, left=(-30, -150), right=(54, -120), mouth='talk', **ARLO)), 420, 650))
s.add(g(seated(child(0, 0, 1.0, left=(-70, -128), right=(10, -150), mouth='grin', extra=notebook(-60, -150, -8, 1.0, True), **FELIX)), 700, 650))
s.add(bench_seat(560, 560, 520))
s.save(SLUG, 'boy-sits-beside-classmate-on-recess-bench',
       'Arlo sits on the green recess bench beside Felix and smiles as Felix shows him an open notebook full of comic panels with a little robot, while the kickball game goes on far behind them')

# ---------- 3. Room for one more: Felix kicks, friends cheer ----------
s = yard('#c9e6f6')
s.add(bench_back(190, 470, 260), bench_seat(190, 470, 260))
s.add(f'<path d="M140 456 q 40 -30 90 0 l -6 18 h -78 Z" fill="{F("#2fa3a3", "vert")}"/>')  # Felix's jacket left on the bench
s.add(f'<text x="210" y="752" text-anchor="middle" font-family="{FONT}" font-size="42" font-weight="bold" fill="#ffffff" stroke="#5e8f3e" stroke-width="3" paint-order="stroke">Room for 1 more!</text>'
      f'<path d="M50 772 h 320" stroke="#ffffff" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/>')
s.add(child(980, 640, .86, left=(-70, -280), right=(70, -280), mouth='grin', **MEI))
s.add(child(340, 650, .86, left=(-66, -270), right=(66, -270), mouth='grin', **DEV))
s.add(child(560, 780, 1.0, left=(-80, -170), right=(80, -170), mouth='grin', **FELIX))
s.add(ball(690, 690, 34), zoom(728, 690, 1))
s.add(child(1080, 790, .96, left=(-80, -270), right=(60, -280), mouth='talk', **ARLO))
s.add(''.join(f'<path d="M{x} {y} l 0 -22 M{x-11} {y-11} l 22 0" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/>' for x, y in ((760, 560), (840, 610), (420, 540))))
s.save(SLUG, 'classmates-cheer-as-boy-joins-kickball-game',
       'On the playground Felix kicks the red ball and grins while Arlo, Dev and Mei cheer with their arms up, a chalk sign on the ground says Room for 1 more, and the green bench by the fence sits empty')
print('ok')
