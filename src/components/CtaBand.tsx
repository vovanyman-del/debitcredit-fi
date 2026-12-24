import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { company } from '../data/pricing';

import { copy } from '../signature/copy';
import WhatsAppIcon from './WhatsAppIcon';
import { Arrow } from '../pages/InsideDetails';

export default function CtaBand({ compact = false, serviceDraft }: { compact?: boolean; serviceDraft?: string }) {
  const { t, locale, localePath } = useI18n();
  const c = t.home.finalCta;
  return (
    <section className="final-call">
      <div className="wrap">
        <div>
          <p className="kicker">{t.nav.contact}</p>
          <h2>{compact ? copy[locale].contacts : c.title}</h2>
          <p className="intro">{c.subtitle}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link state={serviceDraft ? { serviceDraft } : undefined} to={localePath('/yhteystiedot')} className="pill red">
              {c.cta} <Arrow outward />
            </Link>
            <a href={company.social.whatsapp} target="_blank" rel="noopener noreferrer" className="pill light">
              <WhatsAppIcon />
              {c.whatsapp}
            </a>
          </div>
          <p className="note">{c.whatsappNote}</p>
          {compact && <details className="onboarding">
            <summary>{t.home.howItWorks.eyebrow}</summary>
            <ol>
              {[t.home.howItWorks.step1,t.home.howItWorks.step2,t.home.howItWorks.step3,t.home.howItWorks.step4].map(step =>
                <li key={step.title}><strong>{step.title}</strong><p>{step.desc}</p></li>)}
            </ol>
          </details>}
        </div>
        <div className="contact-block">
          <a href={'tel:' + company.phone}>{company.phone}</a>
          <a href={'mailto:' + company.email}>{company.email}</a>
          <p>{company.address}</p>
        </div>
      </div>
    </section>
  );
}
