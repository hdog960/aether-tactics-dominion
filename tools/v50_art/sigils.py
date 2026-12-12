"""Heraldic sigils as SVG fragments in a 100x100 box centred on (50,50).
Each takes fill/stroke paint references so the same sigil works in gold, silver or gem tones."""
import math

def _poly(pts): return ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
def _star(n, r1, r2, cx=50, cy=50, rot=-90):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2; a = math.radians(rot + i * 180 / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def crystal(f, s):
    return f'<polygon points="50,8 70,38 62,88 38,88 30,38" fill="{f}" stroke="{s}" stroke-width="2.5"/><polyline points="30,38 50,48 70,38 M50,48 50,88" fill="none" stroke="{s}" stroke-width="1.6" opacity=".7"/><polygon points="50,8 50,48 30,38" fill="#fff" opacity=".28"/>'
def tree(f, s):
    br = ''.join(f'<path d="M50 {62-i*9} Q {50-14-i*3} {50-i*9} {50-24+i*2} {44-i*9}" stroke="{s}" stroke-width="3" fill="none"/><path d="M50 {62-i*9} Q {50+14+i*3} {50-i*9} {50+24-i*2} {44-i*9}" stroke="{s}" stroke-width="3" fill="none"/>' for i in range(3))
    return f'<circle cx="50" cy="40" r="30" fill="{f}" opacity=".9"/><path d="M46 92 L47 60 L53 60 L54 92 Z" fill="{s}"/><path d="M30 92 Q50 80 70 92" stroke="{s}" stroke-width="3" fill="none"/>' + br
def snowflake(f, s):
    arms = ''
    for k in range(6):
        a = k * 60
        arms += f'<g transform="rotate({a} 50 50)"><line x1="50" y1="50" x2="50" y2="10" stroke="{s}" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="24" x2="40" y2="16" stroke="{s}" stroke-width="3.5" stroke-linecap="round"/><line x1="50" y1="24" x2="60" y2="16" stroke="{s}" stroke-width="3.5" stroke-linecap="round"/><line x1="50" y1="36" x2="43" y2="30" stroke="{s}" stroke-width="3" stroke-linecap="round"/><line x1="50" y1="36" x2="57" y2="30" stroke="{s}" stroke-width="3" stroke-linecap="round"/></g>'
    return arms + f'<polygon points="{_poly(_star(6, 9, 5))}" fill="{f}"/>'
def flame(f, s):
    return f'<path d="M50 6 C62 26 78 34 74 60 C72 80 60 92 50 92 C38 92 26 82 26 62 C26 46 36 40 40 26 C44 36 46 40 50 42 C54 30 50 18 50 6 Z" fill="{f}" stroke="{s}" stroke-width="2.5"/><path d="M50 50 C58 60 62 68 58 78 C55 86 45 86 42 78 C39 70 44 62 50 50 Z" fill="#fff" opacity=".45"/>'
def eye(f, s):
    return f'<path d="M6 50 Q50 10 94 50 Q50 90 6 50 Z" fill="{f}" stroke="{s}" stroke-width="3"/><circle cx="50" cy="50" r="15" fill="{s}"/><ellipse cx="50" cy="50" rx="4" ry="12" fill="#1a0b2e"/><circle cx="45" cy="45" r="3" fill="#fff" opacity=".8"/>'
def crown(f, s):
    return f'<path d="M14 72 L10 30 L30 48 L50 18 L70 48 L90 30 L86 72 Z" fill="{f}" stroke="{s}" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="72" width="72" height="12" rx="3" fill="{f}" stroke="{s}" stroke-width="3"/><circle cx="50" cy="18" r="5" fill="{s}"/><circle cx="10" cy="30" r="4" fill="{s}"/><circle cx="90" cy="30" r="4" fill="{s}"/><circle cx="32" cy="78" r="3" fill="{s}"/><circle cx="50" cy="78" r="3.5" fill="{s}"/><circle cx="68" cy="78" r="3" fill="{s}"/>'
def swords(f, s):
    one = f'<path d="M50 8 L56 16 L54 64 L46 64 L44 16 Z" fill="{f}" stroke="{s}" stroke-width="2"/><rect x="34" y="62" width="32" height="6" rx="2" fill="{s}"/><rect x="47" y="68" width="6" height="16" fill="{s}"/><circle cx="50" cy="88" r="5" fill="{f}" stroke="{s}" stroke-width="2"/>'
    return f'<g transform="rotate(-38 50 50)">{one}</g><g transform="rotate(38 50 50)">{one}</g>'
def shardstar(f, s):
    return f'<polygon points="{_poly(_star(8, 44, 14))}" fill="{f}" stroke="{s}" stroke-width="2.5" stroke-linejoin="round"/><polygon points="{_poly(_star(4, 20, 7, rot=-45))}" fill="#fff" opacity=".55"/>'
def rose(f, s):
    pet = ''.join(f'<ellipse cx="50" cy="{50-14+i*2}" rx="{22-i*4}" ry="{16-i*3}" transform="rotate({i*47} 50 50)" fill="{f}" stroke="{s}" stroke-width="2" opacity="{0.95-i*0.05}"/>' for i in range(4))
    return f'<path d="M50 70 Q46 84 50 96" stroke="{s}" stroke-width="3" fill="none"/><path d="M50 82 Q34 74 30 82 Q40 88 50 84" fill="{s}"/><path d="M50 82 Q66 74 70 82 Q60 88 50 84" fill="{s}"/>' + pet + f'<circle cx="50" cy="48" r="5" fill="{s}"/>'
def runecircle(f, s):
    runes = ''.join(f'<g transform="rotate({k*45} 50 50)"><path d="M50 8 L50 20 M45 12 L55 16" stroke="{s}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>' for k in range(8))
    return f'<circle cx="50" cy="50" r="40" fill="none" stroke="{s}" stroke-width="3"/><circle cx="50" cy="50" r="26" fill="{f}" stroke="{s}" stroke-width="2.5"/>' + runes + f'<path d="M50 30 L60 50 L50 70 L40 50 Z" fill="{s}"/><circle cx="50" cy="50" r="4" fill="#fff" opacity=".8"/>'
def leaf(f, s):
    veins = ''.join(f'<path d="M50 {80-i*12} Q{38-i} {72-i*12} {30+i*3} {64-i*13}" stroke="{s}" stroke-width="1.6" fill="none"/><path d="M50 {80-i*12} Q{62+i} {72-i*12} {70-i*3} {64-i*13}" stroke="{s}" stroke-width="1.6" fill="none"/>' for i in range(4))
    return f'<path d="M50 6 C80 22 86 60 50 92 C14 60 20 22 50 6 Z" fill="{f}" stroke="{s}" stroke-width="2.5"/><path d="M50 12 L50 96" stroke="{s}" stroke-width="2.5"/>' + veins
def wingedsun(f, s):
    feathers = ''.join(f'<path d="M{38-i*6} {50-i*1} Q{20-i*5} {40-i*4} {6+i*2} {36+i*6}" stroke="{s}" stroke-width="3" fill="none"/><path d="M{62+i*6} {50-i*1} Q{80+i*5} {40-i*4} {94-i*2} {36+i*6}" stroke="{s}" stroke-width="3" fill="none"/>' for i in range(4))
    rays = ''.join(f'<line x1="50" y1="50" x2="{50+30*math.cos(math.radians(a)):.1f}" y2="{50+30*math.sin(math.radians(a)):.1f}" stroke="{s}" stroke-width="2"/>' for a in range(-160, -10, 20))
    return rays + feathers + f'<circle cx="50" cy="50" r="15" fill="{f}" stroke="{s}" stroke-width="3"/>'
def phoenix(f, s):
    return f'<path d="M50 20 C56 30 60 40 58 52 L78 30 C80 48 72 60 62 66 L90 60 C80 74 66 78 56 76 L50 96 L44 76 C34 78 20 74 10 60 L38 66 C28 60 20 48 22 30 L42 52 C40 40 44 30 50 20 Z" fill="{f}" stroke="{s}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="16" r="6" fill="{f}" stroke="{s}" stroke-width="2"/><path d="M50 10 L54 2 L52 12" fill="{s}"/>'
def trident(f, s):
    return f'<path d="M48 30 L48 94 L52 94 L52 30 Z" fill="{s}"/><path d="M30 10 L34 34 Q50 46 66 34 L70 10 L64 30 Q50 38 36 30 Z" fill="{f}" stroke="{s}" stroke-width="2.5"/><path d="M50 4 L56 22 L50 40 L44 22 Z" fill="{f}" stroke="{s}" stroke-width="2.5"/><path d="M30 64 Q50 56 70 64 M34 74 Q50 66 66 74" stroke="{s}" stroke-width="2.5" fill="none"/>'
def lightning(f, s):
    return f'<circle cx="50" cy="50" r="40" fill="none" stroke="{s}" stroke-width="2" stroke-dasharray="4 5"/><path d="M58 6 L26 54 L46 54 L38 94 L76 40 L54 40 L66 6 Z" fill="{f}" stroke="{s}" stroke-width="3" stroke-linejoin="round"/>'
def mask(f, s):
    return f'<path d="M18 24 Q50 4 82 24 Q90 62 50 94 Q10 62 18 24 Z" fill="{f}" stroke="{s}" stroke-width="3"/><path d="M28 42 Q38 34 46 44 Q38 52 28 42 Z" fill="#120a1d"/><path d="M72 42 Q62 34 54 44 Q62 52 72 42 Z" fill="#120a1d"/><path d="M38 70 Q50 64 62 70 Q50 80 38 70 Z" fill="#120a1d"/><path d="M50 10 L50 34" stroke="{s}" stroke-width="2"/>'
def hourglass(f, s):
    return f'<rect x="22" y="8" width="56" height="8" rx="3" fill="{s}"/><rect x="22" y="84" width="56" height="8" rx="3" fill="{s}"/><path d="M28 16 L72 16 Q72 40 54 50 Q72 60 72 84 L28 84 Q28 60 46 50 Q28 40 28 16 Z" fill="{f}" stroke="{s}" stroke-width="3"/><path d="M36 78 L64 78 L50 62 Z" fill="{s}" opacity=".8"/><path d="M40 24 L60 24 L50 40 Z" fill="{s}" opacity=".55"/>'
def laurelcoin(f, s):
    leaves = ''.join(f'<ellipse cx="{50+38*math.cos(math.radians(a)):.1f}" cy="{50+38*math.sin(math.radians(a)):.1f}" rx="7" ry="3.2" transform="rotate({a+90} {50+38*math.cos(math.radians(a)):.1f} {50+38*math.sin(math.radians(a)):.1f})" fill="{s}"/>' for a in list(range(110, 250, 20)) + list(range(-70, 70, 20)))
    return leaves + f'<circle cx="50" cy="50" r="27" fill="{f}" stroke="{s}" stroke-width="3"/><circle cx="50" cy="50" r="21" fill="none" stroke="{s}" stroke-width="1.5"/><polygon points="{_poly(_star(5, 13, 5.5))}" fill="{s}"/>'
def constellation(f, s):
    pts = [(22, 70), (36, 48), (52, 56), (64, 30), (80, 40), (74, 70)]
    lines = ' '.join(f'M{a[0]} {a[1]} L{b[0]} {b[1]}' for a, b in zip(pts, pts[1:]))
    stars = ''.join(f'<polygon points="{_poly(_star(4, 7 if i % 2 else 5, 2, x, y))}" fill="{f}"/>' for i, (x, y) in enumerate(pts))
    return f'<path d="M70 14 A36 36 0 1 0 86 64 A28 28 0 1 1 70 14 Z" fill="{f}" opacity=".55"/><path d="{lines}" stroke="{s}" stroke-width="1.6" fill="none" opacity=".9"/>' + stars
def prism(f, s):
    return f'<polygon points="50,10 88,80 12,80" fill="{f}" stroke="{s}" stroke-width="3" stroke-linejoin="round"/><polygon points="50,10 50,80 12,80" fill="#fff" opacity=".22"/><path d="M4 56 L40 50" stroke="#fff" stroke-width="3"/><path d="M60 52 L96 40 M60 54 L96 52 M60 56 L96 64" stroke="{s}" stroke-width="2.5"/>'
def crescent(f, s):
    stars = ''.join(f'<polygon points="{_poly(_star(4, r, r*.3, x, y))}" fill="{s}"/>' for x, y, r in [(70, 26, 7), (80, 52, 5), (64, 72, 4)])
    return f'<path d="M58 8 A42 42 0 1 0 58 92 A32 32 0 1 1 58 8 Z" fill="{f}" stroke="{s}" stroke-width="2.5"/>' + stars
def thornwreath(f, s):
    thorns = ''.join(f'<g transform="rotate({k*30} 50 50)"><path d="M50 10 L54 20 L46 20 Z" fill="{s}"/></g>' for k in range(12))
    return f'<circle cx="50" cy="50" r="34" fill="none" stroke="{s}" stroke-width="6"/><circle cx="50" cy="50" r="34" fill="none" stroke="{f}" stroke-width="2.5" stroke-dasharray="10 6"/>' + thorns + f'<circle cx="50" cy="50" r="12" fill="{f}" stroke="{s}" stroke-width="2.5"/>'
def compass(f, s):
    return f'<polygon points="{_poly(_star(8, 46, 10))}" fill="{s}"/><polygon points="{_poly(_star(4, 42, 9))}" fill="{f}" stroke="{s}" stroke-width="2"/><circle cx="50" cy="50" r="7" fill="{s}"/>'
def founder(f, s):
    rays = ''.join(f'<line x1="50" y1="50" x2="{50+46*math.cos(math.radians(a)):.1f}" y2="{50+46*math.sin(math.radians(a)):.1f}" stroke="{s}" stroke-width="{2 if a%30 else 3.2}" opacity=".85"/>' for a in range(0, 360, 15))
    return rays + f'<circle cx="50" cy="52" r="30" fill="{f}" stroke="{s}" stroke-width="3"/>' + f'<g transform="translate(19 22) scale(.62)">{crown(s, "#5a3608")}</g>'

SIGILS = {k: v for k, v in globals().items() if callable(v) and not k.startswith('_')}
