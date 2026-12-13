import type { Locale } from '../i18n/locale';

type Scenario = { tab: string; title: string; text: string; link: string };
type ProductCopy = {
  kicker: string;
  services: string;
  scenarios: [Scenario, Scenario, Scenario];
};

export const destinations = ['/vaavo', '/nain-toimimme', '/vaavo#workforce'];
export const productCopy: Record<Locale, ProductCopy> = {
  fi: {
    kicker: 'Debit Creditin omaa kehitystyötä',
    services: 'Pankkiyhteyden tarjoaa Enable Banking. Verkkolaskuja varten voit liittää Vaavoon Maventan palvelun.',
    scenarios: [
      {
        tab: 'Yrittäjä', title: 'Vaavon asiakasportaali',
        text: 'Luo ja lähetä laskut Vaavossa. Näet yhdellä silmäyksellä, mitkä laskut on maksettu ja mitkä ovat vielä avoinna.',
        link: 'Tutustu portaaliin',
      },
      {
        tab: 'Tiimimme', title: 'Näin tarkistamme maksut',
        text: 'Vertaamme laskuja ja kuitteja pankkitapahtumiin Vaavossa. Jos kuitti puuttuu, kirjanpitäjämme voi pyytää sen sinulta suoraan sovelluksessa.',
        link: 'Näin hoidamme kirjanpitosi',
      },
      {
        tab: 'Työaika', title: 'Vaavo Workforce',
        text: 'Erillinen sovellus kirjaa työmaalle saapumisen ja sieltä lähdön puhelimen sijainnin perusteella. Voit viedä tunnit palkanlaskentaan.',
        link: 'Tutustu työajanseurantaan',
      },
    ],
  },
  ru: {
    kicker: 'Разработано в Debit Credit',
    services: 'За связь с банком отвечает сервис Enable Banking. Для электронных счетов можно подключить Maventa.',
    scenarios: [
      {
        tab: 'Клиент', title: 'Ваш кабинет в Vaavo',
        text: 'Создавайте и отправляйте счета из Vaavo. В кабинете видно, кто из клиентов уже заплатил и от кого вы ещё ждёте деньги.',
        link: 'Как устроен портал',
      },
      {
        tab: 'Наша команда', title: 'Как мы сверяем платежи',
        text: 'Мы сверяем документы с банковскими операциями в Vaavo. Если не хватает чека, наш бухгалтер может запросить его у вас прямо в приложении.',
        link: 'Как мы ведём учёт',
      },
      {
        tab: 'Учёт часов', title: 'Vaavo Workforce',
        text: 'Отдельное приложение отмечает приход на объект и уход с него по геолокации телефона. Отработанные часы можно выгрузить для расчёта зарплаты.',
        link: 'Об учёте рабочего времени',
      },
    ],
  },
  en: {
    kicker: 'Built at Debit Credit',
    services: 'Enable Banking provides the bank connection. For e-invoicing, you can connect Maventa to Vaavo.',
    scenarios: [
      {
        tab: 'Client', title: 'Your Vaavo portal',
        text: 'Create and send invoices in Vaavo. See at a glance which customers have already paid and which invoices are still open.',
        link: 'Explore the portal',
      },
      {
        tab: 'Our team', title: 'How we match payments',
        text: 'We match documents to bank transactions in Vaavo. If a receipt is missing, our accountant can ask for it right in the app.',
        link: 'How we keep your books',
      },
      {
        tab: 'Time tracking', title: 'Vaavo Workforce',
        text: 'A separate app uses the phone’s location to record when employees arrive at a site and leave. You can export the hours for payroll.',
        link: 'Explore time tracking',
      },
    ],
  },
  et: {
    kicker: 'Loodud Debit Creditis',
    services: 'Pangaühendust pakub Enable Banking. E-arvete jaoks saad Vaavoga ühendada Maventa teenuse.',
    scenarios: [
      {
        tab: 'Klient', title: 'Sinu Vaavo kliendiportaal',
        text: 'Koosta ja saada arveid Vaavos. Portaalist näed, kes on juba maksnud ja millised arved on veel tasumata.',
        link: 'Tutvu kliendiportaaliga',
      },
      {
        tab: 'Meie tiim', title: 'Kuidas makseid kontrollime',
        text: 'Võrdleme Vaavos dokumente pangatehingutega. Kui kviitung on puudu, saab meie raamatupidaja seda sinult otse rakenduses küsida.',
        link: 'Kuidas peame sinu raamatupidamist',
      },
      {
        tab: 'Tööaeg', title: 'Vaavo Workforce',
        text: 'Eraldi rakendus registreerib töötaja saabumise objektile ja sealt lahkumise telefoni asukoha järgi. Töötunnid saad palgaarvestuse jaoks eksportida.',
        link: 'Tutvu tööaja arvestusega',
      },
    ],
  },
  uk: {
    kicker: 'Розроблено в Debit Credit',
    services: 'Зв’язок із банком забезпечує сервіс Enable Banking. Для електронних рахунків можна підключити Maventa.',
    scenarios: [
      {
        tab: 'Клієнт', title: 'Ваш кабінет у Vaavo',
        text: 'Створюйте й надсилайте рахунки у Vaavo. У кабінеті видно, хто з клієнтів уже заплатив і від кого ви ще чекаєте на оплату.',
        link: 'Огляд порталу',
      },
      {
        tab: 'Наша команда', title: 'Як ми звіряємо платежі',
        text: 'Ми звіряємо документи з банківськими операціями у Vaavo. Якщо бракує чека, наш бухгалтер може надіслати вам запит просто в застосунку.',
        link: 'Як ми ведемо облік',
      },
      {
        tab: 'Робочий час', title: 'Vaavo Workforce',
        text: 'Окремий застосунок фіксує прибуття на об’єкт і вихід із нього за геолокацією телефона. Відпрацьовані години можна вивантажити для розрахунку зарплати.',
        link: 'Про облік робочого часу',
      },
    ],
  },
};

