import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Wordmark from '../components/Wordmark';
import { CheckReport } from '../components/check/CheckReport';
import { CheckUpload } from '../components/check/CheckUpload';
import { clearPendingFiles, pendingFiles } from '../components/check/pendingFiles';
import { CHECK_PAID_OPEN } from '../data/checkOrder';
import { useI18n } from '../i18n/context';
import { checkLink } from '../i18n/checkLink';
import { checkPageCopy, checkUploadCopy } from '../i18n/world/check';
import { Arrow } from './InsideDetails';
import './check-page.css';

export default function CheckPage() {
  const { locale, localePath } = useI18n();
  const copy = checkLink[locale];
  const page = checkPageCopy[locale];
  const consult = localePath('/yhteystiedot?source=tarkistus#message');
  const example = useRef<HTMLDetailsElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState(pendingFiles);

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
        renderReport={results => (
          <div ref={content} className="check-page-content wrap">
            <div className="check-print-brand"><Wordmark /><span>{copy.short}</span></div>
            {results && <section className="check-page-result">
              {results}
              <div className="check-report-actions">
                <button type="button" onClick={() => printReport('result')} className="pill dark">{page.savePdf}<Arrow outward /></button>
                <Link className="inside-link" to={consult}>{copy.consult}<Arrow outward /></Link>
              </div>
            </section>}
            <details ref={example} className="check-page-example" open={!results}>
              <summary>{copy.exampleTitle}<span aria-hidden="true" /></summary>
              <div>
                <CheckReport locale={locale} />
                <div className="check-report-actions">
                  <button type="button" onClick={() => printReport('example')} className="pill dark">{page.savePdf}<Arrow outward /></button>
                </div>
              </div>
            </details>
            <section className="check-page-advice">
              <div>
                <h2>{page.paidTitle}</h2>
                <p>{checkUploadCopy[locale].reviewTerms}</p>
                {CHECK_PAID_OPEN && <p>{page.scope}</p>}
              </div>
              <div>
                <Link className="pill dark" to={consult}>{copy.consult}<Arrow outward /></Link>
                <Link className="inside-link" to={localePath('/hinnasto')}>{page.choosePackage}<Arrow outward /></Link>
              </div>
            </section>
          </div>
        )}
      />
    </div>
  );
}
