// Written by scripts/desk/pack.py together with public/images/desk. Do not edit the coordinates by hand.
export type Desk = 'binder' | 'pricing' | 'portal' | 'about' | 'books' | 'book' | 'contact' | 'handover' | 'start' | 'process' | 'tax' | 'signing' | 'file' | 'pile';

type Spot = {
  // A document of stationery.ts, or -1 for a page that only turns.
  kind: number;
  hero: boolean;
  at: [number, number][];
};

export const liftFrames = 6;

// Which desk stands behind the title of a page.
export const byPage: Record<string, Desk> = {
  palvelut: 'binder', hinnasto: 'pricing', vaavo: 'portal', meista: 'about', opas: 'books',
  yhteystiedot: 'contact', 'vaihda-tilitoimistoa': 'handover', yrittajaksi: 'start',
  'nain-toimimme': 'process', 'toiminimen-verolaskuri': 'tax', kayttoehdot: 'signing', tietosuoja: 'file',
};

// region: the part of the picture that changes when a sheet is lifted, as fractions.
// at: corners of a sheet, in per cent of the picture.
export const deskScenes: Record<Desk, { region: [number, number, number, number] | null; spots: Spot[] }> = {
  binder: {
    region: [0.72917, 0.25000, 1.00000, 1.00000],
    spots: [
      { kind: 2, hero: true, at: [[76.07, 71.4], [98.86, 76.31], [96.76, 35.88], [77.15, 31.65]] },
      { kind: 5, hero: false, at: [[47.19, 63.63], [68.73, 70.5], [71.02, 31.25], [52.29, 26.95]] },
    ],
  },
  pricing: {
    region: [0.45833, 0.15000, 1.00000, 1.00000],
    spots: [
      { kind: 1, hero: true, at: [[54.2, 81.35], [83.77, 77.44], [74.82, 25.18], [50.4, 26.43]] },
      { kind: 0, hero: false, at: [[37.97, 69.39], [50.06, 75.28], [54.64, 47.46], [43.31, 42.3]] },
      { kind: 0, hero: false, at: [[46.12, 51.83], [57.41, 47.09], [53.81, 23.24], [42.72, 26.62]] },
    ],
  },
  portal: {
    region: [0.56250, 0.40000, 0.85417, 1.00000],
    spots: [
      { kind: 2, hero: false, at: [[60.9, 94.22], [90.34, 73.76], [70.05, 14.03], [44.74, 25.51]] },
      { kind: 0, hero: true, at: [[61.24, 85.14], [75.92, 89.15], [76.91, 52.95], [63.24, 49.58]] },
    ],
  },
  about: {
    region: [0.45833, 0.00000, 1.00000, 1.00000],
    spots: [
      { kind: 4, hero: true, at: [[58.74, 80.99], [89.0, 75.02], [77.72, 20.72], [52.75, 24.66]] },
    ],
  },
  books: {
    region: null,
    spots: [
      { kind: 0, hero: false, at: [[87.19, 72.35], [102.68, 79.66], [105.65, 51.95], [91.3, 46.09]] },
    ],
  },
  book: {
    region: [0.68750, 0.00000, 1.00000, 1.00000],
    spots: [
      { kind: -1, hero: true, at: [[72.28, 77.96], [95.28, 71.52], [92.03, 26.26], [72.52, 34.12]] },
    ],
  },
  contact: {
    region: [0.68750, 0.20000, 1.00000, 0.60000],
    spots: [
      { kind: 1, hero: true, at: [[72.15, 45.62], [100.45, 51.75], [99.27, 31.92], [72.76, 27.65]] },
    ],
  },
  handover: {
    region: [0.60417, 0.15000, 1.00000, 1.00000],
    spots: [
      { kind: 2, hero: true, at: [[65.17, 69.43], [95.99, 80.74], [97.91, 31.26], [72.49, 22.88]] },
    ],
  },
  start: {
    region: [0.37500, 0.20000, 0.87500, 1.00000],
    spots: [
      { kind: 1, hero: true, at: [[52.82, 87.38], [79.19, 74.81], [64.89, 27.71], [42.37, 35.17]] },
    ],
  },
  process: {
    region: [0.64583, 0.20000, 1.00000, 1.00000],
    spots: [
      { kind: 0, hero: false, at: [[37.17, 74.97], [48.24, 80.92], [52.83, 54.58], [42.39, 49.26]] },
      { kind: 0, hero: false, at: [[44.36, 61.18], [55.43, 58.64], [53.44, 34.58], [42.75, 36.18]] },
      { kind: 0, hero: false, at: [[41.1, 59.11], [51.06, 52.22], [45.49, 30.42], [35.75, 36.37]] },
      { kind: 1, hero: false, at: [[52.6, 76.44], [79.02, 71.28], [71.08, 24.54], [48.84, 27.56]] },
      { kind: 5, hero: true, at: [[67.67, 75.22], [95.43, 80.81], [93.08, 31.36], [69.87, 26.69]] },
    ],
  },
  tax: {
    region: [0.43750, 0.15000, 0.95833, 1.00000],
    spots: [
      { kind: 5, hero: true, at: [[59.4, 90.52], [87.92, 76.27], [72.51, 21.3], [48.4, 30.45]] },
      { kind: 0, hero: false, at: [[49.84, 57.64], [60.1, 48.08], [53.79, 24.14], [43.31, 31.88]] },
    ],
  },
  signing: {
    region: [0.54167, 0.15000, 0.97917, 1.00000],
    spots: [
      { kind: 4, hero: true, at: [[59.05, 78.96], [90.77, 85.95], [89.28, 29.0], [63.32, 23.61]] },
      { kind: 3, hero: false, at: [[48.85, 75.64], [76.83, 64.03], [62.31, 15.25], [38.6, 24.4]] },
    ],
  },
  file: {
    region: [0.58333, 0.00000, 1.00000, 1.00000],
    spots: [
      { kind: 3, hero: true, at: [[64.46, 81.23], [99.08, 85.9], [92.95, 22.58], [65.07, 19.45]] },
    ],
  },
  pile: {
    region: [0.66667, 0.25000, 1.00000, 1.00000],
    spots: [
      { kind: 0, hero: true, at: [[70.06, 73.55], [90.51, 81.65], [92.01, 39.37], [73.83, 33.21]] },
    ],
  },
};
