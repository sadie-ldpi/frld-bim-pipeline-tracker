import type { Project } from "../../types";
import { HouseBarChart, HouseCard } from "./HouseChart";

const BIN_WIDTH = 1;

export function DurationHistogram({ projects }: { projects: Project[] }) {
  const bins = new Map<number, number>();
  for (const p of projects) {
    const bin = Math.floor(p.implementation_time_frame_years / BIN_WIDTH) * BIN_WIDTH;
    bins.set(bin, (bins.get(bin) ?? 0) + 1);
  }
  // Shortest durations at the top.
  const data = Array.from(bins, ([bin, value]) => ({ bin, name: `${bin}–${bin + BIN_WIDTH} yrs`, value }))
    .sort((a, b) => a.bin - b.bin)
    .map(({ name, value }) => ({ name, value }));

  return (
    <HouseCard
      title="Implementation time frame distribution"
      subtitle="Number of requests by proposed implementation duration"
      note={
        <p>
          Durations are grouped in one-year ranges that include the lower bound: a request of exactly 4 years is
          counted under 4–5 yrs.
        </p>
      }
    >
      <HouseBarChart data={data} measure="count" categoryWidth={90} />
    </HouseCard>
  );
}
