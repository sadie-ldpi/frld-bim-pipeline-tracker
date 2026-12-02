import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { countBy, sumBy } from "../../lib/aggregate";
import { AXIS_STYLE, BUDGET_COLOR, COUNT_COLOR, GRID_COLOR, TOOLTIP_PROPS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber, formatUsd, formatUsdFull } from "../../lib/format";

function shortModalityLabel(label: string): string {
  const match = label.match(/^Modality [A-C]/);
  return match ? match[0] : label;
}

function ModalityLegend({ projects }: { projects: Project[] }) {
  const labels = new Map<string, string>();
  for (const p of projects) {
    labels.set(shortModalityLabel(p.access_modality_label), p.access_modality_label);
  }
  const ordered = ["Modality A", "Modality B", "Modality C"].filter((k) => labels.has(k));

  return (
    <dl className="mt-3 space-y-1 border-t border-rule/70 pt-2 text-xs text-muted">
      {ordered.map((key) => (
        <div key={key} className="flex gap-1">
          <dt className="shrink-0 font-medium text-body">{key}:</dt>
          <dd>{labels.get(key)?.replace(/^Modality [A-C] – /, "")}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ModalityCountChart({ projects }: { projects: Project[] }) {
  const data = countBy(projects, (p) => shortModalityLabel(p.access_modality_label));

  return (
    <ChartCard
      title="Funding requests by access modality"
      description="Count of requests per modality (A/B/C)"
      footer={<ModalityLegend projects={projects} />}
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

export function ModalityBudgetChart({ projects }: { projects: Project[] }) {
  const data = sumBy(
    projects,
    (p) => shortModalityLabel(p.access_modality_label),
    (p) => p.project_budget_usd,
  );

  return (
    <ChartCard title="Requested budget by access modality" description="Total requested budget (USD) per modality">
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
