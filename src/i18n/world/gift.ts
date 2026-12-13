import type { Locale } from '../context';

type GiftText = {
  offer: string;
  details: string;
  title: string;
  terms: string;
  contact: string;
  close: string;
  source: string;
};

export const giftTexts: Record<Locale, GiftText> = {
  fi: {
    offer: 'Uusille asiakkaille ensimmäinen palvelukuukausi maksutta.',
    details: 'Ehdot',
    title: 'Ensimmäinen palvelukuukausi maksutta',
    terms: 'Ensimmäinen palvelukuukausi on maksuton uusille asiakkaille, jotka tekevät sopimuksen viimeistään 31.1.2027. Etu koskee kaikkia palvelupaketteja, eikä sitä voi yhdistää 100 €:n suosittelualennukseen.',
    contact: 'Ota yhteyttä',
    close: 'Sulje',
    source: 'Yhteydenotto uuden asiakkaan edusta',
  },
  ru: {
    offer: 'Новым клиентам — первый месяц обслуживания бесплатно.',
    details: 'Условия',
    title: 'Первый месяц обслуживания бесплатно',
    terms: 'Первый месяц обслуживания бесплатно для новых клиентов, заключивших договор до 31.01.2027 включительно. Предложение действует на любой пакет и не суммируется со скидкой 100 € за рекомендацию.',
    contact: 'Связаться с нами',
    close: 'Закрыть',
    source: 'Заявка по акции для новых клиентов',
  },
  en: {
    offer: 'New clients get their first month of service free.',
    details: 'Terms',
    title: 'First month of service free',
    terms: 'The first month of service is free for new clients who sign a contract by 31 January 2027. The offer applies to any package and cannot be combined with the €100 referral discount.',
    contact: 'Contact us',
    close: 'Close',
    source: 'Enquiry about the new client offer',
  },
  et: {
    offer: 'Uutele klientidele on esimene teeninduskuu tasuta.',
    details: 'Tingimused',
    title: 'Esimene teeninduskuu tasuta',
    terms: 'Esimene teeninduskuu on tasuta uutele klientidele, kes sõlmivad lepingu hiljemalt 31.01.2027. Pakkumine kehtib kõigile pakettidele ja seda ei saa kombineerida 100 € soovitussoodustusega.',
    contact: 'Võta ühendust',
    close: 'Sulge',
    source: 'Päring uue kliendi pakkumise kohta',
  },
  uk: {
    offer: 'Новим клієнтам — перший місяць обслуговування безплатно.',
    details: 'Умови',
    title: 'Перший місяць обслуговування безплатно',
    terms: 'Перший місяць обслуговування безплатний для нових клієнтів, які укладуть договір до 31.01.2027 включно. Пропозиція діє на будь-який пакет і не поєднується зі знижкою 100 € за рекомендацію.',
    contact: 'Зв’язатися з нами',
    close: 'Закрити',
    source: 'Заявка щодо акції для нових клієнтів',
  },
};
