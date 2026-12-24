import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/context';
import { journalCopy } from './slipCopy';
import { leafCopy } from './leafCopy';
import { printSheet } from './print';
import './printView.css';

// The enlarged, readable print of one specimen document.
export default function PrintDialog({kind, phase, open, onClose}:{kind:number; phase:number; open:boolean; onClose:()=>void}) {
  const {locale}=useI18n();
  const dialog=useRef<HTMLDialogElement>(null);
  const proof=useRef<HTMLCanvasElement>(null);
  const [large,zoom]=useState(false);
  const labels=leafCopy[locale];
  const title=labels.names[kind];
  const close=journalCopy[locale].close;
  useEffect(()=>{
    const view=dialog.current!;
    if(!open||view.open)return;
    printSheet(proof.current!,kind,phase,locale,2);
    view.showModal();
    view.scrollTo(0,0);
  },[open,kind,phase,locale]);
  return (
  <dialog className="print-view" aria-label={title} ref={dialog} onClose={()=>{zoom(false);onClose();}}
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
  );
}
