import type { Locale } from '../../i18n/locale';

// Text with links written as [words](key). The key is an official page in `sources`,
// a path of this site that starts with "/", or a mail address.
export type Rich = string;

export interface FreeInvoiceCopy {
  how: { title: string; steps: string[]; note: string };
  loading: string;
  failed: Rich;
  leave: { title: string; text: string; stay: string; go: string };
  noscript: string;
  cta: string;
  sections: { id: string; title: string; body: (Rich | Rich[])[] }[];
  faqTitle: string;
  faq: { q: string; a: Rich }[];
  checked: string;
}

const VERO = 'https://www.vero.fi';
const VAT = VERO + '/yritykset-ja-yhteisot/verot-ja-maksut/arvonlisaverotus';
const VAT_EN = VERO + '/en/businesses-and-corporations/taxes-and-charges/vat';

// Every page was read on 28 Dec 2026. What each one says is recorded in the task folder (facts.md).
const sources = {
  law: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
  terms: 'https://www.finlex.fi/fi/lainsaadanto/2013/30',
  einvoice: 'https://www.finlex.fi/fi/lainsaadanto/2019/241',
  ytj: 'https://www.ytj.fi',
  invoice: VERO + '/syventavat-vero-ohjeet/ohje-hakusivu/48090/laskutusvaatimukset-arvonlisaverotuksessa3/',
  register: VAT + '/rekisterointi/',
  small: VERO + '/syventavat-vero-ohjeet/ohje-hakusivu/48658/arvonlisaveroton-vahainen-toiminta/',
  rates: VAT + '/arvonlisaveroprosentit/',
  building: VAT + '/toimialakohtaista-tietoa/rakennusalan-kaannetty-arvonlisaverovelvollisuus/',
  buildingGuide: VERO + '/syventavat-vero-ohjeet/ohje-hakusivu/48625/rakennusalan-k%C3%A4%C3%A4nnetty-arvonlis%C3%A4verovelvollisuus/',
};
const english: Partial<typeof sources> = {
  invoice: VERO + '/en/detailed-guidance/guidance/48090/vat-invoice-requirements/',
  register: VAT_EN + '/how-to-register-for-vat/',
  small: VERO + '/en/detailed-guidance/guidance/48658/vat-exemption-for-small-businesses/',
  rates: VAT_EN + '/rates-of-vat/',
  building: VAT_EN + '/vat-in-different-lines-of-business/vat-reverse-charge-in-the-construction-sector/',
};

export type Piece = { text: string; href?: string };

export function pieces(text: Rich, locale: Locale): Piece[] {
  const out: Piece[] = [];
  let at = 0;
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    const key = m[2] as keyof typeof sources;
    const href = /^(\/|mailto:)/.test(m[2]) ? m[2] : (locale === 'en' && english[key]) || sources[key];
    if (!href) throw new Error('Unknown source: ' + m[2]);
    out.push({ text: m[1], href });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

/** The same words without links, for structured data. */
export const plain = (text: Rich) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
