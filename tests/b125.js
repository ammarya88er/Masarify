// المرحلة 4 — الدفعة 1: يوم المرتب المتوقع، البنزين بالمسافة بين التفويلات، التزامات الكارت قبل المرتب،
// دفعات البيعة على اختيار فورمها، وصندوق الادخار بيتعلم من المراجعات (والتذكير كل 7 أيام)
const {boot,seed,t,done,r2}=require('./harness');
const NOW=Date.UTC(2026,10,10,9);   // 10 نوفمبر
const inv={id:'inv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0,invStart:'2026-10-01',revEvery:30,revLast:'2026-10-21'};
const S=o=>{const s=seed(o);s.accounts.push(Object.assign({},inv));return s;};
const sal=(d,id)=>({id:id||'s'+d,book:'me',kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:d,note:'مرتب'});
const fuel=(d,a,id)=>({id:id||'f'+d,book:'me',kind:'expense',cat:'fuel',amount:a,account:'cash',date:d,note:''});

{ // يوم المرتب: اليوم اللي اتكرر أكتر، ولو اتساووا الأبدر، والإعدادات بتغلب
  const {run}=boot(S({txns:[sal('2026-07-12'),sal('2026-08-13'),sal('2026-09-12'),sal('2026-10-11')]}),Date.UTC(2026,9,20,9));
  t('اليوم اللي اتكرر أكتر', run("salDay()")===12);
  t('المرتب الجاي 12 نوفمبر (مش 11)', run("nextSalary()")==='2026-11-12'&&run("spendCalc().target")==='2026-11-12');
  run("app.salDaySet('27')");t('الإعدادات بتغلب', run("nextSalary()")==='2026-10-27');
  run("app.salDaySet('')");t('فاضية = يرجع للتلقائي', run("D.salDay")===undefined&&run("nextSalary()")==='2026-11-12');
}
{ const {run}=boot(S({txns:[sal('2026-09-14'),sal('2026-10-13')]}),NOW);
  t('اتساووا: الأبدر', run("salDay()")===13);
}
{ // مرتب اتأخر لأول الشهر: الجاي في آخر نفس الشهر، مش بعد شهر ونص
  const {run}=boot(S({txns:[sal('2026-08-12'),sal('2026-09-12'),sal('2026-10-20')]}),Date.UTC(2026,9,25,9));
  t('مرتب متأخر: الجاي 12 نوفمبر', run("nextSalary()")==='2026-11-12');
}
{ // البنزين: كل 10 أيام بـ100 → من آخر تفويلة (5 نوفمبر) لحد 25 نوفمبر = 15 و25 → تفويلتين
  const {run}=boot(S({salDay:27,txns:[sal('2026-10-20'),fuel('2026-10-16',100),fuel('2026-10-26',100),fuel('2026-11-05',100),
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
  const s=S({salDay:27,txns:[sal('2026-10-20')],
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
  const s=S({salDay:27,txns:[Object.assign(sal('2026-10-20'),{_q:1})],_qmax:1,psplit:{start:'2026-11-09',q:1,a0:0,l0:0,m0:15000},
    subs:[{id:'u1',name:'اشتراك',amount:100,cur:'EGP',cycle:'monthly',next:'2026-11-20',account:'card',cat:'subs',payments:[],dues:[]}]});
  const {run}=boot(s,NOW);
  t('البداية اتعادت بالتزامات الكارت', run("D.psplit.v")===3&&run("D.psplit.l0")===run("liabComing()")&&run("D.psplit.l0")>100);
  t('مرة واحدة بس', run("psplitInit()")===false);
  const m=JSON.parse(run(`JSON.stringify(syncMerge(null,JSON.parse(JSON.stringify(D)),Object.assign(JSON.parse(JSON.stringify(D)),{psplit:{start:'2026-11-09',q:1,a0:0,l0:0,m0:15000}})).psplit)`));
  t('الـ sync: نفس البداية → اللي اتعادت', m.v===3&&m.l0>100, JSON.stringify(m));
  const m2=JSON.parse(run(`JSON.stringify(syncMerge(null,Object.assign(JSON.parse(JSON.stringify(D)),{psplit:{start:'2026-11-09',q:1,a0:0,l0:0,m0:15000}}),JSON.parse(JSON.stringify(D))).psplit)`));
  t('الـ sync: من الناحية التانية كمان', m2.v===3);
}
{ // نزل مرتب بعد البداية: الالتزامات الجاية بقت بتاعة فترة تانية، فمابتتعادش
  const s=S({salDay:27,txns:[Object.assign(sal('2026-10-20'),{_q:1}),Object.assign(sal('2026-11-05','s2'),{_q:2})],_qmax:2,psplit:{start:'2026-11-01',q:1,a0:0,l0:0,m0:15000},
    subs:[{id:'u1',name:'اشتراك',amount:400,cur:'EGP',cycle:'monthly',next:'2026-11-20',account:'cib',cat:'subs',payments:[],dues:[]}]});
  const {run}=boot(s,NOW);
  t('مرتب بعد البداية: l0 زي ما هو', run("D.psplit.l0")===0&&run("D.psplit.v")===3);
}
{ // اللي اتدفع التزامات بعد البداية بسداد الكارت بيرجع للبداية (عشان partsCalc بتشيله تاني)
  const s=S({salDay:27,txns:[Object.assign(sal('2026-10-20'),{_q:1}),
      {id:'k1',book:'me',kind:'expense',cat:'subs',amount:300,account:'card',date:'2026-10-21',note:'اشتراك',lia:1,_q:2},
      {id:'k2',book:'me',kind:'transfer',amount:300,account:'cib',to:'card',date:'2026-11-09',note:'سداد',_q:3}],_qmax:3,
    psplit:{start:'2026-11-08',q:2,a0:0,l0:0,m0:15000}});
  const {run}=boot(s,NOW);
  t('سداد الكارت بعد البداية: داخل في l0', run("D.psplit.l0")===r2(run("liabComing()")+300), run("D.psplit.l0")+' '+run("liabComing()"));
}
{ // المصاريف السنوية للكارت لو قبل المرتب: التزام من الفترة دي
  const s=S({salDay:27,txns:[sal('2026-10-20')]});
  s.accounts.find(a=>a.id==='card').fees=[{id:'af',name:'مصاريف سنوية',amount:250,cycle:'yearly',next:'2026-11-18'}];
  const {run}=boot(s,NOW);
  t('مصاريف الكارت السنوية في التزامات الكارت', run("spendCalc().C.some(i=>i.liab&&i.amt===250)")===true&&run("liabInfo().card")===250);
}
{ // بداية قديمة (أكتر من شهر): مابتتعادش، بس بتتعلّم
  const s=S({psplit:{start:'2026-09-01',q:0,a0:0,l0:50,m0:15000}});
  const {run}=boot(s,NOW);
  t('بداية قديمة: l0 زي ما هو', run("D.psplit.l0")===50&&run("D.psplit.v")===3);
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
{ // الصندوق: التحويل بيبدأ يكسب بعد يومين، والمراجعة بتعلّم النسبة الحقيقية
  const s=S({txns:[{id:'d1',book:'me',kind:'transfer',amount:10000,account:'cib',to:'fd',date:'2026-10-01',note:''}]});
  s.accounts.find(a=>a.id==='cib').opening=40000;
  s.accounts.push({id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'inv',opening:0,openingOffice:0,saveFreq:'day',saveStart:'2026-10-01',saveRates:[{from:'2026-10-01',rate:20}],saveRate:20,saveBooked:'2026-10'});
  const {run}=boot(s,NOW);
  const fd="D.accounts.find(a=>a.id==='fd')", near=(x,y,e)=>Math.abs(x-y)<=(e||0.1);
  const A=JSON.parse(run("JSON.stringify("+fd+")"));
  // أول فتحة: نقطة من آخر مراجعة (21 أكتوبر) بالرقم اللي كان ظاهر، ومن بداية الصندوق: 10000 بتكسب من 3 أكتوبر لـ 20 أكتوبر
  const sp=JSON.parse(run("JSON.stringify(saveLearnSpan("+fd+",{d:'2026-10-01',v:0,s:1},'2026-10-21',"+A.revPts[0].v+"))"));
  t('أيام الفلوس من بعد يومين (18 يوم)', sp.bd===180000&&sp.days===20, JSON.stringify(sp));
  t('أول فتحة: نقطة واتعلّم نفس النسبة (20%)', A.revPts.length===1&&A.revPts[0].d==='2026-10-21'&&near(run("saveRateOn("+fd+",'2026-10-22')"),20), run("saveRateOn("+fd+",'2026-10-22')"));
  t('قبل المراجعة: النسبة المعلنة', run("saveRateOn("+fd+",'2026-10-20')")===20&&run("saveLearnedOn("+fd+",'2026-10-20')")===null);
  t('التذكير بقى كل 7 أيام', run("D.accounts.find(a=>a.id==='inv').revEvery")===7&&run("invRevDue(D.accounts.find(a=>a.id==='inv'))")===true);
  // مراجعة النهارده بنفس رقم البرنامج: النسبة مابتزيدش (من غير اليوم الناقص)
  const v0=run("invParts(D.accounts.find(a=>a.id==='inv')).funds[0].v");
  const rev=v=>run("app.go('assets');app.setAtab('inv');app.invGo('inv','rev');"+(v==null?"":"app.invSet('v_fd','"+v+"');")+"app.invSave();");
  rev(v0);
  t('مراجعة بنفس الرقم: النسبة فضلت 20%', near(run("saveRateOn("+fd+",today())"),20), run("saveRateOn("+fd+",today())"));
  // من غير ما يكتب رقم: مفيش نقطة جديدة
  const n1=run(fd+".revPts.length");rev(null);
  t('من غير ما تكتب الرقم: مابيتعلمش', run(fd+".revPts.length")===n1);
  // تحويل لسه ماتسجلش: الرقم أكبر بكتير → المدة دي مابتتحسبش
  const vt=run(fd+".revPts.slice(-1)[0].v"), k=1+0.2/365, V20=Math.round((vt*Math.pow(k,10)+5000*Math.pow(k,3))*100)/100;
  run(fd+".revPts.push({d:'2026-11-20',v:"+V20+"});save();");
  t('تحويل لسه ماتسجلش (النسبة برا 0–100%): المدة دي مابتتحسبش', near(run("saveRateOn("+fd+",'2026-11-21')"),run("saveRateOn("+fd+",today())"),0.001));
  run("D.txns.unshift({id:'d2',book:'me',kind:'transfer',amount:5000,account:'cib',to:'fd',date:'2026-11-15',note:''});stampQ();save();");
  t('سجّلته بتاريخه: المدة اتحسبت لوحدها والنسبة لسه 20%', near(run("saveRateOn("+fd+",'2026-11-21')"),20)&&run("saveLearnList("+fd+").length")===3, run("JSON.stringify(saveLearnList("+fd+"))"));
  t('التحويل الجديد مابيكسبش قبل يومين', run("saveEarnFlows("+fd+")['2026-11-17']")===5000&&run("saveEarnFlows("+fd+")['2026-11-15']")===undefined);
  run("D.txns=D.txns.filter(t=>t.id!=='d2');save();");
  t('مسحته: رجعت زي ما كانت', near(run("saveRateOn("+fd+",'2026-11-21')"),run("saveRateOn("+fd+",today())"),0.001));
  t('مكتوب «من مراجعاتك»', /من مراجعاتك/.test(run("wInv()")));
  // لو غيّرت النسبة بإيدك بعد المراجعة: بتاعتك اللي بتمشي
  run(fd+".saveRates.push({from:'2026-11-22',rate:18});");
  t('نسبة بإيدك بعد المراجعة بتغلب', run("saveRateOn("+fd+",'2026-11-23')")===18&&run("saveLearnedOn("+fd+",'2026-11-23')")===null);
  t('مرة واحدة بس', run("learnInit()")===false);
}
done();
