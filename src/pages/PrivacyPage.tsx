import { useI18n } from '../i18n/context';
import PageHeader from '../components/PageHeader';

export default function PrivacyPage() {
  const { t } = useI18n();

  return (
    <div className="inside">
      <PageHeader title={t.privacy.title}>
        <p className="text-sm text-ink-700/75">{t.privacy.lastUpdated}</p>
      </PageHeader>

      <div className="inside-content wrap inside-short">
        <div className="divide-y divide-ink-900/10">
          {t.privacy.sections.map((section, i) => (
            <section key={i} className="py-8 first:pt-0 last:pb-0">
              <h2 className="flex items-baseline gap-4 text-xl sm:text-2xl mb-4">
                <span className="text-base text-brand-600 tabular-nums shrink-0">{String(i + 1).padStart(2, '0')}</span>
                {section.title}
              </h2>
              <p className="sm:pl-9">{section.content}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
