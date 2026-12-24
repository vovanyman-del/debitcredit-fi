import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { fill, NBSP } from '../i18n/format';
import { pricingLabels } from '../i18n/world/pricing';
import { ANNUAL_HOURLY_CENTS, TMI_ANNUAL_TURNOVER_LIMIT_EUR } from '../data/pricingV3';
import { cardSelection, SIGNUP_OPEN } from '../data/signup';
import { Arrow } from '../pages/InsideDetails';
import { EstimateContext } from './estimate';
import { planCopy } from './planCopy';
import { annualEstimate, calculateEstimate, contactPath } from './planMath';
import { revealFold } from './revealFold';
import { useFirstMonth } from './useFirstMonth';
import { priceCopy } from './priceCopy';
import PriceFinder from './PriceFinder';
import './plan-comparison.css';

type PlanLabel = ReturnType<typeof pricingLabels>['plans'][number];

function YearEstimate() {
  const { t, locale } = useI18n();
  const { estimate, change } = useContext(EstimateContext);
  const c = t.pricing.v3.calculator;
  const { money, euros } = pricingLabels(locale, t.pricing, 'site');
  const quote = annualEstimate(estimate);
  const showGift = useFirstMonth();
  const limit = euros(TMI_ANNUAL_TURNOVER_LIMIT_EUR);
  const hours = quote.kind === 'price' && !quote.annualFlat
    ? Math.floor(quote.annualHalfHours / 2) +
      (quote.annualHalfHours % 2 ? (locale === 'en' ? '.5' : ',5') : '') + NBSP + c.hoursUnit
    : '';
  return (
    <section className="pc pc-year wrap" id="laskuri" aria-labelledby="annual-title">
      <div>
        <h2 id="annual-title">{t.pricing.v3.quick.detailsLink}</h2>
        {quote.kind === 'price' && <p>{priceCopy[locale].yearBasis}</p>}
        {quote.kind === 'price' && showGift &&
          <p data-first-month="" className="pc-year-offer">{priceCopy[locale].yearPromotion}</p>}
        {estimate.form === 'tmi' && quote.kind === 'price' &&
          <fieldset>
            <legend>{c.turnoverLabel}</legend>
            {[false, true].map(over => <label key={String(over)}>
              <input name="turnover" id={over ? 'turnover-over' : 'turnover-under'} type="radio"
                checked={estimate.tmiTurnoverOver100k === over}
                onChange={() => change({ ...estimate, tmiTurnoverOver100k: over })} />
              {fill(over ? c.turnoverOver : c.turnoverUnder, { limit })}
            </label>)}
          </fieldset>}
      </div>
      {quote.kind === 'price' ?
        <dl aria-live="polite">
          <div><dt>{c.rowBookkeeping}</dt><dd>{money(quote.bookkeepingCents)}</dd></div>
          <div>
            <dt>{quote.annualFlat ? c.rowAnnualFlat : fill(c.rowAnnual, { hours, rate: money(ANNUAL_HOURLY_CENTS) })}</dt>
            <dd>{money(quote.annualCents)}</dd>
          </div>
          <div><dt>{c.rowTotal}</dt><dd id="annual-total">{money(quote.totalCents)}</dd></div>
        </dl> : <p id="annual-total">{t.pricing.v3.quick.onRequest}</p>}
    </section>
  );
}

function PlanCard({ plan, selected, withPayroll, docsOnly }: {
  plan: PlanLabel; selected: boolean; withPayroll: boolean; docsOnly: string;
}) {
  const { t, locale, localePath } = useI18n();
  const [picked, setPicked] = useState<boolean | null>(null);
  const v3 = t.pricing.v3;
  const payroll = picked ?? withPayroll;
  const selection = cardSelection(plan, payroll);
  return (
    <details className="pc-row" id={plan.id} data-current={selected}>
      <summary className="pc-columns" onClick={event => {
        if (!event.currentTarget.closest('details')?.open) revealFold(event.currentTarget);
      }}>
        <span className="pc-plan-title">
          {plan.name}
          {plan.id === 'basic' && <small>{t.home.packages.popular}</small>}
        </span>
        <span className="pc-range">{plan.includedDocs} <span>{v3.compare.docs}</span></span>
        <span className="pc-base"><span>{planCopy[locale].base} </span>{plan.price}
          {plan.noPayrollPrice && <small>{plan.priceNoPayroll} {plan.noPayrollPrice}</small>}
        </span>
        <span className="pc-payroll"><span>{v3.compare.payroll} </span>{plan.includedPayroll}</span>
        <i aria-hidden="true" />
      </summary>
      <section className="pc-sheet" id={'pc-' + plan.id} aria-labelledby={'pc-title-' + plan.id}>
        <div>
          <h3 id={'pc-title-' + plan.id}>{plan.name}</h3>
          <p>{plan.forWhom}</p>
          {plan.noPayrollPrice ?
            <fieldset>
              <legend>{v3.compare.price}</legend>
              {[false, true].map(value =>
                <label key={String(value)}>
                  <input type="radio" name={'plan-' + plan.id} value={value ? 'payroll' : 'none'}
                    checked={payroll === value} onChange={() => setPicked(value)} />
                  <span>{value ? plan.pricePayroll : plan.priceNoPayroll}</span>
                  <strong>{value ? plan.price : plan.noPayrollPrice}</strong>
                </label>)}
            </fieldset> : <p>{plan.price} {plan.period}</p>}
          <p className="pc-extra">{v3.compare.nextDoc} · {plan.nextDocPrice}<br />
            {v3.compare.nextPayroll} · {plan.id === 'start'
              ? fill(v3.compare.startPayrollValue, { price: plan.nextPayrollPrice })
              : plan.nextPayrollPrice}
          </p>
          <Link className="inside-link pc-choose" to={contactPath(selection, locale, localePath)}>
            {SIGNUP_OPEN ? v3.chooseB : v3.chooseA}<Arrow />
          </Link>
        </div>
        <div>
          <h4>{planCopy[locale].contents}</h4>
          <ul>
            <li>{plan.noPayrollPrice && !payroll ? docsOnly : plan.included}</li>
            {plan.lines.map(feature => <li key={feature}>{feature}</li>)}
          </ul>
        </div>
      </section>
    </details>
  );
}

export default function PlanComparison() {
  const { t, locale, localePath } = useI18n();
  const { estimate } = useContext(EstimateContext);
  const { hash, key } = useLocation();
  const catalogue = useRef<HTMLDivElement>(null);
  const labels = planCopy[locale];
  const p = t.pricing;
  const { plans, text, count } = pricingLabels(locale, p, 'site');
  const { month, selection } = calculateEstimate(estimate);

  // The list is for reading. A link can reveal any package without changing
  // either the visitor's monthly volume or the automatic estimate.
  // Reveal the requested row before the router positions the single hash
  // target. A second scroll here would race the route, especially for #pc-*.
  useLayoutEffect(() => {
    const row = Array.from(catalogue.current?.querySelectorAll<HTMLDetailsElement>('.pc-row') ?? [])
      .find(node => hash === '#' + node.id || hash === '#pc-' + node.id);
    if (row) {
      row.open = true;
      row.style.setProperty('--pc-summary-height', (row.querySelector('summary')?.offsetHeight ?? 0) + 'px');
    }
  }, [hash, key]);

  return (
    <div id="compare">
      <PriceFinder catalogue />
      <YearEstimate />
      <section className="pc wrap" id="plan-details" aria-labelledby="pc-title">
        <div className="pc-intro" id="all-packages">
          <h2 id="pc-title">{p.packages}</h2>
          <p>{labels.hint}</p>
        </div>
        <div className="pc-heading pc-columns" aria-hidden="true">
          <span>{priceCopy[locale].plan}</span>
          <span>{p.v3.compare.docs}</span>
          <span>{p.v3.compare.price}</span>
          <span>{p.v3.compare.payroll}</span>
        </div>
        <div className="pc-rows" ref={catalogue}>
          {plans.map(plan => <PlanCard key={plan.id} plan={plan}
            docsOnly={fill(p.v3.included, { docs: count(plan.includedDocs, p.v3.units.doc) })}
            selected={month?.plan.id === plan.id} withPayroll={estimate.payroll > 0} />)}
        </div>
        <p id="pc-note">{p.v3.everyPackage} {p.note}</p>
        <section className="pc-custom" id="custom">
          <div>
            <p className="inside-kicker">{p.customTitle}</p>
            <h3 id="yksilollinen">{p.v3.custom.title}</h3>
          </div>
          <div>
            <p>{p.v3.custom.lead}:</p>
            <ul>{p.v3.custom.items.map(feature => <li key={feature}>{text(feature)}</li>)}</ul>
          </div>
          <Link className="inside-link" to={month ? localePath('/yhteystiedot?source=hinnasto#message')
            : contactPath(selection, locale, localePath)}>
            {p.requestQuote} <Arrow />
          </Link>
        </section>
      </section>
    </div>
  );
}
