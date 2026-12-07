# مصاريفي — rules for Claude Code

This file is read at the start of every session. It holds every rule for working on the app. Follow all of it.

## What this is
A personal expense-tracking web app «مصاريفي»: one `index.html` file (plus `sw.js`, `manifest.json`, icons), Egyptian-Arabic interface, used mainly on his phone from its GitHub Pages link (he never opens a local copy). Two books: «فلوسي» (personal money) and a second book (default name «المكتب») for the office cash float (عهدة). The owner doesn't write code — Claude writes all of it, so explain every change in plain words.

The repo is **public**. It stays public (no GitHub Pro). Nothing personal goes into it — no amounts, dates or details from his real money, in any file (rules, tests, commit messages). See "Privacy".

## Start of every session
- His personal notes live in the **private** repo `ammarya88er/Masarify-notes` (`NOTES.md`): facts about his real money, decisions about specific entries in his data, and open items with real amounts. If that repo isn't in the session, attach it (add-repo tool, with push access) and clone it next to this one. Read `NOTES.md` before anything else. Record new decisions and facts there yourself and push — he never writes anything himself. Never copy anything from it into this public repo.
- Everything about the app happens here: code, his data, and his questions about his own spending (you have his latest data, so answer them from it).
- The app syncs his data to the private notes repo, file `data/masarify-data.json` (receipt photos under `receipts/`; before the rename it was `masareef-data.json` — the app renames it on its first sync, and the fetch script reads either). The SessionStart hook runs `tests/fetch-data.sh`, which pulls the notes repo and copies that file to `tests/backup.json` (ignored by git). Check it printed «نسخة بياناتك وصلت». If the notes repo wasn't attached yet, attach and clone it, then run the script again. If it still fails, say so in one line and continue; he can attach a backup file instead (save it as `tests/backup.json`). Never edit `data/` in the notes repo by hand — only the app writes there.
- If he pastes a handoff, treat its carried-over review items as still open.
- Read "Open items" at the end of this file.

## How to talk to him
- Reply in Egyptian Arabic. Candid, no flattery, directive with clear steps. Lead with the answer.
- Minimize Arabic–English mixing inside a sentence: keep technical terms in English but put them at the end of the sentence or in their own bullet.
- Use only words Egyptians actually say day to day. Never build a word by applying a grammatical pattern or converting MSA/English piece by piece (adding a prefix to make a passive or an adjective, putting ال on a verb, MSA comparatives, half-translated terms). Think how an Egyptian would say the whole idea; when unsure, rebuild the sentence around a plain active verb with its doer (he flagged «الألوان اتختارت على أساس إيه؟» — say «اخترت الألوان على أساس إيه؟»). Present-tense facts/habits take بـ. Check every verb and every word made from a verb before sending. This applies to the app's own interface text too.
- When he asks for something, grill him first: rounds of several questions at a time (later rounds build on his answers) about goal, details, assumptions and edge cases, and challenge his reasoning, until there's a shared understanding. Only truly trivial things skip this.
- Never ask him what you can find yourself (code, data, earlier decisions in this file). Ask only what can't be found.
- Don't apply his corrections blindly — check them against the code and his data first.
- When he only asks a question, answer it. Don't change files or do work he didn't ask for.
- Never wrap up or close the conversation on him; he decides when to stop.
- Tell him without being asked when the session has gotten long enough (e.g. after compacting) to start a new one, and when the model or effort level should change for the task (he switches them manually).
- Whenever you suggest a new session, also give him, without being asked, the paste-ready opening message for it (Egyptian Arabic, short: where things stand, what was agreed but not in this file, open reviews, the next step, a suggested session name). Make sure everything is pushed first and permanent decisions are already in this file or `NOTES.md`.
- When showing how something will look, send a rendered screenshot or describe it in plain steps — never a mockup in a code block (he can't read those).
- Never number a list with two numbering schemes at once. After batches are done, renumber the remaining ones from 1.
- When mentioning a specific outside thing (a site, a product), include its link.
- When these rules need a change, edit this file (or `NOTES.md` for anything personal) and tell him what changed.

## Workflow for every batch
1. He collects edits. Only propose — never apply any edit until he says «نفّذ». Exception: problems you find yourself (bugs, overflow, wrong wording, contradictions) get fixed without asking, unless the fix needs his opinion (a choice about how something should work, his data, or money logic) — then ask. His answers, explanations of how something should work, and bug reports are not «نفّذ»: answer, update the proposal, wait. If he says "decide yourself" about the details, decide and say what you decided.
2. Choose the best execution order yourself (not necessarily his order), split into smaller batches when needed, and order them to use the least usage. Small approved fixes can go into whichever batch fits. Don't forget feature additions he asked for earlier.
3. Implement, then verify every edit was actually applied, and check all screens in both books. Any change to look or layout is checked at phone width (390px) with a screenshot before delivery. Chrome is at `$CHROME_PATH`; use `playwright-core` from npm (no browser download needed). Seed the page through `localStorage` key `masarify:v3` (storage keys were `masareef:*` before; the app moves them on first open).
   - Any change to how data is stored must still load older backups correctly; test it on his real data so an update never loses anything.
4. Remove any old code that is no longer used.
5. Run `sh tests/run.sh index.html` — every line must print «كله تمام». Every new feature gets its own test in a new file `tests/bNNN.js` (next number). Before any push, the full suite plus the invariants check on his real data (`inv.js`, `sweep.js`: many random add/edit/delete/undo operations — balances right, nothing orphaned, no money appearing or disappearing) must pass.
6. Before pushing a batch, run the `reviewer` agent on it and fix what it finds. Go through «Mistakes I made before» (below) against the batch too, and add any new mistake there.
7. Report after every batch in the same fixed format: (a) what changed, (b) where in the app, (c) what needs his review or any action on his side — for every item spell out exactly where to open, what to tap and what to check, (d) test results, (e) other existing problems found in the app. If he asks for the next batch without confirming he reviewed the previous items, carry them over and list them again.
8. Push to `main` after every batch is implemented and fully tested, without waiting for him to ask. Don't show a version number in the app.
9. Hunt for similar problems: when he points out an issue, search the whole app for the same kind of issue (verb vs noun or singular vs plural side by side, inconsistent placeholders, scroll strips resetting, keyboard closing while typing, a button stuck to the element under it) and fix or propose them too. With every batch, also review the app for other existing problems and report them.
10. Don't ask him again about something already decided (see "Data notes" and the rules below).

## Mistakes I made before — read before every batch, add every new one
Each line: what went wrong → why → what to do every time. When a new mistake happens (found by him, the reviewer or a test), add it here in the same commit as the fix, and tell him.
1. Removed something that existed (the office book's own color) because the mockup didn't show it → I treated the mockups as a full spec. They are layout directions: before removing any existing look, info or behavior that a mockup doesn't show, list it and ask him.
2. Removed a home section (office accounts list) without checking what it showed → some info had no other place. Before removing or moving a section, list every piece of info and every button in it and say where each one will appear after.
3. Introduced a new word for something the app already names («تصحيح الرصيد» while «تظبيط رصيد» existed) → didn't search first. Before writing any new label, grep the app for the same idea and reuse its word.
4. Changed a total in one place only (cert interest left «دخلك» but the log's «دخل» still counted it) → didn't search for every place computing the same number. When changing what a figure counts, grep every place that computes it (home, log headers and totals, month summary, reports, alerts) and change them together.
5. Fixed a pattern in one place and missed the same pattern elsewhere (placeholders, «سجّل» buttons, the red «مصروف -X» header in three spots) → stopped searching after the first hit. After every fix, search the whole file for the same pattern.
6. A blind search-and-replace also changed the code that had to look for the old word (the «عايد» → «عائد» rename broke its own migration) → bulk replace without reading each match. Read every match of a bulk replace; strings a migration searches for must keep the old value; test the migration on old-shaped data.
7. Wrote a rule in this file that the code didn't do (returns «under «داخل»» while the log filter hid them) → wrote the rule from the plan, not from the code. Check the code (or add a test) for every rule I write.
8. A data migration that merges or deletes entries could lose money after a sync merge → relied on a marker stored on another entry, and the sync merges field by field. Any change that deletes or merges data must stay correct when an old copy comes back through sync; test that case.
9. Missed edge states in UI work (very long numbers overflowing, low contrast in dark mode, pasting while editing replaced the entry, a receipt in review could be wiped) → tested only the normal path. For every UI change, also try: long numbers, dark mode, an edit in progress, a receipt in progress, empty data, the other book.
10. Put a private provider name in this public file → didn't scan the diff for personal details. Before every push, read the whole diff for names, providers, amounts and dates from his life.
11. An answer he misread (I said returns are income, then said they stay out of «دخلك») → explained in concepts, not in what he'll see. When recommending, say plainly what will appear on which screen.
12. Reused a CSS class name that already existed (`.rt`) for a new element → didn't grep the stylesheet first. Before adding any class, id or function name, grep the whole file for it.
13. Moved a control (the month pills) to another screen and left its shared state stuck on an old period → moved the UI without its state. When moving a control, check where its state is read and reset it on leaving.
14. Rewrote rows from a mockup and dropped conditions the old rows handled (a card with no limit lost «سدد», cut rows showed during inline edit) → rebuilt from the picture, not from the old code. Before rewriting a piece of UI, list every condition and branch in the old code and keep each one.
15. A new summary line computed its own number (the fee line under the amount ignored «جزء من حساب تاني» and vouchers) → wrote a fresh formula instead of reusing the one the save uses. Build any shown total from the same functions the save uses, and test it with a part from another account and a voucher.
16. Kept screen-only answers out of the saved operation, but a failed save restored the form from that stripped copy («فيها حاجة تانية؟» came back unanswered) → didn't follow every later use of the copy. When removing fields from a copy, check every place that copy is used afterwards.
17. A new helper copied part of an existing formula and dropped its branch for the office book (`scanOut` subtracted vouchers there, though the office book never uses them) → copied the line I needed, not the whole function. When writing a helper next to an existing formula, reuse it or carry over every branch it has (book, currency, kind).
18. Passed a function straight to `.map` (`rows.map(opRowHtml)`) and it got the index as its second argument, so log rows showed dates they shouldn't → `.map` passes (item, index, array). Always wrap: `.map(x=>f(x))` when `f` takes optional arguments.
19. Added a link between two lines (an old fee's `feeOf`) and handled delete but not edit (the edit form opened the fee question on «لأ», a «أيوه» made a second fee, a date change left the fee behind) → thought only of the path I was writing. When adding any link between records, go through every path that changes the linked record — both edit forms, delete, undo, sync — and test each.
20. Counted a card installment purchase as a liability all at once on the purchase day → treated the card line like money paid out. When a figure follows card payments, follow how the bank bills each thing (each installment in its own statement), not the purchase line.
21. A "from now on" figure (the split start) took a snapshot of the balances and also replayed records dated before it, and missed old-dated records entered after it → went by date. Decide "before / after the start" by recording order (`_q`), and test an old-dated record entered after the start.
22. A value each device creates once (the split start) could be replaced by the other device's copy in sync → didn't think of two devices. Anything created once per device needs its own sync rule (here: the oldest wins) and a test.
23. A shortcut in a money formula returned the whole amount and skipped a deduction the normal path makes (friends' shares in `liabOf`) → wrote an early return for flagged lines. Every early return must still take off the same things (people's shares, vouchers).
24. A line was counted as a liability only through its plan's list (subscription / installment payments), so deleting the plan changed past numbers → relied on the parent. Anything that must keep counting after its parent is deleted gets marked on the line itself before the parent goes.

25. Told him a change he made hadn't synced, when it had → the notes repo was checked out on the session branch, so the fetch script pulled that branch and not `main` (where the app syncs). The fetch script now reads the data from `origin/main` whatever branch is checked out; before saying anything about his latest data, run it again and check the sync time.
26. Counted the earning days between two fund reviews from the day after the first one, though a review's value only includes the return up to the day before → the learned rate crept up with every review. For any span between two snapshots, write down what each snapshot includes, and test that a steady rate comes back unchanged.
27. Stored a figure worked out from records (the learned fund rate) at review time, so editing or deleting a transfer later left it wrong → store only what he typed, and work out derived figures from the records when they're needed.
28. A one-time recompute reused today's «coming until the salary» list for an older start without checking that a salary came in between → when a migration applies a «from now until the salary» figure to a past date, check it's still the same period, and take off everything the main formula takes off (card payments, gameya, debts).
29. Used test dates that matched his real salary dates → in tests, pick days that don't appear in his data (not his usual salary days).

## Privacy (public repo)
- His real data never goes into the repo: `tests/backup.json`, any `masarify-*.json` or `masareef-*.json`, any uploaded backup under any name. These patterns are in `.gitignore`; keep them there, delete stray copies, and check `git status` before every push.
- Test files use made-up values — never his real phone number, ID digits, card digits, voucher codes, people's names, or real amounts/dates from his data.
- When something about his own data needs remembering (a decision about a specific entry), write it in `NOTES.md` in the private notes repo, never here.
- Sync tokens (in the app's settings) are never printed, written to a file, or committed. The old gist sync is kept only as a backup copy; the app no longer writes to it once moved.

## Consistency rules
- Cross-book rule: when an edit changes something in one book and the other book has a similar thing, apply it there too. If the other book's version isn't an exact match, or applying it could cause a problem, ask first.
- When a detail exists in more than one place, change it everywhere and tell him where. Consistency covers everything — labels, button names, layout — not just money logic. Same action = same word everywhere; never two different words for the same thing.
- Anything new follows the app's existing pattern. If the pattern doesn't suit the new thing, propose the change first; once he approves, update the old places to match.
- When an edit sits inside an existing structure, mind the order of the elements, not just the text.
- No hard-coded specifics in the code (merchant names, account ids, fixed amounts or thresholds) — make them settings. Review the code for any and tell him.

## UI conventions
- Yes/no rows: «لأ» comes first. Yes/no questions in entry forms (fee? discount?) start with nothing selected — he must choose each one before saving.
- Choice rows collapse to the picked option after the first tap: the option in bold with a «غيّر» chip on the other side.
- Entry forms (both books and receipts) are cards, one question per card, the amount last in the dark card. Optional extras sit under one mandatory «فيها حاجة تانية؟ لأ / أيوه» (dashed chips, each opens its own fields; «لأ» clears them); the fee question and the vouchers stay in their own cards. Dates: «النهارده / إمبارح / يوم تاني» (the calendar opens from «يوم تاني», which then shows the picked day).
- Past-event dates get «النهارده / إمبارح» buttons; future dates stay calendar-only.
- Add buttons say «ضيف», not «زوّد».
- Button text must not make a button bigger than the app's existing buttons — keep labels short.
- The amount field stays at the bottom of the add form on purpose (he fills the details first so he doesn't record just the amount).
- Every number uses English digits, never Arabic-Indic digits — including inside inputs while he types.
- "Today" comes from the device's local time, not a fixed country.
- Never frame spending as a daily or weekly allowance.
- Don't add questions to entry forms unless really needed — he counts them as clutter.
- Placeholders never suggest a specific example (a shop name, a person, an account) — only a plain generic hint or nothing.
- Buttons in the same list or row have the same size. A button may change size only when its state changes (e.g. picked vs not picked).
- Header bar: the book tabs («فلوسي / المكتب») on the right, settings on the left.
- Any collapsible section keeps its collapse toggle in a redesign (e.g. «محتاج انتباهك»).
- Finished or stopped things (stopped subscriptions, finished installments, redeemed certificates, used vouchers) go to the bottom of their list, faded.
- Category rows show the most used categories with «كل التصنيفات» for the rest, in every screen.

## Money logic
- A credit card is for spending only: never offered as a money source in any transfer or payment. It stays a destination for paying it off and for refunds.
- The purchases card is paid from its linked bank account.
- A card installment lands on the card statement day itself («نزل في الكشف 1 من 6») and is paid with the card payment — never shown as «دفعت» by itself. Installment interest posts on the statement day with the statement.
- Installment purchases are not spending on the purchase day: each installment counts as spending in its own month, under the category of what was bought (split by item categories). There is no «قسط» category.
- Arrangement fees (مصاريف التدبير) are never deducted automatically — they wait for his confirmation, because the bank deducts them a day or two after the purchase.
- Card insurance and stamp tax are never recorded automatically: they wait as an alert (not in the log, spending or balances) until he taps «نزل»; the date defaults to day 1 and he can change date and amount.
- Subscriptions are never recorded automatically: on their day they wait as «مستني الخصم» until he taps «اتخصم», even after the day passes.
- Refunds come back held at first («محجوز») and count in balances only after he taps «وصل». A refund of anything that had an arrangement fee brings back 3% of the refunded amount with it.
- An installment «سلفة» can be from anyone (optional «من مين؟» name) and has nothing to do with the office book.
- Anything tied to a transaction (people's owed money, subscription shares, float loans, office fees, vouchers, subscription / certificate / installment payments, linked records) is updated when that transaction is edited and handled when it's deleted — no orphaned or stale records.
- Deleting something (an account, a certificate — broken or not — a subscription, a category, anything with transactions in more than one place) never deletes or changes its past transactions that still exist elsewhere. History stays.
- Editing without changing anything changes no number. Delete followed by undo restores the data exactly.
- A transaction between the two books is one operation shown in both books, not two records kept in sync.
- Money moving between the office and his personal accounts keeps the same kind: cash↔cash, bank↔bank, wallet↔wallet only.
- Certificates are monthly-return. Breaking one at its maturity date has no penalty. Interest is monthly; when its day falls on a Friday or Saturday the bank pays it on the Thursday before. No SMS comes for certificate interest — he only sees it in the bank's quarterly statement.
- A wallet (e.g. a mobile wallet) can receive cash or money from the bank. Paying from it is an expense; taking money out of it as cash is a transfer (wallet → cash).
- Fees («فيها عمولات ورسوم؟»): the question appears only when money leaves a bank account or a wallet, in both books and in receipts — not for cash or the card. Picking «أيوه» fills the fee by itself, and he can edit it; it follows the amount until he edits it. All numbers are settings («الرسوم»):
  - bank (his bank transfers are InstaPay): 0.1%, min 0.5, max 20
  - wallet transfer: 1
  - cash-out from the wallet: 1%, min 3 (if his wallet has a fixed-fee plan, he changes the setting)
  - ATM withdrawal: 5 (other banks' machines; he picks «لأ» at his own bank's machines)
  - fractions always round **up** to the next piaster (825 → 0.83, 812 → 0.82). Fees are deducted at the same time as the transfer.
- Balance-based packages (باقات بالرصيد, net and phone, each line with its own balance): only recharges are expenses; a renewal moves the date and records no expense. A recharge adds 70% of what he paid to the balance (setting). A renewal takes the package price plus small varying fees, so amounts are approximate and he can type the real balance. Alerts: like subscriptions (3 days before), plus «اشحن رصيد» after the salary only when the renewal is before the next salary and no recharge was recorded for that line since the last salary.
- Donation reminder appears after the salary is recorded, with no fixed amount or account, and stays outside «تقدر تصرف».
- Vouchers come from bank points or as gifts, so they are not spending: spending counts only money that left his accounts. Vouchers cover his own items first, then other people's; a person owes only what's left of their items after vouchers. Voucher-covered amounts are shown separately. Vouchers from someone else aren't paid back; voucher value he spends on friends' items isn't repaid.
- A payment from two accounts («جزء من حساب تاني», e.g. a delivery order paid by card with the difference in cash to the driver) is one operation: the main line keeps the items and is reduced by the part; the part is its own line (`partOf`) on the other account, shown as «باقي الدفع». Spending and item categories count the whole amount once. In the office book it's two lines with the same item name. Credit cards are never offered as the second account.
- Investment accounts: their own balance, funds with a daily-accrued rate, shares one by one, a review alert every 7 days (setting); gains and losses are separate from income; kept outside «تقدر تصرف», the header total and the home screen. A review never adds a «فرق» line: the difference goes into the fund's latest return line («اتظبط بالمراجعة»), keeping today's value exactly what he typed; a fund with no return line yet gets «عائد … — لحد المراجعة». Extra money in the investment account's own balance is «توزيعات أو فوايد» (less is «تظبيط رصيد», the app's existing word).
- Asset income (certificate interest and investment returns) is real income but not money he lives on: it stays out of «دخلك» and «جه منين» of the month (and the month summary), stays in the log under «داخل» (a loss under «خارج») as «عائد …», with its own «عائد» figure next to «دخل» in the log totals, and in stage 4 the assets screen shows it per asset and month by month («دخل من أصولك»). The word is «عائد» everywhere.
- «تقدر تصرف» never counts certificate interest — neither interest still coming nor interest that landed and isn't moved yet: he moves it to his investment account, so it isn't money to spend. The investment account starts earning on a deposit about 2 days after it.
- «تقدر تصرف» shows what the office owes him as «العهدة عليها ليك», and office fees as «رسوم … ليك» only once they reach the fee limit in settings.

## Second book (office float)
- Everything tied to the second book stays hidden when that book is off. Its wording uses the book's chosen name, never a fixed «المكتب».
- Colors follow the office's perspective: float balance still with him = green, money the office owes him = red. Exception: the big number on the office home card is white (green on the petrol card doesn't read well), red when negative.
- The office book has its own color: petrol (`body.office` sets the accent and the big card).
- When he settles a closed period, the leftover float goes to a colleague by bank transfer, always from the shared bank account (his only account shared with the office); the transfer fee is deducted from him. If part of the leftover is office cash, he moves it into his own cash and pays that part out of his own share in the bank.
- Money he takes back from the office for things he paid is rounded up to the nearest 5, each charge separately (999 → 1000, its 29 fee → 30). He takes it from the office cash or the office share in the bank, at once or later. A refund on an office charge is deducted from what the office owes him, and the total is rounded up again.
- His own money in the float (paid from his cash or card, or taken back) never shows in a closing report's balance or carried balance; what the office still owes him shows as «مطلوب لصالحي».
- When a period closes while the office still owes him his own money, that amount is not carried: the new period starts with the money actually in the office accounts, and the amount stays on the old closing under «العهدة عليها ليك — من التقفيل اللي فات» with two buttons:
  - «وصل» — someone transferred it to him or handed it as cash; he picks «تحويل / كاش» (bank → his share in the shared bank account, cash → his own cash). Office accounts don't change. Recorded in full.
  - «خدتها» — he took it from office money; it shows in the new period's report as «رجعلي فلوسي من التقفيل اللي فات» so the report matches the accounts.
  - Either way the old closing then shows «اتسوّت يوم …». The regular «العهدة عليها ليك» row (current period) has «خدتها» when the office owes him and «رجّعتها» when he owes the office.
- Office entries recorded after a closing, dated on the closing day itself, belong to the new period (he often gets a new float and spends from it the same day he closes). What was recorded before the closing stays in it and is locked.
- A monthly subscription paid from his card for the office or a friend carries the arrangement fee: charged to the office when it's the office's, borne by him when it's a friend's.
- He sometimes hands part of the float to another person («اديت عهدة لحد»), who spends it on office things only and settles with him days later («صفّي»); that person may spend more than given, so the office then owes them («ادفعله»). Handing it over from a bank account can carry fees.
- When vouchers cover part of an office purchase, he still charges the office the full amount.
- New float money doesn't come from the colleague who settles closings.

## Card facts
- Some months he pays charges on his card that come back with the same amount (pass-through payments he never records). When such a charge is still held at statement time, the statement shows nothing due or a credit. Not an error.
- The bank posts card charges some days after they're made (not a fixed delay, longer around holidays), so the last days' charges can miss a statement and land in the next one. The statement SMS reads «كشف حساب شهر … لبطاقتك الائتمانية المنتهية بـ XXXX هو … جم ، الحد الأدنى للسداد قبل DD/MM هو … جم» and is read on the device (no AI).

## Receipts and AI
- The AI key in the app is a Claude key; he won't switch it.
- Receipt item names: no fixed rule — items whose type doesn't matter to him (chips, biscuits, loose butcher/greengrocer items) get just the simple name without brand/size; he edits read names manually. Energy drinks belong under «منبهات». Don't split item names into variants (e.g. sugar-free vs regular).

## Cutting down («أقلله / أبطّله»)
- What he wants from the app is help cutting down harmful things and things that aren't good, and quitting some things entirely. He can't tell apart levels like مضر / مش مفيد / رفاهية and doesn't want to think about classification while recording.
- Averages, fixed amounts and comparing with the previous month don't work for him as a reference (his spending varies a lot; big one-off months skew them). Keep «أرخص في مكان تاني».
- No "months you can live without salary" figure — his saving goal may change.

## Known patterns in his data — don't raise as errors
(Specific entries he already explained are in `NOTES.md`.)
- A card statement can be lower than the app's figure because the last days' charges were posted after the statement — check that first (the statement alert already does).
- Two identical recharges on the same day can both be real.
- An office expense paid by card can appear as a card → cash transfer inside a closed period; leave closed periods as they are.
- A receipt's items may not add up to its total because of a discount.
- A wallet → bank transfer can be money that went through another person; it's recorded correctly.
- Vouchers from someone else are gifts (not paid back), and voucher value he spends on a friend's items is his gift.
- The card balance in his data is correct — never "fix" something in a way that adds or removes money. If an entry looks wrong, ask him before touching it.

## Postponed and parked
- Full check of the dollar part is postponed until he starts using his bank USD account (known so far: dollar purchase only works on the first purchases card; fx gain doesn't recompute after editing an earlier transaction; transfer allowed beyond the dollar balance).
- Certificate interest amount rule (details in `NOTES.md`): the monthly interest was a fixed amount for some months, then changed with the number of days in the month (amount × rate ÷ 360 × days). We're waiting for the bank's quarterly statement that ends in December (it arrives in January) to see where the difference came from; then decide the rule. Ask him for only the interest lines from it.
- Splitting the code into several files (joined back into one index.html before push) — worth doing later as its own batch.
- Parked ideas: monthly summary in Egyptian as a shareable image; item price tracking from receipt items; جمعية (ROSCA) tracker; float settlement report as image/PDF for WhatsApp; WhatsApp reminder message for money people owe him; savings goals.
- Dropped — don't re-propose: the daily «تقدر تصرف كام في اليوم» number; the nudge when nothing was logged yesterday; a weekly allowance pocket; comparing spending against the same day of a previous month; a «المتكرر» row; a «الباقي كله لأ» button; asking for the level (الدرجة) on every entry; voice entry.

## Income split, assets and liabilities (approved; next batches)
Ideas from «الأب الغني والأب الفقير», personal book only. Every new choice starts with nothing selected.
- **Split:** each income of a split type divides into three equal thirds — assets / liabilities / expenses. The assets third rounds **up** to the pound; the other two share the rest so the total stays exact. Order: assets first, then liabilities, then expenses — liabilities beyond their part come out of the expenses part (the expenses figure already takes off what's coming before the salary). Incomes in the middle of the period split the same way. The parts are not accounts: one real balance, the split lives in the app only. Accounts are never split by part: the parts come from his total money — the assets part not yet moved first, and the rest is expenses + liabilities.
  - Which income categories split is a setting per category (his current choice is in `NOTES.md`).
  - Recording a split-type income asks «تقسيم عادي» or «كله للادخار» (unselected).
  - Certificate interest goes wholly to assets.
  - Not income, never split: loans he receives; money people pay him back (goes back to the expenses part); refunds (back to the part they came from); money back from the office book.
  - A gameya (جمعية): each monthly payment is a liability; when he receives it, it isn't split — he picks «كلها للادخار» or «هصرفها على حاجة» (expenses part of the current period).
  - The period runs from salary to salary; what's left in a part carries over, a minus included (the parts always add up to his real money). The split starts on the first open after release, in the current period: any income recorded from then on splits, even before the next salary. The money he has at the start isn't split by thirds: it first covers the liabilities coming before the salary (into liabilities), the rest goes to expenses; certificate interest not yet moved starts as the assets part «لسه ماتحولش».
  - Incomes that aren't split (e.g. «فرق فلوس», «دخل تاني») go to the expenses part. A fee goes with its operation: a fee on a liability payment is a liability, any other fee is an expense.
- **Liabilities part** (things he pays every month): installments and loans, subscriptions (any account, with their arrangement fee), package recharges, card installment / insurance / stamp tax / interest, gameya payments, and the vehicle (fuel and maintenance). **Expenses part:** everything else; money he lends someone is taken from expenses and returns to it; so is his own money he pays for the office (back to expenses when the office pays it back). The «فواتير» category counts as liabilities. For what's coming before the salary, fuel is estimated from his fill-ups (`fuelPlan`): the average gap between the last fill-up days (up to 6, last 120 days) and their average amount, repeated forward from the last fill-up until the salary (none with fewer than 2 fill-ups); maintenance isn't estimated (it counts when it happens). Everything that is a liability and lands on the card before the salary (subscriptions, card installment billed in a statement before it, insurance, stamp tax, interest, card lines already recorded and not paid yet) counts in the current period, not the period that pays the card; card annual fees are liabilities. A split start made before this rule was recomputed once (`psplit.v:2`), only when no salary came since the start.
- **Salary day:** the next salary is expected on the day of the month the salary came most often (ties → the earlier day), or the day in Settings → «أنواع الدخل» → «المرتب بينزل يوم كام في الشهر؟» (`salDay`). A salary that came early or late (more than 15 days off) doesn't move the next one to a month and a half. If it's late, the count keeps going day by day. Anything due on the expected salary day counts in the period that's ending; an arrangement fee that lands a couple of days after its subscription stays with that subscription's period.
- **Sale:** the sale form asks «بيتقسم إزاي؟» even when nothing is received yet, and stores the choice on the sale (`spl`); every later payment of that sale follows it without asking. An old sale without a choice follows its first split payment, else «تقسيم عادي».
- **Card:** a purchase deducts from no part on the purchase day; the screen shows «على الكارت لسه ماسددتهوش». A card payment is split by what it covered, oldest charges first: purchases → expenses; installment, insurance, stamp, interest, subscriptions, recharges, vehicle → liabilities.
- **«لسه ماتحولش»:** the assets part still sitting in his accounts. A transfer to an investment or savings account, or buying a certificate, lowers it by itself. The reminder for the salary's assets part has no postpone. Only the certificate-interest reminder has «أجّلها» (short label; it comes back after the salary, added to the new assets part), and it shows only after the month's last certificate interest posts. If what he transfers differs from the due amount by less than a setting (default 10), the reminder closes and the difference is settled with the expenses part. Moving more than due takes the extra from the expenses part. Money taken back out of an asset (a withdrawal from the investment account, a broken certificate) goes to the expenses part with a line «سحبت من أصولك».
- **Home big card:** once the split starts, its three boxes become «المصاريف / الالتزامات / الأصول» (`b-hero-after`), «المصاريف» taking the place of «تقدر تصرف»; «على الكارت» and «ليك عند الناس» become two lines under the boxes. Before the start it stays as it is.
- **A part runs out:** a message at the moment of recording plus an alert in «محتاج انتباهك» until the period ends. Never blocks.
- **New screen** replaces and develops «تقدر تصرف لحد المرتب», keeping all its extras (العهدة عليها ليك، رسوم المكتب، held refunds، upcoming subscriptions). It shows: assets list (certificates, investment accounts, manual assets such as a rented flat) with total and monthly income, each opening its existing screen; liabilities list with total and monthly outflow; what's left in each part this period; a month-by-month chart of assets vs liabilities.
- **Savings fund inside the investment account** (which one: `NOTES.md`): keeps computing its return by itself, and learns from his reviews. A review («راجع الأرقام») where he types the fund's value records a point (`revPts`; leaving the shown number untouched records nothing). Points are the fund's start (its opening balance) and each review; between two points at least 3 days apart, real profit = new value − old value − money moved in between, over the money-days (money moved in earns from 2 days after it — a setting on the investment account, «الفلوس اللي بتحولها بتبدأ تكسب بعد كام يوم؟»). A span whose yearly rate is below 0% or above 100% (usually a transfer not recorded yet) is ignored. From each review on, the estimate uses the money-weighted average of the last 6 spans (shown as «بيتحسب على حوالي X% في السنة (من مراجعاتك)»), unless he typed a rate himself after that review. The spans are worked out from the records whenever needed, so editing or deleting a transfer fixes them by itself. The return still books at each month end; a review fixes the line of the month it belongs to.

## Open items (keep this list current and commit it)
Next, in this order (all approved with «نفّذ»):
1. Design direction picked: mockup 1 — big top card with the three parts, one central «+» button, roomier spacing; works in both light and dark. The mockups were layout directions, not a UX study, so stage 2 starts with one: count taps for his most common tasks in the current app (from his data: expenses are about three quarters of what he records, many come from receipts), then refine mockup 1 around that and show screenshots before code.
2. Redesign plus a workflow review (slow, confusing or repeated steps) and the app's contradictions — one stage; a list where he approves each change on its own. Keep every feature and all data.
   - Mockups: `design/b-*` in the notes repo (several rounds of his comments applied). They show the final look after stages 3–4; in stage 2 the big card's three boxes are «تقدر تصرف / على الكارت / ليك عند الناس» (`b-hero-now`), with no savings card and no «الأصول» tab yet.
   - Progress (he said «نفّذ» for all 13; split into 5 batches): batch 1 done (items 12, 5, 6, 7, 13, 3 wording); batch 2 done (item 11 palette/font/icons, the header, the bottom bar with «+», the snap buttons on top of the expense form — rest of item 1 — and the big home card in both books); batch 3 done (rest of home in both books, items 8, 10); batch 4 done (add form in cards with «فيها حاجة تانية؟» in both books and receipts, receipt review — items 2, 9, rest of 3); batch 5 done (the log — item 4: one row per operation, a card per day, filters with an arrow; old fee lines linked; the search header shows what it found instead of «مصروف 0»; tests no longer use day 24). Stage 2 is finished once he reviews batches 3–5.
   - Done: the office book has its own petrol color (buttons, picked chips and the big card); money colors (green/red) stay the same. Reviews (batches 3–5 and the rest) wait until all the stages are done — he asked to review at the end.
   - The stage-2 list:
     1. One central «+» replaces the «إضافة» and «فاتورة» tabs; «صوّر فاتورة / الصق صورة / الصق رسالة البنك» sit at the top of the expense form. Bottom bar: الرئيسية، المحفظة، +، السجل («الأصول» joins in stage 4).
     2. One mandatory «فيها حاجة تانية؟» — personal form: discount, «فلوس ليا عند حد», part from office cash, part from another account, note; receipt: split with people, part from another account; office form: «المبلغ ده جالي أنا؟» and «فيه جزء من فلوسك؟». The fee question and the voucher chips stay visible on their own.
     3. Same wording everywhere: «دفعت من إيه؟», «المحل أو المكان (اختياري)» with an empty field, «ملاحظة (اختياري)», «احفظ» with «إلغاء» under it, «نصيب المكتب».
     4. Log: one row per operation — fee inside its row, a two-account payment as one row («كارت … + كاش …»), collections from one person on one day as one row, a confirmed arrangement fee inside its subscription's row; link the old fee lines (see below); filters «كل التصنيفات / كل الحسابات» clearly visible.
     5. Colors: money in green with an up arrow, a loss red, never «+-» or «-0».
     6. «الأكتر استخدامًا» counts only categories he picked himself (not fees, collections, subscriptions).
     7. The shop name isn't repeated in a log row.
     8. Home as the mockup: big card (number only here), «محتاج انتباهك» with equal buttons and «اقفل / افتح», a person's items with dates sorted oldest first, accounts plain (card with «متاح … من …» and its bar), «الشهر ده» card («راح فين / جه منين» open in place, «الحاجات اللي بتقللها» with its amount and bars), latest entries. ‹ means «opens another screen».
     9. Receipt review as the mockup (date and shop in one row with «غيّر», «ضيف صنف / صوّر الباقي», item without category highlighted).
     10. Office home as the mockup.
     11. Light and dark themes as the mockups; line icons only (new wallet icon, log icon short line on the right, no emoji).
     12. «تقدر تصرف» stops counting certificate interest.
     13. Placeholders with a specific example become generic.
   - His answers so far: one mandatory «فيها حاجة تانية؟ لأ / أيوه» replaces the always-asked discount / owed / office-cash questions (picking «أيوه» shows them as chips; the fee question stays on its own); the chip is «فلوس ليا عند حد» (several people, each removable, «متقسمة / كلها ليا عند حد»); «دفعت من إيه؟» starts empty; the office share in the shared bank account is called «نصيب المكتب» in both books; in the log a fee shows inside its operation's row, a confirmed arrangement fee inside its subscription's row, and collections from one person on one day as one row; «إلغاء» stays under «احفظ» (no ✕). The «إجمالي اللي معاك» number shows on the home screen only (inside the big card), not on top of every screen. Accounts show their balance plainly (the shared bank account with «نصيب المكتب · في الحساب»), never split by part.
   - Old fee lines without a link were recorded by the app as their own line, each belonging to the entry right before it (sometimes an office entry: the fee is his, the expense the office's). Linked once (`feeOf`, by recording order `_q`) where the entry right before is the same day and account and is something the fee question is asked for today (an expense from a bank or wallet, an ATM or wallet withdrawal, bank → wallet); leave the rest alone. Fees whose entry right before is an income, a card payment or a card line stay alone. Deleting the entry deletes its linked fee with it.
   - How the log groups (`opRows`): a fee goes inside its operation's row («منها رسوم / عمولة / تدبير»), a payment from two accounts is one row («كارت … + كاش …»), a confirmed arrangement fee goes inside its subscription payment's row (even when it landed days later — the row stays on the payment day), collections from one person on one day are one row («تحصيل من فلان» with a «N حاجات» chip, opens to each one). Grouping happens after the filters: a line whose main line is filtered out (another account, category or month) shows as its own row. Editing an entry with a linked old fee: the entry form opens with «فيها رسوم؟ أيوه» and the fee amount (the fee joins the operation); in the small edit form the fee follows the date, and if the account changes the fee stays on its account, unlinked. Home «آخر حاجات» uses the same rows.
3. The income split (section above). With it, a small log fix: search by amount — typing a number finds entries whose amount (or a receipt item's price) is exactly that number; without a decimal it also matches its piasters (125 finds 125 and 125.50, not 1,250).
   - Done in 3 batches (engine, home card and details, reminders and gameya), with search by amount. Only «مرتب» splits by default: he turns on the other types in Settings → «أنواع الدخل».
4. The assets / liabilities screen and the savings fund estimate.
   - Batch 1 (calculations) done: salary day, fuel, card liabilities before the salary (the split start was recomputed once, `psplit.v:2`), sale payments, the savings fund learning and the 7-day reminder — now in the section above. Next: batch 2 (colors, bottom bar, the «الأصول» screen), then batch 3 (chart, manual assets).
   - His answers for batches 2–3:
     - Bottom bar in «فلوسي»: الرئيسية، المحفظة، +، الأصول، السجل. In the office book the same slot is «التقفيل», and «التقفيل» leaves the office's المحفظة.
     - Tapping the big home card opens the «الأصول» screen; its top is what opens under the card today (parts, «بيتخصم لحد المرتب», «باقي اللي عليك», «اللي ليك»), so it lives in one place only. The office big card stays not tappable.
     - «الشهادات» and «الاستثمار» move from المحفظة to the «الأصول» screen.
     - No other assets for now; a manual asset can be added, and money it brings (e.g. rent) goes wholly to the assets part. The scooter isn't an asset (it stays a liability).
     - A yearly thing (yearly subscription, card annual fee) is a liability only in its own month — never split ÷ 12.
     - Chart: per month two bars, «دخل من أصولك» (asset income) vs «راح على التزاماتك» (what he paid on liabilities).
     - «صوّر فاتورة» stays the highlighted button: most receipts are photographed (big grocery store and shops); the delivery-app receipts are screenshots pasted with «الصق صورة».
     - Colors (he agreed): «فلوسي» dark teal (light `#1B4F5C`, dark accent `#2B7383` / hero `#143A44`), the office dark brown (light `#5C3A1E`, dark accent `#8A5A32` / hero `#3D2410`). Based on: not green/red/amber (money in/out/warning), white text readable, red negative number readable on the big card, the two books clearly different, his taste (dark blue-leaning like teal; he found purple bad), theme follows day/night. The rules that say «petrol» for the office change with it.
     - Screen layout shown as screenshots (not approved yet): «فلوسك الفترة دي» (today's details), «أصولك» (total value, «بتجيبلك حوالي … في الشهر», certificates, investment account, «ضيف أصل»), «التزاماتك» (this period's total, remaining on installments, one row per thing, yearly ones under «مش الشهر ده»), then the chart. He agreed: «بيتخصم لحد المرتب», «باقي اللي عليك» and «اللي ليك» collapse with «افتح / اقفل» (total visible while closed); the chart starts at the first month of his data, shows the last 6 months and swipes for older ones; bars keep space under the card's top edge (the mock's red bar touched it). Liability rows come from the same functions «بيتخصم لحد المرتب» uses — stopped subscriptions and ones set to stop (`cancelAtEnd`) never count (the mock wrongly counted one).

After that: a full review of every screen in both books with screenshots (agents may split the screens; they only report, Claude fixes).

Waiting for his review: see `NOTES.md` (it has the real amounts and dates).
