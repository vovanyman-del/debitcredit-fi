// Private, single-participant study. Node 20+, built-in modules only.
// Run from the project: node scripts/first-impression.mjs [--lan]
// The folder dist/ can sit beside this file or one directory above it.
// No files are written by this process. Answers never leave the browser.
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { createReadStream } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import { dirname, extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = dirname(fileURLToPath(import.meta.url));
const root = await realpath(join(folder, 'dist')).catch(() => realpath(join(folder, '..', 'dist')));
await Promise.all(['index.html', 'ru/index.html'].map(p => stat(join(root, p))));
const port = Number(process.env.PORT ?? 5496);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
const lan = process.argv.includes('--lan');
const interfaces = Object.entries(networkInterfaces())
  .filter(([name]) => !/^(utun|awdl|llw|bridge|veth|docker|tun|tap)/.test(name))
  .flatMap(([, entries]) => entries ?? [])
  .filter(t => !t.internal && t.family === 'IPv4' &&
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(t.address));
const host = lan ? interfaces[0]?.address : '127.0.0.1';
if (!host) throw new Error('No private IPv4 address. Connect to Wi-Fi or run without --lan.');
const base = 'http://' + host + ':' + port;

const copy = {
  ru: {
    title: 'Первое впечатление', intro: 'Сейчас вы на 10 секунд увидите одну страницу. Просто посмотрите на неё. Затем мы зададим несколько вопросов.',
    purpose: 'Здесь нет правильных ответов. Можно пропустить любой вопрос или выйти, закрыв вкладку.',
    privacy: 'Не указывайте имён, названий компаний и контактов. После скачивания файла очистите ответы или закройте вкладку.',
    ready: 'Начать', loading: 'Готовим страницу…', failed: 'Не удалось открыть страницу. Проверьте подключение к локальной сети и обновите вкладку.',
    frame: 'Страница для просмотра', answers: 'Что вы заметили?', instruction: 'Ответьте своими словами. Если что-то не запомнилось, так и напишите.',
    items: ['О чём эта страница?', 'Что вам запомнилось?', 'Что вы сделали бы дальше и почему?', 'Что было изображено на первом экране?', 'Что осталось неясным, если такое было?'],
    interrupted: 'Во время просмотра вкладка была скрыта. В файле будет отмечено, что просмотр прервался.',
    tasks: [
      'У вас Oy, 35 документов и две зарплаты в месяц. Сколько будет стоить обслуживание?',
      'Вы хотите задать компании вопрос. Найдите способ это сделать. Остановитесь до ввода данных.',
    ],
    explore: 'Открыть сайт и перейти к заданиям', respond: 'Ответить', task: 'Задание', more: 'Следующее задание',
    prompt: 'Что вы нашли? Как вы это сделали?', again: 'Вернуться на сайт', finish: 'Завершить', thanks: 'Спасибо за ответы',
    final: 'Проверьте текст перед сохранением. Файл останется на вашем устройстве. Сервер не получает ваши ответы.',
    save: 'Скачать ответы · JSON', reset: 'Удалить ответы и начать заново', erase: 'Очистить эту вкладку? Несохранённые ответы будут потеряны.',
    sensitive: 'Пожалуйста, уберите контакты и ссылки из ответа.', blank: 'Без ответа', remove: 'Удалить ответ', skip: 'Завершить без заданий',
  },
  fi: {
    title: 'Ensivaikutelma', intro: 'Näet kohta yhden sivun kymmenen sekunnin ajan. Katso sitä rauhassa. Sen jälkeen kysymme muutaman kysymyksen.',
    purpose: 'Oikeita vastauksia ei ole. Voit jättää kysymyksiä väliin tai keskeyttää sulkemalla välilehden.',
    privacy: 'Älä kirjoita nimiä, yritysten nimiä tai yhteystietoja. Kun olet ladannut tiedoston, tyhjennä vastaukset tai sulje välilehti.',
    ready: 'Aloita', loading: 'Valmistellaan sivua…', failed: 'Sivua ei voitu avata. Tarkista lähiverkkoyhteys ja päivitä välilehti.',
    frame: 'Katseltava sivu', answers: 'Mitä huomasit?', instruction: 'Vastaa omin sanoin. Voit myös kirjoittaa, jos jokin asia ei jäänyt mieleen.',
    items: ['Mistä sivulla oli kyse?', 'Mitä sinulle jäi mieleen?', 'Mitä tekisit seuraavaksi ja miksi?', 'Mitä ensimmäisen näkymän kuvassa oli?', 'Jäikö jokin asia epäselväksi?'],
    interrupted: 'Välilehti oli hetken piilossa. Tiedostoon merkitään, että katselu keskeytyi.',
    tasks: [
      'Sinulla on Oy, jolla on kuukaudessa 35 tositetta ja kaksi palkkalaskelmaa. Mitä palvelu maksaisi?',
      'Haluat kysyä yritykseltä jotakin. Etsi siihen sopiva tapa. Pysähdy ennen tietojen syöttämistä.',
    ],
    explore: 'Avaa sivusto ja aloita tehtävät', respond: 'Vastaa', task: 'Tehtävä', more: 'Seuraava tehtävä',
    prompt: 'Mitä löysit? Miten löysit sen?', again: 'Palaa sivustolle', finish: 'Valmis', thanks: 'Kiitos vastauksistasi',
    final: 'Tarkista teksti ennen tallennusta. Tiedosto jää laitteellesi. Vastauksia ei lähetetä palvelimelle.',
    save: 'Lataa vastaukset · JSON', reset: 'Poista vastaukset ja aloita alusta', erase: 'Tyhjennetäänkö välilehti? Tallentamattomat vastaukset menetetään.',
    sensitive: 'Poista yhteystiedot ja linkit vastauksesta.', blank: 'Ei vastausta', remove: 'Poista vastaus', skip: 'Lopeta ilman tehtäviä',
  },
};

// This runs in the study tab only. The preview has no access to the response
// objects and is removed entirely while the participant recalls the first view.
function study(words) {
  const panel = document.querySelector('main');
  const stage = document.querySelector('#stage');
  const bar = document.querySelector('#task');
  const screen = document.querySelector('#screen');
  let frame, t, lang, showing = false, interrupted = false, timer, download;
  let index = 0;
  const answers = [], attempts = [];
  function add(tag, text, parent = panel, cls = '') {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  }
  function button(text, click, cls = '', parent = panel) {
    const el = add('button', text, parent, cls);
    el.type = 'button';
    el.onclick = click;
    return el;
  }
  function page(title, n) {
    stage.hidden = true;
    stage.inert = true;
    document.body.classList.remove('viewing');
    panel.replaceChildren();
    panel.hidden = false;
    const top = add('div', '', panel, 'top');
    add('span', '0' + n + ' / 04', top, 'index');
    const heading = add('h1', title);
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    window.scrollTo(0, 0);
    return top;
  }
  function embed(ready, fail) {
    const next = document.createElement('iframe');
    frame = next;
    next.title = t.frame;
    next.referrerPolicy = 'no-referrer';
    next.setAttribute('sandbox','allow-scripts allow-same-origin');
    next.src = lang === 'ru' ? '/ru' : '/';
    next.addEventListener('load', async () => {
      if (frame !== next) return;
      const doc = next.contentDocument;
      if (!doc?.querySelector('#root h1')) return fail();
      await doc.fonts.ready;
      if (frame === next) ready();
    }, {once:true});
    next.onerror = fail;
    screen.replaceChildren(next);
  }
  function intro(code) {
    lang = code;
    t = words[lang];
    document.documentElement.lang = lang;
    document.title = t.title;
    const top = page(t.title, 1);
    const languages = add('div', '', top, 'languages');
    for (const [id,label] of [['fi','Suomi'],['ru','Русский']]) {
      const item = button(label, () => { if (lang !== id) intro(id); }, '', languages);
      item.lang = id;
      item.setAttribute('aria-pressed', String(lang === id));
    }
    add('p',t.intro,panel,'lead');
    add('p',t.purpose);
    const start = button(t.loading, begin);
    start.disabled = true;
    add('p',t.privacy,panel,'hint');
    bar.hidden = true;
    stage.hidden = false;
    stage.inert = true;
    stage.className = 'covered';
    embed(() => {
      start.textContent = t.ready;
      start.disabled = false;
    }, () => { start.textContent = t.failed; });
  }
  function reveal() {
    panel.hidden = true;
    stage.className = '';
    stage.hidden = false;
    document.body.classList.add('viewing');
  }
  function begin() {
    if (showing || document.hidden) return;
    showing = true;
    reveal();
    timer = setTimeout(finishExposure, 10000);
  }
  function finishExposure() {
    if (!showing) return;
    showing = false;
    clearTimeout(timer);
    screen.replaceChildren();
    frame = null;
    page(t.answers, 2);
    if (interrupted) add('p',t.interrupted,panel,'hint');
    add('p',t.instruction);
    const fields = t.items.map((q,i) => field(q, i));
    add('p',t.privacy,panel,'hint');
    function next(skip) {
      if (!valid(fields)) return;
      fields.forEach((f,i) => answers.push({question:t.items[i], answer:f.value.trim()}));
      if (skip) review();
      else openTask();
    }
    button(t.explore, () => next(false));
    button(t.skip, () => next(true), 'text');
  }
  document.addEventListener('visibilitychange', () => {
    if (showing && document.hidden) { interrupted = true; finishExposure(); }
  });
  function field(question, i) {
    const label = add('label');
    if (i !== undefined) add('span', '0' + (i+1), label, 'index');
    add('span',question,label);
    const box = add('textarea','',label);
    box.rows = 3;
    box.autocomplete = 'off';
    box.setAttribute('autocorrect','off');
    box.spellcheck = false;
    return box;
  }
  function valid(fields) {
    for (const f of fields) {
      f.setCustomValidity(/@|https?:\/\/|www\.|(?:\+?\d[ ().-]*){7}/i.test(f.value) ? t.sensitive : '');
      f.oninput = () => f.setCustomValidity('');
      if (!f.reportValidity()) return false;
    }
    return true;
  }
  function openTask() {
    bar.replaceChildren();
    bar.hidden = false;
    const label = add('div','',bar);
    add('small',t.task+' '+(index+1)+' / '+t.tasks.length,label);
    add('span',t.tasks[index],label);
    const go = button(t.loading, response, '', bar);
    go.disabled = true;
    stage.inert = false;
    reveal();
    embed(() => { go.textContent = t.respond; go.disabled = false; }, () => {
      go.textContent = t.respond;
      go.disabled = false;
      add('p',t.failed,label);
    });
  }
  function response() {
    page(t.task+' '+(index+1)+' / '+t.tasks.length,3);
    add('p',t.tasks[index],panel,'lead');
    const box = field(t.prompt);
    box.value = attempts[index]?.answer ?? '';
    const record = () => { attempts[index] = {task:t.tasks[index],question:t.prompt,answer:box.value.trim()}; };
    button(index+1 === t.tasks.length ? t.finish : t.more, () => {
      if (!valid([box])) return;
      record();
      screen.replaceChildren();
      frame = null;
      index++;
      if (index === t.tasks.length) review();
      else openTask();
    });
    button(t.again, () => { record(); stage.inert = false; reveal(); }, 'text');
  }
  function review() {
    page(t.thanks,4);
    add('p',t.final);
    const rows = [...answers,...attempts];
    const fields = rows.map(r => {
      const box = field(r.task ?? r.question);
      box.value = r.answer;
      box.placeholder = t.blank;
      // The tasks reveal the nature of the business. Keep the original recall
      // intact once those prompts have been shown. Deletion is always possible.
      box.readOnly = true;
      if (r.answer) {
        const remove = button(t.remove, () => {
          box.value = r.answer = '';
          remove.remove();
          if (download) URL.revokeObjectURL(download);
        }, 'text remove');
      }
      return box;
    });
    add('p',t.privacy,panel,'hint');
    button(t.save, () => {
      if (!valid(fields)) return;
      rows.forEach((r,i) => { r.answer = fields[i].value.trim(); });
      const payload = {language:lang, exposureSeconds:10, interrupted, answers, tasks:attempts};
      if (download) URL.revokeObjectURL(download);
      download = URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
      const link = add('a');
      link.download = 'first-impression-'+lang+'.json';
      link.href = download;
      link.click();
      link.remove();
    });
    button(t.reset, () => {
      if (!confirm(t.erase)) return;
      if (download) URL.revokeObjectURL(download);
      answers.length = attempts.length = index = 0;
      interrupted = false;
      intro(lang);
    }, 'text');
  }
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  intro(navigator.language?.startsWith('ru') ? 'ru' : 'fi');
}

const html = `<!doctype html>
<html lang="fi"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ensivaikutelma</title>
<link rel="icon" href="data:,">
<style>
@font-face{font-family:Inter;src:url('/fonts/inter-cyrillic.woff2');font-weight:400 800;unicode-range:U+0400-045F,U+0490-0491,U+2116}
@font-face{font-family:Inter;src:url('/fonts/inter-latin.woff2');font-weight:400 800;unicode-range:U+0000-00FF,U+2000-206F}
*{box-sizing:border-box}
[hidden]{display:none!important}
:root{color:#1b201d;background:#f7f6f1;font:16px/1.55 Inter,system-ui,sans-serif;--line:#29271d30;--copper:#904324}
body{margin:0}
main{width:min(88%,42rem);margin:auto;padding:clamp(1.5rem,5vh,4rem) 0 5rem}
.top,.languages{display:flex;align-items:center;justify-content:space-between}
.top{border-bottom:1px solid var(--line);padding-bottom:1rem}
.index{color:var(--copper);font-size:.77rem;letter-spacing:.1em;font-weight:600}
h1{font:400 clamp(2.6rem,8vw,4.8rem)/1.07 Georgia,serif;letter-spacing:-.048em;margin:clamp(2rem,7vh,4.5rem) 0 1.4rem;overflow-wrap:anywhere}
h1:focus{outline:none}
p{margin:1rem 0;color:#52534d}
.lead{font-size:clamp(1.1rem,3vw,1.35rem);color:inherit;letter-spacing:-.024em}
button{color:white;background:#1b201d;border:0;border-radius:4rem;padding:1rem 1.45rem;font:550 1rem/1.35 Inter,system-ui,sans-serif;cursor:pointer}
button:disabled{opacity:.63;cursor:default}
main>button.remove{width:auto;margin:0;padding:.65rem .5rem;min-height:44px;font-size:.81rem}
button:not(:disabled):hover{background:#904324}
main>button{margin-top:1.2rem}
.text,.languages button{background:none;color:var(--copper);font-size:.93rem}
.languages button{padding:.68rem .88rem;min-height:44px}
.languages button[aria-pressed=true]{color:white;background:#1b201d}
.text:hover,.languages button:hover{color:white}
.hint{font-size:.86rem;line-height:1.55;margin-top:1.75rem;border-top:1px solid var(--line);padding-top:1.2rem}
label{display:block;font-weight:520;margin:1.55rem 0 0}
label .index{margin-right:.9rem}
textarea{display:block;margin:.65rem 0 0;width:100%;font:400 1rem/1.5 Inter,system-ui,sans-serif;padding:.88rem 1rem;border:1px solid #cac6ba;border-radius:.28rem;resize:vertical;background:#fff;color:inherit}
:is(button,textarea):focus-visible{outline:2px solid var(--copper);outline-offset:3px}
#stage{position:fixed;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr);background:#fff}
#stage.covered{visibility:hidden;pointer-events:none}
#screen{grid-row:2;min-height:0}
iframe{display:block;width:100%;height:100%;border:0}
.viewing{overflow:hidden}
#task{display:flex;align-items:center;justify-content:space-between;gap:.8rem;background:#f7f6f1;padding:.8rem max(4%,1rem);font-size:clamp(.84rem,1.65vw,1rem);line-height:1.4;max-height:40dvh;overflow:auto}
#task small{display:block;color:var(--copper);margin-bottom:.22rem}
#task button{padding:.75rem 1rem;font-size:.87rem;flex:none;max-width:37%;min-height:44px}
@media(max-width:480px){main>button{width:100%}.text{margin-top:.45rem}}
</style></head>
<body><main></main><div id="stage" hidden><div id="task" hidden></div><div id="screen"></div></div>
<script>(${study.toString()})(${JSON.stringify(copy)})</script></body></html>`;

// Only the response in this local preview is modified. Disable outgoing links,
// file input and enquiries before the app starts. Leave navigation and the
// pricing calculator functional. No visitor data is sent to this server.
function preview() {
  const block = event => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  document.addEventListener('submit',block,true);
  document.addEventListener('drop',block,true);
  document.addEventListener('dragover',block,true);
  document.addEventListener('click',event => {
    const link = event.target.closest('a');
    if (event.target.closest('input[type=file],#contact-form input,#contact-form textarea,#contact-form button') ||
      (link && (link.origin !== location.origin || link.target || link.hasAttribute('download')))) block(event);
  },true);
  function lock() {
    for (const el of document.querySelectorAll('#contact-form input,#contact-form textarea,#contact-form select,#contact-form button,input[type=file]')) {
      el.disabled = true;
      el.autocomplete = 'off';
    }
    for (const a of document.querySelectorAll('a[href]')) {
      if (a.origin !== location.origin || a.target || a.hasAttribute('download')) {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled','true');
      }
    }
  }
  new MutationObserver(lock).observe(document.documentElement,{childList:true,subtree:true});
}

const types = {
  '.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript',
  '.css':'text/css','.json':'application/json','.webp':'image/webp','.jpeg':'image/jpeg',
  '.jpg':'image/jpeg','.png':'image/png','.avif':'image/avif','.svg':'image/svg+xml',
  '.ico':'image/x-icon','.woff2':'font/woff2','.mp4':'video/mp4',
};
async function serve(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',[
    "default-src 'none'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'",
    "font-src 'self'", "media-src 'self'", "img-src 'self' data: blob:", "worker-src 'self' blob:",
    "connect-src 'none'", "frame-src 'self'", "frame-ancestors 'self'", "form-action 'none'", "base-uri 'none'",
  ].join('; '));
  const stop = code => res.writeHead(code).end();
  if (!['GET','HEAD'].includes(req.method)) return stop(405);
  const path = decodeURIComponent(new URL(req.url,base).pathname);
  if (path.includes('\0') || path.includes('\\') || path.startsWith('/api/')) return stop(404);
  function send(text) {
    res.setHeader('Content-Type',types['.html']);
    res.setHeader('Content-Length',Buffer.byteLength(text));
    res.end(req.method === 'HEAD' ? undefined : text);
  }
  if (path === '/study') return send(html);
  if (path === '/_vercel/insights/script.js') return stop(204);
  const ext = extname(path);
  const candidate = join(root,path,ext ? '' : 'index.html');
  if (!candidate.startsWith(root+sep)) return stop(404);
  const file = await realpath(candidate);
  if (!file.startsWith(root+sep)) return stop(404);
  const type = extname(file);
  if (!Object.hasOwn(types,type)) return stop(404);
  const info = await stat(file);
  if (!info.isFile()) return stop(404);
  if (type === '.html') {
    const page = (await readFile(file,'utf8'))
      .replace('<html ','<html data-preview ')
      .replace('<head>','<head><script>('+preview.toString()+')()</script>')
      .replace(/<script[^>]*>window\.va\s*=[^<]*<\/script>/g,'')
      .replace(/<script[^>]*src="\/_vercel\/insights\/script\.js"[^>]*><\/script>/g,'');
    return send(page);
  }
  res.setHeader('Content-Type',types[type]);
  let start=0, end=info.size-1;
  if (type === '.mp4') {
    res.setHeader('Accept-Ranges','bytes');
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      start=Number(range[1]);
      if (range[2]) end=Math.min(end,Number(range[2]));
      if (start>end) return stop(416);
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+info.size);
      res.statusCode=206;
    }
  }
  res.setHeader('Content-Length',end-start+1);
  if (req.method === 'HEAD' || !info.size) return res.end();
  const stream=createReadStream(file,{start,end});
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
}
createServer((req,res)=>serve(req,res).catch(()=>{
  if (res.headersSent) res.destroy();
  else res.writeHead(404).end();
})).listen(port,host,()=>{
  console.log('Private study  '+base+'/study');
  console.log('Stop  Ctrl+C');
});
