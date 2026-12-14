import type { Locale } from '../i18n/locale';
import { company } from '../data/pricing';

type OfficeEditorial = {
  required:string;
  invalidEmail:string;
  invite:string;
  save:string;
  highlights:string;
  ask:(title:string)=>string;
};

export const editorial: Record<Locale, OfficeEditorial> = {
  fi: {
    required:'Täytä tämä kenttä.',
    invalidEmail:'Tarkista sähköpostiosoite.',
    invite:'Kerro lyhyesti yrityksestäsi ja siitä, mikä sinua mietityttää. Tarkennetaan yksityiskohtia yhdessä.',
    save:'Tallenna yhteystiedot',
    highlights:'Mistä aloittaa?',
    ask:title=>'Hei! Haluaisin kysyä oppaasta ”' + title + '”.',
  },
  ru: {
    required:'Заполните это поле.',
    invalidEmail:'Проверьте адрес почты.',
    invite:'Начните с пары строк о вашей компании и о том, что вас волнует. Детали обсудим вместе.',
    save:'Сохранить контакт',
    highlights:'С чего начать?',
    ask:title=>'Здравствуйте! У меня вопрос по статье «' + title + '».',
  },
  en: {
    required:'Please fill in this field.',
    invalidEmail:'Check your email address.',
    invite:'Tell us a little about your business and what’s on your mind. We can work through the details together.',
    save:'Save contact',
    highlights:'Where to start',
    ask:title=>'Hello! I have a question about the guide “' + title + '”.',
  },
  et: {
    required:'Täida see väli.',
    invalidEmail:'Kontrolli e-posti aadressi.',
    invite:'Kirjuta paari sõnaga oma ettevõttest ja sellest, mis sulle muret teeb. Üksikasjad arutame koos läbi.',
    save:'Salvesta kontakt',
    highlights:'Millest alustada?',
    ask:title=>'Tere! Mul on küsimus artikli „' + title + '“ kohta.',
  },
  uk: {
    required:'Заповніть це поле.',
    invalidEmail:'Перевірте адресу пошти.',
    invite:'Напишіть кілька слів про вашу компанію і про те, що вас турбує. Деталі обговоримо разом.',
    save:'Зберегти контакт',
    highlights:'З чого почати?',
    ask:title=>'Вітаю! У мене запитання щодо статті «' + title + '».',
  },
};

// A company contact, built only from the public directory and never the form.
const escapeField = (text:string) => text.replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');
const card = [
  'BEGIN:VCARD', 'VERSION:3.0', 'N:;' + escapeField(company.name) + ';;;',
  'FN:' + escapeField(company.name), 'ORG:' + escapeField(company.name),
  'TEL;TYPE=WORK,VOICE:' + company.phone.replaceAll(' ', ''),
  'EMAIL;TYPE=WORK:' + company.email,
  'ADR;TYPE=WORK:;;' + escapeField(company.address) + ';;;;',
  'END:VCARD', '',
].join('\r\n');
export const contactCard = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(card);
