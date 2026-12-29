// SmartServe AI - Payment Management Demo Data

const featured = [
  [
    "Amit Sharma",
    "Plumbing",
    800,
    "UPI",
    "Success",
    "16:15",
    "amit",
  ],
  [
    "Priya Das",
    "Home Cleaning",
    1200,
    "Card",
    "Success",
    "15:50",
    "priya",
  ],
  [
    "Rohit Mehta",
    "Electrical",
    600,
    "UPI",
    "Pending",
    "15:20",
    "rahul",
  ],
  [
    "Sneha Patel",
    "Car Service",
    1500,
    "Wallet",
    "Success",
    "14:45",
    "sneha",
  ],
  [
    "Amit Singh",
    "Pet Care",
    700,
    "UPI",
    "Failed",
    "13:30",
    "ankit",
  ],
  [
    "Priya Das",
    "Cleaning",
    1000,
    "Card",
    "Success",
    "12:20",
    "priya",
  ],
];

// Available services

const services = [
  "Painting",
  "Catering",
  "AC Repair",
  "Car Service",
  "Plumbing",
  "Cleaning",
  "Electrical",
];

// Available payment methods

const methods = [
  "Card",
  "UPI",
  "Wallet",
  "Net Banking",
  "UPI",
];

// Customer information

const customers = [
  ...featured.slice(0, 5),
  ["Neha Verma"],
  ["Karan Mehta"],
  ["Anjali Nair"],
];

// Generate payment amounts while preserving exact totals

function amounts(count, total, status) {
  const weights = Array.from(
    { length: count },
    (_, i) => 3 + ((i * 17) % 29)
  );

  const sum = weights.reduce((a, b) => a + b, 0);

  const rows = weights.map((weight) => ({
    amount: 50 * Math.floor((total * weight) / sum / 50),
    status,
  }));

  rows[0].amount +=
    total - rows.reduce((n, row) => n + row.amount, 0);

  return rows;
}

// Generate complete payment management data

export function expandPayments(existing, bookings) {
  // Preserve existing dashboard payments

  const original = existing.map((row) => ({
    ...row,

    status:
      row.status === "Received"
        ? "Success"
        : row.status,

    service:
      row.service ??
      bookings.find((b) => b.id === row.bookingId)?.service ??
      "Other",

    time: row.time ?? "10:30",

    portrait:
      row.customer === "Amit Sharma"
        ? "amit"
        : row.portrait,
  }));

  // First six payments matching the reference screenshot

  const first = featured.map(
    (
      [
        customer,
        service,
        amount,
        method,
        status,
        time,
        portrait,
      ],
      i
    ) => ({
      id: `PAY${123456 + i}`,

      bookingId: `BK${20100 + i}`,

      customer,

      service,

      amount,

      method,

      status,

      time,

      date: "2026-12-28",

      portrait,

      flagged: status !== "Success",
    })
  );

  // Generate historical payments

  const history = [
    ...amounts(98, 783353, "Success"),
    ...amounts(5, 30601, "Pending"),
    ...amounts(6, 49800, "Failed"),
  ];

  const older = history.map((_, i) => {
    const [customer, , , , , , portrait] =
      customers[(i * 3) % customers.length];

    const date = new Date(
      Date.UTC(2026, 11, 27 - Math.floor(i / 3))
    )
      .toISOString()
      .slice(0, 10);

    return {
      ...history[(i * 37) % history.length],

      id: `PAY${123462 + i}`,

      bookingId: `BK${20106 + i}`,

      customer,

      portrait,

      service: services[i % services.length],

      method: methods[i % methods.length],

      date,

      time: ["18:15", "13:20", "09:40"][i % 3],
    };
  });

  // Prevent duplicate payment IDs

  const ids = new Set(
    original.map((row) => row.id)
  );

  // Combine and sort payments by latest date and time

  return [
    ...original,
    ...[...first, ...older].filter(
      (row) => !ids.has(row.id)
    ),
  ].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      b.time.localeCompare(a.time)
  );
}