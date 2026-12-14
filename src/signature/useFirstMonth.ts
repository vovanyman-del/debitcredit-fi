import { useSyncExternalStore } from 'react';

// Midnight in Helsinki after the last eligible day. Recheck on tab resume,
// and keep the first client render in sync with previously generated HTML.
const endsAt = Date.parse('2027-02-01T00:00:00+02:00');
const active = () => Date.now() < endsAt;
const initial = () => typeof document === 'undefined' ? active() : !!document.querySelector('[data-first-month]');
function watchDeadline(update:()=>void) {
  let timer:number|undefined;
  function refresh() {
    window.clearTimeout(timer);
    update();
    if (active()) timer=window.setTimeout(refresh,Math.min(86400000,endsAt-Date.now()));
  }
  refresh();
  document.addEventListener('visibilitychange',refresh);
  return ()=>{
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange',refresh);
  };
}

export function useFirstMonth() {
  return useSyncExternalStore(watchDeadline, active, initial);
}
