import type { Locale } from '../../i18n/context';
import { worldCheck } from '../../i18n/world/check';
import { checkSample, type CheckSection, type CheckStatus } from '../../world/data/checkSample';
import './check.css';

export function CheckBars({ locale, data = checkSample, reviewStatus }: {
  locale: Locale; data?: readonly CheckSection[]; reviewStatus?: string;
}) {
  const copy = worldCheck[locale];
  const scale = Math.max(...data.map(({ count }) => count), 1);
  const statusLabel = (status: CheckStatus) => status === 'ask' && reviewStatus ? reviewStatus : copy.status[status];

  return (
    <table className="check-bars">
      <thead>
        <tr>
          <td />
          <th scope="col">{copy.findingsLabel}</th>
        </tr>
      </thead>
      <tbody>
        {data.map(({ id, status, count }) => (
          <tr key={id} data-status={status}>
            <th scope="row">
              <span className="check-bar-label">{copy.sections[id]}</span>
              <span className="check-bar-status"><span className="check-status-dot" />{statusLabel(status)}</span>
            </th>
            <td>
              <span className="check-bar-value">
                <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <rect className="check-bar-track" width="100" height="8" rx="3" />
                  <rect className="check-bar-fill" width={100 * count / scale} height="8" rx="3" />
                </svg>
                <span>{status === 'unchecked' ? '—' : count}</span>
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
