import { useState, type CSSProperties } from 'react';
import { type CheckSection } from '../../world/data/checkSample';
import { type Locale } from '../../i18n/locale';
import { worldCheck } from '../../i18n/world/check';
import { usePaperSwipe } from '../../signature/usePaperSwipe';
import { leafCopy } from '../../signature/leafCopy';
import { Arrow } from '../../pages/InsideDetails';

export type ReportSelection = readonly [number | undefined, (index: number) => void];

type Props = {
  selection?: ReportSelection;
  locale: Locale;
  sections: readonly CheckSection[];
  reviewStatus?: string;
  detail: (section: CheckSection) => string | undefined;
};

const number = (index:number) => String(index+1).padStart(2,'0');
export default function ReportBook({locale,sections,reviewStatus,detail,selection}: Props) {
  const copy = worldCheck[locale];
  const localSelection = useState<number>();
  const [picked, pick] = selection ?? localSelection;
  const first = sections.findIndex(s=>s.count>0);
  const index = picked ?? (first < 0 ? Math.max(0, sections.findIndex(s=>s.status!=='unchecked')) : first);
  const current = sections[index];
  const step = (direction:number) => pick((index + direction + sections.length) % sections.length);
  const swipe = usePaperSwipe(step);
  const statusOf = (section:CheckSection) => section.status==='ask' && reviewStatus ? reviewStatus : copy.status[section.status];
  const status = statusOf(current);
  return (
    <div className="report-book">
      <div className="rb-light" {...swipe}>
        <div className="rb-case">
          {sections.map((s,i)=><button type="button" key={s.id} className="rb-tab" data-active={index===i||undefined}
            aria-label={copy.sections[s.id]} aria-pressed={i===index} onClick={()=>pick(i)}
            style={{'--i':i} as CSSProperties}>{number(i)}</button>)}
          {Array.from({length:11},(_,i)=><i key={i} style={{'--i':i} as CSSProperties} className="rb-stack"/>)}
          <div className="rb-sheet" aria-hidden="true" key={current.id} data-turn={picked!==undefined||undefined}>
            <div className="rb-imprint">
              <svg viewBox="0 0 46 40" fill="currentColor">
                <path d="M1 3.5h11.5a16.5 16.5 0 0 1 0 33H1v-8h11.5a8.5 8.5 0 0 0 0-17H1zM45 3.5H33.5a16.5 16.5 0 0 0 0 33H45v-8H33.5a8.5 8.5 0 0 1 0-17H45z"/>
                <path fill="#a45633" d="M23 7.3A16.5 16.5 0 0 0 17 20c0 5.1 2.4 9.7 6 12.7 3.6-3 6-7.6 6-12.7Z"/>
              </svg>
              Debit Credit <span>{number(index)} / {number(sections.length-1)}</span>
            </div>
            <strong>{number(index)}</strong>
            <div className="rb-section">{copy.sections[current.id]}</div>
            <div className="rb-verdict">{status}</div>
            <div className="rb-foot">
              <div>{copy.findingsLabel}<b>{current.status==='unchecked'?'—':current.count}</b></div>
              <span>{detail(current)}</span>
            </div>
          </div>
          <div className="rb-clip" aria-hidden="true"><i /></div>
        </div>
        <div className="rb-controls">
          <button type="button" aria-label={leafCopy[locale].prev} onClick={()=>step(-1)}><Arrow /></button>
          <button type="button" aria-label={leafCopy[locale].next} onClick={()=>step(1)}><Arrow /></button>
        </div>
        <span className="check-sr-only" role="status">{copy.sections[current.id]} · {status}</span>
      </div>
      <div className="rb-directory">
        <table className="rb-summary">
          <caption>{copy.title}</caption>
          <thead><tr><td colSpan={2}/><th scope="col">{copy.findingsLabel}</th></tr></thead>
          <tbody>{sections.map(s=>
            <tr key={s.id}><th scope="row">{copy.sections[s.id]}</th><td>{statusOf(s)}</td><td>{s.status==='unchecked'?'—':s.count}</td></tr>
          )}</tbody>
        </table>
        <table className="rb-choices">
          <caption className="check-sr-only">{copy.title}</caption>
          <tbody>{sections.map((section,i)=>
            <tr key={section.id} data-active={i===index||undefined}>
              <th scope="row">
                <button type="button" aria-pressed={i===index} onClick={()=>pick(i)}>
                  <span className="rb-serial">{number(i)}</span>
                  <span>{copy.sections[section.id]}<small>{statusOf(section)}</small></span>
                  <span className="check-sr-only">{copy.findingsLabel}</span><span className="rb-total">{section.status==='unchecked'?'—':section.count}</span>
                  <Arrow />
                </button>
              </th>
            </tr>
          )}</tbody>
        </table>
      </div>
    </div>
  );
}
