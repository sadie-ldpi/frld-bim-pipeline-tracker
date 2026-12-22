import type { Project } from "../../types";
import { formatUsdFull } from "../../lib/format";

// Details of one Board-approved programme, shown with the approved view of the map.
export function ApprovedProgrammeCard({ programme: p }: { programme: Project }) {
  return (
    <div className="rounded-md border border-rule border-l-4 border-l-orange bg-white p-4 text-sm" aria-live="polite">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">{p.countries.replace(/\|/g, ", ")}</p>
      <p className="mt-1 leading-snug font-semibold text-ink">{p.title}</p>
      <dl className="mt-3 space-y-2">
        <Detail label="Amount approved" value={formatUsdFull(p.project_budget_usd)} />
        <Detail label="Access entity" value={p.access_entity_access_ministry} />
        <Detail label="Estimated beneficiaries" value={p.estimated_beneficiaries} />
      </dl>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  );
}
