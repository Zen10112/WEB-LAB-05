import { useEffect, useRef, useState } from 'react';

export function ReelCard({
  reel,
  onEndorse,
  isEndorsed = false,
  isEndorsing = false,
  endorseMessage = '',
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const videoEl = videoRef.current;
    const containerEl = containerRef.current;
    if (!containerEl || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    let isVisible = false;
    let isMounted = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible =
          Boolean(entry?.isIntersecting) &&
          (entry.intersectionRatio === undefined || entry.intersectionRatio >= 0.75);
        isVisible = visible;

        if (visible) {
          const playPromise = videoEl?.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise
              .then(() => {
                if (!isMounted) return;
                if (isVisible) {
                  setIsPlaying(true);
                } else {
                  videoEl?.pause();
                  setIsPlaying(false);
                }
              })
              .catch((err) => {
                if (!isMounted) return;
                console.debug('Autoplay blocked', err);
                setMuted(true);
                setIsPlaying(false);
              });
          } else if (isMounted) {
            setIsPlaying(true);
          }
        } else {
          videoEl?.pause();
          if (isMounted) {
            setIsPlaying(false);
          }
        }
      },
      { threshold: 0.75 },
    );

    observer.observe(containerEl);

    return () => {
      isMounted = false;
      isVisible = false;
      observer.disconnect();
      videoEl?.pause();
    };
  }, []);

  function handleTogglePlayback() {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (isPlaying) {
      videoEl.pause();
      setIsPlaying(false);
      return;
    }

    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.debug('Playback blocked', err);
          setMuted(true);
          setIsPlaying(false);
        });
    } else {
      setIsPlaying(true);
    }
  }

  function handleToggleMute() {
    setMuted((prev) => !prev);
  }

  const syncSign = reel.syncOffsetMs >= 0 ? '+' : '';
  const tickerText = `#JusticeForHimassTanVuu • ${reel.playerTag} (${reel.tournamentStage}) • ${reel.fps} FPS • Recoil ${reel.verticalRecoilDeg}° • Sync ${syncSign}${reel.syncOffsetMs}ms`;

  return (
    <article ref={containerRef} className="reel-card" aria-label={reel.title}>
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
      />

      <div className="reel-overlay">
        <div className="telemetry-hud" aria-label="Recoil telemetry HUD">
          <span className="hud-badge hud-badge--tag">
            {reel.playerTag} · {reel.tournamentStage}
          </span>
          <span className="hud-badge">{reel.fps} FPS</span>
          <span className="hud-badge">Recoil: {reel.verticalRecoilDeg}°</span>
          <span className="hud-badge">
            Sync: {syncSign}
            {reel.syncOffsetMs}ms
          </span>
        </div>

        <div className="reel-footer">
          <div className="reel-meta">
            <h2 className="reel-title">{reel.title}</h2>
            {reel.banTimelineNote ? (
              <p className="reel-note">{reel.banTimelineNote}</p>
            ) : null}
            <div className="ticker-viewport">
              <div className="ticker-track">
                <span>{tickerText}</span>
                <span aria-hidden="true">{tickerText}</span>
              </div>
            </div>
          </div>

          <div className="reel-controls">
            <button
              type="button"
              className="reel-control-btn reel-control-btn--endorse"
              aria-pressed={isEndorsed}
              aria-label={`Endorse reel ${reel.title}`}
              disabled={isEndorsing}
              onClick={() => onEndorse?.(reel._id)}
            >
              {isEndorsing
                ? 'Signing...'
                : isEndorsed
                  ? `Signed (${reel.endorsements ?? 0})`
                  : `Endorse (${reel.endorsements ?? 0})`}
            </button>
            <button
              type="button"
              className="reel-control-btn"
              aria-pressed={isPlaying}
              aria-label="Toggle reel playback"
              onClick={handleTogglePlayback}
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              className="reel-control-btn"
              aria-pressed={muted}
              aria-label="Toggle reel audio"
              onClick={handleToggleMute}
            >
              {muted ? 'Muted' : 'Sound'}
            </button>
            {endorseMessage ? (
              <p className="endorse-feedback" role="status" aria-live="polite">
                {endorseMessage}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
