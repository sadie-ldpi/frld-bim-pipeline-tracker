export function Methodology() {
  return (
    <section aria-label="Methodology and about" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Methodology &amp; about</h2>

      <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-700">
        <div>
          <h3 className="font-semibold text-slate-800">Source document</h3>
          <p>
            FRLD/B.9/7, "Report on the status of the pipeline for the Barbados Implementation Modalities"
            (document date 2026-07-05). Pipeline status as at 29 June 2026. The report identifies 198 funding
            requests received in total, of which 176 form the formal BIM pipeline (Annex I) and 22 are
            non-compliant or pending requests (Annex II), tracked separately from the formal pipeline.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">Extraction and cleaning process</h3>
          <p>
            Data was extracted from the Annex I and Annex II tables of FRLD/B.9/7 and validated against the
            report's own summary statistics (total requests, budget totals, regional and modality counts,
            duration ranges). All cross-checks against the report passed: row count (176), project number
            range (1–176), total requested budget (~USD 2.797bn vs. reported ~USD 2.8bn), average request size,
            budget and duration ranges, access modality counts, and region counts all match the source document.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">Official source fields vs. derived fields</h3>
          <p>
            Fields such as <code className="rounded bg-slate-100 px-1">project_no</code>,{" "}
            <code className="rounded bg-slate-100 px-1">title</code>,{" "}
            <code className="rounded bg-slate-100 px-1">country_raw</code>,{" "}
            <code className="rounded bg-slate-100 px-1">access_modality</code>,{" "}
            <code className="rounded bg-slate-100 px-1">project_budget_usd</code>,{" "}
            <code className="rounded bg-slate-100 px-1">implementation_time_frame_years</code>, and{" "}
            <code className="rounded bg-slate-100 px-1">stage_of_review</code> are taken directly from the
            Annex I table. Fields such as region, SIDS/LDC group, entity type/scope, and stage display labels
            are <strong>derived</strong> classifications built for this dashboard and should be treated as
            analytical, not official FRLD categories. The full field-by-field breakdown is in the data
            dictionary (downloadable below).
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">Stage of review vs. the report's Figure 7</h3>
          <p>
            The "funding requests by stage of review" chart uses the official, row-level{" "}
            <code className="rounded bg-slate-100 px-1">stage_of_review</code> field from Annex I, which
            assigns exactly one current stage per request and sums to the full pipeline of 176. The report's
            narrative Figure 7 presents review-round counts (e.g. requests in a first vs. subsequent round of
            conformity and technical review) that overlap with each other, so its bars sum to 181, not 176, and
            its "conformity and technical review" figure (25) is higher than the Annex I row-level figure used
            here (19). Both are accurate to their own definitions; this dashboard uses the row-level field
            because it is mutually exclusive and reconciles to the full pipeline count.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">SIDS / LDC caveats</h3>
          <p>
            FRLD/B.9/7 gives aggregate SIDS/LDC counts but not row-level country-group tags. The row-level
            SIDS/LDC classifications shown here use current UN-system lists, applied independently of the
            report. Multi-country requests with mixed country statuses are marked "Mixed/unclear." The "SIDS or
            LDC (combined)" filter option and the "SIDS and/or LDC requests" headline card show the union of
            requests touching at least one SIDS and/or LDC country (106 of 176, ~60% of requests and ~61% of
            requested budget) — distinct from the narrower "Contains SIDS and LDC" category, which covers
            requests where the listed countries include both an individual SIDS and an individual LDC.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">Multi-country budget caveat</h3>
          <p>
            For multi-country requests, the requested budget is reported as a single total for the whole
            request. Any per-country equal-split figures shown (e.g. in country-level views) divide that total
            evenly across listed countries for visualization purposes only — this is <strong>not</strong> an
            official country-level allocation.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">Access entity scope: no official row-level field</h3>
          <p>
            FRLD/B.9/7 does not tag each individual request as National, Regional, International, or MDB/RDB —
            Annex I only records the access entity's name and its access modality (A/B/C). The report gives
            entity-scope breakdowns only as pipeline-wide aggregates: 26 requests through modality A (direct
            access via national governments), and of the 150 requests through modality B/C, 107 through
            international access entities, 24 through national access entities, and 19 through regional access
            entities (paragraphs 11–12 and Figure 5) — a report-wide national total of 50 (28.4%). A row-level{" "}
            <code className="rounded bg-slate-100 px-1">access_entity_scope_inferred</code> field exists in the
            underlying data and drives the "access entity scope" filter, but it was inferred per entity during
            cleaning rather than taken from an official source, and we found it inconsistent even on its own
            terms (e.g. the Caribbean Development Bank is tagged "Regional" while functionally identical
            regional development banks like AfDB are tagged "MDB/RDB"). Because of that, we do not chart it as
            if it were a validated breakdown; the aggregate figures above are the only entity-scope numbers we
            treat as authoritative.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">Other known ambiguities</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              The report states the pipeline covers 119 countries. After normalizing Tanzania / United
              Republic of Tanzania into one canonical name, the clean country count used here is 118.
            </li>
            <li>Region coding reproduces the FRLD region totals; Armenia is coded Asia-Pacific for this purpose.</li>
          </ul>
        </div>

        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-900">
          <p>
            <strong>Disclaimer:</strong> This dashboard is independently produced and is not affiliated with,
            endorsed by, or maintained by the Fund for Responding to Loss and Damage. It uses publicly released
            information from FRLD/B.9/7. Any errors in extraction, cleaning, or classification are our own.
          </p>
        </div>
      </div>
    </section>
  );
}
