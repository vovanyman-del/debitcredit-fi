import type { Locale } from '../../i18n/context';
import type { UploadFinding, UploadReview } from '../../check/upload-review';
import { fill, formatDate, money } from '../../i18n/format';
import { checkUploadCopy, findingText, worldCheck } from '../../i18n/world/check';
import { checkFindings, checkSample, type CheckFindingId, type CheckSection } from '../../world/data/checkSample';
import ReportBook from './ReportBook';
import './check.css';
import './check-notes.css';

const findings = checkSample.flatMap(({ id, status, findings }) =>
  findings.map((finding) => ({ id, status, finding, cents: findingAmount(finding) })),
);

function findingAmount(id: CheckFindingId) {
  const finding = checkFindings[id];
  return 'invoice' in finding ? finding.invoice.total : finding.cents;
}

function CheckAmounts({ locale }: { locale: Locale }) {
  const copy = worldCheck[locale];
  return (
    <div className="check-sr-only">
      <table>
        <caption>{copy.findingsLabel}</caption>
        <tbody>
          {findings.map(({ finding, cents }) => (
            <tr key={finding}>
              <th scope="row">{copy.findingTitles[finding]}</th>
              <td>{money(cents, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function uploadFindingText(finding: UploadFinding, locale: Locale) {
  const template = checkUploadCopy[locale][finding.kind];
  return fill(template, {
    ...finding,
    ...('amount' in finding && { amount: money(finding.amount, locale) }),
    ...('date' in finding && { date: formatDate(finding.date, locale) }),
    ...('month' in finding && { month: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(finding.month + '-01')) }),
    ...('ratio' in finding && { ratio: new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(finding.ratio) }),
    ...('actual' in finding && { actual: money(finding.actual, locale), expected: money(finding.expected, locale) }),
    ...('assets' in finding && { assets: money(finding.assets, locale), liabilities: money(finding.liabilities, locale) }),
  });
}

export function CheckReport({ locale, headingLevel = 2, review }: { locale: Locale; headingLevel?: 1 | 2; review?: UploadReview }) {
  const copy = worldCheck[locale];
  const live = checkUploadCopy[locale];
  const sections: readonly CheckSection[] = review ? checkSample.map(({ id }) => {
    const count = review.findings.filter(finding => finding.section === id).length;
    return { id, count, status: count ? 'ask' : review.checked.includes(id) ? 'ok' : 'unchecked' };
  }) : checkSample;
  const reviewStatus = review && live.reviewStatus;
  const Title = headingLevel === 1 ? 'h1' : 'h2';
  const FindingsHeading = headingLevel === 1 ? 'h2' : 'h3';
  const FindingHeading = headingLevel === 1 ? 'h3' : 'h4';

  return (
    <article className="check-report" lang={locale}>
      <header className="check-report-header">
        {!review && <p className="check-example">{copy.example}</p>}
        <Title>{live.result}</Title>
        <p className="check-coverage">
          {copy.coverage.replace('{n}', String(sections.filter(({ status }) => status !== 'unchecked').length))} {copy.documentsScope}
        </p>
      </header>
      <ReportBook locale={locale} sections={sections} reviewStatus={reviewStatus}
        detail={section=>{
          if (review) return review.findings.find(item=>item.section===section.id)?.file;
          const item = findings.find(f=>f.id===section.id);
          return item && money(item.cents,locale);
        }}/>
      {(!review || review.findings.length > 0) && (
        <section className="check-findings check-notes">
          <FindingsHeading>{copy.findingsLabel}</FindingsHeading>
          {!review && <CheckAmounts locale={locale} />}
          <ol className="check-notes-list" role="list">
            {review ? sections.flatMap(({ id }) => review.findings.filter(item => item.section === id)).map((item, index) => (
              <li key={index}>
                <span className="check-note-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <bdi className="check-note-source">{item.file}</bdi>
                  <FindingHeading>{copy.sections[item.section]}</FindingHeading>
                  <p>{uploadFindingText(item, locale)}</p>
                </div>
                {'amount' in item && <span className="check-note-amount" aria-hidden="true">{money(item.amount, locale)}</span>}
              </li>
            )) : findings.map(({ id, finding, cents }, index) => (
              <li key={finding}>
                <span className="check-note-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <span className="check-note-source">{copy.sections[id]}</span>
                  <FindingHeading>{copy.findingTitles[finding]}</FindingHeading>
                  <p>{findingText(finding, locale)}</p>
                </div>
                <span className="check-note-amount" aria-hidden="true">{money(cents, locale)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <footer className="check-disclaimer check-notes-end">{copy.disclaimer}</footer>
    </article>
  );
}
