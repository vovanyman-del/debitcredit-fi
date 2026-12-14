import { useRef, type MouseEvent, type PointerEvent } from 'react';

// Let the browser handle vertical scrolling and pinch gestures. A horizontal drag
// may start over a button on the phone, but must never trigger the button's action.
export function usePaperSwipe(step: (direction: 1 | -1) => void) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const consumed = useRef(false);

  return {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      consumed.current = false;
      start.current = null;
      if (!event.isPrimary || event.button !== 0) return;
      const element = event.target as Element;
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      if (event.pointerType === 'mouse' && !element.closest('button,a')) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    },
    onPointerCancel() { start.current = null; },
    onPointerUp(event: PointerEvent<HTMLDivElement>) {
      const from = start.current;
      start.current = null;
      if (!from || event.pointerId !== from.id) return;
      const dx = event.clientX - from.x;
      if (Math.abs(dx) <= Math.max(36, Math.abs(event.clientY - from.y) * 1.5)) return;
      consumed.current = true;
      step(dx < 0 ? 1 : -1);
    },
    onClickCapture(event: MouseEvent<HTMLDivElement>) {
      if (!consumed.current || !event.detail) return;
      consumed.current = false;
      event.stopPropagation();
      event.preventDefault();
    },
  };
}
