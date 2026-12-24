import { leafCount } from './paperStock';
import type { Riffle } from './riffle';
import { paperPick } from './paperPick';
import { sheets } from './folio';
import { ledgerVertex } from './ledgerShader';
import { ledgerFragment } from './paperLight';
import { kinds, printFace, printHeads } from './stationery';
import { closedSpine, sculptures, vertexFor, type Shape } from './sculptures';
import { depthPass, link } from './lightBox';
import { lens } from './lens';

export const printScale=1.5;

export function createDocuments(canvas:HTMLCanvasElement, shape?:Shape) {
  const layers=shape?sculptures[shape].count:leafCount;
  const loop=shape?closedSpine(shape):false;
  const vertex=shape?vertexFor(shape):ledgerVertex;
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
  if(!gl) return;
  const program=link(gl,vertex,ledgerFragment);
  const small=canvas.clientWidth<=760;
  const shadow=depthPass(gl,vertex,small?1024:1536);
  const glass=lens(gl,shape?.009:.0085);
  gl.useProgram(program);
  // Distance in focus, falloff on either side, and the depth of field.
  gl.uniform3f(gl.getUniformLocation(program,'focal'),shape?.92:.95,shape?4.5:4.2,shape?.3:.35);
  gl.uniform1i(gl.getUniformLocation(program,'depthAtlas'),1);
  gl.uniform1f(gl.getUniformLocation(program,'texel'),shadow.ready?1/shadow.resolution:0);
  gl.enable(gl.DEPTH_TEST);
  const {vertices,indices}=sheets(small?24:shape?30:36);
  const vbo=gl.createBuffer(),ibo=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  const pick=paperPick(gl,vertex);
  const [hit,...passes]=[pick.program,shadow.program,program].map(shader=>{
    const location=(name:string)=>gl.getUniformLocation(shader,name);
    return {shader,riffle:location('riffle'),sway:location('sway'),view:location('view'),flow:location('flow'),roll:location('roll'),fx:location('fx'),reveal:location('reveal'),drawn:location('drawn')};
  });
  const texture=gl.createTexture();
  const target=gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(target,texture);
  gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const af=gl.getExtension('EXT_texture_filter_anisotropic');
  if(af)gl.texParameterf(target,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  const scale=small ? 1 : shape ? 1.25 : printScale;
  const w=Math.round(768*scale),h=Math.round(1088*scale);
  const art=document.createElement('canvas'),thumb=document.createElement('canvas');
  thumb.width=w;thumb.height=h;
  const upload=(sheet:HTMLCanvasElement,index:number)=>{
    const resize=sheet.width!==w||sheet.height!==h;
    if(resize)thumb.getContext('2d')!.drawImage(sheet,0,0,w,h);
    gl.texSubImage3D(target,0,0,0,index,w,h,1,gl.RGBA,gl.UNSIGNED_BYTE,resize?thumb:sheet);
  };
  gl.texStorage3D(target,1+Math.floor(Math.log2(h)),gl.RGBA8,w,h,kinds+(shape?2:3));
  for(let i=0;i<kinds;i++){
    printFace(art,i,0,scale);
    upload(art,i);
  }
  // The sheet being read, on the cover only, then two layers of printed heads.
  for(const row of [0,1]){
    printHeads(art,scale,row*3);
    upload(art,kinds+row+(shape?0:1));
  }
  gl.generateMipmap(target);
  let drawn=0;
  let aim=()=>{};
  return {
    lift(leaf:number){drawn=leaf;},
    still(){glass.clean();},
    // The leaf under a point of the last frame, as it was parted by the cursor.
    at(u:number,v:number){
      return pick.sample(u,v,aim)[0]-1;
    },
    print(sheet:HTMLCanvasElement) {
      upload(sheet,kinds);
      gl.generateMipmap(target);
    },
    render(time=0,x=0,y=0,page=0,scroll=0,pull=0,turn=0,portrait=false,kind=0,phase=-1,scan=0,flip=0,light=0,brush?:Riffle) {
      const sway=brush?.sway.pose;
      const swing=[sway?.[0]??0,sway?.[1]??0];
      brush?.sample((u,v)=>pick.sample(u,v,()=>{
        gl.useProgram(hit.shader);
        gl.uniform2f(hit.sway,swing[0],swing[1]);
        gl.uniform4f(hit.view,canvas.width/canvas.height,time,x,y);
        gl.uniform4f(hit.flow,layers,page,scroll,portrait?1:0);
        gl.uniform4f(hit.roll,turn,light,shape?-1:kind,phase);
        gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,layers);
      }),layers,loop);
      const riffle=brush?.pose;
      const parted=riffle?[...riffle]:[0,0,0,0];
      aim=()=>{
        gl.useProgram(hit.shader);
        gl.uniform2f(hit.sway,swing[0],swing[1]);
        gl.uniform4f(hit.view,canvas.width/canvas.height,time,x,y);
        gl.uniform4f(hit.flow,layers,page,scroll,portrait?1:0);
        gl.uniform4f(hit.roll,turn,light,shape?-1:kind,phase);
        gl.uniform4f(hit.riffle,parted[0],parted[1],parted[2],parted[3]);
        gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,layers);
        // Riffling itself is always sampled against the unbent stack.
        gl.uniform4f(hit.riffle,0,0,0,0);
      };
      for(const pass of passes){
        const depth=pass.shader===shadow.program;
        if(depth&&!shadow.ready)continue;
        if(depth)shadow.begin();
        else glass.begin();
        gl.useProgram(pass.shader);
        gl.uniform4f(pass.view,canvas.width/canvas.height,time,x,y);
        gl.uniform2f(pass.sway,swing[0],swing[1]);
        gl.uniform1f(pass.reveal,pull);
        gl.uniform1f(pass.drawn,drawn);
        if(riffle)gl.uniform4f(pass.riffle,riffle[0],riffle[1],riffle[2],riffle[3]);
        gl.uniform4f(pass.flow,layers,page,scroll,portrait?1:0);
        gl.uniform4f(pass.roll,turn,light,shape?-1:kind,phase);
        gl.uniform2f(pass.fx,scan,flip);
        gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,layers);
        if(depth)shadow.end();
        else glass.end();
      }
      if(!canvas.dataset.rendered) canvas.dataset.rendered='true';
    },
    dispose(){
      pick.dispose();
      shadow.dispose();
      glass.dispose();
      gl.deleteTexture(texture);
      gl.deleteBuffer(vbo);gl.deleteBuffer(ibo);gl.deleteProgram(program);
    }
  };
}
