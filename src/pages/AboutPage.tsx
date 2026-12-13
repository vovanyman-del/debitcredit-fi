import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { company } from '../data/pricing';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import { Arrow } from './InsideDetails';
import { officeCopy } from '../signature/servicesExtrasCopy';
import { useReadingPosition } from '../signature/servicesScroll';
import '../signature/servicesAbout.css';

// The final number stays in the server HTML and the accessibility tree.
function Fact({ value, position }: { value: string; position: number }) {
  const visual = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = visual.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) return;
    let frame = 0;
    const goal = parseInt(value, 10);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now() + position * 90;
      const count = (time: number) => {
        const p = motion.matches ? 1 : Math.max(0, Math.min(1, (time - start) / 1100));
        node.textContent = value.replace(/^\d+/, String(Math.round(goal * (1 - (1 - p) ** 3))));
        if (p < 1) frame = requestAnimationFrame(count);
      };
      frame = requestAnimationFrame(count);
    }, { threshold: .35 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      node.textContent = value;
    };
  }, [value, position]);
  return <dd><span className="sr-only">{value}</span><span aria-hidden="true" ref={visual}>{value}</span></dd>;
}

export default function AboutPage() {
  const { t, locale, localePath } = useI18n();
  const a = t.about;
  const copy = officeCopy[locale];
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
          {facts.map(({ l, v }, i) => <div key={l}><dt>{l}</dt><Fact value={v} position={i} /></div>)}
        </dl>

        <div className="company-biography" ref={chapters}>
          <div className="company-building" data-chapter-index={active}>
            <img src="/images/light.webp" alt="" loading="lazy" />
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
              <Link className="inside-link" to={localePath('/yhteystiedot')}>{t.nav.contact} <Arrow /></Link>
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
          <p>{a.lifecycle}</p>
          <p>{a.languages}</p>
        </section>

        <section className="company-partners">
          <h2>{a.partners.title}</h2>
          <div>
            {partners.map(({ name, desc }, i) => (
              <details key={name} name="partners" open={i === 0}>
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
