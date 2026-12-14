import type { Locale } from '../i18n/locale';

type Chapter = [label:string,title:string,description:string];
type InvoiceText = {
  title:string;
  previous:string;
  next:string;
  tour:string;
  skip:string;
  chapters:[Chapter,Chapter,Chapter,Chapter,Chapter,Chapter];
};

export const invoiceCopy:Record<Locale,InvoiceText>={
  ru:{
    title:'Путь одного счёта',previous:'Предыдущий этап',next:'Дальше',tour:'Посмотреть кабинет',skip:'К расчёту стоимости',
    chapters:[
      ['Счёт','Вы получили счёт','Типография напечатала для вас листовки. Передайте счёт через Vaavo, а оригинал останется под рукой.'],
      ['Распознавание','Реквизиты уже в системе','Система считывает поставщика, дату, номер счёта и сумму. Вручную переносить данные не нужно.'],
      ['Проверка','Бухгалтер сверяет детали','Ваш бухгалтер проверяет сумму и назначение покупки по документу. Если что-то нужно уточнить, он спросит вас.'],
      ['Оплата','Платёж нашёл свою пару','Вы оплатили счёт через две недели. Бухгалтер связывает платёж в выписке с покупкой, которую уже учёл.'],
      ['Отчёт','Одна покупка в отчёте','Печать листовок попала в октябрьский отчёт. Оплата закрыла счёт, и расход учтён один раз.'],
      ['Vaavo','Всё под рукой в Vaavo','Откройте покупку в кабинете. Здесь можно сверить сумму и дату оплаты с оригиналом и задать вопрос бухгалтеру.'],
    ],
  },
  fi:{
    title:'Yhden laskun matka',previous:'Edellinen vaihe',next:'Seuraava',tour:'Tutustu asiakasportaaliin',skip:'Siirry hintalaskuriin',
    chapters:[
      ['Lasku','Saat laskun','Painotalo lähetti laskun esitteistä. Toimita se Vaavossa, niin alkuperäinen lasku pysyy tallessa.'],
      ['Tunnistus','Tiedot siirtyvät laskulta','Järjestelmä lukee toimittajan, päiväyksen, laskun numeron ja summan. Sinun ei tarvitse kirjoittaa niitä käsin.'],
      ['Tarkistus','Kirjanpitäjä tarkistaa','Oma kirjanpitäjäsi käy läpi summan ja hankinnan tarkoituksen. Hän kysyy tarvittaessa lisätietoja sinulta.'],
      ['Maksu','Maksu yhdistyy laskuun','Maksat laskun kaksi viikkoa myöhemmin. Kirjanpitäjä kohdistaa tiliotteen maksun jo kirjattuun ostoon.'],
      ['Raportti','Yksi osto raportilla','Esitteiden painatus näkyy lokakuun raportilla. Maksu kuittaa laskun, joten kulu tulee mukaan vain kerran.'],
      ['Vaavo','Kaikki löytyy Vaavosta','Avaa osto asiakasportaalissa. Voit tarkistaa summan ja maksupäivän, katsoa alkuperäistä laskua ja kysyä kirjanpitäjältä.'],
    ],
  },
  en:{
    title:'The journey of one invoice',previous:'Previous step',next:'Next',tour:'Explore the portal',skip:'Go to the price calculator',
    chapters:[
      ['Invoice','An invoice arrives','The printer sends you an invoice for your flyers. Send it through Vaavo and keep the original close at hand.'],
      ['Capture','The details are read','The system reads the supplier, date, invoice number and total. You can skip the manual data entry.'],
      ['Review','Your accountant checks','Your accountant checks the amount and what the purchase was for. They’ll ask you if anything needs clarification.'],
      ['Payment','The payment matches','You pay two weeks later. Your accountant matches the bank transaction to the purchase already on record.'],
      ['Report','One purchase in the report','The printing appears in your October report. The payment settles the invoice, so the cost is counted once.'],
      ['Vaavo','It’s all in Vaavo','Open the purchase in your portal to check the amount and payment date, view the original invoice or ask your accountant.'],
    ],
  },
  et:{
    title:'Ühe arve teekond',previous:'Eelmine etapp',next:'Edasi',tour:'Tutvu kliendiportaaliga',skip:'Hinnakalkulaator',
    chapters:[
      ['Arve','Said arve','Trükikoda saatis sulle flaierite eest arve. Saada arve Vaavo kaudu, et originaal oleks alati käepärast.'],
      ['Tuvastus','Andmed on loetud','Süsteem loeb arvelt tarnija, kuupäeva, arve numbri ja summa. Sa ei pea neid käsitsi sisestama.'],
      ['Kontroll','Raamatupidaja kontrollib','Sinu raamatupidaja kontrollib summat ja ostu eesmärki. Vajaduse korral küsib ta sinult lisateavet.'],
      ['Makse','Makse seotakse arvega','Tasud arve kaks nädalat hiljem. Raamatupidaja seob pangaväljavõtte makse juba kirjendatud ostuga.'],
      ['Aruanne','Aruandes on üks ost','Trükikulu kajastub oktoobri aruandes. Maksega saab arve tasutud ja kulu läheb arvesse üks kord.'],
      ['Vaavo','Kõik on Vaavos','Ava ost kliendiportaalis. Saad kontrollida summat ja maksekuupäeva, vaadata arve originaali ning küsida raamatupidajalt.'],
    ],
  },
  uk:{
    title:'Шлях одного рахунку',previous:'Попередній етап',next:'Далі',tour:'Переглянути кабінет',skip:'До розрахунку вартості',
    chapters:[
      ['Рахунок','Ви отримали рахунок','Друкарня надрукувала для вас листівки. Передайте рахунок через Vaavo, і оригінал завжди буде під рукою.'],
      ['Розпізнавання','Реквізити вже в системі','Система зчитує постачальника, дату, номер рахунку й суму. Вам не доведеться вводити дані вручну.'],
      ['Перевірка','Бухгалтер звіряє деталі','Ваш бухгалтер перевіряє суму та призначення покупки за документом. Якщо потрібні уточнення, він запитає вас.'],
      ['Оплата','Платіж і рахунок разом','Ви оплатили рахунок за два тижні. Бухгалтер пов’язує платіж у виписці з уже врахованою покупкою.'],
      ['Звіт','Одна покупка у звіті','Друк листівок потрапив до звіту за жовтень. Платіж закрив рахунок, тож витрату враховано один раз.'],
      ['Vaavo','Усе під рукою у Vaavo','Відкрийте покупку в кабінеті. Тут можна звірити суму та дату оплати з оригіналом і поставити запитання бухгалтеру.'],
    ],
  },
};
