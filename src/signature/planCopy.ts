import type { Locale } from '../i18n/locale';

type PlanCopy = {
  compare: string;
  hint: string;
  base: string;
  estimate: string;
  home: string;
  contents: string;
};

export const planCopy: Record<Locale, PlanCopy> = {
  fi: {
    compare: 'Laske kuukausihinta',
    hint: 'Avaa paketti nähdäksesi sen sisällön.',
    base: 'Perushinta',
    estimate: 'Hinta-arvio',
    home: 'Avaa laskuri etusivulla',
    contents: 'Pakettiin sisältyy',
  },
  ru: {
    compare: 'Рассчитать стоимость',
    hint: 'Откройте строку, чтобы посмотреть состав пакета.',
    base: 'Базовая цена',
    estimate: 'Ваш расчёт',
    home: 'Калькулятор на главной',
    contents: 'Что входит в пакет',
  },
  en: {
    compare: 'Estimate your monthly fee',
    hint: 'Expand a row to see what the package includes.',
    base: 'Base fee',
    estimate: 'Your estimate',
    home: 'Open the homepage calculator',
    contents: 'Included in the package',
  },
  et: {
    compare: 'Arvuta kuutasu',
    hint: 'Paketi sisu nägemiseks ava vastav rida.',
    base: 'Põhihind',
    estimate: 'Sinu hinnanguline tasu',
    home: 'Ava avalehe kalkulaator',
    contents: 'Pakett sisaldab',
  },
  uk: {
    compare: 'Розрахувати вартість',
    hint: 'Відкрийте рядок, щоб переглянути склад пакета.',
    base: 'Базова ціна',
    estimate: 'Ваш розрахунок',
    home: 'Калькулятор на головній',
    contents: 'Що входить у пакет',
  },
};
