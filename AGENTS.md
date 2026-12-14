# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
Ek web-based Welfare Ration Management System hai jo welfare desk ke liye banaya ja raha hai. Volunteers is application ko families ko reister krne, ration stock manage krne, monthly ration distribute krne aur monthly reports generate krne ke liye use krenge.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- app/ – Is folder mein application ke pages aur user interface honge.
- lib/ – Is folder mein business logic, validation rules aur reusable functions honge.
- tests/ – Is folder mein tamam business rules aur features ke automated tests honge.
- specs/ – Is folder mein project specifications, feature plans aur implementation tasks honge.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work

- Kaam shuru karne se pehle hamesha feature ki spec, plan aur tasks files read karo.
- Tasks mein diye gaye implementation order ko follow karo.
- Ek waqt mein sirf ek task complete karo.
- Assigned task complete hone ke baad ruk jao.
- Agar requirements clear nahi hain toh clarification maango.
- Confirmed requirements change hone par documentation update karo.

## 5. Code rules

- Chhote aur reusable functions likho jin ke names clear hon.
- Code simple, readable aur maintainable rakho.
- Unnecessary code duplication se bacho.
- Naming conventions consistent rakho.
- Approval ke baghair koi new library ya dependency add mat karo.
- Business logic ko UI components se separate rakho.

## 6. Testing rules

- Har acceptance criterion ka ek automated test hona chahiye.
- Tests ke names mein unke requirement IDs use karo.
- Valid aur invalid inputs dono test karo.
- Boundary conditions ko test karo.
- Existing tests ko kabhi delete mat karo.
- Task pass karwane ke liye tests ko skip mat karo.
- Har task ke baad relevant tests run karo.
- Tests ko weak karne ke bajaye actual problem fix karo.

## 7. Git rules

- Kabhi bhi directly main branch par commit mat karo.
- Har feature ke liye separate feature branch banao.
- Clear aur meaningful commit messages likho.
- Har task complete aur test hone ke baad commit karo.
- Merge karne se pehle changes review karo.
Secrets, passwords aur environment files ko Git mein commit mat karo.

## 8. Safety and data

- Screen par kabhi bhi complete CNIC display mat karo.
- Passwords, API keys aur secrets ko expose mat karo.
- Fake ya banaya hua data kabhi real family ya stock records ke taur par use mat karo.
- Authorization ke baghair real records ko modify ya delete mat karo.
- Data save karne se pehle uski validation karo.
- Approval ke baghair koi risky action perform mat karo.
- Families ki sensitive information ko protect karo.

## 9. A task is done when

- Assigned task properly implement ho chuka ho.
- Tamam related acceptance criteria satisfy ho chuke hon.
- Relevant automated tests pass ho chuke hon.
- Existing tests delete ya skip na kiye gaye hon.
- Koi unrelated feature modify na kiya gaya ho.
- Code project ke rules ke according ho.
- Zaroorat par documentation update ki gayi ho.
- npm test aur npm run build successfully pass hon.
- Completed task ko tasks.md mein done mark kiya gaya ho.
- Task complete hone par ek short summary provide ki gayi ho.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
