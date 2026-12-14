import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CHECK_PAID_OPEN, checkPriceCents } from '../../data/checkOrder';
import { useI18n } from '../../i18n/context';
import { euros, money } from '../../i18n/format';
import { checkLink } from '../../i18n/checkLink';
import { checkPageCopy, worldCheck } from '../../i18n/world/check';
import { reviewGuide } from '../../i18n/world/reviewGuide';
import { reviewPrice, reviewPolicy } from '../../i18n/world/reviewPolicy';
import { checkSample } from '../../world/data/checkSample';
import { revealFold } from '../../signature/revealFold';
import { useFirstMonth } from '../../signature/useFirstMonth';
import { giftTexts } from '../../i18n/world/gift';
import { Arrow } from '../../pages/InsideDetails';
import { PaidOrderForm } from './PaidOrderForm';
import './review-service.css';

type Action = { openOrder: () => void };
const programs = ['Procountor', 'Fennoa', 'Kitsas'];

function Fold({ label, children }: { label: string; children: ReactNode }) {
  return <details className="rs-fold">
    <summary onClick={e => revealFold(e.currentTarget)}>{label}<i aria-hidden="true" /></summary>
    <div>{children}</div>
  </details>;
}

export function ReviewSteps({ openOrder }: Action) {
  const { locale } = useI18n();
  const c = reviewGuide[locale];
  const p = reviewPolicy[locale];
  const stepText = [c.filesHint, c.freeOutput, c.paidOutput + ' ' + c.credit + '.'];
  return <div className="rs-guide rs-screen">
    <section className="rs-steps">
      <h2>{checkLink[locale].details}</h2>
      <ol>{c.steps.map((name, i) => <li key={name}>
        <em aria-hidden="true">0{i+1}</em><h3>{name}</h3>
        <p>{stepText[i]}</p>
        {i === 2 && CHECK_PAID_OPEN && <a className="rs-text-link" href="#accountant-review">{reviewPrice(locale)} <Arrow /></a>}
      </li>)}</ol>
    </section>
    <section className="rs-split rs-scope">
      <div>
        <h2>{c.intro}</h2>
        <p>{c.outside} {p.audit}</p>
      </div>
      <dl>{checkSample.map(({id},i) =>
        <div key={id}><dt>{worldCheck[locale].sections[id]}</dt><dd>{c.checks[i]}</dd></div>)}</dl>
    </section>
    <section className="rs-split rs-software">
      <h2>{c.programs}</h2>
      <div>
        {programs.map((program,i) => <Fold key={program} label={program}><p>{c.exports[i]}</p></Fold>)}
        <Fold label={c.other}>
          <p>{c.otherText}</p>
          {CHECK_PAID_OPEN && <button className="rs-text-link" type="button" onClick={openOrder}>{checkPageCopy[locale].order}<Arrow /></button>}
        </Fold>
      </div>
    </section>
  </div>;
}

export function ReviewComparison({ openOrder }: Action) {
  const { locale } = useI18n();
  const c = reviewGuide[locale];
  const page = checkPageCopy[locale];
  return <section className="rs-compare rs-screen">
    <h2>{c.compare}</h2>
    <div>
      <section>
        <h3>{c.free}</h3>
        <p className="rs-rate">{euros(0, locale)}</p>
        <p>{c.freeOutput}</p><p>{c.instant}</p><p>{checkLink[locale].privacy}</p>
        <button type="button" className="rs-text-link" onClick={() => document.getElementById('check-files')?.click()}>{checkLink[locale].choose}<Arrow /></button>
      </section>
      <section>
        <h3>{page.paidTitle}</h3>
        <p className="rs-rate">{reviewPrice(locale)}</p>
        <p>{c.paidOutput} {c.credit}.</p><p>{c.deadline}</p><p>{page.paidFiles}</p>
        <button type="button" className="rs-text-link" onClick={openOrder}>{page.order}<Arrow /></button>
      </section>
    </div>
  </section>;
}

type Offer = Action & { ordering: boolean; stats?: { findings: number; checked: number } };

export function ReviewOffer({ ordering, openOrder, stats }: Offer) {
  const { locale, localePath, t } = useI18n();
  const c = reviewGuide[locale];
  const p = reviewPolicy[locale];
  const page = checkPageCopy[locale];
  const firstFree = useFirstMonth();
  return <section id="accountant-review" className="rs-service rs-screen">
    <div className="rs-card">
      <div>
        <p className="kicker">{c.service}</p>
        <h2>{page.paidTitle}</h2>
        <dl>
          <div><dt>Toiminimi</dt><dd>{money(checkPriceCents('tmi'), locale)}</dd></div>
          <div><dt>Oy</dt><dd>{money(checkPriceCents('oy'), locale)}</dd></div>
        </dl>
        <small>{page.price.slice(page.price.lastIndexOf('+'))}</small>
        <button data-order-open type="button" className="pill light" onClick={openOrder} aria-expanded={ordering}>
          {page.order} <Arrow />
        </button>
      </div>
      <div>
        <p>{p.delivery}</p>
        <details className="rs-materials">
          <summary>{c.questions[3]}</summary>
          <p>{p.scope} {page.paidFiles}</p>
        </details>
        <div className="rs-credit">
          <h3>{c.creditTitle}</h3>
          <p>{p.credit} {firstFree && <span data-first-month="">{p.gift}</span>}</p>
        </div>
        <p className="rs-fine">{p.limit} {p.audit}</p>
        <p className="rs-fine">{p.invoice}</p>
        <Link className="rs-terms" to={localePath('/kayttoehdot#check-order')} target="_blank" rel="noopener noreferrer">{t.nav.terms} <Arrow outward /></Link>
      </div>
    </div>
    <div className="rs-alternatives">
      <Link to={localePath('/hinnasto#compare')} target="_blank" rel="noopener noreferrer" className="inside-link">{page.choosePackage} <Arrow outward /></Link>
      <Link to={localePath('/yhteystiedot?source=tarkistus#message')} target="_blank" rel="noopener noreferrer" className="inside-link">{t.home.hero.cta} <Arrow outward /></Link>
    </div>
    {ordering && <PaidOrderForm stats={stats} />}
  </section>;
}

export function ReviewQuestions() {
  const { locale, localePath, t } = useI18n();
  const c = reviewGuide[locale];
  const p = reviewPolicy[locale];
  const q = c.questions;
  const firstFree = useFirstMonth();
  const page = checkPageCopy[locale];
  return <div className="rs-bottom rs-screen">
    <section id="check-faq" className="rs-split">
      <h2>{t.guides.faqTitle}</h2>
      <div>
        <Fold label={q[0]}>{c.safe}</Fold>
        <Fold label={q[1]}>{p.audit} {c.outside}</Fold>
        <Fold label={p.priceQuestion}>{reviewPrice(locale)}. {p.credit} {p.once}</Fold>
        {firstFree && <Fold label={q[2]}><span data-first-month="">{giftTexts[locale].terms} {p.gift}</span></Fold>}
        <Fold label={q[3]}>{p.scope} {page.paidFiles}</Fold>
        <Fold label={q[4]}>{p.delivery} {p.invoice}</Fold>
        <Fold label={q[5]}>{c.current}</Fold>
        <Fold label={q[6]}>{c.unread}</Fold>
      </div>
    </section>
    <section id="become-client" className="check-page-advice">
      <div><h2>{c.next}</h2><p>{c.switch}</p></div>
      <div>
        <Link className="pill dark" to={localePath('/hinnasto#compare')}>{c.choose}<Arrow /></Link>
        <Link className="inside-link" to={localePath('/vaihda-tilitoimistoa')}>{t.nav.switchAccountant}<Arrow /></Link>
      </div>
    </section>
  </div>;
}
