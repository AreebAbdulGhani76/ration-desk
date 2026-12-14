# Plan: Generate monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `getMonthlyReport(month)` and pure CSV formatting (`formatMonthlyReportCsv(month, report)`) inside `lib/ration-desk.ts` with zero React or storage code. Filter `distributions` by `month` (`YYYY-MM`), aggregate `familiesServed`, `byArea` (initialized to `0` for all 5 `AREAS`), `stockUsed` (initialized to `0` for all 5 `ITEMS`), and `notServed` (eligible families in registration order who were not served in `month`). Build `/report` in `app/report/page.tsx` (linked from `app/page.tsx`) with month selector, summary tables, masked CNICs (`maskCnic`), and CSV download. Write Vitest unit tests in `tests/04-report.test.ts` before implementing the functions.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `getMonthlyReport(month)` and `formatMonthlyReportCsv(month, report)` |
| tests/04-report.test.ts | new | Automated Vitest tests covering every acceptance criterion (`R22-a` to `R26-b`) and edge cases |
| app/report/page.tsx | new | Monthly report screen with month picker, served/area/stock tables, masked unserved eligible list, and CSV download button |
| app/page.tsx | changed | Adds navigation link to `/report` |

## 3. Data
`getMonthlyReport("2026-12")` returns a `MonthlyReport` object computed from `families` and `distributions` (no extra persisted fields needed in `getData()`):

```json
{
  "familiesServed": 2,
  "byArea": {
    "Naya Nazimabad": 0,
    "Orangi": 2,
    "Korangi": 0,
    "Lyari": 0,
    "Malir": 0
  },
  "stockUsed": {
    "flour": 30,
    "rice": 15,
    "sugar": 6,
    "oil": 6,
    "daal": 6
  },
  "notServed": ["42101-2222222-2"]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | `month: string` (`YYYY-MM`) | `MonthlyReport` (`familiesServed`, `byArea`, `stockUsed`, `notServed`) | R22, R23, R24, R25 |
| `formatMonthlyReportCsv(month, report)` | `month: string`, `report: MonthlyReport` | CSV string with masked CNICs (`maskCnic`) | R26 |
| `maskCnic(cnic)` | `cnic: string` | Masked CNIC (`42101-*******-1`) for screen and CSV output | R25, R26 |

## 5. Screens
- **Monthly Report screen (`/report`)**:
  - Month selector (`<input type="month">`, defaulting to current `YYYY-MM`).
  - Summary cards/stat showing **Total Families Served** for the selected month.
  - **By Area** table showing all 5 approved areas (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, `Malir`), including `0`.
  - **Stock Used** table showing all 5 approved items (`flour` kg, `rice` kg, `sugar` kg, `oil` litres, `daal` kg), including `0`.
  - **Eligible Families Not Served** section listing unserved eligible families in registration order with masked CNICs (`maskCnic`) — full CNIC is never rendered.
  - **Download CSV** button generating `ration-report-YYYY-MM.csv` via `formatMonthlyReportCsv()` with masked CNICs.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a counts only families served in selected month | R22-a | tests/04-report.test.ts |
| R22-b returns 0 families served when month has no distributions | R22-b | tests/04-report.test.ts |
| R23-a includes all 5 areas with 0 for unserved areas | R23-a | tests/04-report.test.ts |
| R24-a sums stock used for all 5 items in selected month only | R24-a | tests/04-report.test.ts |
| R24-b returns 0 for all 5 items when month has no distributions | R24-b | tests/04-report.test.ts |
| R25-a lists unserved eligible families only and excludes review/not_eligible | R25-a | tests/04-report.test.ts |
| R25-b preserves registration order for unserved eligible families | R25-b | tests/04-report.test.ts |
| R26-a formats CSV with month, totals, areas, items, and masked CNICs | R26-a | tests/04-report.test.ts |
| R26-b formats CSV for zero-distribution month with 0s and masked CNICs | R26-b | tests/04-report.test.ts |

## 7. Risks
- **Leaking full CNICs in CSV (`R26` + `R9`)**: `MonthlyReport.notServed` holds CNICs per the contract, so `formatMonthlyReportCsv()` and `app/report/page.tsx` must always pass every CNIC through `maskCnic()`.
- **Counting previous months (`R22`, `R24`)**: Filter `distributions` strictly by `d.month === month` before accumulating `familiesServed`, `byArea`, `stockUsed`, and `servedCnics`.
- **Missing zero-count keys (`R23`, `R24`)**: Initialize `byArea` from `AREAS` and `stockUsed` from `ITEMS` with `0` before iterating distributions.
- **CSV escaping**: Escape any field containing `,`, `"`, or newlines when building CSV rows.
