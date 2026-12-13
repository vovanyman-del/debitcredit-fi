import type { Locale, Translations } from '../i18n/context';
import { fill } from '../i18n/format';
import { giftTexts } from '../i18n/world/gift';
import { pricingLabels } from '../i18n/world/pricing';
import { priceCopy } from '../signature/priceCopy';
import { parseSelection, selectionPriceCents } from './signup';

const contactCopy = {
  fi: {
    check: 'Keskustellaan tarkistuksen tuloksista',
    checkText: 'Haluaisin käydä kirjanpidon tarkistuksen tulokset läpi kirjanpitäjän kanssa.',
    gift: 'Haluaisin kuulla lisää uuden asiakkaan maksuttomasta ensimmäisestä kuukaudesta.',
  },
  ru: {
    check: 'Обсудить результат проверки',
    checkText: 'Хочу обсудить с бухгалтером результат проверки бухгалтерии.',
    gift: 'Хочу узнать, как получить первый месяц обслуживания бесплатно.',
  },
  en: {
    check: 'Discuss the check results',
    checkText: 'I would like to discuss the results of my bookkeeping check with an accountant.',
    gift: 'I would like to find out how to get my first month of bookkeeping for free.',
  },
  et: {
    check: 'Arutame kontrolli tulemusi',
    checkText: 'Soovin arutada raamatupidamise kontrolli tulemusi raamatupidajaga.',
    gift: 'Soovin teada, kuidas saada esimene teenusekuu tasuta.',
  },
  uk: {
    check: 'Обговорити результат перевірки',
    checkText: 'Хочу обговорити з бухгалтером результат перевірки бухгалтерії.',
    gift: 'Хочу дізнатися, як отримати перший місяць обслуговування безплатно.',
  },
} satisfies Record<Locale, { check: string; checkText: string; gift: string }>;

// Keep the originating route separate from the optional, self-reported referral.
// An accounting check passes no file contents, filenames or findings.
export function contactDraft(search: string, locale: Locale, t: Translations) {
  const selection = parseSelection(search);
  const requested = new URLSearchParams(search).get('source');
  const copy = contactCopy[locale];
  const note = priceCopy[locale];
  if (selection) {
    const labels = pricingLabels(locale, t.pricing, 'site');
    const start = selection.plan === 'custom' ? null : labels.start(selection);
    const form = t.pricing.v3.start;
    const total = selectionPriceCents(selection);
    const price = total === null ? t.pricing.v3.quick.onRequest : labels.money(total);
    const summary = start?.message ?? [
      note.enquiry,
      fill(form.msgForm, { form: selection.form === 'tmi' ? form.formTmi : form.formOy }),
      fill(form.msgVolume, { docs: selection.docs!, payslips: selection.payslips! }),
    ].join(' ');
    return {
      selection,
      source: 'hinnasto',
      title: start?.title ?? t.pricing.v3.calculator.quoteCta,
      draft: [summary, selection.irregularPayroll ? note.irregular : '', note.estimate + ' · ' + price].filter(Boolean).join('\n'),
    };
  }
  if (requested === 'gift' || requested === 'joulu') {
    return { source: 'gift', title: giftTexts[locale].source, draft: copy.gift };
  }
  if (requested === 'tarkistus') {
    return { source: 'tarkistus', title: copy.check, draft: copy.checkText };
  }
  if (requested === 'hinnasto') {
    return { source: 'hinnasto', title: t.pricing.v3.custom.cta, draft: note.enquiry };
  }
  return null;
}
