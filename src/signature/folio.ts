export function sheets(n: number) {
  const vertices: number[] = [];
  const indices: number[] = [];
  function panel(nx:number, ny:number, point:(x:number,y:number)=>number[]) {
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
      const index=vertices.length/4;
      vertices.push(...point(2*i/nx-1,2*j/ny-1));
      if(i && j) indices.push(index-nx-2,index-1,index,index,index-nx-1,index-nx-2);
    }
  }
  for(const s of [-1,1]){
    panel(n,n,(x,y)=>[x,y,s,0]);
    panel(n,1,(y,z)=>[s,y,z,1]);
    panel(n,1,(x,z)=>[x,s,z,2]);
  }
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};
}
