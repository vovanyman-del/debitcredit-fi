import { useRef, useState } from 'react';
import { useI18n } from '../i18n/context';
import { journalCopy } from './slipCopy';
import { leafCopy } from './leafCopy';
import { printSheet } from './print';
import './printView.css';

export default function PrintView({kind, phase}:{kind:number; phase:number}) {
  const {locale}=useI18n();
  const dialog=useRef<HTMLDialogElement>(null);
  const proof=useRef<HTMLCanvasElement>(null);
  const [large,zoom]=useState(false);
  const labels=leafCopy[locale];
  const title=labels.names[kind];
  const close=journalCopy[locale].close;
  function show(){
    printSheet(proof.current!,kind,phase,locale,2);
    dialog.current!.showModal();
    dialog.current!.scrollTo(0,0);
  }
  return <>
    <button className="inspect-print" type="button" onClick={show} aria-label={labels.zoom+' · '+title} title={labels.zoom}>
      <span>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5M7.5 10.5h6M10.5 7.5v6"/>
        </svg>
      </span>
    </button>
    <dialog className="print-view" aria-label={title} ref={dialog} onClose={()=>zoom(false)}
      onClick={e=>{if(e.target===dialog.current)dialog.current?.close();}}>
      <button className="print-close" type="button" onClick={()=>dialog.current?.close()} aria-label={close} title={close}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 5L19 19M5 19L19 5"/></svg>
      </button>
      <button type="button" aria-label={labels.zoom} aria-pressed={large} data-kind={kind}
        className="proof" onClick={event=>{
          const rect=event.currentTarget.getBoundingClientRect();
          const fraction=event.detail===0 ? .5 : (event.clientX-rect.x)/rect.width;
          const row=event.detail===0 ? .5 : (event.clientY-rect.y)/rect.height;
          zoom(!large);
          requestAnimationFrame(()=>{
            const d=dialog.current,c=proof.current;
            if(d&&c)d.scrollTo({left:large?0:fraction*c.clientWidth-d.clientWidth/2,top:large?0:row*c.clientHeight-d.clientHeight/2});
          });
        }}>
        <canvas aria-hidden="true" ref={proof}/>
      </button>
    </dialog>
  </>;
}
