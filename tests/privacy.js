// الريبو عام: أسامي الناس وأرقام الفاوتشرات والموبايل والكارت اللي في بياناته (backup.json) مايتكتبوش في الاختبارات ولا ملف القواعد.
// بيطبع اسم الملف بس، مش الحاجة نفسها.
const fs=require('fs'), path=require('path');
const dir=__dirname, bk=path.join(dir,'backup.json');
if(!fs.existsSync(bk)){console.log('  ok   مفيش نسخة بيانات — اتخطى');console.log('\n>>> كله تمام');process.exit(0);}
const D=JSON.parse(fs.readFileSync(bk,'utf8'));
const S=new Set(), add=x=>{x=String(x==null?'':x).trim();if(x.length>=3)S.add(x);};
(D.owed||[]).forEach(o=>add(o.who));
(D.txns||[]).forEach(t=>{(t.items||[]).forEach(i=>add(i.who));if(t.from)add(t.from);if(t.paidBy)add(t.paidBy);});
(D.subs||[]).forEach(s=>{add(s.ownerName);(s.people||[]).forEach(p=>add(p.name));(s.dues||[]).forEach(d=>add(d.who));});
(D.vouchers||[]).forEach(v=>{add(v.code);add(v.oname);add(v.ophone);add(v.ocard);add(v.givenTo);add(v.usedBy);});
(D.installments||[]).forEach(i=>add(i.from));
[D.phone,D.cardDigits].forEach(add);
const L=[...S];
const AR='؀-ۿ';
const hit=(txt,w)=>{const e=w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return new RegExp('(^|[^'+AR+'A-Za-z0-9])'+e+'($|[^'+AR+'A-Za-z0-9])').test(txt);};
const files=fs.readdirSync(dir).filter(f=>/\.(js|sh)$/.test(f)&&f!=='s0.js'&&f!=='privacy.js').map(f=>path.join(dir,f)).concat([path.join(dir,'..','CLAUDE.md')]);
let bad=0;
files.forEach(f=>{const txt=fs.readFileSync(f,'utf8');const n=L.filter(w=>hit(txt,w)).length;
  if(n){bad++;console.log('  FAIL  '+path.basename(f)+': فيه '+n+' حاجة من بياناته الحقيقية (اسم أو رقم)');}});
if(!bad)console.log('  ok   مفيش أسامي ولا أرقام من بياناته في '+files.length+' ملف');
console.log('\n>>> '+(bad?bad+' فشل':'كله تمام'));
