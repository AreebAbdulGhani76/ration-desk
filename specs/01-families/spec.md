# Spec: Register and check families

- Feature: 01 Families
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the welfare desk currently record families in paper registers and WhatsApp, which causes duplicate entries and unclear eligibility decisions. This feature lets volunteers register each family with validated details, automatically determine their eligibility status, and hide full CNIC numbers on the screen to protect family privacy.

## 2. User stories
- As a volunteer, I want to register a family with their head's name, CNIC, phone, area, member count, and monthly income, so that their record is saved accurately and checked for eligibility.
- As a volunteer, I want duplicate CNICs and invalid details to be rejected with clear messages, so that bad or repeated records never enter the system.
- As a volunteer, I want full CNIC numbers masked on the screen, so that families' sensitive personal information stays protected.

## 3. Rules
- R1: Every family record must include the name of the head of the family (cannot be empty or blank).
- R2: The CNIC must follow the exact format of 5 digits, a dash, 7 digits, a dash, and 1 digit (for example, `42101-1234567-1`).
- R3: The phone number must be exactly 11 digits and start with `03` (for example, `03001234567`).
- R4: The area must be one of the 5 approved areas: Naya Nazimabad, Orangi, Korangi, Lyari, or Malir.
- R5: The number of family members must be a whole number from 1 to 20 (only the total count is saved, not individual member details).
- R6: The monthly income of the whole family must be a whole number of rupees (0 or greater).
- R7: The same CNIC cannot be registered more than once.
- R8: Eligibility is decided by monthly income per person (total monthly income divided by family members):
  - Up to Rs 8,000 per person: **eligible**
  - More than Rs 8,000 and up to Rs 12,000 per person: **review** (a supervisor must review within 3 working days; no ration until approved)
  - More than Rs 12,000 per person: **not eligible**
- R9: Never display a full CNIC on the screen; always show it masked with stars in the middle (for example, `42101-*******-1`). Internally, the system keeps the full CNIC so duplicate checks (R7) and family lookups still work.
- R10: If any input is invalid or a rule fails, save nothing and show a clear error message.

## 4. Acceptance criteria
- R1-a: Given a volunteer enters head name `"Tariq Mahmood"` with valid CNIC `42101-1234567-1`, phone `03001234567`, area `Orangi`, 4 members, and income Rs 24,000, when they register the family, then the family is accepted and saved.
- R1-b: Given a volunteer leaves the head name blank (`""` or `"   "`), when they register the family, then it is refused with a clear message asking for the head of family's name, and nothing is saved.
- R2-a: Given a volunteer enters CNIC `42101-1234567-1` with all other details valid, when they register the family, then the CNIC is accepted.
- R2-b: Given a volunteer enters CNIC `4210-1234567-1` (4 digits before first dash) or `4210112345671` (missing dashes), when they register the family, then it is refused with a clear message about the CNIC format, and nothing is saved.
- R3-a: Given a volunteer enters phone `03121234567` (11 digits starting with `03`) with all other details valid, when they register the family, then the phone number is accepted.
- R3-b: Given a volunteer enters phone `0300123456` (10 digits, just below), `030012345678` (12 digits, just above), or `04001234567` (does not start with `03`), when they register the family, then it is refused with a clear message about the phone format, and nothing is saved.
- R4-a: Given a volunteer selects area `Naya Nazimabad` (or `Orangi`, `Korangi`, `Lyari`, `Malir`) with all other details valid, when they register the family, then the area is accepted.
- R4-b: Given a volunteer enters area `Clifton` (not in the approved list), when they register the family, then it is refused with a clear message listing valid areas, and nothing is saved.
- R5-a: Given a volunteer enters 0 family members (just below the minimum limit of 1), when they register the family, then it is refused with a clear message, and nothing is saved.
- R5-b: Given a volunteer enters 1 family member (at the minimum limit) with Rs 6,000 income, when they register the family, then it is accepted.
- R5-c: Given a volunteer enters 20 family members (at the maximum limit) with Rs 80,000 income, when they register the family, then it is accepted.
- R5-d: Given a volunteer enters 21 family members (just above the maximum limit of 20), when they register the family, then it is refused with a clear message, and nothing is saved.
- R6-a: Given a volunteer enters monthly income Rs -1 (just below 0), when they register the family, then it is refused with a clear message, and nothing is saved.
- R6-b: Given a volunteer enters monthly income Rs 0 (at the lower limit) for 3 members, when they register the family, then it is accepted as **eligible**.
- R6-c: Given a volunteer enters monthly income Rs 1 (just above 0) for 3 members, when they register the family, then it is accepted as **eligible**.
- R6-d: Given a volunteer enters monthly income Rs 15,000.50 (not a whole number), when they register the family, then it is refused with a clear message, and nothing is saved.
- R7-a: Given CNIC `42101-1234567-1` is already registered for `"Tariq Mahmood"`, when a volunteer tries to register CNIC `42101-1234567-1` again for `"Salma Bibi"`, then it is refused with a clear duplicate-CNIC message, and the existing record remains unchanged.
- R8-a: Given 4 members and monthly income Rs 31,996 (Rs 7,999 per person, just below the Rs 8,000 limit), when the family is registered, then the status is **eligible**.
- R8-b: Given 4 members and monthly income Rs 32,000 (Rs 8,000 per person, at the Rs 8,000 limit), when the family is registered, then the status is **eligible**.
- R8-c: Given 4 members and monthly income Rs 32,004 (Rs 8,001 per person, just above the Rs 8,000 limit), when the family is registered, then the status is **review**.
- R8-d: Given 4 members and monthly income Rs 47,996 (Rs 11,999 per person, just below the Rs 12,000 limit), when the family is registered, then the status is **review**.
- R8-e: Given 4 members and monthly income Rs 48,000 (Rs 12,000 per person, at the Rs 12,000 limit), when the family is registered, then the status is **review**.
- R8-f: Given 4 members and monthly income Rs 48,004 (Rs 12,001 per person, just above the Rs 12,000 limit), when the family is registered, then the status is **not eligible**.
- R9-a: Given a family is registered with CNIC `42101-1234567-1`, when the CNIC is displayed on the screen, then it appears as `42101-*******-1`.
- R10-a: Given a volunteer submits a form with both an invalid phone `030012` and valid other fields (name `"Nadia Khan"`, CNIC `42201-7654321-3`, area `Korangi`, 5 members, income Rs 25,000), when they submit, then a clear error message is shown and no family record is saved.

## 5. Edge cases
- Head name made only of spaces (for example `"   "`): refused, and nothing is saved.
- Non-integer family members (for example `3.5`) or non-numeric values: refused with a clear message.
- Non-integer monthly income (for example `10000.75`): refused with a clear message.
- Phone number with dashes or spaces (for example `0300-1234567`): refused because only 11 digits starting with `03` are allowed.
- CNIC with extra spaces or wrong dash positions (for example `42101-123456-71`): refused.
- Per-person income resulting in a repeating decimal (for example Rs 24,001 for 3 members = Rs 8,000.33 per person): this is strictly greater than Rs 8,000, so the status is **review** (do not round down to `eligible`).

## 6. Not included
- Editing or deleting registered families.
- Supervisor approval workflow to change a `review` family to `eligible`.
- Stock management, ration distribution, or monthly reporting (covered in Features 2, 3, and 4).
- SMS, WhatsApp notifications, or printing.

## 7. Questions and client answers
| Question | Client's answer | Rule it changes |
|---|---|---|
| Supervisor kitne din mein review karega? | Supervisor must review the family within 3 working days. Until approval, no ration will be distributed. | R8 (also applies to R16 in Feature 3) |
| Family members ki details save karni hain ya sirf total members? | Only the total number of family members needs to be saved, not individual details. | R5 |

## 8. Change log
- v1 (2026-12-14): first version
