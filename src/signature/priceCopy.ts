import type { Locale } from '../i18n/locale';

type PriceCopy = {
  oy: string;
  irregular: string;
  extraDocs: string;
  yearBasis: string;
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
    yearBasis: 'Arviossa käytämme samaa tositteiden ja palkkojen määrää vuoden jokaiselle kuukaudelle.',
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
    yearBasis: 'Для годовой оценки берём одинаковое число документов и расчётов зарплаты во всех 12 месяцах.',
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
    yearBasis: 'The estimate uses the same number of documents and payslips for each of the 12 months.',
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
    yearBasis: 'Aastahinnangus kasutame kõigi 12 kuu puhul sama dokumentide ja palgaarvestuste arvu.',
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
    yearBasis: 'Для річної оцінки беремо однакову кількість документів і розрахунків зарплати для всіх 12 місяців.',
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
