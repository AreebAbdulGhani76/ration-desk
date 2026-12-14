# Tasks: Generate monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R22, R23, R24): Write tests for monthly served count, previous-month exclusion, all 5 area counts, and all 5 stock used totals (`R22-a` to `R24-b`) | Files: tests/04-report.test.ts | Done when: the tests run and fail (`Not built yet`)
- [ ] 2 (R25, R26): Write tests for unserved eligible families in registration order and CSV export with masked CNICs (`R25-a` to `R26-b`) | Files: tests/04-report.test.ts | Done when: the tests run and fail (`Not built yet` / missing function)
- [ ] 3 (R22, R23, R24, R25): Implement `getMonthlyReport(month)` in `createRationDesk()` | Files: lib/ration-desk.ts | Done when: `R22-a` to `R25-b` tests pass
- [ ] 4 (R26): Implement `formatMonthlyReportCsv(month, report)` with CSV escaping and `maskCnic()` in `lib/ration-desk.ts` | Files: lib/ration-desk.ts | Done when: all `tests/04-report.test.ts`, `tests/03-distribution.test.ts`, `tests/02-stock.test.ts`, and `tests/01-families.test.ts` tests pass
- [ ] 5 (R22–R26): Build `/report` screen with month selector, summary/area/stock tables, masked unserved eligible list, CSV download, and home page link | Files: app/report/page.tsx, app/page.tsx | Done when: viewing monthly reports, switching months, and downloading CSV works by hand with no full CNIC shown
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
