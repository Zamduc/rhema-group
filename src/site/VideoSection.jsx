import { useEffect, useRef } from 'react';
import { ArrowUpRight, Film, Play } from 'lucide-react';
import { useSite } from './context.js';
import { Reveal } from '../lib/hooks.jsx';
import { safeUrl } from '../lib/helpers.js';
import { SectionHead } from './Brand.jsx';

export default function VideoSection({ playSignal }) {
  const { settings, services } = useSite();
  const { video, titles } = settings;
  const videoRef = useRef(null);

  useEffect(() => {
    if (playSignal && videoRef.current) {
      const el = videoRef.current;
      try {
        el.currentTime = 0;
      } catch {
        /* ignore */
      }
      el.play().catch(() => {});
    }
  }, [playSignal]);

  const play = () => {
    const el = videoRef.current;
    if (!el) return;
    try {
      el.currentTime = 0;
    } catch {
      /* ignore */
    }
    el.play().catch(() => {});
  };

  return (
    <section id="video" className="section video-sec">
      <div className="video-sec__decor" aria-hidden="true">
        <span className="video-sec__glow video-sec__glow--a" />
        <span className="video-sec__glow video-sec__glow--b" />
      </div>

      <div className="container video-sec__grid">
        <div className="video-sec__copy">
          <SectionHead light eyebrow="Film de présentation" title={video.title} intro={video.description} />

          <Reveal className="video-sec__services" delay={140}>
            {(services || []).map((s, i) => (
              <span key={s.id || i}>
                <em>{String(i + 1).padStart(2, '0')}</em>
                {s.title}
              </span>
            ))}
          </Reveal>

          <Reveal className="video-sec__actions" delay={200}>
            <button type="button" className="btn btn--lime btn--lg" onClick={play}>
              <Play size={18} fill="currentColor" aria-hidden="true" />
              Lire la vidéo
            </button>
            <a href="#contact" className="btn btn--ghost-light btn--lg">
              Demander un devis
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </Reveal>

          <Reveal as="p" className="video-sec__note" delay={250}>
            <Film size={17} aria-hidden="true" />
            {video.note || titles.videoNote}
          </Reveal>
        </div>

        <Reveal className="video-sec__player" delay={120}>
          <div className="video-sec__halo" aria-hidden="true" />
          <div className="video-sec__frame">
            <video
              ref={videoRef}
              src={safeUrl(video.url, '/videos/rhema-presentation.mp4')}
              poster={safeUrl(video.poster, '/videos/rhema-presentation-poster.jpg')}
              controls
              playsInline
              preload="metadata"
              aria-label={`Vidéo de présentation : ${video.title}`}
            >
              Votre navigateur ne prend pas en charge la lecture de vidéos.
            </video>
          </div>
          <div className="video-sec__badge">
            <strong>{video.duration || '41 s'}</strong>
            <span>de présentation</span>
          </div>
          <span className="video-sec__tag video-sec__tag--top">6 services</span>
          <span className="video-sec__tag video-sec__tag--bottom">1 seul partenaire</span>
        </Reveal>
      </div>
    </section>
  );
}
