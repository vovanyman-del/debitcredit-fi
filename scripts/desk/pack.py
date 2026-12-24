# python3 scripts/desk/pack.py <render dir> — turn the renders into web images and src/signature/deskScenes.ts.
import json, os, sys
from PIL import Image

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
src = sys.argv[1]
out = os.path.join(root, 'public/images/desk')
FRAMES = 6
names = ['binder', 'pricing', 'portal', 'about', 'books', 'book', 'contact', 'handover', 'start', 'process', 'tax', 'signing', 'file', 'pile']
os.makedirs(out, exist_ok=True)
rows = []
for name in names:
    info = json.load(open(f'{src}/{name}.json'))
    still = Image.open(f'{src}/{name}.png').convert('RGB')
    still.save(f'{out}/{name}.webp', quality=80, method=6)
    still.resize((1400, 583), Image.LANCZOS).save(f'{out}/{name}-small.webp', quality=80, method=6)
    region = info.get('region') if os.path.exists(f'{src}/{name}-{FRAMES}.png') else None
    for i in range(1, FRAMES + 1) if region else []:
        frame = Image.open(f'{src}/{name}-{i}.png').convert('RGB')
        frame.save(f'{out}/{name}-{i}.webp', quality=80 if i == FRAMES else 72, method=6)  # only the last one is seen at rest
    spots = info['spots']
    if name == 'pile': spots = [s for s in spots if s['hero']]
    region = 'null' if not region else '[' + ', '.join(f'{v:.5f}' for v in region) + ']'
    rows.append(f"  {name}: {{\n    region: {region},\n    spots: [\n" + ''.join(
        f"      {{ kind: {s['kind']}, hero: {'true' if s['hero'] else 'false'}, at: {json.dumps(s['at'])} }},\n" for s in spots) + '    ],\n  },\n')
open(os.path.join(root, 'src/signature/deskScenes.ts'), 'w').write('''// Written by scripts/desk/pack.py together with public/images/desk. Do not edit the coordinates by hand.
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
print(sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) // 1024, 'KiB')
