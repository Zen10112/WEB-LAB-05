export function ReelCard({ reel }) {
  const titleId = `reel-title-${reel._id}`;
  const noteId = `reel-note-${reel._id}`;

  return (
    <article className="reel-card" aria-labelledby={titleId}>
      <header className="reel-header">
        <div>
          <p className="archive-name">Himass &amp; TanVuu · Handcam POV</p>
          <p className="demo-label">Illustrative footage · sample data</p>
        </div>
        <a className="reel-help-link" href="#reels-info">About these clips</a>
      </header>

      <div className="reel-video-frame">
        <video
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
        </div>
        <div className="reel-endorsement">
          <button type="button" disabled aria-describedby={noteId}>
            Endorse
          </button>
          <p className="endorsement-count">{reel.endorsements} endorsements <span>(sample)</span></p>
          <p id={noteId} className="endorsement-note">Endorsement API pending</p>
        </div>
      </div>
    </article>
  );
}
