import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { useI18n, locales } from '../i18n/context';

export default function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const initialRow = useRef(0);

  const current = locales.find((l) => l.code === locale)!;

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelectorAll('button')[initialRow.current]?.focus({ preventScroll: true });
    const handler = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', handler);
    document.addEventListener('focusin', handler);
    return () => {
      document.removeEventListener('pointerdown', handler);
      document.removeEventListener('focusin', handler);
    };
  }, [open]);
  function dismiss() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      dismiss();
      return;
    }
    if (open && event.key === 'Tab') {
      // Move outside the menu on the next tab stop in either direction.
      dismiss();
      return;
    }
    const options = menu.current?.querySelectorAll('button');
    const selected = options ? Array.from(options).findIndex(item => item === event.target) : -1;
    const n = locales.length;
    let index: number;
    switch (event.key) {
      case 'ArrowDown': index = (selected + 1) % n; break;
      case 'ArrowUp': index = selected < 0 ? n - 1 : (selected - 1 + n) % n; break;
      case 'Home': index = 0; break;
      case 'End': index = n - 1; break;
      default: return;
    }
    event.preventDefault();
    if (options) options[index].focus();
    else {
      initialRow.current = index;
      setOpen(true);
    }
  }

  return (
    <div ref={ref} className="relative" onKeyDown={keyboard}>
      <button
        ref={trigger}
        onClick={() => {
          initialRow.current = locales.indexOf(current);
          setOpen(!open);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${current.label} — ${current.code.toUpperCase()}`}
        className="lang-select"
      >
        <svg
          aria-hidden="true"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="12" cy="12" r="10" />
          <ellipse cx="12" cy="12" rx="4" ry="10" />
          <path d="M2 12h20" />
        </svg>
        <span>{current.code.toUpperCase()}</span>
        <svg
          aria-hidden="true"
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div
          ref={menu}
          role="menu"
          aria-label={current.label}
          className="absolute right-0 top-full mt-1 bg-white text-ink-900 rounded-xl shadow-lg border border-warm-200 py-1 z-50 min-w-[160px]"
        >
          {locales.map((l) => (
            <button
              key={l.code}
              role="menuitemradio"
              tabIndex={-1}
              lang={l.code}
              aria-checked={l.code === locale}
              onClick={() => {
                setLocale(l.code);
                dismiss();
              }}
              className={`w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-warm-50 transition-colors ${l.code === locale ? 'text-brand-600 font-semibold' : 'text-warm-700'}`}
            >
              <span aria-hidden="true">{l.flag}</span>
              <span>{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
