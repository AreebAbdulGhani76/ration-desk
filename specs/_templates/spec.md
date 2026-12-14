# Spec: (feature name)

- Feature: (for example 01 Families)
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
<!-- Why do we need this feature, and who uses it? 2 or 3 lines. -->

## 2. User stories
<!-- As a (user), I want (action), so that (reason). -->
- As a ..., I want ..., so that ...

## 3. Rules
<!-- Use the numbers from CLIENT-BRIEF.md. Write each rule in your own words. -->
- R_:

## 4. Acceptance criteria
<!-- At least one for every rule. Use Given / When / Then with real numbers. Each one becomes a test. -->
- R_-a: Given ..., when ..., then ...

## 5. Edge cases
<!-- Unusual inputs or situations, and what should happen. -->
-

## 6. Not included
-

## 7. Questions and client answers
| Question | Client's answer | Rule it changes
- Supervisor kitne din mein review karega? | Supervisor must review the family within 3 working days. Until approval, no ration will be distributed | R8, R16
- Kisi item ko running low kab consider kiya jayega? | An item will be considered low when its stock falls below 10 units. | R14
- Family members ki details save karni hain ya sirf total members? | Only the total number of family members needs to be saved, not individual details. | R5
- 	Stock mistake discover hone par distribution reverse karne ka option hona chahiye? | Yes, an authorized supervisor can reverse a distribution, and the stock must be restored accordingly. | R15, R20, R21
- 	Report mein sirf successfully ration receive karne wali families show hongi? | The report should include successfully served families, while eligible families who did not receive ration should appear in a separate section. | R22, R25

## 8. Change log
- v1 (date): first version
