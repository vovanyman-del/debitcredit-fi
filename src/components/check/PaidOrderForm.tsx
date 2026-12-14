import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { checkPriceCents, isValidBusinessId, isValidCheckEmail, isValidCheckPhone, isValidFinancialYear } from '../../data/checkOrder';
import type { CompanyForm } from '../../data/pricingV3';
import { useI18n } from '../../i18n/context';
import { fill, money } from '../../i18n/format';
import { checkPageCopy } from '../../i18n/world/check';
import { checkSummary } from '../../i18n/world/checkSummary';
import { paidOrderForm, programNames } from '../../i18n/world/paidOrderForm';
import { editorial } from '../../signature/officeEditorial';
import { Arrow } from '../../pages/InsideDetails';
import './paid-order-form.css';

type Stats = { findings: number; checked: number };
type Errors = Record<string, string>;

function isLocalSandbox() {
  const localHost = /^(?:localhost|.+[.]localhost|127(?:[.]\d{1,3}){3}|\[::1\]|(?:10|192[.]168|172[.](?:1[6-9]|2\d|3[01]))[.][\d.]+)$/;
  return document.documentElement.hasAttribute('data-order-sandbox')
    && /^https?:$/.test(location.protocol) && localHost.test(location.hostname);
}

function showConfirmation(el: HTMLElement | null) {
  if (!el?.isConnected) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'start' });
}

export function PaidOrderForm({ stats }: { stats?: Stats }) {
  const { t, locale, localePath } = useI18n();
  const copy = paidOrderForm[locale];
  const page = checkPageCopy[locale];
  const contact = t.contact.form;
  const labels = t.pricing.v3.calculator;
  const [companyForm, setCompanyForm] = useState<CompanyForm>('tmi');
  const [software, setSoftware] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'pending' | 'failed' | 'sent'>('idle');
  const [hasId, setHasId] = useState(false);
  const busy = state === 'pending';
  const price = money(checkPriceCents(companyForm), locale);
  const suffix = page.price.match(/\+[^+]*$/)?.[0];
  const newTab = <span className="check-sr-only"> {checkSummary[locale].newTab}</span>;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const text = (field: string) => String(values.get(field) ?? '').trim();
    const name = text('name');
    const email = text('email');
    const phone = text('phone');
    const businessId = text('businessId');
    const yearStart = text('yearStart');
    const yearEnd = text('yearEnd');
    const financialYear = yearStart + '/' + yearEnd;
    const otherSoftware = text('otherSoftware');
    const terms = values.has('terms');
    const invalid: Errors = {};
    const common = editorial[locale];
    if (!name) invalid.name = common.required;
    if (businessId && !isValidBusinessId(businessId)) invalid.businessId = copy.invalidId;
    if (!isValidCheckEmail(email)) invalid.email = email ? common.invalidEmail : common.required;
    if (!isValidCheckPhone(phone)) invalid.phone = phone ? copy.invalidPhone : common.required;
    if (!yearStart) invalid.yearStart = common.required;
    if (!yearEnd) invalid.yearEnd = common.required;
    if (yearStart && yearEnd && !isValidFinancialYear(financialYear)) invalid.yearEnd = copy.invalidYear;
    if (!software) invalid.software = common.required;
    if (software === 'other' && !otherSoftware) invalid.otherSoftware = common.required;
    if (!terms) invalid.terms = copy.missingTerms;
    setErrors(invalid);

    const first = Object.keys(invalid)[0];
    if (first) {
      const field = form.elements.namedItem(first);
      if (field instanceof HTMLElement) {
        field.focus({ preventScroll: true });
        field.scrollIntoView({ block: 'center' });
      }
      return;
    }

    // Only the two counters may cross from the browser-only check to the order.
    const order = {
      source: 'check_paid', name, email, phone, businessId, companyForm, financialYear, software, terms,
      ...(software === 'other' ? { otherSoftware } : {}),
      ...(stats && { findings: stats.findings, checked: stats.checked }),
    };
    setState('pending');
    try {
      // Only a marked test server can receive a sample order. Standalone previews
      // run the same validation and confirmation entirely within this tab.
      if (isLocalSandbox()) {
        const response = await fetch('/api/contact', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          redirect: 'error', referrerPolicy: 'no-referrer', body: JSON.stringify(order),
        });
        if (!response.ok || (await response.json()).ok !== true) {
          setState('failed');
          return;
        }
      }
      setHasId(Boolean(businessId));
      setState('sent');
    } catch {
      setState('failed');
    }
  }

  function clearHint(event: FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement)) return;
    const name = field.name;
    if (errors[name] || (name === 'yearStart' && errors.yearEnd)) {
      setErrors(current => ({ ...current, [name]: '', ...(name === 'yearStart' && { yearEnd: '' }) }));
    }
  }

  function fieldProps(name: string) {
    return {
      id: 'check-order-' + name, name,
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? 'check-order-error-' + name : undefined,
    };
  }
  function hint(name: string) {
    return errors[name] && <small className="co-error" id={'check-order-error-' + name}>{errors[name]}</small>;
  }

  if (state === 'sent') {
    const steps = [hasId ? copy.confirmWithId : copy.confirm, copy.portal, copy.report, copy.invoice, copy.credit];
    return (
      <section ref={showConfirmation} id="check-order-success" role="status" tabIndex={-1} className="co-layout co-confirm">
        <div className="co-summary">
          <h2 id="order-heading" tabIndex={-1}>{copy.testThanks}</h2>
          <p className="co-preview">{copy.previewDone}</p>
          <p className="co-price">{price} <small>{suffix}</small></p>
        </div>
        <div>
          <h3 className="kicker">{copy.next}</h3>
          <ol>{steps.map((step, index) => <li key={index}><span aria-hidden="true">0{index + 1}</span>{step}</li>)}</ol>
        </div>
      </section>
    );
  }

  return (
    <form id="check-order-form" aria-labelledby="order-heading" className="co-layout" noValidate onSubmit={submit}
      onInput={clearHint} aria-busy={busy}>
      <div className="co-summary">
        <h2 id="order-heading" tabIndex={-1}>{copy.title}</h2>
        <p role="note" className="co-preview">{copy.preview}</p>
        <fieldset disabled={busy}>
          <legend>{page.companyForm}</legend>
          <div className="co-options">
            {(['tmi', 'oy'] as const).map(f => (
              <label key={f}>
                <input type="radio" name="companyForm" value={f} checked={companyForm === f} onChange={() => setCompanyForm(f)} />
                <span>{f === 'tmi' ? labels.formTmi : labels.formOy}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <output id="check-order-price" className="co-price" aria-label={page.paidTitle}>{price} <small>{suffix}</small></output>
        <p>{copy.invoice}</p>
      </div>
      <fieldset className="co-fields" disabled={busy}>
        <div>
          <label htmlFor="check-order-name">{contact.name}</label>
          <input {...fieldProps('name')} type="text" maxLength={120} autoComplete="name" required />
          {hint('name')}
        </div>
        <div>
          <label htmlFor="check-order-businessId">{page.businessId} <span>({copy.optional})</span></label>
          <input {...fieldProps('businessId')} type="text" maxLength={20} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          {hint('businessId')}
        </div>
        <div>
          <label htmlFor="check-order-email">{contact.email}</label>
          <input {...fieldProps('email')} type="email" autoComplete="email" maxLength={254} required />
          {hint('email')}
        </div>
        <div>
          <label htmlFor="check-order-phone">{contact.phone}</label>
          <input {...fieldProps('phone')} type="tel" autoComplete="tel" maxLength={40} required />
          {hint('phone')}
        </div>
        {(['yearStart', 'yearEnd'] as const).map(field => (
          <div key={field}>
            <label htmlFor={'check-order-' + field}>{copy[field]}</label>
            <input {...fieldProps(field)} type="date" required />
            {hint(field)}
          </div>
        ))}
        <div className={software === 'other' ? undefined : 'co-full'}>
          <label htmlFor="check-order-software">{copy.program}</label>
          <select {...fieldProps('software')} required value={software} onChange={event => setSoftware(event.target.value)}>
            <option value="" disabled>{copy.choose}</option>
            {programNames.map(name => <option key={name} value={name.toLowerCase()}>{name}</option>)}
            <option value="other">{copy.other}</option>
          </select>
          {hint('software')}
        </div>
        {software === 'other' && <div>
          <label htmlFor="check-order-otherSoftware">{copy.specify}</label>
          <input {...fieldProps('otherSoftware')} type="text" maxLength={120} required />
          {hint('otherSoftware')}
        </div>}
        <div className="co-full co-transfer">
          <p>{page.paidFiles}</p>
          {stats && <p>{fill(copy.stats, stats)}</p>}
        </div>
        <div className="co-full">
          <label className="co-consent">
            <input {...fieldProps('terms')} type="checkbox" required />
            <span>{copy.consent}{' '}
              <Link to={localePath('/kayttoehdot#check-order')} target="_blank" rel="noopener noreferrer">{copy.terms}{newTab}</Link>
            </span>
          </label>
          {hint('terms')}
        </div>
        {state === 'failed' && <p role="alert" className="co-full co-error">{copy.failed}</p>}
        <div className="co-full co-actions">
          <button type="submit" className="pill dark" disabled={busy}>
            {busy ? '…' : state === 'failed' ? copy.retry : copy.submit} <Arrow />
          </button>
          <Link to={localePath('/tietosuoja')} target="_blank" rel="noopener noreferrer">{t.nav.privacy}{newTab}</Link>
        </div>
      </fieldset>
    </form>
  );
}
