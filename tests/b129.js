// تفاصيل الشهر في الرسم، الاختيار في كارت مصاريف الأصل، البنزين باللترات × سعر النهارده، والبنزين والصيانة مصاريف
const {boot,seed,t,done,r2}=require('./harness');
const NOW=Date.UTC(2026,10,10,9);   // 10 نوفمبر
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const sal=(d,id)=>({id:id||'s'+d,book:'me',kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:d,note:'مرتب'});
const fuel=(d,a,o)=>Object.assign({id:'f'+d,book:'me',kind:'expense',cat:'fuel',veh:'v1',amount:a,account:'cash',date:d,note:''},o||{});
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();save();`);

{ // البنزين: التفويلة اللي فيها لترات بسعر اللتر النهارده
  const tx=[sal('2026-10-20'),fuel('2026-10-16',100,{liters:4,fuelType:'92'}),fuel('2026-10-26',100,{liters:4,fuelType:'92'}),fuel('2026-11-05',100,{liters:4,fuelType:'92'})];
  const {run}=boot(seed({salDay:25,txns:tx}),NOW);
  run("D.p92=0;save();");
  t('من غير سعر في الإعدادات: بالفلوس زي الأول', run("fuelPlan('2026-11-25').amt")===200);
  run("D.p92=30;save();");
  const f=JSON.parse(run("JSON.stringify(fuelPlan('2026-11-25'))"));
  t('بسعر النهارده: 4 لتر × 30 = 120 للتفويلة، تفويلتين', f.avg===120&&f.amt===240, JSON.stringify(f));
  run("D.txns.forEach(x=>{if(x.cat==='fuel')x.litersEst=true;});save();");
  t('اللترات التقريبية مابتتحسبش بالسعر', run("fuelPlan('2026-11-25').amt")===200);
}
{ // البنزين والصيانة مصاريف: مش في الالتزامات، والبنزين الجاي بيتحجز من المصاريف
  const tx=[sal('2026-10-20'),fuel('2026-10-16',100),fuel('2026-10-26',100),fuel('2026-11-05',100)];
  const {run,V}=boot(seed({salDay:25,txns:tx}),NOW);
  const C=JSON.parse(run("JSON.stringify(liabInfo())"));
  t('البنزين الجاي مش في الالتزامات الجاية', C.fuel===200&&C.liab===r2(C.items+C.card), JSON.stringify(C));
  const pv=JSON.parse(run("JSON.stringify(partsView())"));
  t('بيتحجز من المصاريف', pv.fuel===200&&pv.e===r2(pv.P.e-pv.stmtE-pv.oth-pv.fuel-pv.over), JSON.stringify(pv));
  run("app.go('assets');");const sv=strip(V());
  t('في «فلوسك الفترة دي»: «بنزين جاي قبل المرتب»', sv.indexOf('بنزين جاي قبل المرتب')>-1&&sv.indexOf('من المصاريف')>-1);
  t('«التزاماتك» مفيهاش البنزين والصيانة', run("liabRows().rows.some(r=>r.k==='veh'||/البنزين/.test(r.nm))")===false&&sv.indexOf('البنزين والصيانة')<0);
  const l0=run("partsCalc().l");
  add(run,fuel('2026-11-10',150));add(run,{id:'rp',book:'me',kind:'expense',cat:'repair',veh:'v1',amount:300,account:'cash',date:'2026-11-10',note:''});
  t('تفويلة وصيانة بعد البداية: الالتزامات زي ما هي', run("partsCalc().l")===l0);
  t('مش في الرسم كمان', run("!astChart()||astChart().find(x=>x.m==='2026-11').l===0")===true);
}
{ // كارت مصاريف الأصل: «بتتخصم من» بتتغير، واختيارك بيغلب التصنيف
  const s=seed({salDay:25,txns:[sal('2026-10-20')]});s.massets=[{id:'m1',name:'شقة',value:1000,since:'2026-10-01'}];
  const {run,V}=boot(s,NOW);
  run("app.go('assets');app.setAtab('mas:m1');app.masGo('exp');app.masXPick('from','exp');app.masExpGo();app.setAccount('cash');app.setCat('bills');");
  let sv=strip(V());
  t('الكارت فيه «بتتخصم من» والمصاريف مختارة', sv.indexOf('بتتخصم من')>-1&&V().indexOf("app.masLiaSet('exp')")>-1);
  t('فواتير + المصاريف: سطر بيوضح', sv.indexOf('عادةً بيحسبه التزام')>-1);
  run("app.setExtra(false);app.dset('amount','70');app['saveEntry']();");
  const e1=JSON.parse(run("JSON.stringify(D.txns.find(x=>x.mas&&x.amount===70))"));
  t('اتسجل من المصاريف: مش التزام رغم إنه فواتير', e1.nolia===true&&!e1.lia&&run(`liabOf(D.txns.find(x=>x.id==='${e1.id}'))`)===0, JSON.stringify(e1));
  run(`openOp('${e1.op}');`);
  t('التعديل بيفتح على المصاريف', !run("draft.masLia")&&V().indexOf('chip sm on" onclick="app.shutRow(\'maslia\');app.masLiaSet(\'exp\')')>-1);
  run("app.masLiaSet('liab');");
  t('غيّرت للالتزامات: السطر التوضيحي اختفى', strip(V()).indexOf('عادةً بيحسبه التزام')<0);
  run("app['saveEntry']();");
  const e2=JSON.parse(run(`JSON.stringify(D.txns.find(x=>x.op==='${e1.op}'))`));
  t('بقى التزام', e2.lia===true&&!e2.nolia&&run(`liabOf(D.txns.find(x=>x.op==='${e1.op}'))`)===70, JSON.stringify(e2));
  run(`openOp('${e1.op}');app.masUnlink();app['saveEntry']();`);
  const e3=JSON.parse(run(`JSON.stringify(D.txns.find(x=>x.op==='${e1.op}'))`));
  t('شلت الأصل: رجع على تصنيفه (فواتير = التزام)', !e3.mas&&!e3.lia&&!e3.nolia&&run(`liabOf(D.txns.find(x=>x.op==='${e1.op}'))`)===70);
}
{ // تفاصيل الشهر في الرسم
  const tx=[sal('2026-10-20'),
    {id:'c1',book:'me',kind:'income',icat:'certint',amount:100,account:'cib',date:'2026-10-07',note:'شهادة 1 — عائد'},
    {id:'c2',book:'me',kind:'income',icat:'certint',amount:150,account:'cib',date:'2026-10-07',note:'شهادة 2 — عائد'},
    {id:'y1',book:'me',kind:'yield',amount:-20,account:'cib',date:'2026-10-30',note:'خسارة'},
    {id:'b1',book:'me',kind:'expense',cat:'bills',amount:120,account:'cash',date:'2026-10-03',note:'كهربا'},
    {id:'b2',book:'me',kind:'expense',cat:'bills',amount:80,account:'cash',date:'2026-10-18',note:'كهربا'},
    {id:'b3',book:'me',kind:'expense',cat:'bills',amount:60,account:'card',date:'2026-10-21',note:'مية'},
    {id:'b4',book:'me',kind:'expense',cat:'fees',amount:5,account:'card',date:'2026-10-21',note:'رسوم',feeOf:'b3'}];
  const {run,V}=boot(seed({salDay:25,txns:tx}),NOW);
  const T=JSON.parse(run("JSON.stringify(astMonth('2026-10'))"));
  t('العائد: كل شهادة لوحدها، والخسارة على حسابها', T.a.length===3&&T.a[0].nm==='شهادة 2'&&T.a[0].v===150&&T.a.some(g=>g.v===-20), JSON.stringify(T.a));
  const k=T.l.find(g=>g.nm==='كهربا');
  t('الالتزامات: الكهربا مرتين في سطر واحد بالترتيب', k&&k.v===200&&k.L.length===2&&k.L[0].d==='2026-10-03', JSON.stringify(T.l));
  t('رسوم في نفس اليوم: مرة واحدة مع عمليتها', T.l.find(g=>g.nm==='مية').L.length===1&&T.l.find(g=>g.nm==='مية').v===65, JSON.stringify(T.l));
  t('المجموع = عمود الشهر', r2(T.l.reduce((x,g)=>x+g.v,0))===run("astChart().find(x=>x.m==='2026-10').l")&&r2(T.a.reduce((x,g)=>x+g.v,0))===run("astChart().find(x=>x.m==='2026-10').a"));
  run("app.go('assets');app.achSel('2026-10');");let v=V(), sv=strip(v);
  t('تحت الرسم: الشهادات والكهربا «مرتين»', sv.indexOf('شهادة 2')>-1&&/كهربا مرتين 200/.test(sv), sv.slice(sv.indexOf('أكتوبر 2026 دخل')));
  t('اللي مرة واحدة بيقول تاريخه وفين نزل', /مية نزل على الكارت 21 أكتوبر 65/.test(sv));
  t('الخسارة بالأحمر', /color:var\(--clay\)">-?−?20/.test(v));
  const key="ac:2026-10:l:"+k.k;
  t('مقفول في الأول', v.indexOf('ach-d')<0);
  run(`app.aTog('${key}');`);sv=strip(V());
  t('فتحته: كل مرة بتاريخها', /دفعت 3 أكتوبر 120/.test(sv)&&/دفعت 18 أكتوبر 80/.test(sv)&&run("achM")==='2026-10');
  run("app.achSel('2026-09');");t('شهر تاني: مفيش تفاصيل مفتوحة', V().indexOf('ach-d')<0);
}
done();
