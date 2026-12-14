import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { Link, useLocation, type Location } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { reviewCredit } from '../i18n/world/reviewCredit';
import { Arrow } from './InsideDetails';
import { priceCopy } from '../signature/priceCopy';
import { company } from '../data/pricing';
import { contactDraft } from '../data/contactDraft';
import { selectionQuery } from '../data/signup';
import PageHeader from '../components/PageHeader';
import { officeCopy } from '../signature/servicesExtrasCopy';
import { ContactDetail, HelsinkiClock } from '../signature/servicesContact';
import { contactCard, editorial } from '../signature/officeEditorial';
import '../signature/servicesContact.css';

const noopSubscribe = () => () => {};
const previewOnly = () => import.meta.env.DEV || location.protocol === 'file:' ||
  document.documentElement.hasAttribute('data-preview') ||
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) ||
  /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(location.hostname);

// Run only when the confirmation mounts. A late response after navigation
// must never move focus on the next page. The ID inherits the masthead's
// scroll margin, and the site's scroll behavior respects reduced motion.
function showConfirmation(status: HTMLDivElement | null) {
  if (!status?.isConnected) return;
  status.focus({ preventScroll: true });
  status.scrollIntoView({ block: 'center', behavior: 'auto' });
}

type PrivacyOrigin = { rememberContact: (page: Location) => void };

export default function ContactPage({ rememberContact }: PrivacyOrigin) {
  const { search } = useLocation();
  // Prerendered pages have no query string. Apply the visitor's choice after hydration.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const query = ready ? search : '';
  return <ContactContent key={query} search={query} rememberContact={rememberContact} />;
}

function ContactContent({ search, rememberContact }: PrivacyOrigin & { search: string }) {
  const preview = useSyncExternalStore(noopSubscribe, previewOnly, () => false);
  const { t, localePath, locale } = useI18n();
  const currentPage = useLocation();
  const { state } = currentPage;
  const note = priceCopy[locale];
  const enquiry = contactDraft(search, locale, t);
  const selection = enquiry?.selection;
  const starting = !!selection || (new URLSearchParams(search).get('aloitus') === '1'
    && (!enquiry || enquiry.source === 'hinnasto'));
  const draft = enquiry?.draft ?? (typeof state?.serviceDraft === 'string' ? state.serviceDraft : '');
  const [message, setMessage] = useState<string>();
  const [referrer, setReferrer] = useState('');
  const [invalid, setInvalid] = useState<Record<string, string>>({});
  function validate(node: EventTarget, show: boolean) {
    if (!(node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement) || !node.required) return;
    const text = editorial[locale];
    const hint = !node.value.trim() ? text.required : node.validity.typeMismatch ? text.invalidEmail : '';
    node.setCustomValidity(hint);
    if (show || invalid[node.name]) {
      setInvalid(current => current[node.name] === hint ? current : { ...current, [node.name]: hint });
    }
  }
  function validationHint(name: string) {
    return <span aria-live="polite" id={'contact-' + name + '-hint'} className="office-field-hint">{invalid[name]}</span>;
  }
  const [completion, setCompletion] = useState(draft && !selection ? 1 / 3 : 0);
  function trackCompletion(event: FormEvent<HTMLFormElement>) {
    validate(event.target, false);
    const fields = [...event.currentTarget.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]')];
    setCompletion(fields.filter(field => field.validity.valid).length / fields.length);
  }
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (preview || isSubmitting) return;
    setError('');
    setIsSubmitting(true);

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) setSubmitted(true);
      else setError(t.contact.form.error);
    } catch {
      setError(t.contact.form.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const social = [
    { label: 'WhatsApp', href: company.social.whatsapp },
    { label: 'LinkedIn', href: company.social.linkedin },
  ];

  const copy = officeCopy[locale];
  return (
    <div className="inside">
      <PageHeader eyebrow={t.nav.contact} title={t.contact.title} subtitle={t.contact.subtitle} signal={completion}>
        <Link className="inside-link" to={{ pathname: localePath('/yhteystiedot'), search, hash: '#message' }} state={state}>{copy.compose} <Arrow /></Link>
      </PageHeader>

      <div className="wrap inside-content">
        <div className="office-contact">
          <div className="office-compose" id="message">
            <h2>{enquiry?.title ?? copy.compose}</h2>
            {!submitted && !selection && (
              <div className="office-welcome">
                <p>{draft ? t.home.finalCta.subtitle : editorial[locale].invite}</p>
                <div className="office-shortcuts">
                  <a href={'tel:' + company.phone.replaceAll(' ', '')}>
                    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
                      <path d="M7.5 2.5 11 8l-3 3a15 15 0 0 0 5 5l3-3 5.5 3.5-1.2 4a2 2 0 0 1-2 1A19 19 0 0 1 2.5 5.7a2 2 0 0 1 1-2z"/>
                    </svg>
                    {company.phone}
                  </a>
                  <a href={'mailto:' + company.email}>
                    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
                      <rect x="2" y="5" width="20" height="14" rx="1.5" />
                      <path d="m3 6 9 7 9-7"/>
                    </svg>
                    {t.contact.info.email}
                  </a>
                </div>
              </div>
            )}
            {submitted ? (
              <div ref={showConfirmation} id="contact-confirmation" role="status" tabIndex={-1} className="inside-mist text-center">
                <svg aria-hidden="true" className="w-12 h-12 text-brand-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-lg font-semibold text-ink-900">{t.contact.form.success}</p>
              </div>
            ) : (
              <form id="contact-form" data-start-form={selection?.plan} onSubmit={handleSubmit} onInput={trackCompletion}
                onBlur={event => validate(event.target, true)} onInvalid={event => validate(event.target, true)} className="contact-form">
                {selection && <input type="hidden" name="selection" value={selectionQuery(selection).toString()} />}
                {(enquiry || starting) && <input type="hidden" name="source" value={enquiry?.source ?? 'hinnasto'} />}
                {/* Honeypot — hidden from humans, bots fill it */}
                <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-ink-700 mb-1.5">{t.contact.form.name}</label>
                  <input id="contact-name" name="name" type="text" autoComplete="name" required
                    aria-invalid={Boolean(invalid.name)} aria-describedby="contact-name-hint" />
                  {validationHint('name')}
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-ink-700 mb-1.5">{t.contact.form.email}</label>
                  <input id="contact-email" name="email" type="email" autoComplete="email" required
                    aria-invalid={Boolean(invalid.email)} aria-describedby="contact-email-hint" />
                  {validationHint('email')}
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block text-sm font-medium text-ink-700 mb-1.5">{t.contact.form.phone}</label>
                  <input id="contact-phone" name="phone" type="tel" autoComplete="tel" />
                </div>
                <div>
                  <label htmlFor="contact-company" className="block text-sm font-medium text-ink-700 mb-1.5">{selection ? t.pricing.v3.start.company : t.contact.form.company}</label>
                  <input id="contact-company" name="company" type="text" autoComplete="organization" />
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-ink-700 mb-1.5">{selection ? t.pricing.v3.start.message : t.contact.form.message}</label>
                  <textarea id="contact-message" name="message" value={message ?? draft} onChange={(e) => setMessage(e.target.value)}
                    aria-invalid={Boolean(invalid.message)} aria-describedby="contact-message-hint"
                    rows={5} required={!selection} className="resize-y" />
                  {validationHint('message')}
                </div>
                {starting && (
                  <div className="border-y border-ink-900/15 py-4">
                    <label className="flex items-start gap-3 cursor-pointer leading-snug" htmlFor="review-credit">
                      <input type="checkbox" name="reviewCredit" id="review-credit" value="yes"
                        aria-describedby="review-credit-hint" className="mt-0.5 size-5 accent-brand-700 cursor-pointer" />
                      {reviewCredit[locale].label}
                    </label>
                    <p id="review-credit-hint" className="mt-1.5 pl-8 text-sm text-ink-700">{reviewCredit[locale].hint}</p>
                  </div>
                )}
                <div>
                  <label htmlFor="contact-source" className="block text-sm font-medium text-ink-700 mb-1.5">{t.contact.form.sourceLabel}</label>
                  <select id="contact-source" name={enquiry || starting ? "referralSource" : "source"} value={source} onChange={(e) => setSource(e.target.value)} aria-describedby="contact-source-hint">
                    <option value="">{t.contact.form.sourceEmpty}</option>
                    {Object.entries(t.contact.form.sources).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <p id="contact-source-hint" className="mt-1.5 text-sm text-ink-700">{t.contact.form.sourceHint}</p>
                </div>
                {/* Referral bonus: the referrer's name tells us who gets the €100 discount. */}
                {source === 'referral' && (
                  <div className="office-referral">
                    <label htmlFor="contact-referrer" className="block text-sm font-medium text-ink-700 mb-1.5">{t.contact.form.referrerLabel}</label>
                    <input id="contact-referrer" name="referrer" type="text" maxLength={200} aria-describedby="contact-referrer-hint"
                      value={referrer} onChange={event => setReferrer(event.target.value)} />
                    <p id="contact-referrer-hint" className="mt-1.5 text-sm text-ink-700">{t.contact.form.referrerHint}</p>
                  </div>
                )}
                {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
                {preview && <p role="note" className="text-sm text-brand-700">{note.preview}</p>}
                <p id="contact-privacy" className="text-sm text-ink-700 leading-relaxed">
                  {t.contact.form.privacyNotice}{' '}
                  <Link to={localePath('/tietosuoja')} state={{ policyOrigin: currentPage.key }}
                    onClick={() => rememberContact(currentPage)} aria-haspopup="dialog"
                    className="underline hover:text-brand-600">{t.nav.privacy}</Link>
                </p>
                <button
                  type="submit" aria-describedby="contact-privacy"
                  disabled={preview || isSubmitting}
                  className="inside-pill inside-primary justify-self-start w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? '…' : selection ? t.pricing.v3.start.submit : t.contact.form.submit} <Arrow />
                </button>
              </form>
            )}
          </div>

          <aside className="inside-ocean contact-info">
            <div className="office-calling-card">
              <span>{t.home.team.role}</span>
              <Link to={localePath('/meista#founder')}>{t.about.founder.name} <Arrow outward /></Link>
            </div>
            <HelsinkiClock />
            <dl>
              <ContactDetail label={t.contact.info.phone} value={company.phone} href={'tel:' + company.phone} />
              <ContactDetail label={t.contact.info.email} value={company.email} href={'mailto:' + company.email} />
              <ContactDetail label={t.contact.info.address} value={company.address} />
              <div>
                <dt>{t.contact.info.hours}</dt>
                <dd>{t.contact.info.hoursValue}</dd>
              </div>
              <div>
                <dt>{t.contact.info.social}</dt>
                <dd className="flex flex-wrap gap-3">
                  {social.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 py-2.5 px-4 text-sm font-medium"
                    >
                      {s.label}<Arrow outward />
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
            <a className="office-save" download="Debit-Credit.vcf" href={contactCard}>
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.45">
                <path d="M10 2v10m-4-4 4 4 4-4M3 13v4h14v-4" />
              </svg>
              {editorial[locale].save}
            </a>
            <div className="flex items-center gap-4 mt-6">
              <p className="text-sm">{t.about.languages}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
