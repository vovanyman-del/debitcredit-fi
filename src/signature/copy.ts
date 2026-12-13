import type { Locale } from '../i18n/locale';

type Story = {
  demo: string;
  city: string;
  chapters: [string, string, string];
  lines: [string, string][];
  leads: string[];
  actions: string[];
  pause: string;
  play: string;
  drag: string;
  down: string;
  services: string;
  firm: string;
  contacts: string;
  publications: string;
  all: string;
  products: string;
  content: string;
  videos: string;
};

export const copy: Record<Locale, Story> = {
  ru: {
    city: 'Хельсинки', demo: 'Пример',
    chapters: ['Ведение учёта', 'Открытие фирмы', 'Смена бухгалтера'],
    lines: [['Бухгалтерия', 'в Финляндии'], ['Открытие', 'компании'], ['Переход', 'в Debit Credit']],
    leads: [
      'Личный бухгалтер для Toiminimi и Oy. Объясняем налоги по-русски. В нашем кабинете Vaavo вы видите счета, платежи и отчёты.',
      'Разберём, какая форма бизнеса вам подходит, поможем с регистрацией и покажем, как выставить первый счёт.',
      'Согласуем дату перехода и запросим документы у прежнего бюро. Вы заранее знаете, кто сдаёт ближайшую декларацию.',
    ],
    actions: ['Рассчитать стоимость', 'Как открыть фирму', 'Как проходит переход'],
    pause: 'Приостановить движение', play: 'Включить движение', drag: 'Повернуть', down: 'К услугам',
    services: 'Что возьмёт на себя бухгалтер',
    firm: 'Кто ведёт ваши дела', contacts: 'Обсудим вашу задачу?',
    publications: 'Предпринимателю', all: 'Все статьи', products: 'Как устроена работа',
    content: 'Мы создали Vaavo для нашей команды и клиентов. Вы отправляете чек с телефона, а бухгалтер видит его в том же кабинете и сверяет с оплатой. Доступ входит во все пакеты.',
    videos: 'Посмотреть в Vaavo',
  },
  fi: {
    city: 'Helsinki', demo: 'Esimerkki',
    chapters: ['Kirjanpito', 'Yrityksen perustaminen', 'Tilitoimiston vaihto'],
    lines: [['Kirjanpito', 'yrityksellesi'], ['Oma yritys', 'alusta asti'], ['Tilitoimiston', 'vaihto']],
    leads: [
      'Oma kirjanpitäjä toiminimelle tai osakeyhtiölle kaikkialla Suomessa. Laskut, maksut ja raportit näet kehittämässämme Vaavossa.',
      'Autamme valitsemaan yritysmuodon ja rekisteröimään yrityksesi. Näytämme myös, miten lähetät ensimmäisen laskusi.',
      'Sovimme vaihdon ajankohdasta ja pyydämme aineiston edelliseltä tilitoimistolta. Tiedät etukäteen, kuka hoitaa seuraavan ilmoituksen.',
    ],
    actions: ['Laske hinta', 'Näin perustat yrityksen', 'Näin vaihdat meille'],
    pause: 'Pysäytä liike', play: 'Käynnistä liike', drag: 'Kierrä', down: 'Palveluihin',
    services: 'Mitä kirjanpitäjäsi hoitaa', firm: 'Kuka hoitaa kirjanpitosi?', contacts: 'Miten voimme auttaa?',
    publications: 'Yrittäjälle', all: 'Kaikki oppaat', products: 'Näin teemme töitä',
    content: 'Kehitimme Vaavon omaan ja asiakkaidemme käyttöön. Sinä ja kirjanpitäjäsi näette samat tiedot kuitin kuvasta laskun maksuun. Portaali sisältyy kaikkiin paketteihin.',
    videos: 'Katso Vaavo käytössä',
  },
  en: {
    city: 'Helsinki', demo: 'Example',
    chapters: ['Bookkeeping', 'Starting a business', 'Switching firms'],
    lines: [['Accounting', 'in Finland'], ['Starting', 'a business'], ['Switching', 'to Debit Credit']],
    leads: [
      'A dedicated accountant for your Toiminimi or Oy. Get advice in Finnish or Russian and see invoices, payments and reports in Vaavo, our own client portal.',
      'We help you decide between being a sole trader (toiminimi) and setting up a limited company, register your business and send your first invoice.',
      'We agree on a handover date and request your records from your previous firm. You know who will file your next return.',
    ],
    actions: ['Estimate your fee', 'How to start', 'How to switch'],
    pause: 'Pause motion', play: 'Resume motion', drag: 'Rotate', down: 'Explore services',
    services: 'What your accountant handles', firm: 'Your accounting team', contacts: 'How can we help?',
    publications: 'For business owners', all: 'All guides', products: 'How we work',
    content: 'We built Vaavo for our team and clients. You and your accountant can see the same records, from a receipt photo to an invoice payment. Every package includes the portal.',
    videos: 'See Vaavo in action',
  },
  uk: {
    city: 'Гельсінкі', demo: 'Приклад',
    chapters: ['Ведення обліку', 'Відкриття фірми', 'Зміна бухгалтера'],
    lines: [['Бухгалтерія', 'у Фінляндії'], ['Відкриття', 'компанії'], ['Перехід', 'до Debit Credit']],
    leads: [
      'Особистий бухгалтер для Toiminimi та Oy. Консультуємо фінською й російською. Рахунки, платежі та звіти доступні в нашому кабінеті Vaavo.',
      'Допоможемо обрати форму бізнесу, зареєструвати компанію та виставити перший рахунок.',
      'Узгодимо дату переходу й запросимо документи в попереднього бюро. Ви заздалегідь знатимете, хто подасть наступну декларацію.',
    ],
    actions: ['Розрахувати вартість', 'Як відкрити фірму', 'Як відбувається перехід'],
    pause: 'Зупинити рух', play: 'Увімкнути рух', drag: 'Повернути', down: 'До послуг',
    services: 'Що візьме на себе бухгалтер', firm: 'Хто веде ваші справи', contacts: 'Обговоримо вашу справу?',
    publications: 'Підприємцю', all: 'Усі статті', products: 'Як ми працюємо',
    content: 'Ми створили Vaavo для себе й наших клієнтів. Ви й ваш бухгалтер бачите ті самі дані від фото чека до оплати рахунку. Кабінет входить у всі пакети.',
    videos: 'Переглянути Vaavo',
  },
  et: {
    city: 'Helsingi', demo: 'Näide',
    chapters: ['Raamatupidamine', 'Ettevõtte asutamine', 'Büroo vahetamine'],
    lines: [['Raamatupidamine', 'Soomes'], ['Ettevõtte', 'asutamine'], ['Tule meie', 'kliendiks']],
    leads: [
      'Isiklik raamatupidaja sinu toiminimi või Oy jaoks. Nõustame soome ja vene keeles. Arveid, makseid ja aruandeid näed meie portaalis Vaavo.',
      'Aitame valida ettevõtlusvormi, registreerida ettevõtte ja saata esimese arve.',
      'Lepime kokku ülemineku aja ja küsime eelmiselt büroolt dokumendid. Tead ette, kes esitab järgmise deklaratsiooni.',
    ],
    actions: ['Arvuta hind', 'Kuidas alustada', 'Kuidas vahetada'],
    pause: 'Peata liikumine', play: 'Jätka liikumist', drag: 'Pööra', down: 'Teenuste juurde',
    services: 'Mida sinu raamatupidaja teeb', firm: 'Kes peab sinu raamatupidamist?', contacts: 'Kuidas saame aidata?',
    publications: 'Ettevõtjale', all: 'Kõik juhendid', products: 'Kuidas töötame',
    content: 'Lõime Vaavo enda ja klientide tarbeks. Sina ja su raamatupidaja näete samu andmeid tšeki fotost arve tasumiseni. Portaal on igas paketis hinna sees.',
    videos: 'Vaata Vaavot töös',
  },
};
