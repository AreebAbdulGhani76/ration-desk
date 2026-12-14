# Spec: Distribute monthly ration

- Feature: 03 Distribution Day
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the welfare desk currently hand out ration using paper registers, which allows some families to collect twice in the same month and leaves stock totals out of sync. This feature lets volunteers look up a registered family by CNIC, verify eligibility, monthly limits, and stock availability, deduct the package from stock, update low-stock warnings, and issue a unique distribution slip number.

## 2. User stories
- As a volunteer, I want to look up a family by CNIC and distribute their monthly ration package, so that only eligible families who have not collected this month receive ration.
- As a volunteer, I want any failed check (unregistered CNIC, non-eligible status, duplicate monthly collection, or insufficient stock) to stop the distribution with a clear message, so that stock and records never change by mistake.
- As a volunteer, I want each successful distribution to deduct stock, update low-stock warnings, and generate a unique slip number, so that every handout is accurately tracked.

## 3. Rules
- R16: Only **eligible** families can receive ration. Families with **review** status (awaiting supervisor review within 3 working days) or **not eligible** status are refused with a clear message, and stock and distribution records remain unchanged.
- R17: Family identification uses CNIC. Any CNIC that is not registered (or does not match the valid CNIC format) is refused with a clear message, and stock and distribution records remain unchanged.
- R18: A family can receive ration at most once per calendar month (for example, `2026-12`). A second request for the same family in the same month is refused with a clear message, while a request in a new month (for example, `2027-01`) is allowed.
- R19: Each eligible family receives the package for its size (Small for 1 to 4 members; Large for 5 or more members). If **any** item in the required package does not have enough stock, the entire distribution is refused with a clear message, and nothing changes (no partial deduction and no slip issued).
- R20: A successful distribution deducts the exact package quantities from stock and updates low-stock warnings (any item falling below `10` units triggers a low-stock warning).
- R21: Every successful distribution generates a unique non-empty slip number (for example, `SP-01`, `SP-02`). On screen, the family's CNIC remains masked (`R9`).

## 4. Acceptance criteria
- R16-a: Given `"Tariq Mahmood"` (`42101-1234567-1`, 4 members, Rs 24,000) is **eligible** and stock has `25` kg flour, `15` kg rice, `10` kg sugar, `10` litres oil, and `10` kg daal, when a volunteer distributes ration on `2026-12-14`, then the distribution succeeds.
- R16-b: Given `"Sadia Bibi"` (`42101-2345678-2`, 4 members, Rs 40,000) has **review** status, when a volunteer tries to distribute ration on `2026-12-14`, then it is refused with a clear message, and stock and distribution records remain unchanged.
- R16-c: Given `"Kamran Ali"` (`42101-3456789-3`, 4 members, Rs 60,000) has **not eligible** status, when a volunteer tries to distribute ration on `2026-12-14`, then it is refused with a clear message, and stock and distribution records remain unchanged.
- R17-a: Given CNIC `42101-9999999-9` is not registered, when a volunteer tries to distribute ration on `2026-12-14`, then it is refused with a clear message, and stock and distribution records remain unchanged.
- R18-a: Given `"Tariq Mahmood"` (`42101-1234567-1`) already received ration on `2026-12-05`, when a volunteer tries to distribute ration to him again on `2026-12-20` (same month `2026-12`), then it is refused with a clear message, and stock remains unchanged with no new slip issued.
- R18-b: Given `"Tariq Mahmood"` (`42101-1234567-1`) received ration on `2026-12-05` and stock is sufficient, when a volunteer distributes ration to him on `2027-01-03` (new month `2027-01`), then it is accepted and a new slip is issued.
- R19-a: Given an eligible Small family (4 members, requiring `10` kg flour) and stock has `9` kg flour (1 below required) with `50` units of every other item, when a volunteer tries to distribute ration on `2026-12-14`, then it is refused with a clear message, `flour` remains `9` kg, all other items remain `50`, and no slip is issued.
- R19-b: Given an eligible Large family (5 members, requiring `4` litres oil) and stock has `50` kg flour, `50` kg rice, `50` kg sugar, `3` litres oil (1 below required), and `50` kg daal, when a volunteer tries to distribute ration on `2026-12-14`, then it is refused with a clear message, all stock items remain unchanged, and no slip is issued.
- R20-a: Given an eligible Small family (4 members) and stock has `25` kg flour, `15` kg rice, `10` kg sugar, `12` litres oil, and `10` kg daal, when ration is distributed on `2026-12-14`, then stock becomes `15` kg flour, `10` kg rice, `8` kg sugar, `10` litres oil, and `8` kg daal, and `sugar` and `daal` (both below `10`) are flagged with low-stock warnings.
- R20-b: Given an eligible Large family (5 members) and stock has `20` kg flour, `10` kg rice, `4` kg sugar, `4` litres oil, and `4` kg daal (exact match), when ration is distributed on `2026-12-14`, then stock becomes `0` for all 5 items and all 5 items are flagged with low-stock warnings.
- R21-a: Given two eligible families receive ration successfully, when their distribution slips are generated, then each receives a distinct non-empty slip number (for example, `SP-01` and `SP-02`).
- R21-b: Given a distribution attempt is refused (due to eligibility, unregistered CNIC, monthly limit, or insufficient stock), when the refusal is returned, then no slip number is issued.

## 5. Edge cases
- Invalid or blank distribution date (not a valid calendar date in `YYYY-MM-DD` format): refused with a clear message, and stock remains unchanged.
- Month boundary: a family served on `2026-12-31` can be served again on `2027-01-01` because they are in different calendar months.
- Exact stock match: distributing when remaining stock becomes `0` succeeds (`R15`) and triggers low-stock warnings (`R14`).
- Full CNIC is never shown on the distribution screen or slip summary; only the masked CNIC (`42101-*******-1`) is displayed (`R9`).

## 6. Not included
- Printing physical paper slips.
- Sending SMS or WhatsApp notifications.
- Supervisor approval or distribution reversal workflow UI (covered outside this version).
- Monthly usage summary and CSV export (covered in Feature 4).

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
