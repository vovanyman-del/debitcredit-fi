import { useState } from 'react';
import { useI18n } from '../i18n/context';
import { portalCopy } from './portalCopy';

// Fictional monthly turnover for the interactive preview. Each pair is a rendered
// column height and the corresponding caption. No connection to customer records.
const columns = [
  [42, '21 660'],
  [58, '29 840'],
  [50, '25 770'],
  [72, '37 140'],
  [64, '32 980'],
  [88, '45 320'],
  [70, '36 020'],
  [95, '48 920'],
] as const;
const number = (index: number) => String(index + 1).padStart(2, '0');

export default function PortalTrend() {
  const { locale, t } = useI18n();
  const [month, setMonth] = useState(columns.length - 1);
  const label = (index: number) => portalCopy[locale].month + ' ' + number(index);
  const amount = (index: number) => (locale === 'en' ? '€' + columns[index][1] : columns[index][1] + '\u00a0€');

  return (
    <div className="pr-trend">
      <div className="pr-readout">
        <p>
          {t.home.heroCard.turnover} · {label(month)}
        </p>
        <span key={month}>{amount(month)}</span>
      </div>
      <div className="pr-plot" role="group" aria-label={t.home.heroCard.turnover}>
        {columns.map(([height], i) => (
          <button
            key={i}
            type="button"
            aria-pressed={month === i}
            aria-label={label(i) + ' · ' + amount(i)}
            onClick={() => setMonth(i)}
            onFocus={() => setMonth(i)}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setMonth(i);
            }}
          >
            <span style={{ height: height + '%' }} />
            <small>{number(i)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
