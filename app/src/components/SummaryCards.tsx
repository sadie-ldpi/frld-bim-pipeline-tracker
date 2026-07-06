import type { Project, SummaryMetrics } from "../types";
import { formatNumber, formatPercent, formatUsd } from "../lib/format";

interface Props {
  projects: Project[];
  summary: SummaryMetrics | null;
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

export function SummaryCards({ projects, summary }: Props) {
  const total = projects.length;
  const totalBudget =
    summary?.extracted_table_metrics.total_requested_budget_usd ??
    projects.reduce((acc, p) => acc + p.project_budget_usd, 0);
  const avgBudget =
    summary?.extracted_table_metrics.average_requested_budget_usd ?? totalBudget / (total || 1);
  const avgDuration =
    summary?.extracted_table_metrics.average_implementation_time_frame_years ??
    projects.reduce((acc, p) => acc + p.implementation_time_frame_years, 0) / (total || 1);
  const countryCount =
    summary?.extracted_table_metrics.unique_countries_clean_count ??
    new Set(projects.flatMap((p) => p.countries.split("|"))).size;
  const multiCountryCount = projects.filter((p) => p.is_multi_country).length;
  const sidsOrLdcCount = projects.filter((p) => p.contains_sids_current_un || p.contains_ldc_current_un).length;

  return (
    <section aria-label="Headline summary metrics" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
      <Card label="Funding requests" value={formatNumber(total)} sub="in formal BIM pipeline" />
      <Card label="Total requested budget" value={formatUsd(totalBudget)} />
      <Card label="Average request size" value={formatUsd(avgBudget)} />
      <Card label="Average duration" value={`${avgDuration.toFixed(1)} yrs`} />
      <Card label="Countries covered" value={formatNumber(countryCount)} />
      <Card
        label="Multi-country requests"
        value={formatNumber(multiCountryCount)}
        sub={formatPercent(multiCountryCount, total)}
      />
      <Card
        label="SIDS and/or LDC requests"
        value={formatNumber(sidsOrLdcCount)}
        sub={`${formatPercent(sidsOrLdcCount, total)} of requests`}
      />
    </section>
  );
}
