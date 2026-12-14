import type { Locale } from '../i18n/locale';

type PriceCopy = {
  oy: string;
  irregular: string;
  extraDocs: string;
  planContents: string;
  requestEstimate: string;
  yearBasis: string;
  yearPromotion: string;
  title: string;
  enquiry: string;
  preview: string;
  priceList: string;
  plan: string;
  included: string;
  decrease: string;
  increase: string;
  reset: string;
  estimate: string;
  extraPayroll: string;
  note: string;
};

export const priceCopy: Record<Locale, PriceCopy> = {
  fi: {
    oy: 'Oy',
    irregular: 'Palkkoja ei makseta joka kuukausi',
    extraDocs: 'Lisätositteet',
    planContents: 'Paketissa',
    requestEstimate: 'Pyydä tarjous tällä laskelmalla',
    yearBasis: 'Arviossa tositteiden ja palkkalaskelmien määrä on sama kaikkina 12 kuukautena.',
    yearPromotion: 'Vuosihinnasta ei ole vähennetty uuden asiakkaan maksutonta ensimmäistä kuukautta.',
    preview: 'Viestien lähetys on pois käytöstä tässä esikatselussa.',
    enquiry: 'Hei! Pyytäisin tarjousta yritykseni kirjanpidosta.',
    title: 'Kirjanpidon hinta',
    priceList: 'Koko hinnasto',
    plan: 'Paketti',
    included: 'Pakettiin sisältyy',
    decrease: 'Vähennä',
    increase: 'Lisää',
    reset: 'Palauta',
    estimate: 'Arvio kuukaudessa',
    extraPayroll: 'Lisäpalkkalaskelmat',
    note: 'Vaavo sisältyy hintaan. Veloitamme vuosittaiset työt ja muut lisäpalvelut erikseen.',
  },
  ru: {
    oy: 'Oy',
    irregular: 'Зарплаты не каждый месяц',
    extraDocs: 'Документы сверх пакета',
    planContents: 'В пакете',
    requestEstimate: 'К заявке с расчётом',
    yearBasis: 'Считаем 12 месяцев с одинаковым количеством документов и расчётов зарплаты.',
    yearPromotion: 'Сумма за год указана без учёта бесплатного первого месяца для новых клиентов.',
    preview: 'В этом предварительном просмотре отправка сообщений отключена.',
    enquiry: 'Здравствуйте! Прошу рассчитать стоимость бухгалтерского обслуживания.',
    title: 'Стоимость бухгалтерии',
    priceList: 'Все услуги и цены',
    plan: 'Пакет',
    included: 'Включено',
    decrease: 'Уменьшить',
    increase: 'Увеличить',
    reset: 'Сбросить',
    estimate: 'Ориентировочно в месяц',
    extraPayroll: 'Доп. расчёты зарплаты',
    note: 'Кабинет Vaavo входит в стоимость. Годовые работы и прочие услуги оплачиваются отдельно.',
  },
  en: {
    oy: 'Oy',
    irregular: 'We do not pay wages every month',
    extraDocs: 'Extra documents',
    planContents: 'Included in',
    requestEstimate: 'Request a quote based on this estimate',
    yearBasis: 'We use the same number of documents and payslips for each of the 12 months.',
    yearPromotion: 'The annual estimate is shown before the free first month for new clients is applied.',
    preview: 'Message sending is disabled in this preview.',
    enquiry: 'Hello, could you send me a quote for bookkeeping?',
    title: 'Bookkeeping fees',
    priceList: 'Full price list',
    plan: 'Package',
    included: 'Included',
    decrease: 'Decrease',
    increase: 'Increase',
    reset: 'Reset',
    estimate: 'Estimated monthly fee',
    extraPayroll: 'Extra payslips',
    note: 'Your Vaavo portal is included. We bill annual work and other services separately.',
  },
  et: {
    oy: 'Oy',
    irregular: 'Palka ei maksta iga kuu',
    extraDocs: 'Lisadokumendid',
    planContents: 'Paketis',
    requestEstimate: 'Küsi selle arvutuse põhjal pakkumist',
    yearBasis: 'Arvestame kõigil 12 kuul sama arvu dokumentide ja palgalehtedega.',
    yearPromotion: 'Aastahinnas ei ole arvestatud uute klientide tasuta esimest kuud.',
    preview: 'Selles eelvaates ei saa sõnumeid saata.',
    enquiry: 'Tere! Soovin raamatupidamise hinnapakkumist.',
    title: 'Raamatupidamise hind',
    priceList: 'Kogu hinnakiri',
    plan: 'Pakett',
    included: 'Paketis',
    decrease: 'Vähenda',
    increase: 'Suurenda',
    reset: 'Lähtesta',
    estimate: 'Eeldatav kuutasu',
    extraPayroll: 'Lisapalgaarvestused',
    note: 'Vaavo kliendiportaal on hinna sees. Iga-aastaste tööde ja lisateenuste eest tasud eraldi.',
  },
  uk: {
    oy: 'Oy',
    irregular: 'Зарплати не щомісяця',
    extraDocs: 'Документи понад пакет',
    planContents: 'У пакеті',
    requestEstimate: 'До заявки з розрахунком',
    yearBasis: 'Беремо однакову кількість документів і розрахунків зарплати для кожного з 12 місяців.',
    yearPromotion: 'Річну суму вказано без урахування безплатного першого місяця для нових клієнтів.',
    preview: 'У цьому попередньому перегляді надсилання повідомлень вимкнено.',
    enquiry: 'Добрий день! Прошу розрахувати вартість бухгалтерського обслуговування.',
    title: 'Вартість бухгалтерії',
    priceList: 'Усі послуги й ціни',
    plan: 'Пакет',
    included: 'Включено',
    decrease: 'Зменшити',
    increase: 'Збільшити',
    reset: 'Скинути',
    estimate: 'Орієнтовна ціна на місяць',
    extraPayroll: 'Додаткові розрахунки зарплати',
    note: 'Кабінет Vaavo входить у вартість. Щорічні роботи та інші послуги оплачуються окремо.',
  },
};
