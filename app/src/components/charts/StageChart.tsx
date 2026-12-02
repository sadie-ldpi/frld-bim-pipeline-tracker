import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { AXIS_STYLE, COUNT_COLOR, GRID_COLOR, TOOLTIP_PROPS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber } from "../../lib/format";

// Narrower category labels on phones so the bars keep most of the width.
function useNarrowScreen(): boolean {
  const query = "(max-width: 639px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return narrow;
}

export function StageChart({ projects }: { projects: Project[] }) {
  const narrow = useNarrowScreen();
  const map = new Map<string, { name: string; value: number; order: number }>();
  for (const p of projects) {
    const existing = map.get(p.stage_short);
    if (existing) existing.value += 1;
    else map.set(p.stage_short, { name: p.stage_short, value: 1, order: p.stage_order });
  }
  const data = Array.from(map.values()).sort((a, b) => a.order - b.order);

  return (
    <ChartCard
      title="Funding requests by stage of review"
      description="Current stage of each request, in review order"
      height={300}
      footer={
        <p className="mt-3 border-t border-rule/70 pt-2 text-xs text-muted">
          Requests at the first two stages have not yet passed the completeness check and screening against
          eligible activities, so they are not yet in the BIM pipeline. Countries have been asked to submit
          updated requests. All other requests are in the pipeline.
        </p>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis type="number" tick={AXIS_STYLE} allowDecimals={false} />
          <YAxis type="category" dataKey="name" tick={{ ...AXIS_STYLE, fontSize: 11 }} width={narrow ? 130 : 220} interval={0} />
          <Tooltip {...TOOLTIP_PROPS} formatter={(v) => formatNumber(Number(v))} />
          <Bar dataKey="value" maxBarSize={56} fill={COUNT_COLOR} radius={[0, 4, 4, 0]} name="Requests" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
