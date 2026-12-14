# Plan: Register and check families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all validation, eligibility calculation, duplicate checking, and CNIC masking inside `lib/ration-desk.ts` as pure functions with zero React or storage code. Store desk state in memory inside `createRationDesk` (supporting `getData()` and `saved` restoration) while the Next.js page in `app/families/page.tsx` (linked from `app/page.tsx`) handles the form UI, displays masked CNICs via `maskCnic()`, and persists `getData()` to `localStorage`. Write Vitest unit tests for every acceptance criterion in `tests/01-families.test.ts` before implementing the functions.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, and `getData` for Feature 1 |
| tests/01-families.test.ts | new | Automated Vitest tests covering every acceptance criterion (`R1-a` to `R10-a`) and edge cases |
| app/families/page.tsx | new | Families registration form, registered families list with masked CNICs, and `localStorage` persistence |
| app/page.tsx | changed | Adds navigation link to `/families` |

## 3. Data
`getData()` returns a serializable object containing the registered families (stored with full CNIC internally for `R7` duplicate checks and `getFamily` lookups, and only masked on screen via `maskCnic`):

```json
{
  "families": [
    {
      "name": "Tariq Mahmood",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 4,
      "income": 32000,
      "status": "eligible"
    }
  ]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | CNIC string | Masked CNIC string (e.g. `42101-*******-1`) | R9 |
| `createRationDesk(saved?)` | Optional `DeskData` | `RationDesk` instance with isolated state | R1–R10 |
| `registerFamily(input)` | `FamilyInput` | `{ ok: true, status }` or `{ ok: false, error }` | R1–R8, R10 |
| `getFamily(cnic)` | CNIC string | `Family` or `undefined` | R7 |
| `getData()` | None | Serializable `DeskData` | R7, R10 |

## 5. Screens
- **Families screen (`/families`)**:
  - Registration form with inputs for Head Name, CNIC (`42101-1234567-1`), Phone (`03001234567`), Area (dropdown of the 5 approved areas), Family Members (`1`–`20`), and Monthly Income (rupees), plus a **Register Family** button.
  - Clear inline error banner when `registerFamily` returns `{ ok: false, error }` (nothing is added to the list).
  - Confirmation message showing the assigned eligibility status (`eligible`, `review`, or `not_eligible`) when registration succeeds.
  - Table/list of registered families showing Name, Masked CNIC (`maskCnic`), Phone, Area, Members, Income, and Status. Full CNIC is never rendered on screen.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a valid head name is accepted and saved | R1-a | tests/01-families.test.ts |
| R1-b blank or space-only head name is refused | R1-b | tests/01-families.test.ts |
| R2-a valid CNIC format is accepted | R2-a | tests/01-families.test.ts |
| R2-b invalid CNIC format or missing dashes is refused | R2-b | tests/01-families.test.ts |
| R3-a valid 11-digit 03 phone number is accepted | R3-a | tests/01-families.test.ts |
| R3-b 10-digit, 12-digit, or non-03 phone number is refused | R3-b | tests/01-families.test.ts |
| R4-a approved area is accepted | R4-a | tests/01-families.test.ts |
| R4-b unapproved area is refused | R4-b | tests/01-families.test.ts |
| R5-a 0 family members is refused | R5-a | tests/01-families.test.ts |
| R5-b 1 family member at minimum limit is accepted | R5-b | tests/01-families.test.ts |
| R5-c 20 family members at maximum limit is accepted | R5-c | tests/01-families.test.ts |
| R5-d 21 family members is refused | R5-d | tests/01-families.test.ts |
| R6-a negative monthly income -1 is refused | R6-a | tests/01-families.test.ts |
| R6-b zero monthly income is accepted as eligible | R6-b | tests/01-families.test.ts |
| R6-c monthly income 1 is accepted as eligible | R6-c | tests/01-families.test.ts |
| R6-d decimal monthly income 15000.50 is refused | R6-d | tests/01-families.test.ts |
| R7-a duplicate CNIC is refused without changing existing record | R7-a | tests/01-families.test.ts |
| R8-a Rs 7,999 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b Rs 8,000 per person at limit is eligible | R8-b | tests/01-families.test.ts |
| R8-c Rs 8,001 per person is review | R8-c | tests/01-families.test.ts |
| R8-d Rs 11,999 per person is review | R8-d | tests/01-families.test.ts |
| R8-e Rs 12,000 per person at limit is review | R8-e | tests/01-families.test.ts |
| R8-f Rs 12,001 per person is not_eligible | R8-f | tests/01-families.test.ts |
| R9-a maskCnic hides middle 7 digits | R9-a | tests/01-families.test.ts |
| R10-a invalid submission saves nothing and returns clear error | R10-a | tests/01-families.test.ts |

## 7. Risks
- **Floating-point rounding in per-person income (`R8`)**: Dividing `24001 / 3` can produce floating-point noise; use exact integer multiplication (`income <= 8000 * members` and `income <= 12000 * members`) so repeating decimals are never rounded down.
- **Accidental full CNIC exposure in UI (`R9`)**: Always pass `family.cnic` through `maskCnic()` before rendering in `app/families/page.tsx`.
- **Two desks sharing state**: Ensure `createRationDesk()` creates fresh arrays/maps per instance rather than module-level globals.
- **Partial writes on validation failure (`R10`)**: Validate every field and duplicate CNIC before pushing into the families list.
