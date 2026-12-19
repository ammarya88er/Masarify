// صف الكارت في الرئيسية والمحفظة: «متاح … من …» تحت اسمه، بعده «عليك X» بالأحمر (الترتيب ده من b144)، و«سدد» لوحده على الشمال
const {boot,seed,t,done}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const S=x=>seed({txns:x||[]});
{ /* 1,234.56 على الكارت: الحد 42,000 → متاح 40,765.44 */
  const {run,V}=boot(S([{id:'e',book:'me',kind:'expense',amount:1234.56,cat:'other',account:'card',date:'2026-09-20',note:''}]));
  t('الرقم = اللي عليك للكارت', run("cardDebt(D.accounts.find(a=>a.id==='card'))")===1234.56);
  run("app.go('home');");let v=V();const row=(v.match(/<div class="hacc"><div class="hr"><span>[^]*?<\/div>/g)||[]).find(r=>r.indexOf('owe2')>-1)||'';
  t('الرئيسية: الاسم ← «متاح 40,765.44 من 42,000» ← «عليك 1,234.56»', /^<div class="hacc"><div class="hr"><span>[^<]+<span class="sub">متاح <span class="n">40,765\.44<\/span> من <span class="n">42,000<\/span><\/span><span class="owe2">عليك <b>1,234\.56<\/b><\/span><\/span>/.test(row), row.slice(0,400));
  t('الرئيسية: «سدد» لوحده على الشمال (من غير «عليك» جنبه)', /<\/span>\s*<button class="obtn" onclick="app\.payCardGo\('card'\)">سدد<\/button><\/div>/.test(row)&&v.indexOf('class="owe"')<0);
  run("app.go('wallet');app.setWtab('accounts');");v=V();
  t('المحفظة: «عليك 1,234.56» تحت الاسم و«سدد» على الشمال', v.indexOf('<span class="owe2">عليك <b>1,234.56</b></span>')>-1&&/<span class="vl"><button class="obtn" style="font-family:var\(--f-body\)" onclick="event\.stopPropagation\(\);app\.startPayCard\('card'\)">سدد<\/button><\/span>/.test(v));
  t('المحفظة: مفيش «سدد الكارت — عليك» لوحده', v.indexOf('سدد الكارت')<0);
  run("app.editAccount('card');");t('ولا جوه «عدّل»', V().indexOf('سدد الكارت')<0);
  run("app.editAccount('card');app.startPayCard('card');");v=V();
  t('«سدد» بيفتح الدفع، والزرار بيستخبى وهو مفتوح', run("payCard.id")==='card'&&v.indexOf("app.startPayCard('card')\">سدد")<0&&v.indexOf('المبلغ كله')>-1);
}
{ // مفيش عليك حاجة: «0» مكان «سدد»، ومفيش «عليك»
  const {run,V}=boot(S());run("app.go('home');");
  t('الرئيسية: الكارت «0» من غير «عليك» ولا «سدد»', V().indexOf('owe2')<0&&V().indexOf("payCardGo('card')")<0);
  run("app.go('wallet');app.setWtab('accounts');");
  t('المحفظة كمان', V().indexOf('owe2')<0&&V().indexOf("startPayCard('card')")<0);
}
{ // رقم طويل: مش مقصوص
  const {run,V}=boot(S([{id:'e',book:'me',kind:'expense',amount:41999.99,cat:'other',account:'card',date:'2026-09-20',note:''}]));
  run("app.go('home');");t('41,999.99 كامل', V().indexOf('عليك <b>41,999.99</b>')>-1);
}
done();
