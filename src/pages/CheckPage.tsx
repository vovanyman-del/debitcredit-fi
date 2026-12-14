import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ReviewExample from '../signature/ReviewExample';
import '../signature/reviewExample.css';
import Wordmark from '../components/Wordmark';
import { CheckReport } from '../components/check/CheckReport';
import { CheckUpload } from '../components/check/CheckUpload';
import { clearPendingFiles, pendingFiles } from '../components/check/pendingFiles';
import { CHECK_PAID_OPEN } from '../data/checkOrder';
import { useI18n } from '../i18n/context';
import { checkLink } from '../i18n/checkLink';
import { checkSummary } from '../i18n/world/checkSummary';
import { ReviewSteps, ReviewOffer, ReviewComparison, ReviewQuestions } from '../components/check/ReviewService';
import { checkPageCopy } from '../i18n/world/check';
import { Arrow } from './InsideDetails';

export default function CheckPage() {
  const { locale, localePath } = useI18n();
  const copy = checkLink[locale];
  const page = checkPageCopy[locale];
  const consult = localePath('/yhteystiedot?source=tarkistus#message');
  // The uploaded report only exists in this tab. The enquiry opens separately
  // with a generic message, without file names, amounts or a report in storage.
  const discuss = (style: string) => <Link className={style} to={consult} target="_blank" rel="noopener noreferrer">
    {copy.consult}<span className="check-sr-only"> {checkSummary[locale].newTab}</span><Arrow outward />
  </Link>;
  const example = useRef<HTMLDetailsElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState(pendingFiles);
  const sampleSelection = useState<number>();
  const [ordering, setOrdering] = useState(false);
  function openOrder() {
    setOrdering(true);
    requestAnimationFrame(() => {
      const heading = document.getElementById('check-order-success') ?? document.getElementById('order-heading');
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'start' });
    });
  }

  function showExample() {
    const target = example.current;
    if (!target) return;
    target.open = true;
    target.querySelector('summary')?.focus({ preventScroll: true });
    target.scrollIntoView();
  }

  function printReport(target: 'example' | 'result') {
    const element = content.current;
    if (!element) return;
    element.dataset.print = target;
    window.addEventListener('afterprint', () => { delete element.dataset.print; }, { once: true });
    window.print();
  }

  return (
    <div className="inside check-page">
      <CheckUpload locale={locale} initialFiles={files} onInitialFilesUsed={() => {
        clearPendingFiles();
        setFiles(undefined);
      }}
        showExample={showExample}
        consult={discuss('review-consult')}
        renderReport={(results, stats) => {
          const offer = CHECK_PAID_OPEN && <ReviewOffer key="offer" openOrder={openOrder} ordering={ordering} stats={stats} />;
          return (
          <div ref={content} className="check-page-content wrap">
            <div className="check-print-brand"><Wordmark /><span>{copy.short}</span></div>
            {results && <section className="check-page-result">
              {results}
              <div className="check-report-actions">
                <button type="button" onClick={() => printReport('result')} className="pill dark">{page.savePdf}<Arrow outward /></button>
                {discuss('inside-link')}
              </div>
            </section>}
            {results && offer}
            <ReviewSteps openOrder={openOrder} />
            <details ref={example} className="check-page-example" open={!results}>
              <summary>{copy.exampleTitle}<span aria-hidden="true" /></summary>
              <div>
                <ReviewExample locale={locale} select={sampleSelection[1]} />
                <div id="sample-report" tabIndex={-1}>
                  <CheckReport locale={locale} sampleSelection={sampleSelection} />
                </div>
                <div className="check-report-actions">
                  <button type="button" onClick={() => printReport('example')} className="pill dark">{page.savePdf}<Arrow outward /></button>
                </div>
              </div>
            </details>
            {CHECK_PAID_OPEN && <ReviewComparison openOrder={openOrder} />}
            {!results && offer}
            <ReviewQuestions />
          </div>
        ); }}
      />
    </div>
  );
}
