// Weight for the objects laid out on the page: the folder, the card, the
// binder. Each one is tilted by a damped spring rather than a fixed-length
// transition, so it starts slowly, carries on a little and settles, and the
// loose sheets inside trail behind it. The result is a few custom properties.
type Spring = { at: number; speed: number; goal: number };
type Weight = {
  // Names and limits, in degrees, of the tilt around the x and y axes.
  pitch: [name: string, limit: number];
  yaw: [name: string, limit: number];
  // Natural frequency and damping ratio. A heavy object has a low frequency.
  pace: number;
  damping: number;
  // Loose sheets, --swing-0, --swing-1 and so on.
  sheets?: number;
  // Sink a little under a press, --dip from 0 to 1.
  press?: boolean;
  // Phones have no cursor. Let a scrolling page nudge the object instead.
  scroll?: boolean;
};

const spring = (): Spring => ({ at: 0, speed: 0, goal: 0 });
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n));

// Semi-implicit steps of at most 1/120 s, the same result at any frame rate.
export function advance(s: Spring, pace: number, damping: number, dt: number) {
  s.speed += (pace * pace * (s.goal - s.at) - 2 * damping * pace * s.speed) * dt;
  s.at += s.speed * dt;
}

export function weigh(el: HTMLElement, w: Weight) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const tilt = [spring(), spring()];
  const dip = spring();
  const sheets = Array.from({ length: w.sheets ?? 0 }, spring);
  const all = [...tilt, dip, ...sheets];
  let frame = 0, last = 0, seen = false, scrolled = window.scrollY;

  function show() {
    el.style.setProperty(w.pitch[0], tilt[0].at.toFixed(3) + 'deg');
    el.style.setProperty(w.yaw[0], tilt[1].at.toFixed(3) + 'deg');
    el.style.setProperty('--shift-x', (tilt[1].at / w.yaw[1]).toFixed(3));
    el.style.setProperty('--shift-y', (tilt[0].at / w.pitch[1]).toFixed(3));
    if (w.press) el.style.setProperty('--dip', dip.at.toFixed(4));
    sheets.forEach((s, i) => el.style.setProperty('--swing-' + i, s.at.toFixed(3) + 'deg'));
  }
  function clear() {
    for (const name of [w.pitch[0], w.yaw[0], '--dip', '--shift-x', '--shift-y', ...sheets.map((_, i) => '--swing-' + i)]) el.style.removeProperty(name);
  }
  function step(now: number) {
    frame = 0;
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const count = Math.max(1, Math.ceil(dt * 120));
    for (let n = 0; n < count; n++) {
      const h = dt / count;
      for (const s of tilt) advance(s, w.pace, w.damping, h);
      advance(dip, 19, .52, h);
      // A sheet hangs from the pocket and is dragged along by the case.
      sheets.forEach((s, i) => {
        s.goal = clamp(-.075 * tilt[1].speed - .04 * tilt[0].speed, 5);
        advance(s, 11.5 - 1.6 * i, .2 + .035 * i, h);
      });
    }
    if (all.every(s => Math.abs(s.speed) < .02 && Math.abs(s.at - s.goal) < .004)) {
      for (const s of all) { s.at = s.goal; s.speed = 0; }
      if (all.every(s => !s.at)) clear(); else show();
      return;
    }
    show();
    frame = requestAnimationFrame(step);
  }
  function wake() {
    if (frame || still.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
  function lean(event: PointerEvent) {
    if (event.pointerType === 'touch' || still.matches) return;
    const box = el.getBoundingClientRect();
    // A captured drag can travel past the object. It still has its limits.
    tilt[0].goal = clamp(-((event.clientY - box.top) / box.height - .5) * 2, 1) * w.pitch[1];
    tilt[1].goal = clamp(((event.clientX - box.left) / box.width - .5) * 2, 1) * w.yaw[1];
    wake();
  }
  function level() {
    tilt[0].goal = tilt[1].goal = dip.goal = 0;
    wake();
  }
  function push() { dip.goal = 1; wake(); }
  function lift() { dip.goal = 0; wake(); }
  function scroll() {
    const moved = window.scrollY - scrolled;
    scrolled = window.scrollY;
    if (!seen || still.matches || Math.abs(moved) > innerHeight) return;
    tilt[0].speed = clamp(tilt[0].speed + moved * .16, w.pitch[1] * 5);
    tilt[1].speed = clamp(tilt[1].speed - moved * .07, w.yaw[1] * 3);
    wake();
  }
  function stop() {
    if (!still.matches) return;
    cancelAnimationFrame(frame);
    frame = 0;
    for (const s of all) s.at = s.speed = s.goal = 0;
    clear();
  }
  const view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; });
  el.addEventListener('pointermove', lean);
  el.addEventListener('pointerleave', level);
  el.addEventListener('pointercancel', level);
  if (w.press) {
    el.addEventListener('pointerdown', push);
    el.addEventListener('pointerup', lift);
  }
  if (w.scroll) {
    view.observe(el);
    window.addEventListener('scroll', scroll, { passive: true });
  }
  still.addEventListener('change', stop);
  return () => {
    cancelAnimationFrame(frame);
    view.disconnect();
    el.removeEventListener('pointermove', lean);
    el.removeEventListener('pointerleave', level);
    el.removeEventListener('pointercancel', level);
    el.removeEventListener('pointerdown', push);
    el.removeEventListener('pointerup', lift);
    window.removeEventListener('scroll', scroll);
    still.removeEventListener('change', stop);
    clear();
  };
}
