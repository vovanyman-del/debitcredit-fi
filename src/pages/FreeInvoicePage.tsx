import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { freeInvoiceLink } from '../i18n/freeInvoiceLink';
import { freeInvoice } from '../data/freeInvoice';
import { pieces, type Rich } from '../data/freeInvoice/types';
import { keepAmountsTogether as keep } from '../data/guides/types';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import widgetUrl from '../free-invoice/free-invoice.js?url&no-inline';
import './free-invoice-page.css';

declare const __FREE_INVOICE_ENDPOINT__: string;

type Widget = {
  mount(element: HTMLElement, options: {
    lang: string; endpoint: string; cta: { href: string; text: string };
  }): { destroy(): void };
};
const widget = () => (window as Window & { FreeInvoice?: Widget }).FreeInvoice;

// One script for all visits to the page. A failed download can be tried again.
let request: Promise<Widget> | undefined;
function loadWidget() {
  request ??= new Promise<Widget>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      request = undefined;
      script.remove();
      reject(new Error('The invoice form did not load'));
    };
    script.src = widgetUrl;
    script.onerror = fail;
    script.onload = () => {
      const ready = widget();
      if (ready) resolve(ready);
      else fail();
    };
    document.head.append(script);
  });
  return request;
}

function InvoiceForm() {
  const { locale, localePath } = useI18n();
  const c = freeInvoice[locale];
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const href = localePath('/vaavo');
  useEffect(() => {
    let mounted: { destroy(): void } | undefined;
    let active = true;
    loadWidget().then(ready => {
      if (!active) return;
      mounted = ready.mount(host.current!, {
        lang: locale, endpoint: __FREE_INVOICE_ENDPOINT__, cta: { href, text: c.cta },
      });
      setState('ready');
    }).catch(() => { if (active) setState('failed'); });
    return () => {
      active = false;
      mounted?.destroy();
    };
  }, [locale, href, c.cta]);
  return (
    <div className="invoice-form" data-state={state}>
      <div ref={host} />
      {state !== 'ready' && <p className="invoice-wait" role="status">{state === 'failed' ? c.failed : c.loading}</p>}
      <noscript><p>{c.noscript}</p></noscript>
    </div>
  );
}

function Words({ text }: { text: Rich }) {
  const { locale, localePath } = useI18n();
  return pieces(text, locale).map(({ text: words, href }, i) => {
    if (href?.startsWith('/')) return <Link key={i} to={localePath(href)}>{keep(words)}</Link>;
    if (href) return <a key={i} href={href} target="_blank" rel="noopener noreferrer">{keep(words)}</a>;
    return words.split('**').map((part, j) => j % 2 ? <strong key={i + '-' + j}>{keep(part)}</strong> : keep(part));
  });
}

export default function FreeInvoicePage() {
  const { locale } = useI18n();
  const head = freeInvoiceLink[locale];
  const c = freeInvoice[locale];
  return (
    <div className="inside free-invoice">
      <PageHeader title={head.title} subtitle={head.intro} />
      <div className="wrap invoice-desk">
        <InvoiceForm key={locale} />
        <aside>
          <h2>{c.how.title}</h2>
          <ol>{c.how.steps.map(step => <li key={step}>{step}</li>)}</ol>
          <p>{c.how.note}</p>
        </aside>
      </div>
      <div className="wrap inside-content invoice-rules">
        {c.sections.map(section => (
          <section key={section.id} id={section.id}>
            <h2>{section.title}</h2>
            <div>
              {section.body.map((block, i) => typeof block === 'string'
                ? <p key={i}><Words text={block} /></p>
                : <ul key={i}>{block.map(item => <li key={item}><Words text={item} /></li>)}</ul>)}
            </div>
          </section>
        ))}
        <section id="kysymykset">
          <h2>{c.faqTitle}</h2>
          <div>
            <dl className="inside-faq">
              {c.faq.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd><Words text={a} /></dd></div>)}
            </dl>
            <p className="invoice-checked">{c.checked}</p>
          </div>
        </section>
      </div>
      <CtaBand />
    </div>
  );
}
