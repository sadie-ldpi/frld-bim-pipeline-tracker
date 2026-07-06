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
  const [sortKey, setSortKey] = useState<SortKey>("project_no");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = projects;
    if (q) {
      rows = projects.filter(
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
  }, [projects, search, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <section aria-label="Funding request table" className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search by title, country, or access entity…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-w-[16rem] rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-500 focus:outline-none sm:w-80"
            aria-label="Search funding requests"
          />
          <div className="flex flex-wrap items-center gap-1 text-xs text-slate-600">
            <span className="mr-1 font-medium">Sort by:</span>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => toggleSort(opt.key)}
                className={`rounded-md border px-2 py-1 ${
                  sortKey === opt.key
                    ? "border-slate-500 bg-slate-100 font-semibold text-slate-900"
                    : "border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
                {sortKey === opt.key && (sortDir === "asc" ? " ↑" : " ↓")}
              </button>
            ))}
          </div>
        </div>
        <a
          href="data/frld_bim_pipeline_clean.csv"
          download
          className="inline-flex items-center justify-center rounded-md bg-slate-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
        >
          Download project-level CSV
        </a>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Showing {formatNumber(filtered.length)} of {formatNumber(projects.length)} funding requests
      </p>

      <div className="mt-3 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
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
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.project_no} className="hover:bg-slate-50">
                <td className="px-2 py-2 text-slate-500">{p.project_no}</td>
                <td className="px-2 py-2 max-w-xs text-slate-800">{p.title}</td>
                <td className="px-2 py-2 text-slate-600">{p.countries.replace(/\|/g, ", ")}</td>
                <td className="px-2 py-2 text-slate-600">{p.region}</td>
                <td className="px-2 py-2 text-slate-600">{p.access_modality}</td>
                <td className="px-2 py-2 max-w-xs text-slate-600">{p.access_entity_access_ministry}</td>
                <td className="px-2 py-2 text-right text-slate-800">{formatUsdFull(p.project_budget_usd)}</td>
                <td className="px-2 py-2 text-right text-slate-600">{p.implementation_time_frame_years}</td>
                <td className="px-2 py-2 text-slate-600">{p.stage_short}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500">No funding requests match your search.</p>
        )}
      </div>
    </section>
  );
}
