# Tasks: Register and check families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1, R2, R3, R4, R5, R6, R10): Write validation tests for family input fields (`R1-a` to `R6-d`, `R10-a`) | Files: tests/01-families.test.ts | Done when: the tests run and fail (functions not built yet)
- [ ] 2 (R7, R8, R9): Write tests for duplicate CNIC, eligibility boundaries, and `maskCnic` (`R7-a` to `R9-a`) | Files: tests/01-families.test.ts | Done when: the tests run and fail
- [ ] 3 (R9): Implement `maskCnic()` in `lib/ration-desk.ts` | Files: lib/ration-desk.ts | Done when: `R9-a` test passes
- [ ] 4 (R1, R2, R3, R4, R5, R6, R10): Implement input validation helpers and `getData()`/`getFamily()` scaffolding in `createRationDesk()` | Files: lib/ration-desk.ts | Done when: Task 1 validation tests pass
- [ ] 5 (R7, R8): Implement duplicate CNIC check and exact eligibility calculation (`eligible`, `review`, `not_eligible`) in `registerFamily()` | Files: lib/ration-desk.ts | Done when: all `tests/01-families.test.ts` tests pass
- [ ] 6 (R1–R10): Build `/families` screen with form, error/status messages, masked CNIC table, `localStorage` persistence, and home page link | Files: app/families/page.tsx, app/page.tsx | Done when: registering valid/invalid families and refreshing the browser works by hand with no full CNIC shown
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
