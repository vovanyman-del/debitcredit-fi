import { bookkeepingCheckPath, checkLink } from './i18n/checkLink';
import { freeInvoiceLink, freeInvoicePath } from './i18n/freeInvoiceLink';
// Per-route, per-locale SEO metadata — single source of truth for the
// pre-rendered <head> and for sitemap.xml. Pure module (no React / no DOM),
// consumed at build time by prerender.mjs via the SSR bundle (entry-server).
//
// Page titles/descriptions are derived from the existing i18n translations so
// they stay localized and in sync with the visible copy (never edited here).

import { fi } from './i18n/fi';
import { en } from './i18n/en';
import { ru } from './i18n/ru';
import { et } from './i18n/et';
import { uk } from './i18n/uk';
import { PLANS } from './data/pricingV3';
import { company, decimalAmount } from './data/pricing';
import { vaavoVideo } from './data/vaavoVideos';

import type { Locale } from './i18n/locale';
import { freeInvoice } from './data/freeInvoice';
import { plain } from './data/freeInvoice/types';
import { BRAND, SHORT_BRAND, pageMeta } from './pageMeta';

const { guideSlugs, getGuide } = await import('./data/guides');

type Translations = typeof fi;

export type { Locale } from './i18n/locale';

export const SITE = 'https://debitcredit.fi';

export const LOCALES: Locale[] = ['fi', 'en', 'ru', 'et', 'uk'];

const translations: Record<Locale, Translations> = { fi, en, ru, et, uk };

const OG_LOCALE: Record<Locale, string> = {
  fi: 'fi_FI',
  en: 'en_US',
  ru: 'ru_RU',
  et: 'et_EE',
  uk: 'uk_UA',
};

// Which self-hosted Inter subset to preload per locale (the one the LCP heading
// renders in): Latin for fi/en/et, Cyrillic for ru/uk.
const FONT_SUBSET: Record<Locale, 'latin' | 'cyrillic'> = {
  fi: 'latin',
  en: 'latin',
  et: 'latin',
  ru: 'cyrillic',
  uk: 'cyrillic',
};

// Mirrors the route table in src/App.tsx and prerender.mjs (404 excluded).
export const BASE_PATHS = [
  '/',
  '/palvelut',
  '/hinnasto',
  '/vaavo',
  '/meista',
  '/yhteystiedot',
  '/nain-toimimme',
  '/yrittajaksi',
  '/vaihda-tilitoimistoa',
  '/tietosuoja',
  '/kayttoehdot',
  bookkeepingCheckPath,
  freeInvoicePath,
  '/toiminimen-verolaskuri',
] as const;

// Guide hub + one path per article (slug shared across locales).
const GUIDE_PATHS: string[] = ['/opas', ...guideSlugs.map((s) => `/opas/${s}`)];

// Every base path that gets prerendered (× 5 locales) and listed in the sitemap.
export const ALL_PATHS: string[] = [...BASE_PATHS, ...GUIDE_PATHS];

const SITEMAP_HINTS: Record<string, { priority: string; changefreq: string }> = {
  '/opas': { priority: '0.7', changefreq: 'weekly' },
  '/': { priority: '1.0', changefreq: 'weekly' },
  [bookkeepingCheckPath]: { priority: '0.8', changefreq: 'monthly' },
  [freeInvoicePath]: { priority: '0.9', changefreq: 'monthly' },
  '/hinnasto': { priority: '0.9', changefreq: 'monthly' },
  '/toiminimen-verolaskuri': { priority: '0.8', changefreq: 'monthly' },
  '/palvelut': { priority: '0.8', changefreq: 'monthly' },
  '/yhteystiedot': { priority: '0.8', changefreq: 'monthly' },
  '/vaavo': { priority: '0.7', changefreq: 'monthly' },
  '/yrittajaksi': { priority: '0.7', changefreq: 'monthly' },
  '/meista': { priority: '0.6', changefreq: 'monthly' },
  '/vaihda-tilitoimistoa': { priority: '0.6', changefreq: 'monthly' },
  '/nain-toimimme': { priority: '0.5', changefreq: 'monthly' },
  '/tietosuoja': { priority: '0.3', changefreq: 'yearly' },
  '/kayttoehdot': { priority: '0.3', changefreq: 'yearly' },
};

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Locale-prefixed path for a base path (fi has no prefix). */
export function pathFor(locale: Locale, basePath: string): string {
  if (locale === 'fi') return basePath;
  return basePath === '/' ? `/${locale}` : `/${locale}${basePath}`;
}

/** Absolute canonical URL. */
export function urlFor(locale: Locale, basePath: string): string {
  const p = pathFor(locale, basePath);
  return `${SITE}${p === '/' ? '/' : p}`;
}

/** Split a pre-render URL ("/", "/en", "/ru/hinnasto") into locale + base path. */
export function parseUrl(url: string): { locale: Locale; basePath: string } {
  const seg = url.split('/')[1] ?? '';
  if ((LOCALES as string[]).includes(seg) && seg !== 'fi') {
    const rest = url.slice(seg.length + 1) || '/';
    return { locale: seg as Locale, basePath: rest };
  }
  return { locale: 'fi', basePath: url || '/' };
}

function postalAddress() {
  return {
    '@type': 'PostalAddress',
    streetAddress: 'Haapaniemenkatu 7–9 B, 16. krs',
    postalCode: '00530',
    addressLocality: 'Helsinki',
    addressCountry: 'FI',
  };
}

/** Clean (un-branded) localized page title, used for JSON-LD names + breadcrumbs. */
function shortTitle(t: Translations, basePath: string, locale:Locale): string {
  switch (basePath) {
    case '/palvelut':
      return t.services.title;
    case '/hinnasto':
      return t.pricing.title;
    case '/vaavo':
      return t.vaavo.title;
    case '/meista':
      return t.about.title;
    case '/nain-toimimme':
      return t.howWeWork.title;
    case '/yrittajaksi':
      return t.guide.title;
    case '/vaihda-tilitoimistoa':
      return t.switchAccountant.title;
    case '/tietosuoja':
      return t.privacy.title;
    case '/kayttoehdot':
      return t.terms.title;
    case '/opas':
      return t.guides.hubTitle;
    case bookkeepingCheckPath:
      return checkLink[locale].pageTitle;
    case freeInvoicePath:
      return freeInvoiceLink[locale].title;
    case '/toiminimen-verolaskuri':
      return t.calc.title;
    default:
      return t.meta.title;
  }
}

/** The Organization node (referenced by @id from every page's graph). */
function organizationNode(t: Translations) {
  return {
    '@type': 'Organization',
    '@id': `${SITE}/#organization`,
    name: company.name,
    url: `${SITE}/`,
    email: company.email,
    telephone: company.phone,
    taxID: company.ytunnus, // Finnish Y-tunnus
    vatID: 'FI35127028', // Y-tunnus 3512702-8 → FI + digits
    founder: { '@type': 'Person', '@id': `${SITE}/#founder`, name: company.founder, description: t.about.founder.education, sameAs: [company.social.linkedin] },
    description: t.meta.description,
    address: postalAddress(),
    logo: `${SITE}/favicon.svg`,
    image: `${SITE}/og/og-default.png`,
  };
}

/** The site-wide WebSite node (referenced by isPartOf from each page). */
function websiteNode(locale: Locale) {
  return {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: `${SITE}/`,
    name: BRAND,
    inLanguage: locale,
    publisher: { '@id': `${SITE}/#organization` },
  };
}

/** Breadcrumb: localized "Home → this page". */
function breadcrumbNode(t: Translations, locale: Locale, pageUrl: string, pageName: string) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.nav.home, item: urlFor(locale, '/') },
      { '@type': 'ListItem', position: 2, name: pageName, item: pageUrl },
    ],
  };
}

/** Page-type-specific node (Service / SoftwareApplication / …) appended to the graph. */
function typeNode(t: Translations, locale: Locale, basePath: string, pageUrl: string) {
  const provider = { '@id': `${SITE}/#organization` };
  const areaServed = { '@type': 'Country', name: 'Finland' };

  switch (basePath) {
    case '/palvelut': {
      const cats = [
        t.services.bookkeeping,
        t.services.tax,
        t.services.payroll,
        t.services.formation,
        t.services.consulting,
      ];
      return {
        '@type': 'Service',
        '@id': `${pageUrl}#service`,
        serviceType: 'Accounting',
        name: t.services.title,
        description: t.services.subtitle,
        provider,
        areaServed,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: t.services.title,
          itemListElement: cats.map((c) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: c.title },
          })),
        },
      };
    }
    case '/nain-toimimme':
      return {
        '@type': 'Service',
        '@id': `${pageUrl}#service`,
        serviceType: t.services.bookkeeping.title,
        name: t.howWeWork.title,
        description: t.howWeWork.subtitle,
        provider,
        areaServed,
      };
    case '/hinnasto': {
      const offers = PLANS.map((p) => ({
          '@type': 'Offer',
          name: t.pricing.v3.plans[p.id].name,
          description: t.pricing.v3.plans[p.id].forWhom,
          price: decimalAmount(p.priceCents),
          priceCurrency: 'EUR',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: decimalAmount(p.priceCents),
            priceCurrency: 'EUR',
            unitCode: 'MON', // per month (UN/CEFACT)
            valueAddedTaxIncluded: false,
          },
        }));
      return {
        '@type': 'Service',
        '@id': `${pageUrl}#service`,
        serviceType: 'Accounting',
        name: t.pricing.title,
        description: t.pricing.subtitle,
        provider,
        areaServed,
        offers,
      };
    }
    case '/vaavo':
      return {
        '@type': 'SoftwareApplication',
        '@id': `${pageUrl}#software`,
        name: 'Vaavo',
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web, iOS, Android',
        installUrl: ['https://apps.apple.com/fi/app/vaavo/id6761450083', 'https://play.google.com/store/apps/details?id=fi.vaavo.app'],
        description: t.vaavo.subtitle, // client access is included in our bookkeeping service
        featureList: Object.values(t.vaavo.features).map((feature) => `${feature.title}: ${feature.desc}`),
        url: pageUrl,
        inLanguage: locale,
        publisher: { '@id': `${SITE}/#organization` },
      };
    case freeInvoicePath:
      return {
        '@type': 'WebApplication',
        '@id': `${pageUrl}#app`,
        name: freeInvoiceLink[locale].title,
        description: freeInvoiceLink[locale].description,
        url: pageUrl,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        inLanguage: locale,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        publisher: { '@id': `${SITE}/#organization` },
      };
    default:
      return null;
  }
}

function faqNode(pageUrl: string, faq: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/** Per-page JSON-LD. Home + contact keep the Organization + LocalBusiness graph. */
function jsonLd(locale: Locale, basePath: string): string {
  const t = translations[locale];

  if (basePath === '/' || basePath === '/yhteystiedot') {
    const localBusiness = {
      '@type': ['LocalBusiness', 'AccountingService'],
      '@id': `${SITE}/#localbusiness`,
      name: company.name,
      url: `${SITE}/`,
      image: `${SITE}/og/og-default.png`,
      logo: `${SITE}/favicon.svg`,
      email: company.email,
      telephone: company.phone,
      priceRange: '€€',
      address: postalAddress(),
      areaServed: { '@type': 'Country', name: 'Finland' },
      openingHours: 'Mo-Fr 09:00-17:00',
      parentOrganization: { '@id': `${SITE}/#organization` },
    };
    return serializeLd([organizationNode(t), localBusiness]);
  }

  // Guide article: Article + FAQPage + BreadcrumbList (Home → Oppaat → Article).
  if (basePath.startsWith('/opas/')) {
    const guide = getGuide(basePath.slice('/opas/'.length));
    if (guide) {
      const c = guide.content[locale];
      const pageUrl = urlFor(locale, basePath);
      const article = {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        headline: c.title,
        description: c.description,
        inLanguage: locale,
        datePublished: guide.datePublished,
        dateModified: guide.dateModified,
        author: { '@id': `${SITE}/#organization` },
        publisher: { '@id': `${SITE}/#organization` },
        image: `${SITE}/og/og-default.png`,
        isPartOf: { '@id': `${SITE}/#website` },
        mainEntityOfPage: pageUrl,
      };
      const breadcrumb = {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.nav.home, item: urlFor(locale, '/') },
          { '@type': 'ListItem', position: 2, name: t.guides.hubTitle, item: urlFor(locale, '/opas') },
          { '@type': 'ListItem', position: 3, name: c.title, item: pageUrl },
        ],
      };
      const graph: unknown[] = [article, breadcrumb, websiteNode(locale), organizationNode(t)];
      if (c.faq.length) {
        graph.push(faqNode(pageUrl, c.faq));
      }
      return serializeLd(graph);
    }
  }

  const pageUrl = urlFor(locale, basePath);
  const name = shortTitle(t, basePath, locale);
  const { description } = pageMeta(t, basePath, locale);

  // /meista is an AboutPage; everything else is a generic WebPage.
  const isAbout = basePath === '/meista';
  const pageNode: Record<string, unknown> = {
    '@type': isAbout ? 'AboutPage' : 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name,
    description,
    inLanguage: locale,
    isPartOf: { '@id': `${SITE}/#website` },
    breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
    publisher: { '@id': `${SITE}/#organization` },
  };
  if (isAbout) pageNode.mainEntity = { '@id': `${SITE}/#organization` };

  const graph: unknown[] = [
    pageNode,
    breadcrumbNode(t, locale, pageUrl, name),
    websiteNode(locale),
    organizationNode(t),
  ];

  const extra = typeNode(t, locale, basePath, pageUrl);
  if (extra) graph.push(extra);
  if (basePath === freeInvoicePath) graph.push(faqNode(pageUrl, freeInvoice[locale].faq.map(({ q, a }) => ({ q, a: plain(a) }))));
  if (basePath === '/vaavo') graph.push(vaavoVideoNode(t, locale, pageUrl));

  return serializeLd(graph);
}

/** The introduction film at the top of /vaavo, in the page language. */
function vaavoVideoNode(t: Translations, locale: Locale, pageUrl: string) {
  const film = vaavoVideo(locale, 'main');
  return {
    '@type': 'VideoObject',
    '@id': `${pageUrl}#video`,
    name: `${t.vaavo.video.title.replace(/\.$/, '')} — Vaavo`,
    description: t.vaavo.video.intro,
    thumbnailUrl: `${SITE}${film.poster}`,
    contentUrl: `${SITE}${film.src}`,
    uploadDate: '2026-10-06T15:26:00+03:00',
    duration: `PT${Math.floor(film.seconds / 60)}M${film.seconds % 60}S`,
    inLanguage: locale,
    publisher: { '@id': `${SITE}/#organization` },
  };
}

/** Wrap a JSON-LD @graph in a <script>, escaping "<" so it can't break out. */
function serializeLd(graph: unknown[]): string {
  const doc = { '@context': 'https://schema.org', '@graph': graph };
  const json = JSON.stringify(doc).replace(/</g, '\\u003c');
  return `    <script type="application/ld+json">${json}</script>`;
}

export interface HeadData {
  lang: Locale;
  title: string; // HTML-escaped, ready for <title>…</title>
  description: string; // HTML-escaped, ready for content="…"
  head: string; // canonical + hreflang + OG/Twitter + JSON-LD block
}

/** Everything needed to build a route's <head>, keyed by pre-render URL. */
export function getHead(url: string): HeadData {
  const { locale, basePath } = parseUrl(url);
  const t = translations[locale];
  const { title, description } = pageMeta(t, basePath, locale);
  const canonical = urlFor(locale, basePath);

  const alternates = LOCALES.map(
    (l) => `    <link rel="alternate" hreflang="${l}" href="${urlFor(l, basePath)}" />`,
  );
  alternates.push(
    `    <link rel="alternate" hreflang="x-default" href="${urlFor('fi', basePath)}" />`,
  );

  const block = [
    `    <link rel="preload" href="/fonts/inter-${FONT_SUBSET[locale]}.woff2" as="font" type="font/woff2" crossorigin />`,
    `    <link rel="canonical" href="${canonical}" />`,
    `    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    ...alternates,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:url" content="${canonical}" />`,
    `    <meta property="og:title" content="${esc(title)}" />`,
    `    <meta property="og:description" content="${esc(description)}" />`,
    `    <meta property="og:image" content="${SITE}/og/og-default.png" />`,
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="630" />`,
    `    <meta property="og:image:alt" content="${esc(BRAND)}" />`,
    `    <meta property="og:locale" content="${OG_LOCALE[locale]}" />`,
    `    <meta property="og:site_name" content="${BRAND}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${esc(title)}" />`,
    `    <meta name="twitter:description" content="${esc(description)}" />`,
    `    <meta name="twitter:image" content="${SITE}/og/og-default.png" />`,
  ];

  const ld = jsonLd(locale, basePath);
  if (ld) block.push(ld);

  return { lang: locale, title: esc(title), description: esc(description), head: block.join('\n') };
}

/** Head for the static 404.html (served by the host for unknown URLs): noindex,
 *  no canonical/hreflang. */
export function get404Head(): HeadData {
  const t = translations.fi;
  const title = `404 — ${t.common.notFoundTitle} | ${SHORT_BRAND}`;
  const head = `    <meta name="robots" content="noindex, follow" />`;
  return { lang: 'fi', title: esc(title), description: esc(t.common.notFoundDesc), head };
}

/**
 * Full sitemap.xml: one <url> per localized URL (55) with hreflang + x-default.
 * `lastmod` (YYYY-MM-DD, the build/deploy date) is stamped on every URL.
 */
export function buildSitemap(lastmod?: string): string {
  const urls: string[] = [];
  for (const locale of LOCALES) {
    for (const basePath of ALL_PATHS) {
      const hint = SITEMAP_HINTS[basePath] ?? { priority: '0.6', changefreq: 'monthly' };
      const alts = LOCALES.map(
        (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlFor(l, basePath)}"/>`,
      );
      alts.push(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor('fi', basePath)}"/>`,
      );
      urls.push(
        `  <url>\n` +
          `    <loc>${urlFor(locale, basePath)}</loc>\n` +
          `${alts.join('\n')}\n` +
          (lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : '') +
          `    <changefreq>${hint.changefreq}</changefreq>\n` +
          `    <priority>${hint.priority}</priority>\n` +
          `  </url>`,
      );
    }
  }
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${urls.join('\n')}\n` +
    `</urlset>\n`
  );
}
