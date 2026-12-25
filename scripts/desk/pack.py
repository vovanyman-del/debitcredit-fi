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

# The first desk (home.py): a still, and the pictures of the leaves that fall.
if os.path.exists(f'{src}/home-0.png'):
    book = f'{out}/home'
    os.makedirs(book, exist_ok=True)
    whole = Image.open(f'{src}/home-0.png').convert('RGB')
    whole.save(f'{out}/home.webp', quality=82, method=6)
    whole.resize((1200, 750), Image.LANCZOS).save(f'{out}/home-small.webp', quality=80, method=6)
    for f in range(60):
        rest = f % 10 == 0  # a document lying open is looked at; the others are only passed through
        frame = whole.crop((798, 0, 2016, 1260)) if f == 0 else Image.open(f'{src}/home-{f}.png').convert('RGB')
        frame.save(f'{book}/{f}.webp', quality=82 if rest else 64, method=6)
        if f % 2 == 0: frame.resize((725, 750) if rest else (560, 580), Image.LANCZOS).save(f'{book}/s{f}.webp', quality=78 if rest else 60, method=6)
print(sum(os.path.getsize(os.path.join(d, f)) for d, _, files in os.walk(out) for f in files) // 1024, 'KiB')
