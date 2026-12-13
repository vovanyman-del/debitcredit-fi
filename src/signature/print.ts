import type { Locale } from '../i18n/locale';
import { euros, journalCopy, printCopy } from './slipCopy';
import { purchaseExamples, servicesCopy } from './servicesCopy';
import { leafCopy } from './leafCopy';
import { press, printFace, printWidth, sans, statementRows } from './stationery';

// Rubber stamp impressions are made separately. Missing ink must not erase
// the payment details on the underlying paper.
function paidStamp(ctx: CanvasRenderingContext2D, kind: number) {
  const tile = document.createElement('canvas');
  tile.width = 480;
  tile.height = 224;
  const stamp = tile.getContext('2d')!;
  stamp.scale(2, 2);
  const { text } = press(stamp);
  const blue = '#165776';
  stamp.strokeStyle = blue;
  stamp.lineWidth = 3.3;
  stamp.beginPath();
  stamp.roundRect(5, 6, 230, 99, 5);
  stamp.stroke();
  text(printCopy.paid, 120, 49, 33, 700, blue, sans, 'center', 205);
  text(purchaseExamples[kind].paid, 120, 85, 27, 700, blue, '"Courier New", monospace', 'center');

  stamp.globalCompositeOperation = 'destination-out';
  let seed = 1207;
  const random = () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 3500; i++) {
    stamp.globalAlpha = .3 + random() * .66;
    stamp.fillRect(random() * 240, random() * 112, random() * 2.2, random() * 1.65);
  }
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = .79;
  if (kind === 0) {
    ctx.translate(356, 855);
    ctx.rotate(-.128);
    ctx.scale(.95, .95);
  } else {
    ctx.translate(551, 618);
    ctx.rotate(-.102);
    ctx.scale(.87, .87);
  }
  ctx.drawImage(tile, -120, -56, 240, 112);
  ctx.restore();
}

function matchRows(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  statementRows.forEach((top, index) => {
    const y = top + 18;
    // A broad translucent highlighter pass and a narrower tick in pen.
    ctx.save();
    ctx.strokeStyle = '#64c99b';
    ctx.globalAlpha = .33;
    ctx.lineWidth = 21;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(615 + index * 6, y + 1);
    ctx.quadraticCurveTo(667, y - 2, 702, y + index);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#146052';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(25, y - 1);
    ctx.quadraticCurveTo(30, y + 2, 34, y + 10);
    ctx.quadraticCurveTo(43, y - 6, 56 - index * 4, y - 16);
    ctx.stroke();
  });
  ctx.restore();
}

function report(ctx: CanvasRenderingContext2D, kind: number, locale: Locale) {
  const { text, box, rule, right } = press(ctx);
  const width = printWidth(kind);
  const compact = kind === 0;
  const bank = kind === 2;
  const x = compact ? 37 : 56;
  const end = width - x;
  const content = end - x;
  const s = servicesCopy[locale];
  const labels = leafCopy[locale];
  const doc = purchaseExamples[kind] ?? purchaseExamples[0];
  const amount = bank ? -purchaseExamples.reduce((sum, item) => sum + item.cents, 0) : doc.cents;
  const dark = '#1c3130', green = '#1d6452', muted = '#5a6c68', gray = '#d1dcd6';
  const date = compact ? 22 : 24;
  const amountSize = compact ? 65 : 75;

  box(0, 0, width, 1088, '#fafbf9');
  box(0, 0, width, 8, green);
  text('Vaavo', x, 96, 42, 700, green);
  right(s.example, end, 92, 23, 400, muted);
  rule(132, 1.5, gray, x, end);
  text(s.month, x, 233, compact ? 45 : 55, 600, dark, sans, 'left', content);
  text(bank ? labels.names[2] : s.subjects[kind], x, 297, compact ? 29 : 33, 400, muted, sans, 'left', content);

  text(bank ? labels.bankTotal : journalCopy[locale].total, x, 409, compact ? 23 : 26, 400, green, sans, 'left', content);
  text(euros(amount, locale), x - 2, 493, amountSize, 600, dark, sans, 'left', content);
  rule(539, 1.5, gray, x, end);

  for (let i = 0; i < 2; i++) {
    const y = 614 + i * 133;
    const label = bank ? labels.names[i] + '  ·  ' + s.subjects[i] : i === 0 ? labels.names[kind] : s.payment;
    const value = bank ? purchaseExamples[i].paid : i === 0 ? doc.date : doc.paid;
    text(label, x, y, compact ? 25 : 27, 600, dark, sans, 'left', bank ? content - 175 : content);
    if (bank) right(euros(-purchaseExamples[i].cents, locale), end, y, 25, 600, dark);
    text(value, x, y + 40, date, 400, muted);
    rule(y + 72, 1.2, gray, x, end);
  }

  ctx.strokeStyle = green;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 2, 903);
  ctx.lineTo(x + 12, 913);
  ctx.lineTo(x + 33, 890);
  ctx.stroke();
  text(s.stages[3], x + 53, 912, compact ? 26 : 29, 600, green, sans, 'left', content - 53);
  text(s.people[3], x, 1022, 21, 400, muted, sans, 'left', content);
}

// The inspected page is the same Finnish original seen in the stack. Only
// the client's Vaavo report uses the visitor's language.
export function printSheet(sheet: HTMLCanvasElement, kind: number, phase: number, locale: Locale, scale = 1): void {
  if (phase < 2) {
    printFace(sheet, kind, 0, scale);
    if (phase < 1) return;
  } else {
    sheet.width = Math.round(768 * scale);
    sheet.height = Math.round(1088 * scale);
  }
  const ctx = sheet.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.scale(sheet.width / printWidth(kind), sheet.height / 1088);
  if (phase >= 2) report(ctx, kind, locale);
  else if (kind === 2) matchRows(ctx);
  else paidStamp(ctx, kind);
  ctx.restore();
}
