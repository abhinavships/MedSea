// src/components/ui/Pagination.jsx

export default function Pagination({ page, totalPages, onPage }) {
  if (totalPages <= 1) return null;
  return (
    <div className="pagination">
      <div className="page-btn" onClick={() => onPage(Math.max(1, page - 1))}>‹</div>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <div key={n} className={`page-btn ${page === n ? "active" : ""}`} onClick={() => onPage(n)}>
          {n}
        </div>
      ))}
      <div className="page-btn" onClick={() => onPage(Math.min(totalPages, page + 1))}>›</div>
    </div>
  );
}
