export function Pagination({ page, totalPages, onPageChange }) {
  const currentPage = Math.min(Math.max(page, 1), totalPages);

  return (
    <nav className="pagination" aria-label="Evidence pagination">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </button>
      <span role="status">Page {currentPage} of {totalPages}</span>
      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </button>
    </nav>
  );
}
