import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import type { ColumnMapping, ColumnRole, MappingPreview } from '../../check';
import { completedPercent, observeProgress, remainingTime, startEstimate } from '../../check/eta';
import type { ReadProgress } from '../../check/progress';
import { createUploadReader } from '../../check/upload-client';
import type { UploadRequest, UploadResult } from '../../check/upload-reader';
import type { Locale } from '../../i18n/context';
import { money, plural } from '../../i18n/format';
import { checkSummary } from '../../i18n/world/checkSummary';
import { checkPageCopy, checkProgressCopy, checkReaderCopy, checkUploadCopy, worldCheck } from '../../i18n/world/check';
import { checkFileRows } from '../../i18n/world/checkFileRows';
import { checkColumns } from '../../i18n/world/checkColumns';
import { lines } from '../../check/schema';
import { statementLabels } from '../../check/statement';
import { CheckReport } from './CheckReport';
import { checkFormats, checkLink } from '../../i18n/checkLink';
import { Arrow } from '../../pages/InsideDetails';
import ReviewPortfolio from '../../signature/ReviewPortfolio';
import FileDropOverlay from './FileDropOverlay';
import { useWindowFileDrop } from './useWindowFileDrop';
import './check-upload.css';

function ColumnPicker({ preview, locale, apply }: {
  preview: MappingPreview;
  locale: Locale;
  apply: (columns: ColumnMapping) => void;
}) {
  const copy = worldCheck[locale];
  const labels = checkColumns[locale];
  const [columns, setColumns] = useState(preview.suggested);
  const [mode, setMode] = useState(columns.debit !== undefined || columns.credit !== undefined ? 'split' : columns.side === undefined ? 'single' : 'flag');
  const sides = labels.table.debit + ' / ' + labels.table.credit;
  const roles: [ColumnRole, string, boolean][] = [
    ['date', labels.labels.date, true],
    ['account', labels.table.account, true],
  ];
  if (mode === 'split') roles.push(['debit', labels.table.debit, true], ['credit', labels.table.credit, true]);
  else {
    roles.push(['amount', labels.table.total, true]);
    if (mode === 'flag') roles.push(['side', sides, true]);
    else roles.push(['voucher', labels.labels.number, false]);
  }
  const selected: ColumnMapping = {};
  for (const [role] of roles) if (columns[role] !== undefined) selected[role] = columns[role];
  if (mode !== 'single' && columns.voucher !== undefined) selected.voucher = columns.voucher;
  const used = Object.values(selected);
  const ready = roles.every(([role, , required]) => !required || selected[role] !== undefined)
    && used.length === new Set(used).size;
  return (
    <form onSubmit={event => { event.preventDefault(); if (ready) apply(selected); }}>
      <p>{copy.status.ask}</p>
      <div className="check-upload-table">
        <table>
          <thead><tr>{preview.header.map((label, index) => <th key={index}>{label || index + 1}</th>)}</tr></thead>
          <tbody>{preview.rows.map((row, i) => <tr key={i}>{preview.header.map((_, j) => <td key={j}>{row[j]}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <select aria-label={labels.table.total} value={mode} onChange={event => setMode(event.target.value)}>
        <option value="single">{labels.table.total}</option>
        <option value="split">{sides}</option>
        <option value="flag">{labels.table.total} + {sides}</option>
      </select>
      <div className="check-upload-columns">
        {roles.map(([role, label, required]) => (
          <label key={role}>
            {label}
            <select aria-label={label} required={required} value={columns[role] ?? ''} onChange={event => {
              const value = event.target.value;
              setColumns(current => ({ ...current, [role]: value === '' ? undefined : Number(value) }));
            }}>
              <option value="">—</option>
              {preview.header.map((header, index) => (
                <option key={index} value={index} disabled={used.includes(index) && columns[role] !== index}>{header || index + 1}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button type="submit" className="pill dark" disabled={!ready}>{copy.title}</button>
    </form>
  );
}

interface Counts { done: number; total: number; seconds: number }
interface Processing extends Counts {
  percent: number;
  active: boolean;
  files: { name: string; event?: ReadProgress }[];
}

const countsText = (template: string, done: number, total: number) => template.replace('{done}', String(done)).replace('{total}', String(total));

function fileStatus(copy: typeof checkProgressCopy[Locale], event?: ReadProgress) {
  if (!event) return copy.queued;
  if (event.phase === 'pages') return countsText(copy.pages, Math.min(event.done + 1, event.total), event.total);
  if (event.phase === 'open' && event.unit === 'file') return countsText(copy.archive, event.done, event.total);
  return copy[event.phase];
}

function remainingText(copy: typeof checkProgressCopy[Locale], seconds: number) {
  const time = seconds > 60 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
    : copy.seconds.replace('{count}', String(seconds));
  return copy.remaining.replace('{time}', time);
}

export function CheckUpload({ locale, initialFiles, onInitialFilesUsed, showExample, renderReport, consult }: {
  consult?: ReactNode;
  locale: Locale;
  initialFiles?: File[];
  onInitialFilesUsed?: () => void;
  showExample: () => void;
  renderReport?: (results: ReactNode | null, stats?: { findings: number; checked: number }) => ReactNode;
}) {
  const page = checkPageCopy[locale];
  const reader = checkReaderCopy[locale];
  const copy = checkUploadCopy[locale];
  const progressCopy = checkProgressCopy[locale];
  const [uploads, setUploads] = useState<UploadResult[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [processing, setProcessing] = useState<Processing>();
  const [announcement, setAnnouncement] = useState<Counts | 'error' | 'stopped'>();
  const session = useRef<ReturnType<typeof createUploadReader> | undefined>(undefined);
  const input = useRef<HTMLInputElement>(null);
  const files = useRef<File[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => () => {
    clearInterval(timer.current);
    session.current?.close();
  }, []);

  function reset() {
    clearInterval(timer.current);
    session.current?.close();
    session.current = undefined;
    files.current = [];
    setUploads([]);
    setSelectedFiles([]);
    setProcessing(undefined);
  }

  function run(request: UploadRequest, pending: File[]) {
    const activeSession = session.current!;
    const start = performance.now();
    let estimate = startEstimate(pending, start);
    const events: (ReadProgress | undefined)[] = pending.map(() => undefined);
    let seconds = remainingTime(estimate, start);
    let nextAnnouncement = start + 5000;
    function show(active: boolean) {
      const now = performance.now();
      if (active) seconds = remainingTime(estimate, now, seconds) || seconds;
      const counts = { done: events.filter(event => event?.phase === 'done').length, total: pending.length, seconds: active ? Math.max(1, Math.round(seconds)) : 0 };
      setProcessing({ ...counts, active, percent: active ? Math.min(99, completedPercent(estimate)) : 100,
        files: pending.map((file, index) => ({ name: file.name, event: events[index] })) });
      if (!active || now >= nextAnnouncement) {
        setAnnouncement(counts);
        nextAnnouncement = now + 5000;
      }
    }
    setAnnouncement(undefined);
    show(true);
    timer.current = setInterval(() => show(true), 100);

    activeSession.run(request, message => {
      if (session.current !== activeSession) return;
      if (message.type === 'progress') {
        const index = request.type === 'load' ? message.index : 0;
        events[index] = message.event;
        estimate = observeProgress(estimate, index, message.event, performance.now());
      } else if (message.type === 'result') {
        clearInterval(timer.current);
        setUploads(message.uploads);
        show(false);
        if (!message.uploads.some(upload => upload.books.some(book => book.question?.mapping))) {
          activeSession.close();
          session.current = undefined;
          files.current = [];
        }
      } else if (message.type === 'error') {
        reset();
        setAnnouncement('error');
      }
    });
  }

  function load(selected: File[]) {
    if (!selected.length) return;
    // The comparison button and drag-and-drop can start a check far below the result.
    const outside = input.current?.closest('.check-sky')?.getBoundingClientRect();
    if (outside && outside.bottom < 100) {
      requestAnimationFrame(() => document.querySelector('.check-feedback')?.scrollIntoView({ block: 'start' }));
    }
    reset();
    setSelectedFiles(selected.map(file => file.name));
    files.current = selected;
    session.current = createUploadReader();
    run({ type: 'load', files: selected }, selected);
  }

  const loadInitialFiles = useEffectEvent((selected: File[]) => {
    load(selected);
    onInitialFilesUsed?.();
  });

  useEffect(() => {
    if (!initialFiles?.length) return;
    // Let the first mount settle before starting the Worker (including in StrictMode).
    const kickoff = setTimeout(() => loadInitialFiles(initialFiles), 0);
    return () => clearTimeout(kickoff);
  }, [initialFiles]);

  const completionText = ({ done, total }: Counts) => done === 1 && total === 1
    ? progressCopy.done
    : countsText(progressCopy.files, done, total);

  const intro = checkLink[locale];
  const dragging = useWindowFileDrop(selected => load(selected));
  const choose = () => input.current?.click();
  const books = uploads.flatMap(upload => upload.books);
  const reviews = books.flatMap(book => book.review ?? []);
  const checked = reviews.flatMap(review => review.checked);
  const findings = reviews.flatMap(review => review.findings);
  const summary = checkSummary[locale];
  const partial = books.some(book => !(book.report?.rowCount || book.transactions?.length || book.statement?.rows.length || book.balances?.length));
  const limitation = partial && (checked.length || findings.length) ? copy.sourceNeedsReview
    : books.some(book => book.report?.unverifiedStatements) ? copy.unverifiedStatements : undefined;
  const verdict = findings.length ? findings.length + ' ' + plural(findings.length, summary.questions, locale)
    : checked.length ? summary.clear : summary.missing;
  const controls = <div className="page-sky check-sky check-drop-zone" data-dragging={dragging || undefined}>
      <div className="wrap">
        <div className="check-upload-controls">
        <p className="kicker">{page.privacy}</p>
        <h1>{intro.pageTitle}</h1>
        <p className="page-intro">{intro.description}</p>
        <input ref={input} type="file" multiple hidden onChange={event => {
          load(Array.from(event.target.files ?? []));
          event.target.value = '';
        }} />
        <div className="rv-buttons">
          <button type="button" id="check-files" className="check-choose-files pill light" onClick={choose}>{copy.chooseFiles}<Arrow outward /></button>
          <button type="button" className="inside-link check-example-link" onClick={showExample}>
            {page.viewExample}<Arrow />
          </button>
        </div>
        <p className="rv-drop-line">{intro.dropLine}</p>
        <p className="rv-formats">{checkFormats}</p>
       </div>
       <ReviewPortfolio label={copy.chooseFiles} hint={intro.drop} choose={choose} dragging={dragging} busy={processing?.active}/>
       <div className="check-feedback">
        <p className="check-selected-files" role="status">{selectedFiles.length > 0 && <>
          <strong>{copy.selectedFiles}</strong> · {selectedFiles.length === 1 ? <bdi>{selectedFiles[0]}</bdi> : selectedFiles.length}
        </>}</p>
      <p className="check-sr-only" aria-live="polite" aria-atomic="true">{typeof announcement === 'object'
        ? `${completionText(announcement)}${announcement.seconds ? `. ${remainingText(progressCopy, announcement.seconds)}` : ''}`
        : announcement ? progressCopy[announcement] : ''}</p>
      {(announcement === 'stopped' || announcement === 'error') && <p>{progressCopy[announcement]}</p>}
      {processing && <div className="check-upload-progress">
        <div className="check-upload-progress-heading">
          <p className="check-upload-eta">{processing.active ? remainingText(progressCopy, processing.seconds)
            : completionText(processing)}</p>
          <span>{processing.percent}%</span>
        </div>
        <progress aria-label={progressCopy.label} value={processing.percent} max={100} />
        {processing.active && <p>{completionText(processing)}</p>}
        {processing.active && <ul>{processing.files.map(({ name, event }, index) => <li key={index}>
          <bdi>{name}</bdi> <span data-done={event?.phase === 'done' || undefined}>{event?.phase === 'done' && <span aria-hidden="true">✓ </span>}{fileStatus(progressCopy, event)}</span>
        </li>)}</ul>}
        {processing.active && <button type="button" onClick={() => { reset(); setAnnouncement('stopped'); }}>{progressCopy.stop}</button>}
        {!processing.active && <a className="check-result-link" href="#check-result"><span>{verdict}</span><Arrow /></a>}
      </div>}
       </div>
      </div>
    </div>;

  const results = !processing?.active && uploads.length > 0 ? (
    <div className="check-upload-results" id="check-result">
      <CheckReport locale={locale} consult={consult} onChoose={choose}
        limitation={limitation} review={{ checked, findings }} />
      {uploads.flatMap(({ name, books }, index) => books.map((book, bookIndex) => {
        const preview = book.question?.mapping;
        const hasData = Boolean(book.report?.rowCount || book.transactions?.length || book.statement?.rows.length || book.balances?.length);
        const notes = book.notices?.map(notice => reader.notices[notice]) ?? [];
        if (hasData && Object.keys(book.issues).some(issue => issue !== 'source is not a posting ledger')) notes.push(copy.sourceNeedsReview);
        if (!hasData) notes.push(book.question?.code === 'pdf-text-missing' ? page.exportTextPdf : page.exportAgain, page.accountantFallback);
        if (!preview && !notes.length) return null;
        return <section className="check-file-note" key={`${index}:${bookIndex}`}>
          <h3><bdi>{name}</bdi></h3>
          {notes.map(note => <p key={note}>{note}</p>)}
          {preview && <ColumnPicker preview={preview} locale={locale} apply={columns => {
            run({ type: 'map', fileIndex: index, bookIndex, mapping: { source: preview.source, headerRow: preview.headerRow, columns } }, [files.current[index]]);
          }} />}
        </section>;
      }))}
      <details className="check-file-details">
        <summary>{copy.fileDetails}</summary>
        {uploads.map(({ name, books }, index) => (
          <section key={index}>
            <h3><bdi>{name}</bdi></h3>
            {books.map((book, bookIndex) => {
              const { period, report } = book;
              const document = book.question?.documentType;
              const periodAmounts = book.balances?.some(row => row.periodCents !== undefined);
              const statementPeriods = [...new Set(book.statement?.rows.flatMap(row => row.series?.map(entry => entry.period) ?? []))];
              const annualPeriods = statementPeriods.length === 2 && statementPeriods.every(label => /^(?:kausi_|\d{1,2}\.\d{1,2}\.)?20\d\d$/.test(label));
              if (annualPeriods) statementPeriods.sort((a, b) => Number(b.slice(-4)) - Number(a.slice(-4)));
              const hasComparative = book.statement?.rows.some(row => row.comparative !== undefined);
              const columnTitle = (label: string, index: number) => {
                const year = index === 0 ? copy.currentYear : copy.previousYear;
                if (annualPeriods) return `${year} (${label.replace(/^kausi_/, '')})`;
                if (!/^\d+$/.test(label)) return label;
                return index < 2 ? year : copy.amountColumn.replace('{period}', label);
              };
              return <div key={bookIndex}>
                <p className="check-format">{book.format}</p>
                {document && <p>{reader.documents[document]}</p>}
                {Boolean(book.transactions?.length) && <div className="check-upload-table">
                  <table>
                    <caption>{reader.transactions} · {book.transactions!.length}</caption>
                    <tbody>{book.transactions!.map((row, i) => <tr key={i}>
                      <td><time dateTime={row.date}>{row.date}</time></td>
                      <th scope="row">{row.category}</th><td>{row.description}</td><td>{money(row.cents, locale)}</td>
                    </tr>)}</tbody>
                  </table>
                </div>}
                {report?.summary.source && <p>{reader.vatAdjusted} {reader.sourceAmounts} · {money(report.summary.source.debit, locale)} / {money(report.summary.source.credit, locale)}</p>}
                {report && <div className="check-file-rows">
                  <dl>
                    <div>
                      <dt>{checkColumns[locale].table.debit} / {checkColumns[locale].table.credit}</dt>
                      <dd>{money(report.summary.debit, locale)} / {money(report.summary.credit, locale)}</dd>
                    </div>
                    <div><dt>{checkFileRows[locale].total}</dt><dd>{report.rowCount}</dd></div>
                    <div><dt>{checkFileRows[locale].uncertain}</dt><dd>{report.questionRows}</dd></div>
                  </dl>
                  <p>{checkFileRows[locale].explanation}</p>
                </div>}
                {report?.unverifiedStatements && <p>{copy.unverifiedStatements}</p>}
                {!report && Boolean(book.balances?.length) && <div className="check-upload-table">
                  <table>
                    <caption>{periodAmounts && period ? `${period.from} – ${period.to}` : periodAmounts ? reader.periodAmount : reader.balances}</caption>
                    <thead><tr><th>{checkColumns[locale].table.account}</th>{periodAmounts ? <th>{reader.periodAmount}</th>
                      : <><th>{reader.opening}</th><th>{reader.closing}</th></>}</tr></thead>
                    <tbody>{book.balances!.map((row, i) => <tr key={i}>
                      <th scope="row">{[row.fiscalYear, row.account, row.accountName].filter(Boolean).join(' · ')}</th>
                      {periodAmounts ? <td>{row.periodCents === undefined ? '—' : money(row.periodCents, locale)}</td> : <>
                        <td>{row.openingCents === undefined ? '—' : money(row.openingCents, locale)}</td>
                        <td>{row.closingCents === undefined ? '—' : money(row.closingCents, locale)}</td>
                      </>}
                    </tr>)}</tbody>
                  </table>
                </div>}
                {report && <div className="check-upload-table">
                  <table><tbody>{(['assets', 'liabilities', 'profit'] as const).map(line => (
                    <tr key={line}><th scope="row">{statementLabels[line]?.[0]}</th>
                      <td>{report.unverifiedLines.includes(line) ? worldCheck[locale].status.unchecked : money(report.values[line], locale)}</td></tr>
                  ))}{Object.entries(lines).filter(([line]) => report.values[line as keyof typeof lines]).map(([line, label]) => (
                    <tr key={line}><th scope="row">{label}</th><td>{money(report.values[line as keyof typeof lines], locale)}</td></tr>
                  ))}</tbody></table>
                </div>}
                {book.statement && book.statement.rows.length > 0 && <div
                  className="check-upload-table"
                  data-comparison={(statementPeriods.length === 2 || (!statementPeriods.length && hasComparative)) || undefined}
                  role="region"
                  aria-label={name}
                  tabIndex={0}
                >
                  {/* Keep table roles in browsers that drop them when small-screen rows use grid. */}
                  <table role="table">
                    {book.statement.partial && <caption>{reader.partialStatement}</caption>}
                    <thead role="rowgroup">
                      <tr role="row">
                        <td role="cell" />
                        {statementPeriods.length ? statementPeriods.map((label, index) => (
                          <th key={label} role="columnheader" scope="col">{columnTitle(label, index)}</th>
                        )) : <>
                          <th role="columnheader" scope="col">{copy.currentYear}</th>
                          {hasComparative && <th role="columnheader" scope="col">{copy.previousYear}</th>}
                        </>}
                      </tr>
                    </thead>
                    <tbody role="rowgroup">{book.statement.rows.map((row, i) => (
                      <tr key={i} role="row">
                        <th role="rowheader" scope="row">{row.label}</th>
                        {statementPeriods.length && row.series ? statementPeriods.map(label => {
                          const entry = row.series?.find(item => item.period === label);
                          return <td key={label} role="cell">{entry ? money(entry.cents, locale) : '—'}</td>;
                        }) : <>
                          <td role="cell">{money(row.expected, locale)}</td>
                          {hasComparative && <td role="cell">{row.comparative === undefined ? '—' : money(row.comparative, locale)}</td>}
                        </>}
                      </tr>
                    ))}</tbody>
                  </table>
                </div>}
              </div>;
            })}
          </section>
        ))}
      </details>
    </div>
  ) : null;

  return (
    <section className="check-upload">
      <FileDropOverlay show={dragging} text={intro.dropNow} />
      {controls}
      {renderReport ? renderReport(results, results ? {
        findings: findings.length,
        checked: new Set([...checked, ...findings.map(finding => finding.section)]).size,
      } : undefined) : results}
    </section>
  );
}
