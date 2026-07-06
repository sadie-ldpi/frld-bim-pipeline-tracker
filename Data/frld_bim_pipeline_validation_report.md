# FRLD BIM pipeline data cleaning and validation report
Generated: 2026-07-06
## Source
- Report on the status of the pipeline for the Barbados Implementation Modalities (FRLD/B.9/7 Annex I), document date 2026-07-05.
- Pipeline status date: 2026-06-29.

## Validation checks
- Annex I row count: **176**. Expected formal BIM pipeline rows: **176**. Result: **PASS**.
- Project number range: **1–176**. Expected: **1–176**. Result: **PASS**.
- Duplicate project numbers: **none**.
- Missing project numbers: **none**.
- Extracted total requested budget: **USD 2,796,900,411** (~USD 2.797bn). Report says approximately USD 2.8bn. Result: **PASS**.
- Average requested budget: **USD 15,891,480**. Report says approximately USD 15.9m. Result: **PASS**.
- Budget range: **USD 5,000,000–20,000,000**. Report says USD 5m–20m. Result: **PASS**.
- Average implementation duration: **4.070 years**. Report says approximately 4.1 years. Result: **PASS**.
- Duration range: **1.5–8.0 years**. Report says 1.5–8 years. Result: **PASS**.
- Access modality counts: **{'C': 144, 'A': 26, 'B': 6}**. Report says A=26, B=6, C=144. Result: **PASS**.
- Region counts: **{'Africa': 81, 'Latin America and the Caribbean': 42, 'Asia-Pacific': 49, 'Eastern Europe': 4}**. Report says Africa=81, Asia-Pacific=49, LAC=42, Eastern Europe=4. Result: **PASS**.
- Unique country labels using source spellings: **119**. Report says 119. Result: **PASS**.
- Unique countries after dashboard normalization: **118**. This differs from 119 because Tanzania/United Republic of Tanzania are normalized into one canonical label.

## Stage counts from Annex I table
- Completeness check and eligibility screening: 129
- Conformity and technical review: 19
- Review feedback sent to country: 24
- Met tier 1: 4

Note: Figure 7 in the report presents workflow/status counts that may not be mutually exclusive. The table-level stage counts above sum to 176 and are used in the cleaned project-level dataset.

## Derived field caveats
- The report states the pipeline covers 119 countries. After normalizing Tanzania/United Republic of Tanzania into one canonical name, the clean country count is 118. If the source spellings are kept distinct but Côte d’Ivoire apostrophes are normalized, the count is 119.
- FRLD B.9/7 gives aggregate SIDS/LDC counts but not row-level country-group tags. Row-level SIDS/LDC classifications here use current UN-system lists and mark mixed multi-country requests as Mixed/unclear.
- Entity type is inferred from access modality and access entity names; it should be treated as an analytical classification, not an official FRLD field.
- Region coding is designed to reproduce the FRLD region totals; Armenia is coded Asia-Pacific for this purpose.

## Output files
- frld_bim_pipeline_clean.csv
- frld_bim_pipeline_clean.json
- frld_bim_pipeline_country_long.csv
- frld_bim_pipeline_country_long.json
- frld_bim_annex_ii_pending_clean.csv
- frld_bim_annex_ii_pending_clean.json
- frld_bim_pipeline_summary_metrics.json
- frld_bim_data_dictionary.csv
