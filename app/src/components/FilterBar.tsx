import { SIDS_OR_LDC_COMBINED, type Filters, type Project } from "../types";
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
  { key: "country_group_current_un_any", label: "SIDS / LDC status" },
  { key: "access_entity_scope_inferred", label: "Access entity scope" },
];

function shortOptionLabel(key: keyof Filters, value: string): string {
  if (key === "access_modality_label") {
    const match = value.match(/^Modality [A-C]/);
    return match ? match[0] : value;
  }
  return value;
}

const SELECT_CLASS =
  "w-56 truncate rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 focus:border-slate-500 focus:outline-none";

export function FilterBar({ projects, filters, onChange }: Props) {
  const hasActive = Object.values(filters).some((v) => v !== null);

  return (
    <section aria-label="Filters" className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-3">
        {FILTER_FIELDS.map(({ key, label }) => {
          const options = uniqueValues(projects, key as keyof Project);
          return (
            <div key={key} className="flex flex-col gap-1">
              <label htmlFor={`filter-${key}`} className="text-xs font-medium text-slate-600">
                {label}
              </label>
              <select
                id={`filter-${key}`}
                className={SELECT_CLASS}
                value={filters[key] ?? ""}
                onChange={(e) => onChange({ ...filters, [key]: e.target.value || null })}
              >
                <option value="">All</option>
                {key === "country_group_current_un_any" && (
                  <option value={SIDS_OR_LDC_COMBINED}>SIDS or LDC (combined)</option>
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
        <div className="flex flex-col gap-1">
          <label htmlFor="filter-multi" className="text-xs font-medium text-slate-600">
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
            onClick={() =>
              onChange({
                stage_short: null,
                access_modality_label: null,
                region: null,
                country_group_current_un_any: null,
                access_entity_scope_inferred: null,
                is_multi_country: null,
              })
            }
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
