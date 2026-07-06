import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { countBy } from "../../lib/aggregate";
import { AXIS_STYLE, CHART_COLORS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber } from "../../lib/format";

const SCOPE_ORDER = ["National", "Regional", "International", "MDB/RDB"];

export function AccessEntityScopeChart({ projects }: { projects: Project[] }) {
  const counts = countBy(projects, (p) => p.access_entity_scope_inferred);
  const data = SCOPE_ORDER.map((name) => counts.find((c) => c.name === name) ?? { name, value: 0 }).concat(
    counts.filter((c) => !SCOPE_ORDER.includes(c.name)),
  );

  return (
    <ChartCard
      title="Funding requests by access entity scope"
      description="Whether the access entity/access ministry is national, regional, international, or an MDB/RDB (derived classification)"
      footer={
        <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
          Note: the report's Figure 5 covers only modality B and C requests (150 of 176) and has no separate
          MDB/RDB category — it folds multilateral/regional development banks into "International" (107) or
          "Regional" (19), alongside 24 national access entities (plus 26 modality A national-government
          requests, for a report-wide national total of 50). This chart keeps MDB/RDB (9 requests: World Bank,
          AfDB, ADB, IADB, CAF, BOAD) as its own bucket instead, so International (102) and Regional (14) are
          correspondingly lower than the report's figures; International + Regional + MDB/RDB (125) is close to
          the report's International + Regional total (126). Entity scope is an inferred, analytical field, not
          an official FRLD classification (see Methodology).
        </p>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={AXIS_STYLE} />
          <YAxis tick={AXIS_STYLE} allowDecimals={false} />
          <Tooltip formatter={(v) => formatNumber(Number(v))} />
          <Bar dataKey="value" fill={CHART_COLORS[8]} radius={[4, 4, 0, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
