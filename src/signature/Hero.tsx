import { useEntryState } from '../components/useEntryState';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { Arrow } from '../pages/InsideDetails';
import { leafCopy } from './leafCopy';
import PrintView from './PrintView';
import HeroOffer from './HeroOffer';
import { printScale } from './documents';
import { printSheet } from './print';
import { euros, journalCopy } from './slipCopy';
import { servicesCopy, purchaseExamples } from './servicesCopy';
import { dossier, dossierCopy } from './dossierCopy';
import { copy } from './copy';
import { mountFolio } from './motion';

function HelsinkiTime() {
  const { locale } = useI18n();
  const [stamp, setStamp] = useState('');
  useEffect(() => {
    const clock = new Intl.DateTimeFormat('fi-FI', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Helsinki' });
    const tick = () => setStamp(clock.format(new Date()).replace('.', ':'));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="dateline">
      <span>{copy[locale].city}</span>
      <time>{stamp}</time>
    </div>
  );
}

export default function Hero() {
  const { locale, t, localePath } = useI18n();
  const c = copy[locale];
  const j = journalCopy[locale], s=servicesCopy[locale];
  const [kind,pick]=useEntryState<number>('document',0);
  const [phase,step]=useState(-1);
  const opened=phase>=0;
  const item=purchaseExamples[kind] ?? purchaseExamples[0];
  const bank=kind===2;
  // The payslip, the agreement and the VAT calculation open to one page.
  const extras=dossierCopy[locale], extra=kind>2 ? {...dossier[kind-3],...extras[kind-3]} : null;
  const labels=leafCopy[locale];
  const amount=bank ? -purchaseExamples.reduce((n,x)=>n+x.cents,0) : item.cents;
  const sheet=useRef<HTMLCanvasElement>(null);
  const pull=useRef<HTMLButtonElement>(null);
  const advance=useRef<HTMLDivElement>(null);
  const choices=useRef<HTMLDivElement>(null);

  const [chapter, go] = useEntryState<number>('cover',0);
  const cover = useRef<HTMLDivElement>(null);
  const idle = chapter===0 && !opened;
  // Retain the opening cover's natural height when a shorter title replaces
  // it. The controls remain in the same place even on a short phone.
  useLayoutEffect(()=>{
    const node=cover.current!;
    if(!idle)return;
    node.style.removeProperty('min-height');
    const capture=()=>{node.dataset.height=String(node.getBoundingClientRect().height);};
    const sizes=new ResizeObserver(capture);
    capture();
    sizes.observe(node);
    return ()=>sizes.disconnect();
  },[idle,locale]);
  useLayoutEffect(()=>{
    if(idle)return;
    const node=cover.current!;
    if(node.dataset.height)node.style.minHeight=node.dataset.height+'px';
    const width=window.innerWidth;
    const reset=()=>{
      // Mobile browser chrome and keyboards resize only the visual height.
      if(window.innerWidth===width && matchMedia('(pointer:coarse)').matches)return;
      delete node.dataset.height;
      node.style.removeProperty('min-height');
    };
    window.addEventListener('resize',reset);
    return ()=>window.removeEventListener('resize',reset);
  },[idle,locale]);
  const still=(kind+chapter)%3;
  const scene = useRef<HTMLCanvasElement>(null);
  const motion = useRef<ReturnType<typeof mountFolio>>(undefined);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(false);
  useLayoutEffect(() => {
    const controls = mountFolio(scene.current!, sheet.current!, (active, on) => {
      setAvailable(active);
      setPlaying(on);
    },pick,()=>step(0));
    motion.current = controls;
    return () => controls?.stop();
  }, [pick]);
  useEffect(() => motion.current?.select(chapter), [chapter]);
  useLayoutEffect(() => {
    if(phase>=0)printSheet(sheet.current!,kind,phase,locale,printScale);
    motion.current?.updateSheet(phase,kind);
  },[phase,kind,locale]);
  const dismiss=useCallback(()=>{
    step(-1);
    requestAnimationFrame(()=>pull.current?.focus({preventScroll:true}));
  },[]);
  useEffect(()=>{
    if(!opened)return;
    const escape=(event: KeyboardEvent)=>{if(event.key==='Escape'&&!document.querySelector('.print-view[open]'))dismiss();};

    document.addEventListener('keydown',escape);
    return ()=>document.removeEventListener('keydown',escape);
  },[opened,dismiss]);
  useEffect(()=>{
    if(phase===0||phase===2)advance.current?.querySelector<HTMLElement>('.pill')?.focus({preventScroll:true});
  },[phase]);

  useEffect(()=>{
    // On a phone the six names run along one line. Keep the open one in view.
    const row=choices.current, name=row?.children[kind] as HTMLElement|undefined;
    if(!opened||!row||!name)return;
    row.scrollTo({left:name.offsetLeft-row.offsetLeft-(row.clientWidth-name.clientWidth)/2,behavior:'smooth'});
  },[opened,kind]);

  return (
    <section className="folio-hero" data-page={chapter} data-still={still} data-face={kind} data-story={opened || undefined} data-step={phase}>
      <div className="folio-art" aria-hidden="true">
        <picture>
          <source media="(max-width:760px), (max-aspect-ratio:1/1)" srcSet={['/images/leaf-mobile.webp','/images/open-mobile.webp','/images/turn-mobile.webp'][still]} />
          <img className="still" src={['/images/leaf.webp','/images/open.webp','/images/turn.webp'][still]} alt="" fetchPriority="high" />
        </picture>
        <canvas className="scene" ref={scene} />
        <canvas ref={sheet} className="printed" />
      </div>
      {opened && <PrintView kind={kind} phase={phase} />}
      {!opened && <div className="leaf-controls" role="group" aria-label={labels.rotate}
        onKeyDown={e=>{
          if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
            e.preventDefault();
            motion.current?.rotate(e.key==='ArrowRight'?1:-1);
          }
        }}>
        <span className="rotate-hint">{labels.rotate}</span>
        <div>
          <button type="button" className="leaf-prev" aria-label={labels.prev} title={labels.prev} onClick={()=>motion.current?.rotate(-1)}><Arrow/></button>
          <button className="pull-slip" type="button" ref={pull} onClick={()=>step(0)}>
            <span key={kind}>{labels.inspect[kind]}</span><Arrow outward/>
          </button>
          <button type="button" className="leaf-next" aria-label={labels.next} title={labels.next} onClick={()=>motion.current?.rotate(1)}><Arrow/></button>
        </div>
      </div>}
      <div ref={cover} className="wrap cover">
        {opened ? <div className="cover-main paper-story">
          <button className="close-story" type="button" onClick={dismiss} aria-label={j.close} title={j.close}>
            <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M5 5L19 19M5 19L19 5" stroke="currentColor" strokeWidth="1.5"/></svg>
          </button>
          <div className="story-caption">{s.example}{!extra && <> · {j.caption} <span>0{phase+1} / 03</span></>}</div>
          <div className="paper-choice" ref={choices}>
            {labels.names.map((name,i)=><button type="button" key={name}
              onClick={()=>{pick(i);step(0);}} aria-pressed={kind===i}>{name}</button>)}
          </div>
          <div aria-live="polite" aria-atomic="true" className="paper-body">
            <div key={phase+'-'+kind}>
              <div className="paper-title">
                <h1>{extra?extra.title:phase===2?s.month:bank?(phase===0?labels.bankTitle:labels.bankDone):phase===1?j.matched:s.subjects[kind]}</h1>
                {[s.month,labels.bankTitle,labels.bankDone,j.matched,...s.subjects,...extras.map(x=>x.title)].map((title,i)=>
                  <span key={i} aria-hidden="true">{title}</span>)}
              </div>
              <div className="paper-total">{extra ? <>{extra.cents?euros(extra.cents,locale):extra.date}<span>{extra.note}{extra.cents>0 && <><br/>{extra.date}</>}</span></> : <>{euros(amount,locale)}<span>{phase===2?s.stages[3]:bank?labels.bankTotal:phase===0?item.date:item.paid}</span></>}</div>
              <div className="paper-description">
                <p>{extra?extra.text:bank?[labels.bankIntro,labels.bankMatch,labels.bankReport][phase]:phase===2?j.report:(kind?j.invoice:j.receipt)[phase]}</p>
                {[labels.bankIntro,labels.bankMatch,labels.bankReport,j.report,...j.invoice,...j.receipt,...extras.map(x=>x.text)].map((line,i)=>
                  <span key={i} aria-hidden="true">{line}</span>)}
              </div>
            </div>
          </div>
          <div ref={advance} className="story-actions">
            {extra ? <Link className="pill light" to={localePath(extra.path)}>{extra.action} <Arrow outward/></Link>
            : phase!==2 ? <button className="pill light" type="button" onClick={()=>step(phase+1)}>{bank&&phase===0?labels.bankAction:j.next[phase]} <Arrow/></button>
            : <Link className="pill light" to={localePath(bank?'/nain-toimimme#payments':'/nain-toimimme?example='+(kind?'invoice':'receipt')+'#documents')}>{j.next[2]} <Arrow outward/></Link>}
            <button type="button" className="rewind" onClick={()=>phase===0?dismiss():step(phase-1)} aria-label={phase===0?j.close:j.earlier} title={phase===0?j.close:j.earlier}><Arrow/></button>
          </div>
        </div> : <div className="cover-main">
          <HelsinkiTime />
          <div className="headline" aria-live="polite">
            <div className="edition" key={chapter}>
              <h1>
                <span>{c.lines[chapter][0]}</span>{' '}
                <em>{c.lines[chapter][1]}</em>
              </h1>
              {chapter===0 && <HeroOffer/>}
              <p>{chapter === 0 ? c.leads[chapter].split('Vaavo').map((part,i) =>
                i === 0 ? part : <span key={i}><Link to="#products">{t.nav.vaavo}</Link>{part}</span>) : c.leads[chapter]}</p>
              <div className="cover-actions">
                <Link to={chapter === 0 ? '#price' : localePath(chapter === 1 ? '/yrittajaksi' : '/vaihda-tilitoimistoa')} className="pill light">
                  {c.actions[chapter]} <Arrow outward={chapter !== 0}/>
                </Link>
                <Link to={localePath('/yhteystiedot')} className="text-act">{t.home.hero.cta}</Link>
              </div>
            </div>
          </div>
        </div>}

        <div className="binding">
          <div className="chapters">
            {c.chapters.map((title,i) =>
              <button key={title} type="button" aria-pressed={i===chapter} onClick={() => {go(i);step(-1);pick(i);}}>
                <span>0{i+1}</span> {title}
              </button>)}
          </div>
          <div className="scene-nav">
            {available && <button className="play-state" type="button" aria-label={playing ? c.pause : c.play} title={playing ? c.pause : c.play}
              onClick={() => motion.current?.play(!playing)}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d={playing ? 'M6 4h2v12H6zM12 4h2v12h-2z' : 'M6 4v12l10-6z'}/>
              </svg>
            </button>}
            <Link aria-label={c.down} to="#services" className="more-circle"><Arrow /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
