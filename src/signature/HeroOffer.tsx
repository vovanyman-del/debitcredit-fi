import { useId, useRef } from 'react';
import { useFirstMonth } from './useFirstMonth';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { fill } from '../i18n/format';
import { pricingLabels } from '../i18n/world/pricing';
import { giftTexts } from '../i18n/world/gift';
import { Arrow } from '../pages/InsideDetails';
import './heroOffer.css';

export default function HeroOffer() {
  const {locale,t,localePath}=useI18n();
  const prices=pricingLabels(locale,t.pricing,'site');
  const message=fill(t.home.hero.price,{tmi:prices.price('toiminimi'),oy:prices.price('start')});
  const showGift=useFirstMonth();
  const gift=giftTexts[locale];
  const info=useRef<HTMLDialogElement>(null);
  const id=useId();
  return <div className="hero-terms">
    <div className="hero-rates">{message}</div>
    {showGift&&<div data-first-month="">
      {gift.offer}{' '}
      <button type="button" className="offer-more" aria-haspopup="dialog" aria-controls={id}
        onClick={()=>info.current?.showModal()}>{gift.details}</button>
      <dialog id={id} ref={info} className="first-month" aria-labelledby={id+'-heading'} aria-describedby={id+'-terms'}
        onClick={event=>{if(event.target===info.current) info.current?.close();}}>
        <div>
          <h2 id={id+'-heading'}>{gift.title}</h2>
          <p id={id+'-terms'}>{gift.terms}</p>
          <div className="cover-actions">
            <Link className="pill light" to={localePath('/yhteystiedot?source=gift#message')}
              onClick={()=>info.current?.close()}>{gift.contact}<Arrow outward/></Link>
            <button type="button" className="text-act" onClick={()=>info.current?.close()}>{gift.close}</button>
          </div>
        </div>
      </dialog>
    </div>}
  </div>;
}
