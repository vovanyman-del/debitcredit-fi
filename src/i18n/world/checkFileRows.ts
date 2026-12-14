import type { Locale } from '../locale';

type FileRowsCopy = {
  total: string;
  uncertain: string;
  explanation: string;
};

export const checkFileRows = {
  fi: {
    total: 'Kauden kirjausrivit',
    uncertain: 'Tarkennusta vaativat rivit',
    explanation: 'Rivi vaatii tarkennusta, jos tiliä ei voi yhdistää varmasti tiettyyn raporttierään. Yhteenvedon havainnot lasketaan erikseen.',
  },
  ru: {
    total: 'Строки проводок за период',
    uncertain: 'Из них требуют уточнения',
    explanation: 'Строка требует уточнения, если по счёту нельзя уверенно определить статью отчёта. Находки в сводке считаются отдельно.',
  },
  en: {
    total: 'Posting lines for the period',
    uncertain: 'Lines needing clarification',
    explanation: 'A line needs clarification if its account cannot be confidently matched to a report item. Findings in the summary are counted separately.',
  },
  et: {
    total: 'Perioodi kanderead',
    uncertain: 'Neist vajavad täpsustamist',
    explanation: 'Rida vajab täpsustamist, kui kontot ei saa kindlalt aruandereaga seostada. Kokkuvõtte tähelepanekuid loetakse eraldi.',
  },
  uk: {
    total: 'Рядки проведень за період',
    uncertain: 'З них потребують уточнення',
    explanation: 'Рядок потребує уточнення, якщо рахунок не можна впевнено віднести до статті звіту. Знахідки у зведенні рахуються окремо.',
  },
} satisfies Record<Locale, FileRowsCopy>;
