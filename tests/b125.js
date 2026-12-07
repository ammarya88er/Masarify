// المرحلة 4 — الدفعة 1: يوم المرتب المتوقع، البنزين بالمسافة بين التفويلات، التزامات الكارت قبل المرتب،
// دفعات البيعة على اختيار فورمها، وصندوق الادخار بيتعلم من المراجعات (والتذكير كل 7 أيام)
const {boot,seed,t,done,r2}=require('./harness');
const NOW=Date.UTC(2026,10,10,9);   // 10 نوفمبر
const inv={id:'inv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0,invStart:'2026-10-01',revEvery:30,revLast:'2026-10-21'};
const S=o=>{const s=seed(o);s.accounts.push(Object.assign({},inv));return s;};
const sal=(d,id)=>({id:id||'s'+d,book:'me',kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:d,note:'مرتب'});
const fuel=(d,a,id)=>({id:id||'f'+d,book:'me',kind:'expense',cat:'fuel',amount:a,account:'cash',date:d,note:''});

{ // يوم المرتب: اليوم اللي اتكرر أكتر، ولو اتساووا الأبدر، والإعدادات بتغلب
  const {run}=boot(S({txns:[sal('2026-07-25'),sal('2026-08-26'),sal('2026-09-25'),sal('2026-10-24')]}),NOW);
  t('اليوم اللي اتكرر أكتر', run("salDay()")===25);
  t('المرتب الجاي 25 نوفمبر (مش 24)', run("nextSalary()")==='2026-11-25'&&run("spendCalc().target")==='2026-11-25');
  run("app.salDaySet('27')");t('الإعدادات بتغلب', run("nextSalary()")==='2026-11-27');
  run("app.salDaySet('')");t('فاضية = يرجع للتلقائي', run("D.salDay")===undefined&&run("nextSalary()")==='2026-11-25');
}
{ const {run}=boot(S({txns:[sal('2026-09-26'),sal('2026-10-25')]}),NOW);
  t('اتساووا: الأبدر', run("salDay()")===25);
}
{ // مرتب اتأخر لأول الشهر: الجاي في آخر نفس الشهر، مش بعد شهر ونص
  const {run}=boot(S({txns:[sal('2026-09-25'),sal('2026-10-25'),sal('2026-11-02')]}),Date.UTC(2026,10,5,9));
  t('مرتب متأخر: الجاي 25 نوفمبر', run("nextSalary()")==='2026-11-25');
}
{ // البنزين: كل 10 أيام بـ100 → من آخر تفويلة (5 نوفمبر) لحد 25 نوفمبر = 15 و25 → تفويلتين
  const {run}=boot(S({txns:[sal('2026-10-25'),fuel('2026-10-16',100),fuel('2026-10-26',100),fuel('2026-11-05',100),
    {id:'rp',book:'me',kind:'expense',cat:'repair',veh:'v1',amount:900,account:'cash',date:'2026-11-06',note:'صيانة'}]}),NOW);
  const f=JSON.parse(run("JSON.stringify(fuelPlan('2026-11-25'))"));
  t('البنزين: تفويلتين × 100', f.n===2&&f.amt===200&&f.gap===10, JSON.stringify(f));
  t('الصيانة مش داخلة في البنزين', f.avg===100);
  t('في الالتزامات الجاية', run("liabInfo().fuel")===200);
  t('آخر المرتب قبل التفويلة الجاية: صفر', run("fuelPlan('2026-11-14').n")===0);
}
{ // التفويلة اتأخرت: أولها النهارده
  const {run}=boot(S({txns:[fuel('2026-10-01',80),fuel('2026-10-11',120)]}),NOW);
  const f=JSON.parse(run("JSON.stringify(fuelPlan('2026-11-25'))"));
  t('اتأخرت: من النهارده كل 10 أيام (10 و20 نوفمبر)', f.n=== 2&&f.amt===200, JSON.stringify(f));
}
{ const {run}=boot(S({txns:[fuel('2026-11-01',100)]}),NOW);
  t('تفويلة واحدة بس: مفيش تقدير', run("fuelPlan('2026-11-25').amt")===0);
}
{ // التزامات الكارت قبل المرتب: الاشتراك اللي جاي على الكارت داخل، واللي هيقف لأ، وقسط الكارت في كشفه داخل
  const s=S({txns:[sal('2026-10-25')],
    subs:[{id:'u1',name:'اشتراك',amount:100,cur:'EGP',cycle:'monthly',next:'2026-11-20',account:'card',cat:'subs',payments:[],dues:[]},
      {id:'u2',name:'موقف',amount:500,cur:'EGP',cycle:'monthly',next:'2026-11-18',account:'card',cat:'subs',cancelAtEnd:true,payments:[],dues:[]},
      {id:'u3',name:'بعد المرتب',amount:70,cur:'EGP',cycle:'monthly',next:'2026-11-28',account:'card',cat:'subs',payments:[],dues:[]}]});
  const {run}=boot(s,NOW);
  const S0=JSON.parse(run("JSON.stringify(spendCalc().C)")), li=JSON.parse(run("JSON.stringify(liabInfo())"));
  const sub=S0.find(i=>/اشتراك/.test(i.label));
  t('اشتراك الكارت قبل المرتب في الالتزامات', !!sub&&li.card===sub.amt&&li.liab===r2(li.items+li.card+li.fuel), JSON.stringify(li));
  t('اللي هيقف واللي بعد المرتب مش داخلين', !S0.some(i=>/موقف|بعد المرتب/.test(i.label)));
  // اتخصم على الكارت (اتسجل): لسه التزام لحد ما يتسدد، ومايتحسبش مرتين
  run("D.txns.unshift({id:'k1',book:'me',kind:'expense',cat:'subs',amount:100,account:'card',date:'2026-11-08',note:'اشتراك',lia:1});stampQ();");
  const li2=JSON.parse(run("JSON.stringify(liabInfo())"));
  t('اللي اتخصم على الكارت ولسه ماتسددش: من الفترة دي', li2.card===r2(li.card+100), JSON.stringify(li2));
  // اتسدد من البنك: الالتزامات بتقل بيه، ومابقاش جاي
  const l0=run("partsCalc().l");
  run("D.txns.unshift({id:'k2',book:'me',kind:'transfer',amount:100,account:'cib',to:'card',date:'2026-11-10',note:'سداد'});stampQ();");
  t('اتسدد: مابقاش جاي، والالتزامات قلت بيه', run("liabInfo().card")===li.card&&run("partsCalc().l")===r2(Math.max(0,l0-100)));
}
{ // حسبة البداية بتتعاد مرة واحدة (v:2) والـ sync بياخد اللي اتعادت
  const s=S({txns:[sal('2026-10-25')],psplit:{start:'2026-11-09',q:0,a0:0,l0:0,m0:15000},
    subs:[{id:'u1',name:'اشتراك',amount:100,cur:'EGP',cycle:'monthly',next:'2026-11-20',account:'card',cat:'subs',payments:[],dues:[]}]});
  const {run}=boot(s,NOW);
  t('البداية اتعادت بالتزامات الكارت', run("D.psplit.v")===2&&run("D.psplit.l0")===run("liabComing()")&&run("D.psplit.l0")>100);
  t('مرة واحدة بس', run("psplitInit()")===false);
  const m=JSON.parse(run(`JSON.stringify(syncMerge(null,JSON.parse(JSON.stringify(D)),Object.assign(JSON.parse(JSON.stringify(D)),{psplit:{start:'2026-11-09',q:0,a0:0,l0:0,m0:15000}})).psplit)`));
  t('الـ sync: نفس البداية → اللي اتعادت', m.v===2&&m.l0>100, JSON.stringify(m));
  const m2=JSON.parse(run(`JSON.stringify(syncMerge(null,Object.assign(JSON.parse(JSON.stringify(D)),{psplit:{start:'2026-11-09',q:0,a0:0,l0:0,m0:15000}}),JSON.parse(JSON.stringify(D))).psplit)`));
  t('الـ sync: من الناحية التانية كمان', m2.v===2);
}
{ // بداية قديمة (أكتر من شهر): مابتتعادش، بس بتتعلّم
  const s=S({psplit:{start:'2026-09-01',q:0,a0:0,l0:50,m0:15000}});
  const {run}=boot(s,NOW);
  t('بداية قديمة: l0 زي ما هو', run("D.psplit.l0")===50&&run("D.psplit.v")===2);
}
{ // البيعة: بتسأل «بيتقسم إزاي؟» حتى من غير ما تستلم، والدفعات بعد كده بتمشي عليها
  const {run,V}=boot(S(),NOW);
  run("D.icats.find(c=>c.id==='sale').split=true;");
  run("app.go('add');app.setKind('income');app.setLoan('sale');app.dset('saleWhat','حاجة');app.dset('from','س');app.dset('amount','900');app.setSaleGot(false);");
  t('من غير ما تستلم: بيسأل ومقفول لحد ما تختار', /بيتقسم إزاي/.test(V())&&run("saleEntryOk()")===false);
  run("app.setSpl('save');app.saleEntrySave();");
  const sl=JSON.parse(run("JSON.stringify(D.sales[D.sales.length-1])"));
  t('الاختيار اتحفظ على البيعة', sl.spl==='save');
  run(`collectOwed([{src:'sale',ref:D.sales[D.sales.length-1]}],300,'cash','س');`);
  t('الدفعة بعدين: كله للادخار من غير سؤال', run("D.txns[0].saleOf")===sl.id&&run("D.txns[0].spl")==='save'&&run("partsCalc().a")===300);
}
{ // بيعة قديمة من غير اختيار: أول دفعة اتقسمت، وإلا تقسيم عادي
  const {run}=boot(S({sales:[{id:'q1',what:'x',who:'ع',amount:1000,date:'2026-11-01'}]}),NOW);
  run("D.icats.find(c=>c.id==='sale').split=true;");
  run(`collectOwed([{src:'sale',ref:D.sales[0]}],200,'cash','ع');`);
  t('بيعة قديمة: تقسيم عادي', run("D.txns[0].spl")==='n');
}
{ // الصندوق: التحويل بيبدأ يكسب بعد يومين، والمراجعة بتعلّم النسبة
  const s=S({txns:[{id:'d1',book:'me',kind:'transfer',amount:10000,account:'cib',to:'fd',date:'2026-10-01',note:''}]});
  s.accounts.find(a=>a.id==='cib').opening=20000;
  s.accounts.push({id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'inv',opening:0,openingOffice:0,saveFreq:'day',saveStart:'2026-10-01',saveRates:[{from:'2026-10-01',rate:20}],saveRate:20,saveBooked:'2026-10'});
  const {run}=boot(s,NOW);
  // اتعلّم من آخر مراجعة (21 أكتوبر)
  const a=()=>JSON.parse(run("JSON.stringify(D.accounts.find(a=>a.id==='fd'))"));
  const A=a();
  t('أول فتحة: نقطة من آخر مراجعة واتعلّم', (A.revPts||[]).length===1&&A.revPts[0].d==='2026-10-21'&&(A.learn||[]).length===1, JSON.stringify(A));
  t('أيام الفلوس من بعد يومين (3 أكتوبر لـ 20 أكتوبر = 18 يوم)', A.learn[0].bd===180000, JSON.stringify(A.learn));
  t('التذكير بقى كل 7 أيام', run("D.accounts.find(a=>a.id==='inv').revEvery")===7&&run("invRevDue(D.accounts.find(a=>a.id==='inv'))")===true);
  // مراجعة: الرقم الحقيقي أقل → النسبة بتقل وبتمشي من النهارده
  const v0=run("invParts(D.accounts.find(a=>a.id==='inv')).funds[0].v");
  run("app.go('wallet');app.setWtab('inv');app.invGo('inv','rev');app.invSet('v_fd','10100');app.invSave();");
  const B=a();const last=B.saveRates[B.saveRates.length-1];
  const exp=r2((B.learn.reduce((x,e)=>x+e.prof,0))/(B.learn.reduce((x,e)=>x+e.bd,0))*365*100);
  t('النسبة اتعلمت من المراجعتين ومشيت من النهارده', last.from==='2026-11-10'&&last.learned===1&&last.rate===exp&&B.learn.length===2, JSON.stringify(B.learn)+' '+exp);
  t('الرقم بقى اللي كتبته', run("invParts(D.accounts.find(a=>a.id==='inv')).funds[0].v")===10100&&v0!==10100);
  t('مكتوب «من مراجعاتك»', /من مراجعاتك/.test(run("wInv()")));
  // تحويل جديد: مابيكسبش أول يومين
  run("D.txns.unshift({id:'d2',book:'me',kind:'transfer',amount:5000,account:'cib',to:'fd',date:'2026-11-09',note:''});stampQ();");
  t('التحويل الجديد مابيكسبش قبل يومين', run("saveEarnFlows(D.accounts.find(a=>a.id==='fd'))['2026-11-11']")===5000&&run("saveEarnFlows(D.accounts.find(a=>a.id==='fd'))['2026-11-09']")===undefined);
  t('مرة واحدة بس', run("learnInit()")===false);
}
done();
