# Tasks: Distribute monthly ration

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R16, R17, R18): Write tests for eligible/review/not_eligible checks, unregistered CNIC refusal, and once-per-month rules (`R16-a` to `R18-b`) | Files: tests/03-distribution.test.ts | Done when: the tests run and fail (`Not built yet`)
- [ ] 2 (R19, R20, R21): Write tests for atomic stock checks, stock deduction, low-stock warning updates, and slip generation (`R19-a` to `R21-b`) | Files: tests/03-distribution.test.ts | Done when: the tests run and fail (`Not built yet`)
- [ ] 3 (R16, R17, R18): Add `distributions` state + `parseSavedDistributions()` in `createRationDesk()` / `getData()`, and implement date validation, CNIC lookup, eligibility check, and monthly limit check in `distribute()` | Files: lib/ration-desk.ts | Done when: `R16-a` to `R18-b` tests pass (with sufficient stock)
- [ ] 4 (R19, R20, R21): Implement atomic stock availability check, stock deduction, and sequential slip generation (`SP-01`, `SP-02`, ...) in `distribute()` | Files: lib/ration-desk.ts | Done when: all `tests/03-distribution.test.ts`, `tests/02-stock.test.ts`, and `tests/01-families.test.ts` tests pass
- [ ] 5 (R16–R21): Build `/distribute` screen with CNIC/date form, error/slip banners, low-stock warnings, masked CNIC distribution log, `localStorage` persistence, and home page link | Files: app/distribute/page.tsx, app/page.tsx | Done when: distributing ration, seeing slips/warnings, and refreshing the browser works by hand with no full CNIC shown
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
