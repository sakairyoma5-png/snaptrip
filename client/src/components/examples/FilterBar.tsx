import { FilterBar } from "../FilterBar";

export default function FilterBarExample() {
  return (
    <FilterBar
      onSearch={(q) => console.log("Search:", q)}
      onFilterChange={(f) => console.log("Filters:", f)}
      onLocationClick={() => console.log("Location clicked")}
    />
  );
}
