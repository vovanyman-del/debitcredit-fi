import type { Locale } from '../context';

export const checkExample = {
  fi: 'Esimerkki keksityillä tiedoilla',
  ru: 'Пример на вымышленных данных',
  en: 'Example with fictional data',
  et: 'Näide väljamõeldud andmetega',
  uk: 'Приклад із вигаданими даними',
} satisfies Record<Locale, string>;
