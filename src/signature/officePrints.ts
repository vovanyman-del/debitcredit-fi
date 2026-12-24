import type { press } from './stationery';

// Three more Finnish specimens from the same month: a payslip, the VAT
// calculation of the period and an accounting agreement. Amounts are in cents.
type Press = ReturnType<typeof press>;
const ink = '#1f292d';
const steel = '#424f53';
const line = '#aab4b7';
const navy = '#26405c';
const wine = '#7a3440';
const moss = '#3d5a3a';
const sample = 'MALLI / Esimerkki';
// Another company than on the statement, which lists only its two purchases.
export const employer = 'Malliyritys';
const format = new Intl.NumberFormat('fi', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const decimal = (cents: number) => format.format(cents / 100);

// Withholding follows the tax card. The two insurance shares are the 2026
// rates for every employee: pension 7.30 % and unemployment 0.89 %.
const gross = 300000;
const withheld = [
  ['Ennakonpidätys', '21,00 %', 63000],
  ['Työntekijän TyEL-maksu', '7,30 %', 21900],
  ['Työttömyysvakuutusmaksu', '0,89 %', 2670],
] as const;
export const netPay = withheld.reduce((rest, [, , cents]) => rest - cents, gross);

// Field numbers are those of the Finnish VAT return.
const sales = [
  ['301', 'Vero kotimaan myynnistä 25,5 %', 800000, 204000],
  ['302', 'Vero kotimaan myynnistä 13,5 %', 100000, 13500],
] as const;
const deductible = 47500;
export const vatDue = sales.reduce((sum, [, , , tax]) => sum + tax, 0) - deductible;
export const vatDeadline = '14.12.2026';
export const agreementDate = '1.10.2026';

export function printPayslip({ text, right, box, rule }: Press) {
  box(56, 46, 44, 44, navy);
  text('M', 78, 78, 27, 700, '#fff', 'Georgia, serif', 'center');
  text(employer, 118, 76, 25, 700, navy);
  text('PALKKALASKELMA', 712, 76, 27, 700, navy, undefined, 'right');
  rule(108, 2.4, navy);
  text(sample, 56, 134, 13, 700, navy);
  right('Lokakuu 2026', 712, 134, 14, 700);

  text('Palkansaaja', 56, 182, 12, 400, steel);
  text('Malli Työntekijä', 56, 206, 18, 700);
  text('Helsinki', 56, 228, 14);
  [['Palkkakausi', '1.10.2026 – 31.10.2026'], ['Maksupäivä', '30.10.2026'], ['Palkkaustapa', 'Kuukausipalkka'], ['Verokortti', '21,00 %']]
    .forEach(([label, value], i) => {
      text(label, 420, 182 + i * 23, 13, 400, steel);
      right(value, 712, 182 + i * 23, 14, i === 1 ? 700 : 400);
    });

  const head = (title: string, y: number) => {
    box(56, y, 656, 32, '#e9eef3');
    rule(y, 1.6, navy);
    text(title, 64, y + 21, 13, 700, navy);
    right('Perusteet', 500, y + 21, 12, 700, navy);
    right('Yhteensä, EUR', 704, y + 21, 12, 700, navy);
  };
  const row = (label: string, base: string, cents: number, y: number, bold = false) => {
    text(label, 64, y, 15, bold ? 700 : 400);
    right(base, 500, y, 14, 400, steel);
    right(decimal(cents), 704, y, 16, bold ? 700 : 400);
    rule(y + 13, .8, line);
  };
  head('Ansiot', 300);
  row('Kuukausipalkka', '1 kk', gross, 360);
  row('Bruttopalkka', '', gross, 398, true);
  head('Vähennykset', 446);
  withheld.forEach(([label, rate, cents], i) => row(label, rate, -cents, 506 + 38 * i));
  row('Vähennykset yhteensä', '', netPay - gross, 620, true);

  box(56, 676, 656, 92, navy);
  text('Maksetaan tilille', 80, 716, 16, 400, '#dfe7ee');
  text('30.10.2026', 80, 742, 14, 400, '#dfe7ee');
  right(decimal(netPay) + ' €', 690, 738, 40, 700, '#fff');

  text('Kertymät vuoden alusta', 56, 826, 15, 700, navy);
  rule(840, 1.4, navy);
  [['Bruttopalkka', gross * 10], ['Ennakonpidätys', withheld[0][2] * 10], ['TyEL ja työttömyysvakuutus', (withheld[1][2] + withheld[2][2]) * 10], ['Nettopalkka', netPay * 10]]
    .forEach(([label, cents], i) => {
      text(String(label), 64, 868 + i * 32, 14);
      right(decimal(Number(cents)), 704, 868 + i * 32, 15);
      rule(878 + i * 32, .8, line);
    });
  text(employer + '   /   Palkanlaskenta', 56, 1028, 12, 700, navy);
  right(sample + '  ·  Ei todellisia henkilötietoja', 712, 1028, 12, 400, steel);
}

export function printVat({ text, right, box, rule }: Press) {
  box(56, 44, 5, 46, moss);
  text('ALV-LASKELMA', 76, 80, 36, 700, moss);
  right('10 / 2026', 712, 80, 20, 700, moss);
  rule(108, 2.4, moss);
  text(sample, 56, 134, 13, 700, moss);
  right('Kirjanpitäjän laskelma', 712, 134, 13, 400, steel);

  text('Yritys', 56, 182, 12, 400, steel);
  text(employer, 56, 206, 18, 700);
  [['Verokausi', '1.10.2026 – 31.10.2026'], ['Eräpäivä', vatDeadline], ['Tapa', 'Suoriteperuste']].forEach(([label, value], i) => {
    text(label, 420, 182 + i * 23, 13, 400, steel);
    right(value, 712, 182 + i * 23, 14, i === 1 ? 700 : 400);
  });

  const top = 290;
  box(56, top, 656, 32, '#e9efe5');
  rule(top, 1.6, moss);
  text('Kohta', 64, top + 21, 12, 700, moss);
  text('Selite', 128, top + 21, 12, 700, moss);
  right('Veron peruste', 566, top + 21, 12, 700, moss);
  right('Vero, EUR', 704, top + 21, 12, 700, moss);
  const row = (code: string, label: string, base: string, tax: string, y: number, bold = false) => {
    text(code, 64, y, 15, 700, moss, '"Courier New", monospace');
    text(label, 128, y, 15, bold ? 700 : 400);
    right(base, 566, y, 15);
    right(tax, 704, y, 16, bold ? 700 : 400);
    rule(y + 15, .8, line);
  };
  sales.forEach(([code, label, base, tax], i) => row(code, label, decimal(base), decimal(tax), 356 + 42 * i));
  row('303', 'Vero kotimaan myynnistä 10 %', decimal(0), decimal(0), 440);
  row('', 'Suoritettava vero yhteensä', '', decimal(vatDue + deductible), 482, true);
  row('307', 'Verokauden vähennettävä vero', '', decimal(-deductible), 548);

  box(56, 604, 656, 92, moss);
  text('308   Maksettava vero', 80, 644, 17, 700, '#eef3ea');
  text('Eräpäivä  ' + vatDeadline, 80, 670, 14, 400, '#dbe6d5');
  right(decimal(vatDue) + ' €', 690, 666, 40, 700, '#fff');

  text('Tarkistukset', 56, 762, 15, 700, moss);
  rule(776, 1.4, moss);
  ['Myyntilaskut täsmäävät kirjanpitoon', 'Ostojen tositteet on tarkistettu', 'Pankkitili on täsmäytetty'].forEach((label, i) => {
    const y = 808 + i * 36;
    text(label, 98, y, 15);
    rule(y + 13, .8, line);
  });
  text('Laskelman hyväksyi', 56, 966, 12, 400, steel);
  rule(964, 1, steel, 200, 440);
  text('Arvonlisävero   /   ' + employer, 56, 1028, 12, 700, moss);
  right(sample + '  ·  Ei veroilmoitus', 712, 1028, 12, 400, steel);
}

const clauses = [
  ['1.  Osapuolet', ['Toimeksiantaja: ' + employer, 'Toimeksisaaja: Tilitoimisto']],
  ['2.  Tehtävät', ['Kirjanpito ja arvonlisäveroilmoitukset', 'Palkanlaskenta ja tilinpäätös']],
  ['3.  Aineisto', ['Toimeksiantaja toimittaa tositteet kuukausittain.', 'Tilitoimisto tarkistaa ne ja kysyy puuttuvista.']],
  ['4.  Hinta', ['Palkkio määräytyy liitteenä olevan hinnaston mukaan.']],
  ['5.  Voimassaolo', ['Sopimus alkaa ' + agreementDate + ' ja on voimassa toistaiseksi.']],
  ['6.  Salassapito', ['Osapuolet pitävät toistensa tiedot luottamuksellisina.']],
] as const;

export function printAgreement({ text, right, box, rule }: Press) {
  const serif = 'Georgia, "Times New Roman", serif';
  rule(52, 3.2, wine);
  rule(59, 1, wine);
  text('TOIMEKSIANTOSOPIMUS', 384, 112, 32, 700, wine, serif, 'center');
  text('Taloushallinnon palvelut', 384, 142, 18, 400, steel, serif, 'center');
  text(sample, 56, 190, 13, 700, wine);
  right(agreementDate, 712, 190, 15, 700, ink, serif);
  rule(206, 1, line);
  let y = 250;
  clauses.forEach(([title, lines]) => {
    text(title, 56, y, 18, 700, ink, serif);
    lines.forEach((value, i) => text(value, 88, y + 27 + i * 24, 16, 400, ink, serif));
    y += 52 + lines.length * 24;
  });
  rule(938, 1.1, steel, 56, 350);
  rule(938, 1.1, steel, 418, 712);
  text('Toimeksiantaja', 56, 958, 13, 400, steel, serif);
  text('Tilitoimisto', 418, 958, 13, 400, steel, serif);
  text('Helsinki  ' + agreementDate, 56, 868, 14, 400, ink, serif);
  text(sample + '  ·  Ei todellinen sopimus', 56, 1022, 12, 400, steel);
  right('1 (1)', 712, 1022, 12, 400, steel);
  box(56, 1036, 656, 1, wine);
}

// Ballpoint strokes: two invented signatures and the accountant's ticks. The
// line thins where the pen moves fast, and the ink stays slightly transparent.
export function penMarks(ctx: CanvasRenderingContext2D, kind: number) {
  const stroke = (points: number[], x: number, y: number, size: number, weight = 2.5) => {
    let px = points[0], py = points[1];
    for (let i = 2; i + 3 < points.length; i += 4) {
      const [cx, cy, ex, ey] = points.slice(i, i + 4);
      const steps = 14;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, u = 1 - t;
        const qx = u * u * points[i - 2] + 2 * u * t * cx + t * t * ex;
        const qy = u * u * points[i - 1] + 2 * u * t * cy + t * t * ey;
        const speed = Math.hypot(qx - px, qy - py);
        ctx.lineWidth = weight * (1.18 - Math.min(.62, speed * .11));
        ctx.beginPath();
        ctx.moveTo(x + px * size, y + py * size);
        ctx.lineTo(x + qx * size, y + qy * size);
        ctx.stroke();
        px = qx;
        py = qy;
      }
    }
  };
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.strokeStyle = '#1c3f8c';
  ctx.lineCap = 'round';
  if (kind === 4) {
    stroke([0, 22, 10, -34, 20, -26, 27, -12, 8, 24, 2, 34, 30, 10, 42, -4, 38, 12, 36, 22, 50, 8, 57, 0, 55, 12, 54, 20, 68, 8, 76, -2, 74, 10, 73, 20, 92, 6, 104, -30, 98, 12, 97, 22, 122, 10, 158, 0, 196, 6], 84, 914, 1.12, 2.7);
    stroke([14, -20, 2, 26, -4, 28, 4, 6, 30, -24, 52, -32, 34, -2, 28, 14, 48, 12, 62, -2, 56, 14, 60, 20, 74, 2, 80, 16, 92, 10, 104, -6, 100, 14, 112, 18, 150, 4, 178, -12], 452, 910, 1.2, 2.4);
  } else if (kind === 5) {
    for (let i = 0; i < 3; i++) stroke([0, 0, 5, 3, 8, 11, 14, -6, 27, -17], 62 + i * 2, 802 + i * 36, 1, 3.4);
    stroke([14, -20, 2, 26, -4, 28, 4, 6, 30, -24, 52, -32, 34, -2, 28, 14, 48, 12, 62, -2, 56, 14, 60, 20, 74, 2, 80, 16, 92, 10, 104, -6, 100, 14, 112, 18, 150, 4, 178, -12], 226, 942, .98, 2.3);
  }
  ctx.restore();
}
