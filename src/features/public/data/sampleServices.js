// Fictional services with names and prices like the demo data of the admin area.
// `category` uses the names that the customer dashboard links to.
const service = (id, image, name, category, price, duration, description, includes) => ({ id, image, name, category, price, duration, description, includes });

export const SAMPLE_SERVICES = [
  service("plumbing", "plumbing", "Plumbing Service", "Plumbing", 499, "1 hour", "Leak repair, fittings and pipe installation.", ["Finding and repairing leaks", "Fitting taps and showers", "Clearing blocked drains"]),
  service("cleaning", "home-cleaning", "Home Cleaning", "Home Cleaning", 1200, "3 hours", "Full home deep cleaning.", ["Kitchen and bathrooms", "Floors, windows and surfaces", "Cleaning materials"]),
  service("electrical", "electrical", "Electrical Service", "Electrical", 399, "1 hour", "Wiring, switches and appliance fitting.", ["Safety check", "Switches, sockets and lights", "Fan and appliance fitting"]),
  service("car", "car-services", "Car Service", "Car Services", 1999, "4 hours", "Doorstep car wash and periodic servicing.", ["Washing and vacuuming", "Oil and filter check", "Battery and tyre check"]),
  service("ac", "ac-repair", "AC Repair", "AC Repair", 699, "2 hours", "Air conditioner repairs, cleaning and servicing.", ["Cooling check", "Filter and coil cleaning", "Gas level check"]),
  service("pet", "pet-care", "Pet Care", "Pet Care", 799, "2 hours", "Grooming, walking and pet sitting.", ["Bathing and brushing", "Nail trimming", "Care at your home"]),
  service("computer", "", "Computer Repair", "Computer Repair", 599, "2 hours", "Laptop and desktop diagnosis and repair.", ["Diagnosis", "Software and virus clean-up", "Repair estimate"]),
  service("painting", "painting", "House Painting", "Painting", 4999, "2 days", "Interior and exterior painting.", ["Surface preparation", "Two coats of paint", "Clean-up afterwards"]),
  service("catering", "catering", "Event Catering", "Catering", 8999, "6 hours", "Catering for home and office events.", ["Menu planning", "Cooking and serving", "Cutlery and clean-up"]),
];
