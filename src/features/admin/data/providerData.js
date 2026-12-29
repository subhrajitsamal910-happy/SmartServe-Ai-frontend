// Demo fixtures for Provider Management. All people and contact details are fictional.

const DAY = 86_400_000;

// Shown on the summary cards for the demo list only; there is no earlier period to compare with.
export const DEMO_TRENDS = { total: 12, Approved: 10 };

// IDs match the ones the demo complaints already use for the same people.
const featured = [
  ["PRV105", "Rohit Kumar", "rohit", "Plumbing", ["Plumbing Service", "Electrical Service"], 4.8, 320, "Verified", "2026-12-15", "Bhubaneswar", "Nayapalli", 8],
  ["PRV102", "Priya Das", "priya", "Cleaning", ["Home Cleaning"], 4.7, 245, "Verified", "2026-12-14", "Cuttack", "College Square", 6],
  ["PRV101", "Amit Sharma", "amit", "Car Services", ["Car Service"], 4.6, 210, "Pending", "2026-12-13", "Pune", "Baner", 5],
  ["PRV108", "Sneha Patnaik", "sneha", "Pet Care", ["Pet Care"], 4.5, 180, "Verified", "2026-12-12", "Bhubaneswar", "Jayadev Vihar", 4],
  ["PRV103", "Rahul Mehta", "rahul", "Electrical", ["Electrical Service"], 4.4, 150, "Suspended", "2026-12-12", "Mumbai", "Powai", 9],
].map(([id, name, portrait, category, services, rating, reviews, status, joinedOn, city, address, experience], index) => ({
  id,
  name,
  email: `${name.toLowerCase().replace(" ", ".")}.pro@example.com`,
  mobile: String(9876512001 + index),
  category,
  service: services[0],
  services,
  experience,
  city,
  address,
  status,
  portrait,
  rating,
  reviews,
  joinedOn,
}));

// Extra details for the dashboard's original six providers.
const originalDetails = {
  PR1240: { joinedOn: "2026-12-11", rating: null, reviews: 0 },
  PR1239: { joinedOn: "2026-12-11", rating: null, reviews: 0 },
  PR1238: { joinedOn: "2026-12-11", rating: null, reviews: 0 },
  PR1237: { joinedOn: "2026-12-10", rating: 4.6, reviews: 132 },
  PR1236: { joinedOn: "2026-12-10", rating: 4.5, reviews: 118 },
  PR1235: { joinedOn: "2026-12-10", rating: 4.3, reviews: 96 },
};

const firstNames = ["Arjun", "Kavya", "Manoj", "Divya", "Suresh", "Pooja", "Nikhil", "Lakshmi", "Vikram", "Meera", "Ajay", "Swati", "Deepak", "Nandini", "Harish", "Rekha", "Tarun", "Isha", "Gopal", "Anita", "Farhan", "Leela", "Sameer"];
const lastNames = ["Reddy", "Joshi", "Nayak", "Iyer", "Khan", "Mishra", "Gupta", "Pillai", "Sahoo", "Bose", "Kulkarni", "Rao", "Chawla", "Thomas", "Jena", "Desai", "Yadav", "Menon", "Roy"];
const work = [
  ["Plumbing", ["Plumbing Service"]],
  ["Cleaning", ["Home Cleaning"]],
  ["Electrical", ["Electrical Service"]],
  ["Car Services", ["Car Service"]],
  ["Pet Care", ["Pet Care"]],
  ["Computer Repair", ["Computer Repair", "Electrical Service"]],
  ["Painting", ["House Painting"]],
  ["Catering", ["Event Catering"]],
  ["Plumbing", ["Plumbing Service", "House Painting"]],
  ["Computer Repair", ["Computer Repair"]],
];
const places = [["Bhubaneswar", "Khandagiri"], ["Cuttack", "Bidanasi"], ["Pune", "Hadapsar"], ["Mumbai", "Borivali"], ["Bengaluru", "Jayanagar"], ["Kolkata", "Salt Lake"], ["Hyderabad", "Madhapur"]];

// These people are named in the demo complaints.
const named = [["PRV112", "Kiran Sahu"], ["PRV120", "Kabir Singh"], ["PRV107", "Sunita Paul"], ["PRV106", "Nisha Roy"]];

// With the 11 records above: 1,120 approved, 45 pending, 35 suspended, 40 rejected.
const GENERATED = 1229;
const statusAt = (slot) => {
  if (slot < 1114) return "Verified";
  if (slot < 1155) return "Pending";
  return slot < 1189 ? "Suspended" : "Rejected";
};

function generate(index) {
  const [id, name] = named[index] ?? [
    `PR${String(GENERATED - index).padStart(4, "0")}`,
    `${firstNames[index % firstNames.length]} ${lastNames[(index * 7) % lastNames.length]}`,
  ];
  // 1229 is prime, so every slot is used exactly once and statuses are spread out.
  const status = named[index] ? "Verified" : statusAt((index * 463) % GENERATED);
  const [category, services] = work[(index * 3) % work.length];
  const [city, address] = places[index % places.length];
  const rated = status === "Verified" || status === "Suspended";
  return {
    id,
    name,
    email: `${name.toLowerCase().replace(" ", ".")}.${index + 1}@example.com`,
    mobile: String(9876520000 + index),
    category,
    service: services[0],
    services: [...services],
    experience: 1 + (index % 15),
    city,
    address,
    status,
    rating: rated ? (32 + ((index * 5) % 13)) / 10 : null,
    reviews: rated ? 5 + ((index * 29) % 140) : 0,
    joinedOn: new Date(Date.UTC(2026, 11, 9) - Math.floor(index / 3) * DAY).toISOString().slice(0, 10),
  };
}

/** The full demo list of 1,240 providers, newest first. */
export function createProviderList(originals) {
  const generated = Array.from({ length: GENERATED }, (_, index) => generate(index));
  // The named people must be approved; swap so that the totals stay exact.
  const taken = named.map((_, index) => statusAt((index * 463) % GENERATED)).filter((status) => status !== "Verified");
  for (const status of taken) {
    const swap = generated.find((item, index) => index >= named.length && item.status === "Verified");
    Object.assign(swap, { status }, status !== "Suspended" && { rating: null, reviews: 0 });
  }
  // One pending applicant has a portrait for the verification queue.
  Object.assign(generated.find((item, index) => index >= named.length && item.status === "Pending"), {
    name: "Rohit Mehta",
    email: "rohit.mehta.pro@example.com",
    portrait: "rohitMehta",
    category: "Car Services",
    service: "Car Service",
    services: ["Car Service"],
  });
  return [
    ...featured.map((item) => ({ ...item, services: [...item.services] })),
    ...originals.map((item) => ({ ...item, services: [item.service], ...originalDetails[item.id] })),
    ...generated,
  ];
}

/**
 * One-time upgrade of a dashboard saved before this page existed. The sample
 * list is extended only when nobody has changed it. Otherwise every record is
 * kept as it is, and details that were never recorded stay empty.
 */
export function upgradeProviders(state, originals) {
  const untouched =
    state.providers.length === originals.length &&
    originals.every((seed) => {
      const saved = state.providers.find((item) => item.id === seed.id);
      return saved && Object.keys(seed).every((key) => saved[key] === seed[key]);
    });

  if (untouched) {
    state.providers = createProviderList(originals);
    state.providerTrends = DEMO_TRENDS;
  } else {
    const originalIds = new Set(originals.map((item) => item.id));
    state.providers = state.providers.map((item) => {
      // Providers added by hand left a dated entry in the activity history.
      const added =
        !originalIds.has(item.id) &&
        state.activities.find((entry) => entry.type === "provider" && entry.ref.id === item.id);
      return { services: [item.service], joinedOn: added ? indiaDay(added.time) : null, rating: null, reviews: 0, ...item };
    });
  }
  state.providerListVersion = 1;
  return state;
}

/** Calendar day in India as YYYY-MM-DD. */
export const indiaDay = (time = Date.now()) => new Date(time + 5.5 * 3_600_000).toISOString().slice(0, 10);
