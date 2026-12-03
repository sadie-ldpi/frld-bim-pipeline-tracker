import type { Project } from "../../types";
import { HouseBarChart, HouseCard } from "./HouseChart";

export function StageChart({ projects }: { projects: Project[] }) {
  const map = new Map<string, { name: string; value: number; order: number }>();
  for (const p of projects) {
    const row = map.get(p.stage_short) ?? { name: p.stage_short, value: 0, order: p.stage_order };
    row.value += 1;
    map.set(p.stage_short, row);
  }
  const data = Array.from(map.values())
    .sort((a, b) => a.order - b.order)
    .map(({ name, value }) => ({ name, value }));

  return (
    <HouseCard title="Funding requests by stage of review" subtitle="Current stage of each request, in review order">
      <HouseBarChart data={data} measure="count" categoryWidth={210} />
    </HouseCard>
  );
}
