import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';

export default function Wordmark() {
  const { localePath, t } = useI18n();
  return (
    <Link className="wordmark" to={localePath('/')} aria-label={`Debit Credit · ${t.nav.home}`}>
      <svg aria-hidden="true" viewBox="0 0 46 40" fill="none">
        <path d="M1 3.5h11.5a16.5 16.5 0 0 1 0 33H1v-8h11.5a8.5 8.5 0 0 0 0-17H1z" fill="currentColor"/>
        <path d="M45 3.5H33.5a16.5 16.5 0 0 0 0 33H45v-8H33.5a8.5 8.5 0 0 1 0-17H45z" fill="currentColor"/>
        <path d="M23 7.3A16.5 16.5 0 0 0 17 20c0 5.1 2.4 9.7 6 12.7 3.6-3 6-7.6 6-12.7s-2.4-9.7-6-12.7Z" fill="var(--emblem, #ab623e)"/>
      </svg>
      Debit Credit
    </Link>
  );
}
