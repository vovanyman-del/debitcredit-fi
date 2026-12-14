import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/context';
import { Riffle } from './riffle';
import { createDocuments } from './documents';
import { copy } from './copy';
import { type Shape } from './sculptures';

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
    const riffle=new Riffle();
    let pointer:{id:number;start:number;rotation:number}|null=null;
    const context=host.closest('.page-sky, .guide-intro, .testimonial') || host;
    function request() {
      if(active && !ended && !document.hidden && !frame && !media.matches) frame=requestAnimationFrame(loop);
    }
    function dispose(){
      riffle.reset();
      cancelAnimationFrame(frame);
      frame=0;
      renderer?.dispose();
      renderer=undefined;
      delete el.dataset.rendered;
    }
    function size(){
      const w=host.clientWidth,h=host.clientHeight;
      if(!w||!h) return;
      const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(1340000/(w*h)));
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
      const dt=Math.max(.001,Math.min(.055,(now-last)/1000));
      const continuous = !host.hasAttribute('data-paused')&&!still;
      const moving = riffle.active || !!pointer || Math.abs(drag+goalX-x)+Math.abs(goalY-y)+Math.abs(input-target.current)+Math.abs(scroll-travel)>.002;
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
        renderer.render(clock, x+.85*scroll, y+.21*scroll, input,0,0,0,false,0,-1,0,0,0,riffle);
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
      if(underPointer&&!pointer&&!still&&!host.hasAttribute('data-paused')&&event.buttons===0){
        riffle.move((event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height);
      }else riffle.release();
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
      riffle.release();
      pointer={id:event.pointerId,start:event.clientX,rotation:drag+goalX};
      goalX=0;
      el.setPointerCapture(event.pointerId);
    }
    function end(){
      pointer=null;request();
    }
    function leave(){
      riffle.release();
      if(!host.hasAttribute('data-paused')) goalX=goalY=0;
      request();
    }
    const observer=new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting;
      if(!active)riffle.reset();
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
    {available && !still && <button className="sculpture-pause" type="button" aria-label={paused?c.play:c.pause}
      title={paused?c.play:c.pause} onClick={()=>setPaused(v=>!v)}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d={paused?'M6 4v12l10-6z':'M6 4h2v12H6zM12 4h2v12h-2z'}/>
      </svg>
    </button>}
  </div>;
}
