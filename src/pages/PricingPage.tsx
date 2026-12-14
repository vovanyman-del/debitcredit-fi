import { useContext, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import type { additionalServices } from '../data/pricing';
import {
  EXTRA_DOC_TIERS, TOIMINIMI_EXTRA_DOC_CENTS, PAYROLL_CENTS, START_PAYROLL_CENTS,
  E_INVOICE_CENTS, ANNUAL_HOURLY_CENTS, TMI_ANNUAL_FLAT_CENTS, TMI_ANNUAL_TURNOVER_LIMIT_EUR,
} from '../data/pricingV3';
import { CHECK_PAID_OPEN } from '../data/checkOrder';
import { reviewPolicy, reviewPrice } from '../i18n/world/reviewPolicy';
import { SIGNUP_OPEN } from '../data/signup';
import { pricingLabels } from '../i18n/world/pricing';
import { fill } from '../i18n/format';
import { keepAmountsTogether } from '../data/guides/types';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import { EstimateContext } from '../signature/estimate';
import { revealFold } from '../signature/revealFold';
import PlanComparison from '../signature/planComparison';
import { priceCopy } from '../signature/priceCopy';
import { planCopy } from '../signature/planCopy';
import { calculateEstimate, contactPath } from '../signature/planMath';
import { Arrow } from './InsideDetails';

function AccordionSection({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-ink-900/15">
      <button
        type="button"
        aria-controls={id}
        aria-expanded={open}
        onClick={event => {
          if (!open) revealFold(event.currentTarget);
          setOpen(!open);
        }}
        className="w-full flex items-center gap-4 justify-between py-6 hover:text-brand-600 transition-colors text-left font-semibold sm:text-xl tracking-tight"
      >
        {title}
        <svg aria-hidden className="w-6 h-6 shrink-0 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeWidth={2} d={open ? 'M4 12h16' : 'M4 12h16M12 4v16'} />
        </svg>
      </button>
      <div id={id} className="pc-fold" aria-hidden={!open}>
        <div><div className="pb-6">{children}</div></div>
      </div>
    </div>
  );
}

export default function PricingPage() {
  const { t, locale, localePath } = useI18n();
  const policy = reviewPolicy[locale];
  const hp = t.home.packages;
  const labels = planCopy[locale];
  const { estimate } = useContext(EstimateContext);
  const { selection } = calculateEstimate(estimate);
  const v3 = t.pricing.v3;
  const { services, money, text, euros } = pricingLabels(locale, t.pricing, 'site');
  const ex = v3.extras;
  const rates = [
    { title: ex.payrollTitle, price: money(PAYROLL_CENTS), unit: ex.perPiece,
      copy: fill(ex.payrollText, { price: money(PAYROLL_CENTS), startPrice: money(START_PAYROLL_CENTS) }) },
    { title: ex.eInvoiceTitle, price: money(E_INVOICE_CENTS), unit: ex.perPiece, copy: ex.eInvoiceText },
    { title: ex.annualTitle, price: money(ANNUAL_HOURLY_CENTS), unit: ex.perHour,
      copy: text(fill(ex.annualText, { limit: euros(TMI_ANNUAL_TURNOVER_LIMIT_EUR),
        flat: money(TMI_ANNUAL_FLAT_CENTS), rate: money(ANNUAL_HOURLY_CENTS) })) },
  ];
  const signal = .72 * Math.min(estimate.payments / 250, 1) + .28 * Math.min(estimate.payroll / 20, 1);

  const sectionData: { key: keyof typeof additionalServices; label: string }[] = [
    { key: 'accounting', label: t.pricing.sections.accounting },
    { key: 'annualReports', label: t.pricing.sections.annualReports },
    { key: 'companyFormation', label: t.pricing.sections.companyFormation },
    { key: 'consulting', label: t.pricing.sections.consulting },
  ];

  return (
    <div className="inside">
      <PageHeader eyebrow={v3.hero.eyebrow} title={t.pricing.title} subtitle={t.pricing.subtitle} signal={signal}>
        <Link className="inside-link" to={localePath('/hinnasto#compare')}>{labels.compare} <Arrow /></Link>
      </PageHeader>
      <PlanComparison />
      <div className="wrap inside-content">
        <div className="grid gap-8 lg:gap-16 md:grid-cols-2">
          <section>
            <h2 className="text-2xl">{hp.vaavoIncluded}</h2>
            <p className="mt-3">{t.pricing.portalIncluded}</p>
            <Link to={localePath('/vaavo')} className="inside-link mt-5">{t.home.hero.ctaSecondary} <Arrow /></Link>
          </section>
          <section>
            <h2 className="text-2xl">{t.pricing.consultationTitle}</h2>
            <p className="mt-3">{t.pricing.consultationIncluded}</p>
          </section>
        </div>

        <section id="lisat" className="mt-16 grid gap-8 lg:grid-cols-[1fr_2fr]">
          <h2>{ex.title}</h2>
          <div className="pc-rates">
            <h3>{ex.docTitle}</h3>
            <p>{ex.docText}</p>
            <dl>
              <div><dt>{ex.toiminimiDoc}</dt><dd>{money(TOIMINIMI_EXTRA_DOC_CENTS)}</dd></div>
              {EXTRA_DOC_TIERS.map(tier =>
                <div key={tier.from}>
                  <dt>{priceCopy[locale].oy} · {fill(ex.tierRange, { from: tier.from, to: tier.to })}</dt>
                  <dd>{money(tier.cents)}</dd>
                </div>)}
              <div><dt>{text(ex.over200Title)}</dt><dd>{ex.over200Text}</dd></div>
            </dl>
            {rates.map(row => (
              <div key={row.title}>
                <h3>{row.title}</h3>
                <span>{row.price} {row.unit}</span>
                <p>{keepAmountsTogether(row.copy)}</p>
              </div>))}
          </div>
        </section>

        <section id="suosittele" className="inside-mist mt-12">
          <h2 className="text-2xl">{t.pricing.referralTitle}</h2>
          <p className="mt-3 max-w-3xl">{t.pricing.referralText}</p>
          <Link to={localePath('/yhteystiedot?source=hinnasto#message')} className="inside-link mt-5">{t.pricing.referralCta} <Arrow /></Link>
        </section>

        <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_2fr]">
          <h2>{t.pricing.additional}</h2>
          <div className="border-b border-ink-900/15">
            {sectionData.map(({ key, label }) => (
              <AccordionSection key={key} title={label}>
                <div className="divide-y divide-ink-900/8">
                  {services(key).map((svc, i) => {
                    const name = t.pricing.serviceNames[svc.name as keyof typeof t.pricing.serviceNames] || svc.name;
                    const unit = t.pricing.serviceUnits[svc.unit as keyof typeof t.pricing.serviceUnits] || svc.unit;
                    const note = svc.note ? (t.pricing.serviceNotes[svc.note as keyof typeof t.pricing.serviceNotes] || svc.note) : null;
                    return (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-start justify-between py-4 gap-1 sm:gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium">{name}</div>
                          {note && <div className="text-sm text-ink-700 mt-0.5">{note}</div>}
                        </div>
                        <div className="font-semibold tabular-nums">
                          {svc.price} <span className="text-ink-700 text-sm">{unit}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </AccordionSection>
            ))}
          </div>
        </section>
        <section id="faq" className="mt-16 grid gap-8 lg:grid-cols-[1fr_2fr]">
          <h2>{v3.faq.title}</h2>
          <div className="border-b border-ink-900/15">
            {CHECK_PAID_OPEN && <AccordionSection title={policy.priceQuestion}>
              <p>{reviewPrice(locale)}. {policy.credit} {policy.gift} {policy.once}</p>
              <Link to={localePath('/kirjanpidon-tarkistus#accountant-review')} className="inside-link mt-4">{policy.title}<Arrow /></Link>
            </AccordionSection>}
            {v3.faq.items.map(item => (
              <AccordionSection key={item.q} title={item.q}>
                <p>{keepAmountsTogether(text(SIGNUP_OPEN && item.aB ? item.aB : item.a))}</p>
              </AccordionSection>
            ))}
          </div>
        </section>
        <div className="mt-10 text-center">
          <p className="font-medium">{ex.cheapest}</p>
          <div className="flex flex-wrap justify-center mt-4 gap-x-8 gap-y-4">
            <Link to={contactPath(selection, locale, localePath)} className="inside-link">{t.pricing.requestQuote} <Arrow /></Link>
            <Link to={localePath('/#price')} className="inside-link">{labels.home} <Arrow /></Link>
          </div>
        </div>
      </div>
      <CtaBand />
    </div>
  );
}
