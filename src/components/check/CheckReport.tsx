import { useRef, useState, type ReactNode } from 'react';
import { Arrow } from '../../pages/InsideDetails';
import type { Locale } from '../../i18n/context';
import type { UploadFinding, UploadReview } from '../../check/upload-review';
import { fill, formatDate, money, plural } from '../../i18n/format';
import { checkUploadCopy, findingText, worldCheck } from '../../i18n/world/check';
import { checkSummary, findingLabels, questionsForReview } from '../../i18n/world/checkSummary';
import { checkFindings, checkSample, type CheckFindingId, type CheckSection } from '../../world/data/checkSample';
import ReportBook, { type ReportSelection } from './ReportBook';
import './check.css';
import './check-notes.css';
import './check-summary.css';

const findings = checkSample.flatMap(({ id, findings }) =>
  findings.map(finding => ({ id, finding, cents: findingAmount(finding) })),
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

function describe(item: UploadFinding, locale: Locale) {
  const copy = worldCheck[locale];
  const title = item.kind === 'duplicate' || item.kind === 'payrollDuplicate' ? copy.findingTitles.duplicate
    : Object.hasOwn(findingLabels, item.kind) ? findingLabels[item.kind as keyof typeof findingLabels][locale]
    : copy.sections[item.section];
  // Show the magnitude of an existing discrepancy in cents. A balance keeps
  // its sign. Never combine unrelated balances or infer a duplicate's value.
  const gap = 'actual' in item ? Math.abs(item.actual - item.expected)
    : 'assets' in item ? Math.abs(item.assets - item.liabilities) : undefined;
  const cents = 'amount' in item ? item.amount : gap;
  return {
    id: item.section, source: item.file, title, text: uploadFindingText(item, locale),
    question: Object.hasOwn(questionsForReview, item.kind) ? questionsForReview[item.kind as keyof typeof questionsForReview][locale] : undefined,
    difference: gap !== undefined,
    amount: cents === undefined ? undefined : money(cents, locale),
    date: 'date' in item ? formatDate(item.date, locale) : undefined,
  };
}

function goTo(node?: HTMLElement | null) {
  if (!node) return;
  node.focus({preventScroll: true});
  node.scrollIntoView({block: 'start'});
}

export function CheckReport({ locale, headingLevel = 2, review, sampleSelection, consult, onChoose, limitation }: {
  locale: Locale;
  headingLevel?: 1 | 2;
  review?: UploadReview;
  sampleSelection?: ReportSelection;
  consult?: ReactNode;
  limitation?: string;
  onChoose?: () => void;
}) {
  const head = useRef<HTMLElement>(null);
  const list = useRef<HTMLElement>(null);
  const selection = useState<number>();
  const [picked, pick] = sampleSelection ?? selection;
  const copy = worldCheck[locale];
  const live = checkUploadCopy[locale];
  const summary = checkSummary[locale];
  const sections: readonly CheckSection[] = review ? checkSample.map(({ id }) => {
    const count = review.findings.filter(finding => finding.section === id).length;
    return { id, count, status: count ? 'ask' : review.checked.includes(id) ? 'ok' : 'unchecked' };
  }) : checkSample;
  const checked = sections.filter(({ status }) => status !== 'unchecked').length;
  const notes = review
    ? sections.flatMap(({id}) => review.findings.filter(item => item.section === id).map(item => describe(item, locale)))
    : findings.map(({id, finding, cents}) => ({
      id, title: copy.findingTitles[finding], text: findingText(finding, locale),
      source: copy.sections[id], question: undefined, difference: false, amount: money(cents,locale), date: undefined,
    }));
  const count = notes.length;
  const Title = headingLevel === 1 ? 'h1' : 'h2';
  const FindingsHeading = headingLevel === 1 ? 'h2' : 'h3';
  const FindingHeading = headingLevel === 1 ? 'h3' : 'h4';
  const limit = 4;
  function showFinding(index: number) {
    pick(sections.findIndex(s => s.id === notes[index].id));
    goTo(list.current?.querySelectorAll<HTMLLIElement>('.check-notes-list > li')[index]);
  }

  return (
    <article className="check-report" lang={locale}>
      <header ref={head} tabIndex={-1} className="check-report-header review-summary" data-empty={!count || undefined}>
        <div className="review-intro">
          <p className="check-example">{review ? live.result : copy.example}</p>
          <Title>{count > 0
            ? <><em>{count}</em>{' '}{plural(count, summary.questions, locale)}</>
            : checked ? summary.clear : summary.missing}</Title>
          <p className="check-coverage">{copy.coverage.replace('{n}', String(checked))} {copy.documentsScope}</p>
          {limitation && <p className="review-scope">{limitation}</p>}
          {!count && checked < sections.length && <p className="review-instruction">{summary.moreData}</p>}
          <div className="review-actions">
            {count > 0 && <button className="pill light" type="button" onClick={()=>goTo(list.current)}>
              {count > limit ? summary.all : summary.detail}<Arrow/>
            </button>}
            {!count && onChoose && <button className="pill light" type="button" onClick={onChoose}>{live.chooseFiles}<Arrow/></button>}
            {!!checked && consult}
          </div>
        </div>
        {count > 0 && <ol className="review-index" role="list">
          {notes.slice(0,limit).map((note,i) => (
            <li key={i}>
              <button type="button" onClick={()=>showFinding(i)}>
                <span className="review-ordinal" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
                <span>{note.title}</span>
                <span className={note.amount ? 'review-value' : 'review-date'}>
                  {note.difference && <span className="check-sr-only">{summary.difference} </span>}
                  {note.amount ?? note.date}
                </span>
                <Arrow/>
              </button>
            </li>
          ))}
        </ol>}
      </header>
      {!!checked && <ReportBook locale={locale} sections={sections} reviewStatus={review && live.reviewStatus}
        selection={[picked, pick]}
        detail={section=>{
          const note = notes.find(n=>n.id===section.id);
          return note?.amount ?? note?.source;
        }}/>}
      {count > 0 && (
        <section ref={list} tabIndex={-1} className="check-findings check-notes">
          <FindingsHeading>{copy.findingsLabel}</FindingsHeading>
          {!review && <CheckAmounts locale={locale} />}
          <ol className="check-notes-list" role="list">
            {notes.map((item, index) => (
              <li key={index} tabIndex={-1}>
                <span className="check-note-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <span className="check-note-source">
                    {review && <>{copy.sections[item.id]} <span aria-hidden="true">·</span> </>}<bdi>{item.source}</bdi>
                  </span>
                  <FindingHeading>{item.title}</FindingHeading>
                  <p>{item.text}</p>
                  {item.question && <p className="review-question">{item.question}</p>}
                </div>
                {item.amount && <span className="check-note-amount" aria-hidden={item.difference ? undefined : true}>
                  {item.difference && <small>{summary.difference}</small>}{item.amount}
                </span>}
              </li>
            ))}
          </ol>
          <button type="button" className="review-back" onClick={()=>goTo(head.current)}>{summary.back}<Arrow/></button>
        </section>
      )}
      <footer className="check-disclaimer check-notes-end">{review ? summary.help : copy.disclaimer}</footer>
    </article>
  );
}

