import { bookkeepingCheckPath, checkLink } from '../i18n/checkLink';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import { JourneyChoice, JourneyDescription } from '../signature/JourneyChoice';
import { journeyCopy } from '../signature/journeyCopy';
import { printFace, printHeads } from '../signature/stationery';
import { Arrow } from './InsideDetails';

const leaves = 21;

// Fan folded sheets around one spine. Move a group across for each handover
// stage, staggering only the leaves between the old and new positions.
function Ledger({ step, total }: { step: number; total: number }) {
  const ledger = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ledger.current;
    if (!host) return;
    const plate = document.createElement('canvas');
    const heads = document.createElement('canvas');
    printHeads(heads, 1);
    for (const kind of [1, 2]) {
      printFace(plate, kind);
      // These small pages use the same legible headers as the paper fan.
      plate.getContext('2d')?.drawImage(heads, 0, kind * heads.height / 3, 768, 160, 0, 0, 768, 137);
      const side = kind === 1 ? '--printed-invoice' : '--printed-bank';
      host.style.setProperty(side, 'url("' + plate.toDataURL('image/webp', .97) + '")');
    }
  }, []);
  const opened = Math.round(step * leaves / (total - 1));
  return (
    <div className="journey-ledger" ref={ledger} aria-hidden="true">
      <div>
        {Array.from({ length: leaves }, (_, i) => {
          const left = i < opened;
          const progress = i / (leaves - 1);
          const angle = (left ? -175 : -40) + 35 * progress;
          return (
            <span key={i} style={{
              transform: 'rotateY(' + angle + 'deg) rotateZ(' + ((i % 5) - 2) * .32 + 'deg)',
              transitionDelay: (left ? i : leaves - i - 1) * 10 + 'ms',
            }} />
          );
        })}
      </div>
    </div>
  );
}

export default function SwitchAccountantPage() {
  const { t, locale, localePath } = useI18n();
  const c = journeyCopy[locale];
  const s = t.switchAccountant;
  const steps = s.steps.items;
  const [step, setStep] = useState(0);
  const question = c.questions[step];

  return (
    <div className="inside">
      <PageHeader eyebrow={t.nav.switchAccountant} title={s.title} subtitle={s.subtitle}
        signal={step / (steps.length - 1)}>
        <Link className="inside-link" to={localePath('/vaihda-tilitoimistoa#handover')}>{s.steps.title} <Arrow /></Link>
      </PageHeader>
      <div className="journey wrap">
        <p className="journey-lead">{s.intro}</p>
        <section id="handover" className="journey-select journey-handover">
          <div>
            <h2>{s.steps.title}</h2>
            <JourneyChoice items={steps} selected={step} onSelect={setStep} name="handover-stage" title={s.steps.title} />
          </div>
          <div className="journey-paper">
            <div className="journey-art">
              <span aria-hidden="true" className="journey-counter">
                <span key={step}>{String(step + 1).padStart(2, '0')}</span>
                <span> / {String(steps.length).padStart(2, '0')}</span>
              </span>
              <Ledger step={step} total={steps.length} />
              <div className="journey-browse">
                <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}
                  aria-label={c.previous}><Arrow /></button>
                <button type="button" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}
                  aria-label={c.next}><Arrow /></button>
              </div>
            </div>
            <JourneyDescription items={steps} selected={step} name="handover-stage" />
            <p key={step} className="journey-question">{question}</p>
            <Link className="inside-link" state={{ serviceDraft: c.handover + '\n' + question }}
              to={localePath('/yhteystiedot')}>{c.ask} <Arrow /></Link>
          </div>
        </section>
        <section className="journey-topics">
          <h2>{s.benefits.title}</h2>
          <ul>{s.benefits.items.map((item, index) => <li key={index}>{item}</li>)}</ul>
          <Link className="inside-link" to={localePath(bookkeepingCheckPath)}>{checkLink[locale].title} <Arrow outward /></Link>
        </section>
      </div>
      <CtaBand />
    </div>
  );
}
