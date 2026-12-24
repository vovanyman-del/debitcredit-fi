import type { Locale } from '../i18n/locale';

type LeafCopy = {
  zoom: string;
  // Receipt, invoice, statement, payslip, agreement, VAT calculation.
  names: [string, string, string, string, string, string];
  inspect: [string, string, string, string, string, string];
  rotate: string;
  prev: string;
  next: string;
  bankTitle: string;
  bankIntro: string;
  bankMatch: string;
  bankReport: string;
  bankTotal: string;
  bankAction: string;
  bankDone: string;
};

export const leafCopy: Record<Locale, LeafCopy> = {
  fi: {
    zoom: 'Suurenna asiakirja',
    names: ['Kuitti', 'Lasku', 'Tiliote', 'Palkka', 'Sopimus', 'ALV'],
    inspect: ['Avaa kuitti', 'Avaa lasku', 'Avaa tiliote', 'Avaa palkkalaskelma', 'Avaa sopimus', 'Avaa ALV-laskelma'],
    rotate: 'Käännä vetämällä',
    prev: 'Edellinen asiakirja',
    next: 'Seuraava asiakirja',
    bankTitle: 'Lokakuun tiliote',
    bankIntro: 'Ostit lokakuussa toimistotarvikkeita ja tilasit painotyön. Kirjanpitäjä yhdistää tiliotteen kummankin maksun sen tositteeseen.',
    bankMatch: 'Maksoit tarvikkeet heti 14.10. ja painolaskun kaksi viikkoa myöhemmin 28.10. Tiliote vahvistaa maksut. Kulut kirjataan vain kerran.',
    bankReport: 'Vaavossa näet molemmat ostot. Toimistotarvikkeiden kohdalla on kuitti ja painotyön kohdalla lasku.',
    bankTotal: 'Kaksi maksua',
    bankAction: 'Täsmäytä maksut',
    bankDone: 'Maksut täsmäytetty',
  },
  ru: {
    zoom: 'Рассмотреть крупнее',
    names: ['Чек', 'Счёт', 'Выписка', 'Зарплата', 'Договор', 'НДС'],
    inspect: ['Открыть чек', 'Открыть счёт', 'Открыть выписку', 'Открыть расчёт зарплаты', 'Открыть договор', 'Открыть расчёт НДС'],
    rotate: 'Потяните, чтобы повернуть',
    prev: 'Предыдущий документ',
    next: 'Следующий документ',
    bankTitle: 'Выписка за октябрь',
    bankIntro: 'В октябре вы купили канцтовары и заказали печать. В выписке две оплаты. Бухгалтер связывает каждую с её документом.',
    bankMatch: 'Покупку по чеку вы оплатили сразу, 14-го, а счёт типографии — через две недели, 28-го. Банк подтвердил оплаты. Расходы учтены один раз.',
    bankReport: 'В Vaavo видны обе покупки. К канцтоварам прикреплён чек, а к заказу печати — счёт типографии.',
    bankTotal: 'Две оплаты',
    bankAction: 'Сверить платежи',
    bankDone: 'Платежи сверены',
  },
  en: {
    zoom: 'Enlarge document',
    names: ['Receipt', 'Invoice', 'Statement', 'Payslip', 'Agreement', 'VAT'],
    inspect: ['Open receipt', 'Open invoice', 'Open statement', 'Open payslip', 'Open agreement', 'Open VAT calculation'],
    rotate: 'Drag to rotate',
    prev: 'Previous document',
    next: 'Next document',
    bankTitle: 'October bank statement',
    bankIntro: 'In October, you bought stationery and ordered printing. Your accountant matches both payments on your statement to their documents.',
    bankMatch: 'You paid at checkout on 14 Oct and paid the printer two weeks later, on 28 Oct. The bank confirms both. Each cost is recorded once.',
    bankReport: 'Vaavo shows both purchases, with the receipt attached to the stationery order and the invoice to the print job.',
    bankTotal: 'Two payments',
    bankAction: 'Match payments',
    bankDone: 'Payments matched',
  },
  et: {
    zoom: 'Suurenda dokumenti',
    names: ['Kviitung', 'Arve', 'Väljavõte', 'Palk', 'Leping', 'Käibemaks'],
    inspect: ['Ava kviitung', 'Ava arve', 'Ava väljavõte', 'Ava palgaarvestus', 'Ava leping', 'Ava käibemaksu arvestus'],
    rotate: 'Pööramiseks lohista',
    prev: 'Eelmine dokument',
    next: 'Järgmine dokument',
    bankTitle: 'Oktoobri pangaväljavõte',
    bankIntro: 'Ostsid oktoobris kontoritarbeid ja tellisid trükitöö. Raamatupidaja seob mõlemad väljavõttel olevad maksed nende dokumentidega.',
    bankMatch: 'Maksid tarvikute eest kohe 14.10 ja trüki eest kaks nädalat hiljem 28.10. Pank kinnitab maksed. Kumbki kulu läheb arvesse üks kord.',
    bankReport: 'Vaavos näed mõlemat ostu koos vastava dokumendiga. Kontoritarvete juures on kviitung ja trükitöö juures arve.',
    bankTotal: 'Kaks makset',
    bankAction: 'Sobita maksed',
    bankDone: 'Maksed sobitatud',
  },
  uk: {
    zoom: 'Збільшити документ',
    names: ['Чек', 'Рахунок', 'Виписка', 'Зарплата', 'Договір', 'ПДВ'],
    inspect: ['Відкрити чек', 'Відкрити рахунок', 'Відкрити виписку', 'Відкрити розрахунок зарплати', 'Відкрити договір', 'Відкрити розрахунок ПДВ'],
    rotate: 'Потягніть, щоб повернути',
    prev: 'Попередній документ',
    next: 'Наступний документ',
    bankTitle: 'Виписка за жовтень',
    bankIntro: 'У жовтні ви купили канцтовари й замовили друк. У виписці два платежі. Бухгалтер пов’язує кожен із відповідним документом.',
    bankMatch: 'За чеком ви заплатили одразу, 14-го, а за друк — через два тижні, 28-го. Банк підтверджує обидві оплати. Витрати враховано один раз.',
    bankReport: 'У Vaavo видно обидві покупки. До канцтоварів додано чек, а до замовлення друку — рахунок друкарні.',
    bankTotal: 'Два платежі',
    bankAction: 'Звірити платежі',
    bankDone: 'Платежі звірено',
  },
};
