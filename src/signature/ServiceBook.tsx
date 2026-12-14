import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { useI18n } from '../i18n/context';
import { printFace } from './stationery';
import { turnPage } from './pageCurl';
import { useServiceDirectory } from './serviceDirectory';
import './serviceBook.css';

type Props={
  titles:string[];
  items:string[];
  selected:number;
  select:(index:number)=>void;
};

// A divider is shorter than its contents. Leave the actual invoice or bank
// statement visible above it, including as the user turns the divider.
function FiledDocument({ kind }: { kind: number }) {
  const sheet = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = sheet.current!;
    if (!('IntersectionObserver' in window)) return printFace(canvas, kind);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      printFace(canvas, kind);
    }, { rootMargin: '320px' });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [kind]);
  return <div className="dc-filed-document" data-kind={kind} aria-hidden="true">
    <canvas ref={sheet} width="768" height="1088" />
  </div>;
}

export default function ServiceBook({titles,items,selected,select}:Props){
  const {t}=useI18n();
  const previous = useRef<{index:number; page:HTMLElement} | null>(null);
  const plane = useRef<HTMLDivElement>(null);
  const touch = useRef<{x:number;y:number} | null>(null);
  const anchor = useRef<number | null>(null);
  const book = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const finishDirectory = useServiceDirectory(book);
  function choose(index: number) {
    if (index < 0 || index >= titles.length) return;
    if (index === selected && book.current?.parentElement?.querySelector('.directory details[open]')) return;
    anchor.current = book.current?.getBoundingClientRect().top ?? null;
    finishDirectory();
    select(index);
  }
  useLayoutEffect(() => {
    const last = previous.current;
    if (!page.current || !plane.current) return;
    // Keep only the immediately preceding detached page until the next turn.
    previous.current = {index:selected, page:page.current};
    if (last && last.index !== selected) {
      return turnPage(plane.current, last.page, page.current, last.index > selected);
    }
  }, [selected]);
  useLayoutEffect(() => {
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
    onPointerDown={event=>{
      if(!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button'))return;
      touch.current={x:event.clientX,y:event.clientY};
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerCancel={()=>{touch.current=null;}}
    onPointerUp={event=>{
      if(!event.isPrimary || !touch.current)return;
      const dx=event.clientX-touch.current.x, dy=event.clientY-touch.current.y;
      touch.current=null;
      if(Math.abs(dx)>Math.max(32, Math.abs(dy)*1.6)) choose(selected + (dx<0 ? 1 : -1));
    }}
    onPointerMove={event=>{
      if(event.pointerType==='touch'||(!event.movementX&&!event.movementY)||(event.target as Element).closest('.dc-folder-sections')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const el=event.currentTarget;
      const box=el.getBoundingClientRect();
      // A captured swipe can travel past the paper. Keep tilt within its
      // physical limits, including when the pointer leaves either edge.
      const unit = (value:number) => Math.min(1, Math.max(0,value));
      el.style.setProperty('--tilt', (1.4-2.8*unit((event.clientY-box.top)/box.height))+'deg');
      el.style.setProperty('--pan', (3*unit((event.clientX-box.left)/box.width)-1.5)+'deg');
    }}
    onPointerLeave={({currentTarget:el})=>{
      el.style.removeProperty('--tilt');
      el.style.removeProperty('--pan');
    }}>
    <div className="dc-folder-desk">
      <div className="dc-folder-sections">
        {titles.map((title,i)=>
          <button type="button" onClick={()=>choose(i)} onKeyDown={event=>{
            const next = ({ArrowDown:i+1,ArrowRight:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:titles.length-1} as Record<string,number>)[event.key];
            if (next === undefined) return;
            event.preventDefault();
            const target = (next + titles.length) % titles.length;
            (event.currentTarget.parentElement?.children[target] as HTMLButtonElement)?.focus({preventScroll:true});
            choose(target);
          }} aria-pressed={i===selected}
            key={title} aria-label={title} title={title}>0{i+1}</button>
        )}
      </div>
      <div className="dc-folder-packet">
        {Array.from({length:15},(_,i)=><i key={i} aria-hidden="true" style={{
          '--leaf': i,
          '--skew': ((i % 5) * .28 - .56) + 'deg',
        } as CSSProperties}/>)}
        <FiledDocument kind={selected % 2 ? 2 : 1} />
        <div className="dc-folder-packet-page" data-book-print="" ref={page} key={selected} aria-hidden="true">
          <div className="dc-folder-packet-body" data-leaf-body="">
            <div className="dc-folder-packet-head" data-leaf-head=""><span>Debit Credit</span><span>{number} / 05</span></div>
            <b>{number}</b>
            <div className="dc-folder-packet-title" data-leaf-title="">{titles[selected]}</div>
            <div className="dc-folder-packet-contents" data-leaf-contents="">
              {items.slice(0,3).map((text,index)=><div key={index}>{text}</div>)}
            </div>
          </div>
        </div>
        <div className="dc-book-fold" aria-hidden="true" ref={plane} />
        <div className="dc-folder-rings" aria-hidden="true"><i/><i/><i/><i/></div>
      </div>
    </div>
  </div>;
}
