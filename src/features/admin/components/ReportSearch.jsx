import { useMemo, useRef, useState } from "react";
import { EVENT_TYPES } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import useDismiss from "../hooks/useDismiss";
import useReports from "../hooks/useReports";
import { matches } from "../utils/entities";
import { formatCurrency, formatNumber } from "../utils/format";
import { prefersReducedMotion } from "../utils/motion";
import Icon from "./Icon";
import { useOpenActivity } from "./ReportActivities";
import { useSummaryActions } from "./ReportSummary";
import s from "../styles/AdminDashboard.module.css";

const MAX_RESULTS = 8;

const SECTIONS = [
  { id: "report-bookings", title: "Bookings Overview", icon: "chart", words: "chart graph daily weekly monthly" },
  { id: "report-distribution", title: "Service Distribution", icon: "donut", words: "share donut category" },
  { id: "report-services", title: "Top Performing Services", icon: "trophy", words: "ranking best" },
  { id: "report-revenue", title: "Revenue Analytics", icon: "trend", words: "income earnings monthly" },
  { id: "report-activities", title: "Recent Activities", icon: "clock", words: "events history" },
];

function goToSection(id) {
  const heading = document.getElementById(id);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
}

/** Header search of the Reports page: sections, metrics, services and activities. */
export default function ReportSearch() {
  const { openPanel } = useDashboard();
  const { report, mode } = useReports();
  const metricActions = useSummaryActions(mode);
  const openActivity = useOpenActivity();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const text = query.trim();
  const showList = open && text !== "";
  const wrapperRef = useDismiss(showList, () => setOpen(false));

  const results = useMemo(() => {
    if (!text || !report) return [];
    const metric = (key, title, icon, value) => ({ key, title, icon, meta: `Metric · ${value}`, metric: key });
    const index = [
      ...SECTIONS.map((section) => ({ ...section, key: section.id, meta: "Report section", section: section.id })),
      metric("users", "Total Users", "users", formatNumber(report.users.value)),
      metric("providers", "Total Providers", "user", formatNumber(report.providers.value)),
      metric("bookings", "Total Bookings", "calendar", formatNumber(report.bookings.value)),
      metric("revenue", "Total Revenue", "rupee", formatCurrency(report.revenue.value)),
      ...report.services.map((service) => ({
        key: `service-${service.id}`,
        title: service.name,
        words: service.category,
        icon: "wrench",
        meta: `Service · ${formatNumber(service.bookings)} bookings`,
        service: service.id,
      })),
      ...report.activities.map((item) => ({
        key: `activity-${item.id}`,
        title: item.title,
        icon: EVENT_TYPES[item.type]?.icon ?? "info",
        meta: `Activity · ${item.description}`,
        activity: item,
      })),
    ];
    return index.filter(({ title, meta, words = "" }) => matches({ title, meta, words }, text)).slice(0, MAX_RESULTS);
  }, [report, text]);
  const current = Math.min(active, results.length - 1);

  const select = (result) => {
    setQuery("");
    setOpen(false);
    if (result.section) goToSection(result.section);
    else if (result.metric) metricActions[result.metric]();
    else if (result.service) openPanel({ type: "report", view: "service", id: result.service });
    else openActivity(result.activity);
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape") return setOpen(false);
    if (!showList || results.length === 0) return undefined;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(results[current]);
    }
    return undefined;
  };

  return (
    <div className={s.search} ref={wrapperRef}>
      <Icon name="search" size={19} />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search reports"
        aria-expanded={showList}
        aria-controls="report-search-results"
        aria-autocomplete="list"
        aria-activedescendant={showList && results.length > 0 ? `report-search-${current}` : undefined}
        autoComplete="off"
        placeholder="Search reports…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {query && (
        <button
          type="button"
          className={s.searchClear}
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            inputRef.current.focus();
          }}
        >
          <Icon name="close" size={15} />
        </button>
      )}
      {showList && (
        <div className={`${s.dropdown} ${s.searchResults}`}>
          {results.length === 0 && <p className={s.empty} role="status">No reports match “{text}”.</p>}
          <ul id="report-search-results" role="listbox" aria-label="Report search results">
            {results.map((result, index) => (
              <li
                key={result.key}
                id={`report-search-${index}`}
                role="option"
                aria-selected={index === current}
                className={index === current ? s.optionActive : ""}
                onPointerMove={() => setActive(index)}
                onClick={() => select(result)}
              >
                <Icon name={result.icon} size={18} />
                <span>
                  <strong>{result.title}</strong>
                  <small>{result.meta}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
