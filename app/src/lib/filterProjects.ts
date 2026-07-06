import { SIDS_OR_LDC_COMBINED, type Filters, type Project } from "../types";

export function filterProjects(projects: Project[], filters: Filters): Project[] {
  return projects.filter((p) => {
    if (filters.stage_short && p.stage_short !== filters.stage_short) return false;
    if (filters.access_modality_label && p.access_modality_label !== filters.access_modality_label) return false;
    if (filters.region && p.region !== filters.region) return false;
    if (filters.country_group_current_un_any === SIDS_OR_LDC_COMBINED) {
      if (!p.contains_sids_current_un && !p.contains_ldc_current_un) return false;
    } else if (
      filters.country_group_current_un_any &&
      p.country_group_current_un_any !== filters.country_group_current_un_any
    )
      return false;
    if (
      filters.access_entity_scope_inferred &&
      p.access_entity_scope_inferred !== filters.access_entity_scope_inferred
    )
      return false;
    if (filters.is_multi_country !== null) {
      const want = filters.is_multi_country === "true";
      if (p.is_multi_country !== want) return false;
    }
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
