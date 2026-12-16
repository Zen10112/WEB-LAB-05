import { ReelCard } from './ReelCard.jsx';
import '../styles/Reels.css';

export function ReelsFeed({ reels }) {
  return (
    <section className="reels-feed" aria-label="Telemetry evidence reels">
      {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} />
      ))}
    </section>
  );
}
