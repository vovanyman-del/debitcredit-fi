import type { Locale } from '../i18n/locale';
import { link } from './lightBox';
import { printSheet } from './print';

// The three layers are the supplier invoice, the bank statement and the
// client's monthly report. Scale is measured in half-heights of the artwork.
// x, y, scale, roll, yaw, inclination, curl, coverage
type Pose = [number,number,number,number,number,number,number,number];
const scenes:Pose[][]=[
  [[0,0,.814,-.151,-.27,.13,.136,1]],
  [[0,0,.871,.045,.086,-.14,.058,1]],
  [[0,0,.848,.122,.28,.036,.089,1]],
  [[-.35,.042,.72,.166,.22,.11,.082,1],[.345,-.035,.737,-.144,-.26,.105,.067,1]],
  [[-.46,.048,.654,.23,.22,.15,.077,1],[.46,.04,.65,-.231,-.2,.1,.074,1],[0,-.021,.808,-.042,-.13,.14,.054,1]],
  [[-.163,.019,.754,.16,.09,.13,.053,1],[.153,.016,.765,-.148,-.08,.1,.055,1],[0,0,.87,.018,.036,.01,.024,1]],
];
function pose(step:number,index:number):Pose {
  return scenes[step][index]??[index===1?.83:-.74,-.32,.56,index===1?-.61:.44,.36,.25,.19,0];
}

const vert=`#version 300 es
layout(location=0) in vec2 point;
uniform vec4 paper;
uniform vec4 fold;
uniform vec2 device;
out vec2 uv;
out vec3 local;
out vec3 facing;
mat2 rot(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
vec3 sheet(float x,float y){
  // Cylindrical bow, with a shallower opposing twist at the unsupported lip.
  float curve=fold.z*(1.12*x*x+.33*y*y+x*y*.54+.32*sin(3.1*x+.66*y));
  curve+=.036*pow(max(0.,x-y-1.),3.);
  vec3 p=vec3(x*(.707-.32*fold.z*fold.z*x*x),y,curve);
  p.yz=rot(fold.y)*p.yz;
  p.xz=rot(fold.x)*p.xz;
  p.xy=rot(paper.w)*p.xy;
  return p*paper.z;
}
void main(){
  uv=point*vec2(.5,-.5)+.5;
  local=sheet(point.x,point.y);
  facing=cross(sheet(point.x+.01,point.y)-local,sheet(point.x,point.y+.01)-local);
  local.xy+=paper.xy;
  float w=1.-local.z*.219;
  gl_Position=vec4(local.xy*device,0.,w);
}`;

const frag=`#version 300 es
precision highp float;
uniform sampler2D face;
uniform vec4 fold;
uniform vec4 casting[2];
uniform vec2 highlight;
in vec2 uv;
in vec3 local;
in vec3 facing;
out vec4 color;
float grain(vec2 q) { return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))))-.5; }
float shadow(vec4 p) {
  vec2 q=local.xy-p.xy-vec2(.042,-.056);
  float ca=cos(p.w),sa=sin(p.w);
  vec2 delta=abs(mat2(ca,-sa,sa,ca)*q)-p.z*vec2(.682,.978);
  // A corner that lifts away from the page below throws a wider penumbra.
  float soft=.055+.10*clamp(.5-q.y/max(p.z,.1)*.5,0.,1.);
  float reach=length(max(delta,0.))+min(max(delta.x,delta.y),0.);
  return 1.-smoothstep(-soft*.4,soft,reach);
}
float box(vec2 center,vec2 extent){
  vec2 d=abs(uv-center)-extent;
  return 1.-smoothstep(.0,.004,max(d.x,d.y));
}
void main(){
  // The same two lamps, stock and gilt as in paperLight.ts.
  vec3 n=normalize(facing);
  vec3 v=normalize(vec3(0.,0.,4.57)-local);
  const vec3 lamp=vec3(-.498,.664,.557763), amber=vec3(.80,-.40,.447);
  const vec3 lampColor=vec3(1.,.87,.70)*3.1;
  float shade=(1.-.74*shadow(casting[0]))*(1.-.66*shadow(casting[1]));
  float foldLine=uv.y+.002*sin(6.*uv.x)-.650;
  float crease=.05*sign(foldLine)*exp(-abs(foldLine)*140.);
  vec3 light=lampColor*max(dot(n,lamp)+crease,0.)*shade;
  light+=vec3(.60,.66,.70)*.36*(.8+.3*n.y)*(.45+.55*shade);
  light+=vec3(1.,.63,.28)*.30*max(dot(n,amber),0.);
  vec3 print=pow(texture(face,uv,-.38).rgb,vec3(2.2));
  vec3 stock=vec3(.86,.835,.785)*(1.+.045*grain(floor(uv*vec2(1511.,1949.))));
  float sheen=pow(max(dot(n,normalize(lamp+v)),0.),26.)*.07*shade;
  vec3 base=stock*print*light+lampColor*sheen;
  float scan=uv.y-highlight.x;
  base*=1.-vec3(.55,.20,.26)*exp(-abs(scan)*48.);
  float mark=box(vec2(.716,.479),vec2(.223,.023));
  base=mix(base,base*vec3(.96,.66,.19),mark*highlight.y);
  vec2 rimSize=fwidth(uv)*1.5;
  vec2 border=min(uv,1.-uv)/max(rimSize,vec2(.0042,.003));
  float foil=1.-smoothstep(.45,1.,min(border.x,border.y));
  vec3 outward=vec3(border.x<border.y?sign(uv.x-.5):0.,border.x<border.y?0.:sign(.5-uv.y),.45);
  vec3 mirror=reflect(-v,normalize(outward+n*.4));
  float gleam=pow(max(dot(mirror,lamp),0.),4.)*2.4*shade+pow(max(dot(mirror,amber),0.),3.)*1.2;
  base=mix(base,vec3(1.,.56,.135)*(.24+.3*uv.y+gleam),foil*.85);
  base*=.74;
  base=base*(2.51*base+.03)/(base*(2.43*base+.59)+.14);
  base=pow(clamp(base,0.,1.),vec3(1./2.2))+.012*grain(gl_FragCoord.xy);
  color=vec4(base*fold.w,fold.w);
}`;

function renderer(canvas:HTMLCanvasElement,locale:Locale) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:false,stencil:false});
  if(!gl)return;
  const program=link(gl,vert,frag);
  gl.useProgram(program);
  const u=(name:string)=>gl.getUniformLocation(program,name);
  const page=u('paper'),fold=u('fold'),device=u('device'),shade=u('casting[0]'),highlight=u('highlight');
  const grid:number[]=[],triangles:number[]=[];
  const rows=42,cols=32;
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
    grid.push(x*2/cols-1,y*2/rows-1);
    const k=y*(cols+1)+x;
    if(x<cols&&y<rows)triangles.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1);
  }
  const pos=gl.createBuffer(),indices=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,pos);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(grid),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const stock=new Map<number,WebGLTexture>();
  const context=gl;
  function paper(id:number){
    const sheet=document.createElement('canvas');
    printSheet(sheet,id===2?2:1,id===0?0:id===3?2:1,locale);
    const texture=context.createTexture()!;
    context.bindTexture(context.TEXTURE_2D,texture);
    context.texImage2D(context.TEXTURE_2D,0,context.RGBA,context.RGBA,context.UNSIGNED_BYTE,sheet);
    for(const axis of [context.TEXTURE_WRAP_S,context.TEXTURE_WRAP_T])context.texParameteri(context.TEXTURE_2D,axis,context.CLAMP_TO_EDGE);
    context.generateMipmap(context.TEXTURE_2D);
    stock.set(id,texture);
    return texture;
  }
  return {
    render(poses:Pose[],step:number,time:number){
      const ratio=canvas.width/canvas.height,fit=Math.min(1,ratio/1.09);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(device,fit/ratio,fit);
      gl.clear(gl.COLOR_BUFFER_BIT);
      poses.forEach(([x,y,size,roll,yaw,pitch,bend,alpha],i)=>{
        if(alpha<.001)return;
        const id=i===0?Number(step>=3):i+1;
        gl.bindTexture(gl.TEXTURE_2D,stock.get(id)??paper(id));
        gl.uniform4f(page,x,y,size,roll);
        gl.uniform4f(fold,yaw,pitch,bend,alpha);
        const shadows=[4,4,0,0,4,4,0,0];
        for(let j=i+1;j<poses.length;j++){
          if(poses[j][7]>.74)shadows.splice((j-i-1)*4,4,...poses[j].slice(0,4));
        }
        gl.uniform4fv(shade,shadows);
        gl.uniform2f(highlight,step===1?1.26*Math.min(time/1.85,1)-.13:-1,step===2?Math.min(time*3,1):0);
        gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
      });
      canvas.dataset.active='true';
    },
    dispose(){
      stock.forEach(t=>gl.deleteTexture(t));
      gl.deleteBuffer(pos);
      gl.deleteBuffer(indices);
      gl.deleteProgram(program);
      delete canvas.dataset.active;
    },
  };
}

export function mountStage(canvas:HTMLCanvasElement,still:HTMLCanvasElement,locale:Locale,first:number) {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let step=first;
  let live:ReturnType<typeof renderer>;
  let frame=0,last=0,time=0;
  let tx=0,ty=0;
  let visible=false;
  const current=[0,1,2].map(i=>[...pose(first,i)] as Pose);
  function paintStill(){
    // Match the projected layout when GPU drawing is unavailable. Reuse
    // the same document sources, including the two matching payment dates.
    const ctx=still.getContext('2d');
    if(!ctx)return;
    const size=920;
    still.width=Math.round(size*1.14);
    still.height=size;
    const sheet=document.createElement('canvas');
    ctx.translate(still.width/2,size/2);
    scenes[step].forEach(([x,y,h,angle],i)=>{
      printSheet(sheet,i===1?2:1,i===2?2:step>=3?1:0,locale);
      ctx.save();
      ctx.translate(x*size/2,-y*size/2);
      ctx.rotate(-angle);
      ctx.scale(h*size/sheet.height,h*size/sheet.height);
      ctx.translate(-sheet.width/2,-sheet.height/2);
      if(i){
        ctx.shadowColor='rgba(28,20,7,.38)';
        ctx.shadowOffsetX=10;
        ctx.shadowOffsetY=16;
        ctx.shadowBlur=22;
      }
      ctx.drawImage(sheet,0,0);
      const light=ctx.createLinearGradient(0,0,sheet.width,sheet.height*.22);
      light.addColorStop(0,'rgba(118,81,39,.2)');
      light.addColorStop(.24,'rgba(254,218,141,.13)');
      light.addColorStop(.84,'rgba(211,162,94,.12)');
      light.addColorStop(1,'rgba(45,34,14,.14)');
      ctx.shadowColor='transparent';
      ctx.fillStyle=light;
      ctx.fillRect(0,0,sheet.width,sheet.height);
      if(step===1||step===2){
        ctx.fillStyle=step===1?'rgba(54,128,112,.18)':'rgba(217,154,47,.27)';
        if(step===1)ctx.fillRect(433,126,287,156);
        else ctx.fillRect(378,499,342,47);
      }
      ctx.restore();
    });
  }
  function draw(now:number){
    frame=0;
    if(!live||!visible||document.hidden)return;
    const dt=Math.min(.066,(now-last)/1000);
    time+=dt;
    last=now;
    let moving=false;
    const poses=current.map((p,i)=>{
      const goal=[...pose(step,i)];
      goal[4]+=tx*.16;
      goal[5]-=ty*.13;
      // Paper that has just been put down flutters, then comes to rest.
      if(!motion.matches){
        const rest=Math.exp(-time*1.05)*Math.min(1,time*5);
        goal[6]+=rest*.055*Math.sin(time*6.1+i*1.7);
        goal[4]+=rest*.030*Math.sin(time*4.3+i*2.1);
        goal[5]+=rest*.022*Math.sin(time*5.2+i);
      }
      const speed=motion.matches?1:1-Math.exp(-dt*(9-i*.93));
      for(let j=0;j<p.length;j++){
        p[j]+=(goal[j]-p[j])*speed;
        if(Math.abs(p[j]-goal[j])>.00065)moving=true;
      }
      return p;
    });
    live.render(poses,step,motion.matches?3:time);
    if(!motion.matches&&(moving||time<4.6||(step===1&&time<1.92)||(step===2&&time<.36)))request();
  }
  function request(){
    if(!frame&&live&&visible&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function resize(){
    const ratio=Math.min(2.2,devicePixelRatio||1);
    canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));
    canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));
    request();
  }
  function settle(){
    tx=ty=0;
    request();
  }
  function hover(e:PointerEvent){
    if(motion.matches||e.pointerType!=='mouse')return;
    const r=canvas.getBoundingClientRect();
    tx=(e.clientX-r.left)/r.width-.5;
    ty=(e.clientY-r.top)/r.height-.5;
    request();
  }
  function lost(e:Event){
    e.preventDefault();
    live?.dispose();
    live=undefined;
    paintStill();
  }
  function start(){
    try{live=renderer(canvas,locale);}catch{live=undefined;}
    if(!live)paintStill();
    resize();
  }
  const watch=new ResizeObserver(resize);
  watch.observe(canvas);
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)request();
  });
  observer.observe(canvas);
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',start);
  canvas.addEventListener('pointermove',hover);
  canvas.addEventListener('pointerleave',settle);
  motion.addEventListener('change',settle);
  document.addEventListener('visibilitychange',request);
  start();
  return {
    set(value:number){
      if(value===step)return;
      step=value;
      time=0;
      if(!live)paintStill();
      request();
    },
    dispose(){
      cancelAnimationFrame(frame);
      watch.disconnect();
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost',lost);
      canvas.removeEventListener('webglcontextrestored',start);
      canvas.removeEventListener('pointermove',hover);
      canvas.removeEventListener('pointerleave',settle);
      motion.removeEventListener('change',settle);
      document.removeEventListener('visibilitychange',request);
      live?.dispose();
    },
  };
}
