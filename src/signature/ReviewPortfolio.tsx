import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { printFace, printHeads, printWidth } from './stationery';
import { weigh } from './weight';
import './reviewPortfolio.css';

// Use the very same specimen headers as the paper fan. The part inside the
// pocket is occluded, so keep the register rows close to the printed heading.
const kinds = [2, 0, 1] as const;
function paintDocuments(root: HTMLElement) {
  const sheets = root.querySelectorAll<HTMLCanvasElement>('.rv-insert canvas');
  const headers = document.createElement('canvas');
  const source = document.createElement('canvas');
  const flat = document.createElement('canvas');
  printHeads(headers, 1);
  sheets.forEach((canvas, index) => {
    const kind = kinds[index];
    const width = printWidth(kind);
    canvas.width = flat.width = width;
    canvas.height = flat.height = 1088;
    const c = flat.getContext('2d');
    const target = canvas.getContext('2d');
    if (!c || !target) return;
    printFace(source, kind);
    c.fillStyle = '#fff';
    c.fillRect(0, 0, width, flat.height);
    if (kind === 0) {
      // Thermal tape has a different aspect ratio and a cut edge.
      c.drawImage(headers, 42, 16, 411, 86, 112, 34, 366, 82);
      c.drawImage(source, 0, 24, 768, 128, 0, 132, width, 128);
      c.drawImage(source, 0, 221, 768, 806, 0, 266, width, 806);
    } else {
      c.drawImage(headers, 0, kind * 1088 / 3, 768, 160, 0, 0, width, 160);
      c.drawImage(source, 0, 282, 768, 806, 0, 170, width, 914);
    }

    // Soft daylight across the bowed fibres and a contact shadow where the
    // sheet enters the pocket. Shade the ink and the stock in one pass.
    c.globalCompositeOperation = 'multiply';
    const cross = c.createLinearGradient(0, 0, width, 0);
    cross.addColorStop(0, '#e3d3bf');
    cross.addColorStop(.035, '#f4ebdf');
    cross.addColorStop(.24, '#fffdf5');
    cross.addColorStop(.47, kind === 0 ? '#e5d6c6' : '#f8f2e7');
    cross.addColorStop(.62, '#fffdf9');
    cross.addColorStop(.89, '#efe5d6');
    cross.addColorStop(1, '#fffdf7');
    c.fillStyle = cross;
    c.fillRect(0, 0, width, flat.height);
    const falloff = c.createLinearGradient(0, 0, 0, flat.height);
    falloff.addColorStop(0, '#ffffff');
    falloff.addColorStop(.38, '#fffef9');
    falloff.addColorStop(.54, '#ecdbc9');
    falloff.addColorStop(.68, '#927963');
    falloff.addColorStop(1, '#473522');
    c.fillStyle = falloff;
    c.fillRect(0, 0, width, flat.height);

    // Curve the printing along with the page edge, with a shallower bow on
    // the invoice and a more pronounced curl across the narrow receipt.
    for (let x = 0; x < width; x += 2) {
      const t = x / width;
      const bow = kind === 0 ? 8 * Math.sin(t * 7.2 + .6) : (kind === 2 ? -7 : 6) * Math.sin(t * 5.7);
      const cut = kind === 0 ? Math.abs((x % 14) - 7) * .7 : 0;
      const top = 10 + bow + cut;
      target.drawImage(flat, x, 0, 2, flat.height, x, top, 2, canvas.height - top);
    }
  });
  root.dataset.printed = '';
}

function Papers() {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const root = ref.current!;
    if (root.hasAttribute('data-printed')) return;
    // The full check page opens on the folder. The home-page version is
    // further down and can defer drawing until just before it scrolls in.
    if (root.closest('.check-sky') || !('IntersectionObserver' in window)) {
      paintDocuments(root);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      paintDocuments(root);
    }, {rootMargin:'320px'});
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  return <span className="rv-papers" ref={ref}>
    {kinds.map(kind => <span className={'rv-insert rv-insert-' + kind} key={kind}>
      <img src={`/images/insert-${kind}.webp`} loading="lazy" alt="" width={printWidth(kind)} height="1088"/>
      <canvas/>
    </span>)}
  </span>;
}

export default function ReviewPortfolio({choose,label,hint,dragging,busy}:{
  choose:()=>void;label:string;hint:string;dragging?:boolean;busy?:boolean;
}){
  const stage=useRef<HTMLButtonElement>(null);
  // A leather case with loose sheets: slow to move, and the paper trails it.
  useEffect(()=>weigh(stage.current!,{pitch:['--pitch',4],yaw:['--yaw',5.5],pace:7.4,damping:.46,sheets:3,press:true,scroll:true}),[]);
  return <button type="button" className="rv-stage" ref={stage} onClick={choose} aria-label={label} data-open={dragging||undefined}
    data-reading={busy||undefined} onPointerMove={event=>{
      if(event.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const el=event.currentTarget, rect=el.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width-.5;
      for (const [i,kind] of [2, 1, 0].entries()) {
        const near = Math.max(0, 1 - Math.abs(x - (i-1)*.27) * 3);
        el.style.setProperty('--skim-'+kind, (-3.35*near*near)+'cqw');
      }
      el.style.setProperty('--glint', (50+x*70)+'%');
    }} onPointerLeave={({currentTarget:el})=>{
      for(const prop of ['--glint','--skim-0','--skim-1','--skim-2']) el.style.removeProperty(prop);
    }}>
    <span className="rv-set" aria-hidden="true">
      <span className="rv-shadow"/>
      <span className="rv-case">
        <span className="rv-liner"/>
        {Array.from({length:8},(_,i)=><span className="rv-edge" key={i} style={{'--n':i} as CSSProperties}/>)}
        <Papers/>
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
