import type { Locale } from '../i18n/locale';

type OfficeCopy = {
  city: string;
  compose: string;
  copy: string;
  copied: string;
  manual: string;
  ask: string;
  partner: (name: string) => string;
};

export const officeCopy: Record<Locale, OfficeCopy> = {
  fi: {
    city: 'Helsinki', compose: 'Kirjoita meille', copy: 'Kopioi', copied: 'Kopioitu',
    manual: 'Valitse ja kopioi tieto käsin.',
    ask: 'Kysy lisää',
    partner: name => 'Hei! Haluaisin lisätietoja yhteistyökumppaninne palveluista (' + name + ').',
  },
  ru: {
    city: 'Хельсинки', compose: 'Написать нам', copy: 'Скопировать', copied: 'Скопировано',
    manual: 'Выделите и скопируйте данные вручную.',
    ask: 'Узнать подробнее',
    partner: name => 'Здравствуйте! Хотелось бы подробнее узнать об услугах вашего партнёра ' + name + '.',
  },
  en: {
    city: 'Helsinki', compose: 'Write to us', copy: 'Copy', copied: 'Copied',
    manual: 'Select and copy the details manually.',
    ask: 'Ask about this partner',
    partner: name => 'Hello, I’d like to learn more about the services offered by your partner ' + name + '.',
  },
  et: {
    city: 'Helsingi', compose: 'Kirjuta meile', copy: 'Kopeeri', copied: 'Kopeeritud',
    manual: 'Vali ja kopeeri andmed käsitsi.',
    ask: 'Küsi lisateavet',
    partner: name => 'Tere! Soovin lisateavet teie partneri ' + name + ' teenuste kohta.',
  },
  uk: {
    city: 'Гельсінкі', compose: 'Написати нам', copy: 'Скопіювати', copied: 'Скопійовано',
    manual: 'Виділіть і скопіюйте дані вручну.',
    ask: 'Дізнатися більше',
    partner: name => 'Добрий день! Хочу дізнатися більше про послуги вашого партнера ' + name + '.',
  },
};
