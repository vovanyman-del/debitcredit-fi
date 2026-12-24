import { link } from './lightBox';

// The stack is drawn to a multisampled target with a circle of confusion per
// pixel, then resolved through a small round aperture. Colour stays
// premultiplied, so the soft edges sit on whatever the page puts behind them.
const taps=24;

export function lens(gl:WebGL2RenderingContext,aperture:number){
  const program=link(gl,`#version 300 es
    void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}
  `,`#version 300 es
    precision highp float;
    uniform sampler2D scene;
    uniform sampler2D confusion;
    uniform float radius;
    out vec4 color;
    void main(){
      vec2 size=vec2(textureSize(scene,0)), at=gl_FragCoord.xy;
      vec4 centre=texture(scene,at/size);
      float own=texture(confusion,at/size).r*radius;
      bool open=centre.a<.5;
      vec4 sum=open?vec4(0.):centre;
      float total=open?0.:1.;
      float spin=6.2831853*fract(52.982*fract(dot(at,vec2(.06711056,.00583715))));
      for(int i=0;i<${taps};i++){
        float r=sqrt((float(i)+.5)/${taps}.)*radius, a=float(i)*2.3999632+spin;
        vec2 uv=(at+r*vec2(cos(a),sin(a)))/size;
        vec4 c=texture(scene,uv);
        float other=texture(confusion,uv).r*radius/max(c.a,.25);
        if(open){
          // Outside the silhouette, each soft point spreads its own light
          // over its own disc. A sharp edge therefore stays sharp.
          float gain=min(radius*radius/max(other*other,1.),9.);
          sum+=c*smoothstep(r-1.,r+1.,other)*gain;
          total+=1.;
        }else{
          // On paper, a soft neighbour never bleeds over a sharp page.
          float w=smoothstep(r-1.,r+1.,c.a<.25?own:min(own,other));
          sum+=c*w;
          total+=w;
        }
      }
      color=sum/total;
      color/=max(1.,color.a);
      if(open&&color.a<centre.a)color=centre;
    }
  `);
  const samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
  const drawing=gl.createFramebuffer(), resolved=[gl.createFramebuffer(),gl.createFramebuffer()];
  const buffers=[gl.createRenderbuffer(),gl.createRenderbuffer(),gl.createRenderbuffer()];
  const textures=[gl.createTexture(),gl.createTexture()];
  const formats=[gl.RGBA8,gl.R8];
  const attachments=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1];
  const radius=gl.getUniformLocation(program,'radius');
  gl.useProgram(program);
  gl.uniform1i(gl.getUniformLocation(program,'scene'),2);
  gl.uniform1i(gl.getUniformLocation(program,'confusion'),3);
  let width=0,height=0;
  function allocate(){
    if(width===gl.drawingBufferWidth&&height===gl.drawingBufferHeight)return;
    width=gl.drawingBufferWidth;
    height=gl.drawingBufferHeight;
    gl.bindFramebuffer(gl.FRAMEBUFFER,drawing);
    [...formats,gl.DEPTH_COMPONENT24].forEach((format,i)=>{
      gl.bindRenderbuffer(gl.RENDERBUFFER,buffers[i]);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,format,width,height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachments[i]??gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,buffers[i]);
    });
    gl.drawBuffers(attachments);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('lens');
    textures.forEach((texture,i)=>{
      gl.activeTexture(gl.TEXTURE2+i);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,formats[i],width,height,0,i?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,null);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER,resolved[i]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,attachments[i],gl.TEXTURE_2D,texture,0);
      gl.drawBuffers(i?[gl.NONE,attachments[1]]:[attachments[0]]);
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  }
  return {
    begin(){
      allocate();
      gl.bindFramebuffer(gl.FRAMEBUFFER,drawing);
      gl.viewport(0,0,width,height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    },
    end(){
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,drawing);
      resolved.forEach((frame,i)=>{
        gl.readBuffer(attachments[i]);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,frame);
        gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      });
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[...attachments,gl.DEPTH_ATTACHMENT]);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,width,height);
      gl.useProgram(program);
      gl.uniform1f(radius,aperture*Math.min(height,width/1.2));
      gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);
    },
    dispose(){
      [drawing,...resolved].forEach(f=>gl.deleteFramebuffer(f));
      buffers.forEach(b=>gl.deleteRenderbuffer(b));
      textures.forEach(t=>gl.deleteTexture(t));
      gl.deleteProgram(program);
    },
  };
}
