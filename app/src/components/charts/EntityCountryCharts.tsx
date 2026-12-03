import type { CountryLongRow, Project } from "../../types";
import { countBy, topN } from "../../lib/aggregate";
import { HouseBarChart, HouseCard } from "./HouseChart";

// Use the abbreviation in brackets at the end of an entity name, e.g. "... (UNDP)" -> "UNDP".
function entityShortLabel(name: string): string {
  const match = name.match(/\(([^)]+)\)\s*$/);
  return match && match[1].length <= 12 ? match[1] : name;
}

export function TopEntitiesChart({ projects }: { projects: Project[] }) {
  const named = projects.filter((p) => p.access_entity_access_ministry !== "TBD");
  // topN sorts largest first, and the first row is drawn at the top.
  const data = topN(
    countBy(named, (p) => p.access_entity_access_ministry),
    10,
  ).map((d) => ({ name: entityShortLabel(d.name), value: d.value, fullName: d.name }));

  return (
    <HouseCard
      title="Top 10 access entities by number of requests"
      subtitle="Access entities/access ministries named in the most requests"
      note={<p>Excludes modality A requests whose access ministry is not yet named ("TBD" in the source).</p>}
    >
      <HouseBarChart data={data} measure="count" showShare={false} categoryWidth={130} />
    </HouseCard>
  );
}

export function TopCountriesChart({ countryLong }: { countryLong: CountryLongRow[] }) {
  const data = topN(
    countBy(countryLong, (r) => r.country),
    10,
  );

  return (
    <HouseCard
      title="Top 10 countries by number of requests"
      subtitle="Countries named in the most requests"
      note={<p>Joint (multi-country) requests are counted once for each participating country.</p>}
    >
      <HouseBarChart data={data} measure="count" showShare={false} categoryWidth={150} />
    </HouseCard>
  );
}
