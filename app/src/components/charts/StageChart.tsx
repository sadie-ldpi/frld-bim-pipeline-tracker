import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { AXIS_STYLE, CHART_COLORS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber } from "../../lib/format";

export function StageChart({ projects }: { projects: Project[] }) {
  const map = new Map<string, { name: string; value: number; order: number }>();
  for (const p of projects) {
    const existing = map.get(p.stage_short);
    if (existing) existing.value += 1;
    else map.set(p.stage_short, { name: p.stage_short, value: 1, order: p.stage_order });
  }
  const data = Array.from(map.values()).sort((a, b) => a.order - b.order);

  return (
    <ChartCard title="Funding requests by stage of review" description="Count of requests in the formal BIM pipeline">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={AXIS_STYLE} interval={0} angle={-15} textAnchor="end" height={60} />
          <YAxis tick={AXIS_STYLE} allowDecimals={false} />
          <Tooltip formatter={(v) => formatNumber(Number(v))} />
          <Bar dataKey="value" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
