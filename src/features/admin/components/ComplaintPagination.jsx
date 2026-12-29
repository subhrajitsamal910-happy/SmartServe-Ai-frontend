import { pageWindow } from "../utils/complaints";
import c from "../styles/AdminComplaints.module.css";

export default function ComplaintPagination({ page, pages, onPage }) {
  return (
    <nav className={c.pagination} aria-label="Complaint pages">
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)}>Previous</button>
      {pageWindow(page, pages).map((number, index) =>
        number === null ? (
          <span key={`gap-${index}`} aria-hidden="true">…</span>
        ) : (
          <button
            key={number}
            type="button"
            aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPage(number)}
          >
            {number}
          </button>
        ),
      )}
      <button type="button" disabled={page === pages} onClick={() => onPage(page + 1)}>Next</button>
    </nav>
  );
}
