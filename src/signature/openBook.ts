import { kinds } from './stationery';
import { bindLeaves, type Leaves } from './leaves';

// The book of documents that lies open on the first desk. The desk and the light come from
// scripts/desk/home.py, the leaves are drawn by leaves.ts; after all six documents the first
// one comes round again, so it can be thumbed for ever.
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
  let leaves: Leaves | null = null;
  let running = !calm.matches, ready = false, loading = false, ended = false, visible = false, touched = false;
  // Where the book is open, counted in leaves; where it is going; how far the next leaf leans.
  let leaf = 0, goal = 0, speed = 0, loose = 1;
  // A computer without a graphics card draws moving leaves coarser and is not kept busy.
  let detail = 1, slow = 0, weary = false;
  let kind = 0, phase = -1, frame = 0, last = 0, over = false, tapped = false;
  // Where the cursor took hold of the leaves, and at which one.
  let thumb: { x: number; at: number } | null = null, still = 0;
  let drag: { id: number; x: number; base: number; travel: number } | null = null;

  function draw() {
    canvas.dataset.leaf = leaf.toFixed(2);
    leaves?.(leaf, loose, leaf === goal && loose === 1 ? 1 : detail);
  }
  function run() {
    if (!frame && !ended && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    frame = 0;
    const wait = last ? now - last : 0, dt = Math.min(.2, wait / 1000 || .016);
    slow += ((wait > 42 ? 1 : 0) - slow) * .15;
    if (slow > .6) { weary = detail === .5; detail = Math.max(.5, detail * .7); slow = 0; }
    last = now;
    const target = goal, from = leaf;
    if (!running || !ready) { leaf = Math.round(goal); speed = 0; }
    else if (drag) { leaf += (target - leaf) * (1 - Math.exp(-dt * 26)); speed = 0; }
    else {
      const steps = Math.ceil(dt / .02), step = dt / steps, limit = thumb ? 16 : 7.5;
      for (let i = 0; i < steps; i++) {
        speed += ((target - leaf) * 58 - speed * 14.4) * step;
        speed = Math.max(-limit, Math.min(limit, speed));
        leaf += speed * step;
      }
      if (Math.abs(target - leaf) < .002 && Math.abs(speed) < .02) { leaf = target; speed = 0; }
    }
    // The faster the book is thumbed, the more leaves are in the air together.
    const pace = running && !calm.matches ? Math.abs(leaf - from) / dt : 0;
    loose += (1 + Math.min(4, pace * .42) - loose) * (1 - Math.exp(-dt * 9));
    if (loose < 1.004) loose = 1;
    draw();
    if ((leaf !== target || loose !== 1) && running && ready) run();
    else last = 0;
  }
  function announce() {
    const next = faceOf(goal);
    if (next !== kind) { kind = next; choose(next); }
  }
  function rotate(amount: number) {
    touched = true;
    release();
    goal = Math.round(goal) + amount;
    announce();
    load();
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
    release();
    goTo(next);
    if (goal) load();
    run();
  }
  function play(on: boolean) {
    running = on;
    release();
    goal = Math.round(goal);
    state(ready, on);
    run();
  }
  async function load() {
    if (loading || ended) return;
    loading = true;
    try { leaves = await bindLeaves(canvas, small); } catch { leaves = null; }
    if (ended || !leaves) return;
    ready = true;
    canvas.dataset.ready = '';
    state(!calm.matches, running);
    // The reader finds the book in motion: all six documents run past once.
    if (running && !touched && visible && stage.getBoundingClientRect().top > -200) leaf = goal - kinds;
    draw();
    run();
  }
  // Without the graphics card the photograph underneath stays, showing the first document.
  function lost() {
    ready = false;
    leaves = null;
    delete canvas.dataset.ready;
    state(false, false);
  }

  function place(event: PointerEvent | MouseEvent) {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.x) / box.width, (event.clientY - box.y) / box.height] as const;
  }
  function settle() {
    clearTimeout(still);
    goal = Math.round(goal);
    announce();
    run();
  }
  function release() {
    clearTimeout(still);
    thumb = null;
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
    // The cursor runs over the standing leaves and they follow it, forwards and back again.
    // When it stops, the leaf in the air lies down.
    const [x, y] = place(event);
    over = true;
    if (x < gutter(y) - (thumb ? .22 : 0)) { if (thumb) settle(); release(); return; }
    thumb ??= { x, at: Math.round(goal) };
    if (Math.abs(thumb.x - x) < .012 && goal === thumb.at) return;
    touched = true;
    goal = thumb.at + (thumb.x - x) / .055;
    clearTimeout(still);
    still = window.setTimeout(() => { settle(); thumb = thumb && { x, at: goal }; }, 260);
    run();
  }
  const leafWidth = () => Math.max(96, Math.min(280, canvas.clientWidth * .32));
  function leave() {
    over = false;
    if (thumb) settle();
    release();
  }
  function down(event: PointerEvent) {
    if (phase >= 0 || drag || !event.isPrimary || event.button !== 0) return;
    tapped = false;
    if (thumb) settle();
    release();
    touched = true;
    load();
    drag = { id: event.pointerId, x: event.clientX, base: goal, travel: 0 };
    hold.setPointerCapture(event.pointerId);
  }
  function up(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const { x, base, travel } = drag, dx = event.clientX - x;
    drag = null;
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
    if (!loading && !saving && !calm.matches) window.setTimeout(load, 900);
    run();
  });
  // Left alone, the book turns a leaf now and then.
  const idle = window.setInterval(() => {
    if (!ready || !running || weary || !visible || over || drag || phase >= 0 || document.hidden || stage.matches(':focus-within')) return;
    goal = Math.round(goal) + 1;
    announce();
    run();
  }, 5200);
  function preference() {
    running = !calm.matches;
    if (running && !saving) load();
    state(ready && running, running);
    run();
  }
  const eager = () => { if (!saving && !calm.matches) load(); };
  const sizes = new ResizeObserver(() => { if (ready) draw(); });
  sizes.observe(canvas);
  view.observe(stage);
  stage.addEventListener('pointerenter', eager, { once: true });
  canvas.addEventListener('webglcontextlost', lost);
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
      clearTimeout(still);
      view.disconnect();
      sizes.disconnect();
      stage.removeEventListener('pointerenter', eager);
      canvas.removeEventListener('webglcontextlost', lost);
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
