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
    uniform float level;
    uniform float dither;
    out vec4 color;
    void main(){
      vec2 size=vec2(textureSize(scene,0)), at=gl_FragCoord.xy;
      vec4 centre=textureLod(scene,at/size,0.);
      float own=textureLod(confusion,at/size,0.).r*radius;
      bool open=centre.a<.5;
      float least=own;
      vec3 near=vec3(0.);
      float solid=centre.a;
      for(int i=0;i<4;i++){
        vec2 uv=(at+vec2(i<2?float(i)*2.-1.:0.,i<2?0.:float(i)*2.-5.))/size;
        vec4 c=textureLod(scene,uv,0.);
        near+=c.rgb*.25;
        solid=min(solid,c.a);
        least=min(least,textureLod(confusion,uv,0.).r*radius);
      }
      // The rim of a sharp page in front of a soft stack was resolved already.
      bool rim=solid>.99&&least<.5&&own<radius*.62&&own>.5;
      if(rim)own=0.;
      // Wide discs read a half-size copy, which hides the grain of the taps.
      float detail=own>2.5?1.:0.;
      vec4 sum=open?vec4(0.):centre;
      float total=open?0.:1.;
      float spin=6.2831853*fract(52.982*fract(dot(at,vec2(.06711056,.00583715))));
      for(int i=0;i<${taps};i++){
        float r=sqrt((float(i)+.5)/${taps}.)*radius, a=float(i)*2.3999632+spin;
        vec2 uv=(at+r*vec2(cos(a),sin(a)))/size;
        vec4 c=textureLod(scene,uv,detail);
        float other=textureLod(confusion,uv,0.).r*radius/max(c.a,.25);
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
      if(!open&&!rim&&own<1.&&solid>.99){
        // Print in focus keeps its bite after the multisample resolve. Paper
        // grain and penumbrae are below the threshold and stay smooth.
        vec3 bite=color.rgb-near;
        color.rgb=clamp(color.rgb+bite*.42*(1.-own)*smoothstep(.03,.12,abs(bite.g)),0.,1.);
      }
      if(color.a<.996){
        // The piece stands a little way in front of a wall. The lamp is high
        // on the left, so its shadow falls to the lower right, and widens.
        float shade=0.;
        for(int i=0;i<10;i++){
          float r=sqrt((float(i)+.5)/10.), a=float(i)*2.3999632+(dither>0.?spin*.15:0.);
          vec2 uv=(at+size.y*(vec2(-.075,.10)+r*.075*vec2(cos(a),sin(a))))/size;
          shade+=textureLod(scene,uv,level).a;
        }
        shade=.62*smoothstep(0.,1.,shade*.1);
        if(dither==0.)shade=floor(shade*64.+.5)/64.;
        color.a+=(1.-color.a)*(shade+dither*spin/6.2831853);
      }
    }
  `);
  const samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
  const drawing=gl.createFramebuffer(), resolved=[gl.createFramebuffer(),gl.createFramebuffer()];
  const buffers=[gl.createRenderbuffer(),gl.createRenderbuffer(),gl.createRenderbuffer()];
  const textures=[gl.createTexture(),gl.createTexture()];
  const formats=[gl.RGBA8,gl.R8];
  const attachments=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1];
  const radius=gl.getUniformLocation(program,'radius');
  const level=gl.getUniformLocation(program,'level');
  const dither=gl.getUniformLocation(program,'dither');
  let noise=.03;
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
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER,resolved[i]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,attachments[i],gl.TEXTURE_2D,texture,0);
      gl.drawBuffers(i?[gl.NONE,attachments[1]]:[attachments[0]]);
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  }
  return {
    // A saved picture has lossless alpha, where noise would double its size.
    clean(){noise=0;},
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
      gl.uniform1f(dither,noise);
      gl.uniform1f(level,Math.max(0,Math.log2(height/40)));
      gl.activeTexture(gl.TEXTURE2);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE0);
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
