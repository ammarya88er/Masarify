#!/bin/sh
# بيطلّع كود البرنامج من index.html ويشغّل كل الاختبارات
# الاستخدام: sh run.sh path/to/index.html
H="${1:-$(dirname "$0")/../index.html}"
case "$H" in /*) ;; *) H="$PWD/$H";; esac
export MASARIFY_HTML="$H"
cd "$(dirname "$0")"
python3 -c "
import sys;s=open(sys.argv[1],encoding='utf-8').read()
i=s.rfind('<script>');j=s.rfind('</script>')
open('s0.js','w',encoding='utf-8').write(s[i+8:j])" "$H"
# كل ملف لوحده في عملية، و4 مع بعض (JOBS بيغيّر العدد)؛ inv متقسم أجزاء عشان هو أطول واحد؛ النتايج بتتطبع بالترتيب
O=$(mktemp -d) || exit 1; trap 'rm -r "${O:?}"' EXIT
{ for p in "edit 0/4" "edit 1/4" "edit 2/4" "edit 3/4" rand undo; do echo "inv $p"; done
  for f in b77 b112 b152 b155; do echo "$f idb"; done   # المزامنة والأساس في المساحة الكبيرة (IndexedDB)
  for f in sweep regress privacy b*.js; do echo "${f%.js}"; done; } > "$O/list"
xargs -P "${JOBS:-4}" -I{} sh -c 'n=$(echo "$1" | tr -d " /"); set -- "$2/$n.out" $1; o=$1; f=$2; shift 2; node "$f.js" "$@" > "$o" 2>&1' _ {} "$O" < "$O/list"
while read -r f; do o=$(cat "$O/$(echo "$f" | tr -d ' /').out"); r=$(printf "%s\n" "$o" | grep "FAIL\|>>>" | tr '\n' ' ')
  case "$r" in *">>>"*) echo "$f: $r";; *) echo "$f: $r FAIL — الاختبار وقف قبل ما يخلص: $(printf "%s\n" "$o" | grep -m1 "Error")";; esac; done < "$O/list"
