import type { Locale } from '../i18n/locale';

type ServiceCopy = {
  lead: string;
  hint: string;
  chosen: string;
  clear: string;
  enquire: string;
  draft: string;
  example: string;
  journey: string;
  documents: [string, string];
  subjects: [string, string];
  people: [string, string, string, string];
  stages: [string, string, string, string];
  payment: string;
  expense: string;
  month: string;
};

export const servicesCopy: Record<Locale, ServiceCopy> = {
  fi: {
    lead: 'Mihin tarvitset apua?',
    hint: 'Valitse sinulle tärkeät palvelut. Lisäämme ne tarjouspyyntöön, jota voit muokata ennen lähettämistä.',
    chosen: 'Valittu',
    clear: 'Tyhjennä',
    enquire: 'Pyydä tarjous',
    draft: 'Hei! Haluaisin tarjouksen seuraavista palveluista.',
    example: 'Esimerkki',
    journey: 'Yhden ostoksen matka',
    documents: ['Kuitti', 'Lasku'],
    subjects: ['Toimistotarvikkeet', 'Painotyö'],
    people: ['Sinä', 'Kirjanpitäjä', 'Kirjanpitäjä', 'Vaavo-asiakasportaali'],
    stages: ['Vastaanotettu', 'Kirjaus tarkistettu', 'Maksu täsmäytetty', 'Mukana raportissa'],
    payment: 'Pankkitapahtuma',
    expense: 'Yrityksen kulut',
    month: 'Lokakuu 2026',
  },
  ru: {
    lead: 'С чем вам помочь?',
    hint: 'Отметьте нужные услуги. Мы добавим их в текст заявки, который вы сможете изменить перед отправкой.',
    chosen: 'Выбрано',
    clear: 'Сбросить',
    enquire: 'Заявка',
    draft: 'Здравствуйте! Прошу рассчитать стоимость следующих услуг.',
    example: 'Пример',
    journey: 'Как учитывается покупка',
    documents: ['Чек', 'Счёт'],
    subjects: ['Канцтовары', 'Услуги типографии'],
    people: ['Вы', 'Бухгалтер', 'Бухгалтер', 'Личный кабинет Vaavo'],
    stages: ['Документ получен', 'Проводка проверена', 'Платёж найден', 'Включено в отчёт'],
    payment: 'Банковская операция',
    expense: 'Расходы компании',
    month: 'Октябрь 2026',
  },
  en: {
    lead: 'What do you need help with?',
    hint: 'Choose the services you need. We’ll add them to your quote request so you can edit it before sending.',
    chosen: 'Selected',
    clear: 'Clear',
    enquire: 'Request a quote',
    draft: 'Hello, could I get a quote for the following services?',
    example: 'Example',
    journey: 'How we record a purchase',
    documents: ['Receipt', 'Invoice'],
    subjects: ['Office supplies', 'Printing services'],
    people: ['You', 'Your accountant', 'Your accountant', 'Vaavo client portal'],
    stages: ['Received', 'Entry reviewed', 'Payment matched', 'Included in report'],
    payment: 'Bank transaction',
    expense: 'Business expenses',
    month: 'October 2026',
  },
  et: {
    lead: 'Millega saame aidata?',
    hint: 'Vali vajalikud teenused. Lisame need hinnapäringusse, mida saad enne saatmist muuta.',
    chosen: 'Valitud',
    clear: 'Tühjenda',
    enquire: 'Päring',
    draft: 'Tere! Soovin pakkumist järgmistele teenustele.',
    example: 'Näide',
    journey: 'Kuidas ost jõuab aruandesse',
    documents: ['Kviitung', 'Arve'],
    subjects: ['Kontoritarbed', 'Trükiteenus'],
    people: ['Sina', 'Raamatupidaja', 'Raamatupidaja', 'Vaavo kliendiportaal'],
    stages: ['Vastu võetud', 'Kanne kontrollitud', 'Makse seostatud', 'Aruandes kajastatud'],
    payment: 'Pangatehing',
    expense: 'Ettevõtte kulud',
    month: 'Oktoober 2026',
  },
  uk: {
    lead: 'З чим вам допомогти?',
    hint: 'Виберіть потрібні послуги. Ми додамо їх до запиту, який ви зможете змінити перед надсиланням.',
    chosen: 'Вибрано',
    clear: 'Скинути',
    enquire: 'Запит',
    draft: 'Добрий день! Прошу розрахувати вартість таких послуг.',
    example: 'Приклад',
    journey: 'Як покупка потрапляє у звіт',
    documents: ['Чек', 'Рахунок'],
    subjects: ['Канцтовари', 'Послуги друкарні'],
    people: ['Ви', 'Бухгалтер', 'Бухгалтер', 'Особистий кабінет Vaavo'],
    stages: ['Документ отримано', 'Проводку перевірено', 'Платіж зіставлено', 'Включено до звіту'],
    payment: 'Банківська операція',
    expense: 'Витрати компанії',
    month: 'Жовтень 2026',
  },
};

// Illustrative documents, with amounts in integer cents. The invoice is
// paid later, whereas the receipt records the purchase on the same day.
export const purchaseExamples = [
  { cents: 8600, date: '14.10.2026', paid: '14.10.2026' },
  { cents: 14800, date: '14.10.2026', paid: '28.10.2026' },
] as const;
