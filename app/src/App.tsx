import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { AccessEntityTypeChart } from "./components/charts/AccessEntityTypeChart";
import { CountryMap } from "./components/charts/CountryMap";
import { useData } from "./hooks/useData";
import { EMPTY_FILTERS, type Filters } from "./types";
import { filterProjects } from "./lib/filterProjects";
import { isEmbedMode, startHeightReporting } from "./lib/embed";

function App() {
  const { projects, countryLong, summary, loading, error } = useData();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const rootRef = useRef<HTMLDivElement>(null);

  // Tell the host page our height when shown in an iframe. Re-run once data has loaded,
  // because the loading message is rendered in a different element.
  useEffect(() => (rootRef.current ? startHeightReporting(rootRef.current) : undefined), [loading, error]);

  const noFiltersActive = useMemo(() => Object.values(filters).every((v) => v === null), [filters]);
  const filteredProjects = useMemo(() => filterProjects(projects, filters), [projects, filters]);
  const filteredProjectNos = useMemo(() => new Set(filteredProjects.map((p) => p.project_no)), [filteredProjects]);
  const filteredCountryLong = useMemo(
    () => countryLong.filter((r) => filteredProjectNos.has(r.project_no)),
    [countryLong, filteredProjectNos],
  );
  // The map applies every filter except the country one, so other countries stay visible
  // while the selected country is highlighted.
  const mapProjects = useMemo(() => filterProjects(projects, { ...filters, country: null }), [projects, filters]);
  const mapCountryLong = useMemo(() => {
    const nos = new Set(mapProjects.map((p) => p.project_no));
    return countryLong.filter((r) => nos.has(r.project_no));
  }, [mapProjects, countryLong]);
  const selectCountry = useCallback((country: string | null) => setFilters((f) => ({ ...f, country })), []);

  if (loading) {
    return (
      <div ref={rootRef} className={`flex items-center justify-center text-muted ${isEmbedMode ? "py-24" : "min-h-screen"}`}>
        Loading funding request data…
      </div>
    );
  }

  if (error) {
    return (
      <div ref={rootRef} className={`flex items-center justify-center text-rust ${isEmbedMode ? "py-24" : "min-h-screen"}`}>
        Failed to load data: {error}
      </div>
    );
  }

  return (
    <div ref={rootRef} className={isEmbedMode ? "flow-root" : "min-h-screen bg-sand"}>
      <Header compact={isEmbedMode} />

      <main className={`mx-auto max-w-7xl space-y-6 ${isEmbedMode ? "px-1 py-4" : "px-4 py-6 sm:px-6 lg:px-8"}`}>
        <SummaryCards projects={filteredProjects} summary={noFiltersActive ? summary : null} />

        <FilterBar projects={projects} filters={filters} onChange={setFilters} />

        <section aria-label="Charts" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CountryMap projects={mapProjects} countryLong={mapCountryLong} selected={filters.country} onSelect={selectCountry} />
          <StageChart projects={filteredProjects} />
          <ModalityCountChart projects={filteredProjects} />
          <ModalityBudgetChart projects={filteredProjects} />
          <RegionCountChart projects={filteredProjects} />
          <RegionBudgetChart projects={filteredProjects} />
          <SidsLdcCountChart projects={filteredProjects} />
          <SidsLdcBudgetChart projects={filteredProjects} />
          <AccessEntityTypeChart projects={filteredProjects} />
          <DurationHistogram projects={filteredProjects} />
          <TopEntitiesChart projects={filteredProjects} />
          <TopCountriesChart countryLong={filteredCountryLong} />
        </section>

        <ProjectTable projects={filteredProjects} />

        <Methodology />

        <Downloads />

        <footer className="py-6 text-center text-xs text-muted">
          Source: FRLD/B.10/10/Rev.1, "Report on the status of funding requests under the Barbados Implementation Modalities" (9 December 2026), and
          FRLD/B.10/11 for Board approvals.
          Independent, unofficial dashboard.
        </footer>
      </main>
    </div>
  );
}

export default App;
