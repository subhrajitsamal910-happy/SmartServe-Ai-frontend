import { useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { ENTITIES, matches } from "../utils/entities";
import { formatCurrency, formatNumber } from "../utils/format";
import { statusLabel } from "../utils/providers";
import Dialog from "./Dialog";
import ListControls from "./ListControls";
import StatusPill from "./StatusPill";
import s from "../styles/AdminDashboard.module.css";

const ALL = "All";
const BATCH = 50; // rows added at a time, so long lists open quickly

/** Searchable, filterable list of customers, providers, services, bookings or payments. */
export default function RecordsPanel({ entity, title, status: initialStatus = ALL, category }) {
  const { data, pushPanel, openPanel } = useDashboard();
  const config = ENTITIES[entity];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [limit, setLimit] = useState(BATCH);

  const records = category ? data[entity].filter((record) => record.category === category) : data[entity];
  // Keep the chosen status listed even after its last record changes state.
  const statuses = [...new Set([initialStatus, ...records.map((record) => record.status)])].filter((item) => item !== ALL);
  const visible = records.filter(
    (record) => (status === ALL || record.status === status) && matches(record, query),
  );
  const total = config.stat && data.stats[config.stat].value;
  const addPanel = { providers: "addProvider", services: "addService" }[entity];

  return (
    <Dialog title={title ?? config.title} icon={config.icon} variant="drawer">
      {config.stat && (
        <p className={s.summaryStrip}>
          <strong>{entity === "payments" ? formatCurrency(total) : formatNumber(total)}</strong>
          <span>
            {entity === "payments" ? "total platform revenue" : `total ${entity}`} · {formatNumber(records.length)} sample records
          </span>
        </p>
      )}
      <ListControls
        query={query}
        onQuery={setQuery}
        label={`Search ${entity}`}
        select={{
          label: "Filter by status",
          value: status,
          onChange: setStatus,
          options: [ALL, ...statuses].map((value) => ({ value, label: value === ALL ? "All statuses" : statusLabel(value) })),
        }}
      />
      {visible.length === 0 ? (
        <p className={s.empty}>No matching {entity}.</p>
      ) : (
        <ul className={s.recordList}>
          {visible.slice(0, limit).map((record) => (
            <li key={record.id}>
              <button type="button" onClick={() => pushPanel({ type: "record", entity, id: record.id })}>
                <span className={s.eventText}>
                  <strong>{config.name(record)}</strong>
                  <span>{config.summary(record)}</span>
                </span>
                <span className={s.recordEnd}>
                  {config.value(record) && <b>{config.value(record)}</b>}
                  <StatusPill status={record.status} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {visible.length > limit && (
        <button type="button" className={s.linkButton} onClick={() => setLimit(limit + BATCH)}>
          Show more ({formatNumber(visible.length - limit)} left)
        </button>
      )}
      {addPanel && (
        <button type="button" className={s.primaryButton} onClick={() => openPanel({ type: addPanel })}>
          Add {config.singular}
        </button>
      )}
    </Dialog>
  );
}
