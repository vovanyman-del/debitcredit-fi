import { company } from '../data/pricing';
import { useI18n } from '../i18n/context';
import './founderCard.css';

// The contact details and name are also available as live text beside the illustration.
export default function FounderCard() {
  const { t } = useI18n();
  return (
    <div className="desk-still" aria-hidden="true">
      <div className="desk-folder">
        <span>{company.name}</span>
        <svg viewBox="0 0 46 40" focusable="false" fill="currentColor">
          <path d="M1 3.5h11.5a16.5 16.5 0 0 1 0 33H1v-8h11.5a8.5 8.5 0 0 0 0-17H1z" />
          <path d="M45 3.5H33.5a16.5 16.5 0 0 0 0 33H45v-8H33.5a8.5 8.5 0 0 1 0-17H45z" />
          <path d="M23 7.3A16.5 16.5 0 0 0 17 20c0 5.1 2.4 9.7 6 12.7 3.6-3 6-7.6 6-12.7Z" />
        </svg>
      </div>
      <div className="desk-letter">
        <div className="desk-identity">
          <small>{company.name}</small>
          <strong>{t.about.founder.name}</strong>
          <em>{t.home.team.role}</em>
        </div>
        <span className="founder-photo">
          <img src="/images/vladimir.webp" width="416" height="739" loading="lazy"
            decoding="async" fetchPriority="low" alt="" />
        </span>
        <div className="desk-contacts"><span>{company.email}</span><span>{company.phone}</span></div>
      </div>
      <svg className="desk-texture" width="100%" height="100%" focusable="false">
        <filter id="dc-paper-fibres">
          <feTurbulence type="fractalNoise" baseFrequency=".87" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#dc-paper-fibres)" />
      </svg>
    </div>
  );
}
