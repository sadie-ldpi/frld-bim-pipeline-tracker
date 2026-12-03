import type { Project } from "../../types";
import { HouseBarChart, HouseCard } from "./HouseChart";

const ORDER = ["Modality A", "Modality B", "Modality C"];

function shortModalityLabel(label: string): string {
  const match = label.match(/^Modality [A-C]/);
  return match ? match[0] : label;
}

function aggregate(projects: Project[], valueFn: (p: Project) => number) {
  const values = new Map<string, number>();
  const descriptions = new Map<string, string>();
  for (const p of projects) {
    const key = shortModalityLabel(p.access_modality_label);
    values.set(key, (values.get(key) ?? 0) + valueFn(p));
    descriptions.set(key, p.access_modality_label.replace(/^Modality [A-C] – /, ""));
  }
  const keys = [...ORDER.filter((k) => values.has(k)), ...[...values.keys()].filter((k) => !ORDER.includes(k))];
  return { data: keys.map((name) => ({ name, value: values.get(name)! })), descriptions };
}

function ModalityNote({ descriptions }: { descriptions: Map<string, string> }) {
  return (
    <div className="space-y-0.5">
      {[...descriptions.keys()]
        .sort()
        .map((key) => (
          <p key={key}>
            <span className="font-semibold text-body">{key}:</span> {descriptions.get(key)}
          </p>
        ))}
    </div>
  );
}

export function ModalityCountChart({ projects }: { projects: Project[] }) {
  const { data, descriptions } = aggregate(projects, () => 1);
  return (
    <HouseCard
      title="Funding requests by access modality"
      subtitle="Count of requests per modality"
      note={<ModalityNote descriptions={descriptions} />}
    >
      <HouseBarChart data={data} measure="count" />
    </HouseCard>
  );
}

export function ModalityBudgetChart({ projects }: { projects: Project[] }) {
  const { data, descriptions } = aggregate(projects, (p) => p.project_budget_usd);
  return (
    <HouseCard
      title="Requested budget by access modality"
      subtitle="Total requested budget (USD) per modality"
      note={<ModalityNote descriptions={descriptions} />}
    >
      <HouseBarChart data={data} measure="budget" />
    </HouseCard>
  );
}
