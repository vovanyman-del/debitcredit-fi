import { useI18n } from '../i18n/context';
import { CHECK_PAID_OPEN } from '../data/checkOrder';
import { reviewPolicy, reviewPrice } from '../i18n/world/reviewPolicy';
import { checkPageCopy } from '../i18n/world/check';
import PageHeader from '../components/PageHeader';

export default function TermsPage() {
  const { t, locale } = useI18n();
  const p = reviewPolicy[locale];

  return (
    <div className="inside">
      <PageHeader title={t.terms.title}>
        <p className="text-sm text-ink-700/75">{t.terms.lastUpdated}</p>
      </PageHeader>

      <div className="inside-content wrap inside-short">
        <div className="divide-y divide-ink-900/10">
          {t.terms.sections.map((section, i) => (
            <section key={i} className="py-8 first:pt-0 last:pb-0">
              <h2 className="flex items-baseline gap-4 text-xl sm:text-2xl mb-4">
                <span className="text-base text-brand-600 tabular-nums shrink-0">{String(i + 1).padStart(2, '0')}</span>
                {section.title}
              </h2>
              <p className="sm:pl-9">{section.content}</p>
            </section>
          ))}
          {CHECK_PAID_OPEN && <section id="check-order" className="py-8 last:pb-0" tabIndex={-1}>
            <p className="kicker">{p.draft}</p>
            <h2 className="text-xl sm:text-2xl mb-5">{p.title}</h2>
            <p><strong>{reviewPrice(locale)}</strong></p>
            {[p.scope, p.limit, checkPageCopy[locale].paidFiles, p.delivery, p.invoice,
              p.credit + ' ' + p.gift, p.once, p.audit + ' ' + p.responsibility].map(line => (
              <p className="mt-4" key={line}>{line}</p>
            ))}
          </section>}
        </div>
      </div>
    </div>
  );
}
