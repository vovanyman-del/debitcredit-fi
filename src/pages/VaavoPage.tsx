import { Arrow } from './InsideDetails';
import { copy as studioCopy } from '../signature/copy';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { euros } from '../i18n/format';
import PageHeader from '../components/PageHeader';
import VaavoDemo from '../components/VaavoDemo';
import { portalCopy } from '../signature/portalCopy';
import PortalFilms from '../signature/portalFilms';
import PortalTrend from '../signature/portalTrend';
import '../signature/portal.css';
import CtaBand from '../components/CtaBand';

const featureIcons: Record<string, ReactNode> = {
  sales: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 3H5a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2v-7M8 7h4M8 11h3M8 15h5M15 5h7m-3-3 3 3-3 3"
      />
    </svg>
  ),
  incoming: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3v10m-4-4 4 4 4-4M5 9l-2 8v4h18v-4l-2-8M3 17h5l2 2h4l2-2h5"
      />
    </svg>
  ),
  mileage: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 4h10a4 4 0 010 8H9a4 4 0 000 8h10M5 2v4m14 12v4" />
    </svg>
  ),
  ai: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  ),
  bank: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10l9-5 9 5M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18" />
    </svg>
  ),
  files: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
      />
    </svg>
  ),
  messages: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a8 8 0 01-11.6 7.1L4 20l.9-5.4A8 8 0 1121 12z" />
    </svg>
  ),
  analytics: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  ),
  aiHelper: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.2 9c.5-1.2 2-2 3.8-2 2.2 0 4 1.3 4 3 0 1.4-1.3 2.6-3 2.9-.5.1-1 .5-1 1.1m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
};

export default function VaavoPage() {
  const { t, locale, localePath } = useI18n();
  const productUrl = `https://vaavo.fi/${locale === 'fi' ? '' : `${locale}/`}`;
  const inv = t.home.invisible;
  const features = Object.entries(t.vaavo.features) as [string, { title: string; desc: string }][];
  const wf = t.vaavo.workforce;

  return (
    <div className="inside portal-page">
      <PageHeader eyebrow={t.vaavo.free} title={t.vaavo.title} subtitle={t.vaavo.subtitle}>
        <div className="portal-start">
          <Link to="#tour" className="pill light">
            {portalCopy[locale].tour}
            <Arrow />
          </Link>
          <Link to="#video" className="inside-link">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M3 2 14 8 3 14Z" />
            </svg>
            {t.vaavo.video.mainLabel}
          </Link>
        </div>
      </PageHeader>

      <VaavoDemo key={'tour-' + locale} />
      <PortalFilms key={'films-' + locale} />

      <section className="wrap portal-features" aria-labelledby="vaavo-features">
        <h2 className="portal-heading" id="vaavo-features">
          {t.vaavo.featuresTitle}
        </h2>
        <div className="portal-grid">
          {features.map(([key, feat], index) => (
            <div key={key}>
              <div aria-hidden="true" className="portal-symbol">
                {featureIcons[key]}
                <span>{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3>{feat.title}</h3>
              <p>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Vaavo sample report */}
      <section className="portal-report">
        <div className="wrap">
          <div>
            <p className="kicker">{inv.eyebrow}</p>
            <h2 className="portal-heading">{inv.title}</h2>
            <p className="mt-4 text-lg text-white/70 leading-relaxed">{inv.lead}</p>
            <ul className="mt-8 space-y-5">
              {[inv.bank, t.vaavo.features.sales, inv.language].map((it, i) => (
                <li key={i} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/5 text-brand-400 flex items-center justify-center shrink-0">
                    {[featureIcons.bank, featureIcons.sales, featureIcons.messages][i]}
                  </div>
                  <div>
                    <div className="font-semibold">{it.title}</div>
                    <div className="text-sm text-white/60 mt-0.5">{it.desc}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="pr-sheet">
            <div className="pr-top">
              <span className="font-semibold text-white">{inv.panelTitle}</span>
              <span className="pr-example">{studioCopy[locale].demo}</span>
            </div>
            <PortalTrend />
            <div className="pr-stats">
              {[
                [euros(48920, locale), t.home.heroCard.turnover],
                [euros(1245, locale), t.home.heroCard.vat],
                [euros(12840, locale), t.home.heroCard.result],
              ].map(([v, l], i) => (
                <div key={i} className="pr-stat">
                  <div className="pr-label">{l}</div>
                  <div className="pr-value">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap portal-apps">
        <div className="portal-developer">
          <h2 className="portal-subheading">{t.vaavo.techTitle}</h2>
          <p className="mt-4">{t.vaavo.techHighlight}</p>
          <a href={productUrl} className="mt-6 inside-link">
            {t.vaavo.productLink} <Arrow outward />
          </a>
        </div>
        <div className="portal-download">
          <h2 className="portal-subheading">{t.vaavo.apps.title}</h2>
          <p className="mt-4">{t.vaavo.apps.description}</p>
          {/* The stores' own badges, unaltered. Apple has none in Ukrainian and does not allow one to be drawn. */}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="https://apps.apple.com/fi/app/vaavo/id6761450083" className="store-badge">
              <img src={'/images/badges/app-store-' + (locale === 'uk' ? 'en' : locale) + '.svg'} alt={t.vaavo.apps.appStore} height="48" loading="lazy" />
            </a>
            <a href="https://play.google.com/store/apps/details?id=fi.vaavo.app" className="store-badge">
              <img src={'/images/badges/google-play-' + locale + '.webp'} alt={t.vaavo.apps.googlePlay} height="48" loading="lazy" />
            </a>
          </div>
        </div>
      </section>

      <section id="workforce" className="portal-work" aria-labelledby="vaavo-workforce">
        <div className="wrap">
          <div>
            <p className="kicker">{wf.eyebrow}</p>
            <h2 id="vaavo-workforce" className="portal-subheading">
              {wf.title}
            </h2>
            <p className="mt-4 max-w-3xl text-ink-700/80 leading-relaxed">{wf.body}</p>
            <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
              {wf.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-ink-700/80">
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5 text-brand-500 mt-0.5 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="portal-price">
              <p className="text-lg font-bold text-ink-900">{wf.price.line}</p>
              <p className="mt-2 font-semibold text-ink-900">{wf.price.first}</p>
              <p className="mt-1 text-sm text-ink-700/80 leading-relaxed">{wf.price.usage}</p>
              <p className="mt-1 text-sm text-ink-700/80 leading-relaxed">{wf.price.yearly}</p>
              <p className="mt-3 text-xs text-ink-700/70">{wf.price.vat}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="https://vaavo-workforce-pilot.vercel.app/product.html" className="inside-pill">
                {wf.more}
                <Arrow outward />
              </a>
              <Link to={localePath('/yhteystiedot')} className="inside-link px-2 py-3">
                {wf.contact}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap portal-faq" aria-labelledby="vaavo-faq">
        <h2 className="portal-heading" id="vaavo-faq">
          {t.guides.faqTitle}
        </h2>
        <div>
          {t.vaavo.faq.map(({ q, a }, index) => (
            <details key={q} open={index === 0}>
              <summary>
                {q}
                <span aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
