import { useRef, useEffect, useSyncExternalStore, type PointerEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import { Arrow } from './InsideDetails';
import { purchaseExamples, servicesCopy } from '../signature/servicesCopy';
import { printSheet } from '../signature/print';
import { useReadingPosition } from '../signature/servicesScroll';
import '../signature/services.css';
import '../signature/servicesJourney.css';

const steps = ['documents', 'review', 'payments', 'reports'] as const;

// The prerendered page has no query string. Let the router supply the
// example after hydration, including on a direct link to the invoice.
const subscribe = () => () => {};

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse') return;
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  target.style.setProperty('--tilt-x', (0.5 - (event.clientY - rect.top) / rect.height) * 13 + 'deg');
  target.style.setProperty('--tilt-y', ((event.clientX - rect.left) / rect.width - 0.5) * 17 + 'deg');
}

function Purchase({ stage, example }: { stage: number; example: number }) {
  const { locale } = useI18n();
  const copy = servicesCopy[locale];
  const { cents, date, paid } = purchaseExamples[example];
  const print = useRef<HTMLCanvasElement>(null);
  const proof = stage >= 2 ? 1 : 0;
  useEffect(() => {
    if (print.current) printSheet(print.current,example,proof,locale);
  },[example,proof,locale]);
  const amount = new Intl.NumberFormat(locale, { style:'currency', currency:'EUR' }).format(cents / 100);
  return (
    <div key={example} className="case-visual" data-stage={stage}
      onPointerMove={tilt}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--tilt-x');
        event.currentTarget.style.removeProperty('--tilt-y');
      }}>
      <div className="case-tilt" aria-hidden="true">
        <div className="case-stack">
          <div className="case-sheet" data-document={example}>
            <canvas ref={print} />
            <div className="case-stamp">{copy.stages[1]}</div>
          </div>
          <div className="case-bank">
            <div>{copy.payment}<span>{paid}</span></div>
            <b>−{amount}</b>
          </div>
          <div className="case-report">
            <div className="case-heading"><strong>{copy.expense}</strong><span>{copy.month}</span></div>
            <div className="case-bars">
              {[27, 24, 35, 29, 42, 63, 52, 48, 71, 84].map((value, i) =>
                <i key={i} style={{ height: value + '%', transitionDelay: i * 35 + 'ms' }} />)}
            </div>
            <div className="case-report-entry">{copy.subjects[example]}<span>{amount}</span></div>
          </div>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {copy.documents[example]} · {copy.subjects[example]} · {amount} · {stage === 2 ? paid : date}
      </span>
    </div>
  );
}

export default function HowWeWorkPage() {
  const { t, locale, localePath } = useI18n();
  const page = t.howWeWork;
  const copy = servicesCopy[locale];
  const { chapters, active } = useReadingPosition();
  const { search } = useLocation();
  const navigate = useNavigate();
  const requested = new URLSearchParams(search).get('example') === 'invoice' ? 1 : 0;
  const example = useSyncExternalStore(subscribe, () => requested, () => 0);
  const route = localePath('/nain-toimimme');
  const path = route + (example ? '?example=invoice#' : '#');

  function select(index: number) {
    if (index === example) return;
    const params = new URLSearchParams(search);
    params.set('example', index ? 'invoice' : 'receipt');
    navigate({ pathname: route, search: params.toString(), hash: '#' + steps[active] }, {
      replace: true, state: { preserveExampleScroll: true },
    });
  }

  return (
    <div className="inside">
      <PageHeader eyebrow={t.services.bookkeeping.title} title={page.title} subtitle={page.subtitle}
        signal={(active + example) / 4}>
        <Link to={localePath('/vaavo#video')} className="inside-link">
          {page.cta} <Arrow />
        </Link>
      </PageHeader>

      <div className="inside-content wrap casebook">
        <div className="case-intro">
          <h2>{copy.journey}</h2>
          <p>{page.intro}</p>
        </div>
        <div className="case-layout" ref={chapters}>
          <div className="case-theatre">
            <div className="case-modes">
              <span>{copy.example}</span>
              <div role="group" aria-label={copy.example}>
                {copy.documents.map((doc, i) =>
                  <button type="button" key={doc} aria-pressed={i === example} onClick={() => select(i)}>
                    {doc}
                  </button>
                )}
              </div>
            </div>
            <Purchase stage={active} example={example} />
            <div className="case-footer">
              <span key={active}>{copy.stages[active]}</span>
              <nav aria-label={page.title}>
                {steps.map((key, index) => (
                  <Link key={key} to={path + key}
                    aria-current={active === index ? 'step' : undefined}
                    aria-label={page.features[key].title}>{String(index + 1).padStart(2, '0')}</Link>
                ))}
              </nav>
            </div>
          </div>

          <ol className="case-steps">
            {steps.map((key, index) => (
              <li key={key} id={key} data-chapter={key} data-active={active === index}>
                <span>{String(index + 1).padStart(2, '0')}<em>{copy.people[index]}</em></span>
                <h2><Link to={path + key}>{page.features[key].title}</Link></h2>
                <p>{page.features[key].desc}</p>
                {index === steps.length - 1 &&
                  <Link to={localePath('/hinnasto')} className="inside-link mt-7">{t.nav.pricing}<Arrow /></Link>}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <CtaBand />
    </div>
  );
}
