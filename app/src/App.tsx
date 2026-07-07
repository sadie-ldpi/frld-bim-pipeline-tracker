import { useMemo, useState } from "react";
import { Header } from "./components/Header";
import { SummaryCards } from "./components/SummaryCards";
import { FilterBar } from "./components/FilterBar";
import { ProjectTable } from "./components/ProjectTable";
import { Methodology } from "./components/Methodology";
import { Downloads } from "./components/Downloads";
import { StageChart } from "./components/charts/StageChart";
import { ModalityBudgetChart, ModalityCountChart } from "./components/charts/ModalityCharts";
import { RegionBudgetChart, RegionCountChart } from "./components/charts/RegionCharts";
import { TopCountriesChart, TopEntitiesChart } from "./components/charts/EntityCountryCharts";
import { DurationHistogram } from "./components/charts/DurationHistogram";
import { SidsLdcBudgetChart, SidsLdcCountChart } from "./components/charts/SidsLdcCharts";
import { AccessEntityScopeChart } from "./components/charts/AccessEntityScopeChart";
import { useData } from "./hooks/useData";
import { EMPTY_FILTERS, type Filters } from "./types";
import { filterProjects } from "./lib/filterProjects";

function App() {
  const { projects, countryLong, summary, loading, error } = useData();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  const noFiltersActive = useMemo(() => Object.values(filters).every((v) => v === null), [filters]);
  const filteredProjects = useMemo(() => filterProjects(projects, filters), [projects, filters]);
  const filteredProjectNos = useMemo(() => new Set(filteredProjects.map((p) => p.project_no)), [filteredProjects]);
  const filteredCountryLong = useMemo(
    () => countryLong.filter((r) => filteredProjectNos.has(r.project_no)),
    [countryLong, filteredProjectNos],
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading pipeline data…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center text-red-600">
        Failed to load data: {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <SummaryCards projects={filteredProjects} summary={noFiltersActive ? summary : null} />

        <FilterBar projects={projects} filters={filters} onChange={setFilters} />

        <section aria-label="Charts" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <StageChart projects={filteredProjects} />
          <ModalityCountChart projects={filteredProjects} />
          <ModalityBudgetChart projects={filteredProjects} />
          <RegionCountChart projects={filteredProjects} />
          <RegionBudgetChart projects={filteredProjects} />
          <SidsLdcCountChart projects={filteredProjects} />
          <SidsLdcBudgetChart projects={filteredProjects} />
          <AccessEntityScopeChart projects={filteredProjects} />
          <DurationHistogram projects={filteredProjects} />
          <TopEntitiesChart projects={filteredProjects} />
          <TopCountriesChart countryLong={filteredCountryLong} />
        </section>

        <ProjectTable projects={filteredProjects} />

        <Methodology />

        <Downloads />

        <footer className="py-6 text-center text-xs text-slate-400">
          Source: FRLD/B.9/7, "Report on the status of the pipeline for the Barbados Implementation
          Modalities." Independent, unofficial dashboard.
        </footer>
      </main>
    </div>
  );
}

export default App;
