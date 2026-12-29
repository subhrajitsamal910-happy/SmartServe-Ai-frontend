import calendar from "../../../assets/images/role-selection/calendar.png";
import customer from "../../../assets/images/role-selection/customer.png";
import provider from "../../../assets/images/role-selection/provider.png";
import store from "../../../assets/images/role-selection/store.png";

/** The person stands behind-left and the object beside them. See placeArtwork for the numbers. */
export const ROLES = [
  {
    id: "customer",
    title: "Customer",
    icon: "user",
    description: "Find trusted professionals and book services easily.",
    features: ["Explore available services", "Book trusted professionals", "Track your bookings", "Rate and review services"],
    action: "Continue as Customer",
    actionLabel: "Continue as Customer, create an account",
    to: "/register",
    artwork: [
      { src: calendar, x: 0.71, height: 82, visible: [0.1611, 0.8389, 0.1451, 0.8573] },
      { src: customer, x: 0.35, height: 126, visible: [0.0997, 0.8684, 0.0702, 0.933], standing: true },
    ],
  },
  {
    id: "provider",
    title: "Service Provider",
    icon: "briefcase",
    description: "Grow your business and connect with new customers.",
    features: ["Manage your services", "Receive booking requests", "Track your earnings", "Build your professional profile"],
    action: "Continue as Provider",
    actionLabel: "Continue as Provider, create an account",
    to: "/service-provider",
    artwork: [
      { src: store, x: 0.67, height: 76, visible: [0.1013, 0.8596, 0.1914, 0.8453] },
      { src: provider, x: 0.36, height: 126, visible: [0.1132, 0.8493, 0.0534, 0.9362], standing: true },
    ],
  },
];
