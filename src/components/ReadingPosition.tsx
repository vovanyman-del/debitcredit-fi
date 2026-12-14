import { useLayoutEffect, useRef } from 'react';
import { useNavigationType, type Location } from 'react-router-dom';

type Place = { top: number; section?: string; offset?: number; width?: number };
const places = new Map<string, Place>();

// Pasted fragments and the file viewer's native hash links don't always
// have a router-generated history key. Distinguish their destinations.
function entryKey(page: Location) {
  return page.key === 'default' ? page.pathname + page.search + page.hash : page.key;
}

function remember(key: string, value: Place) {
  places.set(key, value);
  if (places.size > 80) places.delete(places.keys().next().value!);
}

function restore(place: Place) {
  const node = place.section && document.getElementById(place.section);
  const top = node ? window.scrollY + node.getBoundingClientRect().top - (place.offset ?? 0) : place.top;
  window.scrollTo({ top, behavior: 'instant' });
}

// Run after the routed content has established its height, before paint.
// The native history offset races React when a short page replaces a long one.
export default function ReadingPosition({ page }: { page: Location }) {
  const navigation = useNavigationType();
  const previous = useRef<Location | null>(null);
  useLayoutEffect(() => {
    if (!('scrollRestoration' in history)) return;
    const original = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = original; };
  }, []);
  useLayoutEffect(() => {
    const { pathname, hash, state } = page;
    const key = entryKey(page);
    const last = previous.current;
    previous.current = page;
    // A manually entered fragment is a destination, even if it matches an
    // earlier URL. Only router-created entries have an unambiguous key.
    const saved = navigation === 'POP' && !(hash && page.key === 'default') && places.get(key);
    const back = saved && (!hash || saved.width === window.innerWidth) && saved;
    const translated = navigation !== 'POP' && state?.translationPlace;
    const keep = navigation === 'REPLACE' && state?.preserveExampleScroll;
    const draft = pathname.endsWith('/yhteystiedot') && (state?.serviceDraft || state?.enquiryPlan);
    const id = hash ? hash.slice(1) : draft ? 'message' : '';
    const place: Place = { top: window.scrollY };
    const update = () => {
      place.top = Math.max(0, window.scrollY);
      place.width = window.innerWidth;
    };
    let waiting: MutationObserver | undefined;
    function enter() {
      if (document.querySelector('main [data-route-loading]')) return false;
      waiting?.disconnect();
      if ((!last || entryKey(last) !== key) && !keep) {
        if (back || translated) restore(back || translated);
        else {
          const target = id && document.getElementById(id);
          const same = last?.pathname === pathname && navigation !== 'POP';
          if (target) target.scrollIntoView({ behavior: same ? 'auto' : 'instant' });
          else window.scrollTo({ top: 0, behavior: 'instant' });
        }
      }
      update();
      remember(key, place);
      window.addEventListener('scroll', update, { passive: true });
      return true;
    }
    if (!enter()) {
      // Lazy pages have no anchors until their route chunk finishes loading.
      waiting = new MutationObserver(enter);
      waiting.observe(document.querySelector('main')!, { childList: true, subtree: true });
    }
    return () => {
      waiting?.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, [page, navigation]);
  return null;
}
