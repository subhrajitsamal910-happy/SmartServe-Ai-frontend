/** Quotes a cell when needed and stops spreadsheets running text as a formula. */
function toCell(value) {
  let text = String(value ?? "");
  if (typeof value === "string" && /^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Downloads rows (the first one holds the headings) as a CSV file. */
export function downloadCsv(rows, filename) {
  const content = rows.map((row) => row.map(toCell).join(",")).join("\r\n");
  // The leading byte-order mark makes Excel read the file as UTF-8.
  const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
