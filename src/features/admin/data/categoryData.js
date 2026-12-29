// Starting details for the project's service categories (see SERVICE_CATEGORIES).
// Descriptions, statuses and dates are demo examples. Service counts are never
// stored here: they always come from the services that belong to a category.

const DETAILS = {
  Plumbing: { imageKey: "plumbing", createdAt: "2026-01-12", description: "Fix leaks, install fittings and repair pipes." },
  Cleaning: { imageKey: "home-cleaning", createdAt: "2026-01-10", description: "Professional cleaning services for homes and apartments." },
  Electrical: { imageKey: "electrical", createdAt: "2026-01-08", description: "Safe and reliable electrical work for homes and offices." },
  "Car Services": { imageKey: "car-services", createdAt: "2026-01-05", description: "Complete car care and service, including routine maintenance." },
  "Pet Care": { imageKey: "pet-care", createdAt: "2026-01-03", description: "Pet grooming and care services for dogs and cats.", status: "Inactive" },
  "Computer Repair": { createdAt: "2026-01-02", description: "Laptop and desktop diagnosis and repair." },
  Painting: { imageKey: "painting", createdAt: "2026-01-01", description: "Interior and exterior painting for homes." },
  Catering: { imageKey: "catering", createdAt: "2025-12-31", description: "Meal preparation and catering for events." },
  "AC Repair": { imageKey: "ac-repair", createdAt: "2025-12-30", description: "Air conditioner repairs, cleaning and servicing." },
};

const FIRST_ID = 101;

/**
 * One-time addition of category records to a saved dashboard. Categories that
 * saved services or providers already use are included, so no link is lost.
 */
export function addCategories(state, defaults) {
  const used = [...state.services, ...state.providers].map((record) => record.category).filter(Boolean);
  const names = [...new Set([...defaults, ...used])];
  state.categories = names.map((name, index) => ({
    id: `CT${FIRST_ID + index}`,
    name,
    description: "",
    status: "Active",
    imageKey: "",
    imageId: "",
    createdAt: "2025-12-30",
    ...DETAILS[name],
  }));
  state.lastCategoryNumber = FIRST_ID + names.length - 1;
  state.categoriesVersion = 1;
  return state;
}
