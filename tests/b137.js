// «الشهر ده» في الرئيسية وملخص الشهر: «مصاريفك / دخلك / فاضل» بالقروش، زي «راح فين / جه منين» تحتهم
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,22,9);   // 22 سبتمبر
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const tx=o=>Object.assign({book:'me',account:'cash',note:''},o);
const {run,V}=boot(seed({txns:[tx({id:'e',kind:'expense',cat:'grocery',amount:123.45,date:'2026-09-10'}),
  tx({id:'i',kind:'income',icat:'other',amount:1000.5,date:'2026-09-08'})]}),NOW);
run("app.go('home')");const h=strip(V());
t('الرئيسية: «مصاريفك 123.45» و«دخلك 1,000.50»', /مصاريفك 123\.45/.test(h)&&/دخلك 1,000\.50/.test(h), (h.match(/مصاريفك[^ ]* [^ ]+ دخلك [^ ]+/)||[''])[0]);
t('ونفس الأرقام في «راح فين / جه منين»', /راح فين · تصنيف واحد · 123\.45/.test(h)&&/جه منين · نوع واحد · 1,000\.50/.test(h));
run("app.go('month')");const m=strip(V());
t('ملخص الشهر: 123.45 و1,000.50 و«فاضل 877.05»', /123\.45 مصاريفك/.test(m)&&/1,000\.50 دخلك/.test(m)&&/877\.05 فاضل/.test(m), m.slice(0,400));
done();
