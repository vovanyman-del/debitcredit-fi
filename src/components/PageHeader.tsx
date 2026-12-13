import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { byPage } from '../signature/sculptures';
import Sculpture from '../signature/Sculpture';

export default function PageHeader({ eyebrow, title, subtitle, children, signal }: {
  signal?: number;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  const { pathname } = useLocation();
  const slug = pathname.split('/').filter(Boolean).at(-1) || '';
  const shape = byPage[slug] ?? 'crown';
  return (
    <section className="page-sky" data-cover={slug}>
      <Sculpture shape={shape} signal={signal}/>
      <div className="wrap">
        <div>
          {eyebrow && eyebrow.toLowerCase() !== title.toLowerCase() && <p className="kicker">{eyebrow}</p>}
          <h1>{title}</h1>
          {subtitle && <p className="page-intro">{subtitle}</p>}
          {children && <div className="lead-actions mt-6">{children}</div>}
        </div>
      </div>
    </section>
  );
}
