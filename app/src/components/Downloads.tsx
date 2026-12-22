const FILES: { label: string; file: string; description: string }[] = [
  {
    label: "Project-level CSV",
    file: "frld_bim_pipeline_clean.csv",
    description: "All 181 BIM funding requests, one row per request, including Board approvals.",
  },
  {
    label: "Country-level CSV",
    file: "frld_bim_pipeline_country_long.csv",
    description: "Exploded one row per country per request, for maps/country analysis.",
  },
  {
    label: "Pending entry CSV",
    file: "frld_bim_annex_ii_pending_clean.csv",
    description: "The 17 requests pending entry to the list, with the reason for each.",
  },
  {
    label: "Data dictionary",
    file: "frld_bim_data_dictionary.csv",
    description: "Field-by-field definitions and official vs. derived status.",
  },
  {
    label: "Validation report",
    file: "frld_bim_pipeline_validation_report.md",
    description: "Cross-checks against FRLD/B.10/10/Rev.1 and B.10/11, and known caveats.",
  },
];

export function Downloads() {
  return (
    <section aria-label="Data downloads" className="rounded-md border border-rule bg-white p-5">
      <h2 className="font-serif text-2xl font-bold text-ink">Data downloads</h2>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {FILES.map((f) => (
          <a
            key={f.file}
            href={`data/${f.file}`}
            download
            className="flex flex-col rounded-md border border-rule p-3 border-l-4 border-l-orange hover:border-ink hover:border-l-orange hover:bg-sand"
          >
            <span className="text-sm font-semibold text-rust underline underline-offset-2">{f.label}</span>
            <span className="mt-1 text-xs text-muted">{f.description}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
