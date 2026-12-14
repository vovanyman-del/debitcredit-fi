import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { relatedGuides } from '../data/guideCards';
import { blocksToText, keepAmountsTogether, type Guide } from '../data/guides/types';
import GuideBlocks from '../components/GuideBlocks';
import Sculpture from '../signature/Sculpture';
import { journal, topicFor } from '../signature/journalCopy';
import { editorial } from '../signature/officeEditorial';
import '../signature/journal.css';

export default function GuidePage({ guide }: { guide: Guide }) {
  const { t, locale, localePath } = useI18n();
  const g = t.guides;
  const c = guide.content[locale];
  const related = relatedGuides(guide.slug);

  const labels = journal[locale];
  const [large, setLarge] = useState(false);
  const article = useRef<HTMLElement>(null);
  const readingPoint = useRef<{ element: HTMLElement; top: number; fraction: number } | null>(null);

  function resizeText() {
    const body = article.current;
    if (!body) return;
    const first = body.querySelector('h2[id]');
    const line = first ? parseFloat(getComputedStyle(first).scrollMarginTop) : 0;
    const blocks = [...body.querySelectorAll<HTMLElement>('h2[id],p,li,dt,dd')];
    const anchor = blocks.find(block => {
      const { top } = block.getBoundingClientRect();
      return block.matches('h2[id]') && top >= line - 10 && top < line + 76;
    }) ?? blocks.find(block => block.getBoundingClientRect().bottom > line);
    if (anchor) {
      const { top, height } = anchor.getBoundingClientRect();
      const fraction = Math.max(0, line - top) / Math.max(height, 1);
      readingPoint.current = { element: anchor, top: top + fraction * height, fraction };
    }
    setLarge(value => !value);
  }
  useLayoutEffect(() => {
    const point = readingPoint.current;
    if (!point) return;
    readingPoint.current = null;
    const { top, height } = point.element.getBoundingClientRect();
    const delta = top + point.fraction * height - point.top;
    if (Math.abs(delta) > .5) window.scrollBy({top: delta, behavior:'instant'});
  }, [large]);
  const outline = useMemo(() => {
    const sections = c.body.flatMap((block, i) => (block.t === 'h2' ? [{ id: 'part-' + i, title: block.x }] : []));
    if (c.faq.length) sections.push({ id: 'questions', title: g.faqTitle });
    if (related.length) sections.push({ id: 'further', title: g.relatedTitle });
    return sections;
  }, [c, g, related.length]);
  const minutes = Math.max(1, Math.ceil(blocksToText(c.body).split(/\s+/).length / 200));
  const [year, month, day] = guide.dateModified.split('-').map(Number);

  return (
    <div className="inside reader" data-large={large}>
      <section className="guide-intro">
        <Sculpture shape="binding" />
        <div className="wrap">
          <div>
            <nav aria-label={g.eyebrow}>
              <Link to={localePath('/')}>{t.nav.home}</Link>
              <span aria-hidden="true">/</span>
              <Link to={localePath('/opas')}>{g.eyebrow}</Link>
              <span aria-hidden="true">/</span>
              <span>{labels.topics[topicFor(guide.slug)]}</span>
            </nav>
            <h1>{c.title}</h1>
            <p className="reader-lead">{keepAmountsTogether(c.lead)}</p>
            <div className="reader-meta">
              <span>
                {g.updated}{' '}
                <time dateTime={guide.dateModified}>
                  {day}.{month}.{year}
                </time>
              </span>
              <span>
                <svg
                  aria-hidden="true"
                  width="17"
                  height="17"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                >
                  <circle cx="10" cy="10" r="8" />
                  <path d="M10 5v5l3 2" />
                </svg>
                {minutes} {labels.minute}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap reader-body">
        <Outline key={locale} chapters={outline} large={large} enlarge={resizeText} />
        <article className="inside-content guide-article" ref={article}>
          <GuideBlocks body={c.body} />

          {/* FAQ */}
          {c.faq.length > 0 && (
            <section className="mt-14">
              <h2 id="questions" tabIndex={-1} className="text-2xl font-bold tracking-tight text-ink-900">
                {g.faqTitle}
              </h2>
              <dl className="mt-6 inside-faq">
                {c.faq.map((item, i) => (
                  <div key={i}>
                    <dt className="font-semibold text-ink-900">{keepAmountsTogether(item.q)}</dt>
                    <dd className="mt-2 text-ink-700/90 leading-relaxed">{keepAmountsTogether(item.a)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* In-content CTA */}
          <div className="inside-ocean mt-14">
            <h2 className="text-xl sm:text-2xl font-bold">{g.ctaTitle}</h2>
            <p className="mt-2 text-white/80 leading-relaxed">{g.ctaText}</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link to={localePath('/yhteystiedot#message')}
                state={{ serviceDraft: editorial[locale].ask(c.title) + '\n\n' }}
                className="inside-pill inside-primary">
                {t.home.hero.cta}
              </Link>
              <Link
                to={localePath('/hinnasto')}
                className="inline-flex justify-center items-center px-6 py-3 border border-white/30 text-white font-semibold rounded-full hover:bg-white/10 transition-colors"
              >
                {t.nav.pricing}
              </Link>
            </div>
            <Link
              to={localePath('/vaavo')}
              className="mt-5 inline-block text-sm font-semibold text-white underline underline-offset-4"
            >
              {t.home.hero.ctaSecondary} →
            </Link>
          </div>

          {/* Read also — internal cross-links */}
          {related.length > 0 && (
            <section className="mt-14 border-t border-ink-900/10 pt-8">
              <h2 id="further" tabIndex={-1} className="text-lg font-bold text-ink-900">
                {g.relatedTitle}
              </h2>
              <ul className="reader-related">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      to={localePath(`/opas/${r.slug}`)}
                      className="group inline-flex items-start gap-2 text-ink-700 hover:text-brand-700"
                    >
                      <svg
                        aria-hidden="true"
                        className="mt-1 w-4 h-4 shrink-0 text-brand-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                      <span className="font-medium group-hover:underline">{r.content[locale].title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-10">
            <Link
              to={localePath('/opas')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              {g.backToHub}
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}

type Chapter = { id: string; title: string };

function Outline({ chapters, large, enlarge }: { chapters: Chapter[]; large: boolean; enlarge: () => void }) {
  const { locale } = useI18n();
  const labels = journal[locale];
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const headings = chapters.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function update() {
      frame = 0;
      const anchor = headings[0];
      if (!anchor) return;
      const top = parseFloat(getComputedStyle(anchor).scrollMarginTop) + 10;
      let current = 0;
      for (let i = 0; i < headings.length; i++) {
        const heading = headings[i];
        if (heading && heading.getBoundingClientRect().top <= top) current = i;
      }
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    const article = document.querySelector('.guide-article');
    if (article) observer.observe(article);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [chapters]);

  useLayoutEffect(() => {
    if (!open) return;
    const nav = menu.current!;
    const list = links.current!;
    function place() {
      if (!toggle.current?.offsetWidth) {
        setOpen(false);
        return;
      }
      const rect = nav.getBoundingClientRect();
      const above = rect.top - parseFloat(getComputedStyle(nav).top);
      const below = window.innerHeight - rect.bottom;
      list.toggleAttribute('data-above', above > below);
      list.style.setProperty('--room', Math.max(0, Math.max(above, below) - 6) + 'px');
    }
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive:true });
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place);
      list.removeAttribute('data-above');
      list.style.removeProperty('--room');
    };
  }, [open]);

  useLayoutEffect(() => {
    const list = links.current;
    const link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!link || !list || !list.clientHeight) return;
    if (
      link.offsetTop < list.scrollTop ||
      link.offsetTop + link.clientHeight > list.scrollTop + list.clientHeight
    ) {
      list.scrollTop = link.offsetTop - list.clientHeight / 3;
    }
  }, [active, open]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  return (
    <nav ref={menu} className="reader-nav" aria-label={labels.contents} data-open={open}>
      <div className="reader-tools">
        <p>{labels.contents}</p>
        <button
          ref={toggle}
          type="button"
          className="reader-toggle"
          aria-expanded={open}
          aria-controls="reader-sections"
          onClick={() => setOpen((value) => !value)}
        >
          <span>{labels.contents}</span>
          <span>
            {active + 1} / {chapters.length}
          </span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="m3 6 5 5 5-5" strokeWidth="1.5" />
          </svg>
        </button>
        <button
          type="button"
          className="reader-size"
          aria-label={large ? labels.standard : labels.enlarge}
          title={large ? labels.standard : labels.enlarge}
          aria-pressed={large}
          onClick={() => { setOpen(false); enlarge(); }}
        >
          <span aria-hidden="true">A{large ? '−' : '+'}</span>
        </button>
      </div>
      <div ref={links} id="reader-sections">
        {chapters.map(({ id, title }, i) => (
          <Link
            key={id}
            to={'#' + id}
            aria-current={active === i ? 'location' : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              setOpen(false);
              document.getElementById(id)?.focus({ preventScroll: true });
            }}
          >
            <small aria-hidden="true">{String(i + 1).padStart(2, '0')}</small>
            <span>{keepAmountsTogether(title)}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
