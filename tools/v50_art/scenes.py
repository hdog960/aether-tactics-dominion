"""Themed painted scenes for Dominion cosmetics (battlefields, banners, card-art backdrops)."""
import math
import numpy as np
from paint import *

# sky stops, cloud tint, fog, silhouette colours (far->near), light, particles
THEMES = {
 'aether':    dict(sky=[(0,'#1b1f4a'),(.45,'#4b4f8f'),(.75,'#c79ab0'),(1,'#2a3a63')], cloud='#e8c9e6', fog='#8d8fc4', sil=['#3e4579','#2a3060','#171c3d'], light='#ffe7b8', orb=('moon',.72,.2), land='spires', parts=('star','#fff3d6',140), rays=True),
 'frozen':    dict(sky=[(0,'#0b1d3a'),(.5,'#3c6f9e'),(.8,'#b9e3f5'),(1,'#5d8fb8')], cloud='#e9f7ff', fog='#a9d7f0', sil=['#6f9cc2','#3f6a96','#1d3a5e'], light='#e6fbff', orb=('moon',.25,.18), land='ice', parts=('flake','#ffffff',260), rays=False),
 'crimson':   dict(sky=[(0,'#14040b'),(.45,'#5b0f22'),(.78,'#d2475a'),(1,'#3b0a18')], cloud='#ff9aa8', fog='#9e2d45', sil=['#6e1730','#45091d','#22040e'], light='#ffd0c4', orb=('moon',.7,.22), land='gothic', parts=('leaf','#ff4a63',120), rays=True),
 'ancients':  dict(sky=[(0,'#1d1408'),(.45,'#6d5426'),(.78,'#e3be78'),(1,'#4a3a1d')], cloud='#ffe3a6', fog='#b8945a', sil=['#806544','#55412a','#2e2316'], light='#fff0c8', orb=('sun',.5,.3), land='monoliths', parts=('dot','#ffe9a8',90), rays=True),
 'emerald':   dict(sky=[(0,'#06170f'),(.45,'#1f5b3b'),(.78,'#8fd6a0'),(1,'#173d2a')], cloud='#d8ffd9', fog='#5ea37a', sil=['#2f7350','#1c4d34','#0c2a1b'], light='#f0ffd8', orb=('sun',.3,.25), land='forest', parts=('leaf','#b9ff9e',150), rays=True),
 'celestial': dict(sky=[(0,'#0a1640'),(.4,'#3a5ab8'),(.75,'#f2dfa6'),(1,'#5a6fb3')], cloud='#fff6dc', fog='#c6c8ec', sil=['#a8acd8','#6d74b4','#3a427e'], light='#fff8dc', orb=('sun',.5,.18), land='citadel', parts=('star','#fff6d8',160), rays=True),
 'inferno':   dict(sky=[(0,'#120302'),(.4,'#5a1404'),(.75,'#ff7a22'),(1,'#3a0b02')], cloud='#ffb36b', fog='#b4421a', sil=['#5a2210','#351206','#170602'], light='#ffd59a', orb=('sun',.62,.34), land='volcano', parts=('dot','#ffb23c',240), rays=False),
 'sunken':    dict(sky=[(0,'#011324'),(.45,'#0b4b66'),(.8,'#3fb5b8'),(1,'#06303f')], cloud='#a8fff0', fog='#2a8a95', sil=['#1b6b7c','#0e4656','#05222e'], light='#c9fff6', orb=None, land='coral', parts=('ring','#c8fff8',120), rays=True),
 'storm':     dict(sky=[(0,'#070b16'),(.45,'#29334f'),(.78,'#7d8bb0'),(1,'#1a2136')], cloud='#c4cfee', fog='#5e6b8f', sil=['#47526f','#2b3349','#141a28'], light='#d8f1ff', orb=None, land='peaks', parts=('streak','#c9d8ff',220), rays=False, lightning=True),
 'hollow':    dict(sky=[(0,'#07060d'),(.45,'#262040'),(.78,'#6d5e8f'),(1,'#15121f')], cloud='#a99ad0', fog='#4c4170', sil=['#3b3354','#241f37','#0f0c18'], light='#d9ccff', orb=('moon',.3,.2), land='deadwood', parts=('dot','#b8a6ff',80), rays=False),
 'forgotten': dict(sky=[(0,'#0d0f12'),(.45,'#3b4148'),(.78,'#9aa39b'),(1,'#22272b')], cloud='#d7dcd2', fog='#78807a', sil=['#5b6460','#3a413f','#1c201f'], light='#eef2e2', orb=('moon',.66,.25), land='ruins', parts=('dot','#e8eedb',70), rays=True),
 'gilded':    dict(sky=[(0,'#1b1004'),(.42,'#7a4f12'),(.76,'#ffd98a'),(1,'#5a3a0e')], cloud='#fff1c4', fog='#c9984a', sil=['#a8782f','#6e4c1a','#3a270c'], light='#fff6d8', orb=('sun',.5,.24), land='palace', parts=('dot','#ffe9a0',160), rays=True),
 'astral':    dict(sky=[(0,'#03020f'),(.45,'#1d1450'),(.78,'#6a4fc2'),(1,'#0e0a2c')], cloud='#c9a8ff', fog='#4b3a9c', sil=['#3a2f7a','#221a52','#0d0a26'], light='#efe2ff', orb=('planet',.72,.22), land='floating', parts=('star','#ffffff',320), rays=False),
 'verdant':   dict(sky=[(0,'#13284a'),(.45,'#4f7fa8'),(.78,'#d7e8b6'),(1,'#2d4f3c')], cloud='#ffffff', fog='#9cc2a6', sil=['#5d8a6c','#3a6248','#1e3b2a'], light='#fff8d8', orb=('sun',.75,.2), land='forest', parts=('leaf','#e8ffb8',80), rays=True),
 'rift':      dict(sky=[(0,'#0c0620'),(.45,'#3c1f6e'),(.78,'#c86fd8'),(1,'#1f1240')], cloud='#f2b8ff', fog='#7b4fb0', sil=['#56338a','#341d5e','#170c2e'], light='#ffd8ff', orb=('rift',.5,.28), land='floating', parts=('dot','#f5c2ff',140), rays=True),
 'royal':     dict(sky=[(0,'#120a22'),(.42,'#4b2a6e'),(.76,'#f3c66a'),(1,'#2c1846')], cloud='#ffe6a8', fog='#9e6fa8', sil=['#7c5390','#4e3166','#271735'], light='#fff2c8', orb=('sun',.5,.27), land='palace', parts=('dot','#ffdf88',150), rays=True),
}

def towers(w, base, seed, count, minh, maxh, bw, roof=1.0, spire=True):
    """Architectural skyline: rectangular bodies, pointed roofs, needle spires, side turrets."""
    r = rng(seed); xs = np.arange(w, dtype=np.float32); hts = np.full(w, 1e9, np.float32)
    for _ in range(count):
        cx = r.uniform(0, w); body = r.uniform(minh, maxh); ww = r.uniform(bw * .6, bw * 1.3); rh = ww * r.uniform(1.2, 2.4) * roof
        d = np.abs(xs - cx)
        prof = np.where(d < ww, base - body - rh * np.clip(1 - d / ww, 0, 1), 1e9)
        if spire:
            prof = np.minimum(prof, np.where(d < max(1.2, ww * .12), base - body - rh - ww * r.uniform(.8, 2), 1e9))
        for side in (-1, 1):
            if r.random() < .6:
                tx = cx + side * ww * r.uniform(1.1, 1.8); tw = ww * .45; tb = body * r.uniform(.45, .7); dt = np.abs(xs - tx)
                prof = np.minimum(prof, np.where(dt < tw, base - tb - tw * 1.6 * np.clip(1 - dt / tw, 0, 1), 1e9))
        bridge = np.where((xs > cx - ww * 2) & (xs < cx + ww * 2), base - body * .3, 1e9)
        hts = np.minimum(hts, np.minimum(prof, bridge))
    return np.minimum(hts, base)

def _land(kind, w, h, base, seed, depth):
    """Silhouette height array for a land style at a given depth (0 far .. 2 near)."""
    amp = h * (.05 + .05 * depth)
    if kind in ('peaks', 'ice'):
        hh = ridge(w, base, amp * 1.2, w * .16, seed, sharp=1.1)
        if kind == 'ice': hh = np.minimum(hh, spires(w, base, seed + 5, 6 + depth * 3, h * .05, h * (.08 + .03 * depth), w * .025))
        return hh
    if kind in ('spires', 'citadel', 'palace', 'gothic'):
        hh = ridge(w, base, amp * .7, w * .2, seed)
        n = {'spires': 4, 'citadel': 5, 'palace': 4, 'gothic': 6}[kind] + depth
        bw = {'spires': .012, 'citadel': .014, 'palace': .022, 'gothic': .01}[kind] * w * (1 + .3 * depth)
        roof = {'spires': 1.6, 'citadel': 1.2, 'palace': .7, 'gothic': 2.2}[kind]
        if depth == 0: return np.minimum(hh, towers(w, base, seed + 9, n + 2, h * .04, h * .1, bw * .8, roof))
        if depth == 1: return np.minimum(hh, towers(w, base, seed + 9, n, h * .07, h * .17, bw, roof))
        return hh
    if kind == 'monoliths':
        hh = ridge(w, base, amp * .5, w * .25, seed); r = rng(seed + 3); xs = np.arange(w)
        for _ in range(4 + depth * 2):
            cx, ww, ht = r.uniform(0, w), r.uniform(.012, .03) * w, r.uniform(.06, .18) * h
            hh = np.where(np.abs(xs - cx) < ww, np.minimum(hh, base - ht), hh)
        return hh
    if kind in ('forest', 'deadwood'):
        hh = ridge(w, base, amp * .6, w * .22, seed); r = rng(seed + 11); xs = np.arange(w, dtype=np.float32)
        for _ in range(int(w / 18) + depth * 10):
            cx, ht = r.uniform(0, w), r.uniform(.05, .13 + .05 * depth) * h; ww = ht * (.22 if kind == 'forest' else .08)
            tri = base - ht * np.clip(1 - np.abs(xs - cx) / ww, 0, 1) ** (.9 if kind == 'forest' else .4)
            hh = np.minimum(hh, np.where(np.abs(xs - cx) < ww, tri, 1e9))
        return hh
    if kind == 'volcano':
        hh = ridge(w, base, amp * 1.3, w * .2, seed, sharp=1.1)
        xs = np.arange(w, dtype=np.float32); cx = w * (.3 + .4 * rng(seed).random())
        cone = base - h * (.22 + .04 * depth) * np.clip(1 - np.abs(xs - cx) / (w * .28), 0, 1) ** 1.3
        cone = np.maximum(cone, base - h * (.2 + .04 * depth))  # flat crater
        return np.minimum(hh, cone)
    if kind == 'coral':
        hh = ridge(w, base, amp * .8, w * .12, seed)
        return np.minimum(hh, spires(w, base, seed + 2, 10 + depth * 4, h * .04, h * (.1 + .04 * depth), w * .02))
    if kind == 'ruins':
        hh = ridge(w, base, amp * .6, w * .2, seed); r = rng(seed + 4); xs = np.arange(w)
        for _ in range(5 + depth * 2):
            cx, ww, ht = r.uniform(0, w), r.uniform(.01, .02) * w, r.uniform(.05, .17) * h
            broken = ht * r.uniform(.4, 1)
            hh = np.where(np.abs(xs - cx) < ww, np.minimum(hh, base - broken), hh)
        return hh
    if kind == 'floating':
        return ridge(w, base, amp * .6, w * .2, seed)
    return ridge(w, base, amp, w * .2, seed)

def _islands(img, theme, seed, color, n=5, light='#ffffff'):
    h, w = img.shape[:2]; r = rng(seed); m = np.zeros((h, w), np.float32); top = np.zeros((h, w), np.float32)
    for _ in range(n):
        cx, cy = r.uniform(.06, .94) * w, r.uniform(.16, .5) * h; rw = r.uniform(.04, .11) * w; depth = rw * r.uniform(1.1, 1.8)
        ts = np.linspace(0, 1, 28)
        upper = [(cx - rw + 2 * rw * t, cy - rw * .06 * math.sin(math.pi * t) + r.uniform(-1, 1) * rw * .02) for t in ts]
        lower = []
        for t in ts[::-1]:
            jag = r.uniform(.55, 1.0)
            lower.append((cx - rw + 2 * rw * t, cy + depth * (1 - abs(2 * t - 1)) ** 1.6 * jag))
        cv2.fillPoly(m, [np.array(upper + lower, np.int32)], 1, cv2.LINE_AA)
        cv2.polylines(top, [np.array(upper, np.int32)], False, 1, max(2, int(rw * .08)), cv2.LINE_AA)
    c = hexc(color); yy = np.arange(h, dtype=np.float32)[:, None]
    tex = fbm(h, w, w * .015, seed + 5, 4)[..., None]
    shade = c * (.75 + .45 * tex) * (1.25 - .55 * np.clip((yy / h - .15) * 1.8, 0, 1))[..., None]
    img = blend(img, shade, m)
    img = screen(img, hexc(light), blur(top, 1.2) * .9)
    return img, m

def scene(theme, w, h, seed=1, horizon=.62, detail=1.0, title_space=0.0):
    T = THEMES[theme]
    img = vgrad(h, w, T['sky'])
    # clouds / nebula
    cl = fbm(h, w, w * .35, seed + 1, 6)
    cl = np.clip((cl - .45) * 2.6, 0, 1) * np.clip(1.2 - np.linspace(0, 1, h)[:, None] * .9, 0, 1)
    img = screen(img, hexc(T['cloud']) * .55, cl * .75)
    if theme in ('astral', 'rift', 'celestial', 'aether'):
        neb = fbm(h, w, w * .25, seed + 2, 6); neb = np.clip((neb - .5) * 3.2, 0, 1)
        img = screen(img, hexc(T['light']) * .5, neb * .55)
    # celestial body
    orb = T.get('orb')
    if orb:
        kind, ox, oy = orb; cx, cy, rr = ox * w, oy * h, min(w, h) * (.06 if kind != 'planet' else .11)
        glow = radial(h, w, cx, cy, rr * 7) ** 2.2
        img = screen(img, hexc(T['light']), glow * .8)
        disc = np.clip((rr - np.hypot(*(np.mgrid[0:h, 0:w][::-1].astype(np.float32) - np.array([cx, cy], np.float32)[:, None, None]))) / 1.5, 0, 1)
        if kind == 'moon':
            shade = fbm(h, w, rr * .6, seed + 3, 4)
            img = blend(img, hexc(T['light']) * (.82 + .18 * shade[..., None]), disc)
        elif kind == 'sun':
            img = blend(img, hexc('#fffaf0'), disc)
        elif kind == 'planet':
            band = (np.sin(np.mgrid[0:h, 0:w][0] / rr * 9) * .5 + .5).astype(np.float32)
            img = blend(img, hexc(T['cloud']) * (.6 + .35 * band[..., None]), disc)
            ring = np.zeros((h, w), np.float32)
            cv2.ellipse(ring, (int(cx), int(cy)), (int(rr * 1.9), int(rr * .42)), -14, 0, 360, 1, max(2, int(rr * .08)), cv2.LINE_AA)
            img = screen(img, hexc(T['light']), blur(ring, 1.2) * .8)
        elif kind == 'rift':
            tear = np.zeros((h, w), np.float32)
            pts = np.array([(cx + math.sin(t * 7 + seed) * rr * .4, cy - rr * 3 + t * rr * 6) for t in np.linspace(0, 1, 40)], np.int32)
            cv2.polylines(tear, [pts], False, 1, max(3, int(rr * .35)), cv2.LINE_AA)
            img = screen(img, hexc('#ffe6ff'), np.clip(blur(tear, rr * .6) * 2.2, 0, 1))
            img = screen(img, hexc('#ffffff'), blur(tear, 2))
    if T.get('rays'):
        img = screen(img, hexc(T['light']), blur(rays(h, w, (orb[1] if orb else .5) * w, (orb[2] if orb else -.1) * h, 9, seed + 4), 6) * .28)
    if T['land'] == 'floating':
        for k, col in enumerate(T['sil'][:2]):
            img, _ = _islands(img, theme, seed + 40 + k, col, n=3 + k * 2, light=T['light'])
    # land layers with atmospheric perspective
    fog = hexc(T['fog'])
    for depth, col in enumerate(T['sil']):
        base = h * (horizon + .07 * depth)
        hh = _land(T['land'], w, h, base, seed + 20 + depth * 7, depth)
        # rocky detail: displace the skyline with fine noise
        hh = hh + (fbm(1, w, w * .02, seed + 90 + depth, 4)[0] - .5) * h * .012
        m = fill_below(h, w, hh, 1.0)
        c = hexc(col); lit = np.clip(c * 1.55 + hexc(T['light']) * .12, 0, 1)
        yy = np.arange(h, dtype=np.float32)[:, None]
        # light falls on the upper faces: gradient from the skyline down
        depthfade = np.clip((yy - hh[None, :]) / (h * (.08 + .04 * depth)), 0, 1)[..., None]
        tex = fbm(h, w, w * .04, seed + 60 + depth, 5)[..., None]
        streak = fbm(h, w, w * .012, seed + 66 + depth, 3)[..., None]
        layer = lit * (1 - depthfade) + c * depthfade
        layer = layer * (.78 + .32 * tex) * (.92 + .16 * streak)
        img = blend(img, layer, m)
        edge = np.clip(m - np.roll(m, 2, axis=0), 0, 1)
        img = screen(img, hexc(T['light']) * (.55 - .14 * depth), blur(edge, 1.0) * (.8 - .22 * depth))
        if depth < len(T['sil']) - 1:
            band = np.clip(1 - np.abs(yy - (base + h * .045)) / (h * .07), 0, 1)
            img = blend(img, fog, band * m * .45)
    if T.get('lightning'):
        r = rng(seed + 8); bolt = np.zeros((h, w), np.float32)
        x, y = r.uniform(.2, .8) * w, 0.
        while y < h * horizon:
            nx, ny = x + r.uniform(-1, 1) * w * .04, y + r.uniform(.02, .06) * h
            cv2.line(bolt, (int(x), int(y)), (int(nx), int(ny)), 1, 2, cv2.LINE_AA); x, y = nx, ny
        img = screen(img, hexc('#dff3ff'), np.clip(blur(bolt, 8) * 2.5, 0, 1)); img = screen(img, hexc('#ffffff'), bolt)
    # ground mist
    mist = fbm(h, w, w * .2, seed + 70, 5) * np.clip((np.arange(h, dtype=np.float32)[:, None] / h - horizon + .05) * 3, 0, 1)
    img = screen(img, fog * .7, np.clip(mist * .8, 0, 1))
    kind, pc, pn = T['parts']
    img = particles(img, seed + 80, int(pn * detail * (w * h) / (720 * 1100)), hexc(pc), size=(1, 3.2 if kind != 'leaf' else 4), kind=kind, glow=3 if kind in ('dot', 'star') else 0)
    if title_space:
        img = img * (1 - .45 * np.clip(1 - np.abs(np.linspace(0, 1, h)[:, None] - .5) / title_space, 0, 1))[..., None]
    img = painterly(img, .8, seed)
    return vignette(img, .5)

if __name__ == '__main__':
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/scenes'
    for t in THEMES:
        save(scene(t, 360, 300, 7), f'{out}/{t}.jpg', 90)
