import { useEffect, useRef, useState } from 'react';
import { type Locale } from '../i18n/locale';
import { formatDate, money } from '../i18n/format';
import { usePaperSwipe } from './usePaperSwipe';
import { Arrow } from '../pages/InsideDetails';
import { checkUploadCopy, findingText, worldCheck } from '../i18n/world/check';
import { checkFindings, checkSample, type CheckFindingId } from '../world/data/checkSample';

const labels = {
  fi: { expense: 'Kirjattu kuluksi', transfer: 'Tilisiirto?', received: 'Tallennettu' },
  ru: { expense: 'Записано в расходы', transfer: 'Перевод?', received: 'Загружено' },
  en: { expense: 'Booked as an expense', transfer: 'Transfer?', received: 'Uploaded' },
  uk: { expense: 'Записано у витрати', transfer: 'Переказ?', received: 'Завантажено' },
  et: { expense: 'Kuludesse kantud', transfer: 'Ülekanne?', received: 'Üles laaditud' },
} satisfies Record<Locale, Record<string, string>>;

const cases: CheckFindingId[] = ['transfer', 'duplicate'];

function Evidence({ locale, id }: { locale: Locale; id: CheckFindingId }) {
  const words = labels[locale];
  const { invoice } = checkFindings.duplicate;
  const { cents, date } = checkFindings.transfer;
  const records = id === 'duplicate'
    ? invoice.received.map(day => ({
        title: invoice.supplier,
        note: words.received,
        day,
        value: invoice.total,
      }))
    : [words.expense, words.transfer].map(title => ({
        title,
        note: worldCheck[locale].sections.bank,
        day: date,
        value: cents,
      }));

  return (
    <div className="rv-evidence" aria-hidden="true">
      {records.map((record, i) => (
        <div className="rv-proof" key={i}>
          <div className="rv-proof-top"><span>Debit Credit</span>0{i + 1}</div>
          <strong>{record.title}</strong>
          <div className="rv-proof-data">
            <span>{id === 'duplicate' && <b>№ {invoice.number}</b>}{record.note}</span>
            <time>{formatDate(record.day, locale)}</time>
          </div>
          <b className="rv-proof-amount">{money(record.value, locale)}</b>
        </div>
      ))}
    </div>
  );
}

// Both illustrations describe the existing sample report only. They never receive user files.
export default function ReviewExample({ locale, select }: { locale: Locale; select: (index: number) => void }) {
  const words = worldCheck[locale];
  const [picked, pick] = useState<CheckFindingId>('transfer');
  const example = useRef<HTMLElement>(null);
  const swipe = usePaperSwipe(direction => pick(cases[(cases.indexOf(picked) + direction + cases.length) % cases.length]));
  const section = checkSample.findIndex(entry => entry.findings.some(finding => finding === picked));

  useEffect(() => {
    const node = example.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.shown = '';
      observer.disconnect();
    }, { threshold: .22 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="rv-example" aria-label={words.example} ref={example}>
      <div className="rv-reading">
        <p className="rv-fiction">{words.example}</p>
        <div className="rv-choices" role="group" aria-label={words.findingsLabel}>
          {cases.map((finding, i) => (
            <button type="button" key={finding} aria-pressed={finding === picked} onClick={() => pick(finding)}>
              <span>0{i + 1}</span> {words.findingTitles[finding]}
            </button>
          ))}
        </div>
        <p className="rv-explanation" aria-live="polite" aria-atomic="true">
          {cases.map(id => <span key={id} aria-hidden={id !== picked}>{findingText(id, locale)}</span>)}
        </p>
        <a href="#sample-report" className="rv-open" onClick={() => select(section)}>
          {checkUploadCopy[locale].result}<Arrow />
        </a>
      </div>
      <div className="rv-compare" {...swipe}><Evidence key={picked} locale={locale} id={picked} /></div>
    </section>
  );
}
