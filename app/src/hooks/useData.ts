import { useEffect, useState } from "react";
import type { CountryLongRow, PendingRow, Project, SummaryMetrics } from "../types";

interface DataState {
  projects: Project[];
  countryLong: CountryLongRow[];
  pending: PendingRow[];
  summary: SummaryMetrics | null;
  loading: boolean;
  error: string | null;
}

const base = import.meta.env.BASE_URL + "data/";

export function useData(): DataState {
  const [state, setState] = useState<DataState>({
    projects: [],
    countryLong: [],
    pending: [],
    summary: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetch(base + "frld_bim_pipeline_clean.json").then((r) => r.json()),
      fetch(base + "frld_bim_pipeline_country_long.json").then((r) => r.json()),
      fetch(base + "frld_bim_annex_ii_pending_clean.json").then((r) => r.json()),
      fetch(base + "frld_bim_pipeline_summary_metrics.json").then((r) => r.json()),
    ])
      .then(([projects, countryLong, pending, summary]) => {
        if (cancelled) return;
        setState({ projects, countryLong, pending, summary, loading: false, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setState((s) => ({ ...s, loading: false, error: String(err) }));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
