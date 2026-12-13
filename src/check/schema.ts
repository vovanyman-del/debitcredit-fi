import { norm } from './model.ts'
import type { Format, OpeningBalance } from './model.ts'

// PMA Annexes I and V, expense-based presentation with common detailed lines.
export const lines = {
  land: 'Maa- ja vesialueet', buildings: 'Rakennukset ja rakennelmat', equipment: 'Koneet ja kalusto',
  otherTangible: 'Muut aineelliset hyödykkeet', tangibleAdvances: 'Ennakkomaksut ja keskeneräiset hankinnat',
  intangible: 'Aineettomat hyödykkeet', fixedInvestments: 'Sijoitukset',
  materials: 'Aineet ja tarvikkeet', workInProgress: 'Keskeneräiset tuotteet', finished: 'Valmiit tuotteet/tavarat',
  otherInventory: 'Muu vaihto-omaisuus', inventoryAdvances: 'Ennakkomaksut',
  ltTradeReceivables: 'Myyntisaamiset', ltGroupReceivables: 'Saamiset saman konsernin yrityksiltä',
  ltAssociatedReceivables: 'Saamiset omistusyhteysyrityksiltä', ltLoanReceivables: 'Lainasaamiset',
  ltOtherReceivables: 'Muut saamiset', ltAccruedReceivables: 'Siirtosaamiset',
  tradeReceivables: 'Myyntisaamiset', groupReceivables: 'Saamiset saman konsernin yrityksiltä',
  associatedReceivables: 'Saamiset omistusyhteysyrityksiltä', loanReceivables: 'Lainasaamiset',
  otherReceivables: 'Muut saamiset', accruedReceivables: 'Siirtosaamiset', securities: 'Rahoitusarvopaperit', cash: 'Rahat ja pankkisaamiset',
  shareCapital: 'Osakepääoma', premium: 'Ylikurssirahasto', revaluation: 'Arvonkorotusrahasto',
  investedEquity: 'Sijoitetun vapaan oman pääoman rahasto', reserves: 'Muut rahastot', retained: 'Edellisten tilikausien voitto (tappio)',
  depreciationReserve: 'Poistoero', taxReserves: 'Verotusperusteiset varaukset', provisions: 'Pakolliset varaukset',
  ltBonds: 'Joukkovelkakirjalainat', ltConvertible: 'Vaihtovelkakirjalainat', ltBankDebt: 'Lainat rahoituslaitoksilta',
  ltPensionDebt: 'Takaisinlainat työeläkevakuutuslaitoksilta', ltAdvances: 'Saadut ennakot', ltTradeDebt: 'Ostovelat',
  ltBills: 'Rahoitusvekselit', ltGroupDebt: 'Velat saman konsernin yrityksille', ltAssociatedDebt: 'Velat omistusyhteysyrityksille',
  ltOtherDebt: 'Muut velat', ltAccruedDebt: 'Siirtovelat', ltCapitalLoans: 'Pääomalainat',
  bonds: 'Joukkovelkakirjalainat', convertible: 'Vaihtovelkakirjalainat', bankDebt: 'Lainat rahoituslaitoksilta',
  pensionDebt: 'Takaisinlainat työeläkevakuutuslaitoksilta', advances: 'Saadut ennakot', tradeDebt: 'Ostovelat',
  bills: 'Rahoitusvekselit', groupDebt: 'Velat saman konsernin yrityksille', associatedDebt: 'Velat omistusyhteysyrityksille',
  otherDebt: 'Muut velat', accruedDebt: 'Siirtovelat', capitalLoans: 'Pääomalainat',
  revenue: 'Liikevaihto', productionInventoryChange: 'Valmiiden ja keskeneräisten tuotteiden varastojen muutos',
  productionOwnUse: 'Valmistus omaan käyttöön', otherRevenue: 'Liiketoiminnan muut tuotot',
  purchases: 'Ostot tilikauden aikana', purchaseInventoryChange: 'Varastojen muutos', services: 'Ulkopuoliset palvelut',
  wages: 'Palkat ja palkkiot', pensions: 'Eläkekulut', otherEmployment: 'Muut henkilösivukulut',
  depreciation: 'Suunnitelman mukaiset poistot', fixedImpairment: 'Arvonalentumiset pysyvien vastaavien hyödykkeistä',
  currentImpairment: 'Vaihtuvien vastaavien poikkeukselliset arvonalentumiset', expense: 'Liiketoiminnan muut kulut',
  interestIncome: 'Korko- ja rahoitustuotot', interestExpense: 'Korko- ja rahoituskulut', financeImpairment: 'Rahoituserien arvonalentumiset',
  depreciationChange: 'Poistoeron lisäys (-) tai vähennys (+)', taxReserveChange: 'Verotusperusteisten varausten muutos',
  groupContribution: 'Konserniavustus', incomeTax: 'Tuloverot', otherTax: 'Muut välittömät verot',
} as const

export type Leaf = keyof typeof lines
type AccountScope = 'assets' | 'debt' | 'equity' | 'income'
export type Mapping = { line?: Leaf; income?: boolean; scope?: AccountScope; confidence: 'anchor' | 'high' | 'provisional' | 'unmapped'; reason?: string }
export type AccountAnchor = { account: string; accountName?: string; line: Leaf }

const fixed = ['land','buildings','equipment','otherTangible','tangibleAdvances','intangible','fixedInvestments'] as const
const inventory = ['materials','workInProgress','finished','otherInventory','inventoryAdvances'] as const
const ltReceivables = ['ltTradeReceivables','ltGroupReceivables','ltAssociatedReceivables','ltLoanReceivables','ltOtherReceivables','ltAccruedReceivables'] as const
const receivables = ['tradeReceivables','groupReceivables','associatedReceivables','loanReceivables','otherReceivables','accruedReceivables'] as const
const equity = ['shareCapital','premium','revaluation','investedEquity','reserves','retained'] as const
const longDebt = ['ltBonds','ltConvertible','ltBankDebt','ltPensionDebt','ltAdvances','ltTradeDebt','ltBills','ltGroupDebt','ltAssociatedDebt','ltOtherDebt','ltAccruedDebt','ltCapitalLoans'] as const
const shortDebt = ['bonds','convertible','bankDebt','pensionDebt','advances','tradeDebt','bills','groupDebt','associatedDebt','otherDebt','accruedDebt','capitalLoans'] as const
const operations = ['revenue','productionInventoryChange','productionOwnUse','otherRevenue','purchases','purchaseInventoryChange','services','wages','pensions','otherEmployment','depreciation','fixedImpairment','currentImpairment','expense'] as const
const finance = ['interestIncome', 'interestExpense', 'financeImpairment'] as const
const adjustments = ['depreciationChange', 'taxReserveChange','groupContribution'] as const
const income = [...operations, ...finance, ...adjustments, 'incomeTax','otherTax'] as const

export const assets = [...fixed, ...inventory, ...ltReceivables, ...receivables, 'securities', 'cash'] as const
export const liabilities = [...equity, 'depreciationReserve', 'taxReserves','provisions', ...longDebt, ...shortDebt] as const
export const incomeLines = new Set<Leaf>(income)
export const assetLines = new Set<Leaf>(assets)
export const equityLines = new Set<Leaf>(equity)

export function accountScope(line: Leaf): AccountScope {
  if (incomeLines.has(line)) return 'income'
  if (assetLines.has(line)) return 'assets'
  return equityLines.has(line) ? 'equity' : 'debt'
}

export const totals = {
  tangible: ['land','buildings','equipment','otherTangible','tangibleAdvances'], fixedAssets: fixed,
  inventory, ltReceivables, shortReceivables: receivables, receivables: [...ltReceivables,...receivables],
  currentAssets: [...inventory,...ltReceivables,...receivables,'securities','cash'], assets,
  equity, valuationReserves: ['depreciationReserve','taxReserves'], longDebt, shortDebt,
  debt: [...longDebt,...shortDebt], liabilities,
  supplies: ['purchases','purchaseInventoryChange'], materialAndServices: ['purchases','purchaseInventoryChange','services'],
  employmentExtras: ['pensions','otherEmployment'], employment: ['wages','pensions','otherEmployment'],
  depreciationAndImpairment: ['depreciation','fixedImpairment','currentImpairment'],
  grossProfit: ['revenue','productionInventoryChange','productionOwnUse','otherRevenue','purchases','purchaseInventoryChange','services'],
  operatingProfit: operations, finance, beforeAdjustmentsAndTaxes: [...operations,...finance], adjustments, profit: income,
} as const satisfies Record<string, readonly Leaf[]>

const bands: Record<'procountor' | 'standard', readonly [number, number, Leaf][]> = {
  procountor: [
    [1000,1099,'intangible'],[1100,1119,'land'],[1120,1159,'buildings'],[1160,1199,'equipment'],[1200,1299,'otherTangible'],[1300,1499,'fixedInvestments'],
    [1500,1519,'materials'],[1520,1539,'workInProgress'],[1540,1559,'finished'],[1560,1699,'otherInventory'],
    [1700,1709,'tradeReceivables'],[1720,1729,'tradeReceivables'],[1730,1739,'groupReceivables'],[1750,1759,'loanReceivables'],[1740,1799,'otherReceivables'],[1800,1899,'accruedReceivables'],[1900,1999,'cash'],
    [2000,2009,'shareCapital'],[2010,2019,'premium'],[2020,2029,'revaluation'],[2060,2069,'investedEquity'],[2100,2249,'reserves'],[2250,2399,'retained'],
    [2400,2449,'depreciationReserve'],[2450,2499,'taxReserves'],[2500,2599,'provisions'],[2600,2609,'ltCapitalLoans'],[2630,2632,'ltBankDebt'],[2600,2699,'ltOtherDebt'],[2700,2709,'ltGroupDebt'],[2710,2799,'ltOtherDebt'],
    [2820,2859,'bankDebt'],[2860,2869,'advances'],[2870,2889,'tradeDebt'],[2900,2909,'groupDebt'],[2910,2949,'otherDebt'],[2950,2999,'accruedDebt'],
    [3000,3799,'revenue'],[3800,3899,'productionInventoryChange'],[3900,3999,'otherRevenue'],[4000,4299,'purchases'],[4300,4399,'purchaseInventoryChange'],[4400,4999,'services'],
    [5000,5999,'wages'],[6100,6299,'pensions'],[6000,6699,'otherEmployment'],[6800,6899,'depreciation'],[6900,6999,'fixedImpairment'],[7000,8999,'expense'],
    [9000,9299,'interestIncome'],[9300,9699,'interestExpense'],[9800,9800,'depreciationChange'],[9890,9899,'groupContribution'],[9900,9949,'incomeTax'],[9950,9999,'otherTax'],
  ],
  standard: [
    [1000,1099,'intangible'],[1100,1119,'land'],[1120,1159,'buildings'],[1160,1199,'equipment'],[1200,1299,'otherTangible'],[1300,1499,'fixedInvestments'],
    [1500,1519,'materials'],[1520,1539,'workInProgress'],[1540,1559,'finished'],[1560,1599,'otherInventory'],[1600,1699,'ltOtherReceivables'],[1700,1709,'tradeReceivables'],[1720,1729,'tradeReceivables'],[1730,1739,'groupReceivables'],[1750,1759,'loanReceivables'],[1700,1799,'otherReceivables'],[1800,1849,'accruedReceivables'],[1850,1899,'securities'],[1900,1999,'cash'],
    [2000,2009,'shareCapital'],[2010,2019,'premium'],[2020,2029,'revaluation'],[2060,2069,'investedEquity'],[2100,2249,'reserves'],[2250,2399,'retained'],
    [2400,2449,'depreciationReserve'],[2450,2499,'taxReserves'],[2500,2599,'provisions'],[2600,2609,'ltCapitalLoans'],[2620,2639,'ltBankDebt'],[2640,2699,'ltOtherDebt'],[2700,2709,'ltGroupDebt'],[2710,2799,'ltOtherDebt'],
    [2820,2859,'bankDebt'],[2860,2869,'advances'],[2870,2889,'tradeDebt'],[2900,2909,'groupDebt'],[2910,2949,'otherDebt'],[2950,2999,'accruedDebt'],
    [3000,3799,'revenue'],[3800,3899,'productionInventoryChange'],[3900,3999,'otherRevenue'],[4000,4299,'purchases'],[4300,4399,'purchaseInventoryChange'],[4400,4999,'services'],
    [5000,5999,'wages'],[6100,6299,'pensions'],[6000,6699,'otherEmployment'],[6800,6899,'depreciation'],[6900,6999,'fixedImpairment'],[7000,8999,'expense'],
    [9000,9299,'interestIncome'],[9300,9759,'interestExpense'],[9760,9769,'depreciationChange'],[9770,9779,'taxReserveChange'],[9880,9899,'groupContribution'],[9900,9949,'incomeTax'],[9950,9999,'otherTax'],
  ],
}

const named: readonly [RegExp, Leaf][] = [
  [/poistoero/,'depreciationReserve'], [/verotusperusteis.*varau/,'taxReserves'], [/pakollis.*varau/,'provisions'],
  [/\b(maa- ja vesi|maa-alue|maa- ja metsäalue)/,'land'], [/rakennukset|rakennelmat/,'buildings'], [/koneet ja (?:kalusto|laitteet)|(?:^|\s)kalusto$|ajoneuvot/,'equipment'],
  [/aineettom|liikearvo/,'intangible'], [/rahoitusarvopaper/,'securities'], [/vaihto-omaisuus|aineet ja tarvikkeet/,'materials'],
  [/myyntisaami|korttisaami|^asiakkailta saatavat$/,'tradeReceivables'], [/saamiset.*konserni|konserni.*saamis/,'groupReceivables'], [/saamiset.*omistusyhteys/,'associatedReceivables'],
  [/siirtosaami/,'accruedReceivables'], [/lainasaami/,'loanReceivables'], [/muut.*saami|verosaami|selvittely|alv[- ]?saatava|arvonlisäverosaami|vähennettävä arvonlisävero/,'otherReceivables'],
  [/pankkisaami|pankkitil|käteis|rahaliikenne|rahansiir|yritystili|käyttötili|^kassa\b|^rahat\b/,'cash'],
  [/osakepääoma|osuuspääoma/,'shareCapital'], [/ylikurssirahasto/,'premium'], [/arvonkorotusrahasto/,'revaluation'],
  [/sijoitetun vapaan|\bsvop\b/,'investedEquity'], [/edelli.*(voitto|tulos)|tilikauden (tulos|voitto|tappio)|^voittovarat$/,'retained'],
  [/pääomalain/,'capitalLoans'], [/joukkovelkakirja/,'bonds'], [/vaihtovelkakirja/,'convertible'], [/takaisinlainat työeläke/,'pensionDebt'],
  [/lainat rahoituslaitoksil|rahoituslaitoslaina|pankkilain/,'bankDebt'], [/saadut ennak/,'advances'], [/ostovel|^toimittajavelat$/,'tradeDebt'], [/rahoitusveks/,'bills'],
  [/siirtovel/,'accruedDebt'], [/velat.*konserni|konserni.*velat/,'groupDebt'], [/velat.*omistusyhteys/,'associatedDebt'], [/muut.*vel|verovel|ennakonpidätys|arvonlisävero|\balv\b/,'otherDebt'],
]
const namedIncome: readonly [RegExp, Leaf][] = [
  [/^myynti|liikevaihto|(?:\s|-)myynti$/,'revenue'], [/valmistus omaan käyttöön/,'productionOwnUse'], [/liiketoiminnan muut tuotot|vuokratuot|saadut avustukset/,'otherRevenue'],
  [/varastojen? muutos/,'purchaseInventoryChange'], [/ostot|^hankinnat|^raaka-aineet ja tarvikkeet$/,'purchases'], [/ulkopuoliset palvel|^alihankinta\b|^ostopalvelut$/,'services'],
  [/eläkevakuutus|eläkekul|\btyel\b|työeläkemaks/,'pensions'], [/palkat|palkkiot|vuosilomapalk|lomapalk/,'wages'],
  [/sotu|henkilösivu|työttömyysvakuutus|tapaturmavakuutus|ryhmähenkivakuutus|^saira(?:us|s)vakuutusmaksut$|^sosiaaliturvamaksut$|^muut palkan sivukulut$/,'otherEmployment'], [/suunnitelman mukai.*poisto|^poisto(?:t| koneista ja kalustosta)$/,'depreciation'],
  [/poistoero/,'depreciationChange'], [/verotusperusteis.*varau/,'taxReserveChange'], [/konserniavustus/,'groupContribution'],
  [/korko.*tuot|rahoitustuot/,'interestIncome'], [/korko.*kulu|rahoituskulu/,'interestExpense'], [/tulovero/,'incomeTax'], [/välittö.*ver/,'otherTax'],
]

type Family = keyof typeof bands
const familySignals: Record<Family, Record<string, RegExp>> = {
  procountor: { 1700: /myyntisaami/, 2370: /tilikauden (?:tulos|voitto|tappio)/, 2930: /suoritettava arvonlisävero|alv.vel/, 2935: /omavero/ },
  standard: { 1701: /myyntisaami/, 2251: /edelli.*(?:voitto|tulos|tappio)/, 2371: /tilikauden (?:tulos|voitto|tappio)/, 2871: /ostovel/, 2939: /arvonlisävero|alv/ },
}

export function chartFamily(format: Format, accounts: Iterable<Pick<OpeningBalance, 'account' | 'accountName'>>): Family | undefined {
  const evidence = { procountor: new Set<string>(), standard: new Set<string>() }
  for (const { account, accountName } of accounts) {
    for (const family of ['procountor', 'standard'] as const) {
      if (familySignals[family][account.slice(0, 4)]?.test(norm(accountName))) evidence[family].add(account)
    }
  }
  if (evidence.procountor.size && evidence.standard.size) return undefined
  if (evidence.procountor.size) return 'procountor'
  if (evidence.standard.size) return 'standard'
  if (format.startsWith('procountor')) return 'procountor'
  return ['kitsas-json', 'kitsas-tsv', 'tilitin-sqlite'].includes(format) ? 'standard' : undefined
}

const translations: readonly [RegExp, Leaf][] = [
  [/^sales\b|^försäljning\b|^net sales/,'revenue'], [/^purchases\b|^varuinköp/,'purchases'],
  [/^trade receivables|^kundfordringar/,'tradeReceivables'], [/^trade payables|^leverantörsskulder/,'tradeDebt'],
  [/^cash\b|^bank(?: account)?\b|^bankkonto|^kassa och bank/,'cash'],
  [/^share capital|^aktiekapital/,'shareCapital'], [/^retained earnings|^balanserat resultat/,'retained'],
  [/^bank loans|^banklån/,'bankDebt'], [/^intercompany debt|^koncernskulder/,'groupDebt'],
  [/^other liabilities|^övriga skulder/,'otherDebt'], [/^wages|^löner/,'wages'],
  [/^operating expenses|^övriga rörelsekostnader/,'expense'],
]
const exact = Object.entries(lines).map(([line, label]) => [line as Leaf, norm(label)] as const)
const baseLine = (line: Leaf) => {
  const debt = longDebt.indexOf(line as typeof longDebt[number])
  if (debt >= 0) return shortDebt[debt]
  const receivable = ltReceivables.indexOf(line as typeof ltReceivables[number])
  return receivable >= 0 ? receivables[receivable] : line
}
const provisional = (reason: string): Mapping => ({ confidence: 'provisional', reason })

export function mapAccount(
  format: Format, account: string, accountName: string, anchors: readonly AccountAnchor[] = [],
  evidence?: { family?: Family; debit: number; credit: number; opening: number },
): Mapping {
  const name = norm(accountName)
  const anchored = new Set(anchors.filter(item => item.account === account &&
    (!item.accountName || !name || norm(item.accountName) === name)).map(item => item.line))
  if (anchored.size > 1) return provisional('conflicting statement classifications')
  if (anchored.size === 1) return { line: [...anchored][0], confidence: 'anchor' }
  if (account === '@input-vat') return { line: 'otherReceivables', confidence: 'high' }
  if (!/^\d{3,8}$/.test(account)) return { confidence: 'unmapped', reason: 'account has no PMA rule' }
  const code = Number(account.length === 3 ? account + '0' : account.slice(0, 4))
  const family = evidence ? evidence.family : chartFamily(format, [{ account, accountName }])
  const lookup = (candidate: Family) => bands[candidate].find(([from, to]) => code >= from && code <= to)?.[2]
  const standard = lookup('standard'), procountor = lookup('procountor')
  const band = family ? lookup(family) : standard === procountor ? standard : undefined
  const domain = (line: Leaf) => incomeLines.has(line) ? 'income' : assetLines.has(line) ? 'assets' : 'liabilities'
  const detail = name.replace(/^(?:pitkäaikainen|lyhytaikainen|long.term|short.term|långfristig|kortfristig)\s+/, '')
  const candidates = [...new Set(exact.filter(([, label]) => label === detail).map(([line]) => baseLine(line)))]
  const isTaxDebt = /arvonlisäverovelka|suoritettava arvonlisävero|^alv.?(?:velka|myynti)|omavero|vat payable/.test(name)
    || [2930, 2939].includes(code) && /^arvonlisävero$/.test(name)
  const isCurrentResult = /^(?:tilikauden (?:tulos|voitto|tappio)|resultat för räkenskapsåret)\b/.test(name)
  if (isCurrentResult && evidence && evidence.debit !== evidence.credit) return provisional('period result account needs closing detail')
  let fromName = candidates.length === 1 ? candidates[0]
    : (isTaxDebt ? 'otherDebt'
      : translations.find(([pattern]) => pattern.test(name))?.[1]
        ?? (code >= 3000 ? namedIncome : named).find(([pattern]) => pattern.test(name))?.[1])
  if (!fromName && band === 'expense' && /kulu|vuokr|vakuutu|palvel|^sähkö(?:\s|$)/.test(name)) fromName = 'expense'
  if (!fromName && !name && code === 1910 && evidence && evidence.debit && evidence.credit) {
    return { line: 'cash', confidence: 'provisional', reason: 'bank-like movements but account name is missing' }
  }
  if (!fromName) {
    const reason = name ? 'account name does not identify a statement line' : 'account name missing'
    const chart = family && band && incomeLines.has(band)
    return { ...provisional(reason), income: Boolean(chart), scope: family && band ? accountScope(band) : undefined }
  }
  if (band && domain(band) !== domain(fromName)) return provisional('account number and name disagree')
  const short = /lyhyt|short.term|kortfrist/.test(name)
  const long = /pitkä|long.term|långfrist/.test(name)
  if (long && short) return provisional('conflicting maturities')
  const debtIndex = shortDebt.indexOf(fromName as typeof shortDebt[number])
  const receivablesIndex = receivables.indexOf(fromName as typeof receivables[number])
  if (debtIndex >= 0) {
    if (['otherDebt', 'bankDebt', 'groupDebt', 'associatedDebt', 'accruedDebt', 'capitalLoans'].includes(fromName) && !short && !long && !isTaxDebt) {
      return { ...provisional('debt maturity or group needs a statement breakdown'), scope: 'debt' }
    }
    if (!long && !short && fromName === 'tradeDebt' && (!family || band !== 'tradeDebt')) {
      return { ...provisional('trade debt maturity needs a statement breakdown'), scope: 'debt' }
    }
    if (!long && !short && !['tradeDebt', 'otherDebt'].includes(fromName)) return { ...provisional('debt maturity needs a statement breakdown'), scope: 'debt' }
    if (long) fromName = longDebt[debtIndex]
  }
  if (receivablesIndex >= 0 && long) fromName = ltReceivables[receivablesIndex]
  else if (receivablesIndex >= 0 && !short && ['groupReceivables', 'loanReceivables', 'associatedReceivables'].includes(fromName)) {
    return { ...provisional('receivable maturity needs a statement breakdown'), scope: 'assets' }
  }
  if (evidence && (fromName === 'bankDebt' || fromName === 'ltBankDebt') && evidence.opening + evidence.debit - evidence.credit > 0) {
    return provisional('bank debt has a debit balance')
  }
  return { line: fromName, confidence: 'high' }
}
