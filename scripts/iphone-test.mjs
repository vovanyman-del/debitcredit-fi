// Private mobile measurement copy. Node 20+, built-in modules only.
// node scripts/iphone-test.mjs [--out EMPTY_DIRECTORY] [--serve | --lan]
// No flags: prepare the temporary copy and exit. Never deploy this folder.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { cp, mkdtemp, mkdir, readdir, readFile, realpath, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { networkInterfaces, tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({options:{
  out:{type:'string'}, serve:{type:'boolean'}, lan:{type:'boolean'},
}});
const here = dirname(fileURLToPath(import.meta.url));
const source = await realpath(join(here,'dist')).catch(() => realpath(join(here,'..','dist')));
const homes = ['index.html','ru/index.html'];
const originals = await Promise.all(homes.map(file=>readFile(join(source,file),'utf8')));
if (originals.some(page => !page.includes('<head>') || page.includes('dc-mobile-measure'))) {
  throw new Error('Expected the clean production build in dist/.');
}

// Executed only in the two copied homepage documents with ?mobile-test=1.
// Keep the UI out of the measured interval. No tracking or analytics endpoint.
function mobileMeasurement() {
  const fi = document.documentElement.lang === 'fi';
  const label = (ru, finnish) => fi ? finnish : ru;
  const initialPath = location.pathname;
  let hidden = document.hidden;
  const visibility = () => { if(document.hidden) hidden = true; };
  document.addEventListener('visibilitychange',visibility);
  const supported = window.PerformanceObserver?.supportedEntryTypes ?? [];
  const listeners = [];
  let lcp = null, fcp = null, fid = null, longestInteraction = null;
  let cls = null, start = 0, last = 0, score = 0;
  function observe(type, record, options = {}) {
    if (!supported.includes(type)) return false;
    try {
      const observer = new PerformanceObserver(list=>list.getEntries().forEach(record));
      observer.observe({type,buffered:true,...options});
      listeners.push(() => {
        observer.takeRecords().forEach(record);
        observer.disconnect();
      });
      return true;
    } catch { return false; }
  }
  observe('paint',entry=>{if (entry.name === 'first-contentful-paint') fcp=entry.startTime;});
  observe('largest-contentful-paint',entry=>{lcp=entry.startTime;});
  if (observe('layout-shift',entry=>{
    if (entry.hadRecentInput) return;
    if (!score || entry.startTime-last>=1000 || entry.startTime-start>=5000) {
      start=entry.startTime;
      score=0;
    }
    last=entry.startTime;
    score+=entry.value;
    cls=Math.max(cls,score);
  })) cls=0;
  observe('first-input',entry=>{fid=Math.max(0,entry.processingStart-entry.startTime);});
  observe('event',entry=>{
    if (entry.interactionId && entry.duration>=16) longestInteraction=Math.max(longestInteraction,entry.duration);
  },{durationThreshold:16});
  performance.setResourceTimingBufferSize?.(1500);
  setTimeout(report, Math.max(0,11000-performance.now()));

  function report() {
    listeners.forEach(stop=>stop());
    document.removeEventListener('visibilitychange',visibility);
    const viewport = {width:innerWidth,height:innerHeight,dpr:Number(devicePixelRatio.toFixed(3))};
    const entries = type=>performance.getEntriesByType(type);
    const nav = entries('navigation')[0];
    const resources = entries('resource');
    const sum = (rows,key)=>rows.length && rows.every(r=>Number.isFinite(r[key]))
      ? rows.reduce((total,row)=>total+row[key],0) : null;
    const groups = {};
    for (const entry of resources) {
      const kind=entry.initiatorType || 'other';
      groups[kind]=(groups[kind] || 0)+1;
    }
    const round = value=>Number.isFinite(value)? Math.round(value) : null;
    const ua = navigator.userAgent;
    const device = ['iPhone','iPad','Android','Macintosh','Windows'].find(name=>ua.includes(name)) ?? 'Other';
    const browser = ua.match(/(?:CriOS|Chrome|FxiOS|Firefox|Version)\/[\d.]+/)?.[0] ?? null;
    const data = {
      language:fi?'fi':'ru', device, browser, viewport,
      sampleMs:round(performance.now()),hidden, changedPage:location.pathname!==initialPath,
      ttfbMs:round(nav?.responseStart||null), loadMs:round(nav?.loadEventEnd||null),
      fcpMs:round(fcp ?? entries('paint').find(e=>e.name==='first-contentful-paint')?.startTime),
      lcpMs:round(lcp), cls:cls===null ? null : Number(cls.toFixed(5)),
      firstInputDelayMs:round(fid), longestObservedInteractionMs:round(longestInteraction),
      supported:supported.filter(s=>['paint','largest-contentful-paint','layout-shift','event','first-input'].includes(s)),
      resources:{count:resources.length, initiators:groups,
        transferBytes:sum(resources,'transferSize'), encodedBodyBytes:sum(resources,'encodedBodySize'),
        decodedBodyBytes:sum(resources,'decodedBodySize')},
    };
    const host = document.createElement('div');
    host.id='dc-mobile-measure';
    const shadow=host.attachShadow({mode:'open'});
    document.body.append(host);
    const add=(tag,text,parent=shadow)=>{
      const node=document.createElement(tag);
      if(text) node.textContent=text;
      parent.append(node);
      return node;
    };
    add('style',`
      :host{font:15px/1.45 Inter,system-ui,sans-serif;color:#20221f}
      *{box-sizing:border-box}
      dialog{color:inherit;width:min(93vw,35rem);max-width:100%;max-height:94dvh;background:#f7f6f1;
        overflow:auto;padding:1.35rem;border:0;border-radius:12px;overscroll-behavior:contain}
      dialog::backdrop{background:#1217129c}
      h2{font:400 2rem/1.1 Georgia,serif;letter-spacing:-.04em;margin:0}
      p{font-size:.87rem;color:#50524b}
      div{display:flex;justify-content:space-between;align-items:center;gap:.65rem;flex-wrap:wrap}
      dl{margin:1rem 0}dl div{padding:.32rem 0;border-bottom:1px solid #2222}
      dt{max-width:72%}dd{margin:0;font-variant-numeric:tabular-nums;font-weight:600}
      label{display:block;margin:.56rem 0}
      input,select,textarea{display:block;font:inherit;font-size:16px;width:100%;background:white;color:inherit;
        border:1px solid #3334;border-radius:4px;padding:.65rem;margin-top:.25rem}
      button{font:inherit;color:white;background:#20251f;border:0;border-radius:3rem;padding:.74rem 1rem;cursor:pointer}
      button:last-child{background:#8c4426}button:disabled{opacity:.42}
      #open{position:fixed;right:.8rem;bottom:2rem;z-index:2147483647}
      h2:focus{outline:none}
      @media(max-width:500px){
        dialog{padding:1rem}
        dl,p{margin:.65rem 0}
        dl div{padding:.24rem 0}
        p{font-size:.825rem}
        button{font-size:.82rem;padding:.7rem;min-height:44px}
        div{gap:.35rem}
      }
      [hidden]{display:none}
    `);
    const modal=add('dialog');
    const reopen=add('button',label('Результаты','Tulokset'));
    reopen.id='open';
    reopen.hidden=true;
    reopen.onclick=()=>{reopen.hidden=true;modal.showModal();};
    modal.onclose=()=>{reopen.hidden=false;};
    const title=add('h2',label('Замер загрузки','Latausmittaus'),modal);
    title.tabIndex=-1;
    title.autofocus=true;
    add('p',[device,browser,viewport.width+' × '+viewport.height,'DPR '+viewport.dpr,(data.sampleMs/1000).toFixed(1)+' s'].filter(Boolean).join(' · '),modal);
    if(data.hidden||data.changedPage) add('strong',label('Замер прерван. Перезагрузите главную и оставьте её открытой.', 'Mittaus keskeytyi. Lataa etusivu uudelleen ja pidä se näkyvissä.'),modal);
    const list=add('dl','',modal);
    const row=(name,value,unit='')=>{
      const line=add('div','',list);
      add('dt',name,line);
      add('dd',value==null?'—':value+unit,line);
    };
    row('TTFB',data.ttfbMs,' ms');
    row('FCP',data.fcpMs,' ms');
    row('LCP',data.lcpMs,' ms');
    row('CLS',data.cls);
    row(label('Задержка первого ввода','Ensimmäisen syötön viive'),data.firstInputDelayMs,' ms');
    row(label('Самый долгий отклик ≥ 16 мс','Pisin havaittu vaste ≥ 16 ms'),data.longestObservedInteractionMs,' ms');
    row(label('Загрузка страницы','Sivun lataus'),data.loadMs,' ms');
    row(label('Загружено ресурсов','Ladatut resurssit'),data.resources.count);
    row(label('Передано ресурсов','Siirretty data'),data.resources.transferBytes==null?null:Math.round(data.resources.transferBytes/1024),' KiB');
    add('p',label('Прочерк означает, что браузер не сообщил значение или не было подходящего события. Самый долгий отклик не равен INP.',
      'Viiva tarkoittaa, ettei selain antanut arvoa tai sopivaa tapahtumaa ollut. Pisin havaittu vaste ei ole INP.'),modal);
    const model=add('input','',add('label',label('Модель устройства','Laitteen malli'),modal));
    model.placeholder='iPhone 15 Pro';
    model.autocomplete='off';
    model.maxLength=60;
    const network=add('select','',add('label',label('Выберите тип сети вручную','Valitse verkkotyyppi käsin'),modal));
    for (const value of ['', 'Wi-Fi','4G','5G','Ethernet',label('Другая','Muu')]) {
      add('option',value||label('Выбрать сеть','Valitse verkko'),network).value=value;
    }
    add('p',label('Тест локальной копии. Укажите фактическую сеть без названия точки доступа. Результат останется на устройстве.',
      'Paikallisen kopion mittaus. Valitse käytetty verkko antamatta sen nimeä. Tulos jää laitteellesi.'),modal);
    const actions=add('div','',modal);
    const copy=add('button',label('Скопировать','Kopioi'),actions);
    const save=add('button',label('Скачать','Lataa'),actions);
    const close=add('button',label('Закрыть','Sulje'),actions);
    close.onclick=()=>modal.close();
    const status=add('p','',modal);
    status.role='status';
    const fallback=add('textarea','',modal);
    fallback.readOnly=true;
    fallback.hidden=true;
    function change(){
      copy.disabled=save.disabled=!network.value;
      status.textContent='';
      fallback.hidden=true;
    }
    model.oninput=network.onchange=change;
    change();
    const text=()=>JSON.stringify({...data,model:model.value.trim()||null,network:network.value},null,2);
    copy.onclick=async()=>{
      try {await navigator.clipboard.writeText(text());}
      catch {
        fallback.hidden=false;
        fallback.value=text();
        fallback.focus();
        fallback.select();
        let copied=false;
        try {copied=document.execCommand('copy');} catch { /* use the selected text */ }
        if (!copied) {
          status.textContent=label('Скопируйте выделенный текст вручную.','Kopioi valittu teksti käsin.');
          return;
        }
        fallback.hidden=true;
      }
      status.textContent=label('Скопировано','Kopioitu');
    };
    save.onclick=()=>{
      const link=add('a','',modal);
      link.download='mobile-test-'+data.language+'.json';
      link.href=URL.createObjectURL(new Blob([text()],{type:'application/json'}));
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
    modal.showModal();
  }
}

async function makeCopy() {
  if (values.out === '') throw new Error('Pass an empty output folder.');
  const location = values.out ? resolve(values.out) : await mkdtemp(join(tmpdir(),'dc-mobile-'));
  // Check real parent directories before creating anything inside the build.
  let parent=location;
  while (!await stat(parent).catch(()=>false)) parent=dirname(parent);
  const resolved=await realpath(parent);
  if (resolved===source || resolved.startsWith(source+sep)) throw new Error('Choose a directory outside dist.');
  await mkdir(location,{recursive:true});
  const target=await realpath(location);
  if ((await readdir(target)).length) throw new Error('Output folder must be empty.');
  // Node 26 also applies errorOnExist to the already-created root directory.
  for (const name of await readdir(source)) {
    if (name.endsWith('.zip')) continue;
    await cp(join(source,name),join(target,name),{recursive:true,errorOnExist:true,force:false,filter: async path=>{
      if ((await realpath(path))!==path) throw new Error('Linked files are not allowed in a private copy.');
      return true;
    }});
  }
  const script='<script id="dc-mobile-measure-script">if(new URLSearchParams(location.search).get("mobile-test")==="1")('+
    mobileMeasurement.toString()+')()</script>';
  for (const [i,file] of homes.entries()) {
    const viewportTag=/<meta name="viewport"[^>]*>/;
    if (!viewportTag.test(originals[i])) throw new Error('Expected the homepage viewport tag.');
    await writeFile(join(target,file),originals[i].replace(viewportTag,tag=>tag+script));
  }
  return target;
}

const root=await makeCopy();
console.log('Private test copy:',root);
if(values.serve || values.lan) {
  const host=values.lan ? Object.entries(networkInterfaces())
    .filter(([name])=>!/^(utun|awdl|llw|bridge|veth|docker|tun|tap)/.test(name))
    .flatMap(([,rows])=>rows??[])
    .find(row=>!row.internal && row.family==='IPv4' &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(row.address))?.address : '127.0.0.1';
  if(!host) throw new Error('No private IPv4 address. Connect to Wi-Fi or use --serve.');
  const port=Number(process.env.PORT??5497);
  const base='http://'+host+':'+port;
  const types={
    '.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript',
    '.css':'text/css','.json':'application/json','.webp':'image/webp','.jpeg':'image/jpeg',
    '.jpg':'image/jpeg','.png':'image/png','.avif':'image/avif','.svg':'image/svg+xml',
    '.ico':'image/x-icon','.woff2':'font/woff2','.mp4':'video/mp4',
  };
  async function serve(req,res) {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Robots-Tag','noindex, nofollow');
    res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; form-action 'none'; base-uri 'none'");
    const stop=code=>res.writeHead(code).end();
    if (!['GET','HEAD'].includes(req.method)) return stop(405);
    const path=decodeURIComponent(new URL(req.url,base).pathname);
    if(path==='/_vercel/insights/script.js') return stop(204);
    const candidate=join(root,path,extname(path)?'':'index.html');
    if (!candidate.startsWith(root+sep)) return stop(404);
    const file=await realpath(candidate);
    if (!file.startsWith(root+sep) || !Object.hasOwn(types,extname(file))) return stop(404);
    const info=await stat(file);
    if (!info.isFile()) return stop(404);
    res.setHeader('Content-Type',types[extname(file)]);
    let start=0,end=info.size-1;
    if (extname(file)==='.mp4') {
      res.setHeader('Accept-Ranges','bytes');
      const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      if(range) {
        start=Number(range[1]);
        if(range[2]) end=Math.min(end,Number(range[2]));
        if(start>end) return stop(416);
        res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+info.size);
        res.statusCode=206;
      }
    }
    res.setHeader('Content-Length',end-start+1);
    if(req.method==='HEAD'||!info.size) return res.end();
    const stream=createReadStream(file,{start,end});
    stream.on('error',()=>res.destroy());
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  }
  createServer((req,res)=>serve(req,res).catch(()=>{
    if(res.headersSent) res.destroy();
    else res.writeHead(404).end();
  })).listen(port,host,()=>{
    console.log('FI',base+'/?mobile-test=1');
    console.log('RU',base+'/ru?mobile-test=1');
    console.log('Keep the homepage open for 11 seconds. Stop with Ctrl+C.');
  });
}
