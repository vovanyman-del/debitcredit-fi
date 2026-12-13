import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import { JourneyChoice, JourneyDescription } from '../signature/JourneyChoice';
import { journeyCopy } from '../signature/journeyCopy';
import { Arrow } from './InsideDetails';

export default function EntrepreneurGuidePage() {
  const { t, locale, localePath } = useI18n();
  const c = journeyCopy[locale];
  const s = t.guide.sections;
  const forms = s.forms.items;
  const steps = s.registration.items;
  const [preview, setPreview] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [done, setDone] = useState<boolean[]>(() => steps.map(() => false));
  const count = done.filter(Boolean).length;
  const chosen = choice === null ? '' : forms[choice].title;
  const draft = [c.setup, chosen && c.chosen + ' — ' + chosen].filter(Boolean).join('\n');
  const checklist = [
    c.plan,
    chosen,
    '',
    ...steps.map((step, index) => (done[index] ? '[x] ' : '[ ] ') + step),
  ].join('\r\n');

  function selectForm() {
    setChoice(preview);
    setDone((current) => current.map((value, i) => i === 0 || value));
  }

  function toggle(index: number) {
    if (index === 0 && done[0]) setChoice(null);
    setDone((current) => current.map((value, i) => i === index ? !value : value));
  }

  function clear() {
    setChoice(null);
    setDone(steps.map(() => false));
  }

  return (
    <div className="inside">
      <PageHeader eyebrow={t.nav.guide} title={t.guide.title} subtitle={t.guide.subtitle}
        signal={(count + preview / (forms.length - 1)) / (steps.length + 1)}>
        <Link className="inside-link" to={localePath('/yrittajaksi#registration')}>{c.plan} <Arrow /></Link>
      </PageHeader>

      <div className="journey wrap">
        <p className="journey-lead">{t.guide.intro}</p>

        <section id="business-forms" className="journey-select">
          <div>
            <h2>{s.forms.title}</h2>
            <p>{s.forms.intro}</p>
            <JourneyChoice items={forms} selected={preview} name="business-form"
              title={s.forms.title} onSelect={setPreview} />
          </div>
          <div className="journey-paper">
            <JourneyDescription items={forms} selected={preview} name="business-form" />
            <Link to={localePath('/yrittajaksi#registration')} className="journey-action"
              onClick={selectForm}>{choice === preview ? c.plan : c.add} <Arrow /></Link>
          </div>
        </section>

        <section className="journey-registration" id="registration">
          <div className="journey-progress">
            <h2>{s.registration.title}</h2>
            <p>{c.progress}</p>
            <div className="journey-counter" role="status" aria-atomic="true">
              <span className="sr-only">{c.plan}</span>
              <span key={count}>{String(count).padStart(2, '0')}</span>
              <span> / {String(steps.length).padStart(2, '0')}</span>
            </div>
            <div className="journey-bars" aria-hidden="true">
              {steps.map((_, index) => <span key={index} data-done={index < count} />)}
            </div>
            <div className="journey-save">
              <a className="inside-link" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(checklist)}
                download={'debitcredit-' + locale + '.txt'}>{c.save} <Arrow /></a>
              <button type="button" disabled={!count} onClick={clear}>{c.reset}</button>
            </div>
          </div>
          <div>
            <p className="journey-intro">{s.registration.intro}</p>
            <ol>
              {steps.map((step, index) => (
                <li key={index}>
                  <label>
                    <input type="checkbox" checked={done[index]} onChange={() => toggle(index)} />
                    <span className="journey-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <span>{step}{index === 0 && chosen && <strong>{chosen}</strong>}</span>
                    <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none">
                      <path stroke="currentColor" strokeWidth="1.7" d="M5 12l5 5L19 7" />
                    </svg>
                  </label>
                  {index === 0 && (
                    <Link className="journey-change" to={localePath('/yrittajaksi#business-forms')}>
                      {chosen ? c.change : s.forms.title} <Arrow />
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <aside className="journey-contact">
          <h2>{t.guide.cta}</h2>
          <Link className="journey-action" state={{ serviceDraft: draft }} to={localePath('/yhteystiedot')}>
            {t.nav.contact} <Arrow />
          </Link>
        </aside>

        <section className="journey-topics">
          <div>
            <h2>{s.taxes.title}</h2>
            <p>{s.taxes.intro}</p>
          </div>
          <dl>
            {s.taxes.items.map((item, index) => (
              <div key={index}>
                <dt>{item.title}</dt>
                <dd>{item.desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="journey-topics">
          <h2>{s.accountant.title}</h2>
          <ul>{s.accountant.items.map((item, index) => <li key={index}>{item}</li>)}</ul>
        </section>

        <section className="journey-topics">
          <h2>{s.starttiraha.title}</h2>
          <p>{s.starttiraha.desc}</p>
        </section>

        <section className="journey-topics">
          <h2>{s.mistakes.title}</h2>
          <ul>{s.mistakes.items.map((item, index) => <li key={index}>{item}</li>)}</ul>
        </section>
      </div>
      <CtaBand />
    </div>
  );
}
