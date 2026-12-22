# FRLD BIM Pipeline Tracker

An independent, static dashboard of funding requests submitted under the Barbados Implementation
Modalities (BIM), based on FRLD/B.10/10/Rev.1, "Report on the status of funding requests under the Barbados Implementation Modalities"
(status as at 30 November 2026).

This dashboard is independently produced and is not affiliated with, endorsed by, or maintained by
the Fund for Responding to Loss and Damage. It uses publicly released information from FRLD/B.10/10/Rev.1.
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

## Updating the data for a new FRLD report

The data is built in two steps by the scripts in `../scripts/`. Run them from the repository root.

1. **Extract the tables from the PDF** (needs `pip install pdfplumber`). Save the PDF in `Data/`, find the
   page ranges of the two tables, and run:

   ```bash
   python3 scripts/extract_annex_tables.py "Data/<report>.pdf" \
       --requests-pages 13-44 --pending-pages 45-46 --out-dir Data/source --prefix b10_10_rev1
   ```

   Review the two CSVs it writes in `Data/source/` against the PDF and correct them by hand if needed.

2. **Build the tracker data** (standard library only). Copy `Data/source/b10_10_rev1_report.json` for the new
   report, update the document details and the figures the report states, add any row notes to
   `<prefix>_review_notes.json`, then run:

   ```bash
   python3 scripts/build_tracker_data.py Data/source/<prefix>_report.json
   ```

   It writes the data files to `Data/` and `app/public/data/` and checks them against the report's figures.
   It stops with an error if a check fails, or if the report uses a stage of review or SIDS/LDC label the
   script doesn't know yet (add it to `STAGES` or `SIDS_LDC_GROUPS`).

3. Update the report references in the app text (header, methodology, chart notes, footer, `index.html`).


## Embedding on ldpolicy.org

The tracker can be shown inside an iframe on ldpolicy.org. The ready-to-paste WordPress snippet is
`../embed/wordpress-snippet.html`; paste it into a Custom HTML block.

- **Embed mode:** `?embed=1` hides the dark title band (the host page has its own title), makes the
  background transparent, and shows a short line with the status date, the source link and a link to
  the full-screen tracker. Without `?embed=1` the tracker looks the same as before.
- **Auto-height:** inside an iframe, the tracker posts its height to the parent page
  (`{ type: "ldpi-bim-tracker:height", height }`). The snippet's script accepts it only from
  `https://bim-tracker.ldpolicy.org` and only sets the iframe's height. If WordPress strips the
  script, the iframe keeps a fixed height and scrolls inside itself.
- **Who can embed it:** `netlify.toml` sends a `Content-Security-Policy: frame-ancestors` header
  listing the allowed sites: ldpolicy.org and the partner site lossanddamagefundtracker.org
  (both with and without `www`). Browsers refuse to show the tracker in an iframe on any other
  site. The rule matches whole domains, not pages, so any page on an allowed domain can embed it.
  To add a partner, append its `https://` domain to that header and deploy.
- **Partners** use the same snippet (`../embed/wordpress-snippet.html`), pasted into any HTML embed
  block on their site; it works outside WordPress too. If the partner's site sends its own
  Content-Security-Policy, it must allow `frame-src https://bim-tracker.ldpolicy.org`.
- **Don't use viewport units (`vh`) for heights** in the app. Inside an iframe that is sized to fit
  its content, `vh` grows with the iframe and creates a resize loop. Use fixed pixel heights instead
  (the table uses `max-h-[640px]`).
