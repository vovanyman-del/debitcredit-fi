import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useI18n } from '../i18n/context';
import VaavoVideo from '../components/VaavoVideo';
import { VAAVO_SHORT_TOPICS, formatDuration, vaavoVideo } from '../data/vaavoVideos';
import { copy } from './copy';
import { portalCopy } from './portalCopy';

const reels = ['main', ...VAAVO_SHORT_TOPICS] as const;

export default function PortalFilms() {
  const { t, locale } = useI18n();
  const c = t.vaavo.video;
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState<number | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const title = (topic: (typeof reels)[number]) => (topic === 'main' ? c.mainLabel : c.shorts[topic]);

  // All four players keep their native controls, playback position and language-specific sources.
  // Switch visibility synchronously so Safari still treats play() as a user gesture.
  function play(index: number) {
    const players = screen.current?.querySelectorAll('video');
    if (!players) return;
    if (index !== selected) {
      players[selected].pause();
      flushSync(() => setSelected(index));
    }
    const video = players[index];
    if (!video.paused) return video.pause();
    void video.play().catch(() => {
      /* The user can retry with the native controls. */
    });
    const bounds = video.getBoundingClientRect();
    const top = document.querySelector('.masthead')?.getBoundingClientRect().bottom ?? 0;
    if (bounds.top < top || bounds.bottom > innerHeight) video.scrollIntoView({ block: 'center' });
  }

  return (
    <section className="portal-films wrap" id="video" aria-labelledby="vaavo-video">
      <div className="portal-intro">
        <div>
          <p className="kicker">{copy[locale].videos}</p>
          <h2 className="portal-heading" id="vaavo-video">
            {c.title}
          </h2>
        </div>
        <p>{c.intro}</p>
      </div>
      <div className="portal-cinema">
        <figure>
          <div className="portal-player" ref={screen}>
            {reels.map((topic, index) => (
              <div
                key={topic}
                id={'portal-film-' + topic}
                hidden={index !== selected}
                onPlayCapture={() => setPlaying(index)}
                onPauseCapture={() => setPlaying((now) => (now === index ? null : now))}
                onTimeUpdateCapture={(event) => {
                  const video = event.target as HTMLVideoElement;
                  const fraction = video.duration ? video.currentTime / video.duration : 0;
                  menu.current?.children[index]?.setAttribute('style', '--watched:' + fraction);
                }}
              >
                <VaavoVideo topic={topic} title={title(topic)} />
              </div>
            ))}
          </div>
          <figcaption>{c.disclaimer}</figcaption>
        </figure>
        <div className="portal-index">
          <h3>{c.moreTitle}</h3>
          <p>{c.moreIntro}</p>
          <div ref={menu}>
            {reels.map((topic, index) => (
              <button
                type="button"
                key={topic}
                onClick={() => play(index)}
                aria-current={index === selected}
                aria-controls={'portal-film-' + topic}
                aria-label={(playing === index ? portalCopy[locale].pause : c.play) + ' · ' + title(topic)}
              >
                <span aria-hidden="true">
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d={playing === index ? 'M3 2h3.5v12H3zm6 0h3.5v12H9z' : 'M3.5 2 14 8 3.5 14Z'} />
                  </svg>
                </span>
                {title(topic)}
                <time>{formatDuration(vaavoVideo(locale, topic).seconds)}</time>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
