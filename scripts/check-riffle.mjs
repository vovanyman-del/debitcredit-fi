// Run after npm run preview. Add --both for a second pass in WebKit.
import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';

const browsers=process.argv.includes('--both')?['chrome','webkit']:[process.argv.includes('--webkit')?'webkit':'chrome'];
const host=process.env.HOST||'http://127.0.0.1:'+(process.env.PORT||4173);
function capture(selector) {
  const impl=WebGL2RenderingContext.prototype;
  const {getUniformLocation,uniform4f,drawElementsInstanced}=impl;
  const tagged=new WeakSet(), stamp=new WeakMap(), rolls=new WeakSet(), scenes=new WeakSet();
  window.maxRoll=0;
  window.trace=[];
  impl.getUniformLocation=function(program,key) {
    const loc=getUniformLocation.call(this,program,key);
    if(key==='riffle' && loc)tagged.add(loc);
    if(key==='roll' && loc)rolls.add(loc);
    if(key==='focal' && loc)scenes.add(program);
    return loc;
  };
  impl.uniform4f=function(loc,x,y,z,w) {
    if(tagged.has(loc))stamp.set(this,[x,y,z,w]);
    if(rolls.has(loc)&&this.canvas.matches(selector))window.maxRoll=Math.max(window.maxRoll,y);
    return uniform4f.call(this,loc,x,y,z,w);
  };
  impl.drawElementsInstanced=function(...args) {
    const result=drawElementsInstanced.apply(this,args);
    // The visible pass is the one with a focal distance. It is resolved through lens.ts.
    if(this.canvas.matches(selector)&&scenes.has(this.getParameter(this.CURRENT_PROGRAM))) {
      window.trace.push({p:stamp.get(this)||null,t:performance.now()});
    }
    return result;
  };
}
async function run(browser,engine,home) {
  const selector=home?'.folio-art canvas.scene':'.page-sky .sculpture canvas';
  const base=home?'/ru':'/ru/palvelut';
  const page=await browser.newPage({viewport:{width:1152,height:720},reducedMotion:'no-preference',deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(15000);
  await page.addInitScript(capture,selector);
  await page.goto(host+base,{waitUntil:'domcontentloaded',timeout:35000});
  const canvas=page.locator(selector).first();
  await page.locator(selector+'[data-rendered="true"]').first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  const box=await canvas.boundingBox();
  const point=(x,y)=>[box.x+x*box.width,box.y+y*box.height].map(Math.round);
  const left=point(home?.639:.395,.51),right=point(home?.873:.79,.39),center=point(home?.76:.571,.49);
  for(const [x,y] of [left,right,center])assert(await canvas.evaluate((el,[x,y])=>document.elementFromPoint(x,y)===el,[x,y]),'Target blocked at '+[x,y]);
  const stat=async()=>page.evaluate(()=>{
    let all=window.trace,values=all.filter(a=>a.p).map(a=>a.p);
    const low=Math.min(...values.map(p=>p[0])),high=Math.max(...values.map(p=>p[0]));
    return {frames:all.length,count:values.length,xspan:values.length?high-low:0,max:Math.max(0,...values.map(p=>p[1])),last:values.at(-1),valid:values.every(p=>p.every(Number.isFinite)&&p[1]>=-.001&&p[1]<=1.001)};
  });
  const reset=()=>page.evaluate(()=>{window.trace=[]});
  const move=(pos,steps=1)=>page.mouse.move(...pos,{steps});
  const settle=async(label)=>{
    try {
      await page.waitForFunction(()=>window.trace.length>=3&&window.trace.at(-1).p?.[1]<.011,null,{timeout:8500,polling:70});
    } catch {assert.fail(label+' did not settle: '+JSON.stringify(await stat()))}
    await page.waitForTimeout(135);
    const res=await stat();
    assert(res.valid);
    assert(res.last?.[1]<.02,label+' resumed: '+JSON.stringify(res));
    return res;
  };
  const requireRiffle=async(label)=>{
    try {await page.waitForFunction(()=>window.trace.some(a=>a.p?.[1]>.02),null,{timeout:2600,polling:60});}
    catch {assert.fail(label+' did not lift pages: '+JSON.stringify(await stat()));}
    await page.waitForTimeout(170);
    const res=await stat();
    assert(res.valid);
    assert(res.count>0&&res.max>.02,label+' no amplitude');
    return res;
  };
  const id=engine+' '+base;
  await move([45,145]);await page.waitForTimeout(100);
  const before=await stat();
  assert(before.frames>0,id+' missing draw calls');
  assert(before.count>0&&before.max<.01,id+' missing uniform or false trigger '+JSON.stringify(before));
  await reset();await move(left);
  const entry=await requireRiffle('entry');
  await settle('entry');
  await reset();await move(right,11);
  const sweep=await requireRiffle('sweep');
  await move(left,9);
  const reverse=await requireRiffle('reverse');
  const stop=await settle('stop');
  console.log(id,'riffle observed',
    JSON.stringify({entry:entry.max,move:sweep.max,reverse:reverse.max,span:reverse.xspan,settle:stop.last?.[1]}));
  await reset();await move(center,6);await requireRiffle('second pass');await move([55,200]);
  await settle('leave');
  assert.equal(await page.evaluate(()=>window.maxRoll),0,'Hover must keep the original silhouette');
  assert.equal(await page.locator('.paper-story').count(),0,'Hover must not open the document');
  if(home) {
    await reset();await move(center,4);await requireRiffle('before click');
    await page.mouse.click(...center);
    await page.locator('.folio-hero[data-step="0"] .paper-story').waitFor();
    await settle('click');
    await page.locator('.inspect-print').click();
    await page.locator('dialog.print-view[open] .proof').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('dialog.print-view').waitFor({state:'hidden'});
    await page.locator('.close-story').click();
    await page.locator('.folio-hero[data-step="-1"]').waitFor();
  }
  await move([39,155]);
  const pause=page.locator(home?'.play-state':'.page-sky .sculpture-pause').first();
  const state=await pause.getAttribute('aria-label');
  await pause.click();
  await page.waitForFunction(([selector,state])=>document.querySelector(selector)?.getAttribute('aria-label')!==state,[home?'.play-state':'.page-sky .sculpture-pause',state]);
  await page.waitForTimeout(1150);
  await reset();await move(left,3);await move(right,8);await page.waitForTimeout(370);
  const paused=await stat();
  assert(paused.max<.01,'paused '+JSON.stringify(paused));
  assert.deepEqual(errors,[]);
  console.log(id,'leave / '+(home?'open / zoom / return / ':'')+'pause OK');
  await page.close();
}
(async()=>{
  for(const engine of browsers) {
    const browser=engine==='chrome'?await chromium.launch({channel:'chrome'}):await webkit.launch({executablePath:process.env.WEBKIT_PATH||undefined});
    try{
      if(!process.argv.includes('--inside'))await run(browser,engine,true);
      if(!process.argv.includes('--home'))await run(browser,engine,false);
    }finally{await browser.close()}
  }
})().catch(err=>{console.error(err);process.exitCode=1});
