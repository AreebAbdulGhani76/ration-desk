# Plan: Manage ration stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all stock state initialization, item/quantity validation, low-stock detection, and package definitions inside `lib/ration-desk.ts` as pure logic with zero React or storage code. Extend `createRationDesk(saved?)` so every desk starts with all 5 approved items (`flour`, `rice`, `sugar`, `oil`, `daal`) at `0`, persists `stock` alongside `families` in `getData()`, and restores `stock` when `saved` is provided. Build the `/stock` screen in `app/stock/page.tsx` (linked from `app/page.tsx`) to add stock, show low-stock warnings (`< 10` units), display Small/Large package sizes, and persist `getData()` in `localStorage`. Write Vitest unit tests in `tests/02-stock.test.ts` before implementing the functions.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `addStock`, `getStock`, `getLowStockItems`, `stock` in `createRationDesk`/`getData`, and Small/Large package helper for Feature 2 |
| tests/02-stock.test.ts | new | Automated Vitest tests covering every acceptance criterion (`R11-a` to `R15-b`) and edge cases |
| app/stock/page.tsx | new | Stock management page with add-stock form, current stock table, low-stock warnings, package reference, and `localStorage` persistence |
| app/page.tsx | changed | Adds navigation link to `/stock` |

## 3. Data
`getData()` returns a serializable object containing both `families` (from Feature 1) and `stock` (quantities for all 5 approved items, starting at `0` and never negative):

```json
{
  "families": [],
  "stock": {
    "flour": 25,
    "rice": 15,
    "sugar": 9,
    "oil": 10,
    "daal": 0
  }
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `createRationDesk(saved?)` | Optional `DeskData` | `RationDesk` instance with isolated `stock` starting at `0` | R11, R15 |
| `addStock(item, quantity)` | `item: string`, `quantity: number` | `{ ok: true }` or `{ ok: false, error }` | R11, R12, R15 |
| `getStock()` | None | `Record<Item, number>` copy for all 5 items | R11, R15 |
| `getLowStockItems()` | None | `Item[]` with stock strictly below `10` | R14 |
| `getPackageForMembers(members)` | `members: number` | Small (`10/5/2/2/2`) for `1–4` or Large (`20/10/4/4/4`) for `5+` | R13 |
| `getData()` | None | Serializable `DeskData` including `families` and `stock` | R11, R15 |

## 5. Screens
- **Stock screen (`/stock`)**:
  - Add Stock form with item dropdown (`flour` kg, `rice` kg, `sugar` kg, `oil` litres, `daal` kg), quantity input, and **Add Stock** button.
  - Inline error banner when `addStock()` returns `{ ok: false, error }` (existing stock remains unchanged).
  - Success message when stock is added.
  - Low-stock warning banner listing any items from `getLowStockItems()` (stock `< 10` units).
  - Current stock table showing all 5 items, their units, current quantity, and low-stock status badge.
  - Reference table showing Small (1–4 members) and Large (5+ members) package quantities.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a initial stock starts at 0 for all 5 items | R11-a | tests/02-stock.test.ts |
| R11-b unapproved item is refused without changing stock | R11-b | tests/02-stock.test.ts |
| R12-a adding valid whole number above 0 increases stock | R12-a | tests/02-stock.test.ts |
| R12-b adding quantity 1 just above 0 is accepted | R12-b | tests/02-stock.test.ts |
| R12-c adding quantity 0 is refused and leaves stock unchanged | R12-c | tests/02-stock.test.ts |
| R12-d adding negative or decimal quantity is refused without changing stock | R12-d | tests/02-stock.test.ts |
| R13-a Small package for 4 members returns 10/5/2/2/2 | R13-a | tests/02-stock.test.ts |
| R13-b Large package for 5 members returns 20/10/4/4/4 | R13-b | tests/02-stock.test.ts |
| R14-a stock at 9 units triggers low-stock warning | R14-a | tests/02-stock.test.ts |
| R14-b stock at 10 units does not trigger low-stock warning | R14-b | tests/02-stock.test.ts |
| R14-c stock at 0 units triggers low-stock warning | R14-c | tests/02-stock.test.ts |
| R15-a stock never goes below 0 and refused change keeps stock intact | R15-a | tests/02-stock.test.ts |
| R15-b stock can reach exact 0 without error | R15-b | tests/02-stock.test.ts |

## 7. Risks
- **Shared state across desks**: Returning a direct reference from `getStock()` could let callers mutate internal stock; always return a shallow copy.
- **Boundary off-by-one on low-stock (`R14`)**: `10` units must **not** trigger a warning (`qty < 10`, not `<= 10`).
- **Overwriting Feature 1 data in `localStorage`**: `/stock` and `/families` share the same `DeskData` key, so both pages must preserve both `families` and `stock` when calling `createRationDesk(saved)` and `getData()`.
- **Non-integer or `NaN` inputs**: Validate `Number.isInteger(quantity) && quantity > 0` before modifying stock so `NaN`, `0`, negatives, and decimals never corrupt totals.
