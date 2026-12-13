import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { Arrow } from './InsideDetails';
import { priceCopy } from '../signature/priceCopy';
import { company } from '../data/pricing';
import { contactDraft } from '../data/contactDraft';
import { selectionQuery } from '../data/signup';
import PageHeader from '../components/PageHeader';
import { officeCopy } from '../signature/servicesExtrasCopy';
import { ContactDetail, HelsinkiClock } from '../signature/servicesContact';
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

export default function ContactPage() {
  const { search } = useLocation();
  // Prerendered pages have no query string. Apply the visitor's choice after hydration.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const query = ready ? search : '';
  return <ContactContent key={query} search={query} />;
}

function ContactContent({ search }: { search: string }) {
  const preview = useSyncExternalStore(noopSubscribe, previewOnly, () => false);
  const { t, localePath, locale } = useI18n();
  const { state } = useLocation();
  const note = priceCopy[locale];
  const enquiry = contactDraft(search, locale, t);
  const selection = enquiry?.selection;
  const draft = enquiry?.draft ?? (typeof state?.serviceDraft === 'string' ? state.serviceDraft : '');
  const [message, setMessage] = useState<string>();
  const [completion, setCompletion] = useState(draft && !selection ? 1 / 3 : 0);
  function trackCompletion(event: FormEvent<HTMLFormElement>) {
    const fields = [...event.currentTarget.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]')];
    setCompletion(fields.filter(field => field.validity.valid).length / fields.length);
  }
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (preview) return;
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
            {submitted ? (
              <div ref={showConfirmation} id="contact-confirmation" role="status" tabIndex={-1} className="inside-mist text-center">
                <svg aria-hidden="true" className="w-12 h-12 text-brand-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-lg font-semibold text-ink-900">{t.contact.form.success}</p>
              </div>
            ) : (
              <form id="contact-form" data-start-form={selection?.plan} onSubmit={handleSubmit} onInput={trackCompletion} className="contact-form">
                {selection && <input type="hidden" name="selection" value={selectionQuery(selection).toString()} />}
                {enquiry && <input type="hidden" name="source" value={enquiry.source} />}
                {/* Honeypot — hidden from humans, bots fill it */}
                <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-ink-700 mb-1.5">{t.contact.form.name}</label>
                  <input id="contact-name" name="name" type="text" autoComplete="name" required />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-ink-700 mb-1.5">{t.contact.form.email}</label>
                  <input id="contact-email" name="email" type="email" autoComplete="email" required />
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
                    rows={5} required={!selection} className="resize-y" />
                </div>
                <div>
                  <label htmlFor="contact-source" className="block text-sm font-medium text-ink-700 mb-1.5">{t.contact.form.sourceLabel}</label>
                  <select id="contact-source" name={enquiry ? "referralSource" : "source"} value={source} onChange={(e) => setSource(e.target.value)} aria-describedby="contact-source-hint">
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
                    <input id="contact-referrer" name="referrer" type="text" maxLength={200} aria-describedby="contact-referrer-hint" />
                    <p id="contact-referrer-hint" className="mt-1.5 text-sm text-ink-700">{t.contact.form.referrerHint}</p>
                  </div>
                )}
                {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
                {preview && <p role="note" className="text-sm text-brand-700">{note.preview}</p>}
                <button
                  type="submit"
                  disabled={preview || isSubmitting}
                  className="inside-pill inside-primary justify-self-start w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? '...' : selection ? t.pricing.v3.start.submit : t.contact.form.submit} <Arrow />
                </button>
                <p className="text-sm text-ink-700 leading-relaxed">
                  {t.contact.form.privacyNotice}{' '}
                  <Link to={localePath('/tietosuoja')} className="underline hover:text-brand-600">{t.nav.privacy}</Link>
                </p>
              </form>
            )}
          </div>

          <aside className="inside-ocean contact-info">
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
            <div className="flex items-center gap-4 mt-6">
              <p className="text-sm">{t.about.languages}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
