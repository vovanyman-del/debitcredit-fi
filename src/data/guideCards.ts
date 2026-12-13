import type { Locale } from '../i18n/locale';
import type { GuideContent } from './guides/types';

interface GuideCard {
  slug: string;
  content: Record<Locale, Pick<GuideContent, 'title' | 'description'>>;
  related: string[];
}

// Injected by vite.config.ts for both browser and server.
declare const __GUIDE_CARDS__: GuideCard[];
export const guides = __GUIDE_CARDS__;
export const getGuide = (slug: string) => guides.find((guide) => guide.slug === slug);

export function relatedGuides(slug: string) {
  return getGuide(slug)?.related.map((id) => getGuide(id)!) ?? [];
}
