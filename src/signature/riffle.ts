import { Sway } from './sway';

// The cursor is sampled against the unbent stack. A moving crease must never
// pick itself and chase its own shadow. Distances below are measured in leaves.
export class Riffle {
  readonly sway=new Sway();
  private x=-1;
  private y=-1;
  private target=0;
  private edgeX=0;
  private edgeY=0;
  private time=0;
  private age=0;
  private activeHit=false;
  private pending=false;
  private direction=1;
  private velocity=0;
  readonly pose=new Float32Array(4);
  // A draught turns through the stack now and then. It is the only sign of
  // life on a phone, where nothing hovers. An open document keeps it calm.
  calm=false;
  private layers=0;
  private idle=0;
  private wait=5;
  private gust=-1;
  private yielding=false;

  get active(){return this.pending||this.time>0||this.pose[1]>0||this.gust>=0||this.sway.active;}

  private draught(dt:number){
    if(this.calm||this.pending||this.activeHit||(this.gust<0&&this.pose[1]>0)||!this.layers){this.idle=0;return false;}
    if(this.gust<0){
      this.idle+=dt;
      if(this.idle<this.wait)return false;
      this.gust=0;
      this.direction=Math.random()<.5?-1:1;
      this.pose[2]=Math.random()<.5?-1:1;
      this.pose[3]=Math.random()*1.2-.6;
    }
    this.gust+=dt/3.4;
    if(this.gust>=1){
      this.gust=-1;
      this.idle=0;
      this.wait=8+Math.random()*6;
      this.pose[1]=0;
      return true;
    }
    const g=this.gust, travel=g*g*(3-2*g);
    this.pose[0]=(this.layers-1)*(.5+this.direction*(travel-.5)*.86);
    this.pose[1]=.72*Math.sin(Math.PI*g)**.8;
    return true;
  }
  private hush(){
    // Let the pages fall back before the cursor lifts its own.
    if(this.gust>=0){this.gust=-1;this.velocity=0;this.yielding=true;}
    this.idle=0;
  }

  move(x:number,y:number){
    if(Math.hypot(x-this.x,y-this.y)<.003)return;
    this.hush();
    this.x=x;this.y=y;this.pending=true;
  }
  release(){
    // Pages that were held open fall shut and shiver a little.
    if(this.activeHit&&this.pose[1]>.4)this.sway.kick(.62*this.direction*this.pose[1]);
    this.pending=this.activeHit=false;
    this.x=this.y=-1;
    this.time=0;
  }
  reset(){
    this.release();
    this.sway.reset();
    this.pose.fill(0);
    this.gust=-1;
    this.idle=0;
    this.yielding=false;
    this.velocity=0;
  }
  sample(read:(x:number,y:number)=>Uint8Array,layers:number,closed:boolean){
    this.layers=layers;
    if(!this.pending)return;
    if(this.yielding&&this.pose[1]>.03)return;
    this.yielding=false;
    this.pending=false;
    const [leaf,u,v]=read(this.x,this.y);
    if(!leaf){this.time=0;this.activeHit=false;return;}
    const p=this.pose;
    const x=u/127.5-1,y=v/127.5-1;
    let index=leaf-1;
    if(closed&&this.activeHit)index+=layers*Math.round((this.target-index)/layers);
    if(!closed)index=Math.max(2,Math.min(layers-3,index));
    const first=!this.activeHit||Math.abs(this.target-index)>layers*.32;
    if(first){
      this.direction=index<layers*.5?1:-1;
      this.age=0;
      this.velocity=0;
      p[0]=index-1.6*this.direction;
      p[1]=0;
      p[2]=x;p[3]=y;
    }else if(Math.abs(index-this.target)>.5){
      this.direction=Math.sign(index-this.target);
      this.age=.22;
    }else if(this.time<=0){
      this.age=0;
    }
    this.target=index;
    this.activeHit=true;
    this.edgeX=x;this.edgeY=y;
    this.time=.43;
  }
  step(dt:number){
    const p=this.pose;
    if(this.draught(dt)||!this.active)return;
    this.age+=dt;
    this.time=Math.max(0,this.time-dt);
    // A slight sweep on entry also makes a single, stationary hover legible.
    const lead=Math.min(1,this.age/.38);
    const at=this.target+this.direction*(3.25*lead-1.55);
    const catchUp=1-Math.exp(-dt*20);
    const delta=Math.min(72*dt,Math.abs(at-p[0])*catchUp);
    p[0]+=Math.sign(at-p[0])*delta;
    const goal=this.time>0?1:0;
    // Closed-form critical damping preserves the velocity on release,
    // including the last frames under a stationary finger.
    const omega=goal?32:this.activeHit?14:21;
    const shift=p[1]-goal;
    const spring=this.velocity+omega*shift;
    const decay=Math.exp(-omega*dt);
    p[1]=Math.min(1,Math.max(0,goal+(shift+spring*dt)*decay));
    this.velocity=(this.velocity-spring*omega*dt)*decay;
    if(p[1]===1||(!goal&&p[1]<.004)){p[1]=goal;this.velocity=0;}
    p[2]+=(this.edgeX-p[2])*catchUp;
    p[3]+=(this.edgeY-p[3])*catchUp;
  }
}

// Move adjacent layers along their own spine. A narrow, travelling opening,
// with the pages packed a little closer on either side, keeps the silhouette.
export const riffleGLSL=`
uniform vec4 riffle;
float sheetDistance(){
  float d=float(gl_InstanceID)-riffle.x;
  #ifdef LOOP_SPINE
    d-=flow.x*floor(d/flow.x+.5);
  #endif
  return d;
}
float partLeaves(float k,vec2 uv){
  if(riffle.y<.001)return k;
  float d=sheetDistance();
  if(abs(d)>=14.5)return k;
  float turn=smoothstep(-.62,.62,d)-.5;
  float spread=1.-smoothstep(.0,14.5,abs(d));
  float reach=dot(uv,riffle.zw)/max(.6,dot(abs(riffle.zw),vec2(1.)));
  float lift=.11+.89*smoothstep(-.55,.97,reach);
  float shift=turn*spread*lift*riffle.y*4.65;
  #ifdef LOOP_SPINE
    shift*=.68;
  #else
    shift*=smoothstep(0.,6.,min(float(gl_InstanceID),flow.x-1.-float(gl_InstanceID)));
  #endif
  return k+shift/(flow.x-1.);
}
`;
