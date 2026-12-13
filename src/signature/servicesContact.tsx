import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/context';
import { officeCopy } from './servicesExtrasCopy';

const timeZone = 'Europe/Helsinki';
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

export function HelsinkiClock() {
  const { locale } = useI18n();
  const [stamp, setStamp] = useState<{ time: string; date: string }>();
  useEffect(() => {
    const formatDate = new Intl.DateTimeFormat(locale, { timeZone, day: 'numeric', month: 'long', weekday: 'long' });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number;
    function tick() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const now = new Date();
      const cadence = reduced.matches ? 60000 : 1000;
      setStamp({ time: timeFormat.format(now), date: formatDate.format(now) });
      timer = window.setTimeout(tick, cadence - (now.getTime() % cadence) + 10);
    }
    tick();
    document.addEventListener('visibilitychange', tick);
    reduced.addEventListener('change', tick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
      reduced.removeEventListener('change', tick);
    };
  }, [locale]);
  const [hour, minute, second] = stamp ? stamp.time.split(':').map(Number) : [0, 0, 0];
  return (
    <div className="office-clock">
      <svg viewBox="-50 -50 100 100" aria-hidden="true" fill="none" stroke="currentColor">
        <circle r="49" strokeOpacity=".36" />
        {Array.from({ length: 60 }, (_, i) =>
          <path key={i} d={i % 5 ? 'M0 -46v2' : 'M0 -46v6'} opacity={i % 5 ? .47 : 1}
            transform={'rotate(' + i * 6 + ')'} />)}
        {stamp && <g strokeLinecap="round">
          <path d="M0 4V-24" strokeWidth="2.6" transform={'rotate(' + (hour * 30 + minute / 2) + ')'} />
          <path d="M0 4V-37" strokeWidth="1.7" transform={'rotate(' + (minute * 6 + second / 10) + ')'} />
          <path className="office-second" d="M0 7V-40" stroke="#f7b17e" transform={'rotate(' + second * 6 + ')'} />
          <circle r="2.25" fill="#f7b17e" stroke="none" />
        </g>}
      </svg>
      <div>
        <span>{officeCopy[locale].city}</span>
        {stamp && <time dateTime={stamp.time.slice(0, 5)}>{stamp.time.slice(0, 5)}</time>}
        <small>{stamp?.date}</small>
      </div>
    </div>
  );
}

export function ContactDetail({ label, value, href }: { label: string; value: string; href?: string }) {
  const { locale } = useI18n();
  const copy = officeCopy[locale];
  const [state, setState] = useState<'copy' | 'copied' | 'manual'>('copy');
  const timeout = useRef(0);
  useEffect(() => () => clearTimeout(timeout.current), []);
  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setState('copied');
    } catch {
      setState('manual');
    }
    clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setState('copy'), 3200);
  }
  return (
    <div className="office-detail">
      <dt>
        {label}
        <button type="button" onClick={copyValue} aria-label={copy.copy + ' · ' + label}>
          {state === 'copied' ? copy.copied : copy.copy}
        </button>
      </dt>
      <dd>
        {href ? <a href={href}>{value}</a> : <span>{value}</span>}
        <small role="status" className={state === 'manual' ? 'office-manual' : 'sr-only'}>
          {state !== 'copy' && copy[state]}
        </small>
      </dd>
    </div>
  );
}
