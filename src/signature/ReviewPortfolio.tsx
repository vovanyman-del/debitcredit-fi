import { useEffect, useRef, type CSSProperties } from 'react';
import { printFace } from './stationery';
import './reviewPortfolio.css';

function Document({kind}:{kind:number}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!;
    const paint=()=>printFace(canvas,kind,0,1.25);
    if (!('IntersectionObserver' in window)) { paint(); return; }
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting)) return;
      observer.disconnect();
      paint();
    },{rootMargin:'320px'});
    observer.observe(canvas);
    return ()=>observer.disconnect();
  },[kind]);
  return <span className={'rv-insert rv-insert-'+kind}><canvas ref={ref}/></span>;
}

export default function ReviewPortfolio({choose,label,hint,dragging,busy}:{
  choose:()=>void;label:string;hint:string;dragging?:boolean;busy?:boolean;
}){
  return <button type="button" className="rv-stage" onClick={choose} aria-label={label} data-open={dragging||undefined}
    data-reading={busy||undefined} onPointerMove={event=>{
      if(event.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const el=event.currentTarget, rect=el.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width-.5, y=(event.clientY-rect.top)/rect.height-.5;
      el.style.setProperty('--pitch',(-y*12)+'deg');
      el.style.setProperty('--yaw',(x*14)+'deg');
      el.style.setProperty('--glint', (50+x*70)+'%');
    }} onPointerLeave={({currentTarget:el})=>{
      for(const prop of ['--pitch','--yaw','--glint']) el.style.removeProperty(prop);
    }}>
    <span className="rv-set" aria-hidden="true">
      <span className="rv-shadow"/>
      <span className="rv-case">
        <span className="rv-liner"/>
        {Array.from({length:15},(_,i)=><span className="rv-edge" key={i} style={{'--n':i} as CSSProperties}/>)}
        <Document kind={2}/><Document kind={0}/><Document kind={1}/>
        <span className="rv-sleeve">
          <span className="rv-emboss">
            <svg viewBox="0 0 46 40" fill="currentColor">
              <path d="M1 3.5h11.5a16.5 16.5 0 0 1 0 33H1v-8h11.5a8.5 8.5 0 0 0 0-17H1zM45 3.5H33.5a16.5 16.5 0 0 0 0 33H45v-8H33.5a8.5 8.5 0 0 1 0-17H45z"/>
              <path d="M23 7.3A16.5 16.5 0 0 0 17 20c0 5.1 2.4 9.7 6 12.7 3.6-3 6-7.6 6-12.7s-2.4-9.7-6-12.7Z"/>
            </svg>
            Debit Credit
          </span>
        </span>
      </span>
    </span>
    <span className="rv-caption"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true"><path d="M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6"/></svg>{hint}</span>
  </button>;
}
