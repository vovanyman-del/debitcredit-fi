import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { company } from '../data/pricing';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import { Arrow } from './InsideDetails';
import { officeCopy } from '../signature/servicesExtrasCopy';
import { contactCard, editorial } from '../signature/officeEditorial';
import FounderCard from '../signature/FounderCard';
import { useReadingPosition } from '../signature/servicesScroll';
import '../signature/servicesAbout.css';

export default function AboutPage() {
  const { t, locale, localePath } = useI18n();
  const a = t.about;
  const copy = officeCopy[locale];
  const { testimonial } = t.home;
  const { chapters, active } = useReadingPosition();
  const values = [
    { ...a.values.transparency, to: '/hinnasto' },
    { ...a.values.expertise, to: '/palvelut#tax' },
    { ...a.values.technology, to: '/vaavo' },
    { ...a.values.multilingual, to: '/yhteystiedot' },
  ];
  const facts = [
    { v: a.facts.years, l: a.facts.yearsLabel },
    { v: a.facts.served, l: a.facts.servedLabel },
    { v: a.facts.current, l: a.facts.currentLabel },
  ];
  const partners = [
    { name: 'Fennia', desc: a.partners.fennia },
    { name: 'If', desc: a.partners.if },
    { name: 'LähiTapiola', desc: a.partners.lahitapiola },
    { name: 'Wamo', desc: a.partners.wamo },
  ];

  return (
    <div className="inside">
      <PageHeader eyebrow={t.nav.about} title={a.title} subtitle={a.subtitle} signal={active}>
        <Link className="inside-link" to={localePath('/meista#story')}>{a.story.title} <Arrow /></Link>
      </PageHeader>
      <div className="inside-content wrap company-story">
        <dl className="about-numbers">
          {facts.map(({ l, v }) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}
        </dl>

        <div className="company-biography" ref={chapters}>
          <div className="company-desk" data-chapter-index={active}>
            <FounderCard />
            <nav aria-label={t.nav.about}>
              <Link to={localePath('/meista#story')} aria-current={active === 0 ? 'location' : undefined}>
                {a.story.title}
              </Link>
              <Link to={localePath('/meista#founder')} aria-current={active === 1 ? 'location' : undefined}>
                {a.founder.title}
              </Link>
            </nav>
          </div>
          <div className="company-people">
            <section id="story" data-chapter="" data-current={active === 0}>
              <h2>{a.story.title}</h2>
              <p>{a.story.p1}</p>
              <p>{a.story.p2}</p>
              <p>{a.story.p3}</p>
              <Link className="inside-link" to={localePath('/vaavo')}>{t.nav.vaavo} <Arrow /></Link>
            </section>
            <section id="founder" data-chapter="" data-current={active === 1}>
              <p className="kicker">{a.founder.title}</p>
              <h2>{a.founder.name}</h2>
              <p>{a.founder.desc}</p>
              <p>{a.founder.education}</p>
              <small>{company.name} · {company.address} · Y-tunnus {company.ytunnus}</small>
              <div className="founder-actions">
                <Link className="inside-link" to={localePath('/yhteystiedot')}>{t.nav.contact} <Arrow /></Link>
                <a className="inside-link" download="Debit-Credit.vcf" href={contactCard}>{editorial[locale].save} <Arrow outward /></a>
              </div>
            </section>
          </div>
        </div>

        <section className="company-principles">
          <h2>{a.values.title}</h2>
          <div>
            {values.map(({ title, desc, to }, i) => (
              <Link to={localePath(to)} key={title}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')} <Arrow outward /></span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="company-support">
          <figure>
            <blockquote>{testimonial.quote}</blockquote>
            <figcaption>{testimonial.author}<span>{testimonial.company}</span></figcaption>
          </figure>
          <div><p>{a.lifecycle}</p><p>{a.languages}</p></div>
        </section>

        <section className="company-partners">
          <h2>{a.partners.title}</h2>
          <div>
            {partners.map(({ name, desc }, i) => (
              <details key={name} open={i === 0}>
                <summary>{name}<i aria-hidden="true" /></summary>
                <div>
                  <p>{desc}</p>
                  <Link to={localePath('/yhteystiedot#message')} state={{ serviceDraft: copy.partner(name) }}
                    className="inside-link">{copy.ask} <Arrow /></Link>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
      <CtaBand />
    </div>
  );
}
