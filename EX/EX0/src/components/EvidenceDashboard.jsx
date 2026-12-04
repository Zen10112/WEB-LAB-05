import { useState } from 'react';
import { EvidenceGrid } from './EvidenceGrid.jsx';
import { Pagination } from './Pagination.jsx';

export function EvidenceDashboard({ clips, pageSize = 6, heading = 'Evidence samples' }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(clips.length / pageSize) || 1;
  const currentPage = Math.min(page, totalPages);

  // Correct only this component's page when data shrinks, before committing UI.
  if (page !== currentPage) {
    setPage(currentPage);
  }

  return (
    <section aria-labelledby="evidence-heading">
      <h2 id="evidence-heading">{heading}</h2>
      <EvidenceGrid clips={clips} page={currentPage} pageSize={pageSize} />
      <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}
