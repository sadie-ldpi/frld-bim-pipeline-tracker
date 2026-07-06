import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { CountryLongRow, Project } from "../../types";
import { countBy, topN } from "../../lib/aggregate";
import { AXIS_STYLE, CHART_COLORS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber } from "../../lib/format";

function truncate(label: string, max = 28): string {
  return label.length > max ? label.slice(0, max - 1) + "…" : label;
}

export function TopEntitiesChart({ projects }: { projects: Project[] }) {
  const data = topN(
    countBy(projects, (p) => p.access_entity_access_ministry),
    10,
  )
    .sort((a, b) => a.value - b.value)
    .map((d) => ({ ...d, label: truncate(d.name) }));

  return (
    <ChartCard title="Top 10 access entities by number of requests" height={340}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" tick={AXIS_STYLE} allowDecimals={false} />
          <YAxis type="category" dataKey="label" tick={AXIS_STYLE} width={190} />
          <Tooltip formatter={(v) => formatNumber(Number(v))} labelFormatter={(_, p) => p?.[0]?.payload?.name} />
          <Bar dataKey="value" fill={CHART_COLORS[5]} radius={[0, 4, 4, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function TopCountriesChart({ countryLong }: { countryLong: CountryLongRow[] }) {
  const data = topN(
    countBy(countryLong, (r) => r.country),
    10,
  ).sort((a, b) => a.value - b.value);

  return (
    <ChartCard title="Top 10 countries by number of requests" height={340}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" tick={AXIS_STYLE} allowDecimals={false} />
          <YAxis type="category" dataKey="name" tick={AXIS_STYLE} width={150} />
          <Tooltip formatter={(v) => formatNumber(Number(v))} />
          <Bar dataKey="value" fill={CHART_COLORS[6]} radius={[0, 4, 4, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
