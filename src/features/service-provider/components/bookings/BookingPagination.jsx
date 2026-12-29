import { useRef } from "react";
import Icon from "../../../admin/components/Icon";
import { pageWindow } from "../../utils/bookingSelectors";
import b from "../../styles/ManageBookings.module.css";

export default function BookingPagination({ page, pages, onPage }) {
  const nav = useRef(null);
  const go = (next) => {
    onPage(next);
    // The first and last page remove or disable the button that was just used.
    setTimeout(() => document.activeElement === document.body && nav.current?.querySelector("[aria-current]").focus(), 50);
  };
  return (
    <nav className={b.pages} aria-label="Booking pages" ref={nav}>
      {page > 1 && <button type="button" onClick={() => go(page - 1)}><Icon name="arrowLeft" size={16} /> Previous</button>}
      {pageWindow(page, pages).map((number) => (
        <button key={number} type="button" aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined} onClick={() => number !== page && go(number)}>
          {number}
        </button>
      ))}
      <button type="button" disabled={page === pages} onClick={() => go(page + 1)}>Next <Icon name="arrowRight" size={16} /></button>
    </nav>
  );
}
