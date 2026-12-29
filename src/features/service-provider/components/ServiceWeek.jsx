import { useEffect, useRef } from "react";
import Icon from "../../admin/components/Icon";
import { shortDate, weekdayName, weekOf } from "../utils/providerSchedule";
import c from "../styles/ActiveServices.module.css";

/** Monday to Sunday of the selected week. */
export default function ServiceWeek({ date, today, onSelect }) {
  const strip = useRef(null);
  const selected = useRef(null);

  // On narrow screens the strip scrolls. Only the strip moves, never the page.
  useEffect(() => {
    const box = strip.current;
    const day = selected.current;
    box.scrollLeft = day.offsetLeft - (box.clientWidth - day.offsetWidth) / 2;
  }, [date]);

  return (
    <div className={c.week} ref={strip} role="group" aria-label="Choose a day">
      {weekOf(date).map((day) => (
        <button
          key={day}
          ref={day === date ? selected : undefined}
          type="button"
          aria-pressed={day === date}
          aria-current={day === today ? "date" : undefined}
          onClick={() => onSelect(day)}
        >
          <Icon name="calendar" size={19} />
          <span>{weekdayName(day)}<br />({shortDate(day)})</span>
        </button>
      ))}
    </div>
  );
}
