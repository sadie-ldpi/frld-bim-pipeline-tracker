"""Extract the BIM funding request tables from an FRLD status report PDF.

Step 1 of 2 in the data update. Produces two CSVs for human review:

  * the list of BIM funding requests (11 columns, same order as the report's table,
    plus the implementation time frame as published, which the build step uses for months)
  * the funding requests pending entry to the list

Review (and correct, if needed) those CSVs before running build_tracker_data.py.

Requires pdfplumber (pip install pdfplumber).

Example (FRLD/B.10/10/Rev.1):
  python3 scripts/extract_annex_tables.py \
      "Data/FRLD_B.10_10_Rev.1_Report on the status of BIM funding requests.pdf" \
      --requests-pages 13-44 --pending-pages 45-46 --out-dir Data/source --prefix b10_10_rev1
"""

import argparse
import csv
import re
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

import pdfplumber

REQUEST_HEADERS = [
    "No.",
    "Title",
    "Country",
    "Access modality",
    "Access entity/access ministry",
    "Access entity type",
    "Project budget (USD)",
    "Implementation time frame (years)",
    "Region",
    "SIDS/LDC classification",
    "Stage of review",
    "Implementation time frame (as published)",
]
PENDING_HEADERS = ["No.", "Country", "Entity", "Reason for pending entry"]

# Words the PDF breaks across lines in narrow columns without a hyphen.
WORD_BREAK_FIXES = {
    "Completen ess": "Completeness",
    "Plurinatio nal": "Plurinational",
    "Madagasca r": "Madagascar",
    "Mozambiq ue": "Mozambique",
    "Montenegr o": "Montenegro",
    "SIDS/LD C": "SIDS/LDC",
}


def page_range(text: str) -> range:
    start, _, end = text.partition("-")
    return range(int(start) - 1, int(end or start))


def join_lines(parts: list[str]) -> str:
    """Join a cell's wrapped lines; keep a trailing hyphen and join without a space."""
    out = ""
    for line in (l.strip() for p in parts for l in p.split("\n")):
        if not line:
            continue
        out = line if not out else (out + line if out.endswith("-") else f"{out} {line}")
    out = re.sub(r"\s+", " ", out).strip()
    for broken, fixed in WORD_BREAK_FIXES.items():
        out = out.replace(broken, fixed)
    return out


def extract_rows(pdf, pages: range, ncols: int) -> list[list[str]]:
    """Read table rows, merging rows that continue across a page break."""
    rows: list[list[list[str]]] = []
    for i in pages:
        for table in pdf.pages[i].extract_tables():
            for raw in table:
                cells = [c or "" for c in raw]
                if len(cells) != ncols:
                    raise ValueError(f"page {i + 1}: expected {ncols} columns, got {len(cells)}: {cells}")
                if cells[0].strip() == "No.":
                    continue
                if cells[0].strip().isdigit():
                    rows.append([[c] if c else [] for c in cells])
                elif rows:
                    for k, c in enumerate(cells):
                        if c:
                            rows[-1][k].append(c)
    return [[join_lines(c) for c in r] for r in rows]


def years_decimal(published: str) -> str:
    m = re.fullmatch(r"(?:(\d+) years?)?(?: and )?(?:(\d+) months?)?", published)
    if not m or not published:
        raise ValueError(f"unrecognized time frame: {published!r}")
    months = int(m[1] or 0) * 12 + int(m[2] or 0)
    return str((Decimal(months) / 12).quantize(Decimal("0.1"), ROUND_HALF_UP))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pdf")
    ap.add_argument("--requests-pages", required=True, help="1-based page range, e.g. 13-46")
    ap.add_argument("--pending-pages", required=True, help="1-based page range, e.g. 47-48")
    ap.add_argument("--out-dir", default="Data/source")
    ap.add_argument("--prefix", required=True, help="file name prefix, e.g. b10_10")
    args = ap.parse_args()

    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    with pdfplumber.open(args.pdf) as pdf:
        requests = extract_rows(pdf, page_range(args.requests_pages), 11)
        pending = extract_rows(pdf, page_range(args.pending_pages), 4)

    with open(out / f"{args.prefix}_funding_requests.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(REQUEST_HEADERS)
        for r in requests:
            published = r[7]
            w.writerow([int(r[0]), *r[1:6], int(r[6].replace(",", "")), years_decimal(published), *r[8:11], published])

    with open(out / f"{args.prefix}_pending_entry.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(PENDING_HEADERS)
        for r in pending:
            w.writerow([int(r[0]), *r[1:]])

    print(f"{len(requests)} funding requests, {len(pending)} pending entry -> {out}")


if __name__ == "__main__":
    main()
