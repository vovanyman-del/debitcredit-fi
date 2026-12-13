import type { Locale } from '../i18n/locale';

type JourneyCopy = {
  plan: string;
  add: string;
  change: string;
  progress: string;
  save: string;
  reset: string;
  setup: string;
  chosen: string;
  ask: string;
  handover: string;
  previous: string;
  next: string;
  questions: readonly [string, string, string, string];
};

export const journeyCopy: Record<Locale, JourneyCopy> = {
  fi: {
    plan: 'Oma perustamissuunnitelma',
    add: 'Valitse tämä yritysmuoto',
    change: 'Vaihda yritysmuotoa',
    progress: 'Merkitse jo hoitamasi asiat. Voit ladata muistilistan omalle laitteellesi.',
    save: 'Lataa muistilista (.txt)',
    reset: 'Tyhjennä valinnat',
    setup: 'Hei! Haluaisin keskustella yrityksen perustamisesta Suomessa.',
    chosen: 'Harkitsemani yritysmuoto',
    ask: 'Kysy kirjanpitäjältä',
    handover: 'Hei! Harkitsen tilitoimiston vaihtoa.',
    previous: 'Edellinen vaihe',
    next: 'Seuraava vaihe',
    questions: [
      'Mitä tietoja tarvitsette tarjousta varten?',
      'Milloin nykyinen sopimus kannattaa irtisanoa?',
      'Mitä aineistoa tarvitaan edelliseltä tilitoimistolta?',
      'Mistä näen ensimmäisen raporttini vaihdon jälkeen?',
    ],
  },
  ru: {
    plan: 'Мой план регистрации',
    add: 'Выбрать эту форму',
    change: 'Изменить форму бизнеса',
    progress: 'Отметьте, что уже сделали. Список можно скачать на своё устройство.',
    save: 'Скачать план (.txt)',
    reset: 'Сбросить отметки',
    setup: 'Здравствуйте! Хочу обсудить регистрацию бизнеса в Финляндии.',
    chosen: 'Рассматриваю форму бизнеса',
    ask: 'Спросить бухгалтера',
    handover: 'Здравствуйте! Думаю о переходе в вашу бухгалтерию.',
    previous: 'Предыдущий шаг',
    next: 'Следующий шаг',
    questions: [
      'Какие данные нужны, чтобы рассчитать стоимость обслуживания?',
      'Когда лучше расторгнуть договор с нынешним бюро?',
      'Какие документы запросить у прежнего бухгалтера?',
      'Где я увижу первый отчёт после перехода?',
    ],
  },
  en: {
    plan: 'My registration plan',
    add: 'Choose this business form',
    change: 'Change business form',
    progress: 'Tick off what you’ve already done. You can download the checklist to your device.',
    save: 'Download checklist (.txt)',
    reset: 'Clear selections',
    setup: 'Hello, I’d like to discuss starting a business in Finland.',
    chosen: 'Business form I’m considering',
    ask: 'Ask an accountant',
    handover: 'Hello, I’m considering switching to your accounting firm.',
    previous: 'Previous step',
    next: 'Next step',
    questions: [
      'What information do you need for a quote?',
      'When should I end my current contract?',
      'Which records should I request from my previous accountant?',
      'Where can I see my first report after the switch?',
    ],
  },
  et: {
    plan: 'Minu registreerimisplaan',
    add: 'Vali see ettevõtlusvorm',
    change: 'Muuda ettevõtlusvormi',
    progress: 'Märgi tehtud toimingud. Saad nimekirja oma seadmesse alla laadida.',
    save: 'Laadi nimekiri alla (.txt)',
    reset: 'Tühjenda valikud',
    setup: 'Tere! Soovin arutada ettevõtte asutamist Soomes.',
    chosen: 'Kaalun järgmist ettevõtlusvormi',
    ask: 'Küsi raamatupidajalt',
    handover: 'Tere! Kaalun üleminekut teie raamatupidamisbüroosse.',
    previous: 'Eelmine samm',
    next: 'Järgmine samm',
    questions: [
      'Milliseid andmeid vajate pakkumise tegemiseks?',
      'Millal peaksin praeguse lepingu lõpetama?',
      'Milliseid dokumente peaksin eelmiselt raamatupidajalt küsima?',
      'Kust leian pärast üleminekut oma esimese aruande?',
    ],
  },
  uk: {
    plan: 'Мій план реєстрації',
    add: 'Вибрати цю форму',
    change: 'Змінити форму бізнесу',
    progress: 'Позначте, що вже зробили. Список можна завантажити на свій пристрій.',
    save: 'Завантажити план (.txt)',
    reset: 'Скинути позначки',
    setup: 'Вітаю! Хочу обговорити реєстрацію бізнесу у Фінляндії.',
    chosen: 'Розглядаю форму бізнесу',
    ask: 'Запитати бухгалтера',
    handover: 'Вітаю! Розглядаю перехід до вашої бухгалтерії.',
    previous: 'Попередній крок',
    next: 'Наступний крок',
    questions: [
      'Які дані потрібні для розрахунку вартості послуг?',
      'Коли краще розірвати договір із нинішнім бюро?',
      'Які документи попросити у попереднього бухгалтера?',
      'Де я побачу перший звіт після переходу?',
    ],
  },
};
