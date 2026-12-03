import type { Project } from "../../types";
import { countBy, sumBy } from "../../lib/aggregate";
import { HouseBarChart, HouseCard } from "./HouseChart";

const NOTE = (
  <p>
    Regions as published for each request. A multi-country request is counted once, under its published region.
  </p>
);

export function RegionCountChart({ projects }: { projects: Project[] }) {
  const data = countBy(projects, (p) => p.region).sort((a, b) => b.value - a.value);
  return (
    <HouseCard title="Funding requests by region" subtitle="Count of requests per region" note={NOTE}>
      <HouseBarChart data={data} measure="count" />
    </HouseCard>
  );
}

export function RegionBudgetChart({ projects }: { projects: Project[] }) {
  const data = sumBy(
    projects,
    (p) => p.region,
    (p) => p.project_budget_usd,
  ).sort((a, b) => b.value - a.value);
  return (
    <HouseCard title="Requested budget by region" subtitle="Total requested budget (USD) per region" note={NOTE}>
      <HouseBarChart data={data} measure="budget" />
    </HouseCard>
  );
}
