import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n/context';
import { bookkeepingCheckPath, checkFormats, checkLink } from '../../i18n/checkLink';
import { Arrow } from '../../pages/InsideDetails';
import { offerFiles } from './pendingFiles';
import ReviewPortfolio from '../../signature/ReviewPortfolio';
import FileDropOverlay from './FileDropOverlay';
import { useWindowFileDrop } from './useWindowFileDrop';
import './home-check.css';

export default function HomeCheckDrop() {
  const { locale, localePath } = useI18n();
  const copy = checkLink[locale];
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const path = localePath(bookkeepingCheckPath);

  function accept(files: FileList | File[] | null) {
    if (!files?.length) return;
    offerFiles(Array.from(files));
    navigate(path);
  }
  const dragging = useWindowFileDrop(accept);

  return (
    <section className="home-check" aria-labelledby="home-check-title" data-dragging={dragging || undefined}>
      <FileDropOverlay show={dragging} text={copy.dropNow} />
      <div className="wrap">
        <div className="home-check-intro">
          <p className="kicker">{copy.privacy}</p>
          <h2 id="home-check-title"><Link to={path}>{copy.title}</Link></h2>
          <p>{copy.intro}</p>
          <input type="file" multiple hidden ref={input} onChange={event => {
            accept(event.target.files);
            event.target.value = '';
          }} />
          <div className="rv-buttons">
            <button type="button" className="pill dark" onClick={() => input.current?.click()}>{copy.choose}<Arrow outward /></button>
            <Link className="further" to={path}>{copy.details}<Arrow /></Link>
          </div>
          <p className="rv-drop-line">{copy.dropLine}</p>
          <p className="rv-formats">{checkFormats}</p>
        </div>
        <div className="home-check-files">
          <ReviewPortfolio choose={()=>input.current?.click()} label={copy.choose} hint={copy.drop} dragging={dragging}/>
        </div>
      </div>
    </section>
  );
}
