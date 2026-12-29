import { useNavigate } from "react-router-dom";
import { serviceLink } from "../data/navigation";
import { useProviderSchedule } from "../hooks/useProviderSchedule";
import { cleanText, plural } from "../utils/providerSchedule";
import SearchBox from "./SearchBox";

/** Finds the provider's own services and their categories. A result opens My Services with that filter. */
export default function ServiceSearch() {
  const { services } = useProviderSchedule();
  const navigate = useNavigate();

  const find = (query) => {
    const text = cleanText(query).toLowerCase();
    const matches = (value) => value.toLowerCase().includes(text);
    const categories = [...new Set(services.map((service) => service.category))].filter(matches);
    return [
      ...services
        .filter((service) => matches(service.name) || matches(service.category))
        .map((service) => ({ key: service.id, to: serviceLink({ service: service.id }), title: service.name, detail: service.description, pill: "Service" })),
      ...categories.map((category) => ({
        key: `category ${category}`,
        to: serviceLink({ category }),
        title: category,
        detail: plural(services.filter((service) => service.category === category).length, "service"),
        pill: "Category",
        tone: "none",
      })),
    ];
  };

  return (
    <SearchBox label="Search your services by name or category" placeholder="Search for services..." noun="services" find={find} onSelect={({ to }) => navigate(to)} />
  );
}
