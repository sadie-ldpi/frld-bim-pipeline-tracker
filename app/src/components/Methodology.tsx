const code = "rounded bg-cream px-1";

export function Methodology() {
  return (
    <section aria-label="Methodology and about" className="rounded-md border border-rule bg-white p-5">
      <h2 className="font-serif text-2xl font-bold text-ink">Methodology &amp; about</h2>

      <div className="mt-4 space-y-4 text-sm leading-relaxed text-body">
        <div>
          <h3 className="font-semibold text-teal">Source document</h3>
          <p>
            FRLD/B.10/10, "Report on the status of BIM funding requests" (30 November 2026), prepared for the tenth
            meeting of the FRLD Board. Of the 198 funding requests received under the Barbados Implementation
            Modalities, 181 are on the list of BIM funding requests (Annex II) and 17 are pending entry to the list
            (Annex III). Of the 181, 145 have passed the completeness check and screening against eligible
            activities and form the BIM pipeline; countries have been asked to update the other 36.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-teal">Extraction and checks</h3>
          <p>
            The tables were extracted from the PDF, reviewed by hand, and checked against the report's own figures.
            All checks match: 181 requests, total requested budget of about USD 2.9bn, average request size of about
            USD 16m, budget range of USD 5m–20m, average duration of 4.1 years, 119 countries, region counts and
            budgets, access modality counts, SIDS/LDC counts, and the number of requests in the pipeline. The full
            list of checks is in the validation report (downloadable below).
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-teal">Official fields vs. derived fields</h3>
          <p>
            Title, country, access modality, access entity/access ministry, access entity type, budget,
            implementation time frame, region, SIDS/LDC classification and stage of review are all taken directly
            from the report's table. Derived fields include normalized country names, durations in years and
            months, short stage labels, and the <code className={code}>in_bim_pipeline</code> flag. The data
            dictionary (downloadable below) marks every field as official or derived.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-teal">Implementation time frame</h3>
          <p>
            Time frames are published as years and months (e.g. "3 years and 10 months"). They are shown here in
            years, rounded to one decimal place (3.8). The published text is kept in{" "}
            <code className={code}>implementation_time_frame_published</code>.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-teal">Multi-country budget caveat</h3>
          <p>
            Multi-country requests report one budget for the whole request. Per-country figures in the country-level
            data split that budget equally across the listed countries for analysis only — this is{" "}
            <strong>not</strong> an official country allocation.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-teal">Possible errors and inconsistencies in the source</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Belize (row 10) is classified as LDC. Belize is a SIDS and is not on the UN LDC list. It is shown as
              published.
            </li>
            <li>
              Georgia (row 59) has an implementation time frame of 8 months, below the 1.5–8 year range stated in the
              report. It may mean 8 years. It is shown as published.
            </li>
            <li>
              Seven modality A requests list their access ministry as "TBD" because the ministry has not yet been
              named.
            </li>
            <li>
              The report's Figure 5 shows 108 international and 16 regional access entities; the table and paragraph
              14 show 110 and 20. This tracker uses the table.
            </li>
            <li>
              The pending-entry table is headed Annex II in the PDF, but the report text calls it Annex III.
            </li>
            <li>
              Some country names are normalized for counting and filtering (e.g. "Lao PDR" to "Lao People's
              Democratic Republic", "Tanzania" to "United Republic of Tanzania").
            </li>
          </ul>
        </div>

        <div className="rounded-md border border-rule border-l-4 border-l-orange bg-sand p-3 text-ink">
          <p>
            <strong>Disclaimer:</strong> This dashboard is independently produced and is not affiliated with,
            endorsed by, or maintained by the Fund for Responding to Loss and Damage. It uses publicly released
            information from FRLD/B.10/10. Any errors in extraction, cleaning, or classification are our own.
          </p>
        </div>
      </div>
    </section>
  );
}
