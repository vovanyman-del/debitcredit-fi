import type { Locale } from '../locale';

export const reviewCredit = {
  fi: {
    label: 'Sain kirjanpitäjän tarkistuksesta yhteenvedon viimeisten 30 päivän aikana.',
    hint: 'Jos teet sopimuksen 30 päivän kuluessa yhteenvedon lähettämisestä, hyvitämme tarkistuksen hinnan ensimmäisessä maksullisessa palvelulaskussa.',
  },
  ru: {
    label: 'За последние 30 дней бухгалтер прислал мне сводку по итогам проверки.',
    hint: 'Если заключите договор в течение 30 дней после отправки сводки, мы вычтем стоимость проверки из первого платного счёта за обслуживание.',
  },
  en: {
    label: 'I received an accountant’s review summary in the past 30 days.',
    hint: 'If you sign a contract within 30 days of us sending the summary, we’ll deduct the review fee from your first paid bookkeeping invoice.',
  },
  et: {
    label: 'Sain viimase 30 päeva jooksul raamatupidajalt kontrolli kokkuvõtte.',
    hint: 'Kui sõlmid lepingu 30 päeva jooksul alates kokkuvõtte saatmisest, arvame kontrolli tasu maha esimeselt tasuliselt raamatupidamisteenuse arvelt.',
  },
  uk: {
    label: 'За останні 30 днів бухгалтер надіслав мені підсумок перевірки.',
    hint: 'Якщо укладете договір протягом 30 днів після надсилання підсумку, ми вирахуємо вартість перевірки з першого платного рахунку за обслуговування.',
  },
} satisfies Record<Locale, { label: string; hint: string }>;
