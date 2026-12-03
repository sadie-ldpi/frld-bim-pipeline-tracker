import { SIDS_OR_LDC_COMBINED, type Filters, type Project } from "../types";

export function filterProjects(projects: Project[], filters: Filters): Project[] {
  return projects.filter((p) => {
    if (filters.stage_short && p.stage_short !== filters.stage_short) return false;
    if (filters.access_modality_label && p.access_modality_label !== filters.access_modality_label) return false;
    if (filters.region && p.region !== filters.region) return false;
    if (filters.sids_ldc_group === SIDS_OR_LDC_COMBINED) {
      if (!p.is_sids_or_ldc) return false;
    } else if (filters.sids_ldc_group && p.sids_ldc_group !== filters.sids_ldc_group) return false;
    if (filters.access_entity_type && p.access_entity_type !== filters.access_entity_type) return false;
    if (filters.is_multi_country !== null) {
      const want = filters.is_multi_country === "true";
      if (p.is_multi_country !== want) return false;
    }
    if (filters.country && !p.countries.split("|").includes(filters.country)) return false;
    return true;
  });
}

export function uniqueValues<T, K extends keyof T>(rows: T[], key: K): string[] {
  const set = new Set<string>();
  for (const row of rows) {
    const v = row[key];
    if (v !== null && v !== undefined) set.add(String(v));
  }
  return Array.from(set).sort();
}
