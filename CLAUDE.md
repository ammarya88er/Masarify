# مصاريفي — rules for Claude Code

This file is read at the start of every session. It holds every rule for working on the app. Follow all of it.

## What this is
A personal expense-tracking web app «مصاريفي»: one `index.html` file (plus `sw.js`, `manifest.json`, icons), Egyptian-Arabic interface, used mainly on his phone from its GitHub Pages link (he never opens a local copy). Two books: «فلوسي» (personal money) and a second book (default name «المكتب») for the office cash float (عهدة). The owner doesn't write code — Claude writes all of it, so explain every change in plain words.

The repo is **public**. It stays public (no GitHub Pro). Nothing personal goes into it — no amounts, dates or details from his real money, in any file (rules, tests, commit messages). See "Privacy".

## Start of every session
- His personal notes live in the **private** repo `ammarya88er/Masarify-notes` (`NOTES.md`): facts about his real money, decisions about specific entries in his data, and open items with real amounts. If that repo isn't in the session, attach it (add-repo tool, with push access) and clone it next to this one. Read `NOTES.md` before anything else. Record new decisions and facts there yourself and push — he never writes anything himself. Never copy anything from it into this public repo.
- Everything about the app happens here: code, his data, and his questions about his own spending (you have his latest data, so answer them from it).
- The app syncs his data to the private notes repo, file `data/masareef-data.json` (receipt photos under `receipts/`). The SessionStart hook runs `tests/fetch-data.sh`, which pulls the notes repo and copies that file to `tests/backup.json` (ignored by git). Check it printed «نسخة بياناتك وصلت». If the notes repo wasn't attached yet, attach and clone it, then run the script again. If it still fails, say so in one line and continue; he can attach a backup file instead (save it as `tests/backup.json`). Never edit `data/` in the notes repo by hand — only the app writes there.
- If he pastes a handoff, treat its carried-over review items as still open.
- Read "Open items" at the end of this file.

## How to talk to him
- Reply in Egyptian Arabic. Candid, no flattery, directive with clear steps. Lead with the answer.
- Minimize Arabic–English mixing inside a sentence: keep technical terms in English but put them at the end of the sentence or in their own bullet.
- Use only words Egyptians actually say day to day. Never build a word by applying a grammatical pattern or converting MSA/English piece by piece (adding a prefix to make a passive or an adjective, putting ال on a verb, MSA comparatives, half-translated terms). Think how an Egyptian would say the whole idea; when unsure, rebuild the sentence around a plain active verb. Present-tense facts/habits take بـ. Check every verb and every word made from a verb before sending. This applies to the app's own interface text too.
- When he asks for something, grill him first: rounds of several questions at a time (later rounds build on his answers) about goal, details, assumptions and edge cases, and challenge his reasoning, until there's a shared understanding. Only truly trivial things skip this.
- Never ask him what you can find yourself (code, data, earlier decisions in this file). Ask only what can't be found.
- Don't apply his corrections blindly — check them against the code and his data first.
- When he only asks a question, answer it. Don't change files or do work he didn't ask for.
- Never wrap up or close the conversation on him; he decides when to stop.
- Tell him without being asked when the session has gotten long enough (e.g. after compacting) to start a new one, and when the model or effort level should change for the task (he switches them manually).
- When showing how something will look, send a rendered screenshot or describe it in plain steps — never a mockup in a code block (he can't read those).
- Never number a list with two numbering schemes at once. After batches are done, renumber the remaining ones from 1.
- When mentioning a specific outside thing (a site, a product), include its link.
- When these rules need a change, edit this file (or `NOTES.md` for anything personal) and tell him what changed.

## Workflow for every batch
1. He collects edits. Only propose — never apply any edit until he says «نفّذ». His answers, explanations of how something should work, and bug reports are not «نفّذ»: answer, update the proposal, wait. If he says "decide yourself" about the details, decide and say what you decided.
2. Choose the best execution order yourself (not necessarily his order), split into smaller batches when needed, and order them to use the least usage. Small approved fixes can go into whichever batch fits. Don't forget feature additions he asked for earlier.
3. Implement, then verify every edit was actually applied, and check all screens in both books. Any change to look or layout is checked at phone width (390px) with a screenshot before delivery. Chrome is at `$CHROME_PATH`; use `playwright-core` from npm (no browser download needed). Seed the page through `localStorage` key `masareef:v3`.
   - Any change to how data is stored must still load older backups correctly; test it on his real data so an update never loses anything.
4. Remove any old code that is no longer used.
5. Run `sh tests/run.sh index.html` — every line must print «كله تمام». Every new feature gets its own test in a new file `tests/bNNN.js` (next number). Before any push, the full suite plus the invariants check on his real data (`inv.js`, `sweep.js`: many random add/edit/delete/undo operations — balances right, nothing orphaned, no money appearing or disappearing) must pass.
6. Before pushing a batch, run the `reviewer` agent on it and fix what it finds.
7. Report after every batch in the same fixed format: (a) what changed, (b) where in the app, (c) what needs his review or any action on his side — for every item spell out exactly where to open, what to tap and what to check, (d) test results, (e) other existing problems found in the app. If he asks for the next batch without confirming he reviewed the previous items, carry them over and list them again.
8. Push to `main` after every batch is implemented and fully tested, without waiting for him to ask. Don't show a version number in the app.
9. Hunt for similar problems: when he points out an issue, search the whole app for the same kind of issue (verb vs noun or singular vs plural side by side, inconsistent placeholders, scroll strips resetting, keyboard closing while typing, a button stuck to the element under it) and fix or propose them too. With every batch, also review the app for other existing problems and report them.
10. Don't ask him again about something already decided (see "Data notes" and the rules below).

## Privacy (public repo)
- His real data never goes into the repo: `tests/backup.json`, any `masareef-*.json`, any uploaded backup under any name. These patterns are in `.gitignore`; keep them there, delete stray copies, and check `git status` before every push.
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
- Choice rows collapse to the picked option after the first tap, with a «غيّر» chip.
- Past-event dates get «النهارده / إمبارح» buttons; future dates stay calendar-only.
- Add buttons say «ضيف», not «زوّد».
- Button text must not make a button bigger than the app's existing buttons — keep labels short.
- The amount field stays at the bottom of the add form on purpose (he fills the details first so he doesn't record just the amount).
- Every number uses English digits, never Arabic-Indic digits — including inside inputs while he types.
- "Today" comes from the device's local time, not a fixed country.
- Never frame spending as a daily or weekly allowance.
- Don't add questions to entry forms unless really needed — he counts them as clutter.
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
- Investment accounts: their own balance, funds with a daily-accrued rate, shares one by one, a monthly review alert; gains and losses are separate from income; kept outside «تقدر تصرف», the header total and the home screen.
- «تقدر تصرف» shows what the office owes him as «العهدة عليها ليك», and office fees as «رسوم … ليك» only once they reach the fee limit in settings.

## Second book (office float)
- Everything tied to the second book stays hidden when that book is off. Its wording uses the book's chosen name, never a fixed «المكتب».
- Colors follow the office's perspective: float balance still with him = green, money the office owes him = red.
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

## Open items (keep this list current and commit it)
Batch next — «اقترح» and cut-off receipts (approved, waiting for his «نفّذ» in the new session):
1. «اقترح» in «أقلله / أبطّله»: today it sends all item names (a few hundred) at once and asks the AI to echo unhealthy names back; the reply gets cut off («الرد اتقطع عشان طويل…») after a minute or more. Fix: send names in chunks of 40, the AI returns item numbers instead of names, show progress («بيقترح… 2 من 7»), save after each chunk so pressing again resumes where it stopped, stop a chunk after 60 seconds with «النت بطيء أو الرد اتقطع — دوس اقترح تاني يكمّل». Error messages must say something he can do (never «قسّمه» where he can't split anything).
2. Receipt reply cut off: keep every fully-read item (drop a half-read last one), put total and discount before the items in the requested JSON so the total survives a cut, then automatically re-send the same photos with the already-read list (the existing «ضيف صورة كمان» mechanism) and append the rest — up to 3 rounds, button text «بقرا باقي الفاتورة…». If still incomplete, keep what was read and show the existing mismatch line plus «الرد اتقطع قبل ما يخلص»; he can press «ضيف صورة كمان» with the same photo. Saving is not blocked. Item order stays as on the receipt.

Later (he asked to do it after the move to Claude Code; proposal ready, needs his «نفّذ»): unify every internal name to `masarify` — sync file `masarify-data.json` (the app must rename the existing `masareef-data.json` in the notes repo itself, and the data fetch script follows), downloaded backup `masarify-<date>.json` and report image, the 13 `masareef:*` storage keys on the phone (copy → verify identical → only then delete the old ones; on any failure keep using the old keys; test on his real data), the service-worker cache name, tests, these rules and `.gitignore` (keep the old `masareef` patterns too). The on-screen name «مصاريفي», the link and Masarify-notes stay.

After that: a full review of every screen in both books with screenshots (agents may split the screens; they only report, Claude fixes).

Waiting for his review: see `NOTES.md` (it has the real amounts and dates).
