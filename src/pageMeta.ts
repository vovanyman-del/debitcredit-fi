import { bookkeepingCheckPath, checkLink } from './i18n/checkLink';
import { freeInvoiceLink, freeInvoicePath } from './i18n/freeInvoiceLink';
// Shared between prerender and client navigation. Keep full article bodies in SSR.
import type { Locale, Translations } from './i18n/context';
import { getGuide } from './data/guideCards';

export const BRAND = 'Tilitoimisto Debit Credit';
export const SHORT_BRAND = 'Debit Credit';
// Keep titles from truncating in SERPs (~60 chars): use the full brand when it
// fits, otherwise the short brand. Avoids over-long localized (RU/UK) titles.
const withBrand = (title: string) => {
  const full = `${title} | ${BRAND}`;
  return full.length <= 60 ? full : `${title} | ${SHORT_BRAND}`;
};

// Dedicated, SEO-length (~120-160 char) meta descriptions for pages whose
// visible subtitle is too short or duplicated. Overrides the subtitle-derived
// description in pageMeta() for these routes only.
const SEO_DESC: Record<Locale, Partial<Record<string, string>>> = {
  fi: {
    '/yhteystiedot': 'Ota yhteyttä Debit Creditiin. Kirjanpitäjämme palvelevat suomeksi ja venäjäksi, Vaavo-portaali viidellä kielellä. Puhelin, sähköposti ja WhatsApp.',
    '/yrittajaksi': 'Yrittäjäksi Suomessa: kattava opas yritysmuodon valintaan, rekisteröintiin, verotukseen ja kirjanpitoon. Käytännön askeleet ja yleisimmät virheet.',
    '/vaihda-tilitoimistoa': 'Tilitoimiston vaihtaminen on helppoa: hoidamme irtisanomisen ja aineiston siirron edelliseltä kirjanpitäjältä. Kirjanpitosi jatkuu keskeytyksettä.',
    '/tietosuoja': 'Tietosuojaseloste: miten tilitoimisto Debit Credit kerää, käyttää ja suojaa henkilötietojasi GDPR:n mukaisesti. Oikeutesi ja yhteystiedot.',
    '/kayttoehdot': 'Käyttöehdot: tilitoimisto Debit Creditin palveluiden ja Vaavo-alustan käytön ehdot, vastuut ja sopimusehdot selkeästi esitettyinä.',
  },
  ru: {
    '/yhteystiedot': 'Свяжитесь с Debit Credit: бухгалтеры общаются на русском и финском, портал Vaavo работает на пяти языках. Телефон, электронная почта и WhatsApp.',
    '/yrittajaksi': 'Стать предпринимателем в Финляндии: подробный гид по выбору формы бизнеса, регистрации, налогам и бухгалтерии. Практические шаги и частые ошибки.',
    '/vaihda-tilitoimistoa': 'Сменить бухгалтерию легко: сами оформим расторжение и перенос данных от прежнего бухгалтера. Ваш учёт продолжится без перерывов.',
    '/tietosuoja': 'Политика конфиденциальности: как бухгалтерия Debit Credit собирает, использует и защищает ваши персональные данные согласно GDPR. Ваши права и контакты.',
    '/kayttoehdot': 'Условия использования: правила пользования услугами бухгалтерии Debit Credit и платформой Vaavo, ответственность и договорные условия.',
  },
  en: {
    '/yhteystiedot': 'Contact Debit Credit. Our accountants speak Finnish and Russian; the Vaavo portal supports five languages. Get in touch by phone, email or WhatsApp.',
    '/yrittajaksi': 'Becoming an entrepreneur in Finland: a complete guide to choosing a company form, registration, taxation and bookkeeping. Practical steps and common mistakes.',
    '/vaihda-tilitoimistoa': 'Switching accounting firms is easy: we handle the termination and data transfer from your previous accountant. Your bookkeeping continues without interruption.',
    '/tietosuoja': 'Privacy policy: how accounting firm Debit Credit collects, uses and protects your personal data under the GDPR. Your rights and contact details.',
    '/kayttoehdot': 'Terms of service: the conditions for using accounting firm Debit Credit’s services and the Vaavo platform, responsibilities and contractual terms.',
  },
  et: {
    '/yhteystiedot': 'Võta ühendust Debit Creditiga. Raamatupidajad suhtlevad soome ja vene keeles, Vaavo portaal töötab viies keeles. Telefon, e-post ja WhatsApp.',
    '/yrittajaksi': 'Ettevõtjaks Soomes: põhjalik juhend ettevõtlusvormi valimisest, registreerimisest, maksudest ja raamatupidamisest. Praktilised sammud ja levinud vead.',
    '/vaihda-tilitoimistoa': 'Raamatupidaja vahetamine on lihtne: korraldame lepingu lõpetamise ja andmete ülekande eelmiselt raamatupidajalt. Raamatupidamine jätkub katkestusteta.',
    '/tietosuoja': 'Privaatsuspoliitika: kuidas raamatupidamisbüroo Debit Credit kogub, kasutab ja kaitseb sinu isikuandmeid vastavalt GDPR-ile. Sinu õigused ja kontaktid.',
    '/kayttoehdot': 'Kasutustingimused: Debit Crediti teenuste ja Vaavo platvormi kasutamise tingimused, vastutus ja lepingutingimused selgelt esitatuna.',
  },
  uk: {
    '/yhteystiedot': 'Зв’яжіться з Debit Credit: бухгалтери спілкуються фінською та російською, портал Vaavo працює п’ятьма мовами. Телефон, електронна пошта та WhatsApp.',
    '/yrittajaksi': 'Стати підприємцем у Фінляндії: повний гід з вибору форми бізнесу, реєстрації, податків і бухгалтерії. Практичні кроки та типові помилки.',
    '/vaihda-tilitoimistoa': 'Змінити бухгалтерію легко: самі оформимо розірвання договору та перенесення даних від попереднього бухгалтера. Ваш облік триватиме без перерв.',
    '/tietosuoja': 'Політика конфіденційності: як бухгалтерія Debit Credit збирає, використовує та захищає ваші персональні дані згідно з GDPR. Ваші права та контакти.',
    '/kayttoehdot': 'Умови використання: правила користування послугами бухгалтерії Debit Credit і платформою Vaavo, відповідальність і договірні умови.',
  },
};

/** Page-specific title + description, derived from localized i18n copy. */
export function pageMeta(t: Translations, basePath: string, locale: Locale): { title: string; description: string } {
  // Guides hub + articles (dynamic slug — handled before the static switch).
  if (basePath === '/opas') {
    return { title: withBrand(t.guides.hubTitle), description: t.guides.hubSubtitle };
  }
  if (basePath.startsWith('/opas/')) {
    const guide = getGuide(basePath.slice('/opas/'.length));
    if (guide) {
      const c = guide.content[locale];
      return { title: withBrand(c.title), description: c.description };
    }
  }
  // Dedicated SEO description wins over the (sometimes short/duplicate) subtitle.
  const desc = (fallback: string) => SEO_DESC[locale][basePath] ?? fallback;
  switch (basePath) {
    case '/':
      return { title: t.meta.title, description: t.meta.description };
    case '/palvelut':
      return { title: withBrand(t.services.title), description: desc(t.services.subtitle) };
    case '/hinnasto':
      return { title: withBrand(t.pricing.title), description: desc(t.pricing.subtitle) };
    case '/vaavo':
      return { title: withBrand(t.vaavo.title), description: desc(t.vaavo.subtitle) };
    case '/meista':
      return { title: withBrand(t.about.title), description: desc(t.about.subtitle) };
    case '/yhteystiedot':
      return { title: withBrand(t.contact.title), description: desc(t.contact.subtitle) };
    case '/nain-toimimme':
      return { title: withBrand(t.howWeWork.title), description: desc(t.howWeWork.subtitle) };
    case '/yrittajaksi':
      return { title: withBrand(t.guide.title), description: desc(t.guide.subtitle) };
    case '/vaihda-tilitoimistoa':
      return { title: withBrand(t.switchAccountant.title), description: desc(t.switchAccountant.subtitle) };
    case '/tietosuoja':
      return { title: withBrand(t.privacy.title), description: desc(t.meta.description) };
    case '/kayttoehdot':
      return { title: withBrand(t.terms.title), description: desc(t.meta.description) };
    case bookkeepingCheckPath:
      return { title: withBrand(checkLink[locale].pageTitle), description: checkLink[locale].description };
    case freeInvoicePath:
      return { title: withBrand(freeInvoiceLink[locale].metaTitle), description: freeInvoiceLink[locale].description };
    case '/toiminimen-verolaskuri':
      return { title: withBrand(t.calc.title), description: t.calc.metaDescription };
    default:
      return { title: t.meta.title, description: t.meta.description };
  }
}
