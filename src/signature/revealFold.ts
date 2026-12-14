// Move only when the header covers the trigger or the newly opened text starts
// below the viewport. The site's native scroll behavior respects reduced motion.
export function revealFold(trigger: HTMLElement) {
  requestAnimationFrame(() => {
    if (!trigger.isConnected) return;
    // A rapid second click may already have closed this panel.
    if (trigger.matches('summary') ? !trigger.closest('details')?.open : trigger.getAttribute('aria-expanded') !== 'true') return;
    const rect = trigger.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(trigger).scrollMarginBlockStart);
    const panel = trigger.nextElementSibling;
    const space = Math.min(180, (trigger.matches('summary') ? panel : panel?.firstElementChild)?.scrollHeight ?? 0);
    const delta = Math.min(rect.top - top, Math.max(0, rect.bottom + space - window.innerHeight));
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta });
  });
}
