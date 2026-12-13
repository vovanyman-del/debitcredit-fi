import type { Locale } from '../i18n/locale';

type PortalWords = {
  tour: string;
  pause: string;
  month: string;
  home: string;
  languageHint: string;
};

export const portalCopy: Record<Locale, PortalWords> = {
  fi: {
    tour: 'Kokeile asiakasportaalia',
    pause: 'Keskeytä video',
    month: 'Kuukausi',
    home: 'Etusivu',
    languageHint: 'Kokeile kieltä esimerkissä.',
  },
  ru: {
    tour: 'Попробуйте клиентский портал',
    pause: 'Приостановить видео',
    month: 'Месяц',
    home: 'Главная',
    languageHint: 'Выберите язык для примера.',
  },
  en: {
    tour: 'Try the client portal',
    pause: 'Pause video',
    month: 'Month',
    home: 'Home',
    languageHint: 'Try a language in this demo.',
  },
  et: {
    tour: 'Proovi kliendiportaali',
    pause: 'Peata video',
    month: 'Kuu',
    home: 'Avaleht',
    languageHint: 'Vali näite keel.',
  },
  uk: {
    tour: 'Спробуйте клієнтський портал',
    pause: 'Призупинити відео',
    month: 'Місяць',
    home: 'Головна',
    languageHint: 'Виберіть мову для прикладу.',
  },
};
