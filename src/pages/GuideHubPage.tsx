import { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n, type Locale } from '../i18n/context';
import PageHeader from '../components/PageHeader';
import CtaBand from '../components/CtaBand';
import { guides } from '../data/guideCards';
import { Arrow } from './InsideDetails';
import { journal, topics, topicFor, type Topic } from '../signature/journalCopy';
import { editorial } from '../signature/officeEditorial';
import '../signature/journal.css';

const searchLabels: Record<Locale, { placeholder: string; empty: string }> = {
  fi: { placeholder: 'Hae oppaista', empty: 'Oppaita ei löytynyt. Kokeile toista hakusanaa.' },
  ru: { placeholder: 'Поиск по материалам', empty: 'Статьи не найдены. Попробуйте другое слово.' },
  et: { placeholder: 'Otsi juhenditest', empty: 'Juhendeid ei leitud. Proovi teist otsingusõna.' },
  uk: { placeholder: 'Пошук за матеріалами', empty: 'Статей не знайдено. Спробуйте інше слово.' },
  en: { placeholder: 'Search guides', empty: 'No guides found. Try a different search term.' },
};

const index = guides.map((card) => ({ ...card, topic: topicFor(card.slug) }));
// Restore the actual result list before the browser restores its scroll offset.
// Each visit has a distinct routing key. Nothing is written to persistent storage.
const recent = new Map<string, { query: string; topic: Topic }>();
const highlights = ['kirjanpidon-hinta', 'toiminimi-vai-oy', 'tilitoimiston-vaihto']
  .flatMap((slug) => index.filter((card) => card.slug === slug));
const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

export default function GuideHubPage() {
  const { locale } = useI18n();
  const { key } = useLocation();
  const visit = locale + ':' + key;
  return <GuideIndex key={visit} visit={visit} />;
}

// A language change starts with all articles, even after a localized search.
function GuideIndex({ visit }: { visit: string }) {
  const { t, locale, localePath } = useI18n();
  const g = t.guides;
  const labels = searchLabels[locale];
  const c = journal[locale];
  const search = useRef<HTMLInputElement>(null);
  const filters = useRef<HTMLElement>(null);
  const [query, setQuery] = useState(() => recent.get(visit)?.query ?? '');
  const [topic, setTopic] = useState<Topic>(() => recent.get(visit)?.topic ?? 'all');
  useEffect(() => {
    recent.delete(visit);
    if (query || topic !== 'all') recent.set(visit, { query, topic });
    if (recent.size > 12) recent.delete(recent.keys().next().value!);
  }, [visit, query, topic]);
  const words = normalize(query).trim().split(/\s+/);
  const found = index.filter((card) => {
    const { title, description } = card.content[locale];
    const text = normalize([title, description, c.topics[card.topic], card.slug.replaceAll('-', ' ')].join(' '));
    return words.every((word) => text.includes(word));
  });
  const matches = topic === 'all' ? found : found.filter((card) => card.topic === topic);
  const featured = topic === 'all' && !query.trim() ? highlights : [];

  function reset() {
    setQuery('');
    setTopic('all');
    const field = search.current;
    if (!field) return;
    field.focus({ preventScroll: true });
    if (field.getBoundingClientRect().top < 110) field.scrollIntoView({ block: 'center' });
  }

  function chooseTopic(next: Topic) {
    setTopic(next);
    // A sticky desktop index can be used from the middle of a long list.
    const host = matchMedia('(max-width:900px)').matches
      ? filters.current?.querySelector('.journal-topics')
      : filters.current?.parentElement;
    if (host && host.getBoundingClientRect().top < 0) host.scrollIntoView({ block: 'start' });
  }

  return (
    <div className="inside journal">
      <PageHeader
        eyebrow={g.eyebrow}
        title={g.hubTitle}
        subtitle={g.hubSubtitle}
        signal={(topics.indexOf(topic) + 1 - matches.length / guides.length) / topics.length}
      >
        <div className="journal-search">
          <svg
            aria-hidden="true"
            width="21"
            height="21"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" strokeLinecap="round" />
          </svg>
          <input
            ref={search}
            type="search"
            autoComplete="off"
            placeholder={labels.placeholder}
            aria-label={labels.placeholder}
            aria-controls="journal-results"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
              const results = document.getElementById('journal-results');
              results?.focus({ preventScroll: true });
              results?.scrollIntoView({ block: 'start' });
            }}
          />
          <button type="button" hidden={!query} onClick={reset} aria-label={c.clear}>
            ×
          </button>
          <output>
            {matches.length} / {guides.length}
          </output>
        </div>
      </PageHeader>

      <div className="wrap journal-body">
        <aside className="journal-aside" ref={filters}>
          <div className="journal-topics" role="group" aria-label={g.eyebrow}>
            {topics.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={topic === key}
                aria-controls="journal-results"
                onClick={() => chooseTopic(key)}
              >
                {c.topics[key]}
                <span>{key === 'all' ? found.length : found.filter((card) => card.topic === key).length}</span>
              </button>
            ))}
          </div>
          <Link to={localePath('/toiminimen-verolaskuri')} className="journal-calculator">
            <h2>{t.calc.hubCardTitle}</h2>
            <p>{t.calc.hubCardDesc}</p>
            <span>
              {t.calc.hubCardCta} <Arrow outward />
            </span>
          </Link>
        </aside>

        <div id="journal-results" tabIndex={-1}>
          {featured.length > 0 && (
            <section className="journal-highlights">
              <h2>{editorial[locale].highlights}</h2>
              {featured.map(({ slug, content, topic: subject }, i) => (
                <Link key={slug} to={localePath('/opas/' + slug)}>
                  <span className="journal-topic">{c.topics[subject]}</span>
                  <h3>{content[locale].title}</h3>
                  <p>{content[locale].description}</p>
                  <span className="journal-read">{g.read} <Arrow outward /></span>
                  <span aria-hidden="true" className="journal-number">0{i + 1}</span>
                </Link>
              ))}
            </section>
          )}
          <div className="journal-catalog">
            {matches.filter((article) => !featured.includes(article)).map(({ slug, content, topic: subject }) => (
              <Link key={slug} to={localePath('/opas/' + slug)} className="journal-entry">
                <div>
                  <span className="journal-topic">{c.topics[subject]}</span>
                  <h2>{content[locale].title}</h2>
                  <p>{content[locale].description}</p>
                </div>
                <span className="journal-read">
                  <span>{g.read}</span>
                  <Arrow outward />
                </span>
              </Link>
            ))}
          </div>
          {!matches.length && (
            <div className="journal-empty">
              <p>{labels.empty}</p>
              <button type="button" className="inside-link" onClick={reset}>
                {c.clear} <Arrow />
              </button>
            </div>
          )}
        </div>
      </div>
      <CtaBand />
    </div>
  );
}
