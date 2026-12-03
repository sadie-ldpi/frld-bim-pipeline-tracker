import type { Project } from "../../types";
import { countBy, sumBy } from "../../lib/aggregate";
import { HouseBarChart, HouseCard, type HouseDatum } from "./HouseChart";

const GROUP_ORDER = ["Neither SIDS nor LDC", "SIDS", "LDC", "SIDS and LDC"];
const GROUP_SHORT_LABEL: Record<string, string> = { "Neither SIDS nor LDC": "Neither" };

function orderedGroups(rows: { name: string; value: number }[]): HouseDatum[] {
  return GROUP_ORDER.map((name) => ({
    name: GROUP_SHORT_LABEL[name] ?? name,
    fullName: name,
    value: rows.find((r) => r.name === name)?.value ?? 0,
  }));
}

export function SidsLdcCountChart({ projects }: { projects: Project[] }) {
  const data = orderedGroups(countBy(projects, (p) => p.sids_ldc_group));
  return (
    <HouseCard
      title="Funding requests by SIDS/LDC classification"
      subtitle="Count of requests per classification, as published for each request"
      note={
        <p>
          The classifications match the report's Figure 2 (71 neither, 34 SIDS, 65 LDC, 11 SIDS and LDC). Belize is
          classified as LDC in the source, although it is a SIDS and not on the UN LDC list; it is shown as published.
        </p>
      }
    >
      <HouseBarChart data={data} measure="count" />
    </HouseCard>
  );
}

export function SidsLdcBudgetChart({ projects }: { projects: Project[] }) {
  const data = orderedGroups(
    sumBy(
      projects,
      (p) => p.sids_ldc_group,
      (p) => p.project_budget_usd,
    ),
  );
  return (
    <HouseCard
      title="Requested budget by SIDS/LDC classification"
      subtitle="Total requested budget (USD) per classification, as published for each request"
      note={
        <p>
          Each request's full budget is counted under its published classification. The report's Figure 2 splits
          multi-country budgets equally across countries, so its totals by group differ slightly from these.
        </p>
      }
    >
      <HouseBarChart data={data} measure="budget" />
    </HouseCard>
  );
}
