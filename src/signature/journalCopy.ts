import type { Locale } from '../i18n/locale';

export const topics = ['all', 'start', 'books', 'people', 'expenses', 'sectors'] as const;
export type Topic = (typeof topics)[number];

type Journal = {
  topics: Record<Topic, string>;
  contents: string;
  clear: string;
  enlarge: string;
  standard: string;
  minute: string;
};

export const journal: Record<Locale, Journal> = {
  fi: {
    topics: {
      all: 'Kaikki',
      start: 'Yrittäjäksi',
      books: 'Kirjanpito ja verotus',
      people: 'Palkat ja vakuutukset',
      expenses: 'Kulut ja matkat',
      sectors: 'Toimialat',
    },
    contents: 'Sisällys',
    clear: 'Tyhjennä haku',
    enlarge: 'Suurenna tekstiä',
    standard: 'Palauta tekstikoko',
    minute: 'min',
  },
  ru: {
    topics: {
      all: 'Все темы',
      start: 'Своё дело',
      books: 'Бухгалтерия и налоги',
      people: 'Зарплата и страхование',
      expenses: 'Расходы и поездки',
      sectors: 'Отрасли',
    },
    contents: 'В статье',
    clear: 'Сбросить поиск',
    enlarge: 'Увеличить текст',
    standard: 'Вернуть размер текста',
    minute: 'мин',
  },
  en: {
    topics: {
      all: 'All topics',
      start: 'Starting a business',
      books: 'Bookkeeping and taxes',
      people: 'Payroll and insurance',
      expenses: 'Expenses and travel',
      sectors: 'Industries',
    },
    contents: 'In this guide',
    clear: 'Clear search',
    enlarge: 'Enlarge text',
    standard: 'Reset text size',
    minute: 'min',
  },
  et: {
    topics: {
      all: 'Kõik teemad',
      start: 'Ettevõtlusega alustamine',
      books: 'Raamatupidamine ja maksud',
      people: 'Palgad ja kindlustus',
      expenses: 'Kulud ja sõidud',
      sectors: 'Tegevusalad',
    },
    contents: 'Sisukord',
    clear: 'Tühjenda otsing',
    enlarge: 'Suurenda teksti',
    standard: 'Taasta teksti suurus',
    minute: 'min',
  },
  uk: {
    topics: {
      all: 'Усі теми',
      start: 'Власна справа',
      books: 'Бухгалтерія й податки',
      people: 'Зарплата та страхування',
      expenses: 'Витрати та поїздки',
      sectors: 'Галузі',
    },
    contents: 'У статті',
    clear: 'Скинути пошук',
    enlarge: 'Збільшити текст',
    standard: 'Відновити розмір тексту',
    minute: 'хв',
  },
};

// Keep subject metadata independent of both language and editorial ordering.
const subjects: Partial<Record<Topic, string[]>> = {
  start: [
    'toiminimi-vai-oy',
    'osakeyhtion-perustaminen',
    'kevytyrittajyys-vai-toiminimi',
    'starttiraha',
    'ulkomaalainen-yrittaja-suomessa',
    'virolainen-ou-suomessa',
    'toiminimen-lopettaminen',
  ],
  people: [
    'osinko-vai-palkka',
    'palkanlaskenta',
    'ensimmainen-tyontekija',
    'yel-vakuutus',
    'palkkailmoitus-tulorekisteriin',
    'palkka-itselle-tosite',
  ],
  expenses: [
    'ajopaivakirja',
    'kilometrikorvaus-paivaraha-2026',
    'pikkujoulut-ja-joululahjat',
    'lounas-yrityksen-kortilla',
    'tyokalut-osamaksulla-omissa-nimissa',
    'matkalasku-ja-kuitit',
    'vuokrasopimus-tositteena',
    'yrityksen-vuosijuhla-osakeyhtiossa',
  ],
  sectors: ['ravintolan-kirjanpito', 'taksiyrittajan-kirjanpito', 'yhdistyksen-kirjanpito'],
};

export const topicFor = (slug: string): Topic => topics.find((key) => subjects[key]?.includes(slug)) ?? 'books';
