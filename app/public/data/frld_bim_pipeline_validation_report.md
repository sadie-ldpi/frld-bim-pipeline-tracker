# FRLD BIM funding requests: data cleaning and validation report
Generated: 2026-12-22

## Source
- FRLD/B.10/10/Rev.1, "Report on the status of funding requests under the Barbados Implementation Modalities", dated 2026-12-09. Status as at 2026-11-30.
- Annex II: 181 BIM funding requests. Annex III: 17 requests pending entry to the list.

## Checks against the report's own figures
| Check | Extracted | Report | Result |
|---|---|---|---|
| Row count | 181 | 181 | PASS |
| Row numbers 1..N with no gaps or duplicates | 1–181 | 1–181 | PASS |
| Pending-entry row count | 17 | 17 | PASS |
| Requests received (list + pending) | 198 | 198 | PASS |
| Total requested budget (USD, to nearest 0.1bn) | 2,901,826,674 | ~2,900,000,000 | PASS |
| Average request size (USD, to nearest 1m) | 16,032,192 | ~16,000,000 | PASS |
| Budget range (USD) | 5,000,000–20,000,000 | 5,000,000–20,000,000 | PASS |
| Average duration (years, 1 dp) | 4.10 | 4.1 | PASS |
| Countries covered (normalized names) | 119 | 119 | PASS |
| Region counts | {'Eastern Europe': 5, 'Latin America and the Caribbean': 42, 'Asia-Pacific': 48, 'Africa': 86} | {'Africa': 86, 'Asia-Pacific': 48, 'Latin America and the Caribbean': 42, 'Eastern Europe': 5} | PASS |
| Region budgets (USD, to nearest 0.1m) | {'Eastern Europe': '60.7m', 'Latin America and the Caribbean': '615.3m', 'Asia-Pacific': '750.2m', 'Africa': '1475.6m'} | {'Africa': '1500.0m', 'Asia-Pacific': '750.2m', 'Latin America and the Caribbean': '615.3m', 'Eastern Europe': '60.7m'} | PASS |
| Access modality counts | {'C': 149, 'A': 26, 'B': 6} | {'A': 26, 'B': 6, 'C': 149} | PASS |
| SIDS/LDC counts | {'Neither': 72, 'SIDS': 35, 'LDC': 63, 'SIDS/LDC': 11} | {'Neither': 72, 'LDC': 63, 'SIDS': 35, 'SIDS/LDC': 11} | PASS |
| Access entity types, modalities B and C (para. 14) | {'International': 110, 'National': 25, 'Regional': 20} | {'International': 110, 'National': 25, 'Regional': 20} | PASS |
| Requests in BIM pipeline (passed screening) | 145 | 145 | PASS |
| Stage count: Completeness check: incomplete | 32 | 32 | PASS |
| Stage count: Pending alignment with eligible activities for funding | 4 | 4 | PASS |
| Approved requests matched to the list (FRLD/B.10/11) | 5 | 5 | PASS |
| Approved budget (USD, to nearest 0.1m; FRLD/B.10/11) | 83,554,925 | ~83,600,000 | PASS |
| Approved oversight fees (USD, to nearest 0.1m; FRLD/B.10/11) | 6,484,754 | ~6,500,000 | PASS |

## Known ambiguities and source issues
- Figure 5 of the report shows 108 international and 16 regional access entities; paragraph 14 and the row-level table show 110 and 20. This tracker uses the row-level table.
- The report's SIDS/LDC budget figures (Figure 2b) split multi-country budgets equally across countries. This tracker assigns each request's full budget to its row-level SIDS/LDC classification, so budget totals by group differ slightly from Figure 2b.
- FRLD/B.10/10/Rev.1 (9 December 2026) replaces FRLD/B.10/10 (30 November 2026). It changes four requests: no. 10 Belize (LDC to SIDS), no. 59 Georgia (8 months to 8 years), no. 85 Lao PDR (LDC to Neither) and no. 150 Somalia (access ministry now TBD).

## Rows with notes or flags
| No. | Country | Flags | Note |
|---|---|---|---|
| 12 | Benin |  | Closing parenthesis missing from the title in the source. |
| 38 | Côte d’Ivoire | country_name_normalized | Country name normalized from 'Côte d’Ivoire'. |
| 39 | Côte d’Ivoire | country_name_normalized | Country name normalized from 'Côte d’Ivoire'. |
| 66 | Guyana | access_ministry_tbd |  |
| 84 | Kyrgyz Republic, Tajikistan, Uzbekistan | country_name_normalized | Country name normalized from 'Kyrgyz Republic, Tajikistan, Uzbekistan'. |
| 85 | Lao PDR | country_name_normalized | Country name normalized from 'Lao PDR'. |
| 106 | Mauritius | access_ministry_tbd |  |
| 125 | Nigeria | access_ministry_tbd |  |
| 128 | Pakistan | access_ministry_tbd |  |
| 134 | Republic of Congo | country_name_normalized;access_ministry_tbd | Country name normalized from 'Republic of Congo'. |
| 145 | Seychelles | access_ministry_tbd |  |
| 147 | Solomon Islands | access_ministry_tbd |  |
| 150 | Somalia | access_ministry_tbd |  |

## Field types
Fields marked Official in the data dictionary are taken directly from the report's table. Derived fields are calculated for this tracker.
