# FRLD BIM Pipeline Tracker

An independent, static dashboard of funding requests submitted under the Barbados Implementation
Modalities (BIM), based on FRLD/B.9/7, "Report on the status of the pipeline for the Barbados
Implementation Modalities" (pipeline status as at 29 June 2026).

This dashboard is independently produced and is not affiliated with, endorsed by, or maintained by
the Fund for Responding to Loss and Damage. It uses publicly released information from FRLD/B.9/7.
Any errors in extraction, cleaning, or classification are our own.

## Stack

Vite + React + TypeScript + Tailwind CSS + Recharts. No backend, no database — all data is served
as static JSON/CSV from `public/data/`.

## Development

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build for production
```

## Data

The cleaned dataset lives in `public/data/` and is documented in `frld_bim_data_dictionary.csv`
(field-by-field definitions and official vs. derived status) and
`frld_bim_pipeline_validation_report.md` (cross-checks against the source report and known
caveats). Both are linked from the dashboard's "Data downloads" section.
