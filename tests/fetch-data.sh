#!/bin/sh
# بيجيب آخر نسخة من بياناتك من ريبو الملاحظات الـprivate (Masarify-notes) — البرنامج بيزامن عليه في data/masarify-data.json (قبل كده كان اسمه masareef-data.json) —
# ويحطها في tests/backup.json عشان الاختبارات تشتغل عليها. tests/backup.json متسجل في .gitignore ومابيترفعش أبدًا.
cd "$(dirname "$0")" || exit 0
N=""
for d in ../../Masarify-notes ../../masarify-notes ../../notes "$HOME/Masarify-notes"; do
  [ -d "$d/.git" ] && { N="$d"; break; }
done
if [ -z "$N" ]; then echo "ريبو Masarify-notes مش موجود جنب الريبو ده — اربطه وكلّونه، وبعدين شغّل tests/fetch-data.sh تاني"; exit 0; fi
git -C "$N" pull -q --ff-only 2>/dev/null
F="$N/data/masarify-data.json"
[ -f "$F" ] || F="$N/data/masareef-data.json"
if [ -f "$F" ] && node -e "const d=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));if(!d.txns)process.exit(1)" "$F"; then
  cp "$F" backup.json; echo "نسخة بياناتك وصلت ($(wc -c < backup.json) بايت)"
else
  echo "مفيش بيانات في Masarify-notes لسه — البرنامج لسه مانقلش المزامنة للريبو"
fi
exit 0
