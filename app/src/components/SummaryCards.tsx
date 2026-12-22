import type { Project, SummaryMetrics } from "../types";
import { formatNumber, formatPercent, formatUsd } from "../lib/format";

interface Props {
  projects: Project[];
  summary: SummaryMetrics | null;
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-md border border-rule border-l-4 border-l-orange bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">{label}</p>
      <p className="mt-1 font-serif text-3xl font-bold text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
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
    projects.reduce((acc, p) => acc + p.implementation_time_frame_months / 12, 0) / (total || 1);
  const countryCount =
    summary?.extracted_table_metrics.unique_countries_count ??
    new Set(projects.flatMap((p) => p.countries.split("|"))).size;
  const multiCountryCount = projects.filter((p) => p.is_multi_country).length;
  const sidsOrLdcCount = projects.filter((p) => p.is_sids_or_ldc).length;

  const approved = projects.filter((p) => p.board_approved);
  const approvedBudget = approved.reduce((acc, p) => acc + p.project_budget_usd, 0);

  return (
    <section aria-label="Headline summary metrics" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      <Card label="Funding requests" value={formatNumber(total)} sub="on the BIM funding request list" />
      <Card
        label="Approved by the Board"
        value={formatUsd(approvedBudget)}
        sub={`across ${formatNumber(approved.length)} approved request${approved.length === 1 ? "" : "s"}`}
      />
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
