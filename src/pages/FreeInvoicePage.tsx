import { useEffect, useRef, useState, type RefObject } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n, type Locale } from '../i18n/context';
import { freeInvoiceLink } from '../i18n/freeInvoiceLink';
import { freeInvoice } from '../data/freeInvoice';
import { pieces, type Rich } from '../data/freeInvoice/types';
import { keepAmountsTogether as keep } from '../data/guides/types';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import widgetUrl from '../free-invoice/free-invoice.js?url&no-inline';
import './free-invoice-page.css';

declare const __FREE_INVOICE_ENDPOINT__: string;
declare const __TURNSTILE_KEY__: string;

type Widget = {
  mount(element: HTMLElement, options: {
    lang: string; endpoint: string; cta: { href: string; text: string }; turnstileKey?: string;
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

// A started invoice lives only on this page. Before a link or the language menu takes the reader
// away, ask on the page itself. A downloaded invoice has nothing left to lose.
function LeaveGuard({ form }: { form: RefObject<HTMLDivElement | null> }) {
  const { locale, setLocale } = useI18n();
  const navigate = useNavigate();
  const c = freeInvoice[locale].leave;
  const dialog = useRef<HTMLDialogElement>(null);
  const started = useRef(false);
  const go = useRef<() => void>(() => {});
  useEffect(() => {
    const box = form.current!;
    const typed = () => { started.current = true; };
    const picked = (event: Event) => { if ((event.target as Element).closest('[data-fi-choice]')) typed(); };
    function leaving(event: MouseEvent) {
      if (!started.current || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (box.querySelector('[data-fi-screen="done"]')) return;
      const target = event.target as Element;
      const language = target.closest('[role=menuitemradio]');
      const link = target.closest<HTMLAnchorElement>('a[href]');
      if (language) {
        if (language.getAttribute('aria-checked') === 'true') return;
        // The menu closes behind the dialog, so keep the choice rather than the button.
        const next = (language as HTMLElement).lang as Locale;
        go.current = () => setLocale(next);
      } else if (link) {
        const url = new URL(link.href);
        // The form saves the PDF through a link of its own.
        if (link.hasAttribute('download') || !url.protocol.startsWith('http')) return;
        if (link.target === '_blank' || url.origin !== location.origin || url.pathname === location.pathname) return;
        go.current = () => { if (link.isConnected) link.click(); else navigate(url.pathname + url.search + url.hash); };
      } else return;
      event.preventDefault();
      event.stopPropagation();
      dialog.current!.showModal();
    }
    box.addEventListener('input', typed);
    box.addEventListener('click', picked);
    document.addEventListener('click', leaving, true);
    return () => {
      box.removeEventListener('input', typed);
      box.removeEventListener('click', picked);
      document.removeEventListener('click', leaving, true);
    };
  }, [form, setLocale, navigate]);
  return (
    <dialog className="invoice-leave" ref={dialog} aria-labelledby="leave-title" aria-describedby="leave-text">
      <h2 id="leave-title">{c.title}</h2>
      <p id="leave-text">{c.text}</p>
      <div>
        <button type="button" className="pill dark" onClick={() => dialog.current!.close()}>{c.stay}</button>
        <button type="button" className="pill light" onClick={() => {
          dialog.current!.close();
          started.current = false;
          go.current();
        }}>{c.go}</button>
      </div>
    </dialog>
  );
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
        ...(__TURNSTILE_KEY__ ? { turnstileKey: __TURNSTILE_KEY__ } : {}),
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
      {state !== 'ready' && <p className="invoice-wait" role="status">{state === 'failed' ? <Words text={c.failed} /> : c.loading}</p>}
      <noscript><style>{'.invoice-wait{display:none}.invoice-form{min-height:0!important}'}</style><p>{c.noscript}</p></noscript>
      <LeaveGuard form={host} />
    </div>
  );
}

function Words({ text }: { text: Rich }) {
  const { locale, localePath } = useI18n();
  return pieces(text, locale).map(({ text: words, href }, i) => {
    if (href?.startsWith('mailto:')) return <a key={i} href={href}>{words}</a>;
    // A new tab, so that a started invoice stays where it is.
    if (href?.startsWith('/')) return <Link key={i} to={localePath(href)} target="_blank">{keep(words)}</Link>;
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
