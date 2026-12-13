import { en } from '../../i18n/en';
import { et } from '../../i18n/et';
import { fi } from '../../i18n/fi';
import { ru } from '../../i18n/ru';
import { uk } from '../../i18n/uk';
import { pricingLabels } from '../../i18n/world/pricing';
import type { Locale } from '../../i18n/locale';
type Translations = typeof fi;

export function guidePricing(locale: Locale) {
  const translations: Record<Locale, Translations> = { fi, ru, en, et, uk };
  const labels = pricingLabels(locale, translations[locale].pricing, 'site');
  return {
    effective: translations[locale].pricing.v3.hero.eyebrow,
    soleTrader: labels.plans.find(plan => plan.id === 'toiminimi')!,
    start: labels.plans.find(plan => plan.id === 'start')!,
    basic: labels.plans.find(plan => plan.id === 'basic')!,
    text: labels.text,
  };
}
