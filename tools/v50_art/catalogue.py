"""Dominion v5.0 cosmetic catalogue — single source of truth.

Generates the game data file (v50-cosmetics-data.js) and drives the art build.
Rules (MASTER_RELEASE_ROADMAP section 2 / Phase III):
 * every item is cosmetic only and never touches battle state;
 * `free` items are earnable without money; `pass:<theme>` items come from the
   premium Chronicle track of that season; `product` items are direct purchases;
 * suggested prices are display hints only — the app shows StoreKit's localized price.
"""
PREFIX = 'com.hdog960.aetherdominion.'

SEASONS = [  # month, theme, name, emblem sigil, free-track title, premium title
 (1, 'frozen', 'The Frozen Dominion', 'snowflake', 'Frostwarden', 'Glacier Sovereign'),
 (2, 'crimson', 'The Crimson Covenant', 'rose', 'Oathbound', 'Covenant Keeper'),
 (3, 'ancients', 'Awakening of the Ancients', 'runecircle', 'Runereader', 'Ancient Awakened'),
 (4, 'emerald', 'The Emerald Rebellion', 'leaf', 'Greenblade', 'Rebel Marshal'),
 (5, 'celestial', 'War of the Celestials', 'wingedsun', 'Skybound', 'Celestial Vanguard'),
 (6, 'inferno', 'The Eternal Inferno', 'phoenix', 'Emberheart', 'Phoenix Ascendant'),
 (7, 'sunken', 'The Sunken Kingdom', 'trident', 'Tidecaller', 'Abyssal Regent'),
 (8, 'storm', 'Rise of the Stormlords', 'lightning', 'Thunderborn', 'Stormlord'),
 (9, 'hollow', 'The Hollow Crusade', 'mask', 'Hollow Pilgrim', 'Crusader of the Hollow'),
 (10, 'forgotten', 'Reign of the Forgotten', 'hourglass', 'Rememberer', 'Keeper of Lost Ages'),
 (11, 'gilded', 'The Gilded Empire', 'laurelcoin', 'Goldsworn', 'Gilded Emperor'),
 (12, 'astral', 'The Astral Reckoning', 'constellation', 'Stargazer', 'Astral Reckoner'),
]
SEASON_METAL = {'frozen': 'frost', 'crimson': 'rose', 'ancients': 'bronze', 'emerald': 'jade', 'celestial': 'gold', 'inferno': 'ember',
                'sunken': 'silver', 'storm': 'silver', 'hollow': 'obsidian', 'forgotten': 'silver', 'gilded': 'gold', 'astral': 'amethyst'}
SEASON_FIELD = {'frozen': ['#0b2240', '#2a5f8e'], 'crimson': ['#22040e', '#6b1028'], 'ancients': ['#1f1408', '#5a4320'], 'emerald': ['#06170f', '#1f5b3b'],
                'celestial': ['#0a1640', '#3a5ab8'], 'inferno': ['#1a0502', '#5a1404'], 'sunken': ['#011324', '#0b4b66'], 'storm': ['#070b16', '#29334f'],
                'hollow': ['#07060d', '#262040'], 'forgotten': ['#101215', '#3b4148'], 'gilded': ['#1b1004', '#6e470f'], 'astral': ['#03020f', '#2a1d6e']}
SEASON_GEM = {'frozen': '#bfefff', 'crimson': '#ff3d5e', 'ancients': '#ffbf5a', 'emerald': '#5dff9a', 'celestial': '#fff3b0', 'inferno': '#ff8a2a',
              'sunken': '#5ef2e6', 'storm': '#9fd0ff', 'hollow': '#b89aff', 'forgotten': '#d8e6d0', 'gilded': '#ffd66b', 'astral': '#c9a1ff'}
LAYOUTS = ['arch', 'medallion', 'shield', 'mandala']
PATTERNS = {'frozen': 'hex', 'crimson': 'vines', 'ancients': 'runes', 'emerald': 'vines', 'celestial': 'rays', 'inferno': 'scales',
            'sunken': 'waves', 'storm': 'diamonds', 'hollow': 'stars', 'forgotten': 'runes', 'gilded': 'damask', 'astral': 'stars'}

items = []
def add(**k): items.append(k); return k

# ---------------------------------------------------------------- card backs (24)
add(id='cb.aether', cat='cardback', name='Aether Classic', free=True, unlock={'default': True}, art=dict(metal='gold', field=['#0d3a4a', '#1d6b6a'], pattern='damask', sigil='crystal', gem='#3ff0c8', layout='medallion'))
add(id='cb.verdant', cat='cardback', name='Verdant Grove', free=True, unlock={'region': 'verdant'}, art=dict(metal='bronze', field=['#13284a', '#2d4f3c'], pattern='vines', sigil='tree', gem='#9cff7a', scene='verdant', layout='arch'))
add(id='cb.frost', cat='cardback', name='Frostreach Ward', free=True, unlock={'region': 'frost'}, art=dict(metal='silver', field=['#0b1d3a', '#3c6f9e'], pattern='diamonds', sigil='shardstar', gem='#cfe9ff', layout='shield'))
add(id='cb.ember', cat='cardback', name='Emberfall Crest', free=True, unlock={'region': 'ember'}, art=dict(metal='ember', field=['#1a0502', '#5a1404'], pattern='scales', sigil='flame', gem='#ff9a3c', layout='medallion'))
add(id='cb.rift', cat='cardback', name='Riftseer', free=True, unlock={'region': 'rift'}, art=dict(metal='amethyst', field=['#0c0620', '#3c1f6e'], pattern='stars', sigil='eye', gem='#f5a8ff', scene='rift', layout='arch'))
add(id='cb.crown', cat='cardback', name='Crown of Trials', free=True, unlock={'trials': 3}, art=dict(metal='gold', field=['#1a0f22', '#4b2a5e'], pattern='diamonds', sigil='crown', gem='#ff5a7a', layout='mandala'))
add(id='cb.gauntlet', cat='cardback', name='Gauntlet Victor', free=True, unlock={'gauntletClears': 1}, art=dict(metal='silver', field=['#16101e', '#3a2440'], pattern='hex', sigil='swords', gem='#ff7a5a', layout='shield'))
for i, (m, th, nm, sig, *_r) in enumerate(SEASONS):
    add(id=f'cb.s.{th}', cat='cardback', name=f'{nm.replace("The ", "")} Back', pass_=th, season=th,
        art=dict(metal=SEASON_METAL[th], field=SEASON_FIELD[th], pattern=PATTERNS[th], sigil=sig, gem=SEASON_GEM[th], scene=th if LAYOUTS[i % 4] == 'arch' else None, layout=LAYOUTS[i % 4]))
add(id='cb.prism', cat='cardback', name='Prismatic Ward', product='cb.prism', price=1.99, art=dict(metal='silver', field=['#101830', '#3a3f78'], pattern='hex', sigil='prism', gem='#b8f0ff', layout='mandala'))
add(id='cb.moonlit', cat='cardback', name='Moonlit Sanctum', product='cb.moonlit', price=2.99, art=dict(metal='silver', field=['#0a0d1e', '#262a52'], pattern='stars', sigil='crescent', gem='#dfe6ff', scene='hollow', layout='arch'))
add(id='cb.thorn', cat='cardback', name='Thornwreath', product='cb.thorn', price=1.99, art=dict(metal='jade', field=['#0a1a10', '#2a4a22'], pattern='vines', sigil='thornwreath', gem='#ff4a6a', layout='shield'))
add(id='cb.compass', cat='cardback', name='Starforged Compass', product='cb.compass', price=0.99, art=dict(metal='bronze', field=['#14100c', '#3e2c1c'], pattern='diamonds', sigil='compass', gem='#7fd8ff', layout='medallion'))
add(id='cb.founder', cat='cardback', name='Founder\'s Golden Crest', founder=True, animated='shimmer', art=dict(metal='gold', field=['#2a1704', '#6e470f'], pattern='rays', sigil='founder', gem='#ffd66b', pattern_op=.25, layout='medallion'))

# ---------------------------------------------------------------- alternate card appearances (30)
# (card, theme, composition, name, source)
ART = [
 ('aj', 'frozen', 'full', 'Glacier-Crowned Sentinel', 'pass'), ('Z', 'crimson', 'full', 'Bloodmoon Prowler', 'pass'),
 ('aa', 'ancients', 'full', 'Elder Oathmoss', 'pass'), ('ai', 'emerald', 'full', 'Rebel Hollowroot', 'pass'),
 ('ab', 'celestial', 'full', 'Celestial Herald', 'pass'), ('R', 'inferno', 'full', 'Phoenix-born Harrier', 'pass'),
 ('Q', 'sunken', 'full', 'Abyssal Oracle', 'pass'), ('T', 'storm', 'full', 'Stormlord Artificer', 'pass'),
 ('Y', 'hollow', 'full', 'Hollow Bellkeeper', 'pass'), ('S', 'forgotten', 'full', 'Forgotten Warden', 'pass'),
 ('ag', 'gilded', 'full', 'Gilded Lanternist', 'pass'), ('ah', 'astral', 'full', 'Astral Kestrel', 'pass'),
 ('Q', 'royal', 'full', 'Royal Oracle', 'founder'), ('T', 'royal', 'full', 'Royal Artificer', 'founder'), ('ab', 'royal', 'full', 'Royal Herald', 'founder'),
 ('aa', 'verdant', 'close', 'Grovewild Oathmoss', 2.99), ('ai', 'rift', 'close', 'Riftbloom Hollowroot', 2.99), ('R', 'frozen', 'close', 'Frostfang Harrier', 2.99),
 ('S', 'hollow', 'close', 'Hollowthorn Warden', 2.99), ('aj', 'gilded', 'wide', 'Goldshard Sentinel', 3.99), ('Z', 'astral', 'wide', 'Starmaw Prowler', 3.99),
 ('Y', 'forgotten', 'wide', 'Forgotten Bellkeeper', 3.99),
 ('aj', 'astral', 'close', 'Starshard Sentinel', 1.99), ('Z', 'inferno', 'close', 'Infernal Cinderjaw', 1.99), ('Q', 'celestial', 'close', 'Dawnglass Oracle', 1.99),
 ('Y', 'crimson', 'close', 'Crimson Bellkeeper', 1.99), ('ah', 'storm', 'close', 'Thunderwing Kestrel', 1.99), ('ag', 'aether', 'close', 'Aurora Lanternist', 1.99),
 ('T', 'gilded', 'close', 'Goldwright Artificer', 1.99), ('ab', 'sunken', 'close', 'Tidecrown Herald', 1.99),
]
for card, th, comp, nm, src in ART:
    k = dict(id=f'art.{card}.{th}', cat='cardart', name=nm, card=card, theme=th, art=dict(card=card, theme=th, comp=comp))
    if src == 'pass': k.update(pass_=th, season=th)
    elif src == 'founder': k.update(founder=True)
    else: k.update(product=f'art.{card}.{th}', price=src)
    add(**k)

# ---------------------------------------------------------------- battlefields (8)
for bid, th, nm, price in [('celestial', 'celestial', 'Celestial Citadel', 5.99), ('frozen', 'frozen', 'Frozen Bastion', 4.99),
                           ('emerald', 'emerald', 'Emerald Sanctuary', 4.99), ('ashen', 'inferno', 'Ashen Wastes', 4.99),
                           ('sunken', 'sunken', 'Sunken Kingdom', 4.99), ('hollow', 'hollow', 'Hollow Realm', 4.99),
                           ('royal', 'royal', 'Royal Dominion', None), ('astral', 'astral', 'Astral Frontier', 6.99)]:
    k = dict(id=f'bf.{bid}', cat='battlefield', name=nm, theme=th, art=dict(theme=th))
    if price: k.update(product=f'bf.{bid}', price=price)
    else: k.update(founder=True)
    add(**k)

# ---------------------------------------------------------------- commander portraits (20)
PORTRAITS = [('ag', 'aether', 'Aether Lanternist', {'default': True}), ('Q', 'sunken', 'Tideglass Oracle', {'level': 3}), ('ab', 'celestial', 'Tidebreak Herald', {'level': 6}),
             ('T', 'verdant', 'Stormvault Artificer', {'level': 10}), ('aj', 'aether', 'Rimeshard Sentinel', {'region': 'frost'}), ('ai', 'verdant', 'Hollowroot Collector', {'region': 'verdant'}),
             ('R', 'ancients', 'Ashen Harrier', {'region': 'ember'}), ('Y', 'rift', 'Gloam Bellkeeper', {'region': 'rift'})]
for card, th, nm, un in PORTRAITS:
    add(id=f'pt.{card}.{th}', cat='portrait', name=nm, free=True, unlock=un, art=dict(card=card, theme=th))
for card, th, nm in [('T', 'storm', 'Stormlord Artificer'), ('Y', 'hollow', 'Hollow Bellkeeper'), ('aj', 'frozen', 'Rimeshard Sovereign'),
                     ('ai', 'emerald', 'Hollowroot Rebel'), ('R', 'inferno', 'Phoenix Harrier'), ('ah', 'astral', 'Vesper of the Stars')]:
    add(id=f'pt.s.{th}', cat='portrait', name=nm, pass_=th, season=th, art=dict(card=card, theme=th))
for card, th, nm in [('Z', 'inferno', 'Cinderjaw Prowler'), ('aa', 'ancients', 'Oathmoss Devourer'), ('S', 'forgotten', 'Gravebloom Warden'),
                     ('ah', 'celestial', 'Vesper Kestrel'), ('ag', 'gilded', 'Gilded Lanternist'), ('Q', 'royal', 'Royal Oracle')]:
    add(id=f'pt.{card}.{th}', cat='portrait', name=nm, product=f'pt.{card}.{th}', price=1.99, art=dict(card=card, theme=th))

# ---------------------------------------------------------------- profile frames (24)
add(id='fr.plain', cat='frame', name='Initiate\'s Ring', free=True, unlock={'default': True}, art=dict(metal='bronze', motif='plain', gem='#9ab'))
for lv, metal, motif, nm in [(5, 'bronze', 'laurel', 'Bronze Laurel'), (10, 'silver', 'laurel', 'Silver Laurel'), (15, 'gold', 'laurel', 'Golden Laurel'),
                             (20, 'jade', 'vines', 'Jade Vinecrown'), (30, 'frost', 'runes', 'Runebound Ring'), (40, 'amethyst', 'stars', 'Starward Ring'),
                             (50, 'obsidian', 'crown', 'Obsidian Crown')]:
    add(id=f'fr.l{lv}', cat='frame', name=nm, free=True, unlock={'level': lv}, art=dict(metal=metal, motif=motif, gem='#ffd66b'))
for m, th, nm, sig, *_r in SEASONS:
    add(id=f'fr.s.{th}', cat='frame', name=f'{nm.replace("The ", "")} Frame', free=True, unlock={'seasonFree': th}, season=th, art=dict(metal=SEASON_METAL[th], motif='sigil', sigil=sig, gem=SEASON_GEM[th]))
add(id='fr.dragonscale', cat='frame', name='Dragonscale Ring', product='fr.dragonscale', price=1.99, art=dict(metal='ember', motif='scales', gem='#ffb35a'))
add(id='fr.thorncrown', cat='frame', name='Thorncrown', product='fr.thorncrown', price=1.99, art=dict(metal='rose', motif='thorns', gem='#ff3d5e'))
add(id='fr.wings', cat='frame', name='Seraph Wings', product='fr.wings', price=2.99, art=dict(metal='silver', motif='wings', gem='#bfefff'))
add(id='fr.founder', cat='frame', name='Founder\'s Regalia', founder=True, art=dict(metal='gold', motif='founder', gem='#ff5a7a'))

# ---------------------------------------------------------------- combat effects (12)
FX = [('fx.frostbloom', 'summon', 'Frostbloom Summon', 'pass', 'frozen', ['#e8fbff', '#8fd8ff', '#3a8fd0'], 'flake'),
      ('fx.emberrise', 'summon', 'Ember Rise Summon', 'pass', 'inferno', ['#fff1c4', '#ffa23a', '#d4401a'], 'ember'),
      ('fx.tidal', 'summon', 'Tidal Arrival', 'pass', 'sunken', ['#e6fffb', '#5ef2e6', '#1a8fa0'], 'bubble'),
      ('fx.thunderclap', 'spell', 'Thunderclap Spell', 'pass', 'storm', ['#ffffff', '#bfe0ff', '#5a7fe0'], 'bolt'),
      ('fx.radiant', 'spell', 'Radiant Spell', 'pass', 'celestial', ['#fffbe6', '#ffe9a0', '#f0b84a'], 'ray'),
      ('fx.starfall', 'victory', 'Starfall Victory', 'pass', 'astral', ['#ffffff', '#d9c2ff', '#7a5ae0'], 'star'),
      ('fx.verdantbloom', 'summon', 'Verdant Bloom Summon', 1.99, None, ['#f4ffe0', '#9cff7a', '#2f9f4a'], 'petal'),
      ('fx.shadowwisp', 'defeat', 'Shadow Wisp Defeat', 1.99, None, ['#e2d8ff', '#8a6ad8', '#2a1a4a'], 'wisp'),
      ('fx.crystalshatter', 'defeat', 'Crystal Shatter Defeat', 2.99, None, ['#ffffff', '#b8f0ff', '#5ab8e0'], 'shard'),
      ('fx.arcanesigil', 'spell', 'Arcane Sigil Spell', 2.99, None, ['#fff0ff', '#f5a8ff', '#9a4ad8'], 'rune'),
      ('fx.goldfireworks', 'victory', 'Golden Fireworks Victory', 3.99, None, ['#fffbe0', '#ffd66b', '#e08a2a'], 'spark'),
      ('fx.coronation', 'victory', 'Royal Coronation Victory', 'founder', None, ['#fff6d8', '#ffd66b', '#b0306a'], 'crown')]
for fid, slot, nm, src, th, cols, shape in FX:
    k = dict(id=fid, cat='effect', name=nm, slot=slot, art=dict(colors=cols, shape=shape, slot=slot))
    if src == 'pass': k.update(pass_=th, season=th)
    elif src == 'founder': k.update(founder=True)
    else: k.update(product=fid, price=src)
    add(**k)

# ---------------------------------------------------------------- titles, banners, emblems (season + founder rewards)
for m, th, nm, sig, ft, pt_ in SEASONS:
    add(id=f'ti.s.{th}', cat='title', name=ft, free=True, unlock={'seasonFree': th}, season=th)
    add(id=f'ti.p.{th}', cat='title', name=pt_, pass_=th, season=th)
    add(id=f'em.s.{th}', cat='emblem', name=f'{nm.replace("The ", "")} Emblem', free=True, unlock={'seasonFree': th}, season=th, art=dict(sigil=sig, metal=SEASON_METAL[th], gem=SEASON_GEM[th]))
    add(id=f'bn.s.{th}', cat='banner', name=f'{nm.replace("The ", "")} Banner', pass_=th, season=th, art=dict(theme=th, title=nm))
add(id='ti.founder', cat='title', name='Founder of the Dominion', founder=True)
add(id='ti.default', cat='title', name='Commander', free=True, unlock={'default': True})
add(id='bn.default', cat='banner', name='Aether Banner', free=True, unlock={'default': True}, art=dict(theme='aether', title='Aether Tactics: Dominion'))
add(id='em.default', cat='emblem', name='Aether Crystal', free=True, unlock={'default': True}, art=dict(sigil='crystal', metal='gold', gem='#3ff0c8'))

# ---------------------------------------------------------------- products
PRODUCTS = []
for it in items:
    if it.get('product'):
        PRODUCTS.append(dict(id=PREFIX + it['product'], type='non-consumable', grants=[it['id']], price=it['price'], name=it['name'], kind=it['cat']))
FOUNDER_ITEMS = [it['id'] for it in items if it.get('founder')]
PRODUCTS.append(dict(id=PREFIX + 'founders', type='non-consumable', grants=FOUNDER_ITEMS, price=9.99, name="Founder's Collection", kind='founder'))
for m, th, nm, *_r in SEASONS:
    grants = [it['id'] for it in items if it.get('pass_') == th]
    PRODUCTS.append(dict(id=PREFIX + f'pass.{th}', type='non-consumable', grants=grants, price=4.99, name=f'{nm} — Premium Chronicle', kind='pass', season=th))
BUNDLES = [
 ('bundle.twilight', 'Twilight Collection', ['cb.moonlit', 'bf.hollow', 'fx.shadowwisp', 'pt.S.forgotten'], 7.99),
 ('bundle.prismatic', 'Prismatic Collection', ['cb.prism', 'fx.crystalshatter', 'fx.arcanesigil', 'bf.celestial'], 8.99),
 ('bundle.wildheart', 'Wildheart Collection', ['cb.thorn', 'fx.verdantbloom', 'bf.emerald', 'art.aa.verdant'], 8.99),
]
for bid, nm, grants, price in BUNDLES:
    PRODUCTS.append(dict(id=PREFIX + bid, type='non-consumable', grants=grants, price=price, name=nm, kind='bundle'))

def counts():
    from collections import Counter
    return Counter(it['cat'] for it in items)

if __name__ == '__main__':
    print(counts(), len(items), 'products', len(PRODUCTS))
