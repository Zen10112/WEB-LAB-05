import { ReelCard } from './ReelCard.jsx';
import '../styles/Reels.css';

export function ReelsFeed({
  reels,
  onEndorse,
  endorsedIds,
  pendingIds,
  endorseMessages,
}) {
  return (
    <section className="reels-feed" aria-label="Telemetry evidence reels">
      {reels.map((reel) => (
        <ReelCard
          key={reel._id}
          reel={reel}
          onEndorse={onEndorse}
          isEndorsed={Boolean(endorsedIds?.has(reel._id))}
          isEndorsing={Boolean(pendingIds?.has(reel._id))}
          endorseMessage={endorseMessages?.[reel._id] || ''}
        />
      ))}
    </section>
  );
}
