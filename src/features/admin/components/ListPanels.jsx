import { useState } from "react";
import { EVENT_TYPES } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import { countLabel, withLinks } from "../utils/categories";
import { matches } from "../utils/entities";
import { formatNumber } from "../utils/format";
import ActivityList from "./ActivityList";
import Dialog from "./Dialog";
import ListControls from "./ListControls";
import NotificationList from "./NotificationList";
import ServiceRanking from "./ServiceRanking";
import s from "../styles/AdminDashboard.module.css";

/** Searchable activity list with a type filter. */
export function ActivityHistory({ items, now, onSelect }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const visible = items.filter(
    (item) =>
      (type === "all" || item.type === type) &&
      matches({ title: item.title, description: item.description }, query),
  );

  return (
    <>
      <ListControls
        query={query}
        onQuery={setQuery}
        label="Search activities"
        select={{
          label: "Filter by type",
          value: type,
          onChange: setType,
          options: [
            { value: "all", label: "All types" },
            ...Object.entries(EVENT_TYPES).map(([value, { label }]) => ({ value, label })),
          ],
        }}
      />
      <ActivityList items={visible} now={now} onSelect={onSelect} />
    </>
  );
}

export function ActivitiesPanel() {
  const { data, openRecord } = useDashboard();
  return (
    <Dialog title="Activity History" icon="bolt" variant="drawer">
      <ActivityHistory items={data.activities} onSelect={(item) => openRecord(item.ref)} />
    </Dialog>
  );
}

export function NotificationsPanel() {
  const { data, openRecord, run } = useDashboard();
  const unread = data.notifications.some((item) => !item.read);
  return (
    <Dialog
      title="All Notifications"
      icon="bell"
      variant="drawer"
      footer={
        <button
          type="button"
          className={s.secondaryButton}
          disabled={!unread}
          onClick={() => run((api) => api.markAllNotificationsAsRead())}
        >
          Mark all as read
        </button>
      }
    >
      <NotificationList items={data.notifications} onSelect={(item) => openRecord(item.ref)} />
    </Dialog>
  );
}

const SORTS = {
  bookingsDesc: { label: "Most bookings", compare: (a, b) => a.rank - b.rank },
  bookingsAsc: { label: "Fewest bookings", compare: (a, b) => b.rank - a.rank },
  name: { label: "Name A–Z", compare: (a, b) => a.service.name.localeCompare(b.service.name) },
};

export function RankingPanel() {
  const { data, pushPanel } = useDashboard();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("bookingsDesc");
  const rows = data.services
    .map((service, index) => ({ rank: index + 1, service }))
    .filter(({ service }) => matches({ name: service.name, category: service.category }, query))
    .sort(SORTS[sort].compare);

  return (
    <Dialog title="Service Ranking" icon="star" wide>
      <ListControls
        query={query}
        onQuery={setQuery}
        label="Search services"
        select={{
          label: "Sort services",
          value: sort,
          onChange: setSort,
          options: Object.entries(SORTS).map(([value, { label }]) => ({ value, label })),
        }}
      />
      <ServiceRanking
        rows={rows}
        max={data.services[0]?.bookings}
        onSelect={(service) => pushPanel({ type: "record", entity: "services", id: service.id })}
      />
    </Dialog>
  );
}

/** Exact number of services per category, each opening the matching services. */
export function CategoriesPanel() {
  const { data, pushPanel } = useDashboard();
  const rows = withLinks(data.categories, data.services, data.providers);
  const total = rows.reduce((sum, row) => sum + row.services, 0);
  return (
    <Dialog title="Services by Category" icon="grid" variant="drawer">
      <p className={s.summaryStrip}>
        <strong>{formatNumber(total)}</strong>
        <span>{total === 1 ? "service" : "services"} listed in {rows.length} {rows.length === 1 ? "category" : "categories"}</span>
      </p>
      {rows.length === 0 && <p className={s.empty}>No categories yet.</p>}
      <ul className={s.recordList}>
        {rows.map(({ id, name, status, services: count }) => {
          const services = data.services.filter((service) => service.category === name);
          const bookings = services.reduce((total, service) => total + service.bookings, 0);
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => pushPanel({ type: "records", entity: "services", title: name, category: name })}
              >
                <span className={s.eventText}>
                  <strong>{name}</strong>
                  <span>{countLabel(count, "service")}{status === "Inactive" && " · Inactive"}</span>
                </span>
                <b>{formatNumber(bookings)} bookings</b>
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
