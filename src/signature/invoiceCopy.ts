import type { Locale } from '../i18n/locale';

type Chapter = [label:string,title:string,description:string];
type InvoiceText = {
  title:string;
  previous:string;
  next:string;
  tour:string;
  skip:string;
  chapters:[Chapter,Chapter,Chapter,Chapter];
};

export const invoiceCopy:Record<Locale,InvoiceText>={
  ru:{
    title:'Путь одного счёта',previous:'Предыдущий этап',next:'Дальше',tour:'Посмотреть кабинет',skip:'К расчёту стоимости',
    chapters:[
      ['Счёт','Вы получили счёт','Типография напечатала для вас листовки. Передайте счёт через Vaavo, а оригинал останется под рукой.'],
      ['Проверка','Бухгалтер сверяет детали','Система считывает поставщика, дату и сумму. Бухгалтер проверяет, что это за покупка, и спросит вас, если что-то неясно.'],
      ['Оплата','Платёж нашёл свою пару','Вы оплатили счёт через две недели. Бухгалтер связывает платёж в выписке с покупкой, которую уже учёл.'],
      ['Отчёт','Одна покупка в отчёте','Расход попал в октябрьский отчёт один раз. В кабинете Vaavo видны сумма, оплата и оригинал, там же можно спросить бухгалтера.'],
    ],
  },
  fi:{
    title:'Yhden laskun matka',previous:'Edellinen vaihe',next:'Seuraava',tour:'Tutustu asiakasportaaliin',skip:'Siirry hintalaskuriin',
    chapters:[
      ['Lasku','Saat laskun','Painotalo lähetti laskun esitteistä. Toimita se Vaavossa, niin alkuperäinen lasku pysyy tallessa.'],
      ['Tarkistus','Kirjanpitäjä tarkistaa','Järjestelmä lukee toimittajan, päiväyksen ja summan. Kirjanpitäjäsi tarkistaa, mistä hankinnasta on kyse, ja kysyy sinulta, jos jokin on epäselvää.'],
      ['Maksu','Maksu yhdistyy laskuun','Maksat laskun kaksi viikkoa myöhemmin. Kirjanpitäjä kohdistaa tiliotteen maksun jo kirjattuun ostoon.'],
      ['Raportti','Yksi osto raportilla','Kulu näkyy lokakuun raportilla vain kerran. Vaavossa näet summan, maksun ja alkuperäisen laskun, ja voit kysyä kirjanpitäjältä.'],
    ],
  },
  en:{
    title:'The journey of one invoice',previous:'Previous step',next:'Next',tour:'Explore the portal',skip:'Go to the price calculator',
    chapters:[
      ['Invoice','An invoice arrives','The printer sends you an invoice for your flyers. Send it through Vaavo and keep the original close at hand.'],
      ['Review','Your accountant checks','The system reads the supplier, date and total. Your accountant checks what the purchase was for and asks you if anything is unclear.'],
      ['Payment','The payment matches','You pay two weeks later. Your accountant matches the bank transaction to the purchase already on record.'],
      ['Report','One purchase in the report','The cost appears in your October report once. In Vaavo you can see the amount, the payment and the original invoice, and ask your accountant.'],
    ],
  },
  et:{
    title:'Ühe arve teekond',previous:'Eelmine etapp',next:'Edasi',tour:'Tutvu kliendiportaaliga',skip:'Hinnakalkulaator',
    chapters:[
      ['Arve','Said arve','Trükikoda saatis sulle flaierite eest arve. Saada arve Vaavo kaudu, et originaal oleks alati käepärast.'],
      ['Kontroll','Raamatupidaja kontrollib','Süsteem loeb arvelt tarnija, kuupäeva ja summa. Raamatupidaja kontrollib ostu eesmärki ja küsib sinult, kui midagi jääb ebaselgeks.'],
      ['Makse','Makse seotakse arvega','Tasud arve kaks nädalat hiljem. Raamatupidaja seob pangaväljavõtte makse juba kirjendatud ostuga.'],
      ['Aruanne','Aruandes on üks ost','Kulu on oktoobri aruandes üks kord. Vaavos näed summat, makset ja arve originaali ning saad küsida raamatupidajalt.'],
    ],
  },
  uk:{
    title:'Шлях одного рахунку',previous:'Попередній етап',next:'Далі',tour:'Переглянути кабінет',skip:'До розрахунку вартості',
    chapters:[
      ['Рахунок','Ви отримали рахунок','Друкарня надрукувала для вас листівки. Передайте рахунок через Vaavo, і оригінал завжди буде під рукою.'],
      ['Перевірка','Бухгалтер звіряє деталі','Система зчитує постачальника, дату й суму. Бухгалтер перевіряє, що це за покупка, і запитає вас, якщо щось незрозуміло.'],
      ['Оплата','Платіж і рахунок разом','Ви оплатили рахунок за два тижні. Бухгалтер пов’язує платіж у виписці з уже врахованою покупкою.'],
      ['Звіт','Одна покупка у звіті','Витрата потрапила до звіту за жовтень один раз. У кабінеті Vaavo видно суму, оплату й оригінал, там само можна запитати бухгалтера.'],
    ],
  },
};
