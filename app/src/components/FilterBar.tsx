import { EMPTY_FILTERS, SIDS_OR_LDC_COMBINED, type Filters, type Project } from "../types";
import { uniqueValues } from "../lib/filterProjects";

interface Props {
  projects: Project[];
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const FILTER_FIELDS: { key: keyof Filters; label: string }[] = [
  { key: "stage_short", label: "Stage of review" },
  { key: "access_modality_label", label: "Access modality" },
  { key: "region", label: "Region" },
  { key: "sids_ldc_group", label: "SIDS / LDC classification" },
  { key: "access_entity_type", label: "Access entity type" },
  { key: "country", label: "Country" },
];

// Stage options follow the review sequence rather than alphabetical order.
function optionsFor(projects: Project[], key: keyof Filters): string[] {
  if (key === "country") {
    return Array.from(new Set(projects.flatMap((p) => p.countries.split("|")))).sort((a, b) => a.localeCompare(b));
  }
  if (key === "stage_short") {
    const order = new Map(projects.map((p) => [p.stage_short, p.stage_order]));
    return Array.from(order.keys()).sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
  }
  return uniqueValues(projects, key as keyof Project);
}

function shortOptionLabel(key: keyof Filters, value: string): string {
  if (key === "access_modality_label") {
    const match = value.match(/^Modality [A-C]/);
    return match ? match[0] : value;
  }
  return value;
}

const SELECT_CLASS =
  "w-full truncate rounded-md sm:w-56 border border-rule bg-white px-2 py-1.5 text-sm text-ink hover:border-ink focus:border-ink";

export function FilterBar({ projects, filters, onChange }: Props) {
  const hasActive = Object.values(filters).some((v) => v !== null);

  return (
    <section aria-label="Filters" className="rounded-md border border-rule bg-white p-4">
      <div className="flex flex-wrap items-end gap-3">
        {FILTER_FIELDS.map(({ key, label }) => {
          const options = optionsFor(projects, key);
          return (
            <div key={key} className="flex w-full flex-col gap-1 sm:w-auto">
              <label htmlFor={`filter-${key}`} className="text-xs font-semibold text-teal">
                {label}
              </label>
              <select
                id={`filter-${key}`}
                className={SELECT_CLASS}
                value={filters[key] ?? ""}
                onChange={(e) => onChange({ ...filters, [key]: e.target.value || null })}
              >
                <option value="">All</option>
                {key === "sids_ldc_group" && (
                  <option value={SIDS_OR_LDC_COMBINED}>SIDS and/or LDC (combined)</option>
                )}
                {options.map((opt) => (
                  <option key={opt} value={opt} title={opt}>
                    {shortOptionLabel(key, opt)}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
        <div className="flex w-full flex-col gap-1 sm:w-auto">
          <label htmlFor="filter-multi" className="text-xs font-semibold text-teal">
            Multi-country
          </label>
          <select
            id="filter-multi"
            className={SELECT_CLASS}
            value={filters.is_multi_country ?? ""}
            onChange={(e) => onChange({ ...filters, is_multi_country: e.target.value || null })}
          >
            <option value="">All</option>
            <option value="true">Multi-country</option>
            <option value="false">Single country</option>
          </select>
        </div>
        {hasActive && (
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="rounded-md border-2 border-ink px-3 py-1 text-sm font-semibold text-ink hover:bg-ink hover:text-white"
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
