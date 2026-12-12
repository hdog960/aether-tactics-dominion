"""Theme transforms of the game's own background paintings.

So every cosmetic shares the established painted style, themed backdrops are made
by re-lighting and re-materialising the existing paintings (art/rift-valley-background.jpg,
art/panorama.png): waterfalls become lava, ice, spectral light or starlight; foliage
freezes, chars or blooms; skies turn to night, storm or gold; overlays add snow,
embers, caustics and motes. Detail always comes from the original brushwork.
"""
import os, math
import numpy as np, cv2
from paint import hexc, blur, screen, blend, noise, fbm, particles, rng, radial, vgrad

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
def source(name):
    im = cv2.imread(os.path.join(ROOT, 'art', name), cv2.IMREAD_COLOR)
    return cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32) / 255

def masks(img):
    h, w = img.shape[:2]
    hsv = cv2.cvtColor((img * 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    H, S, V = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    lum = img @ np.array([.299, .587, .114], np.float32)
    # waterfalls: bright, unsaturated, strongly vertical texture
    gx = np.abs(cv2.Sobel(lum, cv2.CV_32F, 1, 0, ksize=3)); gy = np.abs(cv2.Sobel(lum, cv2.CV_32F, 0, 1, ksize=3))
    vert = blur(gx, 2) / (blur(gy, 2) + blur(gx, 2) + 1e-3)
    white = np.clip((V - .58) * 4, 0, 1) * np.clip((.55 - S) * 3, 0, 1) * np.where((H > 170) & (H < 260) | (S < .2), 1., .35)
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    water = np.clip(white * np.clip((vert - .5) * 3.5, 0, 1) * 1.4, 0, 1)
    water = blur(cv2.morphologyEx(water, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (3, 11))), 1.2)
    water = np.clip(water * 1.3, 0, 1)
    cloud = np.clip(white + np.clip((V - .55) * 3, 0, 1) * np.clip((.45 - S) * 3, 0, 1) * .6 - water * 1.5, 0, 1)
    # warm sky tones (pinks/oranges/lilac) toward the top
    sky = np.clip((np.where((H > 250) | (H < 45), 1., 0.) * np.clip((V - .45) * 3, 0, 1) + cloud * .7), 0, 1) * np.clip(1.25 - yy * 1.4, 0, 1)
    foliage = np.clip(np.where((H > 42) & (H < 170), 1., 0.) * np.clip((S - .2) * 4, 0, 1) * np.clip((V - .1) * 4, 0, 1), 0, 1)
    crystal = np.clip(np.where((H > 175) & (H < 230), 1., 0.) * np.clip((S - .35) * 3, 0, 1) * np.clip((V - .55) * 3, 0, 1), 0, 1)
    # upward-facing surfaces: lighter than the pixels just below (ledge tops)
    sl = blur(lum, 1.5); top = np.clip((sl - np.roll(sl, 5, axis=0) - .08) * 5, 0, 1) * (1 - water) * np.clip(1.2 - S * 1.5, 0, 1)
    top = cv2.morphologyEx(top, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (5, 1)))
    return dict(lum=lum, water=blur(water, .8), cloud=blur(cloud, 1.5), sky=blur(sky, 3), foliage=blur(foliage, 1), crystal=blur(crystal, 1),
                top=blur(top, 1.2), sat=S, hue=H)

def tone(img, lum, stops, amount):
    """Map luminance through a colour ramp and blend, keeping the original brushwork."""
    ps = [p for p, _ in stops]; cs = np.array([hexc(c) for _, c in stops])
    ramp = np.stack([np.interp(lum, ps, cs[:, k]) for k in range(3)], -1).astype(np.float32)
    detail = img - blur(img, 2)     # high-frequency brush texture survives any regrade
    return np.clip(img * (1 - amount) + ramp * amount + detail * amount * .9, 0, 1)

def caustics(h, w, seed, scale=26):
    n1 = noise(h, w, scale, seed); n2 = noise(h, w, scale * .7, seed + 1)
    c = np.abs(np.sin((n1 * 3 + n2 * 2) * math.pi * 2)); return np.clip(1 - c * 2.5, 0, 1) ** 2

THEMES = {}
def theme(name):
    def deco(f): THEMES[name] = f; return f
    return deco

@theme('frozen')
def _frozen(img, M, seed):
    out = tone(img, M['lum'], [(0, '#0b1a33'), (.35, '#3b6c9c'), (.7, '#a9d6f2'), (1, '#f4fbff')], .78)
    out = blend(out, hexc('#dff4ff'), M['water'] * .85)                              # frozen falls
    out = screen(out, hexc('#bfe9ff'), blur(M['water'], 4) * .35)
    out = blend(out, hexc('#e8f3fb') * (.75 + .25 * M['lum'][..., None]), M['foliage'] * .7)   # frosted foliage
    out = blend(out, hexc('#f6fbff'), np.clip(M['top'] * 1.4, 0, 1) * .85)             # snow on ledges
    out = screen(out, hexc('#7fd8ff'), M['crystal'] * .6)
    out = particles(out, seed, int(out.size / 3 / 900), hexc('#ffffff'), size=(1, 2.4), kind='dot', alpha=(.4, .95))
    return out

@theme('inferno')
def _inferno(img, M, seed):
    out = tone(img, M['lum'], [(0, '#0d0302'), (.35, '#4a1607'), (.65, '#b4481a'), (1, '#ffd9a0')], .8)
    lava = vgrad(*img.shape[:2], [(0, '#ffef9a'), (.5, '#ff9a2a'), (1, '#e0400e')])
    out = blend(out, lava * (.75 + .35 * M['lum'][..., None]), np.clip(M['water'] * 1.2, 0, 1))   # lavafalls
    out = screen(out, hexc('#ff6a1a'), np.clip(blur(M['water'], 6) * 1.3, 0, 1) * .8)
    out = blend(out, hexc('#1a0d08') * (.6 + .6 * M['lum'][..., None]), M['foliage'] * .75)        # charred foliage
    out = blend(out, hexc('#3a2420') * (.5 + .8 * M['lum'][..., None]), M['cloud'] * .6)           # smoke
    out = screen(out, hexc('#ff7a2a'), M['cloud'] * .25)
    out = particles(out, seed, int(out.size / 3 / 1300), hexc('#ffb44a'), size=(1, 2.2), kind='dot', glow=2)
    return out

@theme('celestial')
def _celestial(img, M, seed):
    out = tone(img, M['lum'], [(0, '#1a1840'), (.4, '#6a72b8'), (.72, '#f2deb0'), (1, '#fffbea')], .6)
    out = screen(out, hexc('#fff1c8'), M['cloud'] * .55)
    out = screen(out, hexc('#ffe9a0'), M['crystal'] * .8 + M['water'] * .35)
    h, w = img.shape[:2]
    out = screen(out, hexc('#fff6d8'), radial(h, w, w * .55, h * .06, max(h, w) * .55) ** 2 * .45)
    out = particles(out, seed, int(out.size / 3 / 2600), hexc('#fff6d8'), size=(1, 2.6), kind='star', glow=2)
    return out

@theme('emerald')
def _emerald(img, M, seed):
    out = tone(img, M['lum'], [(0, '#03140c'), (.4, '#1f5b3b'), (.75, '#a6e3b0'), (1, '#f2ffe8')], .5)
    hsv = cv2.cvtColor((np.clip(out, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * (1 + .5 * M['foliage']), 0, 255)
    out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32) / 255
    out = blend(out, hexc('#b8fff0'), M['water'] * .45)
    out = screen(out, hexc('#7dff9e'), M['crystal'] * .7)
    out = screen(out, hexc('#cfffd8'), M['cloud'] * .2)
    out = particles(out, seed, int(out.size / 3 / 2200), hexc('#d8ff7a'), size=(1, 2.2), kind='dot', glow=3)
    return out

@theme('sunken')
def _sunken(img, M, seed):
    h, w = img.shape[:2]
    out = tone(img, M['lum'], [(0, '#010d1a'), (.4, '#0b4b66'), (.75, '#4fc7c2'), (1, '#d8fff8')], .82)
    out = out * (1 - .35 * np.linspace(0, 1, h, dtype=np.float32)[:, None, None])             # depth falloff
    out = screen(out, hexc('#b8fff4'), caustics(h, w, seed) * .32 * np.clip(1 - M['lum'] * .4, 0, 1))
    rays = np.zeros((h, w), np.float32); r = rng(seed)
    for _ in range(7):
        x = r.uniform(0, w); cv2.line(rays, (int(x), 0), (int(x + r.uniform(-.3, .3) * h), h), 1, int(r.uniform(6, 22)), cv2.LINE_AA)
    out = screen(out, hexc('#c8fff8'), blur(rays, 10) * .22 * np.linspace(1, .2, h, dtype=np.float32)[:, None])
    out = screen(out, hexc('#8ff0ff'), M['water'] * .35 + M['crystal'] * .6)
    out = particles(out, seed + 3, int(out.size / 3 / 2400), hexc('#d8fffb'), size=(1.5, 3.5), kind='ring', alpha=(.3, .7))
    return out

@theme('hollow')
def _hollow(img, M, seed):
    out = tone(img, M['lum'], [(0, '#05040a'), (.45, '#2c2546'), (.8, '#8a7cb0'), (1, '#e6dcff')], .85)
    out = blend(out, hexc('#4a4458') * (.5 + .7 * M['lum'][..., None]), M['foliage'] * .8)     # dead foliage
    out = screen(out, hexc('#b49aff'), np.clip(M['water'] * 1.1, 0, 1) * .75)                  # spectral falls
    out = screen(out, hexc('#8a6ad8'), blur(M['water'], 6) * .4)
    h, w = img.shape[:2]
    mist = fbm(h, w, w * .3, seed, 5) * np.linspace(.3, 1, h, dtype=np.float32)[:, None]
    out = screen(out, hexc('#5a4a8a'), np.clip(mist - .35, 0, 1) * .7)
    out = out * .82
    out = particles(out, seed, int(out.size / 3 / 3000), hexc('#c8b4ff'), size=(1, 2.2), kind='dot', glow=3)
    return out

@theme('royal')
def _royal(img, M, seed):
    out = tone(img, M['lum'], [(0, '#16061c'), (.38, '#6a1f5a'), (.7, '#e88a5a'), (.9, '#ffd27a'), (1, '#fff4d8')], .7)
    out = screen(out, hexc('#ffd88a'), M['cloud'] * .45 + M['crystal'] * .7)
    out = screen(out, hexc('#fff0c8'), M['water'] * .3)
    out = particles(out, seed, int(out.size / 3 / 2600), hexc('#ffe39a'), size=(1, 2.4), kind='star', glow=2)
    return out

@theme('astral')
def _astral(img, M, seed):
    h, w = img.shape[:2]
    out = tone(img, M['lum'], [(0, '#02010a'), (.45, '#1d1450'), (.8, '#7a62d0'), (1, '#efe6ff')], .85) * .8
    # night sky: nebula and stars where the painting had bright sky and clouds
    sky = blur(np.clip(M['sky'] * 1.5 + M['cloud'] * 1.1, 0, 1), 5)
    neb = fbm(h, w, w * .35, seed, 6); neb2 = fbm(h, w, w * .18, seed + 4, 5)
    night = vgrad(h, w, [(0, '#05031a'), (.6, '#1a1050'), (1, '#2a1a6a')])
    night = screen(night, hexc('#b07aff'), np.clip((neb - .45) * 2.4, 0, 1) * .7)
    night = screen(night, hexc('#5ad0ff'), np.clip((neb2 - .55) * 2.6, 0, 1) * .5)
    night = particles(night, seed + 9, int(h * w / 1100), hexc('#ffffff'), size=(1, 2.2), kind='star', alpha=(.3, 1))
    out = blend(out, night, sky * .95)
    out = screen(out, hexc('#d8c8ff'), blur(M['water'], 1.5) * .45)                   # starlight streams
    out = screen(out, hexc('#a07aff'), M['crystal'] * .9)
    return out

@theme('aether')
def _aether(img, M, seed):
    out = tone(img, M['lum'], [(0, '#0a0d24'), (.45, '#3f4a8a'), (.78, '#c8b0e0'), (1, '#fff4f6')], .35)
    out = screen(out, hexc('#7ff0d8'), M['crystal'] * .6)
    return particles(out, seed, int(out.size / 3 / 3500), hexc('#e8fff6'), size=(1, 2), kind='dot', glow=2)

# extra themes used for card art and portraits, built from the same transforms
@theme('crimson')
def _crimson(img, M, seed):
    out = tone(img, M['lum'], [(0, '#100206'), (.42, '#5b0f22'), (.78, '#e0707e'), (1, '#ffe2e2')], .78)
    out = screen(out, hexc('#ff4a63'), M['water'] * .5 + M['crystal'] * .6)
    out = blend(out, hexc('#5a1020') * (.5 + .7 * M['lum'][..., None]), M['foliage'] * .5)
    return particles(out, seed, int(out.size / 3 / 3000), hexc('#ff6a80'), size=(1, 3), kind='leaf')
@theme('ancients')
def _ancients(img, M, seed):
    out = tone(img, M['lum'], [(0, '#120b04'), (.42, '#5a4320'), (.78, '#e6c47e'), (1, '#fff3d6')], .75)
    out = screen(out, hexc('#ffd27a'), M['crystal'] * .7 + M['water'] * .25)
    return particles(out, seed, int(out.size / 3 / 3000), hexc('#ffe9a8'), size=(1, 2), kind='dot', glow=2)
@theme('storm')
def _storm(img, M, seed):
    h, w = img.shape[:2]
    out = tone(img, M['lum'], [(0, '#04060c'), (.45, '#2a3450'), (.8, '#8f9cc0'), (1, '#eef4ff')], .82) * .9
    bolt = np.zeros((h, w), np.float32); r = rng(seed); x, y = r.uniform(.25, .75) * w, 0.
    while y < h * .45:
        nx, ny = x + r.uniform(-1, 1) * w * .05, y + r.uniform(.02, .05) * h
        cv2.line(bolt, (int(x), int(y)), (int(nx), int(ny)), 1, 2, cv2.LINE_AA); x, y = nx, ny
    out = screen(out, hexc('#cfe8ff'), np.clip(blur(bolt, 10) * 2.2, 0, 1)); out = screen(out, hexc('#ffffff'), bolt)
    out = screen(out, hexc('#a8d0ff'), M['water'] * .4 + M['crystal'] * .6)
    return particles(out, seed, int(out.size / 3 / 1500), hexc('#c9d8ff'), size=(1, 2.2), kind='streak', alpha=(.2, .6))
@theme('forgotten')
def _forgotten(img, M, seed):
    out = tone(img, M['lum'], [(0, '#0a0b0d'), (.45, '#3b4148'), (.8, '#a8b0a6'), (1, '#f2f4ec')], .85)
    out = blend(out, hexc('#6a7068') * (.5 + .6 * M['lum'][..., None]), M['foliage'] * .5)
    return particles(out, seed, int(out.size / 3 / 4000), hexc('#e8eedb'), size=(1, 2), kind='dot', glow=2)
@theme('gilded')
def _gilded(img, M, seed):
    out = tone(img, M['lum'], [(0, '#140b02'), (.42, '#7a4f12'), (.76, '#ffd98a'), (1, '#fffaf0')], .78)
    out = screen(out, hexc('#ffe39a'), M['crystal'] * .8 + M['water'] * .4 + M['cloud'] * .3)
    return particles(out, seed, int(out.size / 3 / 2600), hexc('#ffe9a0'), size=(1, 2.4), kind='star', glow=2)
@theme('rift')
def _rift(img, M, seed):
    out = tone(img, M['lum'], [(0, '#07031a'), (.45, '#3c1f6e'), (.78, '#d08ae0'), (1, '#fff0ff')], .75)
    out = screen(out, hexc('#f5a8ff'), M['water'] * .6 + M['crystal'] * .8)
    return particles(out, seed, int(out.size / 3 / 2600), hexc('#f5c2ff'), size=(1, 2.2), kind='dot', glow=3)
@theme('verdant')
def _verdant(img, M, seed):
    out = tone(img, M['lum'], [(0, '#0a1a14'), (.45, '#3f6a5a'), (.78, '#d8e8b8'), (1, '#fffbe8')], .3)
    return particles(out, seed, int(out.size / 3 / 3500), hexc('#f0ffc0'), size=(1, 2.6), kind='leaf')

def themed(img, name, seed=1):
    return np.clip(THEMES[name](img, masks(img), seed), 0, 1)

def crop(img, w, h, fx, fy, zoom=1.0):
    """Cover-crop (w,h) around focus (fx,fy in 0..1) at a zoom factor."""
    H, W = img.shape[:2]; s = max(w / W, h / H) * zoom
    big = cv2.resize(img, (max(w, int(W * s)), max(h, int(H * s))), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    BH, BW = big.shape[:2]; x = int(np.clip(fx * BW - w / 2, 0, BW - w)); y = int(np.clip(fy * BH - h / 2, 0, BH - h))
    return big[y:y + h, x:x + w].copy()

_cache = {}
def themed_source(name, theme_name):
    k = (name, theme_name)
    if k not in _cache: _cache[k] = themed(source(name), theme_name, 11)
    return _cache[k]

def backdrop(theme_name, w, h, seed, depth_blur=0.0):
    """A themed crop of the game's own paintings, for card art, portraits, windows and banners."""
    r = rng(seed)
    wide = w / h > 2.2
    name = 'panorama.png' if (wide and r.random() < .3) or (not wide and r.random() < .25) else 'rift-valley-background.jpg'
    src = themed_source(name, theme_name)
    img = crop(src, w, h, r.uniform(.25, .75), r.uniform(.08, .9) if name != 'panorama.png' else .5, r.uniform(1.0, 1.5) if not wide else 1.0)
    if depth_blur: img = img * .35 + blur(img, depth_blur) * .65
    return img

# Floor treatments for battlefield themes: no particles (nothing that could be read as a
# spell or hazard), stone stays readable, and the cracks between paving stones carry
# the theme. Terrain markers (high ground, rocks, springs) are drawn on top unchanged.
GROUND = {
 'frozen':   ([(0, '#13263d'), (.45, '#4f7898'), (.8, '#bcd9ea'), (1, '#f2faff')], .62, '#e8f8ff', .3),
 'inferno':  ([(0, '#120604'), (.45, '#3b1a10'), (.8, '#7a4430'), (1, '#c08a62')], .7, '#ff7a1a', 1.0),
 'celestial':([(0, '#26244a'), (.45, '#6a6e9e'), (.8, '#d6cdb4'), (1, '#fffbea')], .5, '#ffd77a', .5),
 'emerald':  ([(0, '#08180f'), (.45, '#2d5a40'), (.8, '#8dbf98'), (1, '#e6ffe8')], .5, '#6dff9e', .28),
 'sunken':   ([(0, '#03141f'), (.45, '#1a5466'), (.8, '#6ab8b8'), (1, '#dffffa')], .65, '#9ff6ff', .32),
 'hollow':   ([(0, '#0a0912'), (.45, '#34304a'), (.8, '#8a84a6'), (1, '#e6e0ff')], .65, '#b49aff', .4),
 'royal':    ([(0, '#1a0f24'), (.45, '#5a3c6a'), (.8, '#c9a6b0'), (1, '#fff1dc')], .55, '#ffd27a', .45),
 'astral':   ([(0, '#07051a'), (.45, '#2a2260'), (.8, '#8a80c8'), (1, '#efe8ff')], .66, '#c9a8ff', .55),
}
def themed_ground(img, name, seed=1):
    stops, amount, vein, glow = GROUND[name]
    M = masks(img); lum = M['lum']
    out = tone(img, lum, stops, amount)
    # cracks: thin dark lines (black-hat of luminance)
    bh = cv2.morphologyEx(lum, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    cracks = np.clip((bh - .035) * 9, 0, 1)
    out = screen(out, hexc(vein), np.clip(cracks * glow, 0, 1) * .8)
    out = screen(out, hexc(vein), blur(cracks, 2.5) * glow * .35)
    if name == 'sunken': out = screen(out, hexc('#b8fff4'), caustics(*img.shape[:2], seed, 40) * .16)
    if name == 'frozen': out = blend(out, hexc('#f2faff'), np.clip(fbm(*img.shape[:2], 90, seed, 4) - .62, 0, 1) * .9)
    return np.clip(out, 0, 1)
