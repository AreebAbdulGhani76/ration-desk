# Spec: Manage ration stock

- Feature: 02 Stock
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the welfare desk currently have no reliable way to track ration supplies, so items run out without warning. This feature lets volunteers record incoming stock for the five approved items, see clear package quantities for Small and Large families, and receive low-stock warnings before items run out.

## 2. User stories
- As a volunteer, I want to add incoming stock for approved ration items, so that the desk always knows how much of each item is available.
- As a volunteer, I want to see a warning whenever an item's stock falls below 10 units, so that I can request replenishment before stock runs out.
- As a volunteer, I want Small and Large ration package quantities clearly defined by family size, so that every eligible family receives the right amount and stock never goes negative.

## 3. Rules
- R11: The desk tracks exactly 5 approved stock items and their units: **flour** (kg), **rice** (kg), **sugar** (kg), **oil** (litres), and **daal** (kg). All 5 items start at `0`. Any unapproved item is refused.
- R12: Volunteers add stock when supplies arrive. The added quantity must be a whole number above `0` (`1` or greater). Any invalid quantity (`0`, negative, decimal, or non-numeric) or unapproved item is refused with a clear message, and existing stock remains unchanged.
- R13: Each family receives a fixed ration package based on its family size:
  - **Small package** (1 to 4 members): 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal.
  - **Large package** (5 or more members): 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal.
- R14: Show a low-stock warning whenever an item's available stock falls strictly below `10` units (`0` to `9` units). When an item has `10` or more units, no low-stock warning is shown for it.
- R15: Stock can never go below `0`. Any operation that would reduce any item below `0` is refused with a clear message, and existing stock remains unchanged. If an authorized supervisor reverses a distribution, the deducted package quantities are restored to stock.

## 4. Acceptance criteria
- R11-a: Given a newly initialized desk with no stock added yet, when a volunteer checks the stock, then `flour`, `rice`, `sugar`, `oil`, and `daal` all show `0`.
- R11-b: Given `flour` is at `20` kg, when a volunteer tries to add `5` units of an unapproved item `"salt"`, then it is refused with a clear message listing valid items, and existing stock remains unchanged (`flour` stays `20` kg).
- R12-a: Given `flour` is at `0` kg, when a volunteer adds `25` kg of `flour`, then it is accepted and `flour` becomes `25` kg.
- R12-b: Given `oil` is at `0` litres, when a volunteer adds `1` litre of `oil` (just above `0`), then it is accepted and `oil` becomes `1` litre.
- R12-c: Given `rice` is at `15` kg, when a volunteer tries to add `0` kg of `rice` (at the invalid boundary `0`), then it is refused with a clear message, and `rice` remains `15` kg.
- R12-d: Given `sugar` is at `12` kg, when a volunteer tries to add `-5` kg (negative) or `2.5` kg (decimal) of `sugar`, then it is refused with a clear message, and `sugar` remains `12` kg.
- R13-a: Given a registered eligible family has `4` members (at the upper limit of Small), when their package is determined, then it is **Small**: `10` kg flour, `5` kg rice, `2` kg sugar, `2` litres oil, and `2` kg daal.
- R13-b: Given a registered eligible family has `5` members (at the lower limit of Large), when their package is determined, then it is **Large**: `20` kg flour, `10` kg rice, `4` kg sugar, `4` litres oil, and `4` kg daal.
- R14-a: Given `sugar` has `9` kg (just below the `10`-unit limit), when low-stock items are checked, then `sugar` is flagged with a low-stock warning.
- R14-b: Given `sugar` has `10` kg (exactly at the `10`-unit limit), when low-stock items are checked, then `sugar` is **not** flagged with a low-stock warning.
- R14-c: Given `daal` has `0` kg (empty/initial stock), when low-stock items are checked, then `daal` is flagged with a low-stock warning.
- R15-a: Given `flour` has `8` kg and all other items have `20` units, when a Small package requiring `10` kg of `flour` is requested, then it is refused with a clear message, and all stock levels remain unchanged (`flour` stays `8` kg, never `-2`).
- R15-b: Given `flour` has `10` kg, `rice` `5` kg, `sugar` `2` kg, `oil` `2` litres, and `daal` `2` kg, when a Small package is distributed, then stock becomes `0` for each item (exact `0` is allowed).

## 5. Edge cases
- Adding stock multiple times to the same item accumulates the total (for example, adding `10` kg of `flour` and then `15` kg results in `25` kg).
- Non-integer quantities (for example `2.5`), `0`, negative numbers (`-1`), or non-numeric values are refused with a clear message and leave existing stock unchanged.
- Unrecognized item names or blank item names are refused and leave existing stock unchanged.
- When an item has `10` units and a distribution reduces it to `9`, a low-stock warning immediately appears; adding `1` unit brings it back to `10` and clears the warning.
- Refused stock changes never partially update any of the 5 items.

## 6. Not included
- Editing or deleting historical stock entries.
- Expiry dates, batch numbers, suppliers, or purchase costs.
- Ration distribution slips and monthly limits (covered in Feature 3).
- Monthly usage reports and CSV export (covered in Feature 4).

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
