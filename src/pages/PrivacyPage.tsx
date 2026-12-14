import { useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { giftTexts } from '../i18n/world/gift';
import PageHeader from '../components/PageHeader';
import './privacy-dialog.css';

const orderData = {
  fi: 'Tarkistusta tilatessasi kysymme lisäksi yritysmuodon, mahdollisen Y-tunnuksen, tilikauden, ohjelman ja ehtojen hyväksynnän. Maksuttomasta tarkistuksesta välitetään vain havaintojen ja tarkistettujen osioiden lukumäärät. Kirjanpitoaineiston toimitat Vaavossa.',
  ru: 'При заказе проверки мы также запрашиваем форму компании, Y-tunnus при наличии, финансовый год, программу и согласие с условиями. Из бесплатного отчёта передаются только количество вопросов и число проверенных разделов. Материалы для бухгалтера вы передаёте в Vaavo.',
  en: 'For a review we also ask for your company type, Business ID if available, financial year, software and acceptance of the terms. Only the counts of findings and sections checked are shared from a free report. You provide records through Vaavo.',
  et: 'Kontrolli tellimisel küsime ka ettevõtlusvormi, võimalusel registrikoodi, majandusaastat, programmi ja tingimustega nõustumist. Tasuta aruandest edastame ainult tähelepanekute ja kontrollitud osade arvu. Dokumendid esitad Vaavos.',
  uk: 'Для замовлення перевірки також просимо вказати форму компанії, Y-tunnus за наявності, фінансовий рік, програму та згоду з умовами. З безкоштовного звіту передаються лише кількість питань і число перевірених розділів. Матеріали ви передаєте у Vaavo.',
};

function PrivacySections() {
  const { t, locale } = useI18n();
  return (
    <div className="divide-y divide-ink-900/10">
      {t.privacy.sections.map((section, i) => (
        <section key={i} className="py-8 first:pt-0 last:pb-0">
          <h2 className="flex items-baseline gap-4 text-xl sm:text-2xl mb-4">
            <span className="text-base text-brand-600 tabular-nums shrink-0">{String(i + 1).padStart(2, '0')}</span>
            {section.title}
          </h2>
          <p className="sm:pl-9">{section.content}</p>
          {i === 1 && <p className="sm:pl-9 mt-3">{orderData[locale]}</p>}
        </section>
      ))}
    </div>
  );
}

export function ContactPrivacy() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const policy = ref.current!;
    policy.showModal();
    return () => policy.close();
  }, []);
  function dismiss() {
    navigate(-1);
  }
  return (
    <dialog className="contact-policy" ref={ref} aria-labelledby="policy-title"
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="policy-sheet">
        <div className="policy-bar">
          <span>{t.privacy.lastUpdated}</span>
          <button type="button" onClick={dismiss}>{giftTexts[locale].close} <span aria-hidden="true">×</span></button>
        </div>
        <h1 id="policy-title">{t.privacy.title}</h1>
        <PrivacySections />
      </div>
    </dialog>
  );
}

export default function PrivacyPage() {
  const { t } = useI18n();

  return (
    <div className="inside">
      <PageHeader title={t.privacy.title}>
        <p className="text-sm text-ink-700/75">{t.privacy.lastUpdated}</p>
      </PageHeader>

      <div className="inside-content wrap inside-short">
        <PrivacySections />
      </div>
    </div>
  );
}
