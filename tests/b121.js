// تقسيم الدخل: الأصول / الالتزامات / المصاريف — البداية، التلت، الكارت، التحويل للأصول، السؤال في الفورم، البحث بالمبلغ
const {boot,seed,t,done,r2}=require('./harness');
const inv={id:'inv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0};
const S=o=>{const s=seed(o);s.accounts.push(Object.assign({},inv));return s;};
const P=run=>JSON.parse(run("JSON.stringify(partsCalc())"));
const sum=p=>r2(p.a+p.l+p.e);
const tx=(o)=>Object.assign({book:'me',kind:'expense',account:'cash',date:'2026-09-26',note:''},o);
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();`);

{ // البداية: أول فتحة بتسجل يوم البداية، والمرتب بس اللي بيتقسم لوحده
  const {run}=boot(S());
  const ps=JSON.parse(run("JSON.stringify(D.psplit)"));
  t('البداية النهارده', ps&&ps.start==='2026-09-25');
  t('المرتب بيتقسم، والباقي لأ', run("icatSplits('salary')")===true&&run("icatSplits('diff')")===false);
  const p=P(run);
  t('من غير حاجة جاية: كله مصاريف', p.a===0&&p.l===0&&p.e===p.liquid&&p.liquid===15000, JSON.stringify(p));
}
{ // الفلوس اللي معاك قبل البداية: عائد الشهادات اللي ماتحولش أصول، والالتزامات الجاية التزامات
  const s=S({txns:[{id:'c1',book:'me',kind:'income',icat:'certint',amount:300,account:'cib',date:'2026-09-20',note:'عائد'}],
    lines:[]});
  const {run}=boot(s);
  const ps=JSON.parse(run("JSON.stringify(D.psplit)"));
  t('عائد الشهادات اللي ماتحولش بيبدأ في الأصول', ps.a0===300, JSON.stringify(ps));
  const p=P(run);t('المجموع = فلوسك', sum(p)===p.liquid&&p.a===300);
}
{ // المرتب «تقسيم عادي»: التلت للأصول متقرّب لفوق، والباقي بالنص
  const {run}=boot(S());
  const L0=P(run).liquid;
  add(run,tx({id:'s1',kind:'income',salary:true,amount:1000,account:'cib',spl:'n'}));
  let p=P(run);
  t('الأصول 334 (لفوق)', p.a===334, JSON.stringify(p));
  t('الالتزامات 333', p.l===333);
  t('المصاريف زادت 333 والمجموع = فلوسك', r2(p.e-L0)===333&&sum(p)===p.liquid);
  add(run,tx({id:'s2',kind:'income',icat:'k1',amount:500,account:'cash',spl:'save'}));
  p=P(run);t('«كله للادخار»: كله أصول', p.a===834);
  add(run,tx({id:'s3',kind:'income',icat:'diff',amount:40,account:'cash'}));
  p=P(run);t('دخل مابيتقسمش: مصاريف', p.a===834&&p.l===333&&sum(p)===p.liquid);
  add(run,tx({id:'s4',kind:'income',icat:'certint',amount:100,account:'cib'}));
  p=P(run);t('عائد الشهادات: أصول', p.a===934);
  add(run,tx({id:'s5',kind:'income',salary:true,amount:900,account:'cib',spl:'n',date:'2026-09-20'}));
  p=P(run);t('دخل اتسجل بعد البداية بتاريخ قبلها: بيتقسم', p.a===1234);
  run("D.txns.find(x=>x.id==='s5')._q=0;");
  p=P(run);t('دخل كان متسجل قبل البداية مالوش دعوة', p.a===934);
  add(run,tx({id:'s6',kind:'income',salary:true,amount:600,account:'cib',fromOffice:true,spl:'n'}));
  p=P(run);t('فلوس من الدفتر التاني مابتتقسمش', p.a===934);
}
{ // التحويل للأصول بيقلل «لسه ماتحولش»، والزيادة من المصاريف، والفرق الصغير بيتقفل
  const {run}=boot(S());
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  add(run,tx({id:'x1',kind:'transfer',amount:995,account:'cib',to:'inv',date:'2026-09-27'}));
  let p=P(run);t('فاضل 5 (أقل من 10): اتقفلت', p.a===0, JSON.stringify(p));
  t('المجموع = فلوسك', sum(p)===p.liquid);
  run("D.psplitTol=0;");p=P(run);t('من غير حد: فاضل 5', p.a===5);
  add(run,tx({id:'x2',kind:'transfer',amount:2000,account:'cib',to:'inv',date:'2026-09-28'}));
  p=P(run);t('حوّلت أكتر من المطلوب: الأصول صفر والزيادة من المصاريف', p.a===0&&sum(p)===p.liquid);
  add(run,tx({id:'x3',kind:'transfer',amount:500,account:'inv',to:'cib',date:'2026-09-29'}));
  p=P(run);t('سحبت من الأصول: للمصاريف، وبيتعلم', p.a===0&&p.back.length===1&&sum(p)===p.liquid);
}
{ // الالتزامات: مصروف التزام بيقللها، والزيادة من المصاريف، والمرتجع بيرجعلها
  const {run}=boot(S());
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  add(run,tx({id:'f1',cat:'fuel',amount:200}));
  let p=P(run);t('بنزين من الكاش: مصاريف، الالتزامات زي ما هي', p.l===1000, JSON.stringify(p));
  add(run,tx({id:'f2',cat:'repair',veh:'v1',amount:200}));
  p=P(run);t('صيانة المركبة: مصاريف', p.l===1000);
  add(run,tx({id:'b0',cat:'bills',amount:200,account:'cib'}));
  add(run,tx({id:'b1',cat:'bills',amount:100,account:'cib'}));
  p=P(run);t('فاتورة: التزامات 700', p.l===700);
  add(run,tx({id:'o1',cat:'other',amount:250}));
  p=P(run);t('مصروف عادي: الالتزامات زي ما هي', p.l===700);
  add(run,tx({id:'b2',cat:'bills',amount:900,account:'cib'}));
  p=P(run);t('الالتزامات مابتنزلش عن صفر', p.l===0&&sum(p)===p.liquid);
  add(run,tx({id:'r1',cat:'bills',amount:-50,account:'cib',refundOf:'b2'}));
  p=P(run);t('مرتجع التزام بيرجعلها', p.l===50);
  add(run,tx({id:'m1',items:[{name:'كهربا',amount:60,cat:'bills'},{name:'عيش',amount:40,cat:'grocery'}],amount:100,cat:'bills'}));
  t('فاتورة فيها التزام: نصيبه بس (60 من 100)', run("liabOf(D.txns.find(x=>x.id==='m1'))")===60);
}
{ // الكارت: الشرا مابيخصمش من حاجة، والسداد بيتقسم باللي غطاه (الأقدم الأول)
  const {run}=boot(S());
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  add(run,tx({id:'k1',cat:'subs',amount:300,account:'card',date:'2026-09-26'}));
  add(run,tx({id:'k2',cat:'other',amount:400,account:'card',date:'2026-09-27'}));
  add(run,tx({id:'k3',cat:'bills',amount:100,account:'card',date:'2026-09-28'}));
  let p=P(run);t('شرا بالكارت: مفيش جزء اتخصم', p.l===1000);
  add(run,tx({id:'p1',kind:'transfer',amount:500,account:'cib',to:'card',date:'2026-10-01'}));
  p=P(run);t('سداد 500: غطى الاشتراك (300) وجزء من العادي — التزامات 700', p.l===700, JSON.stringify(p));
  add(run,tx({id:'p2',kind:'transfer',amount:300,account:'cib',to:'card',date:'2026-10-02'}));
  p=P(run);t('سداد 300: الباقي من العادي (200) والفاتورة (100) — التزامات 600', p.l===600, JSON.stringify(p));
  t('المجموع = فلوسك', sum(p)===p.liquid);
}
{ // الجمعية وسداد السلفة التزامات، وشراء شهادة أصول
  const {run}=boot(S());
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  add(run,tx({id:'g1',kind:'settle',dir:'out',gam:'gx',amount:200}));
  add(run,tx({id:'d1',kind:'settle',dir:'out',debtPay:true,from:'س',amount:100}));
  add(run,tx({id:'c1',kind:'settle',dir:'out',certBuy:'cx',amount:600,account:'cib'}));
  const p=P(run);t('جمعية وسداد: التزامات 700، شهادة: أصول 400', p.l===700&&p.a===400, JSON.stringify(p));
}
{ // السؤال في الفورم: لازم يتجاوب، وبيتحفظ، والتعديل بيفتحه على اختياره
  const {run,V}=boot(S());
  run("app.go('add');app.setKind('income');app.setAccount('cib');app.dset('amount','1200');app.setIcat('salary');");
  t('«بيتقسم إزاي؟» ظاهر ومن غير اختيار', /بيتقسم إزاي/.test(V())&&run("draft.spl")===undefined&&run("entryOk()")===false);
  run("app.setSpl('save');app['saveEntry']();");
  const id=run("D.txns[0].id");
  t('اتحفظ «كله للادخار»', run("D.txns[0].spl")==='save'&&P(run).a===1200);
  run(`app.startTxnEdit({stopPropagation(){}},'${id}')`);
  t('التعديل فاتح على اختياره', run("draft.spl")==='save'&&run("entryOk()")===true);
  run("app.setSpl('n');app['saveEntry']();");
  t('غيّرته لعادي', run("D.txns.find(x=>x.salary).spl")==='n'&&P(run).a===400);
  run("app.go('add');app.setKind('income');app.setAccount('cash');app.dset('amount','50');app.setIcat('diff');");
  t('نوع مابيتقسمش: مفيش سؤال', !/بيتقسم إزاي/.test(V())&&run("entryOk()")===true);
  run("app.setLoan('loan');");
  t('سلفة: مفيش سؤال', !/بيتقسم إزاي/.test(V()));
}
{ // الإعدادات: نوع الدخل بيتقسم ولا لأ
  const {run,V}=boot(S());
  run("app.go('settings');app.openSet('month');app.msSplit('diff');");
  t('لسه مادوستش «احفظ»: زي ما هو', run("icatSplits('diff')")===false);
  run("app.msSave();");
  t('«فرق فلوس» بقى بيتقسم', run("icatSplits('diff')")===true);
  run("app.openSet('month');app.msSplit('diff');app.msSave();");
  t('ورجع', run("icatSplits('diff')")===false);
}
{ // التعديل الصغير لدخل (بيعة اتحصلت): بيسأل لو النوع بيتقسم
  const s=S({sales:[{id:'sl1',what:'حاجة',who:'س',amount:500,date:'2026-09-25'}]});
  const {run}=boot(s);
  run("D.icats.find(c=>c.id==='sale').split=true;");
  add(run,tx({id:'i9',kind:'income',icat:'sale',saleOf:'sl1',amount:500,account:'cash',note:'بيع — حاجة',from:'س'}));
  run("app.startTxnEdit({stopPropagation(){}},'i9')");
  const small=run("!!eTxn");
  if(small){run("app.saveTxnEdit('i9')");
    t('من غير اختيار: مااتحفظش', run("D.txns.find(x=>x.id==='i9').spl")===undefined&&run("!!eTxn"));
    run("app.eTxnPick('spl','save');app.saveTxnEdit('i9')");
    t('اختار: اتحفظ', run("D.txns.find(x=>x.id==='i9').spl")==='save');}
  else t('التعديل اتفتح', run("!!editOp"));
}
{ // البيعة: لو استلمت حاجة ونوعها بيتقسم، بيسأل
  const {run,V}=boot(S());
  run("D.icats.find(c=>c.id==='sale').split=true;");
  run("app.go('add');app.setKind('income');app.setLoan('sale');app.dset('saleWhat','حاجة');app.dset('from','س');app.dset('amount','800');app.setSaleGot(true);app.dset('saleGotAmt','300');app.setAccount('cash');");
  t('البيعة بتسأل', /بيتقسم إزاي/.test(V())&&run("saleEntryOk()")===false);
  run("app.setSpl('n');app.saleEntrySave();");
  t('اتسجلت متقسمة', run("D.txns[0].spl")==='n'&&P(run).a===100);
}
{ // البحث بالمبلغ
  const s=S({txns:[tx({id:'a',amount:125.5,cat:'other',note:'حاجة',date:'2026-09-20'}),tx({id:'b',amount:1250,cat:'other',note:'تانية',date:'2026-09-20'}),
    tx({id:'c',amount:80,cat:'grocery',note:'فاتورة',date:'2026-09-20',items:[{name:'جبنة',amount:125,cat:'dairy'},{name:'عيش',amount:-45,cat:'grocery'}]})]});
  const {run}=boot(s);
  t('125 بيلاقي 125.50 والصنف اللي بـ125، مش 1250', run("amtHit('125',125.5)")&&run("amtHit('125',125)")&&!run("amtHit('125',1250)"));
  t('بالعلامة العشرية بالظبط', run("amtHit('125.5',125.5)")&&!run("amtHit('125.5',125)"));
  t('الكلام العادي مش مبلغ', !run("amtHit('جبنة',125)"));
  run("app.go('log');app.search('125');");
  const h=run("document.getElementById('loglist').innerHTML");
  t('السجل: لقى الاتنين ومالقاش 1250', /حاجة/.test(h)&&/فاتورة/.test(h)&&!/تانية/.test(h));
}
{ // تعديل من غير تغيير ومسح وتراجع: الأجزاء زي ما هي
  const {run}=boot(S());
  run("app.go('add');app.setKind('income');app.setAccount('cib');app.dset('amount','900');app.setIcat('salary');app.setSpl('n');app['saveEntry']();");
  const p0=JSON.stringify(P(run)), id=run("D.txns[0].id");
  run(`app.startTxnEdit({stopPropagation(){}},'${id}')`);run("app['saveEntry']();");
  t('تعديل من غير تغيير', JSON.stringify(P(run))===p0);
}
done();
