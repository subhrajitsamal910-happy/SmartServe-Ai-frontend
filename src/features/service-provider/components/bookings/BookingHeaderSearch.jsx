import { useRef } from "react";
import Icon from "../../../admin/components/Icon";
import { useProviderUi } from "../../hooks/useProviderSchedule";
import p from "../../styles/ProviderLayout.module.css";

/** Header search of Manage Bookings. It is the same text as the one in the page's toolbar. */
export default function BookingHeaderSearch() {
  const { bookingQuery } = useProviderUi();
  const input = useRef(null);
  return (
    <form
      className={p.search}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        bookingQuery.apply(bookingQuery.text);
      }}
    >
      <Icon name="search" size={20} />
      <input
        ref={input}
        type="text"
        aria-label="Search bookings"
        placeholder="Search bookings..."
        autoComplete="off"
        value={bookingQuery.text}
        onChange={(event) => bookingQuery.change(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && bookingQuery.apply("")}
      />
      {bookingQuery.text && (
        <button
          type="button"
          className={p.clear}
          aria-label="Clear search"
          onClick={() => {
            bookingQuery.apply("");
            input.current.focus();
          }}
        >
          <Icon name="close" size={15} />
        </button>
      )}
    </form>
  );
}
