import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { CountryLongRow, Project } from "../../types";
import { countBy, topN } from "../../lib/aggregate";
import { AXIS_STYLE, CHART_COLORS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber } from "../../lib/format";

function wrapLabel(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  let wordIndex = 0;

  while (wordIndex < words.length) {
    const word = words[wordIndex];
    const candidate = current ? `${current} ${word}` : word;
    const isLastAllowedLine = lines.length === maxLines - 1;

    if (candidate.length > maxCharsPerLine && current) {
      if (isLastAllowedLine) break;
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
    wordIndex += 1;
  }

  if (current) lines.push(current);

  if (wordIndex < words.length) {
    lines[lines.length - 1] = `${lines[lines.length - 1]}…`;
  }

  return lines;
}

function WrappedCategoryTick(props: {
  x?: number | string;
  y?: number | string;
  payload?: { value: string };
  maxCharsPerLine?: number;
}) {
  const { x = 0, y = 0, payload, maxCharsPerLine = 20 } = props;
  const lines = wrapLabel(payload?.value ?? "", maxCharsPerLine, 2);
  const lineHeight = 12;
  const startDy = lines.length > 1 ? -(lineHeight / 2) : 4;
  return (
    <g transform={`translate(${x},${y})`}>
      {lines.map((line, i) => (
        <text key={i} x={0} y={0} dy={startDy + i * lineHeight + 4} textAnchor="end" fontSize={11} fill="#475569">
          {line}
        </text>
      ))}
    </g>
  );
}

function entityShortLabel(name: string): string {
  const match = name.match(/\(([^)]+)\)\s*$/);
  if (match && match[1].length <= 12) return match[1];
  return name;
}

export function TopEntitiesChart({ projects }: { projects: Project[] }) {
  const data = topN(
    countBy(projects, (p) => p.access_entity_access_ministry),
    10,
  )
    .sort((a, b) => a.value - b.value)
    .map((d) => ({ ...d, label: entityShortLabel(d.name) }));

  return (
    <ChartCard title="Top 10 access entities by number of requests" height={360}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" tick={AXIS_STYLE} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            tick={(props) => <WrappedCategoryTick {...props} maxCharsPerLine={16} />}
            width={130}
          />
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
    <ChartCard title="Top 10 countries by number of requests" height={360}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" tick={AXIS_STYLE} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={(props) => <WrappedCategoryTick {...props} maxCharsPerLine={18} />}
            width={140}
          />
          <Tooltip formatter={(v) => formatNumber(Number(v))} />
          <Bar dataKey="value" fill={CHART_COLORS[6]} radius={[0, 4, 4, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
