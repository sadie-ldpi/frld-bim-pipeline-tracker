"""Build the tracker's data files from the reviewed source CSVs.

Step 2 of 2 in the data update (step 1 is extract_annex_tables.py). Standard library only.

Reads   Data/source/<report>.json plus the two CSVs it names, Data/source/*_review_notes.json, and
        the Board approvals file if the report config names one (approvals_json)
Writes  the same files to Data/ and app/public/data/:
          frld_bim_pipeline_clean.{csv,json}         one row per funding request
          frld_bim_pipeline_country_long.{csv,json}  one row per country per request
          frld_bim_annex_ii_pending_clean.{csv,json} requests pending entry to the list
          frld_bim_pipeline_summary_metrics.json
          frld_bim_data_dictionary.csv
          frld_bim_pipeline_validation_report.md

Exits with an error if any check against the report's own figures fails.

Example:
  python3 scripts/build_tracker_data.py Data/source/b10_10_rev1_report.json
"""

import csv
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIRS = [ROOT / "Data", ROOT / "app" / "public" / "data"]

REGION_NAMES = {"LAC": "Latin America and the Caribbean"}

# Source spelling -> name used for filtering and country counts.
COUNTRY_NAMES = {
    "Côte d’Ivoire": "Côte d'Ivoire",
    "Tanzania": "United Republic of Tanzania",
    "Lao PDR": "Lao People's Democratic Republic",
    "Kyrgyz Republic": "Kyrgyzstan",
    "Republic of Congo": "Congo",
}

MODALITY_LABELS = {
    "A": "Modality A – direct access via direct budget support through national governments",
    "B": "Modality B – direct access via direct budget support in partnership with multilateral development banks",
    "C": "Modality C – access in partnership with accredited entities",
}

SIDS_LDC_GROUPS = {
    "Neither": "Neither SIDS nor LDC",
    "SIDS": "SIDS",
    "LDC": "LDC",
    "SIDS/LDC": "SIDS and LDC",
}

# Published stage -> (short label, order). Order follows the review sequence.
STAGES = {
    "Completeness check: incomplete": ("Completeness check: incomplete", 1),
    "Pending alignment with eligible activities for funding": ("Pending eligibility alignment", 2),
    "Conformity and technical review (round 1)": ("Technical review (round 1)", 3),
    "Review comments sent to country (round 1)": ("Comments sent to country (round 1)", 4),
    "Conformity and technical review (round 2)": ("Technical review (round 2)", 5),
    "Conformity and technical review (round 3)": ("Technical review (round 3)", 6),
    "Met tier 1": ("Met tier 1", 7),
}
# Display stage for requests the Board has approved since the report. stage_of_review keeps the published stage.
APPROVED_STAGE = ("Approved by the Board", 8)
NOT_YET_IN_PIPELINE = {"Completeness check: incomplete", "Pending alignment with eligible activities for funding"}

DICTIONARY = [
    ("project_no", "Row number in the report's table (alphabetical by country; not a priority order).", "Official"),
    ("title", "Funding request title.", "Official"),
    ("country_raw", "Country field exactly as published.", "Official"),
    ("countries", "Pipe-separated country names, normalized for filtering and counting.", "Derived"),
    ("country_count", "Number of countries in the request.", "Derived"),
    ("is_multi_country", "True if the request covers more than one country.", "Derived"),
    ("region", "Region as published (LAC written out in full).", "Official"),
    ("sids_ldc_classification", "SIDS/LDC classification as published: Neither, SIDS, LDC or SIDS/LDC.", "Official"),
    ("sids_ldc_group", "Display label for sids_ldc_classification.", "Derived"),
    ("is_sids_or_ldc", "True if sids_ldc_classification is SIDS, LDC or SIDS/LDC.", "Derived"),
    ("access_modality", "Access modality A/B/C as published.", "Official"),
    ("access_modality_label", "Access modality with its description from the report's footnote.", "Derived from report footnote"),
    ("access_entity_access_ministry", "Access entity/access ministry as published (TBD where not yet named).", "Official"),
    ("access_entity_type", "Access entity type as published: National, Regional or International.", "Official"),
    ("project_budget_usd", "Requested project budget in USD.", "Official"),
    ("project_budget_millions_usd", "Requested budget in millions of USD.", "Derived"),
    ("budget_per_country_equal_split_usd", "Budget divided equally across listed countries. For country views only; not an official allocation.", "Derived"),
    ("implementation_time_frame_published", "Implementation time frame as published (e.g. '3 years and 10 months').", "Official"),
    ("implementation_time_frame_years", "Implementation time frame in years, rounded to one decimal place.", "Derived"),
    ("implementation_time_frame_months", "Implementation time frame in months.", "Derived"),
    ("stage_of_review", "Stage of review as published.", "Official"),
    ("stage_short", "Short display label for the stage; 'Approved by the Board' where the Board has approved the request since the report.", "Derived"),
    ("stage_order", "Order of the stage in the review sequence, for sorting.", "Derived"),
    ("in_bim_pipeline", "True if the request has passed the completeness check and eligibility screening (report para. 16).", "Derived"),
    ("board_approved", "True if the FRLD Board has approved the request.", "Derived"),
    ("board_approval_meeting", "Board meeting at which the request was approved.", "Derived"),
    ("board_approval_date", "Date the approval was reported.", "Derived"),
    ("board_document_id", "Request ID in the Board's overview document (e.g. FR-01).", "Official"),
    ("oversight_fees_usd", "Oversight fees in USD, on top of the project budget. Approved requests only.", "Official"),
    ("estimated_beneficiaries", "Estimated target number of beneficiaries, from the Board's overview document. Approved requests only.", "Official"),
    ("source_document", "Source document and annex.", "Metadata"),
    ("source_document_title", "Source document title.", "Metadata"),
    ("source_document_date", "Source document date.", "Metadata"),
    ("status_date", "Date the statuses refer to.", "Metadata"),
    ("derived_fields_date", "Date the derived fields were generated.", "Metadata"),
    ("classification_notes", "Notes on normalized values or possible source issues.", "Derived"),
    ("warning_flags", "Semicolon-separated flags: access_ministry_tbd, possible_source_error, country_name_normalized.", "Derived"),
]


def split_countries(raw: str) -> list[str]:
    """Split on commas that are not inside parentheses, e.g. 'Iran (Islamic Republic of)'."""
    parts, depth, cur = [], 0, ""
    for ch in raw:
        depth += ch == "("
        depth -= ch == ")"
        if ch == "," and depth == 0:
            parts.append(cur.strip())
            cur = ""
        else:
            cur += ch
    parts.append(cur.strip())
    return [p for p in parts if p]


def normalize_countries(raw: str) -> tuple[list[str], bool]:
    names = split_countries(raw)
    normalized = [COUNTRY_NAMES.get(n, n) for n in names]
    return normalized, normalized != names


def months_from_published(text: str) -> int:
    m = re.fullmatch(r"(?:(\d+) years?)?(?: and )?(?:(\d+) months?)?", text.strip())
    if not m or not text.strip():
        raise ValueError(f"unrecognized time frame: {text!r}")
    return int(m[1] or 0) * 12 + int(m[2] or 0)


def read_csv(path: Path) -> list[dict]:
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def write_outputs(name: str, rows: list[dict]) -> None:
    for d in OUT_DIRS:
        with open(d / f"{name}.json", "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False, indent=1)
            f.write("\n")
        with open(d / f"{name}.csv", "w", encoding="utf-8-sig", newline="") as f:
            w = csv.DictWriter(f, fieldnames=list(rows[0]))
            w.writeheader()
            w.writerows(rows)


def main() -> None:
    cfg_path = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "Data/source/b10_10_rev1_report.json")
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    src = cfg_path.parent
    notes_path = src / cfg_path.name.replace("_report.json", "_review_notes.json")
    review = json.loads(notes_path.read_text(encoding="utf-8")) if notes_path.exists() else {}
    today = date.today().isoformat()
    approvals_cfg = json.loads((src / cfg["approvals_json"]).read_text(encoding="utf-8")) if cfg.get("approvals_json") else {}
    approvals = {a["project_no"]: a for a in approvals_cfg.get("approvals", [])}
    doc = cfg["source_document"]
    meta = {
        "source_document_title": cfg["source_document_title"],
        "source_document_date": cfg["source_document_date"],
        "status_date": cfg["status_date"],
    }

    projects, country_long = [], []
    for r in read_csv(src / cfg["requests_csv"]):
        no = int(r["No."])
        countries, renamed = normalize_countries(r["Country"])
        stage = r["Stage of review"]
        if stage not in STAGES:
            raise SystemExit(f"Row {no}: unknown stage {stage!r}. Add it to STAGES.")
        cls = r["SIDS/LDC classification"]
        if cls not in SIDS_LDC_GROUPS:
            raise SystemExit(f"Row {no}: unknown SIDS/LDC classification {cls!r}.")
        budget = int(r["Project budget (USD)"])
        published = r["Implementation time frame (as published)"]
        months = months_from_published(published)

        approval = approvals.get(no)
        if approval:
            pairs = [
                ("country", approval["country"], "|".join(countries)),
                ("access entity", approval["access_entity"], r["Access entity/access ministry"]),
                ("budget", approval["budget_usd"], budget),
                ("time frame", approval["time_frame"], published),
            ]
            for label, want, got in pairs:
                if want != got:
                    raise SystemExit(f"Row {no}: approval {approval['id']} {label} {want!r} does not match the report's {got!r}.")

        notes, flags = [], []
        if renamed:
            notes.append(f"Country name normalized from '{r['Country']}'.")
            flags.append("country_name_normalized")
        if r["Access entity/access ministry"] == "TBD":
            flags.append("access_ministry_tbd")
        if str(no) in review:
            notes.append(review[str(no)]["note"])
            flags += review[str(no)]["flags"]

        p = {
            "project_no": no,
            "title": r["Title"],
            "country_raw": r["Country"],
            "countries": "|".join(countries),
            "country_count": len(countries),
            "is_multi_country": len(countries) > 1,
            "region": REGION_NAMES.get(r["Region"], r["Region"]),
            "sids_ldc_classification": cls,
            "sids_ldc_group": SIDS_LDC_GROUPS[cls],
            "is_sids_or_ldc": cls != "Neither",
            "access_modality": r["Access modality"],
            "access_modality_label": MODALITY_LABELS[r["Access modality"]],
            "access_entity_access_ministry": r["Access entity/access ministry"],
            "access_entity_type": r["Access entity type"],
            "project_budget_usd": budget,
            "project_budget_millions_usd": round(budget / 1e6, 3),
            "budget_per_country_equal_split_usd": round(budget / len(countries), 2),
            "implementation_time_frame_published": published,
            "implementation_time_frame_years": float(r["Implementation time frame (years)"]),
            "implementation_time_frame_months": months,
            "stage_of_review": stage,
            "stage_short": (APPROVED_STAGE if approval else STAGES[stage])[0],
            "stage_order": (APPROVED_STAGE if approval else STAGES[stage])[1],
            "in_bim_pipeline": stage not in NOT_YET_IN_PIPELINE,
            "board_approved": bool(approval),
            "board_approval_meeting": approvals_cfg["meeting"] if approval else "",
            "board_approval_date": approvals_cfg["approval_date"] if approval else "",
            "board_document_id": approval["id"] if approval else "",
            "oversight_fees_usd": approval["oversight_fees_usd"] if approval else None,
            "estimated_beneficiaries": approval["beneficiaries"] if approval else "",
            "source_document": f"{doc} {cfg['requests_annex']}",
            **meta,
            "derived_fields_date": today,
            "classification_notes": " ".join(notes),
            "warning_flags": ";".join(dict.fromkeys(flags)),
        }
        projects.append(p)
        for c in countries:
            country_long.append({
                "project_no": no,
                "title": p["title"],
                "country": c,
                "region": p["region"],
                "project_sids_ldc_classification": cls,
                "project_budget_usd": budget,
                "country_count": len(countries),
                "project_budget_equal_split_usd": p["budget_per_country_equal_split_usd"],
                "stage_of_review": stage,
                "access_modality": p["access_modality"],
                "access_entity_access_ministry": p["access_entity_access_ministry"],
                "source_document": p["source_document"],
            })

    # Pending requests have no region column; use the region of the same country on the list,
    # or the report config for countries that appear only in the pending table.
    region_of = {**cfg.get("pending_country_regions", {}), **{c["country"]: c["region"] for c in country_long}}
    pending = []
    for r in read_csv(src / cfg["pending_csv"]):
        countries, _ = normalize_countries(r["Country"])
        regions = sorted({region_of.get(c, "Unknown") for c in countries})
        pending.append({
            "pending_no": int(r["No."]),
            "country_raw": r["Country"],
            "countries": "|".join(countries),
            "country_count": len(countries),
            "is_multi_country": len(countries) > 1,
            "region": " / ".join(regions),
            "entity": r["Entity"],
            "reason_for_pending_entry": r["Reason for pending entry"],
            "source_document": f"{doc} {cfg['pending_annex']}",
            **meta,
        })

    # ---- metrics and validation ------------------------------------------------------------
    rep = cfg["reported"]
    n = len(projects)
    total = sum(p["project_budget_usd"] for p in projects)
    years = [p["implementation_time_frame_months"] / 12 for p in projects]
    budgets = [p["project_budget_usd"] for p in projects]
    nos = [p["project_no"] for p in projects]
    unique_countries = sorted({c["country"] for c in country_long})
    region_counts = Counter(p["region"] for p in projects)
    region_budget = defaultdict(int)
    for p in projects:
        region_budget[p["region"]] += p["project_budget_usd"]
    modality_counts = Counter(p["access_modality"] for p in projects)
    cls_counts = Counter(p["sids_ldc_classification"] for p in projects)
    cls_budget = defaultdict(int)
    for p in projects:
        cls_budget[p["sids_ldc_classification"]] += p["project_budget_usd"]
    type_counts = Counter(p["access_entity_type"] for p in projects)
    bc_type_counts = Counter(p["access_entity_type"] for p in projects if p["access_modality"] != "A")
    stage_counts = Counter(p["stage_of_review"] for p in projects)
    in_pipeline = sum(p["in_bim_pipeline"] for p in projects)

    checks = [
        ("Row count", n, rep["funding_requests_on_list"], n == rep["funding_requests_on_list"]),
        ("Row numbers 1..N with no gaps or duplicates", f"{min(nos)}–{max(nos)}", f"1–{n}", sorted(nos) == list(range(1, n + 1))),
        ("Pending-entry row count", len(pending), rep["funding_requests_pending_entry"], len(pending) == rep["funding_requests_pending_entry"]),
        ("Requests received (list + pending)", n + len(pending), rep["funding_requests_received"], n + len(pending) == rep["funding_requests_received"]),
        ("Total requested budget (USD, to nearest 0.1bn)", f"{total:,}", f"~{rep['total_requested_budget_approx_usd']:,}", round(total / 1e8) == round(rep["total_requested_budget_approx_usd"] / 1e8)),
        ("Average request size (USD, to nearest 1m)", f"{total / n:,.0f}", f"~{rep['average_request_size_approx_usd']:,}", round(total / n / 1e6) == round(rep["average_request_size_approx_usd"] / 1e6)),
        ("Budget range (USD)", f"{min(budgets):,}–{max(budgets):,}", "{:,}–{:,}".format(*rep["budget_range_usd"]), [min(budgets), max(budgets)] == rep["budget_range_usd"]),
        ("Average duration (years, 1 dp)", f"{sum(years) / n:.2f}", rep["average_duration_years"], round(sum(years) / n, 1) == rep["average_duration_years"]),
        ("Countries covered (normalized names)", len(unique_countries), rep["country_count"], len(unique_countries) == rep["country_count"]),
        ("Region counts", dict(region_counts), rep["region_counts"], dict(region_counts) == rep["region_counts"]),
        ("Region budgets (USD, to nearest 0.1m)", {k: f"{v / 1e6:.1f}m" for k, v in region_budget.items()}, {k: f"{v / 1e6:.1f}m" for k, v in rep["region_budget_approx_usd"].items()},
         all(abs(region_budget[k] - v) <= (5e7 if v >= 1e9 else 5e4) for k, v in rep["region_budget_approx_usd"].items())),
        ("Access modality counts", dict(modality_counts), rep["access_modality_counts"], dict(modality_counts) == rep["access_modality_counts"]),
        ("SIDS/LDC counts", dict(cls_counts), rep["sids_ldc_counts"], dict(cls_counts) == rep["sids_ldc_counts"]),
        ("Access entity types, modalities B and C (para. 14)", dict(bc_type_counts), rep["access_entity_type_counts_text_para_14"], dict(bc_type_counts) == rep["access_entity_type_counts_text_para_14"]),
        ("Requests in BIM pipeline (passed screening)", in_pipeline, rep["funding_requests_in_bim_pipeline"], in_pipeline == rep["funding_requests_in_bim_pipeline"]),
    ] + [
        (f"Stage count: {k}", stage_counts.get(k, 0), v, stage_counts.get(k, 0) == v) for k, v in rep["stage_counts_figure_7"].items()
    ]
    approved = [p for p in projects if p["board_approved"]]
    approved_budget = sum(p["project_budget_usd"] for p in approved)
    if approvals:
        a_doc = approvals_cfg["source_document"]
        fees = sum(p["oversight_fees_usd"] for p in approved)
        want_b = approvals_cfg["reported_total_budget_approx_usd"]
        want_f = approvals_cfg["reported_total_oversight_fees_approx_usd"]
        checks += [
            (f"Approved requests matched to the list ({a_doc})", len(approved), len(approvals), len(approved) == len(approvals)),
            (f"Approved budget (USD, to nearest 0.1m; {a_doc})", f"{approved_budget:,}", f"~{want_b:,}", round(approved_budget / 1e5) == round(want_b / 1e5)),
            (f"Approved oversight fees (USD, to nearest 0.1m; {a_doc})", f"{fees:,}", f"~{want_f:,}", round(fees / 1e5) == round(want_f / 1e5)),
        ]

    warnings = []
    lo, hi = rep["duration_range_years"]
    off = [p for p in projects if not lo <= p["implementation_time_frame_months"] / 12 <= hi]
    if off or max(years) != hi:
        warnings.append(
            f"Duration range in the table is {min(years):.2f}–{max(years):.2f} years; the report states {lo}–{hi}. "
            + "Rows outside the stated range: "
            + ", ".join(f"{p['project_no']} ({p['country_raw']}, {p['implementation_time_frame_published']})" for p in off)
            + "."
        )
    unknown = [p for p in pending if "Unknown" in p["region"]]
    if unknown:
        warnings.append("Pending rows with no region match: " + ", ".join(str(p["pending_no"]) for p in unknown))

    summary = {
        "source": {"document": doc, **meta, "source_pdf_url": cfg.get("source_pdf_url"), "derived_fields_date": today},
        "source_report_metrics": rep,
        "extracted_table_metrics": {
            "row_count": n,
            "pending_entry_row_count": len(pending),
            "in_bim_pipeline_count": in_pipeline,
            "total_requested_budget_usd": total,
            "average_requested_budget_usd": round(total / n, 2),
            "minimum_requested_budget_usd": min(budgets),
            "maximum_requested_budget_usd": max(budgets),
            "average_implementation_time_frame_years": round(sum(years) / n, 4),
            "minimum_implementation_time_frame_years": round(min(years), 2),
            "maximum_implementation_time_frame_years": round(max(years), 2),
            "unique_countries_count": len(unique_countries),
            "country_project_rows": len(country_long),
            "stage_counts": dict(sorted(stage_counts.items(), key=lambda kv: STAGES[kv[0]][1])),
            "region_counts": dict(region_counts),
            "budget_by_region_usd": dict(region_budget),
            "access_modality_counts": dict(modality_counts),
            "access_entity_type_counts": dict(type_counts),
            "sids_ldc_classification_counts": dict(cls_counts),
            "budget_by_sids_ldc_classification_usd": dict(cls_budget),
        },
        "board_approvals": {
            **{k: approvals_cfg.get(k) for k in ("meeting", "approval_date", "source_document", "source_document_title", "source_document_date", "approval_basis")},
            "approved_count": len(approved),
            "approved_budget_usd": approved_budget,
        } if approvals else None,
        "known_ambiguities": cfg.get("notes", []) + warnings,
    }

    # ---- write ------------------------------------------------------------------------------
    for d in OUT_DIRS:
        d.mkdir(parents=True, exist_ok=True)
    write_outputs("frld_bim_pipeline_clean", projects)
    write_outputs("frld_bim_pipeline_country_long", country_long)
    write_outputs("frld_bim_annex_ii_pending_clean", pending)

    lines = [
        "# FRLD BIM funding requests: data cleaning and validation report",
        f"Generated: {today}",
        "",
        "## Source",
        f"- {doc}, \"{cfg['source_document_title']}\", dated {cfg['source_document_date']}. Status as at {cfg['status_date']}.",
        f"- {cfg['requests_annex']}: {n} BIM funding requests. {cfg['pending_annex']}: {len(pending)} requests pending entry to the list.",
        "",
        "## Checks against the report's own figures",
        "| Check | Extracted | Report | Result |",
        "|---|---|---|---|",
    ]
    for label, got, want, ok in checks:
        lines.append(f"| {label} | {got} | {want} | {'PASS' if ok else 'FAIL'} |")
    lines += ["", "## Known ambiguities and source issues"] + [f"- {a}" for a in summary["known_ambiguities"]]
    flagged = [p for p in projects if p["classification_notes"] or p["warning_flags"]]
    lines += ["", "## Rows with notes or flags", "| No. | Country | Flags | Note |", "|---|---|---|---|"]
    lines += [f"| {p['project_no']} | {p['country_raw']} | {p['warning_flags']} | {p['classification_notes']} |" for p in flagged]
    lines += ["", "## Field types",
              "Fields marked Official in the data dictionary are taken directly from the report's table. Derived fields are calculated for this tracker."]
    report_md = "\n".join(lines) + "\n"

    for d in OUT_DIRS:
        (d / "frld_bim_pipeline_summary_metrics.json").write_text(json.dumps(summary, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        (d / "frld_bim_pipeline_validation_report.md").write_text(report_md, encoding="utf-8")
        with open(d / "frld_bim_data_dictionary.csv", "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(["field", "description", "status"])
            w.writerows(DICTIONARY)

    failed = [c for c in checks if not c[3]]
    for label, got, want, ok in checks:
        print(f"{'PASS' if ok else 'FAIL'}  {label}: {got} (report: {want})")
    for w_ in warnings:
        print("NOTE ", w_)
    if failed:
        raise SystemExit(f"{len(failed)} check(s) failed. Data files were written; review before publishing.")


if __name__ == "__main__":
    main()
