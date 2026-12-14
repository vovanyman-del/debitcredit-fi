import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';
import { Arrow } from '../pages/InsideDetails';
import { portalCopy } from './portalCopy';
import { copy } from './copy';
import { destinations, productCopy } from './productCopy';
import { revealVideo } from './videoPosition';
import VaavoVideo from '../components/VaavoVideo';
import { vaavoVideo, VAAVO_SHORT_TOPICS, formatDuration, type VaavoVideoTopic } from '../data/vaavoVideos';

export default function Products() {
  const { t, locale, localePath } = useI18n();
  const c = copy[locale];
  const contents = productCopy[locale];
  const v = t.vaavo.video;
  const [selected, select] = useState<VaavoVideoTopic>('main');
  const screen = useRef<HTMLElement>(null);

  function play(topic: VaavoVideoTopic) {
    // Change the video while the click is still active, including on iOS.
    flushSync(() => select(topic));
    const video = screen.current?.querySelector('video');
    if (!video) return;
    if (!video.paused) return video.pause();
    void video.play().catch(() => { /* Keep native controls available. */ });
    revealVideo(video);
  }
  const label = (topic: VaavoVideoTopic) => topic === 'main' ? v.mainLabel : v.shorts[topic];
  const films = ['main', ...VAAVO_SHORT_TOPICS] as const;
  return (
    <section className="platform" id="products">
      <div className="wrap">
        <p className="kicker">{contents.kicker}</p>
        <div className="platform-intro">
          <h2>{t.nav.vaavo}<span>.</span></h2>
          <p>{c.content}</p>
        </div>
        <div className="screening">
          <div className="film-menu">
            <h3>{c.videos}</h3>
            {films.map(topic => (
              <button type="button" key={topic} aria-pressed={selected === topic} onClick={() => play(topic)}>
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M3.5 2L13 8 3.5 14z"/></svg>
                {label(topic)}
                <time>{formatDuration(vaavoVideo(locale,topic).seconds)}</time>
              </button>
            ))}
          </div>
          <figure ref={screen}>
            <div><VaavoVideo key={selected} topic={selected} title={label(selected)} /></div>
            <figcaption>{v.disclaimer}</figcaption>
          </figure>
        </div>
        <div className="capabilities">
          {contents.scenarios.map((s, i) => <div key={s.tab}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <Link className="further" to={localePath(i === 0 ? '/vaavo#tour' : destinations[i])}>
              {i === 0 ? portalCopy[locale].tour : s.link}<Arrow outward /></Link>
          </div>)}
        </div>
        <p className="connections">{contents.services}</p>
      </div>
    </section>
  );
}
