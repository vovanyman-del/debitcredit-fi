// Estimate of a sole trader's (toiminimi) 2027 income taxes and YEL contributions.
//
// Updated for 2027 (verified 2026-12-24), verbatim, against primary sources:
// - Laki vuoden 2027 tuloveroasteikosta (1298/2026, 21.12.2026), same table on vero.fi "Ansiotulot":
//   0–22 700 → 0,00 + 12,64 %; 22 700–33 600 → 2 869,28 + 19,00 %; 33 600–41 400 → 4 940,28 +
//   30,25 %; 41 400–53 800 → 7 299,78 + 33,25 %; 53 800– → 11 422,78 + 37,50 %.
// - Laki tuloverolain muuttamisesta (1299/2026, 21.12.2026; first applied to tax year 2027):
//   30 a § "yrittäjävähennyksenä 5,5 prosenttia"; 106 § perusvähennys "4 400 euroa", reduced by
//   "18 prosentilla yli menevän tulon määrästä"; 125 § työtulovähennys "18 prosenttia",
//   "enimmäismäärä on kuitenkin 3 660 euroa. Verovelvollisen puhtaan ansiotulon ylittäessä
//   38 000 euroa vähennyksen määrä pienenee 2 prosentilla ... 58 250 euroon saakka".
// - Verohallinnon päätös VH/4933/00.01.00/2026 (19.11.2026), laskentaperusteet 2027 — same figures
//   and the calculation order: the work income deduction is made from state tax first, the excess
//   "kunnallisverosta, sairausvakuutuksen sairaanhoitomaksusta ja kirkollisverosta näiden verojen
//   suhteessa"; for YEL-insured the YEL income replaces business income in the sairaanhoitomaksu
//   base; päivärahamaksu "vähennetään puhtaasta ansiotulosta" (so puhdas ansiotulo is taken BEFORE
//   it — TVL 30 § and 96 §); "Perusvähennys lasketaan viimeisenä"; yleisradiovero "2,5 prosenttia
//   verovelvollisen puhtaiden ansio- ja pääomatulojen yhteismäärän tai sitä suuremman YEL- ...
//   -työtulon yhteismäärän 15 150 euroa ylittävästä osasta", "enintään 160 euroa".
//   Taxable income is the same in state and municipal taxation (tax bases unified 1.1.2023).
// - Valtioneuvoston asetus 1044/2026: sairaanhoitomaksu "1,11 prosenttia"; päivärahamaksu "0,82
//   prosenttia", not levied if palkka- ja yrittäjätulo "alittaa 17 870 euroa"; yrittäjän
//   lisärahoitusosuus "0,19 prosenttia" of YEL income — levied below the threshold too (vero.fi
//   syventävä ohje 338472: "peritään YEL-vakuutetulta yrittäjältä, vaikka tämän yrittäjätulosta ei
//   tulojen määrän takia muutoin määrättäisi päivärahamaksua").
// - Kuntien ja seurakuntien tuloveroprosentit 2027 (VH/5774/00.01.00/2026, 18.11.2026): "kuntien
//   keskimääräinen tuloveroprosentti on 7,60".
// - STM:n asetus 1055/2026: YEL "työeläkevakuutusmaksuprosentti on 24,40 vuonna 2027". Starter
//   discount: YEL 115 § "78 prosenttia ... 48 ensimmäiseltä kuukaudelta" (= 22 %).
// - Varma "Sosiaalivakuutusmaksut ja rajamäärät 2027": "YEL-työtulon alaraja 9 758,84 €/v",
//   "YEL-työtulon yläraja 221 625 €/v" (= YEL base amounts 5 504,14 € and 125 000 € × 1,773).
//
// Simplifications (stated on the page): no other income, no capital-income share (net assets 0),
// YEL contributions deducted in the business result, age 18–64, no children, full tax year in
// mainland Finland (Åland has its own scale, basic deduction and media fee), no other deductions.

export const TAX_PARAMS = {
  stateScale: [
    // [lower limit €, tax at the lower limit €, marginal rate]
    [0, 0, 0.1264],
    [22700, 2869.28, 0.19],
    [33600, 4940.28, 0.3025],
    [41400, 7299.78, 0.3325],
    [53800, 11422.78, 0.375],
  ] as const,
  entrepreneurDeductionRate: 0.055,
  basicDeductionMax: 4400,
  basicDeductionTaper: 0.18,
  workDeductionRate: 0.18,
  workDeductionMax: 3660,
  workDeductionTaperFrom: 38000,
  workDeductionTaperTo: 58250,
  workDeductionTaperRate: 0.02,
  healthCareRate: 0.0111,
  dailyAllowanceRate: 0.0082,
  dailyAllowanceYelExtraRate: 0.0019,
  dailyAllowanceThreshold: 17870,
  yleRate: 0.025,
  yleThreshold: 15150,
  yleMax: 160,
  yelRate: 0.244,
  yelStarterDiscount: 0.22,
  yelMinIncome: 9758.84,
  yelMaxIncome: 221625,
  averageMunicipalRate: 7.6,
} as const;

export interface ToiminimiTaxInput {
  /** Business profit for the year before the owner's own YEL, € (revenue − expenses, excl. VAT). */
  profit: number;
  /** Confirmed YEL income (YEL-työtulo), €/year; 0 = no YEL insurance. */
  yelIncome: number;
  /** First-time entrepreneur: 22 % YEL discount for the first 48 months. */
  starter: boolean;
  /** Municipal income tax rate, % (e.g. 7.6). */
  municipalRate: number;
  /** Church tax rate, % (0 if not a member). */
  churchRate: number;
}

export interface ToiminimiTaxResult {
  yelInsured: boolean;
  yel: number;
  businessIncome: number;
  entrepreneurDeduction: number;
  earnedIncome: number;
  /** Puhdas ansiotulo (before the daily allowance contribution is deducted from it). */
  netEarnedIncome: number;
  /** Verotettava ansiotulo — the same in state and municipal taxation since 2023. */
  taxableIncome: number;
  stateTax: number;
  workIncomeDeduction: number;
  municipalTax: number;
  churchTax: number;
  healthCare: number;
  dailyAllowance: number;
  yleTax: number;
  totalTaxes: number;
  totalTaxesAndYel: number;
  netYear: number;
  netMonth: number;
  shareOfProfit: number;
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const num = (x: number) => (Number.isFinite(x) ? x : 0);

export function stateIncomeTax(taxable: number): number {
  const x = Math.max(0, taxable);
  let row: readonly number[] = TAX_PARAMS.stateScale[0];
  for (const r of TAX_PARAMS.stateScale) if (x >= r[0]) row = r;
  return row[1] + (x - row[0]) * row[2];
}

export function basicDeduction(netEarned: number): number {
  const x = Math.max(0, netEarned);
  const max = TAX_PARAMS.basicDeductionMax;
  if (x <= max) return x;
  return Math.max(0, max - TAX_PARAMS.basicDeductionTaper * (x - max));
}

export function calculateToiminimiTax(raw: ToiminimiTaxInput): ToiminimiTaxResult {
  const T = TAX_PARAMS;
  const profit = Math.max(0, num(raw.profit));
  const yelIncome = clamp(num(raw.yelIncome), 0, T.yelMaxIncome);
  const municipalRate = clamp(num(raw.municipalRate), 0, 15) / 100;
  const churchRate = clamp(num(raw.churchRate), 0, 3) / 100;

  // YEL is compulsory from the minimum YEL income upwards; below it there is no insurance here.
  const yelInsured = yelIncome >= T.yelMinIncome;
  const yel = yelInsured ? yelIncome * T.yelRate * (raw.starter ? 1 - T.yelStarterDiscount : 1) : 0;

  // YEL deducted in the business result; 5,5 % entrepreneur deduction; all earned income (net assets 0).
  const businessIncome = Math.max(0, profit - yel);
  const entrepreneurDeduction = businessIncome * T.entrepreneurDeductionRate;
  const earnedIncome = businessIncome - entrepreneurDeduction;

  // Daily allowance contribution: base is the YEL income for a YEL-insured entrepreneur.
  const dailyAllowance = yelInsured
    ? yelIncome * (T.dailyAllowanceYelExtraRate + (yelIncome >= T.dailyAllowanceThreshold ? T.dailyAllowanceRate : 0))
    : 0;
  // Puhdas ansiotulo; the daily allowance contribution is deducted from it, then the basic deduction.
  // State and municipal taxation use the same taxable income (tax bases unified 1.1.2023).
  const netEarnedIncome = earnedIncome;
  const afterDeductions = Math.max(0, netEarnedIncome - dailyAllowance);
  const taxableIncome = Math.max(0, afterDeductions - basicDeduction(afterDeductions));

  const stateBefore = stateIncomeTax(taxableIncome);
  let municipalTax = taxableIncome * municipalRate;
  let churchTax = taxableIncome * churchRate;

  // Health care contribution: YEL income replaces the business income in its base.
  const healthBase = yelInsured ? Math.max(0, yelIncome - dailyAllowance) : afterDeductions;
  let healthCare = Math.max(0, healthBase - basicDeduction(healthBase)) * T.healthCareRate;

  // Work income deduction: state tax first, the excess from municipal tax, health care and church tax.
  const taper = clamp(netEarnedIncome - T.workDeductionTaperFrom, 0, T.workDeductionTaperTo - T.workDeductionTaperFrom);
  const workIncomeDeduction = Math.max(0, Math.min(earnedIncome * T.workDeductionRate, T.workDeductionMax) - taper * T.workDeductionTaperRate);
  const stateTax = Math.max(0, stateBefore - workIncomeDeduction);
  const leftover = Math.max(0, workIncomeDeduction - stateBefore);
  const others = municipalTax + healthCare + churchTax;
  if (leftover > 0 && others > 0) {
    const keep = Math.max(0, 1 - leftover / others);
    municipalTax *= keep;
    healthCare *= keep;
    churchTax *= keep;
  }

  const yleBase = Math.max(netEarnedIncome, yelInsured ? yelIncome : 0);
  const yleTax = Math.min(T.yleMax, Math.max(0, (yleBase - T.yleThreshold) * T.yleRate));

  const totalTaxes = stateTax + municipalTax + churchTax + healthCare + dailyAllowance + yleTax;
  const totalTaxesAndYel = totalTaxes + yel;
  const netYear = profit - totalTaxesAndYel;
  return {
    yelInsured,
    yel,
    businessIncome,
    entrepreneurDeduction,
    earnedIncome,
    netEarnedIncome,
    taxableIncome,
    stateTax,
    workIncomeDeduction,
    municipalTax,
    churchTax,
    healthCare,
    dailyAllowance,
    yleTax,
    totalTaxes,
    totalTaxesAndYel,
    netYear,
    netMonth: netYear / 12,
    shareOfProfit: profit > 0 ? totalTaxesAndYel / profit : 0,
  };
}
