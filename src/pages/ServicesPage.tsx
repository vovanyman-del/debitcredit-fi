import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from './InsideDetails';
import { useI18n } from '../i18n/context';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import { servicesCopy } from '../signature/servicesCopy';
import { useReadingPosition } from '../signature/servicesScroll';
import '../signature/services.css';
import '../signature/serviceSelection.css';

const VAAVO_DEV_PATHS = {
  fi: '/kehitys/',
  ru: '/ru/razrabotka/',
  en: '/en/development/',
  et: '/et/arendus/',
  uk: '/uk/rozrobka/',
};
const categories = ['bookkeeping', 'tax', 'payroll', 'formation', 'consulting'] as const;

// Back from the contact form and language changes keep only item IDs in
// memory for this tab. The draft itself is assembled in the current locale.
let currentSelection: string[] = [];

export default function ServicesPage() {
  const { t, locale, localePath } = useI18n();
  const copy = servicesCopy[locale];
  const { chapters, active } = useReadingPosition();
  const [picked, setPicked] = useState(currentSelection);
  const partner = t.services.partner;

  const sections = categories.map(id => {
    const { title, items } = t.services[id];
    const rows = items.map((item, index) => {
      const key = id + '-' + index;
      return { item, key, chosen: picked.includes(key) };
    });
    return { id, title, rows, selected: rows.filter(row => row.chosen) };
  });
  const serviceDraft = picked.length ? [
    copy.draft,
    ...sections.filter(s => s.selected.length).map(s =>
      [s.title, ...s.selected.map(({ item }) => '• ' + item)].join('\n')),
  ].join('\n\n') : undefined;

  function choose(key?: string) {
    // Multiple taps may reach this handler before React commits the next view.
    const ids = currentSelection;
    const updated = !key ? [] : ids.includes(key) ? ids.filter(id => id !== key) : [...ids, key];
    currentSelection = updated;
    setPicked(updated);
  }

  return (
    <div className="inside">
      <PageHeader eyebrow={t.nav.services} title={t.services.title} subtitle={t.services.subtitle}
        signal={picked.length ? Math.min(1, picked.length / 5) : active / (sections.length - 1)}>
        <Link className="inside-link" to={localePath('/palvelut#bookkeeping')}>
          {copy.lead} <Arrow />
        </Link>
      </PageHeader>

      <div className="wrap inside-content service-book" ref={chapters}>
        <div className="service-lead">
          <h2>{copy.lead}</h2>
          <p>{copy.hint}</p>
        </div>

        <aside className="service-index">
          <nav aria-label={t.nav.services}>
            {sections.map(({ id, title, selected }, index) => (
              <Link key={id} to={localePath('/palvelut#' + id)}
                aria-current={active === index ? 'location' : undefined}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                {title}
                {selected.length > 0 && <small aria-label={copy.chosen + ' ' + selected.length}>{selected.length}</small>}
              </Link>
            ))}
          </nav>
          <select className="service-select" aria-label={t.nav.services} value={sections[active].id}
            onChange={event => document.getElementById(event.target.value)?.scrollIntoView()}>
            {sections.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
          <div className="service-notes">
            <div className="service-count">
              <output aria-live="polite">{copy.chosen} <b key={picked.length}>{picked.length}</b></output>
              {picked.length > 0 && <button type="button" onClick={() => choose()}>{copy.clear}</button>}
            </div>
            <Link to={localePath(serviceDraft ? '/yhteystiedot#message' : '/yhteystiedot')} state={{ serviceDraft }}
              className={'service-enquire pill ' + (picked.length ? 'red' : 'dark')}>
              <span>{t.services.cta}</span>
              <span>{copy.enquire}{picked.length > 0 && <b key={picked.length}>{picked.length}</b>}</span>
              <Arrow outward />
            </Link>
          </div>
        </aside>

        <div className="service-list">
          {sections.map(({ id, title, rows }, index) => (
            <section key={id} id={id} data-chapter={id} data-active={index === active} aria-labelledby={id + '-title'}>
              <h2 id={id + '-title'}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{title}
              </h2>
              <ul>
                {rows.map(({ item, key, chosen }) => (
                  <li key={key}>
                    <button type="button" aria-pressed={chosen} onClick={() => choose(key)}>
                      <span>{item}</span>
                      <i aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <section className="service-partner" aria-labelledby="vaavo-partner">
        <div className="wrap">
          <div>
            <p className="kicker">{partner.eyebrow}</p>
            <h2 id="vaavo-partner">{partner.title}</h2>
            <p>{partner.body}</p>
            <a href={'https://vaavo.fi' + VAAVO_DEV_PATHS[locale]} className="pill light">{partner.cta}<Arrow outward /></a>
          </div>
          <figure>
            <img src="/images/atelier.webp" alt="" width="1122" height="1402" loading="lazy" />
          </figure>
        </div>
      </section>
      <CtaBand serviceDraft={serviceDraft} />
    </div>
  );
}
