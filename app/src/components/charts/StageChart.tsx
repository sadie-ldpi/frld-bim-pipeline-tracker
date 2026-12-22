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
    <HouseCard
      title="Funding requests by stage of review"
      subtitle="Current stage of each request, in review order"
      note={<p>Requests approved by the Board on 17 December 2026 had previously met tier 1.</p>}
      source="Source: FRLD/B.10/10/Rev.1 (status as at 30 November 2026) and FRLD/B.10/11 (Board approvals). Analysis: LDPI."
    >
      <HouseBarChart data={data} measure="count" categoryWidth={210} />
    </HouseCard>
  );
}
