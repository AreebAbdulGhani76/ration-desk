# Spec: Generate monthly report

- Feature: 04 Monthly Report
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of each month, the welfare desk currently has no accurate summary of how many families received ration, which areas were served, how much stock was used, or which eligible families were missed. This feature lets volunteers select a month, view the complete monthly summary, see unserved eligible families, and download the report as a CSV file.

## 2. User stories
- As a volunteer, I want to select a month and see how many families were served in total and in each of the 5 areas, so that I can report our monthly outreach accurately.
- As a volunteer, I want to see the total quantity of each of the 5 ration items used in that month and which eligible families were not served, so that I can plan follow-ups and replenishment.
- As a volunteer, I want to download the monthly report as a CSV file, so that I can share or archive it while keeping family CNICs masked.

## 3. Rules
- R22: The monthly report is generated for a selected calendar month (in `YYYY-MM` format, for example `2026-12`) and shows the total number of families who received ration during that month. Distributions from previous or other months must not be counted.
- R23: The report shows how many families received ration in each of the 5 approved areas (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, and `Malir`), including `0` for any area with no served families.
- R24: The report shows the total quantity used in the selected month for each of the 5 approved stock items (`flour` in kg, `rice` in kg, `sugar` in kg, `oil` in litres, and `daal` in kg), including `0` for any item not used.
- R25: The report includes a separate section listing all **eligible** families who did not receive ration during the selected month, in the order they were registered. Families with `review` or `not eligible` status are excluded, and CNICs are always masked on screen (`R9`).
- R26: Volunteers can download the monthly report as a CSV file. The CSV must contain the selected month, total families served, area-wise counts for all 5 areas, total stock used for all 5 items, and the eligible families not served (with masked CNICs such as `42101-*******-1` — full CNICs must never be exposed in exported files).

## 4. Acceptance criteria
- R22-a: Given `2` families received ration in `2026-12` (`2026-12-05` and `2026-12-14`) and `1` family received ration in `2026-11` (`2026-11-28`), when the volunteer selects month `2026-12`, then total families served is `2` (the November distribution is not counted).
- R22-b: Given no ration was distributed in `2026-10`, when the volunteer selects month `2026-10`, then total families served is `0`.
- R23-a: Given `2` families in `Orangi` and `1` family in `Lyari` received ration in `2026-12`, when the report for `2026-12` is generated, then area counts show `Orangi: 2`, `Lyari: 1`, `Naya Nazimabad: 0`, `Korangi: 0`, and `Malir: 0`.
- R24-a: Given `1` Small family (4 members) and `1` Large family (5 members) received ration in `2026-12`, and `1` Small family received ration in `2026-11`, when the report for `2026-12` is generated, then stock used for `2026-12` is `flour: 30` kg, `rice: 15` kg, `sugar: 6` kg, `oil: 6` litres, and `daal: 6` kg.
- R24-b: Given no ration was distributed in `2026-10`, when the report for `2026-10` is generated, then stock used for all 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) is `0`.
- R25-a: Given eligible family `"Tariq Mahmood"` (`42101-1111111-1`) and eligible family `"Nadia Khan"` (`42101-2222222-2`), plus a `review` family and a `not eligible` family, when only `"Tariq Mahmood"` receives ration in `2026-12`, then the not-served list for `2026-12` contains only `"Nadia Khan"` (displayed with masked CNIC `42101-*******-2`), and excludes `review` and `not eligible` families.
- R25-b: Given `2` eligible families registered in order (`"Tariq Mahmood"` then `"Nadia Khan"`) and neither received ration in `2026-10`, when the report for `2026-10` is generated, then both appear in the not-served list in registration order.
- R26-a: Given a generated report for `2026-12` with `2` served families and `1` unserved eligible family (`42101-2222222-2`), when the volunteer downloads the CSV, then the CSV contains the month `2026-12`, total served `2`, all 5 areas with their counts, all 5 stock items with their totals used, and the unserved eligible family with masked CNIC `42101-*******-2` (never the full CNIC).
- R26-b: Given a month `2026-10` with `0` distributions, when the volunteer downloads the CSV, then the CSV still includes month `2026-10`, total served `0`, all 5 areas at `0`, all 5 items at `0`, and any unserved eligible families with masked CNICs.

## 5. Edge cases
- Month with no registered families and no distributions: total served is `0`, all 5 areas are `0`, all 5 items are `0`, and the not-served list is empty.
- A family served in `2026-11` who did not receive ration in `2026-12` still appears in `2026-12`'s not-served eligible list.
- CSV fields containing commas or quotes are properly escaped so the downloaded CSV remains valid.
- Full CNICs never appear on screen or in the downloaded CSV (`R9`).

## 6. Not included
- Multi-month or custom date-range reports.
- PDF export or visual charts/graphs.
- Printing physical reports.
- Editing or deleting historical distributions.

## 7. Questions and client answers
| Question | Client's answer | Rule it changes |
|---|---|---|
| Supervisor kitne din mein review karega? | Supervisor must review the family within 3 working days. Until approval, no ration will be distributed. | R8, R16 |
| Kisi item ko running low kab consider kiya jayega? | An item will be considered low when its stock falls below 10 units. | R14 |
| Family members ki details save karni hain ya sirf total members? | Only the total number of family members needs to be saved, not individual details. | R5 |
| Stock mistake discover hone par distribution reverse karne ka option hona chahiye? | Yes, an authorized supervisor can reverse a distribution, and the stock must be restored accordingly. | R15, R20, R21 |
| Report mein sirf successfully ration receive karne wali families show hongi? | The report should include successfully served families, while eligible families who did not receive ration should appear in a separate section. | R22, R25 |

## 8. Change log
- v1 (2026-12-14): first version
