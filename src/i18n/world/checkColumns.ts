import type { Locale } from '../locale';

export const checkColumns = {
  fi: {
    labels: { number: 'Laskun numero', date: 'Laskun päiväys' },
    table: { account: 'Tili', debit: 'Debet', credit: 'Kredit', total: 'Yhteensä' },
  },
  ru: {
    labels: { number: 'Номер счёта', date: 'Дата счёта' },
    table: { account: 'Счёт', debit: 'Дебет', credit: 'Кредит', total: 'Итого' },
  },
  et: {
    labels: { number: 'Arve number', date: 'Arve kuupäev' },
    table: { account: 'Konto', debit: 'Deebet', credit: 'Kreedit', total: 'Kokku' },
  },
  uk: {
    labels: { number: 'Номер рахунку', date: 'Дата рахунку' },
    table: { account: 'Рахунок', debit: 'Дебет', credit: 'Кредит', total: 'Разом' },
  },
  en: {
    labels: { number: 'Invoice number', date: 'Invoice date' },
    table: { account: 'Account', debit: 'Debit', credit: 'Credit', total: 'Total' },
  },
} satisfies Record<Locale, { labels: Record<string, string>; table: Record<string, string> }>;
