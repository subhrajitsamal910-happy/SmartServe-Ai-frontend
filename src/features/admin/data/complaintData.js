// Fictional demo complaints. The people, IDs and messages are examples only.

export const COMPLAINT_STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];
export const CLOSED_STATUSES = ["Resolved", "Rejected"];
export const COMPLAINT_CATEGORIES = ["Plumbing", "Home Cleaning", "Electrical", "Car Service", "Pet Care"];

export const STATUS_STYLES = {
  Pending: { icon: "clock", color: "#6B38F4" },
  "In Progress": { icon: "history", color: "#4263EB" },
  Resolved: { icon: "checkCircle", color: "#16A875" },
  Rejected: { icon: "xCircle", color: "#F0527A" },
};

export const CATEGORY_STYLES = {
  Plumbing: { icon: "droplet", tone: "blue" },
  "Home Cleaning": { icon: "home", tone: "green" },
  Electrical: { icon: "bolt", tone: "orange" },
  "Car Service": { icon: "car", tone: "purple" },
  "Pet Care": { icon: "paw", tone: "pink" },
};

export const PRIORITY_TONES = { High: "red", Medium: "orange", Low: "green" };

// Illustrative comparisons with the previous period; there is no real history yet.
export const DEMO_COMPARISONS = { total: 12, pending: 5, resolved: 8 };

const DAY = 86_400_000;
const HOUR = 3_600_000;

export function seedComplaints() {
  const customers = [
    ["Priya Das", "priya"], ["Rahul Mehta", "rahul"], ["Ankit Kumar", "ankit"],
    ["Sneha Patel", "sneha"], ["Amit Singh", "amit"], ["Aditi Roy"], ["Neel Das"],
    ["Meera Nair"], ["Ravi Verma"], ["Riya Mishra"], ["Arun Sen"], ["Isha Rao"],
    ["Rohan Dash"], ["Diya Patnaik"], ["Maya Joshi"], ["Sahil Jain"], ["Leena Paul"],
  ];
  const providers = [
    ["Amit Sharma", "PRV101"], ["Sneha Patnaik", "PRV108"], ["Rohit Kumar", "PRV105"], ["Priya Das", "PRV102"],
    ["Kiran Sahu", "PRV112"], ["Kabir Singh", "PRV120"], ["Sunita Paul", "PRV107"], ["Nisha Roy", "PRV106"],
  ];
  const issues = [
    ["Water leakage again", "Tap still dripping", "Loose pipe fitting", "Drain blocked after repair"],
    ["Not satisfied with service", "Kitchen floor missed", "Cleaning supplies missing", "Bedroom left unfinished"],
    ["Delayed response", "Switch still faulty", "Light fixture not installed", "Technician missed appointment"],
    ["Poor service quality", "Unexpected cleaning fee", "Vehicle returned late", "Interior still dusty"],
    ["Pet not taken care properly", "Grooming appointment missed", "Walk shorter than booked", "Feeding instructions missed"],
  ];
  // The first five rows are fixed; the rest are spread over the statuses.
  const firstProviders = [0, 1, 2, 3, 0];
  const firstStatuses = ["Pending", "Resolved", "In Progress", "Resolved", "Rejected"];
  const firstPriorities = ["High", "Medium", "Medium", "Low", "Low"];
  const otherStatuses = [
    ...Array(17).fill("Pending"),
    ...Array(11).fill("In Progress"),
    ...Array(9).fill("Resolved"),
    ...Array(3).fill("Rejected"),
  ];
  const resolutionHours = [24, 48, 36, 60, 30, 42, 52, 54, 32, 48, 49];
  const newest = Date.parse("2026-12-28T09:00:00+05:30");
  let resolvedIndex = 0;

  return Array.from({ length: 45 }, (_, i) => {
    const categoryIndex = i % COMPLAINT_CATEGORIES.length;
    const [customerName, portrait = null] = customers[i % customers.length];
    const [providerName, providerId] = providers[i < 5 ? firstProviders[i] : (i * 3) % providers.length];
    const status = i < 5 ? firstStatuses[i] : otherStatuses[((i - 5) * 13) % otherStatuses.length];
    const created = newest - i * DAY;
    return {
      id: `CMP${String(i + 1).padStart(3, "0")}`,
      customerId: `CUS${String(1 + (i % customers.length)).padStart(3, "0")}`,
      customerName,
      portrait,
      customerEmail: `${customerName.toLowerCase().replace(" ", ".")}@example.com`,
      providerName,
      providerId,
      category: COMPLAINT_CATEGORIES[categoryIndex],
      issue: issues[categoryIndex][Math.floor(i / 5) % 4],
      status,
      priority: i < 5 ? firstPriorities[i] : ["Medium", "High", "Low"][i % 3],
      createdAt: new Date(created).toISOString(),
      resolvedAt:
        status === "Resolved" ? new Date(created + resolutionHours[resolvedIndex++] * HOUR).toISOString() : null,
      unread: i === 0 || i === 2,
      replies: [],
      history: [],
    };
  });
}
