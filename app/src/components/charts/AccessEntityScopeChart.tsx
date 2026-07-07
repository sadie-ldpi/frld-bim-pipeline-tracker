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
      description={
        <>
          Whether the access entity/access ministry is national, regional, international, or an MDB/RDB.{" "}
          <span className="inline-block rounded bg-amber-50 px-1.5 py-0.5 font-medium text-amber-700">
            Inferred, unofficial classification — see note below
          </span>
        </>
      }
      footer={
        <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
          The original document does not tag individual requests as National, Regional, International, or
          MDB/RDB. This breakdown was inferred during data cleaning, not taken from an official source, so it
          does not match the analysis in FRLD/B.9/7 and should not be treated as official.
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
