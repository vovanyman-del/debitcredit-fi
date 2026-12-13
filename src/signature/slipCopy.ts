import type { Locale } from '../i18n/locale';

type Story = {
  pull: string;
  pullInvoice: string;
  close: string;
  caption: string;
  receipt: [string, string];
  invoice: [string, string];
  report: string;
  next: [string, string, string];
  earlier: string;
  matched: string;
  total: string;
};

export const journalCopy: Record<Locale, Story> = {
  ru: {
    pull:'Вытянуть чек', pullInvoice:'Вытянуть счёт', close:'Закрыть пример', caption:'Путь документа',
    receipt:['Вы купили канцтовары и сфотографировали чек в Vaavo. Бухгалтер проверяет, что вы купили, и отражает покупку в учёте.',
      'Вы расплатились картой в день покупки. Бухгалтер находит платёж в выписке и связывает его с чеком. Расход учтён один раз.'],
    invoice:['Вы загрузили в Vaavo счёт типографии. Бухгалтер проверяет документ и отражает покупку. Счёт ещё предстоит оплатить.',
      'Вы оплатили печать через две недели. Бухгалтер сверяет платёж со счётом и отмечает его оплаченным.'],
    report:'В октябрьском отчёте вы видите, на что потратили деньги. Из записи о покупке можно вернуться к документу и посмотреть дату оплаты.',
    next:['Сверить оплату','Посмотреть в Vaavo','Все этапы работы'], earlier:'На шаг назад', matched:'Оплата найдена', total:'Сумма покупки',
  },
  fi: {
    pull:'Vedä kuitti esiin', pullInvoice:'Vedä lasku esiin', close:'Sulje esimerkki', caption:'Tositteen matka',
    receipt:['Ostit toimistotarvikkeita ja kuvasit kuitin Vaavossa. Kirjanpitäjä tarkistaa kuitin ja kirjaa ostoksen.',
      'Maksoit kortilla ostopäivänä. Kirjanpitäjä yhdistää tiliotteen maksun kuittiin. Kulu kirjataan vain kerran.'],
    invoice:['Latasit painotalon laskun Vaavoon. Kirjanpitäjä tarkistaa laskun ja kirjaa oston. Lasku odottaa vielä maksua.',
      'Maksoit painotyön kaksi viikkoa myöhemmin. Kirjanpitäjä täsmäyttää maksun ja merkitsee laskun maksetuksi.'],
    report:'Lokakuun raportista näet, mihin rahaa kului. Voit avata alkuperäisen tositteen ja tarkistaa maksupäivän.',
    next:['Täsmäytä maksu','Katso Vaavossa','Kaikki työvaiheet'], earlier:'Edellinen vaihe', matched:'Maksu löytyi', total:'Oston summa',
  },
  en: {
    pull:'Pull out a receipt', pullInvoice:'Pull out an invoice', close:'Close example', caption:'One document',
    receipt:['You buy office supplies and photograph the receipt in Vaavo. Your accountant checks the details and records the purchase.',
      'You paid by card the same day. Your accountant matches the payment on the bank statement to the receipt. The purchase is recorded just once.'],
    invoice:['You upload a printing invoice to Vaavo. Your accountant checks the invoice and records the purchase. Payment is still due.',
      'You paid the printer two weeks later. Your accountant matches the payment to the invoice and marks it as paid.'],
    report:'Your October report shows where your money went. Open the purchase to see the original document and the payment date.',
    next:['Match the payment','View in Vaavo','See the whole process'], earlier:'Previous step', matched:'Payment matched', total:'Purchase total',
  },
  et: {
    pull:'Tõmba kviitung välja', pullInvoice:'Tõmba arve välja', close:'Sulge näide', caption:'Dokumendi teekond',
    receipt:['Ostsid kontoritarbeid ja pildistasid kviitungi Vaavos. Raamatupidaja kontrollib andmeid ja kirjendab ostu.',
      'Maksid kaardiga samal päeval. Raamatupidaja seob pangaväljavõttel oleva makse kviitungiga. Kulu kirjendatakse üks kord.'],
    invoice:['Laadisid trükikoja arve Vaavosse. Raamatupidaja kontrollib arvet ja kirjendab ostu. Arve ootab veel tasumist.',
      'Maksid trükitöö eest kaks nädalat hiljem. Raamatupidaja seob makse arvega ja märgib selle tasutuks.'],
    report:'Oktoobri aruandest näed, millele raha kulus. Ostu juurest saad avada algdokumendi ja kontrollida maksekuupäeva.',
    next:['Seosta makse','Vaata Vaavos','Kõik tööetapid'], earlier:'Eelmine samm', matched:'Makse leitud', total:'Ostu summa',
  },
  uk: {
    pull:'Витягнути чек', pullInvoice:'Витягнути рахунок', close:'Закрити приклад', caption:'Шлях документа',
    receipt:['Ви купили канцтовари й сфотографували чек у Vaavo. Бухгалтер перевіряє деталі покупки та відображає її в обліку.',
      'Ви розрахувалися карткою в день покупки. Бухгалтер знаходить платіж у виписці й пов’язує його з чеком. Витрата врахована один раз.'],
    invoice:['Ви завантажили у Vaavo рахунок друкарні. Бухгалтер перевіряє його та відображає покупку в обліку. Рахунок ще треба оплатити.',
      'Ви оплатили друк через два тижні. Бухгалтер звіряє платіж із рахунком і позначає його оплаченим.'],
    report:'У жовтневому звіті ви бачите, куди пішли гроші. Із запису про покупку можна відкрити документ і перевірити дату оплати.',
    next:['Звірити оплату','Показати у Vaavo','Усі етапи роботи'], earlier:'На крок назад', matched:'Платіж знайдено', total:'Сума покупки',
  },
};

export const printCopy = {
  paid: 'MAKSETTU', total: 'YHTEENSÄ', card:'KORTTI', reference:'VIITE', invoiceDate:'PÄIVÄYS', sample: 'ESIMERKKI',
};

export function euros(cents:number, locale:Locale) {
  return new Intl.NumberFormat(locale, { style:'currency',currency:'EUR' }).format(cents/100);
}
