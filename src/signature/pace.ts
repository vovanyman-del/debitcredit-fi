// Lower the resolution of a scene, never its frame rate, on a slow GPU. A
// browser that is capped at 30 frames (battery saver) does not get faster with
// fewer pixels, so the first step is undone there and the full size stays.
export class Pace {
  scale=1;
  private last=0;
  private mean=16;
  private frames=0;
  private before=0;
  private fixed=false;

  // Call on every animation frame. Returns true when the size has changed.
  tick(now:number){
    const gap=now-this.last;
    this.last=now;
    if(this.fixed||gap>400||gap<=0)return false;
    this.mean+=(gap-this.mean)*.08;
    if(++this.frames<40)return false;
    if(this.before&&this.mean>this.before*.9){
      this.scale=Math.min(1,this.scale/.84);
      this.fixed=true;
      return true;
    }
    if(this.mean<26||this.scale<.62){
      this.fixed=this.scale<.62;
      this.before=0;
      this.frames=20;
      return false;
    }
    this.before=this.mean;
    this.scale*=.84;
    this.frames=0;
    return true;
  }
}
