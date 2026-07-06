export interface Project {
  project_no: number;
  title: string;
  country_raw: string;
  countries: string;
  country_count: number;
  is_multi_country: boolean;
  region: string;
  country_group_current_un_strict: string;
  country_group_current_un_any: string;
  contains_sids_current_un: boolean;
  contains_ldc_current_un: boolean;
  contains_country_that_is_both_sids_and_ldc_current_un: boolean;
  access_modality: string;
  access_modality_label: string;
  access_entity_access_ministry: string;
  access_entity_type_inferred: string;
  access_entity_scope_inferred: string;
  project_budget_usd: number;
  project_budget_millions_usd: number;
  budget_per_country_equal_split_usd: number;
  implementation_time_frame_years: number;
  implementation_time_frame_months: number;
  stage_of_review: string;
  stage_short: string;
  stage_order: number;
  source_document: string;
  source_document_title: string;
  source_document_date: string;
  pipeline_status_date: string;
  source_pdf_page: number;
  derived_fields_date: string;
  classification_notes: string;
  warning_flags: string;
}

export interface CountryLongRow {
  project_no: number;
  title: string;
  country: string;
  region: string;
  is_sids_current_un: boolean;
  is_ldc_current_un: boolean;
  country_group_current_un: string;
  project_budget_usd: number;
  country_count: number;
  project_budget_equal_split_usd: number;
  stage_of_review: string;
  access_modality: string;
  access_entity_access_ministry: string;
  source_document: string;
  source_pdf_page: number;
}

export interface PendingRow {
  pending_no: number;
  country_raw: string;
  countries: string;
  country_count: number;
  is_multi_country: boolean;
  region: string;
  entity: string;
  reason_for_pending_pipeline_entry: string;
  source_document: string;
  source_document_title: string;
  source_document_date: string;
  pipeline_status_date: string;
  source_pdf_page: number;
}

export interface SummaryMetrics {
  source_report_metrics: {
    funding_requests_received: number;
    formal_bim_pipeline_requests: number;
    non_compliant_or_pending_requests: number;
    reported_total_requested_budget_approx_usd: number;
    reported_average_request_size_approx_usd: number;
    reported_average_duration_years: number;
    reported_budget_range_usd: [number, number];
    reported_duration_range_years: [number, number];
    reported_region_counts: Record<string, number>;
    reported_country_count: number;
    reported_access_modality_counts: Record<string, number>;
  };
  extracted_table_metrics: {
    row_count: number;
    pending_annex_ii_row_count: number;
    project_number_min: number;
    project_number_max: number;
    total_requested_budget_usd: number;
    average_requested_budget_usd: number;
    minimum_requested_budget_usd: number;
    maximum_requested_budget_usd: number;
    average_implementation_time_frame_years: number;
    minimum_implementation_time_frame_years: number;
    maximum_implementation_time_frame_years: number;
    unique_countries_clean_count: number;
    unique_country_labels_source_spelling_count: number;
    country_project_rows: number;
    stage_counts_from_annex_i_table: Record<string, number>;
    region_counts: Record<string, number>;
    budget_by_region_usd: Record<string, number>;
    access_modality_counts: Record<string, number>;
    access_entity_scope_counts_inferred: Record<string, number>;
    country_group_counts_current_un_strict: Record<string, number>;
    country_group_counts_current_un_any: Record<string, number>;
  };
  known_ambiguities: string[];
}

export interface Filters {
  stage_short: string | null;
  access_modality_label: string | null;
  region: string | null;
  country_group_current_un_any: string | null;
  access_entity_scope_inferred: string | null;
  is_multi_country: string | null; // "true" | "false" | null
}

// Sentinel value for the SIDS/LDC filter meaning "any country in the request is
// SIDS and/or LDC", i.e. the union of the "SIDS only", "LDC only", and "SIDS and LDC"
// buckets in country_group_current_un_any. Not one of the raw category values.
export const SIDS_OR_LDC_COMBINED = "__any_sids_or_ldc__";

export const EMPTY_FILTERS: Filters = {
  stage_short: null,
  access_modality_label: null,
  region: null,
  country_group_current_un_any: null,
  access_entity_scope_inferred: null,
  is_multi_country: null,
};
