import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { keepAmountsTogether, type Block } from '../data/guides/types';

/** Heading IDs also serve as entries in the localized table of contents. */
export default function GuideBlocks({ body }: { body: Block[] }) {
  const { localePath } = useI18n();
  return (
    <>
      {body.map((b, i) => {
        switch (b.t) {
          case 'h2':
            return (
              <h2
                key={i}
                id={'part-' + i}
                tabIndex={-1}
                className="mt-10 text-2xl sm:text-3xl font-bold tracking-tight text-ink-900"
              >
                {keepAmountsTogether(b.x)}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={i} className="mt-8 text-lg sm:text-xl font-bold text-ink-900">
                {keepAmountsTogether(b.x)}
              </h3>
            );
          case 'p':
            return (
              <p key={i} className="mt-4 text-ink-700 leading-relaxed">
                {keepAmountsTogether(b.x)}
              </p>
            );
          case 'ul':
            return (
              <ul key={i} className="mt-4 space-y-2.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3 text-ink-700 leading-relaxed">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    <span>{keepAmountsTogether(it)}</span>
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i} className="mt-4 space-y-2.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3 text-ink-700 leading-relaxed">
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700"
                    >
                      {j + 1}
                    </span>
                    <span className="pt-0.5">{keepAmountsTogether(it)}</span>
                  </li>
                ))}
              </ol>
            );
          case 'note':
            return (
              <p key={i} className="reader-note">
                {keepAmountsTogether(b.x)}
              </p>
            );
          case 'page':
            return (
              <p key={i} className="mt-4 text-ink-700 leading-relaxed">
                {keepAmountsTogether(b.x)}{' '}
                <Link to={localePath(b.to)} className="font-medium text-brand-700 underline underline-offset-4 hover:text-brand-600">
                  {b.label}
                </Link>.
              </p>
            );
          case 'links':
            return (
              <ul key={i} className="mt-4 space-y-2.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3 text-ink-700 leading-relaxed">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    <a
                      href={it.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-brand-700 underline underline-offset-4 hover:text-brand-600"
                    >
                      {keepAmountsTogether(it.label)}
                    </a>
                  </li>
                ))}
              </ul>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
