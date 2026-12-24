// A button under the cursor catches the light where the cursor is. One
// listener serves the whole site; touch.css draws the highlight.
const lit = '.pill,.inside-pill,.lang-select,.leaf-controls button';

export function pointerLight() {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  let frame = 0, last: PointerEvent | null = null;
  function place() {
    frame = 0;
    const node = (last?.target as Element | null)?.closest?.<HTMLElement>(lit);
    if (!node || !last) return;
    const box = node.getBoundingClientRect();
    node.style.setProperty('--lit-x', Math.round(last.clientX - box.left) + 'px');
    node.style.setProperty('--lit-y', Math.round(last.clientY - box.top) + 'px');
  }
  function move(event: PointerEvent) {
    last = event;
    frame ||= requestAnimationFrame(place);
  }
  document.addEventListener('pointermove', move, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener('pointermove', move);
  };
}
