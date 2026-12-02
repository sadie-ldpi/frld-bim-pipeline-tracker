import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { countBy, sumBy } from "../../lib/aggregate";
import { AXIS_STYLE, BUDGET_COLOR, COUNT_COLOR, GRID_COLOR, TOOLTIP_PROPS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber, formatUsd, formatUsdFull } from "../../lib/format";

const GROUP_ORDER = ["Neither SIDS nor LDC", "SIDS", "LDC", "SIDS and LDC"];
const GROUP_SHORT_LABEL: Record<string, string> = { "Neither SIDS nor LDC": "Neither" };

function orderedGroups<T extends { name: string; value: number }>(rows: T[]): T[] {
  return GROUP_ORDER.map((name) => rows.find((r) => r.name === name) ?? ({ name, value: 0 } as T)).map((r) => ({
    ...r,
    name: GROUP_SHORT_LABEL[r.name] ?? r.name,
  }));
}

const COUNT_FOOTER = (
  <p className="mt-3 border-t border-rule/70 pt-2 text-xs text-muted">
    Uses the SIDS/LDC classification published for each request, which matches the report's Figure 2 (71
    neither, 34 SIDS, 65 LDC, 11 SIDS and LDC). Belize is classified as LDC in the source, although it is a SIDS
    and not on the UN LDC list; it is shown as published.
  </p>
);

const BUDGET_FOOTER = (
  <p className="mt-3 border-t border-rule/70 pt-2 text-xs text-muted">
    Each request's full budget is counted under its published classification. The report's Figure 2 splits
    multi-country budgets equally across countries, so its totals by group differ slightly from these.
  </p>
);

export function SidsLdcCountChart({ projects }: { projects: Project[] }) {
  const data = orderedGroups(countBy(projects, (p) => p.sids_ldc_group));

  return (
    <ChartCard
      title="Funding requests by SIDS/LDC classification"
      description="Classification as published for each request"
      footer={COUNT_FOOTER}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={AXIS_STYLE} />
          <YAxis tick={AXIS_STYLE} allowDecimals={false} />
          <Tooltip {...TOOLTIP_PROPS} formatter={(v) => formatNumber(Number(v))} />
          <Bar dataKey="value" maxBarSize={56} fill={COUNT_COLOR} radius={[4, 4, 0, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function SidsLdcBudgetChart({ projects }: { projects: Project[] }) {
  const data = orderedGroups(
    sumBy(
      projects,
      (p) => p.sids_ldc_group,
      (p) => p.project_budget_usd,
    ),
  );

  return (
    <ChartCard
      title="Requested budget by SIDS/LDC classification"
      description="Total requested budget (USD) by published classification"
      footer={BUDGET_FOOTER}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={AXIS_STYLE} />
          <YAxis tick={AXIS_STYLE} tickFormatter={(v: number) => formatUsd(v)} />
          <Tooltip {...TOOLTIP_PROPS} formatter={(v) => formatUsdFull(Number(v))} />
          <Bar dataKey="value" maxBarSize={56} fill={BUDGET_COLOR} radius={[4, 4, 0, 0]} name="Requested budget" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
