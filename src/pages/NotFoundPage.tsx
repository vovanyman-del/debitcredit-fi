import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import PageHeader from '../components/PageHeader';
import { Arrow } from './InsideDetails';

export default function NotFoundPage() {
  const { t, localePath } = useI18n();

  return (
    <div className="inside">
      <PageHeader eyebrow="404" title={t.common.notFoundTitle} subtitle={t.common.notFoundDesc}>
        <Link to={localePath('/')} className="inside-pill">
          {t.common.backToHome} <Arrow />
        </Link>
      </PageHeader>
    </div>
  );
}
