import { company } from '../data/pricing';
import FounderCard from '../signature/FounderCard';
import InvoiceJourney from '../signature/InvoiceJourney';
import HomeCheckDrop from '../components/check/HomeCheckDrop';
import DeskScene from '../signature/DeskScene';
import ServiceBook from '../signature/ServiceBook';
import { useEffect, useRef } from 'react';
import { useEntryState } from '../components/useEntryState';
import { Link } from 'react-router-dom';
import { Arrow } from './InsideDetails';
import Hero from '../signature/Hero';
import Products from '../signature/Products';
import PriceFinder from '../signature/PriceFinder';
import CtaBand from '../components/CtaBand';
import { useI18n } from '../i18n/context';
import { getGuide } from '../data/guideCards';
import { copy } from '../signature/copy';
import { freeInvoiceLink, freeInvoicePath } from '../i18n/freeInvoiceLink';
import { countReach } from '../pageReach';

function Services() {
  const { t, locale, localePath } = useI18n();
  const h = t.home;
  const [selected, select] = useEntryState<number>('service',0);
  const [collapsed, collapse] = useEntryState<boolean>('serviceFolded',false);
  function openSection(index:number) {
    collapse(false);
    select(index);
  }
  const ids = ['bookkeeping','tax','payroll','formation','consulting'] as const;
  return (
    <section className="wrap services" id="services">
      <ServiceBook titles={ids.map(id=>t.services[id].title)} items={t.services[ids[selected]].items}
        selected={selected} select={openSection}/>
      <div className="scope">
        <p className="kicker">{t.nav.services}</p>
        <h2>{copy[locale].services}</h2>
        <div className="directory">
          {ids.map((id, i) => {
            const service = t.services[id];
            return <details key={id} name="services" open={!collapsed && i===selected}>
              <summary onClick={event=>{
                // Native toggles arrive after a later tab may have been picked.
                // Keep the summary and the facing page on one selection.
                event.preventDefault();
                if (selected === i && !collapsed) collapse(true);
                else openSection(i);
              }}><span>0{i+1}</span>{service.title}<i aria-hidden="true"/></summary>
              <div>
                <p>{id === 'consulting' ? service.items.slice(0,3).join(' · ') : h.services[id].desc}</p>
                <Link className="further" to={localePath('/palvelut#'+id)}>{t.common.learnMore} <Arrow outward /></Link>
              </div>
            </details>;
          })}
        </div>
        <Link className="further full-directory" to={localePath('/palvelut')}>{t.services.title}<Arrow /></Link>
      </div>
    </section>
  );
}

function Office() {
  const { t, locale, localePath } = useI18n();
  const { team, stats, numbers, testimonial } = t.home;
  const facts = [
    [stats.years, stats.yearsLabel],
    [stats.launches, stats.launchesLabel],
    [stats.salaries, stats.salariesLabel],
    [stats.declarations, stats.declarationsLabel],
    [numbers.reports, numbers.reportsLabel],
  ];
  return (
    <section className="office-section">
      <div className="wrap">
        <div className="profile" id="vladimir">
          <div className="principal">
            <p className="kicker">{copy[locale].firm}</p>
            <h2>{team.name}</h2>
            <p>{team.desc}</p>
            <div className="principal-direct">
              <a href={'tel:'+company.phone}>{company.phone}</a>
              <a href={'mailto:'+company.email}>{company.email}</a>
            </div>
            <Link className="further" to={localePath('/meista')}>{t.nav.about}<Arrow outward/></Link>
          </div>
          <figure className="profile-desk"><FounderCard /></figure>
        </div>
        <dl aria-label={numbers.subtitle} className="figures">
          {facts.map(([n,d]) => <div key={d}><dt>{d}</dt><dd aria-label={n}>{n}</dd></div>)}
        </dl>
      </div>
      <figure className="testimonial">
        <DeskScene scene="about" lazy />
        <div className="wrap">
          <span aria-hidden="true">“</span>
          <blockquote>{testimonial.quote}</blockquote>
          <figcaption>{testimonial.author} <span> / </span> {testimonial.company}</figcaption>
        </div>
      </figure>
    </section>
  );
}

function FreeInvoice() {
  const { locale, localePath } = useI18n();
  const c = freeInvoiceLink[locale];
  return (
    <section className="wrap home-invoice" aria-labelledby="home-invoice-title">
      <div>
        <h2 id="home-invoice-title">{c.homeTitle}</h2>
        <p>{c.homeText}</p>
      </div>
      <Link className="pill dark" to={localePath(freeInvoicePath)}>{c.action} <Arrow outward /></Link>
    </section>
  );
}

function Library() {
  const { locale, localePath, t } = useI18n();
  const c = copy[locale];
  return (
    <section className="wrap reading">
      <div className="section-lead">
        <h2>{c.publications}</h2>
        <Link to={localePath('/opas')} className="further">{c.all} <Arrow outward/></Link>
      </div>
      <div>
        {['toiminimi-vai-oy', 'kirjanpidon-hinta', 'tilitoimiston-vaihto'].map((slug,i) => {
          const content = getGuide(slug)?.content[locale];
          if (!content) return null;
          return <Link key={slug} className="article-line" to={localePath('/opas/'+slug)}>
            <span>0{i+1}</span>
            <div><h3>{content.title}</h3><p>{content.description}</p></div>
            <Arrow outward />
          </Link>;
        })}
      </div>
      <div className="shortlist">
        <Link className="further" to={localePath('/yrittajaksi')}>{t.nav.guide}<Arrow outward /></Link>
        <Link className="further" to={localePath('/vaihda-tilitoimistoa')}>{t.nav.switchAccountant}<Arrow outward /></Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>countReach(host.current!),[]);
  useEffect(()=>{
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const targets=host.current!.querySelectorAll('.profile-desk, .figures, .directory, .article-line, .profile .principal, .testimonial blockquote, .platform-intro');
    if(reduce.matches || !('IntersectionObserver' in window)) return;
    const enter = new IntersectionObserver(entries=>{
      for (const item of entries) if(item.isIntersecting) {
        item.target.classList.add('in-frame');
        enter.unobserve(item.target);
      }
    }, {threshold:0,rootMargin:'64px 0px'});
    // Already in view on a restored page. Keep the text still under the reader.
    for(const node of targets) {
      const rect=node.getBoundingClientRect();
      if(rect.top>=innerHeight || rect.bottom<=0)enter.observe(node);
    }
    return ()=>enter.disconnect();
  },[]);
  return (
    <div className="signature" ref={host}>
      <Hero />
      <FreeInvoice />
      <div data-reach="services"><Services /></div>
      <div data-reach="people"><Office /></div>
      <div data-reach="price"><PriceFinder /></div>
      <div data-reach="invoice"><InvoiceJourney /></div>
      <div data-reach="check"><HomeCheckDrop /></div>
      <div data-reach="vaavo"><Products /></div>
      <div data-reach="guides"><Library /></div>
      <div data-reach="contact"><CtaBand compact /></div>
    </div>
  );
}
