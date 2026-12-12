"""Dominion v5.0 cosmetic art toolkit: procedural painted scenes.

Everything here is deterministic (seeded) so artwork can be rebuilt bit-for-bit
from source. Images are float32 RGB in 0..1 while composing, uint8 on output.
"""
import math, subprocess, os, tempfile
import numpy as np, cv2

def rng(seed): return np.random.default_rng(seed)

def hexc(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)], np.float32)

def noise(h, w, scale, seed):
    """Smooth value noise: random grid upsampled with cubic interpolation."""
    r = rng(seed); gh, gw = max(2, int(h / scale) + 3), max(2, int(w / scale) + 3)
    g = r.random((gh, gw), dtype=np.float32)
    big = cv2.resize(g, (int(gw * scale), int(gh * scale)), interpolation=cv2.INTER_CUBIC)
    oy, ox = r.integers(0, max(1, big.shape[0] - h)), r.integers(0, max(1, big.shape[1] - w))
    return np.clip(big[oy:oy + h, ox:ox + w], 0, 1)

def fbm(h, w, scale, seed, octaves=5, gain=.5):
    out = np.zeros((h, w), np.float32); amp, tot = 1., 0.
    for o in range(octaves):
        out += noise(h, w, max(1.5, scale / (2 ** o)), seed * 31 + o) * amp; tot += amp; amp *= gain
    return out / tot

def vgrad(h, w, stops):
    """Vertical gradient. stops: [(pos 0..1, '#hex'), ...]"""
    ys = np.linspace(0, 1, h, dtype=np.float32); out = np.zeros((h, 3), np.float32)
    ps = [s[0] for s in stops]; cs = [hexc(s[1]) for s in stops]
    for c in range(3): out[:, c] = np.interp(ys, ps, [x[c] for x in cs])
    return np.repeat(out[:, None, :], w, 1)

def radial(h, w, cx, cy, r):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    return np.clip(1 - np.hypot(xx - cx, yy - cy) / r, 0, 1)

def blend(base, color, mask):
    m = mask[..., None] if mask.ndim == 2 else mask
    return base * (1 - m) + np.asarray(color, np.float32) * m

def screen(base, color, mask):
    m = mask[..., None] if mask.ndim == 2 else mask
    c = np.asarray(color, np.float32) * m
    return 1 - (1 - base) * (1 - c)

def blur(img, sigma):
    if sigma <= 0: return img
    if sigma > 12:  # wide blurs at quarter size
        h, w = img.shape[:2]; s = cv2.resize(img, (max(1, w // 4), max(1, h // 4)), interpolation=cv2.INTER_AREA)
        s = cv2.GaussianBlur(s, (0, 0), sigma / 4); return cv2.resize(s, (w, h), interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(img, (0, 0), sigma)

def ridge(w, base, amp, scale, seed, sharp=1.0):
    """1D skyline heights (pixels from top) for mountains/spires."""
    r = rng(seed); xs = np.arange(w, dtype=np.float32); y = np.zeros(w, np.float32); a = amp
    for o in range(5):
        f = scale / (2 ** o); ph = r.random() * 100
        y += a * (np.sin(xs / f + ph) * .5 + np.sin(xs / (f * .37) + ph * 1.7) * .25); a *= .5
    if sharp != 1: y = np.sign(y) * np.abs(y) ** sharp
    return base - y

def fill_below(h, w, heights, soft=1.5):
    yy = np.arange(h, dtype=np.float32)[:, None]
    return np.clip((yy - heights[None, :]) / soft + .5, 0, 1)

def spires(w, base, seed, count, minh, maxh, width):
    """Tower/crystal silhouettes as a height array."""
    r = rng(seed); hts = np.full(w, 1e9, np.float32)
    for _ in range(count):
        cx = r.uniform(0, w); hh = r.uniform(minh, maxh); ww = r.uniform(width * .5, width * 1.4)
        xs = np.arange(w, dtype=np.float32); d = np.abs(xs - cx) / ww
        top = base - hh * np.clip(1 - d, 0, 1) ** r.uniform(.35, .9)
        body = np.where(d < 1, top, 1e9); hts = np.minimum(hts, body)
    return np.minimum(hts, base)

def particles(img, seed, n, color, size=(1, 3), kind='dot', area=None, alpha=(0.5, 1.0), glow=0):
    h, w = img.shape[:2]; r = rng(seed); layer = np.zeros((h, w), np.float32)
    x0, y0, x1, y1 = area or (0, 0, w, h)
    for _ in range(n):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1); s = r.uniform(*size); a = r.uniform(*alpha)
        if kind == 'dot': cv2.circle(layer, (int(x), int(y)), max(1, int(s)), a, -1, cv2.LINE_AA)
        elif kind == 'star':
            cv2.circle(layer, (int(x), int(y)), max(1, int(s * .6)), a, -1, cv2.LINE_AA)
            if s > 1.8:
                L = int(s * 3); cv2.line(layer, (int(x - L), int(y)), (int(x + L), int(y)), a * .6, 1, cv2.LINE_AA)
                cv2.line(layer, (int(x), int(y - L)), (int(x), int(y + L)), a * .6, 1, cv2.LINE_AA)
        elif kind == 'streak':
            ang = r.uniform(-.4, .4) - math.pi / 2; L = s * 6
            cv2.line(layer, (int(x), int(y)), (int(x + math.cos(ang) * L), int(y + math.sin(ang) * L)), a, max(1, int(s * .5)), cv2.LINE_AA)
        elif kind == 'flake':
            for k in range(3):
                ang = k * math.pi / 3; L = s * 1.6
                cv2.line(layer, (int(x - math.cos(ang) * L), int(y - math.sin(ang) * L)), (int(x + math.cos(ang) * L), int(y + math.sin(ang) * L)), a, 1, cv2.LINE_AA)
        elif kind == 'leaf':
            ang = r.uniform(0, 180); cv2.ellipse(layer, (int(x), int(y)), (max(1, int(s * 1.8)), max(1, int(s * .7))), ang, 0, 360, a, -1, cv2.LINE_AA)
        elif kind == 'ring':
            cv2.circle(layer, (int(x), int(y)), max(2, int(s)), a, 1, cv2.LINE_AA)
    if glow: img = screen(img, color, np.clip(blur(layer, glow) * 1.6, 0, 1))
    return screen(img, color, layer)

def rays(h, w, cx, cy, n, seed, spread=1.0):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ang = np.arctan2(yy - cy, xx - cx); r = rng(seed); m = np.zeros((h, w), np.float32)
    for _ in range(n):
        a0 = r.uniform(.2, math.pi - .2); wdt = r.uniform(.02, .07) * spread
        m += np.clip(1 - np.abs(ang - a0) / wdt, 0, 1) * r.uniform(.3, 1)
    d = np.hypot(xx - cx, yy - cy); m *= np.clip(1 - d / (max(h, w) * 1.1), 0, 1)
    return np.clip(m, 0, 1)

def painterly(img, strength=1.0, seed=0, grain=.03):
    """Soft oil-paint look without outlines: edge-preserving smoothing, brush streaks, canvas grain."""
    u8 = (np.clip(img, 0, 1) * 255).astype(np.uint8)
    sm = cv2.edgePreservingFilter(u8, flags=cv2.RECURS_FILTER, sigma_s=int(20 + 30 * strength), sigma_r=.25 + .1 * strength)
    out = sm.astype(np.float32) / 255 * .65 + img * .35
    h, w = out.shape[:2]
    g = noise(h, w, 1.4, seed + 991) - .5
    brush = cv2.GaussianBlur(rng(seed + 7).random((h, w), dtype=np.float32), (0, 0), sigmaX=5, sigmaY=1.1) - .5
    lum = out.mean(2, keepdims=True)
    out += (g * grain)[..., None] + (brush * grain * 2.2)[..., None] * (.4 + lum)
    return np.clip(out, 0, 1)

def vignette(img, k=.55):
    h, w = img.shape[:2]; m = radial(h, w, w / 2, h * .48, math.hypot(w, h) * .62)
    return img * (1 - k + k * m[..., None] ** .7)

def to_u8(img): return (np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)

def save(img, path, quality=88):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    arr = img if img.dtype == np.uint8 else to_u8(img)
    if arr.shape[2] == 4: bgr = cv2.cvtColor(arr, cv2.COLOR_RGBA2BGRA)
    else: bgr = cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)
    if path.endswith('.webp'): cv2.imwrite(path, bgr, [cv2.IMWRITE_WEBP_QUALITY, quality])
    elif path.endswith('.jpg'): cv2.imwrite(path, bgr, [cv2.IMWRITE_JPEG_QUALITY, quality, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
    else: cv2.imwrite(path, bgr)

def svg_render(svg, w, h):
    """Render SVG text to float RGBA (0..1) with librsvg."""
    with tempfile.TemporaryDirectory() as d:
        sp, pp = os.path.join(d, 'a.svg'), os.path.join(d, 'a.png')
        open(sp, 'w').write(svg)
        subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(h), '-o', pp, sp], check=True)
        im = cv2.imread(pp, cv2.IMREAD_UNCHANGED)
    im = cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA).astype(np.float32) / 255
    return im

def over(base_rgb, rgba):
    a = rgba[..., 3:4]; return base_rgb * (1 - a) + rgba[..., :3] * a
