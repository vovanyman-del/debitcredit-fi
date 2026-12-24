import { useEffect, useLayoutEffect, useRef } from 'react';
import { useEntryState } from '../components/useEntryState';
import { Link } from 'react-router-dom';
import { money } from '../i18n/format';
import { useI18n } from '../i18n/context';
import { Arrow } from '../pages/InsideDetails';
import { invoiceCopy } from './invoiceCopy';
import type { mountStage } from './invoiceStage';
import { servicesCopy, purchaseExamples } from './servicesCopy';
import './invoiceJourney.css';

const invoice=purchaseExamples[1];
const last=3;
const limit=(n:number)=>Math.max(0,Math.min(last,n));
const serial=(n:number)=>String(n+1).padStart(2,'0');

export default function InvoiceJourney() {
  const {locale,localePath}=useI18n();
  const copy=invoiceCopy[locale],s=servicesCopy[locale];
  const track=useRef<HTMLElement>(null);
  const panel=useRef<HTMLDivElement>(null);
  const art=useRef<HTMLCanvasElement>(null);
  const still=useRef<HTMLCanvasElement>(null);
  const stage=useRef<ReturnType<typeof mountStage>|undefined>(undefined);
  const [picked,remember]=useEntryState<number | null>('invoice',null);
  const manual=useRef(picked!==null);
  const touch=useRef<[number,number]|undefined>(undefined);
  const [step,select]=useEntryState<number>('invoice-step',0);
  const current=useRef(step);
  function choose(n:number){
    manual.current=true;
    remember(limit(n));
    select(limit(n));
  }
  useEffect(()=>{
    current.current=step;
    stage.current?.set(step);
  },[step]);

  useEffect(()=>{
    const canvas=art.current!,sample=still.current!;
    let active=true;
    const lazy=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      lazy.disconnect();
      void import('./invoiceStage').then(({mountStage})=>{
        if(active)stage.current=mountStage(canvas,sample,locale,current.current);
      });
    },{rootMargin:'380px 0px'});
    lazy.observe(canvas);
    return ()=>{
      active=false;
      lazy.disconnect();
      stage.current?.dispose();
      stage.current=undefined;
    };
  },[locale]);

  // Establish the track height before the router resolves a deep link
  // to a section below it, even when arriving via the offline viewer.
  useLayoutEffect(()=>{
    const el=track.current!, scene=panel.current!;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let raf=0,offset=0,range=0;
    function progress(){
      raf=0;
      if(!range)return;
      const distance=offset-el.getBoundingClientRect().top;
      // A chosen chapter takes precedence until the section leaves the screen.
      if(manual.current&&(distance < -innerHeight||distance>range+innerHeight)){
        manual.current=false;
        remember(null);
      }
      if(manual.current)return;
      const next=limit(Math.floor(distance/range*(last+1)));
      if(current.current!==next){current.current=next;select(next);}
    }
    function queue(){
      if(range&&!raf)raf=requestAnimationFrame(progress);
    }
    function size(){
      offset=parseFloat(getComputedStyle(scene).top);
      const height=scene.getBoundingClientRect().height;
      const pin=!reduce.matches&&height+offset<=innerHeight+1;
      el.toggleAttribute('data-follow',pin);
      range=pin?el.getBoundingClientRect().height-height:0;
      queue();
    }
    const observer=new ResizeObserver(size);
    observer.observe(scene);
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',size);
    reduce.addEventListener('change',size);
    size();
    return ()=>{
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('scroll',queue);
      window.removeEventListener('resize',size);
      reduce.removeEventListener('change',size);
    };
  },[remember,select]);
  const date=step<2?invoice.date:step===2?invoice.paid:s.month;

  return <section id="invoice" ref={track} aria-labelledby="invoice-title" className="invoice-route">
    <div className="invoice-scene" ref={panel}>
      <div className="wrap">
        <header>
          <h2 id="invoice-title">{copy.title}</h2>
          <Link to="#price">{copy.skip}<Arrow/></Link>
        </header>
        <div className="invoice-story">
          <div className="invoice-art" aria-hidden="true"
            onPointerDown={event=>{
              if(event.isPrimary){
                touch.current=[event.clientX,event.clientY];
                event.currentTarget.setPointerCapture(event.pointerId);
              }
            }}
            onPointerUp={event=>{
              const from=touch.current;
              touch.current=undefined;
              if(!from)return;
              const dx=event.clientX-from[0],dy=event.clientY-from[1];
              if(Math.abs(dx)>36&&Math.abs(dx)>1.3*Math.abs(dy))choose(step-Math.sign(dx));
            }}
            onPointerCancel={()=>{touch.current=undefined;}}>
            <canvas ref={art}/><canvas ref={still} className="invoice-still"/>
          </div>
          <div className="invoice-prose">
            <div className="invoice-status">
              <span>{s.example}</span><span>{date}</span><strong>{money(invoice.cents,locale)}</strong>
            </div>
            <div className="invoice-text" aria-live="polite" aria-atomic="true">
              {copy.chapters.map(([label,title,description],i)=>
                <div key={label} aria-hidden={i!==step}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>)}
            </div>
            <div className="invoice-actions">
              <button type="button" aria-label={copy.previous} disabled={!step} onClick={()=>choose(step-1)}><Arrow/></button>
              {step===last
                ? <Link to={localePath('/vaavo#tour')}>{copy.tour}<Arrow outward/></Link>
                : <button type="button" onClick={()=>choose(step+1)}>{copy.next}<Arrow/></button>}
            </div>
          </div>
        </div>
        <nav className="invoice-steps" aria-label={copy.title}>
          {copy.chapters.map(([label],i)=><button type="button" key={label}
            aria-label={serial(i)+' '+label} aria-current={i===step?'step':undefined}
            data-done={i<step||undefined} onClick={()=>choose(i)}
            onKeyDown={e=>{
              const dest=({Home:0,End:last,ArrowRight:limit(i+1),ArrowLeft:limit(i-1)} as Record<string,number>)[e.key];
              if(dest===undefined)return;
              e.preventDefault();
              choose(dest);
              e.currentTarget.parentElement!.querySelectorAll('button')[dest].focus({preventScroll:true});
            }}>
            <span>{serial(i)}</span><b>{label}</b>
          </button>)}
        </nav>
      </div>
    </div>
  </section>;
}
