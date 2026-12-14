# Plan: Distribute monthly ration

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement all distribution eligibility, CNIC lookup, once-per-month checking, atomic stock verification/deduction, and sequential slip generation (`SP-01`, `SP-02`, ...) inside `lib/ration-desk.ts` with zero React or storage code. Extend `createRationDesk(saved?)` to store `distributions` in memory alongside `families` and `stock`, and persist/restore them via `getData()`. Build `/distribute` in `app/distribute/page.tsx` (linked from `app/page.tsx`) with masked CNIC display (`maskCnic`), low-stock warnings, slip confirmation, and `localStorage` persistence. Write Vitest tests in `tests/03-distribution.test.ts` before implementing the code.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `distribute(cnic, date)`, `distributions` state in `createRationDesk`/`getData`, and date/month validation |
| tests/03-distribution.test.ts | new | Automated Vitest tests covering every acceptance criterion (`R16-a` to `R21-b`) and edge cases |
| app/distribute/page.tsx | new | Distribution day screen with CNIC/date form, slip confirmation, masked CNIC history, low-stock warnings, and `localStorage` persistence |
| app/page.tsx | changed | Adds navigation link to `/distribute` |

## 3. Data
`getData()` returns a serializable object containing `families`, `stock`, and `distributions` (keeping full CNIC internally for `R17`/`R18` lookups, and masking it on screen via `maskCnic`):

```json
{
  "families": [],
  "stock": {
    "flour": 15,
    "rice": 10,
    "sugar": 8,
    "oil": 10,
    "daal": 8
  },
  "distributions": [
    {
      "slip": "SP-01",
      "cnic": "42101-1234567-1",
      "date": "2026-12-14",
      "month": "2026-12",
      "package": {
        "flour": 10,
        "rice": 5,
        "sugar": 2,
        "oil": 2,
        "daal": 2
      }
    }
  ]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `createRationDesk(saved?)` | Optional `DeskData` | `RationDesk` instance with isolated `distributions` state | R18, R20, R21 |
| `distribute(cnic, date)` | `cnic: string`, `date: string` (`YYYY-MM-DD`) | `{ ok: true, slip, package }` or `{ ok: false, error }` | R16, R17, R18, R19, R20, R21 |
| `getFamily(cnic)` | `cnic: string` | `Family` or `undefined` (used to verify registration and eligibility) | R16, R17 |
| `getPackageForMembers(members)` | `members: number` | Small (`10/5/2/2/2`) or Large (`20/10/4/4/4`) package | R19 |
| `getStock()` | None | `Record<Item, number>` after deductions | R19, R20 |
| `getLowStockItems()` | None | `Item[]` below `10` units after deductions | R20 |
| `maskCnic(cnic)` | `cnic: string` | Masked CNIC (`42101-*******-1`) for UI display | R21 |
| `getData()` | None | Serializable `DeskData` including `families`, `stock`, and `distributions` | R18, R20, R21 |

## 5. Screens
- **Distribution screen (`/distribute`)**:
  - Form with CNIC input (`42101-1234567-1`), Date input (`YYYY-MM-DD`, defaulting to today), and **Distribute Ration** button.
  - Inline error banner when `distribute()` returns `{ ok: false, error }` (stock and records remain unchanged).
  - Success banner displaying the issued slip number (e.g., `SP-01`), masked CNIC (`maskCnic`), and package quantities.
  - Low-stock warning banner updated immediately from `getLowStockItems()` after each distribution.
  - Distribution log table showing Slip, Masked CNIC, Date, and Package summary (full CNIC never rendered on screen).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a eligible family with sufficient stock succeeds | R16-a | tests/03-distribution.test.ts |
| R16-b review family is refused without changing stock or records | R16-b | tests/03-distribution.test.ts |
| R16-c not_eligible family is refused without changing stock or records | R16-c | tests/03-distribution.test.ts |
| R17-a unregistered CNIC is refused without changing stock | R17-a | tests/03-distribution.test.ts |
| R18-a second distribution in same month is refused | R18-a | tests/03-distribution.test.ts |
| R18-b distribution in a new month is accepted | R18-b | tests/03-distribution.test.ts |
| R19-a insufficient flour for Small package refuses and changes nothing | R19-a | tests/03-distribution.test.ts |
| R19-b insufficient oil for Large package refuses and changes nothing | R19-b | tests/03-distribution.test.ts |
| R20-a successful distribution deducts package and updates low-stock warnings | R20-a | tests/03-distribution.test.ts |
| R20-b exact stock match deducts all items to 0 and flags all low-stock | R20-b | tests/03-distribution.test.ts |
| R21-a successful distributions receive distinct slip numbers (SP-01, SP-02) | R21-a | tests/03-distribution.test.ts |
| R21-b refused distribution does not issue a slip number | R21-b | tests/03-distribution.test.ts |

## 7. Risks
- **Partial stock deduction (`R19`)**: Check all 5 items before subtracting any item so a failure on `daal` never leaves `flour` deducted.
- **Invalid calendar dates**: Reject malformed or impossible dates (like `2026-02-30` or blank strings) before checking monthly duplicates.
- **Slip number collisions after restore (`R21`)**: Derive the next slip sequence from existing `distributions.length + 1` (or max numeric suffix) so restored desks never reuse `SP-01`.
- **Overwriting shared `localStorage` data**: `/distribute` must load and save the full `DeskData` (`families`, `stock`, `distributions`).
