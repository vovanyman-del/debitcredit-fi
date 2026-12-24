import { useState } from 'react';
import { useI18n } from '../i18n/context';
import { euros } from '../i18n/format';
import { portalCopy } from './portalCopy';

// Fictional monthly turnover for the interactive preview. Each pair is a rendered
// column height and the corresponding caption. No connection to customer records.
const columns = [
  [42, 21660],
  [58, 29840],
  [50, 25770],
  [72, 37140],
  [64, 32980],
  [88, 45320],
  [70, 36020],
  [95, 48920],
] as const;
const number = (index: number) => String(index + 1).padStart(2, '0');

export default function PortalTrend() {
  const { locale, t } = useI18n();
  const [month, setMonth] = useState(columns.length - 1);
  const label = (index: number) => portalCopy[locale].month + ' ' + number(index);
  const amount = (index: number) => euros(columns[index][1], locale);

  return (
    <div className="pr-trend">
      <div className="pr-readout">
        <p>
          {t.home.heroCard.turnover} · {label(month)}
        </p>
        <span>{amount(month)}</span>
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
