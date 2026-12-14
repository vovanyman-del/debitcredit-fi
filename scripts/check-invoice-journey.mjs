// Run against scripts/static-serve.mjs. No files or forms leave the preview.
import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';

const origin=process.env.HOST||'http://127.0.0.1:'+(process.env.PORT||4173);
const modes=process.argv.includes('--both')?['chromium','webkit']:['chromium'];
for(const engine of modes) {
  const b=engine==='webkit'?await webkit.launch({executablePath:process.env.WEBKIT_PATH}):await chromium.launch({
    ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
    args:process.argv.includes('--fallback')?['--disable-webgl']:[],
  });
  const errors=[];
  try {
    for(const prefix of ['/ru','','/en','/uk','/et']) {
      const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',hasTouch:true});
      p.setDefaultTimeout(16000);
      p.on('pageerror',err=>errors.push(err.message));
      await p.route('**/*',r=>r.request().url().startsWith(origin+'/')&&r.request().method()==='GET'?r.continue():r.abort());
      await p.goto(origin+prefix+'#invoice',{waitUntil:'domcontentloaded'});
      await p.locator('.invoice-story').waitFor();
      await p.evaluate(()=>document.fonts.ready);
      const steps=p.locator('.invoice-steps button');
      const active=async i=>assert.equal(await steps.nth(i).getAttribute('aria-current'),'step');
      const checkSize=async()=>assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),true);
      assert.equal(await steps.count(),6);
      await p.waitForFunction(()=>document.querySelector('.invoice-art [data-active]')||document.querySelector('.invoice-still').height>500);
      for(const [width,height] of [[320,568],[390,844],[768,1024],[1440,900]]){
        await p.setViewportSize({width,height});
        for(const i of [0,1,2,3,4,5]){
          const item=steps.nth(i);
          if(width<760)await item.tap();else await item.click();
          await active(i);
          await checkSize();
          const text=await p.locator('.invoice-text [aria-hidden=false]').innerText();
          assert(text.length>30);
          assert((await p.locator('.invoice-status').textContent()).includes('148'));
        }
      }
      // WebKit does not transfer keyboard focus to a button on mouse click.
      await steps.last().focus();
      await p.keyboard.press('Home');
      await active(0);
      await p.keyboard.press('ArrowRight');
      await active(1);
      await p.keyboard.press('End');
      await active(5);
      await p.locator('.invoice-actions a').click();
      await p.locator('#tour').waitFor();
      await p.waitForFunction(()=>Math.abs(document.querySelector('#tour').getBoundingClientRect().top-document.querySelector('.masthead').getBoundingClientRect().height)<4);
      await p.emulateMedia({reducedMotion:'no-preference'});
      await p.goto(origin+prefix+'#vladimir',{waitUntil:'domcontentloaded'});
      await p.locator('.profile img').evaluate(img=>img.decode());
      await p.waitForFunction(()=>Math.abs(document.querySelector('#vladimir').getBoundingClientRect().top)<180);
      await p.goto(origin+prefix+'#invoice');
      await p.locator('.invoice-scene header a').click();
      await p.waitForFunction(()=>Math.abs(document.querySelector('#price').getBoundingClientRect().top-document.querySelector('.masthead').getBoundingClientRect().height)<4);
      console.log(engine,prefix||'fi','4 widths × 6 chapters, keyboard, portrait, tour, calculator passed');
      await p.close();
    }
    assert.deepEqual(errors,[]);
  } finally {await b.close();}
}
