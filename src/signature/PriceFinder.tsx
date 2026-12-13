import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { EstimateContext, initialEstimate, type Volume } from './estimate';
import { MAX_DOCS, MAX_PAYSLIPS, SIGNUP_OPEN } from '../data/signup';
import { firstExtraDocCents } from '../data/pricingV3';
import { pricingLabels } from '../i18n/world/pricing';
import { calculateEstimate, contactPath, thresholds } from './planMath';
import { useI18n } from '../i18n/context';
import { Arrow } from '../pages/InsideDetails';
import { priceCopy } from './priceCopy';
import './price-finder.css';

const countLimits = { payments: MAX_DOCS, payroll: MAX_PAYSLIPS };
const controlLimits = { payments: 250, payroll: 20 };

function VolumeControl({ field, value, included, scale, setValue }: {
  field: keyof Volume;
  value: number;
  included?: number;
  scale: number;
  setValue: (field: keyof Volume, value: number, scale?: number) => void;
}) {
  const { locale, t } = useI18n();
  const v3 = t.pricing.v3;
  const label = field === 'payments' ? v3.calculator.docsLabel : v3.quick.payroll;
  const countLimit = countLimits[field];
  const c = priceCopy[locale];
  const id = 'price-' + field;
  const numberId = id + '-number';
  const min = 0;
  const [empty, setEmpty] = useState(false);
  // A larger typed count expands the scale. Keep that scale even after the
  // pointer is released so the handle stays exactly where it was dropped.
  const max = Math.max(scale, value);
  const marks = field === 'payments' ? thresholds : [1, 2, 4, 8, 12, 16];
  function enter(n: number) {
    const next = Math.min(countLimit, Math.max(min, Math.trunc(n)));
    setEmpty(false);
    setValue(field, next);
  }
  return (
    <div className="pf-control">
      <div className="pf-label">
        <label id={id + '-label'} htmlFor={numberId}>{label}</label>
        <div className="pf-stepper">
          <button type="button" aria-label={c.decrease + ' · ' + label} aria-controls={numberId}
            disabled={value <= min} onClick={() => enter(value - 1)}>−</button>
          <input type="number" id={numberId} inputMode="numeric" aria-describedby={field === 'payments' ? 'price-hint' : undefined} min={min} step={1} max={countLimit}
            value={empty ? '' : value} data-size={String(value).length}
            onFocus={event => event.currentTarget.select()} onBlur={() => setEmpty(false)}
            onKeyDown={event => {
              if (['e', 'E', '+', '-', '.', ','].includes(event.key)) event.preventDefault();
              if (event.key === 'Enter') event.currentTarget.blur();
            }}
            onChange={event => {
              const input = event.currentTarget;
              if (Number.isFinite(input.valueAsNumber)) enter(input.valueAsNumber);
              else { setEmpty(true); setValue(field, min); }
            }} />
          <button type="button" aria-label={c.increase + ' · ' + label} aria-controls={numberId}
            disabled={value >= countLimit} onClick={() => enter(value + 1)}>+</button>
        </div>
      </div>
      <div className="pf-slider">
        <div className="pf-scale" aria-hidden="true">
          <i style={{ width: (value - min) * 100 / (max - min) + '%' }} />
          {marks.map(mark => <b key={mark} style={{ left: (mark - min) * 100 / (max - min) + '%' }} data-filled={value >= mark} />)}
        </div>
        <input id={id} type="range" min={min} max={max} step="1" value={value}
          aria-labelledby={id + '-label'} aria-describedby={id + '-limits'}
          onChange={event => setValue(field, event.currentTarget.valueAsNumber, max)} />
      </div>
      <div className="pf-limits" id={id + '-limits'}>
        <span>{min}</span>
        <span>{included !== undefined && <>{c.included} <b key={included}>{included}</b></>}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export default function PriceFinder({ catalogue = false }: { catalogue?: boolean }) {
  const { t, locale, localePath } = useI18n();
  const c = priceCopy[locale];
  const v3 = t.pricing.v3;
  const labels = pricingLabels(locale, t.pricing, 'site');
  const { estimate, change } = useContext(EstimateContext);
  const { month, selection, payrollCharge, docsCharge } = calculateEstimate(estimate);
  const name = month && v3.plans[month.plan.id].name;
  const summary = month ? labels.money(month.totalCents) : v3.quick.onRequest;
  const canBeIrregular = estimate.form === 'oy' && estimate.payroll > 0;
  const [scales, setScales] = useState(controlLimits);
  const reset = Object.entries(initialEstimate).every(([key, value]) => estimate[key as keyof typeof estimate] === value)
    && scales.payments === controlLimits.payments && scales.payroll === controlLimits.payroll;
  function setVolume(field: keyof Volume, value: number, scale = controlLimits[field]) {
    if (scales[field] !== scale) setScales({ ...scales, [field]: scale });
    const irregularPayroll = estimate.irregularPayroll && (field !== 'payroll' || value > 0);
    change({ ...estimate, [field]: value, irregularPayroll });
  }
  const contactLabel = month ? (SIGNUP_OPEN ? v3.chooseB : v3.chooseA) : t.pricing.requestQuote;
  const forms = [['tmi', v3.plans.toiminimi.name], ['oy', c.oy]] as const;

  return (
    <section className="price-finder" id="price" aria-labelledby="price-title" data-plan={selection.plan} data-form={estimate.form}>
      <div className="wrap">
        <div className="pf-head">
          <div>
            <h2 id="price-title">{c.title}</h2>
          </div>
          <Link className="pf-full" to={localePath(catalogue ? '/hinnasto#plan-details' : '/hinnasto#compare')}>
            {catalogue ? t.pricing.packages : c.priceList}<Arrow />
          </Link>
        </div>
        <div className="pf-layout">
          <div className="pf-options">
            <div className="pf-label pf-company" role="radiogroup" aria-label={v3.calculator.formLabel}>
              <span>{v3.calculator.formLabel}</span>
              <div>
                {forms.map(([form, label]) => (
                  <label key={form}>
                    <input type="radio" name="price-form" value={form} id={'price-' + form}
                      checked={estimate.form === form} onChange={() =>
                        change({ ...estimate, form, irregularPayroll: false, tmiTurnoverOver100k: false })} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>
            <VolumeControl field="payments" value={estimate.payments} included={month?.plan.includedDocs}
              scale={scales.payments} setValue={setVolume} />
            <p className="pf-basis" id="price-hint">{v3.toseText}</p>
            <VolumeControl field="payroll" value={estimate.payroll} included={month?.plan.includedPayroll}
              scale={scales.payroll} setValue={setVolume} />
            <div className="pf-actions">
              {canBeIrregular &&
                <label>
                  <input type="checkbox" id="price-irregular" checked={estimate.irregularPayroll}
                    onChange={event => change({ ...estimate, irregularPayroll: event.currentTarget.checked })} />
                  <span>{c.irregular}</span>
                </label>}
              <button type="button" className="pf-reset" disabled={reset} onClick={() => {
                setScales(controlLimits);
                change(initialEstimate);
              }}>{c.reset}</button>
            </div>
            <p className="pf-note">{v3.extras.cheapest}</p>
          </div>
          <div className="pf-summary">
            <div className="pf-amount">
              <div>
                <p id="price-estimate">{c.estimate}</p>
                <output aria-labelledby="price-estimate" htmlFor="price-payments-number price-payroll-number price-tmi price-oy"
                  aria-atomic="true" style={{ fontSize: Math.min(20, (month ? 167 : 268) / summary.length) + 'cqi' }}>
                  <span key={summary}>{summary}</span>
                </output>
              </div>
              {month && <div className="pf-tier" aria-live="polite">
                <strong key={month.plan.id}>{name}</strong>
                <span>{labels.count(month.plan.includedDocs, v3.units.doc)}</span>
              </div>}
            </div>
            <div className="pf-breakdown">
              {month ? <>
                <div className="pf-spread" aria-hidden="true">
                  {[month.baseCents, docsCharge, payrollCharge].map((cents, i) =>
                    <span key={i} style={{ width: 100 * cents / month.totalCents + '%' }} />)}
                </div>
                <dl>
                  <div>
                    <dt>{c.plan} {name}</dt>
                    <dd>{labels.money(month.baseCents)}</dd>
                  </div>
                  <div>
                    <dt>{c.extraDocs} <span>{month.extraDocParts.length ? month.extraDocParts.map(part => `${part.count} × ${labels.money(part.cents)}`).join(' + ') : `0 × ${labels.money(firstExtraDocCents(month.plan))}`}</span></dt>
                    <dd>{labels.money(docsCharge)}</dd>
                  </div>
                  <div>
                    <dt>{c.extraPayroll} <span>{month.extraPayroll} × {labels.money(month.payrollCents)}</span></dt>
                    <dd>{labels.money(payrollCharge)}</dd>
                  </div>
                </dl>
                <p className="pf-note">{t.pricing.note} {c.note}</p>
              </> : <>
                <p className="pf-note">{labels.text(v3.calculator.quoteTitle)}</p>
                <p>{v3.calculator.quoteText}</p>
              </>}
              <Link className="pf-contact" to={contactPath(selection, locale, localePath)}>
                {contactLabel}<Arrow />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
