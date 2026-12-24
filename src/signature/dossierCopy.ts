import type { Locale } from '../i18n/locale';
import { agreementDate, netPay, vatDeadline, vatDue } from './officePrints';

// The payslip, the agreement and the VAT calculation in the stack. Each opens
// to a single page, unlike the purchases, whose payment is followed in steps.
type Entry = { title: string; note: string; text: string; action: string };

export const dossier = [
  { cents: netPay, date: '30.10.2026', path: '/palvelut#payroll' },
  { cents: 0, date: agreementDate, path: '/hinnasto' },
  { cents: vatDue, date: vatDeadline, path: '/palvelut#tax' },
] as const;

export const dossierCopy: Record<Locale, [Entry, Entry, Entry]> = {
  fi: [
    { title: 'Palkkalaskelma', note: 'maksetaan tilille', action: 'Palkanlaskenta',
      text: 'Ilmoitat palkan, ja kirjanpitäjä laskee verot ja maksut. Työntekijä saa laskelman, ja tiedot ilmoitetaan tulorekisteriin.' },
    { title: 'Sopimus', note: 'työ alkaa', action: 'Hinnat ja ehdot',
      text: 'Sopimuksessa lukee, mitä kirjanpitäjä tekee, milloin toimitat tositteet ja mitä palvelu maksaa.' },
    { title: 'Lokakuun ALV', note: 'viimeinen maksupäivä', action: 'Veropalvelut',
      text: 'Kirjanpitäjä tarkistaa myynnit ja ostot, laskee veron ja antaa ilmoituksen. Näet summan ja eräpäivän ajoissa.' },
  ],
  ru: [
    { title: 'Расчёт зарплаты', note: 'на руки', action: 'Расчёт зарплат',
      text: 'Вы сообщаете зарплату, бухгалтер считает налог и взносы. Работник получает листок, а данные уходят в Tulorekisteri.' },
    { title: 'Договор', note: 'начало работы', action: 'Цены и условия',
      text: 'В договоре записано, что делает бухгалтер, когда вы передаёте документы и сколько это стоит.' },
    { title: 'НДС за октябрь', note: 'срок оплаты', action: 'Услуги по налогам',
      text: 'Бухгалтер сверяет продажи и покупки, считает налог и подаёт декларацию. Вы заранее видите сумму и срок.' },
  ],
  en: [
    { title: 'Payslip', note: 'paid to the account', action: 'Payroll services',
      text: 'You tell us the salary and your accountant works out the tax and contributions. The employee gets a payslip and the Incomes Register gets the report.' },
    { title: 'Agreement', note: 'work begins', action: 'Prices and terms',
      text: 'The agreement sets out what your accountant does, when you send your documents and what it costs.' },
    { title: 'VAT for October', note: 'payment due', action: 'Tax services',
      text: 'Your accountant checks sales and purchases, calculates the VAT and files the return. You see the amount and the due date in good time.' },
  ],
  et: [
    { title: 'Palgaarvestus', note: 'kantakse kontole', action: 'Palgaarvestus',
      text: 'Sina teatad palga, raamatupidaja arvutab maksud. Töötaja saab palgalehe ja andmed lähevad Soome tuluregistrisse.' },
    { title: 'Leping', note: 'töö algab', action: 'Hinnad ja tingimused',
      text: 'Lepingus on kirjas, mida raamatupidaja teeb, millal sina dokumendid saadad ja kui palju see maksab.' },
    { title: 'Oktoobri käibemaks', note: 'maksetähtaeg', action: 'Maksuteenused',
      text: 'Raamatupidaja kontrollib müügid ja ostud, arvutab maksu ja esitab deklaratsiooni. Näed summat ja tähtaega aegsasti.' },
  ],
  uk: [
    { title: 'Розрахунок зарплати', note: 'на руки', action: 'Розрахунок зарплат',
      text: 'Ви повідомляєте зарплату, бухгалтер рахує податок і внески. Працівник отримує листок, а дані йдуть до Tulorekisteri.' },
    { title: 'Договір', note: 'початок роботи', action: 'Ціни та умови',
      text: 'У договорі записано, що робить бухгалтер, коли ви передаєте документи і скільки це коштує.' },
    { title: 'ПДВ за жовтень', note: 'строк сплати', action: 'Податкові послуги',
      text: 'Бухгалтер звіряє продажі та покупки, рахує податок і подає декларацію. Ви заздалегідь бачите суму й строк.' },
  ],
};
