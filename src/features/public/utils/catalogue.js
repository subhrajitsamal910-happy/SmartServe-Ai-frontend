const clean = (text) => text.trim().replace(/\s+/g, " ").toLowerCase();

/** "Home Cleaning" and "home-cleaning" are the same category. */
export const toSlug = (name) => clean(name ?? "").replaceAll(" ", "-");

export const categoryLink = (name) => `/services?category=${toSlug(name)}`;

/** The services of a category (all when it is empty or unknown) that contain every word of the query. */
export function findServices(services, { query = "", category = "" }) {
  const words = clean(query).split(" ").filter(Boolean);
  const slug = toSlug(category);
  const known = services.some((service) => toSlug(service.category) === slug);
  return services.filter((service) => {
    if (known && toSlug(service.category) !== slug) return false;
    const text = clean(`${service.name} ${service.category} ${service.description}`);
    return words.every((word) => text.includes(word));
  });
}
