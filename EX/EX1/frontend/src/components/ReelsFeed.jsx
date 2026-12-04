import { ReelCard } from './ReelCard.jsx';

export function ReelsFeed({ reels }) {
  return (
    <div className="reels-feed" role="region" aria-label="Vertical handcam reels" tabIndex={0}>
      {reels.map(reel => <ReelCard key={reel._id} reel={reel} />)}
      <section id="reels-info" className="reels-info" aria-labelledby="reels-info-title">
        <div>
          <h2 id="reels-info-title">Handcam POV layout study</h2>
          <p>This student project explores a technical archive interface for Himass and TanVuu.</p>
          <p>All three reels reuse generic public-domain keyboard footage as a layout placeholder. Titles and endorsement counts are demonstration data.</p>
          <p>Clips play muted when at least 75% visible and pause when leaving that range. Native controls remain available. Scroll vertically to move between reels.</p>
          <a href="https://commons.wikimedia.org/wiki/File:Speed_typing_with_dvorak.webm">
            Footage by Enteryourname0000 · CC0
          </a>
        </div>
      </section>
    </div>
  );
}
