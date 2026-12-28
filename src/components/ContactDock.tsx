import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { company } from '../data/pricing';
import { useI18n } from '../i18n/context';
import { bookkeepingCheckPath } from '../i18n/checkLink';
import { freeInvoicePath } from '../i18n/freeInvoiceLink';
import { Arrow } from '../pages/InsideDetails';
import WhatsAppIcon from './WhatsAppIcon';
import './contactDock.css';

// Sections with buttons of their own at the bottom of a phone screen.
const occupied = '.folio-hero,.page-sky,.guide-intro,.invoice-route,.price-finder,.calculator-result,.final-call,main form,body footer';
const quiet = ['/yhteystiedot', '/tietosuoja', '/kayttoehdot', bookkeepingCheckPath, freeInvoicePath];

// On a phone the header has no room for a contact button. Keep one within
// reach of the thumb wherever the page itself doesn't offer it.
export default function ContactDock() {
  const { t, localePath } = useI18n();
  const { pathname } = useLocation();
  const [shown, show] = useState(false);
  const hidden = quiet.some(path => pathname.replace(/\/+$/, '').endsWith(path));
  useEffect(() => {
    if (hidden) return;
    const phone = matchMedia('(max-width:760px)');
    let frame = 0;
    function update() {
      frame = 0;
      const typing = document.activeElement?.matches('input:not([type=checkbox],[type=radio],[type=range]),textarea,select');
      const top = innerHeight - 96;
      show(phone.matches && !typing && window.scrollY > innerHeight * .6 &&
        ![...document.querySelectorAll(occupied)].some(node => {
          const box = node.getBoundingClientRect();
          return box.height > 0 && box.top < innerHeight && box.bottom > top;
        }));
    }
    const queue = () => { frame ||= requestAnimationFrame(update); };
    // Lazy pages change height after they arrive.
    const size = new ResizeObserver(queue);
    size.observe(document.body);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    document.addEventListener('focusin', queue);
    document.addEventListener('focusout', queue);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      document.removeEventListener('focusin', queue);
      document.removeEventListener('focusout', queue);
    };
  }, [hidden, pathname]);
  if (hidden) return null;
  return <div className="contact-dock" data-shown={shown || undefined} inert={!shown}>
    <Link className="pill dark" to={localePath('/yhteystiedot')}>{t.home.finalCta.cta}<Arrow outward /></Link>
    <a className="pill dark" href={company.social.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={t.home.finalCta.whatsapp}>
      <WhatsAppIcon />
    </a>
  </div>;
}
