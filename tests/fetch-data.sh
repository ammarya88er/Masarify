#!/bin/sh
# بيجيب آخر نسخة من بياناتك (الـgist اللي البرنامج بيزامن عليه) ويحطها في tests/backup.json عشان الاختبارات تشتغل عليها.
# اللينك في متغير البيئة MASAREEF_GIST (لينك صفحة الـgist زي https://gist.github.com/USER/ID) — مش في الريبو.
# tests/backup.json متسجل في .gitignore ومابيترفعش أبدًا.
cd "$(dirname "$0")" || exit 0
if [ -z "$MASAREEF_GIST" ]; then echo "مفيش MASAREEF_GIST في إعدادات البيئة — نسخة بياناتك ماوصلتش"; exit 0; fi
P=$(printf "%s" "$MASAREEF_GIST" | sed -E 's#^https?://gist\.github(usercontent)?\.com/##; s#/raw.*$##; s#[?\#].*$##; s#/$##')
case "$P" in */*) U=$P;; *) U="";; esac
if [ -z "$U" ]; then echo "لينك الـgist مش مفهوم — لازم يبقى زي https://gist.github.com/USER/ID"; exit 0; fi
URL="https://gist.githubusercontent.com/$U/raw/masareef-data.json?t=$(date +%s)"
if curl -fsSL --max-time 60 "$URL" -o backup.json.tmp && node -e "const d=JSON.parse(require('fs').readFileSync('backup.json.tmp','utf8'));if(!(d.txns||(d.data&&d.data.txns)))process.exit(1)"; then
  mv backup.json.tmp backup.json; echo "نسخة بياناتك وصلت ($(wc -c < backup.json) بايت)"
else
  rm -f backup.json.tmp; echo "مقدرتش أجيب نسخة بياناتك — اتأكد إن gist.githubusercontent.com في Allowed domains"
fi
exit 0
