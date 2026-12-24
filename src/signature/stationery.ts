import { purchaseExamples, servicesCopy } from './servicesCopy';
import { euros, printCopy } from './slipCopy';
import { agreementDate, employer, netPay, penMarks, printAgreement, printPayslip, printVat, vatDue } from './officePrints';

// Finnish specimen documents. These are print fixtures, independent of the
// interface language. The item amounts are in cents, like the source purchases.
const [receipt, invoice] = purchaseExamples;
const copy = servicesCopy.fi;
const store = 'Paperikauppa';
const printer = 'Painotalo';
const buyer = 'Esimerkkiyritys';
const sample = 'MALLI / Esimerkki';
const time = '12.24';
const receiptNo = '0042';
const register = '02';
const invoiceNo = '1028';
const range = '1.10.2026 – 31.10.2026';

const goods = [
  ['Kopiopaperi A4, 500 ark.', 2, 790],
  ['Arkistomappi A4', 3, 560],
  ['Muistikirja A5', 2, 890],
  ['Kuulakärkikynät, 10 kpl', 1, 960],
  ['Kirjekuoret C5, 50 kpl', 2, 650],
  ['Tarralaput, 6 kpl', 1, 1300],
] as const;
const jobs = [
  ['Painoaineiston tarkistus', 1, 'työ', 1800],
  ['Esitteiden painatus, A5', 250, 'kpl', 44],
  ['Leikkaus ja pakkaus', 1, 'erä', 2000],
] as const;
const items = goods.reduce((total, [, count]) => total + count, 0);
const format = new Intl.NumberFormat('fi', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const decimal = (cents: number) => format.format(cents / 100);
const money = (cents: number) => euros(cents, 'fi');

const ink = '#1f292d';
const steel = '#424f53';
const quiet = '#687478';
const pine = '#16453e';
const copper = '#a35030';
const line = '#aab4b7';
const black = '#252729';
export const sans = 'Arial, Helvetica, sans-serif';
const mono = '"Courier New", Courier, monospace';

// A receipt occupies 0.47 of its height, A4 0.707. The texture atlas still
// has a uniform layer size, both for the stack and for an inspected document.
// Kinds: receipt, invoice, statement, payslip, agreement, VAT calculation.
export const kinds = 6;
export const printWidth = (kind: number) => kind === 0 ? 512 : 768;
export const statementRows = [363, 498] as const;

export function press(ctx: CanvasRenderingContext2D) {
  function text(value: string, x: number, y: number, size: number, weight = 400,
    color = ink, face = sans, align: CanvasTextAlign = 'left', max = 710) {
    ctx.fillStyle = color;
    ctx.font = weight + ' ' + size + 'px ' + face;
    ctx.textAlign = align;
    if (face === mono && weight === 400) {
      // Preserve very thin monospaced lines when the GPU minifies the scan.
      ctx.strokeStyle = color;
      ctx.lineWidth = .29;
      ctx.strokeText(value, x, y, max);
    }
    ctx.fillText(value, x, y, max);
  }

  function box(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function rule(y: number, thickness = 1, color = line, x = 56, end = 712) {
    box(x, y, end - x, thickness, color);
  }

  function dots(y: number, x: number, end: number, width: number, gap: number, color: string, thickness = 1) {
    for (; x + width <= end; x += width + gap) box(x, y, width, thickness, color);
  }

  function right(value: string, x: number, y: number, size = 14, weight = 400, color = ink, face = sans) {
    text(value, x, y, size, weight, color, face, 'right');
  }

  return { text, box, rule, dots, right };
}

function printReceipt(ctx: CanvasRenderingContext2D, alternate: boolean) {
  const { text, right, box, dots, rule } = press(ctx);
  const x = 27, end = 485;
  function centre(value: string, y: number, size = 20, bold = false) {
    text(value, 256, y, size, bold ? 700 : 400, black, mono, 'center', 458);
  }
  function pair(a: string, b: string, y: number, size = 21, bold = false) {
    text(a, x, y, size, bold ? 700 : 400, black, mono);
    right(b, end, y, size, bold ? 700 : 400, black, mono);
  }
  const divider = (y: number) => dots(y, x, end, 8, 5, black, 1.65);

  centre(copy.documents[0].toUpperCase() + '  /  ' + store, 65, 30, true);
  centre(copy.subjects[0] + ' / Helsinki', 97);
  centre(sample, 126, 19, true);
  divider(148);
  pair(copy.documents[0].toUpperCase() + '  ' + receiptNo, receipt.date + '  ' + time, 182, 22, true);
  pair('Kassa ' + register, 'Myynti  EUR', 211, 20);
  divider(230);
  goods.forEach(([name, count, cents], i) => {
    const y = 265 + 49 * i;
    text(name, x, y, 22, 700, black, mono);
    right(decimal(cents * count), end, y, 23, 700, black, mono);
    text(count + ' kpl x ' + decimal(cents), x + 24, y + 22, 19, 400, black, mono);
  });
  rule(554, 2, black, x, end);
  pair(printCopy.total, money(receipt.cents), 598, 36, true);
  rule(617, 2, black, x, end);
  pair('Korttimaksu', money(receipt.cents), 650, 22, true);
  pair('Tuotteita', items + ' kpl', 680, 20);
  divider(700);

  centre('MAKSUPÄÄTETAPAHTUMA', 738, 21, true);
  pair('Osto', decimal(receipt.cents) + ' EUR', 773);
  pair('Tapahtuma', receiptNo, 800);
  pair('Maksuaika', receipt.paid + '  ' + time, 827);
  text('HYVÄKSYTTY', x, 858, 21, 700, black, mono);
  divider(879);

  // Unencoded printer marks. No payment or card information is embedded.
  let bar = 61;
  let seed = alternate ? 4837 : 2761;
  while (bar < 447) {
    seed = seed * 16807 % 2147483647;
    const width = 1 + seed % 6;
    box(bar, 913, width, 59, black);
    bar += width + 1 + (seed >> 5) % 4;
  }
  centre(register + '   ' + receiptNo + '   ' + receipt.date, 996, 17);
  centre('Kiitos käynnistä!', 1044, 23, true);

  // Subtle variations in the density of individual thermal print lines.
  for (let y = alternate ? 39 : 38; y < 1054; y += 3) {
    box(x, y, end - x, .85, y % 13 === 0 ? '#ffffff39' : '#ffffff10');
  }
}

function transferSlip(ctx: CanvasRenderingContext2D) {
  const { text, box, rule, right, dots } = press(ctx);
  dots(749, 10, 760, 7, 5, quiet);
  const x = 53, middle = 382, end = 721;
  const h = (y: number, from = x, to = end) => rule(y, 1.16, steel, from, to);
  const v = (left: number, top: number, bottom: number) => box(left, top, 1.16, bottom - top, steel);
  const label = (title: string, left: number, y: number) => text(title, left, y, 10, 400, steel);
  ctx.save();
  ctx.translate(39, 950);
  ctx.rotate(-Math.PI / 2);
  text('TILISIIRTO', 0, 0, 13, 700, steel);
  ctx.restore();

  h(778); h(821); h(866, x, middle); h(967); h(1014);
  v(x, 778, 1014); v(143, 778, 1014); v(middle, 821, 1014); v(end, 778, 1014);
  v(530, 778, 821); v(580, 967, 1014);
  label('Saajan', 60, 795);
  label('tilinumero', 60, 808);
  label('IBAN', 150, 792); label('BIC', 538, 792);
  text('—', 150, 811, 13); text('—', 538, 811, 13);
  label('Saaja', 60, 839);
  text(printer, 150, 848, 15, 700);
  label('Viestitiedot', 391, 837);
  text('Lasku ' + invoiceNo, 391, 861, 14);
  label('Maksajan', 60, 884); label('nimi ja osoite', 60, 897);
  text(buyer, 150, 888, 14, 700);
  text('Helsinki', 150, 906, 13);
  label('Allekirjoitus', 60, 953);
  dots(952, 151, 370, 2, 2, quiet);
  h(930, middle, end);
  label('Viitenumero', 391, 944);
  text('—', 391, 959, 13);
  label('Tililtä nro', 60, 988);
  text('—', 150, 996, 14);
  label('Eräpäivä', 391, 981);
  text(invoice.paid, 391, 1002, 15, 700);
  label('Euro', 590, 981);
  right(decimal(invoice.cents), 710, 1002, 17, 700);
  text(sample + '  ·  Ei maksettavaksi', x, 1045, 12, 700, steel);
  right('Tilisiirtolomake', end, 1045, 11, 400, quiet);
}

function printInvoice(ctx: CanvasRenderingContext2D) {
  const { text, right, box, rule } = press(ctx);
  // A small offset printer's mark; all identifying details are placeholders.
  ctx.save();
  ctx.transform(1, 0, -.28, 1, 64, 51);
  box(0, 0, 8, 27, ink); box(11, 0, 8, 27, ink); box(22, 0, 8, 17, copper);
  ctx.restore();
  text(printer, 104, 76, 28, 700);
  text(copy.documents[1].toUpperCase(), 442, 77, 35, 700);
  right('1 (1)', 711, 74, 13);
  text(sample, 442, 99, 13, 700, copper);

  text(printer + '   /   Helsinki', 84, 146, 12, 400, steel);
  rule(154, .8, line, 84, 333);
  text(buyer, 84, 186, 18, 700);
  text('Taloushallinto', 84, 208, 15);
  text('Helsinki', 84, 229, 15);

  const fields = [
    ['Laskun numero', invoiceNo],
    ['Laskun päiväys', invoice.date],
    ['Toimituspäivä', invoice.date],
    ['Eräpäivä', invoice.paid],
    ['Maksuehto', '14 pv netto'],
    ['Valuutta', 'EUR'],
  ];
  fields.forEach(([label, value], i) => {
    const y = 145 + 23 * i;
    text(label, 442, y, 13, 400, steel);
    right(value, 711, y, 14, i === 3 ? 700 : 400);
  });
  text(copy.subjects[1] + '   /   Esitteet', 56, 326, 16, 700);
  rule(345, 1.8, ink);
  box(56, 347, 656, 32, '#eeefed');
  text('Selite', 64, 368, 13, 700);
  right('Määrä', 393, 368, 13, 700);
  text('Yksikkö', 423, 368, 13, 700);
  right('Yksikköhinta', 584, 368, 13, 700);
  right('Yhteensä', 704, 368, 13, 700);
  jobs.forEach(([service, quantity, unit, cents], i) => {
    const y = 407 + i * 36;
    text(service, 64, y, 14);
    right(String(quantity), 393, y);
    text(unit, 423, y, 14);
    right(decimal(cents), 584, y);
    right(decimal(quantity * cents), 704, y);
    rule(y + 12, .8, line);
  });
  rule(491, 1.4, ink);
  text('Maksettava yhteensä', 389, 530, 17, 700);
  right(money(invoice.cents), 704, 532, 22, 700);
  rule(549, 1, ink, 384, 712);

  text('Toimitustiedot', 56, 602, 13, 700);
  text('Nouto painotalosta   /   ' + invoice.date, 56, 625, 13, 400, steel);
  text('Kiitos tilauksesta!', 56, 661, 14);
  rule(690);
  text(printer, 56, 714, 12, 700);
  text('Helsinki', 144, 714, 12, 400, steel);
  right(sample + '  ·  Ei maksettavaksi', 712, 714, 12, 400, steel);
  transferSlip(ctx);
}

function printStatement(ctx: CanvasRenderingContext2D) {
  const { text, right, box, rule } = press(ctx);
  const total = -receipt.cents - invoice.cents;

  for (let i = 0; i < 4; i++) box(55 + i * 8, 61 - 4 * i, 5, 18 + 4 * i, pine);
  text('Yrityspankki', 99, 76, 26, 700, pine);
  text('TILIOTE', 435, 76, 33, 700, pine);
  right('10 / 2026', 712, 74, 14, 700, pine);
  rule(97, 2.4, pine);
  text(sample, 56, 125, 13, 700, pine);
  right('Sivu 1 / 1', 712, 125, 12, 400, steel);

  text('Tilinomistaja', 78, 177, 12, 400, steel);
  text(buyer, 78, 201, 17, 700);
  text('Taloushallinto', 78, 222, 14);
  text('Helsinki', 78, 242, 14);
  const fields = [
    ['Tiliotteen jakso', range],
    ['Tili', 'Yritystili'],
    ['Valuutta', 'EUR'],
    ['IBAN', '—'],
    ['BIC', '—'],
  ];
  fields.forEach(([label, value], i) => {
    const y = 172 + i * 22;
    text(label, 396, y, 13, 400, steel);
    right(value, 712, y, 14, i === 0 ? 700 : 400);
  });

  text('Tilitapahtumat', 56, 310, 18, 700, pine);
  right(copy.month, 712, 309, 13, 400, steel);
  box(56, 324, 656, 32, '#e8efeb');
  rule(323, 1.7, pine);
  text('Kirjauspäivä', 64, 345, 12, 700, pine);
  text('Arvopäivä', 169, 345, 12, 700, pine);
  text('Selite / Saaja', 272, 345, 12, 700, pine);
  right('Määrä, EUR', 704, 345, 12, 700, pine);
  purchaseExamples.forEach(({ cents, paid }, index) => {
    const y = statementRows[index];
    const data = index === 0 ? [
      'KORTTIMAKSU', store.toUpperCase() + ' HELSINKI',
      'Ostoaika  ' + receipt.date + '  ' + time,
      'Kuitti ' + receiptNo + '  /  Kassa ' + register, copy.subjects[0],
    ] : [
      'TILISIIRTO', printer.toUpperCase(),
      'Lasku ' + invoiceNo, 'Laskun päiväys  ' + invoice.date, copy.subjects[1],
    ];
    text(paid, 64, y + 23, 14, 400, ink, mono);
    text(paid, 169, y + 23, 14, 400, ink, mono);
    right(decimal(-cents), 704, y + 23, 17, 700, ink, mono);
    data.forEach((value, i) => text(value, 272, y + 23 + i * 21, 15, i === 0 ? 700 : 400, ink, mono));
    rule(y + 127, 1, line);
  });
  text('Veloitukset yhteensä', 64, 665, 15, 700);
  text('2 kpl', 464, 665, 15, 700, ink, mono);
  right(decimal(total), 704, 665, 18, 700, ink, mono);
  rule(682, 1.55, pine);

  text('Yhteenveto tapahtumalajeittain', 56, 775, 16, 700, pine);
  rule(790, 1.5, pine);
  text('Tapahtumalaji', 64, 814, 12, 700, steel);
  right('Lukumäärä', 500, 814, 12, 700, steel);
  right('Yhteensä, EUR', 704, 814, 12, 700, steel);
  rule(825);
  ['Korttimaksut', 'Tilisiirrot', 'Yhteensä'].forEach((label, index) => {
    const y = 851 + index * 33;
    const last = index === 2;
    const weight = last ? 700 : 400;
    const amount = last ? total : -purchaseExamples[index].cents;
    text(label, 64, y, 14, weight);
    right(last ? '2' : '1', 500, y, 15, weight, ink, mono);
    right(decimal(amount), 704, y, 16, weight, ink, mono);
    rule(y + 10, last ? 1.5 : .8, last ? pine : line);
  });

  rule(993, 1.3, pine);
  text('Yrityspankki   /   Yritystili', 56, 1017, 12, 700, pine);
  right(range, 712, 1017, 12, 400, steel);
  text(sample + '  ·  Tilitiedot on jätetty pois.', 56, 1039, 12, 400, steel);
}

export function printFace(sheet: HTMLCanvasElement, kind: number, variant = 0, scale = 1): void {
  sheet.width = Math.round(768 * scale);
  sheet.height = Math.round(1088 * scale);
  const ctx = sheet.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.save();
  ctx.scale(sheet.width / printWidth(kind), sheet.height / 1088);
  if (kind === 0) printReceipt(ctx, variant % 2 !== 0);
  else if (kind === 1) printInvoice(ctx);
  else if (kind === 2) printStatement(ctx);
  else {
    [printPayslip, printAgreement, printVat][kind - 3](press(ctx));
    penMarks(ctx, kind);
  }
  ctx.restore();
}

// These are the printed heads of the sheets, three to a layer, for the lips
// that show in the binding. The fine detail comes from the same specimens.
const heads = [
  { title: copy.documents[0].toUpperCase(), number: receiptNo, amount: receipt.cents, from: store, date: receipt.date as string, hue: ink },
  { title: copy.documents[1].toUpperCase(), number: invoiceNo, amount: invoice.cents, from: printer, date: invoice.date as string, hue: ink },
  { title: 'TILIOTE', number: '10 / 2026', amount: -receipt.cents - invoice.cents, from: buyer, date: range, hue: pine },
  { title: 'PALKKA', number: '10 / 2026', amount: netPay, from: employer, date: '30.10.2026', hue: '#26405c' },
  { title: 'SOPIMUS', number: '', amount: 0, from: 'Taloushallinnon palvelut', date: agreementDate, hue: '#7a3440' },
  { title: 'ALV', number: '10 / 2026', amount: vatDue, from: employer, date: range, hue: '#3d5a3a' },
];
export function printHeads(canvas: HTMLCanvasElement, scale:number, first = 0){
  canvas.width=Math.round(768*scale);
  canvas.height=Math.round(1088*scale);
  const c=canvas.getContext('2d')!;
  c.scale(canvas.width/768,canvas.height/1088);
  c.fillStyle='#fff';
  c.fillRect(0,0,768,1088);
  const {text,rule,right,box,dots}=press(c);
  const src=document.createElement('canvas');
  for(let row=0;row<3;row++){
    const kind=first+row;
    const {title,number,amount,from,date,hue}=heads[kind];
    c.save();
    c.translate(0,row*1088/3);
    const font=kind===0?mono:kind===4?'Georgia, serif':sans;
    if(kind===1){
      for(let j=0;j<3;j++)box(63+j*13,44,9,j===2?25:38,j===2?copper:ink);
    }else if(kind===2){
      for(let j=0;j<4;j++)box(57+j*11,60-j*7,7,23+j*7,hue);
    }else if(kind>2)box(57,40,kind===4?7:38,43,hue);
    text(title,kind===0?54:118,83,56,700,hue,font);
    if(number)text(number,kind===3?362:346,82,24,500,steel,font);
    if(amount)right(money(amount),kind===1?670:696,82,44,700,hue,font);
    if(kind===0)dots(108,55,713,10,5,ink,2.4);
    else rule(108,kind===1?1.8:3,hue);
    text(from,57,151,23,700,hue,font);
    text(sample,kind===4?372:316,151,16,600,copper,font);
    right(date,712,151,18,500,steel,font);
    printFace(src,kind,0,1);
    if(kind===0){
      c.drawImage(src,44,902,420,118,49,174,456,128);
      c.drawImage(src,34,217,440,108,49,304,456,50);
    }else{
      c.drawImage(src,0,[0,338,318,296,224,286][kind],768,164,0,166,768,184);
    }
    c.restore();
  }
}
