declare global {
  interface Window { va?: (event: 'event', details: { name: string; data: Record<string, string> }) => void }
}

// How far down the front page do people get? One anonymous count per part and
// page load, through the cookieless Vercel Web Analytics the site already has.
const counted = new Set<string>();
export function countReach(root: HTMLElement) {
  if (!('IntersectionObserver' in window)) return;
  const watch = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const part = (entry.target as HTMLElement).dataset.reach!;
      if (!entry.isIntersecting) continue;
      watch.unobserve(entry.target);
      if (counted.has(part)) continue;
      counted.add(part);
      window.va?.('event', { name: 'Front page reached', data: { part } });
    }
    // The part has to come up to the middle of the screen, not just peek in.
  }, { rootMargin: '0px 0px -50%' });
  root.querySelectorAll('[data-reach]').forEach(node => watch.observe(node));
  return () => watch.disconnect();
}
