import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { countBy, sumBy } from "../../lib/aggregate";
import { AXIS_STYLE, CHART_COLORS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber, formatUsd, formatUsdFull } from "../../lib/format";

const GROUP_ORDER = ["Contains neither SIDS nor LDC", "Contains SIDS only", "Contains LDC only", "Contains SIDS and LDC"];
const GROUP_SHORT_LABEL: Record<string, string> = {
  "Contains neither SIDS nor LDC": "Neither",
  "Contains SIDS only": "SIDS only",
  "Contains LDC only": "LDC only",
  "Contains SIDS and LDC": "SIDS and LDC",
};

function orderedGroups<T extends { name: string; value: number }>(rows: T[]): T[] {
  return GROUP_ORDER.map((name) => rows.find((r) => r.name === name) ?? ({ name, value: 0 } as T)).map((r) => ({
    ...r,
    name: GROUP_SHORT_LABEL[r.name] ?? r.name,
  }));
}

const FOOTER = (
  <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
    Indexed to Figure 2, FRLD/B.9/7 (report: neither 70, SIDS 34, LDCs 62, SIDS and LDCs 10 by count; ~$1.1bn,
    $535m, $1.0bn, $139m by budget). Our SIDS-only/LDC-only split differs by one request in each direction (35
    SIDS-only, 61 LDC-only) because row-level SIDS/LDC tags here use current UN-system lists applied
    independently of the report (see Methodology); the combined SIDS+LDC totals reconcile closely with the
    report (106 requests, ~$1.70bn).
  </p>
);

export function SidsLdcCountChart({ projects }: { projects: Project[] }) {
  const data = orderedGroups(countBy(projects, (p) => p.country_group_current_un_any));

  return (
    <ChartCard
      title="Funding requests by SIDS/LDC country group"
      description="Whether the request's countries include a SIDS, an LDC, both, or neither"
      footer={FOOTER}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={AXIS_STYLE} />
          <YAxis tick={AXIS_STYLE} allowDecimals={false} />
          <Tooltip formatter={(v) => formatNumber(Number(v))} />
          <Bar dataKey="value" fill={CHART_COLORS[9]} radius={[4, 4, 0, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function SidsLdcBudgetChart({ projects }: { projects: Project[] }) {
  const data = orderedGroups(
    sumBy(
      projects,
      (p) => p.country_group_current_un_any,
      (p) => p.project_budget_usd,
    ),
  );

  return (
    <ChartCard
      title="Requested budget by SIDS/LDC country group"
      description="Total requested budget (USD) by SIDS/LDC country group"
      footer={FOOTER}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={AXIS_STYLE} />
          <YAxis tick={AXIS_STYLE} tickFormatter={(v: number) => formatUsd(v)} />
          <Tooltip formatter={(v) => formatUsdFull(Number(v))} />
          <Bar dataKey="value" fill={CHART_COLORS[9]} radius={[4, 4, 0, 0]} name="Requested budget" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
