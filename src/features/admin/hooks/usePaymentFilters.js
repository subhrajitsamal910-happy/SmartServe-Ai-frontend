import { useSearchParams } from "react-router-dom";

// Custom React hook for payment filters and pagination

export default function usePaymentFilters() {
  const [params, setParams] = useSearchParams();

  // Read current filter values from the URL

  const filters = Object.fromEntries(
    ["q", "status", "method", "from", "to"].map(
      (key) => [key, params.get(key) || ""]
    )
  );

  // Update filters dynamically

  function update(changes, options) {
    const next = new URLSearchParams(params);

    // Return to the first page whenever filters change

    if (
      Object.keys(changes).some(
        (key) => key in filters
      )
    ) {
      next.delete("page");
    }

    // Add or remove filter parameters

    for (const [key, value] of Object.entries(changes)) {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }

    // Update URL without reloading the webpage

    setParams(next, {
      preventScrollReset: true,
      ...options,
    });
  }

  // Return filter values and available actions

  return {
    filters,

    update,

    // Clear all applied filters

    clear: () => setParams({}),

    // Current pagination page number

    page: Math.max(
      1,
      parseInt(params.get("page"), 10) || 1
    ),

    // Currently selected transaction ID

    view: params.get("view"),

    // Currently selected payment action

    action: params.get("action"),
  };
}

