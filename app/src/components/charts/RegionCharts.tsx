import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { countBy, sumBy } from "../../lib/aggregate";
import { AXIS_STYLE, BUDGET_COLOR, COUNT_COLOR, GRID_COLOR, TOOLTIP_PROPS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber, formatUsd, formatUsdFull } from "../../lib/format";

export function RegionCountChart({ projects }: { projects: Project[] }) {
  const data = countBy(projects, (p) => p.region).sort((a, b) => b.value - a.value);

  return (
    <ChartCard title="Funding requests by region">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 12, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={AXIS_STYLE} interval={0} angle={-15} textAnchor="end" height={70} />
          <YAxis tick={AXIS_STYLE} allowDecimals={false} />
          <Tooltip {...TOOLTIP_PROPS} formatter={(v) => formatNumber(Number(v))} />
          <Bar dataKey="value" maxBarSize={56} fill={COUNT_COLOR} radius={[4, 4, 0, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function RegionBudgetChart({ projects }: { projects: Project[] }) {
  const data = sumBy(
    projects,
    (p) => p.region,
    (p) => p.project_budget_usd,
  ).sort((a, b) => b.value - a.value);

  return (
    <ChartCard title="Requested budget by region">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 12, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={AXIS_STYLE} interval={0} angle={-15} textAnchor="end" height={70} />
          <YAxis tick={AXIS_STYLE} tickFormatter={(v: number) => formatUsd(v)} />
          <Tooltip {...TOOLTIP_PROPS} formatter={(v) => formatUsdFull(Number(v))} />
          <Bar dataKey="value" maxBarSize={56} fill={BUDGET_COLOR} radius={[4, 4, 0, 0]} name="Requested budget" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
