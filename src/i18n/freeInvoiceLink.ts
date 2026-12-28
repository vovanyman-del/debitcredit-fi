import type { Locale } from './locale';

export const freeInvoicePath = '/ilmainen-lasku';

// Travels with the header, the footer and the home page. The page text is in data/freeInvoice.
export const freeInvoiceLink: Record<Locale, {
  short: string; metaTitle: string; description: string; title: string; intro: string;
  homeTitle: string; homeText: string; action: string;
}> = {
  fi: {
    short: 'Tee lasku ilmaiseksi',
    metaTitle: 'Tee lasku ilmaiseksi: laskupohja verkossa',
    description: 'Täytä tiedot ja lataa lasku PDF-tiedostona suomeksi tai englanniksi. Lomake laskee ALV:n. Ilmainen, ei rekisteröitymistä. Lue myös, mitä laskussa pitää olla.',
    title: 'Tee lasku ilmaiseksi',
    intro: 'Täytä tiedot ja lataa valmis lasku PDF-tiedostona suomeksi tai englanniksi. Lomake laskee ALV:n. Et tarvitse tunnuksia.',
    homeTitle: 'Tarvitsetko laskun asiakkaalle?',
    homeText: 'Tee se täällä ilmaiseksi ja lataa PDF. Et tarvitse tunnuksia.',
    action: 'Tee lasku',
  },
  ru: {
    short: 'Счёт бесплатно',
    metaTitle: 'Выставить счёт в Финляндии бесплатно, на русском',
    description: 'Пишете по-русски, скачиваете готовый счёт на финском или английском. НДС посчитается сам. Бесплатно и без регистрации. Ниже — что обязательно указать в счёте.',
    title: 'Сделать счёт на финском бесплатно',
    intro: 'Пишите по-русски: программа переведёт строки и посчитает НДС. Готовый PDF скачаете сразу, без регистрации.',
    homeTitle: 'Нужно выставить счёт заказчику?',
    homeText: 'Сделайте его здесь бесплатно: пишете по-русски, получаете PDF на финском. Без регистрации.',
    action: 'Сделать счёт',
  },
  en: {
    short: 'Free invoice',
    metaTitle: 'Free invoice maker for Finland, no sign-up',
    description: 'Fill in the form in English and download a PDF invoice in Finnish or English. VAT is worked out for you. Free, no account. Plus what a Finnish invoice must include.',
    title: 'Make a Finnish invoice for free',
    intro: 'Type in English: the form translates the lines and works out the VAT. Download the PDF straight away, no account needed.',
    homeTitle: 'Need to invoice a customer?',
    homeText: 'Make the invoice here for free. Type in English and get a PDF in Finnish or English. No account needed.',
    action: 'Make an invoice',
  },
  et: {
    short: 'Tasuta arve',
    metaTitle: 'Tasuta arve Soome kliendile, eesti keeles',
    description: 'Kirjuta eesti keeles ja laadi alla valmis arve soome või inglise keeles. Käibemaks arvutatakse ise. Tasuta ja kontota. Loe ka, mis peab Soome arvel olema.',
    title: 'Tee soomekeelne arve tasuta',
    intro: 'Kirjuta eesti keeles: programm tõlgib read ja arvutab käibemaksu. Valmis PDF-i saad kohe alla laadida, kontot pole vaja.',
    homeTitle: 'Kas on vaja kliendile arve esitada?',
    homeText: 'Tee see siin tasuta: kirjutad eesti keeles, saad PDF-i soome keeles. Kontot pole vaja.',
    action: 'Tee arve',
  },
  uk: {
    short: 'Рахунок безкоштовно',
    metaTitle: 'Рахунок у Фінляндії безкоштовно, українською',
    description: 'Пишете українською, завантажуєте готовий рахунок фінською або англійською. ПДВ порахується сам. Безкоштовно й без реєстрації. Нижче — що має бути в рахунку.',
    title: 'Зробити рахунок фінською безкоштовно',
    intro: 'Пишіть українською: програма перекладе рядки й порахує ПДВ. Готовий PDF завантажите одразу, без реєстрації.',
    homeTitle: 'Треба виставити рахунок замовнику?',
    homeText: 'Зробіть його тут безкоштовно: пишете українською, отримуєте PDF фінською. Без реєстрації.',
    action: 'Зробити рахунок',
  },
};
