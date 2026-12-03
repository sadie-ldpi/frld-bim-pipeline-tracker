import type { Project } from "../../types";
import { countBy } from "../../lib/aggregate";
import { HouseBarChart, HouseCard } from "./HouseChart";

const TYPE_ORDER = ["National", "Regional", "International"];

export function AccessEntityTypeChart({ projects }: { projects: Project[] }) {
  const counts = countBy(projects, (p) => p.access_entity_type);
  const data = TYPE_ORDER.map((name) => counts.find((c) => c.name === name) ?? { name, value: 0 }).concat(
    counts.filter((c) => !TYPE_ORDER.includes(c.name)),
  );

  return (
    <HouseCard
      title="Funding requests by access entity type"
      subtitle="Whether the access entity/access ministry is national, regional or international, as published"
      note={
        <p>
          "National" includes the 26 modality A requests made through national ministries. Among modality B and C
          requests, the table and paragraph 14 of the report give 110 international, 25 national and 20 regional
          entities; the report's Figure 5 shows 108 international and 16 regional. This chart uses the table.
        </p>
      }
    >
      <HouseBarChart data={data} measure="count" />
    </HouseCard>
  );
}
