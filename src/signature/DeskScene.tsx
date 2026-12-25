import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useI18n } from '../i18n/context';
import { leafCopy } from './leafCopy';
import PrintDialog from './PrintDialog';
import { deskScenes, liftFrames, type Desk } from './deskScenes';
import './desk.css';

type Point = readonly [number, number];

// A real button over a sheet that lies in perspective on the desk.
function outline(at: readonly Point[]): CSSProperties {
  const xs = at.map(p => p[0]), ys = at.map(p => p[1]);
  const left = Math.min(...xs), top = Math.min(...ys);
  const width = Math.max(...xs) - left, height = Math.max(...ys) - top;
  return {
    left: left + '%', top: top + '%', width: width + '%', height: height + '%',
    clipPath: 'polygon(' + at.map(([x, y]) =>
      ((x - left) / width * 100).toFixed(2) + '% ' + ((y - top) / height * 100).toFixed(2) + '%').join(',') + ')',
  };
}

// The frames are feathered into the still, except where they end with the picture.
function feather([left, top, right, bottom]: readonly [number, number, number, number]) {
  const fade = (to: string, start: boolean, end: boolean) =>
    `linear-gradient(${to},${start ? 'transparent' : '#000'},#000 5%,#000 95%,${end ? 'transparent' : '#000'})`;
  return fade('to right', left > 0, right < 1) + ',' + fade('to bottom', top > 0, bottom < 1);
}

// The spines of the books carry titles, so that desk is photographed once in every language.
const still = (scene: Desk, locale: string, size = '') =>
  '/images/desk/' + scene + (scene === 'books' ? '-' + locale : '') + size + '.webp';

// A photographed desk. The picture is a still, so nothing is drawn until the
// reader reaches for a document; then its corner rises through rendered frames.
export default function DeskScene({ scene, lazy }: { scene: Desk; lazy?: boolean }) {
  const { locale } = useI18n();
  const labels = leafCopy[locale];
  const { region, spots } = deskScenes[scene];
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lift = useRef<(up: boolean) => void>(() => {});
  const opening = useRef(0);
  const [kind, setKind] = useState(0);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const section = host.current!.parentElement!;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let frames: HTMLImageElement[] = [], loading = false, ended = false;
    let goal = 0, at = 0, speed = 0, frame = 0, last = 0, idle = 0;

    function draw() {
      const el = canvas.current;
      if (!el) return;
      const ctx = el.getContext('2d')!;
      const top = frames[frames.length - 1];
      if (el.width !== top.naturalWidth) { el.width = top.naturalWidth; el.height = top.naturalHeight; }
      const step = Math.min(1, Math.max(0, at)) * frames.length, low = Math.floor(step), rest = step - low;
      ctx.clearRect(0, 0, el.width, el.height);
      if (low) ctx.drawImage(frames[low - 1], 0, 0, el.width, el.height);
      if (rest > .004 && low < frames.length) {
        ctx.globalAlpha = rest;
        ctx.drawImage(frames[low], 0, 0, el.width, el.height);
        ctx.globalAlpha = 1;
      }
      el.dataset.lift = at.toFixed(2);
    }
    function tick(now: number) {
      frame = 0;
      const dt = Math.min(.032, (now - (last || now)) / 1000 || .016);
      last = now;
      // Paper is light: quick to follow the hand, then slowed by the air.
      speed += ((goal - at) * 95 - speed * 17) * dt;
      at += speed * dt;
      if (Math.abs(goal - at) < .002 && Math.abs(speed) < .01) { at = goal; speed = 0; last = 0; }
      draw();
      if (at !== goal) run();
    }
    function run() { if (!frame && !ended && frames.length) frame = requestAnimationFrame(tick); }
    async function load() {
      if (loading || !region || media.matches) return;
      loading = true;
      const images = Array.from({ length: liftFrames }, (_, i) => {
        const image = new Image();
        image.src = '/images/desk/' + scene + '-' + (i + 1) + '.webp';
        return image;
      });
      try { await Promise.all(images.map(image => image.decode())); }
      catch { return; }
      if (ended) return;
      frames = images;
      if (goal) run();
    }
    lift.current = up => {
      if (media.matches) return;
      goal = up ? 1 : 0;
      load();
      run();
    };
    function look(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || media.matches) return;
      const box = section.getBoundingClientRect();
      host.current?.style.setProperty('--look-x', ((event.clientX - box.x) / box.width - .5).toFixed(3));
      host.current?.style.setProperty('--look-y', ((event.clientY - box.y) / box.height - .5).toFixed(3));
    }
    const watch = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      watch.disconnect();
      if (!saving) idle = window.setTimeout(load, 1800);
    });
    watch.observe(section);
    section.addEventListener('pointerenter', load, { once: true });
    section.addEventListener('pointermove', look);
    return () => {
      ended = true;
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      clearTimeout(opening.current);
      watch.disconnect();
      section.removeEventListener('pointerenter', load);
      section.removeEventListener('pointermove', look);
    };
  }, [scene, region]);

  function open(next: number, hero: boolean) {
    setKind(next);
    const seen = hero && matchMedia('(hover:none) and (prefers-reduced-motion:no-preference)').matches;
    if (hero) lift.current(true);
    // On a touch screen the sheet is first seen to leave the desk.
    clearTimeout(opening.current);
    opening.current = window.setTimeout(() => setReading(true), seen ? 430 : 0);
  }

  return (
    <div className="desk" ref={host} data-scene={scene}>
      <div className="desk-plate">
        <img alt="" draggable="false" width="2016" height="840" src={still(scene, locale)}
          srcSet={still(scene, locale, '-small') + ' 1400w, ' + still(scene, locale) + ' 2016w'}
          sizes="(max-width:760px) 168vw, max(100vw, 1200px)"
          loading={lazy ? 'lazy' : 'eager'} fetchPriority={lazy ? undefined : 'high'} />
        {region && <canvas ref={canvas} aria-hidden="true" style={{
          left: region[0] * 100 + '%', top: region[1] * 100 + '%',
          width: (region[2] - region[0]) * 100 + '%', height: (region[3] - region[1]) * 100 + '%', maskImage: feather(region),
        }} />}
        {spots.map((spot, i) => spot.kind < 0
          ? <span key={i} className="desk-sheet" style={outline(spot.at)}
              onPointerEnter={() => lift.current(true)} onPointerLeave={() => lift.current(false)} />
          : <button key={i} type="button" className="desk-sheet" data-lifts={spot.hero || undefined} style={outline(spot.at)}
              aria-label={labels.inspect[spot.kind]} title={labels.zoom} onClick={() => open(spot.kind, spot.hero)}
              onPointerEnter={spot.hero ? e => e.pointerType === 'mouse' && lift.current(true) : undefined}
              onPointerLeave={spot.hero ? e => e.pointerType === 'mouse' && !reading && lift.current(false) : undefined}
              onFocus={spot.hero ? e => e.currentTarget.matches(':focus-visible') && lift.current(true) : undefined}
              onBlur={spot.hero ? () => !reading && lift.current(false) : undefined} />)}
      </div>
      {reading && <PrintDialog kind={kind} phase={0} open onClose={() => { setReading(false); lift.current(false); }} />}
    </div>
  );
}
