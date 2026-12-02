import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { countBy } from "../../lib/aggregate";
import { AXIS_STYLE, COUNT_COLOR, GRID_COLOR, TOOLTIP_PROPS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber } from "../../lib/format";

const TYPE_ORDER = ["National", "Regional", "International"];

export function AccessEntityTypeChart({ projects }: { projects: Project[] }) {
  const counts = countBy(projects, (p) => p.access_entity_type);
  const data = TYPE_ORDER.map((name) => counts.find((c) => c.name === name) ?? { name, value: 0 }).concat(
    counts.filter((c) => !TYPE_ORDER.includes(c.name)),
  );

  return (
    <ChartCard
      title="Funding requests by access entity type"
      description="Whether the access entity/access ministry is national, regional, or international, as published"
      footer={
        <p className="mt-3 border-t border-rule/70 pt-2 text-xs text-muted">
          "National" includes the 26 modality A requests made through national ministries. Among modality B and C
          requests, the table and paragraph 14 of the report give 110 international, 25 national and 20 regional
          entities; the report's Figure 5 shows 108 international and 16 regional. This chart uses the table.
        </p>
      }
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
