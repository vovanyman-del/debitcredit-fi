import { Pace } from './pace';
import { Riffle } from './riffle';
import { createDocuments } from './documents';
import { kinds } from './stationery';

type Update = (available: boolean, playing: boolean) => void;
const faceOf=(n:number)=>((Math.round(n)%kinds)+kinds)%kinds;
// Two sheets show their printed heads in the natural gaps of the stack.
const heads=[0,28,43,0,0,0];
const kindOf=(leaf:number,turn:number)=>leaf===28?1:leaf===43?2:faceOf(leaf+Math.floor(turn+.5));

export function mountFolio(canvas: HTMLCanvasElement, sheet:HTMLCanvasElement, state: Update,
  choose:(index:number)=>void, open:()=>void) {
  const stage = canvas.closest('.folio-hero') as HTMLElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width:760px), (max-aspect-ratio:1/1)');
  let renderer:ReturnType<typeof createDocuments>;
  let running=!motion.matches, visible=false, ended=false, light=0;
  let frame=0,last=0,clock=1,page=0,chapter=0,offset=0,targetOffset=0;
  let turn=0, goal=0, orbit=0, tilt=0, targetOrbit=0, targetTilt=0;
  let phase=-1,kind=0,pull=0,scan=0,flip=0;
  const riffle=new Riffle(), pace=new Pace();
  let pendingTap=false, picked=false, attempted=false;
  let width=0, height=0;
  let drag:{id:number;left:number;top:number;base:number;travel:number}|null=null;
  function showStill(){
    riffle.reset();
    renderer?.dispose();
    renderer=undefined;
    delete canvas.dataset.rendered;
    state(false,false);
  }
  function init(){
    if(motion.matches || ended)return;
    attempted=true;
    try{
      renderer=createDocuments(canvas);
      if(!renderer)return showStill();
      if(phase>0)renderer.print(sheet);
      state(true,running);
      resize();
    }catch(error){console.warn(error);showStill();}
  }
  function resize(){
    if(!renderer)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio||1,2.5,Math.sqrt(3300000/(w*h)))*pace.scale;
    width=Math.round(dpr*w);
    height=Math.round(dpr*h);
    schedule();
  }
  function schedule(){
    if(!ended&&renderer&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(loop);
  }
  function draw(){
    // Resizing clears the WebGL buffer. Repaint in the same frame.
    if(width && height && (canvas.width!==width || canvas.height!==height)){
      canvas.width=width;
      canvas.height=height;
    }
    renderer?.render(clock,orbit,tilt,page,offset,pull,turn,narrow.matches,kind,phase,scan,flip,light,riffle);
  }
  function select(index:number){

    chapter=index;

    if(!running || !renderer)page=index;
    schedule();
  }
  function goTo(index:number){
    const from=Math.round(goal);
    const ahead=(index-faceOf(from)+kinds)%kinds;
    goal=from+(ahead>kinds/2?ahead-kinds:ahead);
    if(!running||!renderer) turn=goal;
    schedule();
  }
  function announce(index:number){
    if(index!==kind){kind=index; choose(index);}
  }
  function loop(now:number){
    frame=0;
    if(!renderer||!visible||document.hidden)return;
    if(pace.tick(now))resize();
    riffle.calm=phase>=0||!!drag;
    const delta=Math.min((now-last)/1000,.065);
    const illuminate=phase>=0?1:0;
    const moving=Math.abs(illuminate-light)+Math.abs(goal-turn)+Math.abs((phase>=0?1:0)-pull)+Math.abs(page-chapter)
      +Math.abs(targetTilt-tilt)+Math.abs(targetOrbit-orbit)+Math.abs(targetOffset-offset)+flip;
    if(!drag&&!riffle.active&&running&&moving<.015&&now-last<31&&(phase!==1||scan===1)){schedule();return;}
    last=now;
    if(running){
      clock+=delta*.74;
      riffle.step(delta);
    }
    light+=(illuminate-light)*(1-Math.exp(-delta*(drag?10:4.4)));
    const f=1-Math.exp(-delta*6);
    orbit+=(targetOrbit-orbit)*f;
    tilt+=(targetTilt-tilt)*f;
    offset+=(targetOffset-offset)*f;
    page+=(chapter-page)*f;
    turn+=(goal-turn)*(1-Math.exp(-delta*(drag?30:6.8)));
    if(Math.abs(turn-goal)<.0005)turn=goal;
    if(phase<0&&drag&&drag.travel>=6)announce(faceOf(turn));
    pull+=((phase>=0?1:0)-pull)*f;
    if(running)riffle.sway.follow(orbit+.93*Math.sin(turn*2.0943951)+.8*offset,delta);
    flip*=Math.exp(-delta*7);
    if(phase===1)scan=Math.min(1,scan+delta*1.6);
    draw();
    if(running||drag||moving>.0005||(phase===1&&scan<1))schedule();
  }
  function updateSheet(step:number,type:number){
    const changing=kind!==type;
    // The sheet that was clicked leaves the stack where it is.
    const taken=picked;
    picked=false;
    if(!taken&&phase<0&&step>=0)renderer?.lift(heads[type]);
    if(phase>=0&&step>=0&&(changing||phase===2||step===2))flip=.85;
    if(!taken && (changing || step>=0)){
      goTo(type);
      if(step>=0)turn=goal;
    }
    kind=type;
    phase=step;
    if(step>=0&&phase<0||step>=0&&changing){riffle.reset();riffle.sway.kick(.95);}
    scan=0;
    if(!running){light=pull=phase>=0?1:0;scan=1;flip=0;}
    if(step>0)renderer?.print(sheet);
    schedule();
  }
  function rotate(amount:number) {
    riffle.release();
    goal=Math.round(goal)+amount;
    if(!running||!renderer)turn=goal;
    announce(faceOf(goal));
    schedule();
  }
  function play(on:boolean){
    running=on;
    if(!on){
      riffle.reset();
      goal=turn=Math.round(turn);page=chapter;
      light=phase>=0?1:0;
      pull=phase<0?0:1;scan=1;flip=0;
      targetOrbit=orbit;targetTilt=tilt;targetOffset=offset;
      announce(faceOf(turn));
    }
    state(!!renderer,running);
    schedule();
  }
  function preference(){
    running=!motion.matches;
    if(!running){showStill();return;}
    pull=phase<0?0:1;scan=1;turn=goal=kind;init();
  }
  function scroll(){
    if(running) targetOffset=Math.min(1,Math.max(0,-stage.getBoundingClientRect().top/stage.clientHeight));
  }
  function move(e:PointerEvent){
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
    if(drag&&drag.id===e.pointerId){
      const dx=e.clientX-drag.left,dy=e.clientY-drag.top;
      drag.travel=Math.max(drag.travel,Math.hypot(dx,dy));
      goal=drag.base-dx/Math.max(104,Math.min(295,box.width*.31));
      targetTilt=Math.max(-.37,Math.min(.37,dy/box.height*.84));
      schedule();
    }else if(running&&e.pointerType!=='touch'){
      targetOrbit=(x-.64)*.25;
      targetTilt=(y-.48)*.15;
    }
    const mobile=narrow.matches;
    const hover=e.target===canvas&&e.pointerType!=='touch'&&x>(mobile?.15:.45);
    if(hover&&running&&!drag&&phase<0&&e.buttons===0){
      riffle.move(x,y);
    }else riffle.release();
    schedule();
  }
  function down(e:PointerEvent){
    if(phase>=0||drag||!e.isPrimary||e.button!==0)return;
    pendingTap=false;
    goal=turn;
    drag={id:e.pointerId,left:e.clientX,top:e.clientY,base:turn,travel:0};
    canvas.setPointerCapture(e.pointerId);
  }
  function up(e:PointerEvent){
    if(!drag||drag.id!==e.pointerId)return;
    const active=drag;
    drag=null;
    const dx=e.clientX-active.left,dy=e.clientY-active.top;
    const tap=active.travel<6&&e.type==='pointerup';
    const pullUp=e.type==='pointerup'&&dy< -45&&Math.abs(dx)<24;
    if(e.type==='pointerup'&&Math.abs(dx)>32&&Math.abs(goal-active.base)<.51)goal=Math.round(active.base)-Math.sign(dx);
    // A quick tap can land before the previous swipe finishes turning.
    // Open the selected face, even when the visible angle is still catching up.
    goal=pullUp&&!tap ? kind : Math.round(goal);
    targetTilt=0;
    if(!renderer||!running||tap||pullUp)turn=goal;
    if(!tap)announce(faceOf(goal));
    schedule();
    // Keep the leaves parted until the click has read the sheet under it.
    if(!tap)riffle.release();
    // WebKit can dispatch a compatibility click onto a newly mounted zoom
    // button if the story opens on pointerup. Finish a tap on click instead.
    pendingTap=tap;
    if(pullUp&&!tap)open();
  }
  function click(e:MouseEvent){
    if(!pendingTap||phase>=0)return;
    pendingTap=false;
    const box=canvas.getBoundingClientRect();
    const leaf=renderer?.at((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)??-1;
    riffle.release();
    if(leaf>=0){
      renderer!.lift(leaf);
      pull=0;
      picked=true;
      announce(kindOf(leaf,turn));
    }else if(renderer&&!matchMedia('(pointer:coarse)').matches)return;
    open();
  }
  function leave(){
    riffle.release();
    if(!drag&&running)targetOrbit=targetTilt=0;
  }
  function lost(e:Event){e.preventDefault();showStill();}
  const view=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(!visible)return;
    // A deep link into the home page need not compile the cover shaders.
    if(!attempted)init();
    schedule();
  });
  const sizes=new ResizeObserver(resize);
  scroll();
  view.observe(stage);
  sizes.observe(canvas);
  stage.addEventListener('pointermove',move);
  stage.addEventListener('pointerleave',leave);
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('click',click);
  for(const name of ['pointerup','pointercancel','lostpointercapture'] as const)canvas.addEventListener(name,up);
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',init);
  window.addEventListener('scroll',scroll,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',preference);
  narrow.addEventListener('change',resize);
  return {select,play,updateSheet,rotate,stop(){
    ended=true;
    cancelAnimationFrame(frame);
    view.disconnect();sizes.disconnect();
    renderer?.dispose();
    stage.removeEventListener('pointermove',move);
    stage.removeEventListener('pointerleave',leave);
    canvas.removeEventListener('pointerdown',down);
    canvas.removeEventListener('click',click);
    for(const name of ['pointerup','pointercancel','lostpointercapture'] as const)canvas.removeEventListener(name,up);
    canvas.removeEventListener('webglcontextlost',lost);
    canvas.removeEventListener('webglcontextrestored',init);
    window.removeEventListener('scroll',scroll);
    document.removeEventListener('visibilitychange',schedule);
    motion.removeEventListener('change',preference);
    narrow.removeEventListener('change',resize);
  }};
}
