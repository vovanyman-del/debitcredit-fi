import type { Locale } from '../../i18n/context';
import { worldCheck } from '../../i18n/world/check';
import { checkSample, checkStatuses, type CheckSection, type CheckStatus } from '../../world/data/checkSample';
import './check.css';

export function CheckRing({ locale, sections = false, data = checkSample, reviewStatus }: {
  locale: Locale; sections?: boolean; data?: readonly CheckSection[]; reviewStatus?: string;
}) {
  const copy = worldCheck[locale];
  const statusLabel = (status: CheckStatus) => status === 'ask' && reviewStatus ? reviewStatus : copy.status[status];
  const statuses = reviewStatus ? checkStatuses.filter(status => status !== 'look') : checkStatuses;
  const totals = statuses.map((status) => ({
    status,
    count: data.filter((section) => section.status === status).length,
  }));

  return (
    <figure className="check-ring" data-sections={sections || undefined}>
      <div className="check-ring-face" aria-hidden="true">
        <svg viewBox="0 0 240 240" focusable="false">
          <circle className="check-ring-guide" cx="120" cy="120" r="115" />
          <circle className="check-ring-guide check-ring-guide--inner" cx="120" cy="120" r="73" />
          {data.map(({ id, status }, index) => (
            <circle
              key={id}
              className="check-ring-segment"
              data-status={status}
              cx="120"
              cy="120"
              r="94"
              pathLength={data.length}
              strokeDasharray={`0.82 ${data.length - 0.82}`}
              strokeDashoffset={-index - 0.09}
              transform="rotate(-90 120 120)"
            />
          ))}
        </svg>
      </div>
      {sections ? <ul className="check-ring-sections" aria-hidden="true">
        {data.map(({ id, status }) => (
          <li key={id} data-status={status}>
            <span className="check-status-dot" />{copy.sections[id]}
          </li>
        ))}
      </ul> : <ul className="check-ring-legend" data-review={Boolean(reviewStatus) || undefined} aria-hidden="true">
        {totals.map(({ status, count }) => (
          <li key={status} data-status={status}>
            <strong>{count}</strong>
            <span><span className="check-status-dot" />{statusLabel(status)}</span>
          </li>
        ))}
      </ul>}
      <div className="check-sr-only">
        <table>
          <caption>{copy.title}</caption>
          <thead>
            <tr>
              <td colSpan={2} />
              <th scope="col">{copy.findingsLabel}</th>
            </tr>
          </thead>
          <tbody>
            {data.map(({ id, status, count }) => (
              <tr key={id}>
                <th scope="row">{copy.sections[id]}</th>
                <td>{statusLabel(status)}</td>
                <td>{status === 'unchecked' ? '—' : count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
