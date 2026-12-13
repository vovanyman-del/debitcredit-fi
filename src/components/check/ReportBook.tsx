import { useState, type CSSProperties } from 'react';
import { type CheckSection } from '../../world/data/checkSample';
import { type Locale } from '../../i18n/locale';
import { worldCheck } from '../../i18n/world/check';
import { leafCopy } from '../../signature/leafCopy';
import { Arrow } from '../../pages/InsideDetails';

type Props = {
  locale: Locale;
  sections: readonly CheckSection[];
  reviewStatus?: string;
  detail: (section: CheckSection) => string | undefined;
};

const number = (index:number) => String(index+1).padStart(2,'0');
export default function ReportBook({locale,sections,reviewStatus,detail}: Props) {
  const copy = worldCheck[locale];
  const [picked, pick] = useState<number>();
  const first = sections.findIndex(s=>s.count>0);
  const index = picked ?? (first<0 ? 0 : first);
  const current = sections[index];
  const step = (direction:number) => pick((index + direction + sections.length) % sections.length);
  const statusOf = (section:CheckSection) => section.status==='ask' && reviewStatus ? reviewStatus : copy.status[section.status];
  const status = statusOf(current);
  return (
    <div className="report-book">
      <div className="rb-light">
        <div className="rb-case">
          {sections.map((s,i)=><button type="button" key={s.id} className="rb-tab" data-active={index===i||undefined}
            aria-label={copy.sections[s.id]} aria-pressed={i===index} onClick={()=>pick(i)}
            style={{'--i':i} as CSSProperties}>{number(i)}</button>)}
          {Array.from({length:15},(_,i)=><i key={i} style={{'--i':i} as CSSProperties} className="rb-stack"/>)}
          <div className="rb-sheet" aria-hidden="true" key={current.id} data-turn={picked!==undefined||undefined}>
            <div className="rb-imprint">Debit Credit <span>{number(index)} / {number(sections.length-1)}</span></div>
            <strong>{number(index)}</strong>
            <div className="rb-section">{copy.sections[current.id]}</div>
            <div className="rb-verdict">{status}</div>
            <div className="rb-foot">
              <div>{copy.findingsLabel}<b>{current.status==='unchecked'?'—':current.count}</b></div>
              <span>{detail(current)}</span>
            </div>
          </div>
          <div className="rb-clip"/>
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
