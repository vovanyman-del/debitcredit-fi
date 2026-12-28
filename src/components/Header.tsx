import { useLayoutEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { bookkeepingCheckPath, checkLink } from '../i18n/checkLink';
import { freeInvoiceLink, freeInvoicePath } from '../i18n/freeInvoiceLink';
import LanguageSwitcher from './LanguageSwitcher';
import Wordmark from './Wordmark';
import { Arrow } from '../pages/InsideDetails';

export default function Header() {
  const { t, localePath, locale } = useI18n();
  const { key } = useLocation();
  const [menu, setMenu] = useState('');
  const [raised, setRaised] = useState(false);
  const open = menu === key;
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const update = () => {
      setRaised(window.scrollY > 14);
      const distance = document.documentElement.scrollHeight-window.innerHeight;
      header.current?.style.setProperty('--reading',String(Math.max(0,Math.min(1,window.scrollY/Math.max(1,distance)))));
    };
    function keyboard(e: KeyboardEvent) {
      if (!open || e.defaultPrevented) return;
      if (e.key === 'Escape') {
        setMenu('');
        toggle.current?.focus();
      } else if (e.key === 'Tab') {
        const last = panel.current?.lastElementChild as HTMLAnchorElement | null;
        if (e.shiftKey && e.target === toggle.current) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && e.target === last) {
          e.preventDefault();
          toggle.current?.focus();
        }
      }
    }
    const dismiss = (e: Event) => {
      if (!panel.current?.contains(e.target as Node) && !toggle.current?.contains(e.target as Node)) setMenu('');
    };
    const resize = () => {
      update();
      if (open && !toggle.current?.offsetWidth) setMenu('');
    };
    const measure = new ResizeObserver(update);
    measure.observe(document.body);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize',resize);
    document.addEventListener('keydown', keyboard);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      measure.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize',resize);
      document.removeEventListener('keydown', keyboard);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open,key]);
  const links = [
    ['/palvelut', t.nav.services],
    ['/hinnasto', t.nav.pricing],
    [bookkeepingCheckPath, checkLink[locale].short],
    ['/vaavo', t.nav.vaavo],
    ['/opas', t.nav.guides],
    ['/meista', t.nav.about],
  ];
  return (
    <header
      ref={header}
      className={`masthead ${raised || open ? 'raised' : ''} ${open ? 'opened' : ''}`}
      onClick={(e) => {
        if ((e.target as Element).closest('a,[role=menuitemradio]')) setMenu('');
      }}
    >
      <div className="wrap mast-row">
        <Wordmark />
        <nav className="site-nav">
          {links.map(([to, label]) => (
            <NavLink key={to} to={localePath(to)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mast-actions">
          <LanguageSwitcher />
          <Link className="pill dark contact-nav" to={localePath('/yhteystiedot')}>
            {t.nav.contact} <Arrow outward />
          </Link>
          <button
            ref={toggle}
            className="hamburger"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              setMenu(open ? '' : key);
            }}
            aria-label={t.nav.menu}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" ref={panel} className="wrap mobile-nav">
          {[
            ['/', t.nav.home],
            ...links,
            [freeInvoicePath, freeInvoiceLink[locale].short],
            ['/yhteystiedot', t.nav.contact],
            ['/yrittajaksi', t.nav.guide],
            ['/vaihda-tilitoimistoa', t.nav.switchAccountant],
            ['/nain-toimimme', t.nav.howWeWork],
          ].map(([to, label]) => (
            <NavLink end key={to} to={localePath(to)}>
              {label}
              <Arrow outward />
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
