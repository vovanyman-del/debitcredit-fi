import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { useI18n } from '../i18n/context';
import './serviceBook.css';

type Props={
  titles:string[];
  items:string[];
  selected:number;
  select:(index:number)=>void;
};

export default function ServiceBook({titles,items,selected,select}:Props){
  const {t}=useI18n();
  const previous = useRef(selected);
  const anchor = useRef<number | null>(null);
  const book = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (previous.current !== selected) page.current?.classList.add('is-turning');
    previous.current = selected;
    // On phones the description above the binder changes height. Preserve
    // the selected tab’s screen position even without native scroll anchoring.
    if (anchor.current !== null && book.current) {
      const delta = book.current.getBoundingClientRect().top - anchor.current;
      if (Math.abs(delta) > .5) window.scrollTo({top:Math.round(window.scrollY + delta), behavior:'instant'});
      anchor.current = null;
    }
  });
  const number=String(selected+1).padStart(2,'0');
  return <div className="dc-book" ref={book} role="group" aria-label={t.nav.services}
    onPointerMove={event=>{
      if(event.pointerType==='touch'||(!event.movementX&&!event.movementY)||(event.target as Element).closest('.dc-folder-sections')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const el=event.currentTarget;
      const box=el.getBoundingClientRect();
      el.style.setProperty('--tilt', (4-8*(event.clientY-box.top)/box.height)+'deg');
      el.style.setProperty('--pan', (12*(event.clientX-box.left)/box.width-6)+'deg');
    }}
    onPointerLeave={({currentTarget:el})=>{
      el.style.removeProperty('--tilt');
      el.style.removeProperty('--pan');
    }}>
    <div className="dc-folder-desk">
      <div className="dc-folder-sections">
        {titles.map((title,i)=>
          <button type="button" onClick={()=>{
            anchor.current = book.current?.getBoundingClientRect().top ?? null;
            select(i);
          }} aria-pressed={i===selected}
            key={title} aria-label={title} title={title}>0{i+1}</button>
        )}
      </div>
      <div className="dc-folder-packet">
        {Array.from({length:13},(_,i)=><i key={i} style={{'--leaf':i} as CSSProperties}/>)}
        <div className="dc-folder-packet-page" ref={page} key={selected} aria-hidden="true">
          <div className="dc-folder-packet-body">
            <div className="dc-folder-packet-head"><span>Debit Credit</span><span>{number} / 05</span></div>
            <b>{number}</b>
            <div className="dc-folder-packet-title">{titles[selected]}</div>
            <div className="dc-folder-packet-contents">
              {items.slice(0,3).map((text,index)=><div key={index}>{text}</div>)}
            </div>
          </div>
        </div>
        <div className="dc-folder-rings" aria-hidden="true"><i/><i/><i/><i/></div>
      </div>
    </div>
  </div>;
}
