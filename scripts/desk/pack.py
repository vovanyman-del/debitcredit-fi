# python3 scripts/desk/pack.py <render dir> — turn the renders into web images and src/signature/deskScenes.ts.
import json, os, sys
from PIL import Image

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
src = sys.argv[1]
out = os.path.join(root, 'public/images/desk')
FRAMES = 6
names = ['binder', 'pricing', 'portal', 'about', 'books', 'book', 'contact', 'handover', 'start', 'process', 'tax', 'signing', 'file', 'pile']
os.makedirs(out, exist_ok=True)

def picture(name):
    still = Image.open(f'{src}/{name}.png').convert('RGB')
    still.save(f'{out}/{name}.webp', quality=80, method=6)
    still.resize((1400, 583), Image.LANCZOS).save(f'{out}/{name}-small.webp', quality=80, method=6)

# The books have their titles in the language of the page. They can be rendered on their own.
for locale in ('fi', 'ru', 'en', 'et', 'uk'):
    if os.path.exists(f'{src}/books-{locale}.png'): picture(f'books-{locale}')

rows = []
for name in names if os.path.exists(f'{src}/{names[0]}.png') else []:
    info = json.load(open(f'{src}/{name}{"-fi" if name == "books" else ""}.json'))
    if name != 'books': picture(name)
    region = info.get('region') if os.path.exists(f'{src}/{name}-{FRAMES}.png') else None
    for i in range(1, FRAMES + 1) if region else []:
        frame = Image.open(f'{src}/{name}-{i}.png').convert('RGB')
        frame.save(f'{out}/{name}-{i}.webp', quality=80 if i == FRAMES else 72, method=6)  # only the last one is seen at rest
    spots = info['spots']
    if name == 'pile': spots = [s for s in spots if s['hero']]
    region = 'null' if not region else '[' + ', '.join(f'{v:.5f}' for v in region) + ']'
    rows.append(f"  {name}: {{\n    region: {region},\n    spots: [\n" + ''.join(
        f"      {{ kind: {s['kind']}, hero: {'true' if s['hero'] else 'false'}, at: {json.dumps(s['at'])} }},\n" for s in spots) + '    ],\n  },\n')
if rows: open(os.path.join(root, 'src/signature/deskScenes.ts'), 'w').write('''// Written by scripts/desk/pack.py together with public/images/desk. Do not edit the coordinates by hand.
export type Desk = ''' + ' | '.join(f"'{n}'" for n in names) + ''';

type Spot = {
  // A document of stationery.ts, or -1 for a page that only turns.
  kind: number;
  hero: boolean;
  at: [number, number][];
};

export const liftFrames = ''' + str(FRAMES) + ''';

// Which desk stands behind the title of a page.
export const byPage: Record<string, Desk> = {
  palvelut: 'binder', hinnasto: 'pricing', vaavo: 'portal', meista: 'about', opas: 'books',
  yhteystiedot: 'contact', 'vaihda-tilitoimistoa': 'handover', yrittajaksi: 'start',
  'nain-toimimme': 'process', 'toiminimen-verolaskuri': 'tax', kayttoehdot: 'signing', tietosuoja: 'file',
};

// region: the part of the picture that changes when a sheet is lifted, as fractions.
// at: corners of a sheet, in per cent of the picture.
export const deskScenes: Record<Desk, { region: [number, number, number, number] | null; spots: Spot[] }> = {
''' + ''.join(rows) + '};\n')

# The first desk (home.py): the desk without its leaves, the light on them and the ink that is laid on them.
if os.path.exists(f'{src}/light.npz'):
    import numpy as np
    book = f'{out}/home'
    os.makedirs(book, exist_ok=True)
    desk = Image.open(f'{src}/plate.png').convert('RGB')
    w, h = desk.size
    desk = desk.crop((w * 19 // 48, 0, w, h))
    desk.save(f'{book}/desk.webp', quality=80, method=6)
    desk.resize((906, 938), Image.LANCZOS).save(f'{book}/sdesk.webp', quality=78, method=6)
    for k in range(6):
        ink = Image.open(f'{src}/tex/ink{k}.png').convert('L')
        ink.convert('RGB').save(f'{book}/ink{k}.webp', quality=70, method=6)
        ink.resize((922, 1306), Image.LANCZOS).convert('RGB').save(f'{book}/sink{k}.webp', quality=74, method=6)
    data = np.load(f'{src}/light.npz')
    # TOP and the root are those of leaves.ts; row 0 of a tile is the lower edge of the leaf.
    stored = lambda light: (np.clip(light / 3, 0, 1) ** (1 / 2.4) * 255 + .5).astype(np.uint8)
    def calm(light):
        # Take the grain out of even light and leave the edges of the shadows alone:
        # first between neighbouring places in the dark fan, then within every leaf.
        far = np.abs(data['places'] - 24.5) > 3.5
        for _ in range(4):
            p = np.pad(light, ((1, 1), (0, 0), (0, 0), (0, 0)), 'edge')
            light = np.where(far[:, None, None, None], (p[:-2] + 2 * p[1:-1] + p[2:]) / 4, light)
        for step in (1, 2, 3, 2, 1, 1):
            base = np.pad(light, ((0, 0), (step, step), (step, step), (0, 0)), 'edge'); n, h, w, _c = light.shape
            total, weight = np.zeros_like(light), np.zeros((n, h, w, 1), np.float32); own = light.mean(3, keepdims=True)
            for y in (0, step, 2 * step):
                for x in (0, step, 2 * step):
                    near = base[:, y:y + h, x:x + w]
                    apart = (near.mean(3, keepdims=True) - own) / (.022 + own * .16)
                    k = np.exp(-apart * apart); total += near * k; weight += k
            light = total / weight
        # Its colour changes slowly, so that is spread wider than its strength.
        strength = light.mean(3, keepdims=True); soft, even = light, strength
        for axis in (1, 2):
            for step in (4, 3, 2, 1):
                soft, even = [(np.roll(q, step, axis) + 2 * q + np.roll(q, -step, axis)) / 4 for q in (soft, even)]
        return strength * soft / np.maximum(even, 1e-5)
    tiles = np.concatenate([calm(data['front']), calm(data['back'])])
    n, th, tw, _ = tiles.shape
    sheet = np.zeros((-(-n // 20) * th, 20 * tw, 3), np.uint8)
    for i, tile in enumerate(tiles): sheet[i // 20 * th:(i // 20 + 1) * th, i % 20 * tw:(i % 20 + 1) * tw] = stored(tile)
    Image.fromarray(sheet).save(f'{book}/light.webp', quality=92, method=6)
    Image.fromarray(stored(data['gold'])).save(f'{book}/gilt.webp', lossless=True)
    Image.open(f'{src}/lut.png').convert('RGB').transpose(Image.FLIP_TOP_BOTTOM).save(f'{book}/tone.webp', lossless=True)
# The photograph of the whole desk, taken from the page itself by scripts/desk/still.mjs.
if os.path.exists(f'{src}/home.png'):
    whole = Image.open(f'{src}/home.png').convert('RGB')
    whole.save(f'{out}/home-large.webp', quality=78, method=6)
    whole.resize((2016, 1260), Image.LANCZOS).save(f'{out}/home.webp', quality=80, method=6)
    whole.resize((1200, 750), Image.LANCZOS).save(f'{out}/home-small.webp', quality=80, method=6)
print(sum(os.path.getsize(os.path.join(d, f)) for d, _, files in os.walk(out) for f in files) // 1024, 'KiB')
