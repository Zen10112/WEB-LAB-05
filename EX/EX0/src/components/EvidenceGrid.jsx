import { EvidenceCard } from './EvidenceCard.jsx';

export function EvidenceGrid({ clips, page, pageSize = 6 }) {
  const totalPages = Math.ceil(clips.length / pageSize) || 1;
  // Normalize the local parameter before slicing. Props and source data stay intact.
  page = Math.min(Math.max(page, 1), totalPages);
  const startIdx = (page - 1) * pageSize;
  const visibleItems = clips.slice(startIdx, startIdx + pageSize);

  return (
    <div className="evidence-container">
      <div className="grid-layout">
        {visibleItems.map(clip => (
          <EvidenceCard key={clip._id} clip={clip} />
        ))}
      </div>
      {clips.length === 0 && <p>No evidence items to display.</p>}
    </div>
  );
}
