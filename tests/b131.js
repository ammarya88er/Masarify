// الدفعة A: تقريب التقسيم، الفاوتشرات مصروف، الرسوم في فترة عمليتها، قسط الكارت يوم كشفه، البنزين لأقرب 5،
// تاريخ عائد الشهادة في كشف البنك، اشتراك بتاع حد تاني، سداد السلفة مش من «مصاريفك»
const {boot,seed,t,done,r2}=require('./harness');
const inv={id:'inv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0};
const S=o=>{const s=seed(o);s.accounts.push(Object.assign({},inv));return s;};
const P=run=>JSON.parse(run("JSON.stringify(partsCalc())"));
const tx=(o)=>Object.assign({book:'me',kind:'expense',account:'cash',date:'2026-09-26',note:''},o);
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();`);
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');

{ // التقريب: الجديد (sr) الالتزامات والمصاريف التلت لتحت للجنيه والأصول الباقي، والقديم زي ما هو
  const {run}=boot(S());
  const L0=P(run).liquid;
  add(run,tx({id:'n1',kind:'income',salary:true,amount:1001,account:'cib',spl:'n',sr:1}));
  let p=P(run);
  t('جديد: 1,001 ← أصول 335 / التزامات 333 / مصاريف 333', p.a===335&&p.l===333&&r2(p.e-L0)===333, JSON.stringify(p));
  add(run,tx({id:'n2',kind:'income',salary:true,amount:10000,account:'cib',spl:'n',sr:1}));
  p=P(run);t('جديد: 10,000 ← 3,334 / 3,333 / 3,333', p.a===3669&&p.l===3666&&r2(p.e-L0)===3666, JSON.stringify(p));
}
{ const {run}=boot(S());
  add(run,tx({id:'o1',kind:'income',salary:true,amount:1001,account:'cib',spl:'n'}));
  const p=P(run);t('قديم (من غير sr): زي ما كان — أصول 334 والتزامات 333.50', p.a===334&&p.l===333.5, JSON.stringify(p));
}
{ // الفورم: الدخل الجديد عليه sr، والتعديل من غير تغيير مايغيرش حاجة
  const {run}=boot(S());
  run("app.go('add');app.setKind('income');app.setAccount('cib');app.dset('amount','1001');app.setIcat('salary');app.setSpl('n');app['saveEntry']();");
  const x=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.kind==='income'))"));
  t('الدخل الجديد من الفورم عليه التقريب الجديد', x.sr===1&&P(run).a===335, JSON.stringify(x));
  run(`app.startTxnEdit({stopPropagation(){}},'${x.id}')`);run("app['saveEntry']();");
  t('بعد التعديل من غير تغيير: لسه sr والأرقام زي ما هي', run("D.txns.find(t=>t.kind==='income').sr")===1&&P(run).a===335);
}
{ // دخل قديم اتعدل من الفورم: يفضل بحسبته القديمة
  const {run}=boot(S());
  add(run,tx({id:'o2',kind:'income',salary:true,amount:1001,account:'cib',spl:'n'}));
  const a0=P(run).a;
  run("app.startTxnEdit({stopPropagation(){}},'o2')");
  if(run("!!eTxn"))run("app.saveTxnEdit('o2')");else run("app['saveEntry']();");
  t('دخل قديم اتعدل من غير تغيير: الأصول زي ما هي ومفيش sr', P(run).a===a0&&run("D.txns.find(t=>t.kind==='income').sr")===undefined, P(run).a+' '+a0);
}
{ // البيعة: الدفعة الجديدة عليها sr
  const {run}=boot(S());
  run("D.icats.find(c=>c.id==='sale').split=true;");
  run("app.go('add');app.setKind('income');app.setLoan('sale');app.dset('saleWhat','حاجة');app.dset('from','س');app.dset('amount','800');app.setSaleGot(true);app.dset('saleGotAmt','301');app.setAccount('cash');app.setSpl('n');app.saleEntrySave();");
  t('دفعة البيعة عليها التقريب الجديد', run("D.txns.find(t=>t.saleOf).sr")===1&&P(run).a===101, JSON.stringify(P(run)));
}

// --- الفاوتشرات مصروف: نصيبك منها بس
const vS=()=>seed({monthMode:'',txns:[{id:'s',book:'me',kind:'income',amount:5000,account:'cib',date:'2026-11-03',salary:true},
  {id:'h',book:'me',kind:'expense',amount:150,account:'cash',date:'2026-11-07',merchant:'م',note:'م',cat:'grocery',voucher:{id:'v',amount:250},
   items:[{name:'رز',amount:200,cat:'grocery'},{name:'زيت',amount:100,cat:'bills'},{name:'شاي',amount:100,cat:'lentcat',who:'وليد'}]}]});
{ const {run,V,B}=boot(vS(),Date.UTC(2026,10,12,9));
  const m=JSON.parse(run("(()=>{const m=monthStats();return JSON.stringify({spent:m.spent,cats:Object.fromEntries(m.byCat)})})()"));
  t('مصاريفك = اللي طلع (150) + نصيبك من الفاوتشر (250 غطى حاجتك 300؟ لأ: 250) = 400', r2(m.spent)===400, JSON.stringify(m));
  t('التصنيفات بمبالغ الأصناف قبل الفاوتشر (رز 200، زيت 100)', r2(m.cats.grocery)===200&&r2(m.cats.bills)===100, JSON.stringify(m.cats));
  t('الكاش زي ما هو (اللي طلع بس)', B('me','cash')===4850);
  t('الالتزامات باللي اتدفع بس (الزيت بعد الفاوتشر)', run("liabOf(D.txns.find(x=>x.id==='h'))")===r2(150*(100-100*250/300)/(300-250+100)), run("liabOf(D.txns.find(x=>x.id==='h'))"));
  run("app.go('home');catsOpen=false;render();");
  t('الرئيسية: «مصاريفك 400» و«منها 250 غطّتها الفاوتشرات»', V().indexOf('<div>مصاريفك<b style="color:var(--clay)">400</b>')>-1&&V().indexOf('منها <span class="n">250</span> غطّتها الفاوتشرات')>-1);
  run("app.go('log');app.setF('month','2026-11');app.setF('dir','out');");
  t('السجل: «مصروف 400 · منه 250 غطّته الفاوتشرات»', strip(V()).indexOf('مصروف 400 · منه 250 غطّته الفاوتشرات')>-1, strip(V()).slice(0,120));
}
{ // فاوتشر أكبر من حاجتك: الزيادة على حاجة الناس مش من مصاريفك
  const s=vS();s.txns[1].voucher.amount=350;s.txns[1].amount=50;
  const {run,V}=boot(s,Date.UTC(2026,10,12,9));
  t('نصيبك 300 بس (والـ50 الباقيين على حاجة وليد)', r2(run("monthStats().spent"))===350, run("monthStats().spent"));
  run("app.go('month');");
  t('وسطر «من حاجة وليد — مش من مصاريفك»', V().indexOf('منها <span class="n">300</span> غطّتها الفاوتشرات')>-1&&V().indexOf('<span class="n">50</span> من حاجة <bdi>وليد</bdi> — مش من مصاريفك')>-1);
}
{ // دفع من حسابين بفاوتشر: الرقم والسطر زي بعض
  const {run}=boot(seed({monthMode:'',txns:[{id:'m',book:'me',kind:'expense',amount:80,account:'card',date:'2026-11-07',cat:'grocery',voucher:{id:'v',amount:20},op:'o1'},
    {id:'p',book:'me',kind:'expense',amount:20,account:'cash',date:'2026-11-07',cat:'grocery',partOf:'m',op:'o1'}]}),Date.UTC(2026,10,12,9));
  t('حسابين بفاوتشر: مصاريفك 120 (100 + 20)', r2(run("monthStats().spent"))===120, run("monthStats().spent"));
  t('ومنها 20 فاوتشرات', r2(run("vchSplit(D.txns).mine"))===20);
}

// --- الرسوم والتدبير في فترة عمليتهم (يوم الدفع)
{ const sal=d=>({id:'s'+d,book:'me',kind:'income',salary:true,amount:5000,account:'cib',date:d});
  const s=seed({monthMode:'',txns:[sal('2026-10-14'),sal('2026-11-14'),
    tx({id:'p1',amount:200,date:'2026-11-12',account:'card',cat:'subs',note:'اشتراك'}),
    tx({id:'f1',amount:6,date:'2026-11-15',account:'card',cat:'fees',arrFee:true,arrOf:'p1',note:'تدبير'}),
    tx({id:'b1',amount:300,date:'2026-11-13',account:'cib',cat:'other',note:'حاجة',op:'k'}),
    tx({id:'fb',amount:0.5,date:'2026-11-16',account:'cib',cat:'fees',feeOf:'b1',note:'رسوم'})],
    subs:[{id:'u1',name:'اشتراك',amount:200,cur:'EGP',cycle:'monthly',next:'2026-12-12',account:'card',cat:'subs',payments:[{d:'2026-11-12',t:'p1',feeTxn:'f1'}],dues:[]}]});
  const {run}=boot(s,Date.UTC(2026,10,20,9));
  run("month=salaryPeriods()[1].key;");
  const old=JSON.parse(run("JSON.stringify(monthStats().spent)")), cur=JSON.parse(run("month=salaryPeriods()[0].key;JSON.stringify(monthStats().spent)"));
  t('التدبير والرسوم اللي نزلوا بعد المرتب في فترة عمليتهم', r2(old)===506.5&&r2(cur)===0, old+' / '+cur);
  const sm=JSON.parse(run("JSON.stringify(periodSummary('2026-10-15','2026-11-14').spent)"));
  t('وملخص الشهر كمان', r2(sm)===506.5, sm);
  run("app.go('log');app.setF('month','2026-11');app.setF('dir','out');");
  t('السجل زي ما هو: الرسوم في يومها والشهر كله 506.50', strip(run("logList()")).indexOf('مصروف 506.50')>-1);
}

// --- قسط الكارت مصروف يوم ما بيتحسب في كشفه (bill)
{ const s=seed({monthMode:'',txns:[{id:'b',book:'me',kind:'expense',amount:1200,cat:'devices',account:'card',date:'2026-11-13',note:'ماوس',insBuy:'q'}],
    installments:[{id:'q',name:'ماوس',mode:'bank',src:'card',account:'card',principal:1200,rate:0,monthly:200,months:6,paid:0,intPosted:0,
      buyDate:'2026-11-13',firstKey:'2026-11',firstMonth:'2026-11',day:20,total:0,tail:0,payments:[]}]});
  const {run}=boot(s,Date.UTC(2026,11,10,9));
  const sh=JSON.parse(run("JSON.stringify(insShareTx(today()).map(x=>x.date))"));
  const sc=JSON.parse(run("JSON.stringify(insSchedule(D.installments[0]).slice(0,2).map(e=>e.bill))"));
  t('القسط بتاريخ يوم حسابه في الكشف (bill)', sh.length===1&&sh[0]===sc[0], JSON.stringify(sh)+' '+JSON.stringify(sc));
}

// --- البنزين: متوسط التفويلة لفوق لأقرب 5
{ const fuel=(d,a)=>({id:'f'+d,book:'me',kind:'expense',cat:'fuel',amount:a,account:'cash',date:d,note:''});
  const {run}=boot(seed({salDay:27,txns:[fuel('2026-10-16',97),fuel('2026-10-26',99),fuel('2026-11-05',100)]}),Date.UTC(2026,10,10,9));
  const f=JSON.parse(run("JSON.stringify(fuelPlan('2026-11-25'))"));
  t('متوسط 98.67 ← 100، تفويلتين = 200', f.avg===100&&f.amt===200, JSON.stringify(f));
}

// --- تاريخ عائد الشهادة في كشف البنك
{ const cert={id:'c1',name:'شهادة 1',amount:10000,monthly:150,start:'2026-08-11',day:11,account:'cib',bank:'cib',end:'2029-08-11',covered:'2026-10',payments:[]};
  const {run,V}=boot(seed({certs:[cert],_certp1:1}),Date.UTC(2026,10,12,9));
  run("app.go('assets');app.setAtab('certs');app.certPayOpen('c1');");
  t('«تاريخه في كشف البنك (اختياري)» في «نزل؟»', V().indexOf('تاريخه في كشف البنك (اختياري)')>-1);
  run("document.getElementById('cerd').value='2026-11-12';document.getElementById('cera').value='150';document.getElementById('cerbd').value='2026-11-15';app.confirmCertEarly('c1');");
  const x=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.note==='شهادة 1 — عائد'))"));
  t('اتسجل بتاريخ نزوله وتاريخ الكشف', x&&x.date==='2026-11-12'&&x.bkDate==='2026-11-15', JSON.stringify(x));
  run("app.go('log');render();");
  t('السجل: «في الكشف 15 نوفمبر»', strip(V()).indexOf('في الكشف 15 نوفمبر')>-1);
  run(`openTxn='${x.id}';app.startTxnEdit({stopPropagation(){}},'${x.id}');render();`);
  t('«عدّل» فيه تاريخ الكشف', run("!!eTxn")&&run("eTxn.bkDate")==='2026-11-15'&&V().indexOf('تاريخه في كشف البنك')>-1);
  run(`app.eTxnSet('bkDate','');app.saveTxnEdit('${x.id}')`);
  t('فضّيته: اتشال', run(`D.txns.find(t=>t.id==='${x.id}').bkDate`)===undefined);
  run(`app.startTxnEdit({stopPropagation(){}},'${x.id}');app.eTxnSet('bkDate','2026-11-12');app.saveTxnEdit('${x.id}')`);
  t('زي يوم نزوله: مالوش لازمة', run(`D.txns.find(t=>t.id==='${x.id}').bkDate`)===undefined);
  run(`app.startTxnEdit({stopPropagation(){}},'${x.id}')`);const pre=run("JSON.stringify(D.txns)");run(`app.saveTxnEdit('${x.id}')`);
  t('تعديل من غير تغيير مايغيرش حاجة', run("JSON.stringify(D.txns)")===pre);
}

// --- اشتراك بتاع حد تاني: الالتزام التدبير بس، ونصيبه مصاريف جاية لحد ما يدفعه
{ const sal={id:'s',book:'me',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-11-14'};
  const s=seed({txns:[sal],subs:[{id:'f',name:'Spotify',amount:79,cur:'EGP',cycle:'monthly',next:'2026-11-20',account:'card',cat:'subs',arr:true,owner:'other',ownerName:'وليد',payments:[],dues:[]},
    {id:'m',name:'نت',amount:300,cur:'EGP',cycle:'monthly',next:'2026-11-22',account:'cib',cat:'subs',payments:[],dues:[],people:[{name:'ياسر',amount:100}]}]});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run}=boot(s,Date.UTC(2026,10,16,9));
  const C=JSON.parse(run("JSON.stringify(spendCalc())"));
  const fl=C.C.filter(i=>i.k==='sub:f'), fo=C.C.filter(i=>i.oth);
  t('بتاع وليد: الالتزام التدبير بس (2.37)', fl.length===1&&fl[0].amt===2.37&&fl[0].liab===1&&fl[0].label==='Spotify (بتاع وليد) — تدبير', JSON.stringify(C.C));
  t('ونصيبه (79) مصاريف جاية', fo.length===1&&fo[0].amt===79&&!fo[0].liab);
  const ml=C.X.filter(i=>i.k==='sub:m'), mo=C.X.filter(i=>!i.liab&&/نت/.test(i.label));
  t('متقسم مع حد: الالتزام نصيبك (200) ونصيب الناس (100) مصاريف جاية', ml.length===1&&ml[0].amt===200&&mo.length===1&&mo[0].amt===100, JSON.stringify(C.X));
  const v=JSON.parse(run("JSON.stringify(partsView())"));
  t('في الأجزاء: نصيب الناس من المصاريف (oth 179)', v.oth===179, JSON.stringify(v.oth));
  const L=JSON.parse(run("JSON.stringify(liabRows())"));
  t('«التزاماتك»: «Spotify (بتاع وليد) — تدبير» بالتدبير بس', L.rows.some(r=>r.nm==='Spotify (بتاع وليد) — تدبير'&&r.amt===2.37), JSON.stringify(L.rows));
}

// --- سلفة عامة: سدادها التزام، بس مش من «مصاريفك»
{ const {run}=boot(S({monthMode:''}));
  add(run,tx({id:'ln',kind:'settle',dir:'in',debt:true,from:'س',amount:1000,account:'cash',date:'2026-09-19'}));
  add(run,tx({id:'dp',kind:'settle',dir:'out',debtPay:true,from:'س',amount:200,account:'cash',date:'2026-09-20'}));
  t('سداد السلفة مش في «مصاريفك»', r2(run("monthStats().spent"))===0);
  t('وفي «التزاماتك»', JSON.parse(run("JSON.stringify(liabCtx().E)")).some(e=>e.K[0]==='debt:'+run("pk('س')")&&e.v===200));
}
// --- ملاحظات المراجعة: اشتراك بتاع حد تاني من غير تدبير مش في «التزاماتك»، والتدبير المستني بنفس الاسم، وتاريخ الكشف بعد مسح الشهادة
{ const sal={id:'s',book:'me',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-11-14'};
  const s=seed({txns:[sal],subs:[{id:'f',name:'Netflix',amount:120,cur:'EGP',cycle:'monthly',next:'2026-12-20',account:'cib',cat:'subs',owner:'other',ownerName:'وليد',payments:[],dues:[]},
    {id:'g',name:'Spotify',amount:79,cur:'EGP',cycle:'monthly',next:'2026-12-18',account:'card',cat:'subs',arr:true,owner:'other',ownerName:'وليد',
      payments:[{d:'2026-11-12',t:'gp',fee:2.37,feePending:true}],dues:[]}]});
  s.txns.push({id:'gp',book:'me',kind:'expense',amount:79,account:'card',date:'2026-11-12',cat:'subs',note:'Spotify'});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run}=boot(s,Date.UTC(2026,10,16,9));
  const L=JSON.parse(run("JSON.stringify(liabRows())"));
  t('بتاع حد تاني من غير تدبير: مش تحت «مش الشهر ده» بصفر', !L.later.some(r=>/Netflix/.test(r.nm)), JSON.stringify(L.later));
  t('التدبير المستني: نفس اسم «بتاع وليد — تدبير»', L.rows.some(r=>r.nm==='Spotify (بتاع وليد) — تدبير'&&r.amt===2.37)&&!L.rows.some(r=>r.nm==='Spotify'), JSON.stringify(L.rows));
}
{ const {run,V}=boot(S({monthMode:'',certs:[{id:'c1',name:'شهادة',amount:10000,monthly:100,day:12,start:'2026-01-12',payments:[{t:'ci',d:'2026-11-12'}]}],
    txns:[{id:'ci',book:'me',kind:'income',icat:'certint',amount:100,account:'cib',date:'2026-11-12',bkDate:'2026-11-15',note:'شهادة — عائد'}]}),Date.UTC(2026,10,20,9));
  run("D.certs=[];render();app.go('log');");
  t('الشهادة اتمسحت: «في الكشف» لسه باين', strip(V()).indexOf('في الكشف 15 نوفمبر')>-1);
  run("openTxn='ci';app.startTxnEdit({stopPropagation(){}},'ci');render();");
  t('و«عدّل» لسه فيه تاريخ الكشف', V().indexOf('تاريخه في كشف البنك')>-1&&run("eTxn.bkDate")==='2026-11-15');
  const pre=run("JSON.stringify(D.txns)");run("app.saveTxnEdit('ci')");
  t('حفظ من غير تغيير: زي ما هو', run("JSON.stringify(D.txns)")===pre);
}
{ // بداية التقسيم بتتعاد مرة (v:4): نصيب الناس في الاشتراك خرج من l0
  const old={start:'2026-11-15',q:1,a0:0,l0:500,m0:15000,v:3};
  const s=seed({salDay:27,txns:[{id:'s',book:'me',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-10-27',_q:1}],_qmax:1,psplit:old,
    subs:[{id:'f',name:'Spotify',amount:79,cur:'EGP',cycle:'monthly',next:'2026-11-20',account:'card',cat:'subs',arr:true,owner:'other',ownerName:'وليد',payments:[],dues:[]}]});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run}=boot(s,Date.UTC(2026,10,16,9));
  t('اتعادت (v:4): l0 = التدبير بس', run("D.psplit.v")===4&&run("D.psplit.l0")===run("liabComing()")&&run("D.psplit.l0")<5, run("JSON.stringify(D.psplit)"));
}
done();
