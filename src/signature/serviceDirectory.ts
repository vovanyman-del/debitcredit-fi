import { useLayoutEffect, useRef, type RefObject } from 'react';

// The summary list and binder share a selection. Capture the old layout before
// React closes one native <details> and opens another in the same commit.
export function useServiceDirectory(book: RefObject<HTMLElement | null>) {
  const snapshot = useRef<{ trigger: HTMLElement; rows: [HTMLElement, number][] } | null>(null);
  const stop = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const directory = book.current?.parentElement?.querySelector<HTMLElement>('.directory');
    if (!directory) return;
    const capture = (event: MouseEvent) => {
      const trigger = (event.target as Element).closest('summary');
      if (!trigger || !directory.contains(trigger)) return;
      snapshot.current = {
        trigger,
        rows: Array.from(directory.querySelectorAll('details'), row => [row, row.getBoundingClientRect().height]),
      };
    };
    directory.addEventListener('click', capture, true);
    return () => {
      directory.removeEventListener('click', capture, true);
      stop.current?.();
    };
  }, [book]);

  useLayoutEffect(() => {
    const prior = snapshot.current;
    if (!prior) return;
    snapshot.current = null;
    stop.current?.();
    const {trigger, rows} = prior;
    const rect = trigger.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(trigger).scrollMarginBlockStart);
    const opened = trigger.closest('details')?.open;
    const preview = Math.min(140, opened ? trigger.nextElementSibling?.scrollHeight ?? 0 : 0);
    const delta = Math.min(rect.top - top, Math.max(0, rect.bottom + preview - innerHeight));
    const changes = rows.map(([row, from]) => ({row, from, by:row.getBoundingClientRect().height - from}))
      .filter(change => Math.abs(change.by) > .5);
    if (!changes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (Math.abs(delta) > 1) window.scrollBy({top:delta, behavior:'instant'});
      return;
    }

    // Share one easing curve between the folds and any edge correction.
    // Two independent smooth movements make the heading bounce then reverse.
    const origin = window.scrollY;
    let lastY = origin;
    let adjust = Math.abs(delta) > 1;
    let frame = 0;
    const start = performance.now();
    const finish = () => {
      cancelAnimationFrame(frame);
      for (const {row} of changes) {
        row.style.removeProperty('height');
        row.style.removeProperty('overflow');
      }
      stop.current = null;
    };
    stop.current = finish;
    function tick(now:number) {
      const t = Math.max(0, Math.min(1, (now - start) / 340));
      const progress = t * t * (3 - 2 * t);
      if (adjust && Math.abs(lastY - window.scrollY) > 1) adjust = false;
      for (const {row, from, by} of changes) {
        row.style.overflow = 'clip';
        row.style.height = (from + by * progress) + 'px';
      }
      if (adjust) {
        lastY = Math.round(origin + progress * delta);
        window.scrollTo({top:lastY, behavior:'instant'});
      }
      if (t < 1) frame = requestAnimationFrame(tick);
      else finish();
    }
    tick(start);
  });
  return () => stop.current?.();
}
