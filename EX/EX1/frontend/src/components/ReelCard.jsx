import { useEffect, useRef, useState } from 'react';
import { AudioMarquee } from './AudioMarquee.jsx';

export function ReelCard({ reel }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const lifecycleRef = useRef(0);
  const [endorsements, setEndorsements] = useState(reel.endorsements);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const requestRef = useRef(null);
  const titleId = `reel-title-${reel._id}`;
  const noteId = `reel-note-${reel._id}`;

  useEffect(() => () => requestRef.current?.abort(), []);

  async function endorse() {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setPending(true);
    setError('');
    try {
      const response = await fetch(`/api/v2/reels/${reel._id}/endorse`, {
        method: 'PATCH', signal: controller.signal,
      });
      if (!response.ok) throw new Error('Endorsement failed. Reload to check the saved count.');
      const updated = await response.json();
      if (!controller.signal.aborted) setEndorsements(updated.endorsements);
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message);
    } finally {
      requestRef.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  useEffect(() => {
    const video = videoRef.current;
    const lifecycle = ++lifecycleRef.current;
    let disposed = false;
    let shouldPlay = false;

    const observer = new IntersectionObserver(([entry]) => {
      if (disposed) return;
      shouldPlay = entry.isIntersecting && entry.intersectionRatio >= 0.75;
      if (shouldPlay) {
        video.play().then(() => {
          // A late play result must respect current visibility and lifecycle.
          if (lifecycle === lifecycleRef.current && !shouldPlay) video.pause();
        }).catch(() => {
          // Autoplay may be blocked. Native controls remain available.
        });
      } else {
        video.pause();
      }
    }, { threshold: 0.75 });

    observer.observe(containerRef.current);
    return () => {
      disposed = true;
      shouldPlay = false;
      observer.disconnect();
      video.pause();
    };
  }, [reel.videoUrl]);

  return (
    <article ref={containerRef} className="reel-card" aria-labelledby={titleId}>
      <header className="reel-header">
        <div>
          <p className="archive-name">Himass &amp; TanVuu · Handcam POV</p>
          <p className="demo-label">Illustrative footage · sample data</p>
        </div>
        <a className="reel-help-link" href="#reels-info">About these clips</a>
      </header>

      <div className="reel-video-frame">
        <video
          ref={videoRef}
          className="reel-video"
          src={reel.videoUrl}
          poster={reel.posterUrl}
          controls
          playsInline
          muted
          preload="metadata"
          aria-label={`${reel.title} — illustrative keyboard footage`}
        >
          Your browser cannot play this video. <a href={reel.videoUrl}>Download the demo clip</a>.
        </video>
      </div>

      <div className="reel-details">
        <div className="reel-copy">
          <p className="reel-label">{reel.label}</p>
          <h2 id={titleId}>{reel.title}</h2>
          <p>{reel.description}</p>
          <AudioMarquee text="Demo clip audio · Speed typing with dvorak" />
        </div>
        <div className="reel-endorsement">
          <button type="button" disabled={pending} onClick={endorse} aria-describedby={noteId}>
            {pending ? 'Sending…' : 'Endorse'}
          </button>
          <p className="endorsement-count" aria-live="polite">{endorsements} endorsements</p>
          <p id={noteId} className="endorsement-note">{error || 'Saved in MongoDB · demo record'}</p>
        </div>
      </div>
    </article>
  );
}
