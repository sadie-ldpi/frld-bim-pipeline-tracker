const FILES: { label: string; file: string; description: string }[] = [
  {
    label: "Project-level CSV",
    file: "frld_bim_pipeline_clean.csv",
    description: "All 176 formal pipeline requests, one row per project.",
  },
  {
    label: "Country-level CSV",
    file: "frld_bim_pipeline_country_long.csv",
    description: "Exploded one row per country per request, for maps/country analysis.",
  },
  {
    label: "Data dictionary",
    file: "frld_bim_data_dictionary.csv",
    description: "Field-by-field definitions and official vs. derived status.",
  },
  {
    label: "Validation report",
    file: "frld_bim_pipeline_validation_report.md",
    description: "Cross-checks against FRLD/B.9/7 and known caveats.",
  },
];

export function Downloads() {
  return (
    <section aria-label="Data downloads" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Data downloads</h2>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FILES.map((f) => (
          <a
            key={f.file}
            href={`data/${f.file}`}
            download
            className="flex flex-col rounded-md border border-slate-200 p-3 hover:border-slate-400 hover:bg-slate-50"
          >
            <span className="text-sm font-medium text-slate-800">{f.label}</span>
            <span className="mt-1 text-xs text-slate-500">{f.description}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
