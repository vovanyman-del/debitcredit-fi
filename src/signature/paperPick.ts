import { link } from './lightBox';

// A tiny depth-tested crop of the same view. Each pixel identifies the front
// leaf and local paper coordinates, including when a ring crosses itself.
export function paperPick(gl:WebGL2RenderingContext,vertex:string){
  const program=link(gl,vertex.replace('void main()', 'void compose()')+`
    out vec3 hit;
    void main(){
      compose();
      hit=vec3((float(gl_InstanceID)+1.)/255.,shape.xy*.5+.5);
    }
  `,`#version 300 es
    precision highp float;
    in vec3 hit;
    out vec4 color;
    void main(){color=vec4(hit,1.);}
  `);
  const size=9, mid=4;
  const frame=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
  function attach(format:number,where:number){
    const rb=gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
    gl.renderbufferStorage(gl.RENDERBUFFER,format,size,size);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,where,gl.RENDERBUFFER,rb);
    return rb;
  }
  const id=attach(gl.RGBA8,gl.COLOR_ATTACHMENT0);
  const depth=attach(gl.DEPTH_COMPONENT16,gl.DEPTH_ATTACHMENT);
  const ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  const pixels=new Uint8Array(size*size*4);
  const distance=(i:number)=>(i%size-mid)**2+(Math.floor(i/size)-mid)**2;
  const order=Array.from({length:size*size},(_,i)=>i).sort((a,b)=>distance(a)-distance(b));
  return {
    program,
    sample(x:number,y:number,draw:()=>void){
      if(!ready)return pixels;
      const width=Math.round(gl.drawingBufferWidth/2),height=Math.round(gl.drawingBufferHeight/2);
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      gl.viewport(mid-Math.floor(x*width),mid-Math.floor((1-y)*height),width,height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      draw();
      gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      const n=order.find(i=>pixels[4*i]!==0)??0;
      return pixels.subarray(4*n,4*n+3);
    },
    dispose(){
      gl.deleteRenderbuffer(id);
      gl.deleteRenderbuffer(depth);
      gl.deleteFramebuffer(frame);
      gl.deleteProgram(program);
    },
  };
}
