import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import LanguageSwitcher from './LanguageSwitcher';
import Wordmark from './Wordmark';
import { Arrow } from '../pages/InsideDetails';

export default function Header() {
  const { t, localePath } = useI18n();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState('');
  const [raised, setRaised] = useState(false);
  const open = menu === pathname;
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => {
      setRaised(window.scrollY > 14);
      const distance = document.documentElement.scrollHeight-window.innerHeight;
      header.current?.style.setProperty('--reading',String(Math.max(0,Math.min(1,window.scrollY/Math.max(1,distance)))));
    };
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        setMenu('');
        toggle.current?.focus();
      }
    }
    const dismiss = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setMenu('');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize',update);
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', dismiss);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize',update);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, [open,pathname]);
  const links = [
    ['/palvelut', t.nav.services],
    ['/hinnasto', t.nav.pricing],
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
            onClick={() => setMenu(open ? '' : pathname)}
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
        <nav id="mobile-nav" className="wrap mobile-nav">
          {[
            ['/', t.nav.home],
            ...links,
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
