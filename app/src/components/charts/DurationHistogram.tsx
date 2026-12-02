import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Project } from "../../types";
import { AXIS_STYLE, COUNT_COLOR, GRID_COLOR, TOOLTIP_PROPS } from "./colors";
import { ChartCard } from "./ChartCard";
import { formatNumber } from "../../lib/format";

const BIN_WIDTH = 1;

export function DurationHistogram({ projects }: { projects: Project[] }) {
  const bins = new Map<number, number>();
  for (const p of projects) {
    const bin = Math.floor(p.implementation_time_frame_years / BIN_WIDTH) * BIN_WIDTH;
    bins.set(bin, (bins.get(bin) ?? 0) + 1);
  }
  const data = Array.from(bins, ([bin, value]) => ({
    name: `${bin}–${bin + BIN_WIDTH} yrs`,
    bin,
    value,
  })).sort((a, b) => a.bin - b.bin);

  return (
    <ChartCard
      title="Implementation time frame distribution"
      description="Number of requests by proposed implementation duration"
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
