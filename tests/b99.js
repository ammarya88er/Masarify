// الفاوتشرات مش صرف: المصروف = اللي طلع من حساباتك، والأصناف باللي اتدفع، وسطر الفاوتشرات لوحده
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,10,20,9);
const tx=[{id:'s',book:'me',kind:'income',amount:5000,account:'cib',date:'2026-11-01',salary:true},
  {id:'h',book:'me',kind:'expense',amount:300,account:'card',date:'2026-11-10',merchant:'م',note:'م',cat:'devices',
   vouchers:[{id:'a',amount:9000},{id:'b',amount:4000}],
   items:[{name:'ميكروويف',amount:4900,cat:'devices'},{name:'قلاية',amount:5400,cat:'lentcat',who:'حازم'},{name:'مروحة',amount:3000,cat:'lentcat',who:'حازم'}]},
  {id:'g',book:'me',kind:'expense',amount:-300,account:'cib',date:'2026-11-11',cat:'lentcat',note:'تحصيل من حازم'},
  {id:'x',book:'me',kind:'expense',amount:100,account:'cash',date:'2026-11-12',cat:'eatout'}];
const S=()=>seed({monthMode:'',txns:tx,owed:[{id:'o',amount:300,who:'حازم',date:'2026-11-10',srcTxn:'h',cat:'lentcat',lent:true,got:true,gotAmount:300,gotTxns:['g']}]});
const {run,V}=boot(S(),NOW);
const m=JSON.parse(run("(()=>{const m=monthStats();return JSON.stringify({spent:m.spent,cats:Object.fromEntries(m.byCat)})})()"));
/* الفاوتشرات مصروف: نصيبك منها (الميكروويف كله) جوه الرقم، واللي غطّى حاجة حازم لأ */
t('المصروف بنصيبك من الفاوتشرات (300 + 4,900 − 300 + 100)', Math.round(m.spent*100)/100===5000, m.spent);
t('الميكروويف اتغطى كله: في «أجهزة» بمبلغه', Math.round(m.cats.devices*100)/100===4900, JSON.stringify(m.cats));
t('«فلوس عند الناس» صفر (رجّعلك اللي عليه)', !m.cats.lentcat||Math.abs(m.cats.lentcat)<0.01, JSON.stringify(m.cats));
run("app.go('month');");
t('سطر الفاوتشرات تحت الكروت: منها نصيبك، وحاجة حازم برّه', V().indexOf('منها <span class="n">4,900</span> غطّتها الفاوتشرات')>-1&&V().indexOf('والفاوتشرات غطّت <span class="n">8,100</span> من حاجة <bdi>حازم</bdi> — مش من مصاريفك')>-1);
t('مفيش سطور باهتة في آخر «صرفت على إيه»', V().indexOf('الفاوتشرات غطّت — ')<0);
t('شاشة الشهر: أرقام الشهر مرة واحدة', (V().match(/<span>مصاريفك<\/span>/g)||[]).length===1);
t('أرقام الكروت بتصغر لو طويلة', require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8').indexOf("querySelectorAll('.stat b').forEach")>-1);
// مصروف بفاوتشر واحد من «إضافة»: الصنف باللي اتدفع
const b=boot(seed({monthMode:'',txns:[{id:'e',book:'me',kind:'expense',amount:60,account:'cash',date:'2026-11-05',cat:'grocery',voucher:{id:'v',amount:40}}]}),NOW);
t('فاوتشر في «إضافة»: الصنف بـ100 (60 + نصيبك من الفاوتشر 40)', b.run("JSON.stringify(monthStats().byCat)")==='[["grocery",100]]');
done();
