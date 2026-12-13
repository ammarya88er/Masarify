// تفاصيل الشهر في الرسم، الاختيار في كارت مصاريف الأصل، البنزين باللترات × سعر النهارده، والبنزين والصيانة مصاريف
const {boot,seed,t,done,r2}=require('./harness');
const NOW=Date.UTC(2026,10,10,9);   // 10 نوفمبر
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const sal=(d,id)=>({id:id||'s'+d,book:'me',kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:d,note:'مرتب'});
const fuel=(d,a,o)=>Object.assign({id:'f'+d,book:'me',kind:'expense',cat:'fuel',veh:'v1',amount:a,account:'cash',date:d,note:''},o||{});
const per=(run,d)=>{const M=JSON.parse(run("JSON.stringify(astChart())"));return M&&M.find(p=>d>=p.from&&d<=p.to);};
const grpOf=G=>Object.values(G||{}).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v));
/* الإعدادات هنا بالتقويم: كل عمود شهر (المفتاح أول يوم فيه) */
const TM=(run,d)=>{const p=per(run,d);return {p,a:grpOf(p.A),l:grpOf(p.L)};};
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();save();`);

{ // البنزين: التفويلة اللي فيها لترات بسعر اللتر النهارده
  const tx=[sal('2026-10-20'),fuel('2026-10-16',100,{liters:4,fuelType:'92'}),fuel('2026-10-26',100,{liters:4,fuelType:'92'}),fuel('2026-11-05',100,{liters:4,fuelType:'92'})];
  const {run}=boot(seed({salDay:27,txns:tx}),NOW);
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
  const {run,V}=boot(seed({salDay:27,txns:tx}),NOW);
  const C=JSON.parse(run("JSON.stringify(liabInfo())"));
  t('البنزين الجاي مش في الالتزامات الجاية', C.fuel===200&&C.liab===r2(C.items+C.card), JSON.stringify(C));
  const pv=JSON.parse(run("JSON.stringify(partsView())"));
  t('بيتحجز من المصاريف', pv.fuel===200&&pv.e===r2(pv.P.e-pv.stmtE-pv.oth-pv.fuel-pv.over), JSON.stringify(pv));
  run("app.go('assets');");const sv=strip(V());
  t('في «فلوسك الفترة دي»: «بنزين جاي قبل المرتب»', /بنزين جاي قبل المرتب تقريبًا · تفويلتين بحوالي 100 200/.test(sv), sv.slice(sv.indexOf('محجوز منها'),sv.indexOf('محجوز منها')+300));
  t('«التزاماتك» مفيهاش البنزين والصيانة', run("liabRows().rows.some(r=>r.k==='veh'||/البنزين/.test(r.nm))")===false&&sv.indexOf('البنزين والصيانة')<0);
  const l0=run("partsCalc().l");
  add(run,fuel('2026-11-10',150));add(run,{id:'rp',book:'me',kind:'expense',cat:'repair',veh:'v1',amount:300,account:'cash',date:'2026-11-10',note:''});
  t('تفويلة وصيانة بعد البداية: الالتزامات زي ما هي', run("partsCalc().l")===l0);
  t('مش في التزامات الرسم كمان', !per(run,'2026-11-10')||per(run,'2026-11-10').lv===0);
}
{ // كارت مصاريف الأصل: «بتتخصم من» بتتغير، واختيارك بيغلب التصنيف
  const s=seed({salDay:27,txns:[sal('2026-10-20')]});s.massets=[{id:'m1',name:'شقة',value:1000,since:'2026-10-01'}];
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
    {id:'b4',book:'me',kind:'expense',cat:'fees',amount:5,account:'card',date:'2026-10-21',note:'رسوم',feeOf:'b3'},
    {id:'n1',book:'me',kind:'expense',cat:'other',amount:10,account:'cash',date:'2026-11-02',note:'حاجة'}];
  const {run,V}=boot(seed({salDay:27,txns:tx}),NOW);
  const T=TM(run,'2026-10-15');
  t('العائد: كل شهادة لوحدها، والخسارة على حسابها', T.a.length===3&&T.a[0].nm==='شهادة 2'&&T.a[0].v===150&&T.a.some(g=>g.v===-20), JSON.stringify(T.a));
  const k=T.l.find(g=>g.nm==='كهربا');
  t('الالتزامات: الكهربا مرتين في سطر واحد بالترتيب', k&&k.v===200&&k.L.length===2&&k.L[0].d==='2026-10-03', JSON.stringify(T.l));
  t('رسوم في نفس اليوم: مرة واحدة مع عمليتها', T.l.find(g=>g.nm==='مية').L.length===1&&T.l.find(g=>g.nm==='مية').v===65, JSON.stringify(T.l));
  t('المجموع = عمود الشهر', r2(T.l.reduce((x,g)=>x+g.v,0))===T.p.lv&&r2(T.a.reduce((x,g)=>x+g.v,0))===T.p.a);
  run("app.go('assets');app.achSel('2026-10-01');");let v=V(), sv=strip(v);
  t('الالتزامات مقفولة في الأول', sv.indexOf('كهربا')<0);
  run("app.aTog('ac:2026-10-01:L');");v=V();sv=strip(v);
  t('تحت الرسم: الشهادات والكهربا «مرتين»', sv.indexOf('شهادة 2')>-1&&/كهربا مرتين 200/.test(sv), sv.slice(sv.indexOf('أكتوبر 2026')));
  t('اللي مرة واحدة بيقول هو إيه وتاريخه وفين نزل', /مية ومعاه رسوم · نزل على الكارت 21 أكتوبر 65/.test(sv), sv.slice(sv.indexOf('مية')-5,sv.indexOf('مية')+80));
  t('الخسارة بالأحمر', /color:var\(--clay\)">-?−?20/.test(v));
  const key="ac:2026-10-01:l:"+k.k;
  t('مقفول في الأول', v.indexOf('ach-d')<0);
  run(`app.aTog('${key}');`);sv=strip(V());
  t('فتحته: كل مرة بتاريخها', /دفعت 3 أكتوبر 120/.test(sv)&&/دفعت 18 أكتوبر 80/.test(sv)&&run("achM")==='2026-10-01');
  run("app.achSel('2026-11-01');");t('شهر تاني: مفيش تفاصيل مفتوحة', V().indexOf('ach-d')<0);
}
{ // تفاصيل الشهر: دفعتين منفصلتين في نفس اليوم = مرتين، والمرتجع «مرتجع»، وشهادتين بنفس الاسم كل واحدة لوحدها
  const tx=[sal('2026-10-20'),
    {id:'b1',book:'me',kind:'expense',cat:'bills',amount:40,account:'card',date:'2026-10-11',note:'نت'},
    {id:'b2',book:'me',kind:'expense',cat:'bills',amount:40,account:'card',date:'2026-10-11',note:'نت'},
    {id:'b3',book:'me',kind:'expense',cat:'bills',amount:90,account:'card',date:'2026-10-13',note:'مية'},
    {id:'r3',book:'me',kind:'expense',cat:'bills',amount:-30,account:'card',date:'2026-10-17',note:'مية',refundOf:'b3'},
    {id:'c1',book:'me',kind:'income',icat:'certint',amount:100,account:'cib',date:'2026-10-07',note:'شهادة — عائد'},
    {id:'c2',book:'me',kind:'income',icat:'certint',amount:100,account:'cib',date:'2026-10-07',note:'شهادة — عائد'}];
  const s=seed({salDay:27,txns:tx});
  s.certs=[{id:'k1',name:'شهادة',amount:5000,monthly:100,account:'cib',payments:[{t:'c1',d:'2026-10-07'}]},
    {id:'k2',name:'شهادة',amount:5000,monthly:100,account:'cib',payments:[{t:'c2',d:'2026-10-07'}]}];
  const {run,V}=boot(s,NOW);
  const T=TM(run,'2026-10-15');
  const n=T.l.find(g=>g.nm==='نت');
  t('دفعتين نت في نفس اليوم: مرتين', n&&n.L.length===2&&n.v===80, JSON.stringify(T.l));
  t('شهادتين بنفس الاسم: كل واحدة في سطرها', T.a.length===2&&T.a.every(g=>g.v===100), JSON.stringify(T.a));
  const m=T.l.find(g=>g.nm==='مية');
  run("app.go('assets');app.achSel('2026-10-01');app.aTog('ac:2026-10-01:L');app.aTog('ac:2026-10-01:l:"+m.k+"');");
  const sv=strip(V());
  t('المرتجع: «مرتجع» بتاريخه مش «نزل على الكارت»', /مرتجع · 17 أكتوبر/.test(sv)&&/نزل على الكارت 13 أكتوبر 90/.test(sv), sv.slice(sv.indexOf('مية')));
}
{ // بداية اتحسبت قبل كده (v:2) والبنزين كان جوه l0: بتتعاد مرة واحدة من غير البنزين، والـ sync بياخد الأحدث
  const tx=[Object.assign(sal('2026-10-20'),{_q:1}),Object.assign(fuel('2026-10-16',100),{_q:2}),Object.assign(fuel('2026-10-26',100),{_q:3}),Object.assign(fuel('2026-11-05',100),{_q:4})];
  const old={start:'2026-11-09',q:4,a0:0,l0:900,m0:15000,v:2};
  const {run}=boot(seed({salDay:27,txns:tx,_qmax:4,psplit:old}),NOW);
  t('اتعادت: l0 من غير البنزين', run("D.psplit.v")===4&&run("D.psplit.l0")===run("liabComing()")&&run("liabInfo().fuel")>0, run("JSON.stringify(D.psplit)"));
  const m=JSON.parse(run(`JSON.stringify(syncMerge(null,JSON.parse(JSON.stringify(D)),Object.assign(JSON.parse(JSON.stringify(D)),{psplit:${JSON.stringify(old)}})).psplit)`));
  const m2=JSON.parse(run(`JSON.stringify(syncMerge(null,Object.assign(JSON.parse(JSON.stringify(D)),{psplit:${JSON.stringify(old)}}),JSON.parse(JSON.stringify(D))).psplit)`));
  t('الـ sync: الأحدث بتغلب v:2 من الناحيتين', m.v===4&&m2.v===4, JSON.stringify([m,m2]));
}
{ // مصروف أصل اتسجل قبل الاختيار (فواتير من غير lia/nolia): فتحه وحفظه من غير تغيير مابيغيّرش رقم
  const s=seed({salDay:27,txns:[sal('2026-10-20'),{id:'x1',op:'o1',book:'me',kind:'expense',cat:'bills',amount:70,account:'cash',date:'2026-11-02',note:'',mas:'m1'}]});
  s.massets=[{id:'m1',name:'شقة',value:1000,since:'2026-10-01'}];
  s.ops={o1:{f:'entry',v:2,d:{kind:'expense',cat:'bills',amount:'70',account:'cash',date:'2026-11-02',mas:'m1',masWas:true,hasFee:false,extra:false}}};
  const {run}=boot(s,NOW);
  const b=run("liabOf(D.txns.find(x=>x.id==='x1'))");
  run("openOp('o1');");
  t('بيفتح على الالتزامات (زي ما كان بيتحسب)', run("draft.masLia")===true&&b===70);
  run("app['saveEntry']();");
  t('من غير تغيير: لسه التزام', run("liabOf(D.txns.find(x=>x.op==='o1'))")===70, run("JSON.stringify(D.txns.find(x=>x.op==='o1'))"));
}
{ // سداد كارت غطّى بنزين: من المصاريف مش الالتزامات
  const tx=[Object.assign(sal('2026-10-20'),{_q:1}),Object.assign(fuel('2026-11-02',200,{account:'card'}),{_q:2})];
  const {run}=boot(seed({salDay:27,txns:tx,_qmax:2,psplit:{start:'2026-11-01',q:1,a0:0,l0:0,m0:15000,v:4}}),NOW);
  const l0=run("partsCalc().l");
  run("D.txns.unshift({id:'k1',book:'me',kind:'transfer',amount:200,account:'cib',to:'card',date:'2026-11-09',note:'سداد'});stampQ();");
  t('سداد البنزين: الالتزامات زي ما هي', run("partsCalc().l")===l0&&run("cardFifo().paid['k1']||0")===0);
}
{ // مصروف أصل من المصاريف بجزء من حساب تاني: الجزء كمان مش التزام، والمسح والتراجع بيرجّعوا كل حاجة
  const s=seed({salDay:27,txns:[sal('2026-10-20')]});s.massets=[{id:'m1',name:'شقة',value:1000,since:'2026-10-01'}];
  const {run}=boot(s,NOW);
  run("app.go('assets');app.setAtab('mas:m1');app.masGo('exp');app.masXPick('from','exp');app.masExpGo();app.setAccount('card');app.setCat('bills');app.setArr(false);app.setExtra(true);app.dset('amount','500');app.partOn('entry');app.partSetAmt('entry','100');app['saveEntry']();");
  const pt=JSON.parse(run("JSON.stringify(D.txns.find(x=>x.partOf))"));
  t('الجزء التاني عليه nolia ومش التزام', pt&&pt.nolia===true&&run(`liabOf(D.txns.find(x=>x.id==='${pt.id}'))`)===0, JSON.stringify(pt));
  const b=run("JSON.stringify(D.txns)");
  run(`app.delTxn({stopPropagation(){}},'${pt.partOf}');`);
  t('اتمسح', !run(`!!D.txns.find(x=>x.id==='${pt.partOf}')`));
  run("app.undoLast();");
  t('التراجع بيرجّعه زي ما كان', run("JSON.stringify(D.txns)")===b);
}
done();
