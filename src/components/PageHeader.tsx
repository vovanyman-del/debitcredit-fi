import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { byPage } from '../signature/deskScenes';
import DeskScene from '../signature/DeskScene';

export default function PageHeader({ eyebrow, title, subtitle, children }: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  const { pathname } = useLocation();
  const slug = pathname.split('/').filter(Boolean).at(-1) || '';
  const scene = byPage[slug] ?? 'pile';
  return (
    <section className="page-sky" data-cover={slug}>
      <DeskScene key={scene} scene={scene} />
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
