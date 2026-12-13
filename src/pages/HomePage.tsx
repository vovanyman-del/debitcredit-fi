import HomeCheckDrop from '../components/check/HomeCheckDrop';
import Sculpture from '../signature/Sculpture';
import ServiceBook from '../signature/ServiceBook';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from './InsideDetails';
import Hero from '../signature/Hero';
import Products from '../signature/Products';
import PriceFinder from '../signature/PriceFinder';
import CtaBand from '../components/CtaBand';
import { useI18n } from '../i18n/context';
import { getGuide } from '../data/guideCards';
import { copy } from '../signature/copy';

function Services() {
  const { t, locale, localePath } = useI18n();
  const h = t.home;
  const [selected, select] = useState(0);
  const [collapsed, collapse] = useState(false);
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
        <div className="profile">
          <div className="principal">
            <p className="kicker">{copy[locale].firm}</p>
            <h2>{team.name}</h2>
            <p>{team.desc}</p>
            <Link className="further" to={localePath('/meista')}>{t.nav.about}<Arrow outward/></Link>
          </div>
          <figure className="photograph">
            <img src="/images/light.webp" width="1672" height="941" loading="lazy" fetchPriority="low" alt="" />
          </figure>
        </div>
        <dl aria-label={numbers.subtitle} className="figures">
          {facts.map(([n,d]) => <div key={d}><dt>{d}</dt><dd aria-label={n}>{n}</dd></div>)}
        </dl>
      </div>
      <figure className="testimonial">
        <Sculpture shape="bridge" imageLoading="lazy"/>
        <div className="wrap">
          <span aria-hidden="true">“</span>
          <blockquote>{testimonial.quote}</blockquote>
          <figcaption>{testimonial.author} <span> / </span> {testimonial.company}</figcaption>
        </div>
      </figure>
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
  useEffect(()=>{
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const targets=host.current!.querySelectorAll('.photograph, .figures, .directory, .article-line, .profile .principal, .testimonial blockquote, .platform-intro');
    if(reduce.matches || !('IntersectionObserver' in window)) return;
    const enter = new IntersectionObserver(entries=>{
      for (const item of entries) if(item.isIntersecting) {
        item.target.classList.add('in-frame');
        enter.unobserve(item.target);
        if(item.target.matches('.figures')){
          item.target.querySelectorAll('dd').forEach((el,i)=>{
            const text=el.textContent || '';
            const digits=text.replace(/[^0-9]/g,'');
            if(!digits)return;
            const start=performance.now()+i*80;
            const tick=(now:number)=>{
              if(!el.isConnected)return;
              const p=Math.min(1,Math.max(0,(now-start)/990));
              let n=0;
              const v=Math.floor(Number(digits)*(1-(1-p)**3)).toString().padStart(digits.length,' ');
              el.textContent=p===1||reduce.matches?text:text.replace(/[0-9]/g,()=>v[n++]).trimStart();
              if(p<1&&!reduce.matches)requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          });
        }
      }
    }, {threshold:0,rootMargin:'64px 0px'});
    for(const node of targets) enter.observe(node);
    return ()=>enter.disconnect();
  },[]);
  return (
    <div className="signature" ref={host}>
      <Hero />
      <Services />
      <PriceFinder />
      <HomeCheckDrop />
      <Products />
      <Office />
      <Library />
      <CtaBand compact />
    </div>
  );
}
