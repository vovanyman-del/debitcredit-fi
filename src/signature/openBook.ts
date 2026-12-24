import { kinds } from './stationery';

// The book of documents that lies open on the first desk. scripts/desk/home.py photographs
// it while its leaves fall from right to left: `steps` pictures for every leaf, and after
// all six documents the first picture comes round again, so it can be thumbed for ever.
const steps = 10, count = steps * kinds;
const picture = (index: number, small: boolean) => '/images/desk/home/' + (small ? 's' : '') + index + '.webp';
const wrap = (value: number, size: number) => ((value % size) + size) % size;
const faceOf = (leaf: number) => wrap(Math.round(leaf), kinds);
// The fan of standing leaves begins at the gutter, a slanted line across the picture.
const gutter = (y: number) => .44 + (1 - y) * .22;

export type Book = ReturnType<typeof mountBook>;

export function mountBook(canvas: HTMLCanvasElement, hold: HTMLElement, state: (available: boolean, playing: boolean) => void,
  choose: (kind: number) => void, open: () => void) {
  const stage = canvas.closest('.folio-hero') as HTMLElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width:760px), (max-aspect-ratio:1/1)').matches;
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const stride = small ? 2 : 1;
  const ctx = canvas.getContext('2d')!;
  const pictures = new Map<number, HTMLImageElement>();
  let running = !calm.matches, ready = false, loading = false, ended = false, visible = false, touched = false;
  let painted = false;  // until then the still underneath shows the first document
  // Where the book is open, counted in leaves; where it is going; how far the next leaf leans.
  let leaf = 0, goal = 0, speed = 0, lean = 0;
  let kind = 0, phase = -1, frame = 0, last = 0, over = false, tapped = false;
  let thumb: number | null = null;
  let drag: { id: number; x: number; base: number; travel: number } | null = null;

  async function fetchPicture(index: number) {
    if (pictures.has(index)) return;
    const image = new Image();
    image.src = picture(index, small);
    await image.decode();
    pictures.set(index, image);
  }
  function paint(image: HTMLImageElement, alpha = 1) {
    painted = true;
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }
  // Turning leaves are stored smaller than the open pages; the canvas always keeps the page size.
  function fit({ naturalWidth: width, naturalHeight: height }: HTMLImageElement) {
    if (canvas.width !== width) { canvas.width = width; canvas.height = height; }
  }
  function draw() {
    const at = wrap(leaf, kinds) * steps;
    canvas.dataset.leaf = leaf.toFixed(2);
    if (!ready || Math.abs(leaf - Math.round(leaf)) < .001) {
      const rest = faceOf(leaf) * steps, image = pictures.get(rest);
      if (image) { fit(image); paint(image); }
      else if (rest || painted) fetchPicture(rest).then(() => { if (!ended) draw(); }, () => {});
      return;
    }
    const low = Math.floor(at / stride) * stride, rest = (at - low) / stride;
    fit(pictures.get(0)!); // the first frame shown may already be a leaf in mid-turn
    paint(pictures.get(low)!);
    // A short dissolve reads as the blur of a moving page.
    const next = Math.min(1, Math.max(0, (rest - .2) / .6));
    if (next) paint(pictures.get((low + stride) % count)!, next);
  }
  function run() {
    if (!frame && !ended && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    frame = 0;
    const dt = Math.min(.034, (now - (last || now)) / 1000 || .016);
    last = now;
    const target = goal + (phase < 0 && !drag ? lean : 0);
    if (!running || !ready) { leaf = Math.round(goal); speed = 0; }
    else if (drag) { leaf += (target - leaf) * (1 - Math.exp(-dt * 26)); speed = 0; }
    else {
      speed += ((target - leaf) * 58 - speed * 14.4) * dt;
      speed = Math.max(-7.5, Math.min(7.5, speed));
      leaf += speed * dt;
      if (Math.abs(target - leaf) < .002 && Math.abs(speed) < .02) { leaf = target; speed = 0; }
    }
    draw();
    if (leaf !== target && running && ready) run();
    else last = 0;
  }
  function announce() {
    const next = faceOf(goal);
    if (next !== kind) { kind = next; choose(next); }
  }
  function rotate(amount: number) {
    touched = true;
    goal = Math.round(goal) + amount;
    announce();
    run();
  }
  function goTo(next: number) {
    const from = Math.round(goal), ahead = wrap(next - from, kinds);
    goal = from + (ahead > kinds / 2 ? ahead - kinds : ahead);
  }
  function show(step: number, next: number) {
    if (step >= 0 || next !== kind) touched = true;
    phase = step;
    kind = next;
    lean = 0;
    goTo(next);
    run();
  }
  function play(on: boolean) {
    running = on;
    lean = 0;
    goal = Math.round(goal);
    state(ready, on);
    run();
  }
  async function load() {
    if (loading || ended || saving || calm.matches) return;
    loading = true;
    try {
      await Promise.all(Array.from({ length: count / stride }, (_, i) => fetchPicture(i * stride)));
    } catch { loading = false; return; }
    if (ended || calm.matches) return;
    ready = true;
    state(true, running);
    // The reader finds the book in motion: all six documents run past once.
    if (running && !touched && visible && stage.getBoundingClientRect().top > -200) leaf = goal - kinds;
    run();
  }

  function place(event: PointerEvent | MouseEvent) {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.x) / box.width, (event.clientY - box.y) / box.height] as const;
  }
  function move(event: PointerEvent) {
    if (drag) {
      if (drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      drag.travel = Math.max(drag.travel, Math.abs(dx));
      goal = drag.base - dx / leafWidth();
      if (drag.travel >= 6) announce();
      run();
      return;
    }
    if (event.pointerType === 'touch' || phase >= 0 || !running || !ready) return;
    // The cursor thumbs the standing leaves: they follow it over, one after another.
    const [x, y] = place(event);
    over = true;
    if (x < gutter(y)) { thumb = null; lean = 0; run(); return; }
    thumb ??= x;
    const pushed = (thumb - x) / .13;
    if (Math.abs(pushed) >= 1) {
      thumb = x;
      rotate(Math.sign(pushed));
      lean = 0;
    } else lean = Math.max(-.1, .07 + pushed * .3);
    run();
  }
  const leafWidth = () => Math.max(96, Math.min(280, canvas.clientWidth * .32));
  function leave() {
    over = false;
    thumb = null;
    lean = 0;
    run();
  }
  function down(event: PointerEvent) {
    if (phase >= 0 || drag || !event.isPrimary || event.button !== 0) return;
    tapped = false;
    lean = 0;
    touched = true;
    load();
    drag = { id: event.pointerId, x: event.clientX, base: goal, travel: 0 };
    hold.setPointerCapture(event.pointerId);
  }
  function up(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const { x, base, travel } = drag, dx = event.clientX - x;
    drag = null;
    thumb = null;
    goal = Math.round(goal);
    if (event.type === 'pointerup' && Math.abs(dx) > 32 && goal === Math.round(base)) goal -= Math.sign(dx);
    announce();
    // The story opens on click: WebKit would send a late click to whatever a pointerup put there.
    tapped = event.type === 'pointerup' && travel < 6;
    run();
  }
  function click() {
    if (!tapped || phase >= 0) return;
    tapped = false;
    open();
  }
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return;
    if (!loading) window.setTimeout(load, 900);
    run();
  });
  // Left alone, the book turns a leaf now and then.
  const idle = window.setInterval(() => {
    if (!ready || !running || !visible || over || drag || phase >= 0 || document.hidden || stage.matches(':focus-within')) return;
    goal = Math.round(goal) + 1;
    announce();
    run();
  }, 5200);
  function preference() {
    running = !calm.matches;
    if (running) load();
    state(ready && running, running);
    run();
  }
  view.observe(stage);
  stage.addEventListener('pointerenter', load, { once: true });
  hold.addEventListener('pointermove', move);
  hold.addEventListener('pointerleave', leave);
  hold.addEventListener('pointerdown', down);
  hold.addEventListener('click', click);
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) hold.addEventListener(name, up);
  document.addEventListener('visibilitychange', run);
  calm.addEventListener('change', preference);
  return {
    rotate, play, show,
    stop() {
      ended = true;
      cancelAnimationFrame(frame);
      clearInterval(idle);
      view.disconnect();
      stage.removeEventListener('pointerenter', load);
      hold.removeEventListener('pointermove', move);
      hold.removeEventListener('pointerleave', leave);
      hold.removeEventListener('pointerdown', down);
      hold.removeEventListener('click', click);
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) hold.removeEventListener(name, up);
      document.removeEventListener('visibilitychange', run);
      calm.removeEventListener('change', preference);
    },
  };
}
