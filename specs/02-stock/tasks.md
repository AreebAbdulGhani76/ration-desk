# Tasks: Manage ration stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11, R12, R13): Write tests for initial stock, approved items, quantity validation, and Small/Large packages (`R11-a` to `R13-b`) | Files: tests/02-stock.test.ts | Done when: the tests run and fail (functions not built yet)
- [ ] 2 (R14, R15): Write tests for low-stock warning boundaries (`0`, `9`, `10`) and non-negative stock invariants (`R14-a` to `R15-b`) | Files: tests/02-stock.test.ts | Done when: the tests run and fail
- [ ] 3 (R11, R12, R15): Initialize `stock` at `0` in `createRationDesk()`, restore `stock` in `parseSavedData()`, include `stock` in `getData()`, and implement `getStock()` and `addStock()` | Files: lib/ration-desk.ts | Done when: `R11-a` to `R12-d` and `R15` tests pass
- [ ] 4 (R13, R14): Implement `getLowStockItems()` (`< 10` units) and Small/Large package lookup helper (`getPackageForMembers()`) | Files: lib/ration-desk.ts | Done when: all `tests/02-stock.test.ts` and `tests/01-families.test.ts` tests pass
- [ ] 5 (R11–R15): Build `/stock` screen with add-stock form, low-stock warnings, stock table, package reference, `localStorage` persistence (preserving `families`), and home page link | Files: app/stock/page.tsx, app/page.tsx | Done when: adding valid/invalid stock, seeing low-stock warnings, and refreshing the browser works by hand without losing `families` data
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
