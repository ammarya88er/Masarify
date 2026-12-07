#!/bin/sh
# بيجيب آخر نسخة من بياناتك من ريبو الملاحظات الـprivate (Masarify-notes) — البرنامج بيزامن عليه في data/masarify-data.json (قبل كده كان اسمه masareef-data.json) —
# ويحطها في tests/backup.json عشان الاختبارات تشتغل عليها. tests/backup.json متسجل في .gitignore ومابيترفعش أبدًا.
cd "$(dirname "$0")" || exit 0
N=""
for d in ../../Masarify-notes ../../masarify-notes ../../notes "$HOME/Masarify-notes"; do
  [ -d "$d/.git" ] && { N="$d"; break; }
done
if [ -z "$N" ]; then echo "ريبو Masarify-notes مش موجود جنب الريبو ده — اربطه وكلّونه، وبعدين شغّل tests/fetch-data.sh تاني"; exit 0; fi
# البرنامج بيزامن على main: بناخد الملف من main على طول، حتى لو الريبو متحوّل على فرع تاني
git -C "$N" fetch -q origin main 2>/dev/null
git -C "$N" pull -q --ff-only 2>/dev/null
T=$(mktemp)
git -C "$N" show origin/main:data/masarify-data.json > "$T" 2>/dev/null || git -C "$N" show origin/main:data/masareef-data.json > "$T" 2>/dev/null || {
  F="$N/data/masarify-data.json"; [ -f "$F" ] || F="$N/data/masareef-data.json"; [ -f "$F" ] && cp "$F" "$T"; }
if [ -s "$T" ] && node -e "const d=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));if(!d.txns)process.exit(1)" "$T"; then
  cp "$T" backup.json; rm -f "$T"; echo "نسخة بياناتك وصلت ($(wc -c < backup.json) بايت)"
else
  rm -f "$T"; echo "مفيش بيانات في Masarify-notes لسه — البرنامج لسه مانقلش المزامنة للريبو"
fi
exit 0
