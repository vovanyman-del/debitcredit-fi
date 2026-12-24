import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/context';
import { Pace } from './pace';
import { Riffle } from './riffle';
import { createDocuments } from './documents';
import { copy } from './copy';
import { heldSheet, heldWidth, type Shape } from './sculptures';
import { leafCopy } from './leafCopy';
import PrintDialog from './PrintDialog';
import { kinds } from './stationery';

// IntersectionObserver owns the render loop. A long document can include
// several pieces without keeping them all drawing while the reader scrolls.
type Stage = {
  shape: Shape;
  signal?: number;
  compact?: boolean;
  still?: boolean;
  imageLoading?: 'eager' | 'lazy';
};

export default function Sculpture({ shape, signal=0, compact, still, imageLoading=compact?'lazy':'eager' }: Stage) {
  const { locale } = useI18n();
  const c = copy[locale];
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(signal);
  const redraw = useRef<() => void>(()=>{});
  const [available,setAvailable] = useState(false);
  const [paused,setPaused] = useState(false);
  // The sheet that was picked from the piece, and its enlarged print.
  const [held,hold] = useState<number|null>(null);
  const [reading,read] = useState(false);
  const putBack = useRef<() => void>(()=>{});

  useEffect(()=>{
    target.current=Math.min(1,Math.max(0,signal));
    redraw.current();
  },[signal]);

  useEffect(()=>{
    const el=canvas.current!;
    const host=el.parentElement!;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    let renderer:ReturnType<typeof createDocuments>;
    let active=false, frame=0, last=0, ended=false, clock=1, drag=0, x=0, y=0, goalX=0, goalY=0;
    let input=0, scroll=0, travel=0, width=0, height=0;
    const riffle=new Riffle(), pace=new Pace();
    let up=false, pull=0, travelled=0, zoomTimer=0;
    let pointer:{id:number;start:number;rotation:number}|null=null;
    const context=host.closest('.page-sky, .guide-intro, .testimonial') || host;
    function request() {
      if(active && !ended && !document.hidden && !frame && !media.matches) frame=requestAnimationFrame(loop);
    }
    function dispose(){
      riffle.reset();
      cancelAnimationFrame(frame);
      clearTimeout(zoomTimer);
      frame=0;
      up=false;
      pull=0;
      hold(null);
      renderer?.dispose();
      renderer=undefined;
      delete el.dataset.rendered;
    }
    function size(){
      const w=host.clientWidth,h=host.clientHeight;
      if(!w||!h) return;
      const scale=Math.min(devicePixelRatio||1,2.5,Math.sqrt(2100000/(w*h)))*pace.scale;
      width=Math.round(w*scale);
      height=Math.round(h*scale);
      request();
    }
    function unavailable(){
      dispose();ended=true;
      setAvailable(false);
    }
    function loop(now:number){
      frame=0;
      if(!active||ended||document.hidden||media.matches)return;
      if(pace.tick(now))size();
      riffle.calm=up||pull>.01||!!pointer;
      const dt=Math.max(.001,Math.min(.055,(now-last)/1000));
      const continuous = !host.hasAttribute('data-paused')&&!still;
      const moving = riffle.active || !!pointer || Math.abs(drag+goalX-x)+Math.abs(goalY-y)+Math.abs(input-target.current)+Math.abs(scroll-travel)+Math.abs(Number(up)-pull)>.002;
      if(renderer && !moving && continuous && now-last < 31) { request(); return; }
      last=now;
      try{
        if(width && height && (el.width!==width || el.height!==height)) {
          el.width=width;
          el.height=height;
        }
        renderer??=createDocuments(el,shape);
        if(!renderer){ unavailable();return; }
        const initial=!el.dataset.rendered;
        if(initial)setAvailable(true);
        if(continuous){
          if(!initial)clock+=dt;
          riffle.step(dt);
        }else riffle.reset();
        const f=initial?0:1-Math.exp(-dt*(pointer?17:6.7));
        x+=f*(drag+goalX-x);
        y+=f*(goalY-y);
        input+=f*(target.current-input);
        scroll+=f*(travel-scroll);
        pull+=(1-Math.exp(-dt*6))*(Number(up)-pull);
        if(Math.abs(Number(up)-pull)<.001)pull=Number(up);
        if(continuous)riffle.sway.follow(.62*(x+.85*scroll),initial?0:dt);
        renderer.render(clock, x+.85*scroll, y+.21*scroll, input,0,pull,0,false,0,-1,0,0,0,riffle);
      }catch{unavailable();return;}
      if(continuous||moving)request();
    }
    function system(){
      if(media.matches){dispose();setAvailable(false);}
      else request();
    }
    function position(){
      if(!active||media.matches||host.hasAttribute('data-paused'))return;
      const box=context.getBoundingClientRect();
      travel=Math.min(1,Math.max(0,-box.top/box.height));
      request();
    }
    function lost(event:Event){
      event.preventDefault();
      unavailable();
    }
    function restore(){
      ended=false;
      request();
    }
    function move(event:PointerEvent){
      if(!active || media.matches || !renderer)return;
      const underPointer=event.target===el&&event.pointerType!=='touch';
      const box=host.getBoundingClientRect();
      if(pointer?.id===event.pointerId)travelled=Math.max(travelled,Math.abs(event.clientX-pointer.start));
      if(underPointer&&!up&&!pointer&&!still&&!host.hasAttribute('data-paused')&&event.buttons===0){
        riffle.move((event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height);
      }else if(!pointer||travelled>5)riffle.release();
      if(pointer?.id===event.pointerId){
        drag=pointer.rotation+(event.clientX-pointer.start)*4.8/Math.min(800,box.width);
      } else if(!host.hasAttribute('data-paused')&&event.pointerType!=='touch'){
        goalX=.3*Math.max(-.55,Math.min(.55,(event.clientX-box.left)/box.width-.5));
        goalY=.22*((event.clientY-box.top)/box.height-.5);
      }
      request();
    }
    function begin(event:PointerEvent){
      if(!renderer||!event.isPrimary||event.button!==0)return;
      travelled=0;
      pointer={id:event.pointerId,start:event.clientX,rotation:drag+goalX};
      goalX=0;
      el.setPointerCapture(event.pointerId);
    }
    function end(){
      pointer=null;request();
    }
    function lower(){
      up=false;
      clearTimeout(zoomTimer);
      hold(null);
      request();
    }
    // A click takes out the very sheet that lies under it. A second click
    // opens its full-size print. Anywhere else puts the sheet back.
    function click(event:MouseEvent){
      if(!renderer||travelled>5)return;
      const box=el.getBoundingClientRect();
      const u=(event.clientX-box.left)/box.width, v=(event.clientY-box.top)/box.height;
      if(up)return lower();
      const leaf=renderer.at(u,v);
      riffle.release();
      if(leaf<0)return;
      renderer.lift(leaf);
      pull=0;
      up=true;
      riffle.sway.kick(.95);
      hold(leaf%kinds);
      // On a phone the piece is small. Go on to the readable print.
      if(matchMedia('(pointer:coarse)').matches)zoomTimer=window.setTimeout(()=>read(true),620);
      request();
    }
    function escape(event:KeyboardEvent){
      if(event.key==='Escape'&&up&&!document.querySelector('dialog[open]'))lower();
    }
    function leave(){
      riffle.release();
      if(!host.hasAttribute('data-paused')) goalX=goalY=0;
      request();
    }
    const observer=new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting;
      if(!active){riffle.reset();if(up)lower();}
      if(active){size();position();request();}
    });
    const resize=new ResizeObserver(size);
    observer.observe(host);
    resize.observe(host);
    media.addEventListener('change',system);
    el.addEventListener('webglcontextlost',lost);
    el.addEventListener('webglcontextrestored',restore);
    el.addEventListener('pointerdown',begin);
    el.addEventListener('lostpointercapture',end);
    el.addEventListener('click',click);
    document.addEventListener('keydown',escape);
    putBack.current=lower;
    context.addEventListener('pointermove',move as EventListener);
    context.addEventListener('pointerleave',leave);
    window.addEventListener('scroll',position,{passive:true});
    document.addEventListener('visibilitychange',request);
    redraw.current=request;
    return ()=>{
      ended=true;
      dispose();
      resize.disconnect();observer.disconnect();
      media.removeEventListener('change',system);
      el.removeEventListener('webglcontextlost',lost);
      el.removeEventListener('webglcontextrestored',restore);
      el.removeEventListener('pointerdown',begin);
      el.removeEventListener('lostpointercapture',end);
      el.removeEventListener('click',click);
      document.removeEventListener('keydown',escape);
      context.removeEventListener('pointermove',move as EventListener);
      context.removeEventListener('pointerleave',leave);
      window.removeEventListener('scroll',position);
      document.removeEventListener('visibilitychange',request);
    };
  },[shape,still]);

  useEffect(()=>redraw.current(),[paused]);

  return <div className={'sculpture'+(compact?' compact':'')} data-shape={shape} data-paused={paused?'':undefined}>
    <img alt="" draggable="false" src={`/images/form-${shape}.webp`} loading={imageLoading}/>
    <canvas ref={canvas} aria-hidden="true"/>
    {held!==null && <button className="sculpture-sheet" type="button" aria-label={leafCopy[locale].inspect[held]} title={leafCopy[locale].zoom}
      onClick={()=>read(true)} style={{
        left:(50+heldSheet.x*50)+'%', top:(50-heldSheet.y*50)+'%',
        height:heldSheet.height*100+'%', aspectRatio:heldWidth(held)/heldSheet.height,
      }}/>}
    {held!==null && <PrintDialog kind={held} phase={0} open={reading} onClose={()=>{
      read(false);
      if(matchMedia('(pointer:coarse)').matches)putBack.current();
    }}/>}
    {available && !still && <button className="sculpture-pause" type="button" aria-label={paused?c.play:c.pause}
      title={paused?c.play:c.pause} onClick={()=>setPaused(v=>!v)}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d={paused?'M6 4v12l10-6z':'M6 4h2v12H6zM12 4h2v12h-2z'}/>
      </svg>
    </button>}
  </div>;
}
