import { useMemo, useState } from "react";
import type { Project } from "../types";
import { formatNumber, formatUsdFull } from "../lib/format";

interface Props {
  projects: Project[];
}

type SortKey = "project_no" | "project_budget_usd" | "implementation_time_frame_years" | "stage_order";
type SortDir = "asc" | "desc";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "project_no", label: "Project #" },
  { key: "project_budget_usd", label: "Budget" },
  { key: "implementation_time_frame_years", label: "Duration" },
  { key: "stage_order", label: "Stage" },
];

export function ProjectTable({ projects }: Props) {
  const [search, setSearch] = useState("");
  const [approvedOnly, setApprovedOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("project_no");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = approvedOnly ? projects.filter((p) => p.board_approved) : projects;
    if (q) {
      rows = rows.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.countries.toLowerCase().includes(q) ||
          p.access_entity_access_ministry.toLowerCase().includes(q),
      );
    }
    const sorted = [...rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [projects, search, approvedOnly, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <section aria-label="Funding request table" className="rounded-md border border-rule bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search by title, country, or access entity…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-w-[16rem] rounded-md border border-rule px-3 py-1.5 text-sm focus:border-ink focus:outline-none sm:w-80"
            aria-label="Search funding requests"
          />
          <div className="flex flex-wrap items-center gap-1 text-xs text-body">
            <span className="mr-1 font-medium">Sort by:</span>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => toggleSort(opt.key)}
                className={`rounded-md border px-2 py-1 ${
                  sortKey === opt.key
                    ? "border-ink bg-ink font-semibold text-cream"
                    : "border-rule text-body hover:bg-sand"
                }`}
              >
                {opt.label}
                {sortKey === opt.key && (sortDir === "asc" ? " ↑" : " ↓")}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={approvedOnly}
              onClick={() => setApprovedOnly((v) => !v)}
              className={`rounded-md border px-2 py-1 sm:ml-2 ${
                approvedOnly ? "border-ink bg-ink font-semibold text-cream" : "border-rule text-body hover:bg-sand"
              }`}
            >
              Approved Requests
              {approvedOnly && " ×"}
            </button>
          </div>
        </div>
        <a
          href="data/frld_bim_pipeline_clean.csv"
          download
          className="inline-flex items-center justify-center rounded-md bg-peach px-4 py-2 text-sm font-semibold text-ink hover:bg-cream"
        >
          Download project-level CSV
        </a>
      </div>

      <p className="mt-2 text-xs text-muted">
        Showing {formatNumber(filtered.length)} of {formatNumber(projects.length)} funding requests
      </p>

      {/* Fixed pixel height (not vh) so the table scrolls inside itself, including when embedded in an
          iframe that is sized to fit its content. */}
      <div className="mt-3 max-h-[640px] overflow-auto rounded-md border border-rule/70" tabIndex={0} aria-label="Funding request table, scrollable">
        <table className="min-w-full divide-y divide-rule text-sm">
          <thead className="sticky top-0 z-10 bg-white shadow-[0_1px_0_var(--color-rule)]">
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-teal">
              <th className="px-2 py-2">#</th>
              <th className="px-2 py-2">Title</th>
              <th className="px-2 py-2">Countries</th>
              <th className="px-2 py-2">Region</th>
              <th className="px-2 py-2">Access modality</th>
              <th className="px-2 py-2">Access entity</th>
              <th className="px-2 py-2 text-right">Budget (USD)</th>
              <th className="px-2 py-2 text-right">Duration (yrs)</th>
              <th className="px-2 py-2">Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule/60">
            {filtered.map((p) => (
              <tr key={p.project_no} className="hover:bg-sand">
                <td className="px-2 py-2 text-muted">{p.project_no}</td>
                <td className="px-2 py-2 max-w-xs text-ink">{p.title}</td>
                <td className="px-2 py-2 text-body">{p.countries.replace(/\|/g, ", ")}</td>
                <td className="px-2 py-2 text-body">{p.region}</td>
                <td className="px-2 py-2 text-body">{p.access_modality}</td>
                <td className="px-2 py-2 max-w-xs text-body">{p.access_entity_access_ministry}</td>
                <td className="px-2 py-2 text-right text-ink">{formatUsdFull(p.project_budget_usd)}</td>
                <td className="px-2 py-2 text-right text-body">{p.implementation_time_frame_years.toFixed(1)}</td>
                <td className="px-2 py-2 text-body">{p.stage_short}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="py-6 text-center text-sm text-muted">No funding requests match your search or filters.</p>
        )}
      </div>
    </section>
  );
}
