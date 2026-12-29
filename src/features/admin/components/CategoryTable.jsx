import { useEffect, useRef } from "react";
import { CATEGORY_STATUSES, formatDay } from "../utils/categories";
import { pageWindow } from "../utils/complaints";
import { formatNumber } from "../utils/format";
import CategoryImage from "./CategoryImage";
import CategorySearch from "./CategorySearch";
import Icon from "./Icon";
import c from "../styles/AdminServiceCategories.module.css";

export function CategoryStatus({ status }) {
  return (
    <>
      <span className={c.statusDot}><Icon name={status === "Active" ? "check" : "pause"} size={9} /></span>
      {status}
    </>
  );
}

function Row({ category, number, isNew, onView, onAction }) {
  const { id, name, description, services, status, createdAt } = category;
  const ref = useRef(null);

  useEffect(() => {
    if (isNew) ref.current.scrollIntoView({ block: "nearest" });
  }, [isNew]);

  return (
    <tr role="row" ref={ref} data-new={isNew || undefined}>
      <td role="cell" className={c.numberCell}>{formatNumber(number)}</td>
      <td role="cell" className={c.imageCell}>
        <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onView(id)}>
          <CategoryImage category={category} className={c.thumb} />
        </button>
      </td>
      <td role="cell" className={c.nameCell}>
        <button type="button" title={name} onClick={() => onView(id)}>{name}</button>
      </td>
      <td role="cell" className={c.textCell} title={description || undefined}>
        {description || <span className={c.muted}>No description</span>}
      </td>
      <td role="cell" className={c.countCell} data-label="Services">{formatNumber(services)}</td>
      <td role="cell" data-label="Status">
        <button
          type="button"
          className={c.status}
          data-status={status}
          title={status === "Active" ? "Deactivate" : "Activate"}
          aria-label={`${name} is ${status.toLowerCase()}. ${status === "Active" ? "Deactivate" : "Activate"}`}
          onClick={() => onAction("status", category)}
        >
          <CategoryStatus status={status} />
        </button>
      </td>
      <td role="cell" className={c.dateCell} data-label="Created On">{formatDay(createdAt)}</td>
      <td role="cell" className={c.actionCell}>
        <div className={c.actions}>
          <button type="button" data-action="view" title="View details" aria-label={`View ${name}`} onClick={() => onView(id)}>
            <Icon name="eye" size={17} />
          </button>
          <button type="button" data-action="edit" title="Edit" aria-label={`Edit ${name}`} onClick={() => onAction("edit", category)}>
            <Icon name="edit" size={16} />
          </button>
          <button type="button" data-action="delete" title="Delete" aria-label={`Delete ${name}`} onClick={() => onAction("delete", category)}>
            <Icon name="trash" size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}

const COLUMNS = ["#", "Image", "Category Name", "Description", "Services Count", "Status", "Created On", "Actions"];

/** Toolbar, one page of categories and pagination. `count` is the number of filtered rows. */
export default function CategoryTable({
  visible, count, start, page, pages, status, isEmpty, newId, onStatus, onPage, onView, onAction, onReset, onAddFirst, ref,
}) {
  return (
    <section className={c.list} aria-labelledby="category-list-title" ref={ref} tabIndex={-1}>
      <div className={c.toolbar}>
        <h2 id="category-list-title"><span className={c.tiles}><Icon name="grid" size={19} /></span> Service Categories</h2>
        <CategorySearch label="Search the category table" className={c.search} />
        <div className={c.select}>
          <select aria-label="Filter by status" value={status} onChange={(event) => onStatus(event.target.value)}>
            <option value="">All Status</option>
            {CATEGORY_STATUSES.map((item) => <option key={item}>{item}</option>)}
          </select>
          <Icon name="chevron" size={15} />
        </div>
      </div>

      {visible.length > 0 && (
        // Explicit roles keep the table readable for screen readers when it is laid out as cards.
        <table role="table" aria-labelledby="category-list-title">
          <thead role="rowgroup">
            <tr role="row">{COLUMNS.map((title) => <th key={title} role="columnheader" scope="col">{title}</th>)}</tr>
          </thead>
          <tbody role="rowgroup">
            {visible.map((category, index) => (
              <Row
                key={category.id}
                category={category}
                number={start + index + 1}
                isNew={category.id === newId}
                onView={onView}
                onAction={onAction}
              />
            ))}
          </tbody>
        </table>
      )}

      {visible.length === 0 && (
        <div className={c.empty}>
          <Icon name={isEmpty ? "grid" : "search"} size={26} />
          <p>{isEmpty ? "No categories yet" : "No matching categories"}</p>
          {isEmpty ? (
            <button type="button" onClick={onAddFirst}>Add the first category</button>
          ) : (
            <button type="button" onClick={onReset}>Clear Filters</button>
          )}
        </div>
      )}

      <footer className={c.footer}>
        <p role="status">
          Showing {visible.length === 0 ? 0 : start + 1} to {start + visible.length} of {formatNumber(count)} {count === 1 ? "category" : "categories"}
        </p>
        {visible.length > 0 && (
          <nav aria-label="Category pages">
            <button type="button" disabled={page === 1} aria-label="Previous page" onClick={() => onPage(page - 1)}>
              <Icon name="arrowLeft" size={15} />
            </button>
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
            <button type="button" disabled={page === pages} aria-label="Next page" onClick={() => onPage(page + 1)}>
              <Icon name="arrowRight" size={15} />
            </button>
          </nav>
        )}
      </footer>
    </section>
  );
}
