// الرسم: «دخلك من أصولك» و«مصاريفك» صفين مجموع بيتفتحوا (⌄)، المصاريف بالتصنيفات والالتزامات جوه تصنيفاتها،
// والصندوق اليومي صف واحد في كل فترة
const {boot,seed,t,done,chOpen,r2}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,10,16,9);   // 16 نوفمبر — المرتب يوم 14
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
const sal=(d,id)=>tx({id,kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:d,spl:'n',sr:1});
const S=()=>{const s=seed({monthMode:'',salDay:14,txns:[sal('2026-10-14','s0'),sal('2026-11-14','s1'),
    tx({id:'b1',cat:'bills',note:'كهربا',amount:150,date:'2026-10-20'}),
    tx({id:'b2',cat:'bills',note:'حاجة',amount:100,date:'2026-10-21',nolia:true}),
    tx({id:'o1',cat:'other',amount:400,date:'2026-10-22'}),
    tx({id:'f0',kind:'transfer',amount:10000,account:'cib',to:'fd',date:'2026-10-14'}),
    {id:'y1',book:'me',kind:'yield',amount:90,account:'fd',date:'2026-10-31',saveInt:true,note:'عائد صندوق — أكتوبر 2026'}]});
  s.accounts.find(a=>a.id==='cib').opening=20000;s.accounts.find(a=>a.id==='card').insure=false;
  s.accounts.push({id:'iv',name:'منصة',atype:'invest',scope:'me',opening:0,openingOffice:0,revEvery:7,invStart:'2026-10-14',revLast:'2026-10-14'},
    {id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'iv',opening:0,openingOffice:0,saveFreq:'day',saveStart:'2026-10-14',saveRates:[{from:'2026-10-14',rate:20}]});
  return s;};
{ const {run,V}=boot(S(),NOW);
  run("app.go('assets');app.achSel('2026-10-14');");let sv=strip(V());
  /* الصندوق: 10,000 بتكسب من 16 أكتوبر؛ لحد 12 نوفمبر (آخر يوم جوه رقم 13 نوفمبر) = 28 يوم × 10,000 × 20% ÷ 365 = 153.42 → 153 (من غير قروش زي السجل).
     سطر أكتوبر المتخزن (90) مستخبي جواه — مش «مرتين» */
  t('مقفولين: «دخلك من أصولك 153» و«مصاريفك 650» بس', /من 14 أكتوبر لـ 13 نوفمبر دخلك من أصولك أصولك جابت 23.54% من مصاريفك 153 مصاريفك 650 *$/.test(sv), sv.slice(sv.indexOf('من 14 أكتوبر')));
  t('الاتنين عليهم ⌄', V().indexOf("app.aTog('ac:2026-10-14:AT')")>-1&&V().indexOf("app.aTog('ac:2026-10-14:ST')")>-1);
  chOpen(run,V);sv=strip(V());
  t('الصندوق صف واحد: «عائد · الفترة كلها»', /153 صندوق عائد · الفترة كلها · في منصة 153 مصاريفك/.test(sv), sv.slice(sv.indexOf('من 14 أكتوبر')));
  /* التصنيفات من الأكبر: حاجات تانية 400، فواتير 150 + 100 = 250 (الكهربا التزام جواها، والباقي «باقي فواتير») */
  t('«مصاريفك» بالتصنيفات من الأكبر، والفواتير بتتفتح على الكهربا و«باقي فواتير»', /مصاريفك 650 حاجات تانية 400 فواتير حاجتين 250 كهربا دفعت 20 أكتوبر 150 باقي فواتير 100 *$/.test(sv), sv.slice(sv.indexOf('مصاريفك 650')));
  const M=JSON.parse(run("JSON.stringify(astChart())")), P=M.find(p=>p.k==='2026-10-14');
  t('التصنيفات + الالتزامات = مصاريفك (650)', P.s===650&&r2(P.lv+Object.values(P.C).reduce((x,v)=>x+v,0))===650&&P.lv===150, JSON.stringify([P.s,P.lv,P.C]));
  /* الفترة اللي شغالة: لحد 15 نوفمبر 31 يوم = 169.86 → 170، ناقص اللي قبلها 153 = 17 */
  run("app.achSel('2026-11-14');");chOpen(run,V);sv=strip(V());
  t('الفترة دي: الصندوق «عائد · لحد النهارده» 17', /صندوق عائد · لحد النهارده · في منصة 17 /.test(sv), sv.slice(sv.indexOf('من 14 نوفمبر')));
  run("app.go('home');app.go('assets');");
  t('رجعت للشاشة: الصفوف مقفولة تاني', V().indexOf('عائد · لحد النهارده')<0);
}
done();
