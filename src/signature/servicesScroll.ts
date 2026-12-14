import { useEffect, useRef, useState } from 'react';

// The contents remain in document order. Follow the reading position without
// intercepting scroll, changing the history stack or shifting keyboard focus.
export function useReadingPosition() {
  const chapters = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const host = chapters.current!;
    const items = [...host.querySelectorAll<HTMLElement>('[data-chapter]')];
    let frame = 0;
    let previous = -1;
    const measure = () => {
      frame = 0;
      // On narrow screens the founder link includes the business card
      // above the heading. Match the scroll margin of each destination.
      const next = items.reduce((index, element, i) => {
        const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
        const cursor = Math.max(margin + 30, innerHeight * .42);
        return element.getBoundingClientRect().top <= cursor ? i : index;
      }, 0);
      if (next !== previous) {
        setActive(next);
        previous = next;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const sizes = new ResizeObserver(schedule);
    sizes.observe(host);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      sizes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return { chapters, active };
}
