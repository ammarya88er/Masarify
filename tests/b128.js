// المرحلة 4 — الدفعة 3ب: سؤال «هتعمل بيها إيه؟» لما الفلوس تطلع من أصل، والأصول اللي بتضيفها بإيدك
const {boot,seed,t,done,r2}=require('./harness');
const E='{stopPropagation(){}}';
const inv={id:'inv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0};
const S=o=>{const s=seed(o);s.accounts.push(Object.assign({},inv));return s;};
const P=run=>JSON.parse(run("JSON.stringify(partsCalc())"));
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',date:'2026-09-25',note:''},o);
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();save();`);
const per=(run,d)=>{const M=JSON.parse(run("JSON.stringify(astChart())"));return M&&M.find(p=>d>=p.from&&d<=p.to);};
const grpOf=G=>Object.values(G||{}).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v));
const last=(run,f)=>JSON.parse(run(`JSON.stringify(D.txns.find(${f})||null)`));

/* ---------- السحب من الأصول ---------- */
{ // فورم التحويل: من الاستثمار للبنك لازم تجاوب
  const {run,V}=boot(S());
  add(run,tx({id:'i1',kind:'transfer',amount:4000,account:'cib',to:'inv'}));
  const a0=P(run).a, e0=P(run).e;
  run("app.go('add');app.setKind('transfer');app.setAccount('inv');app.setTo('cib');app.setPSwap(false);app.dset('amount','1000');");
  t('السؤال ظاهر في الفورم', strip(V()).indexOf('هتعمل بيها إيه؟')>-1&&V().indexOf('هحطها في أصل تاني')>-1);
  t('من غير إجابة: مابيتحفظش', run("entryOk()")===false);
  run("app.setWsv('save');app['saveEntry']();");
  const x=last(run,"x=>x.kind==='transfer'&&x.account==='inv'");
  t('«أصل تاني»: بيتحفظ على الحركة', x&&x.wsv==='save');
  let p=P(run);t('«أصل تاني»: فضلت في الأصول والمصاريف زي ما هي', p.a===r2(a0+1000)&&p.e===e0&&p.back.length===0, JSON.stringify(p));
  run(`app.startTxnEdit(${E},'${x.id}')`);
  t('التعديل بيفتح الفورم بإجابته', run("draft.wsv")==='save'&&V().indexOf('هحطها في أصل تاني')>-1);
  run("app.setWsv('spend');app['saveEntry']();");
  p=P(run);t('غيّرت رأيك بالتعديل: راحت للمصاريف', p.a===a0&&p.e===r2(e0+1000)&&p.back.length===1, JSON.stringify(p));
  // من البنك للاستثمار: مفيش سؤال
  run("app.go('add');app.setKind('transfer');app.setAccount('cib');app.setTo('inv');");
  t('التحويل للأصل مفيهوش السؤال', strip(V()).indexOf('هتعمل بيها إيه؟')<0);
  // بين حسابين جاهزين: مفيش سؤال
  run("app.setTo('cash');");t('بين حسابين جاهزين: مفيش سؤال', strip(V()).indexOf('هتعمل بيها إيه؟')<0);
}
{ // حركة قديمة من غير إجابة = «هصرفها»، وفتحها بالفورم بيورّي «هصرفها»
  const {run}=boot(S());
  add(run,tx({id:'i1',kind:'transfer',amount:4000,account:'cib',to:'inv'}));
  add(run,tx({id:'o1',kind:'transfer',amount:500,account:'inv',to:'cash'}));
  const p=P(run);t('القديمة من غير إجابة: للمصاريف', p.back.length===1&&p.back[0].id==='o1');
}
{ // شاشة الاستثمار: سحب لحساب جاهز
  const {run,V}=boot(S());
  add(run,tx({id:'i1',kind:'transfer',amount:4000,account:'cib',to:'inv'}));
  run("app.go('assets');app.setAtab('inv');app.invGo('inv','out');app.invPick('acc','cib');app.invSet('amt','700');");
  t('شاشة الاستثمار: السؤال قبل الحفظ', run("invOk()")===false&&V().indexOf('هحطها في أصل تاني')>-1);
  run("app.invPick('wsv','save');app.invSave();");
  t('اتحفظت الإجابة', last(run,"x=>x.kind==='transfer'&&x.account==='inv'").wsv==='save');
}
{ // كسر شهادة و«صرفتها»
  const s=S();s.certs=[{id:'k1',name:'شهادة 1',amount:5000,monthly:50,start:'2026-01-05',end:'2026-09-20',account:'cib',bank:'cib',type:'cert',covered:'2026-09'}];
  const {run,V}=boot(s);
  run("app.go('home');");
  t('ميعاد الشهادة جه: «صرفتها»', V().indexOf("app.cashCert('k1')")>-1);
  run("app.cashCert('k1');");
  t('«صرفتها» بتسأل الأول ومابتسجلش', V().indexOf('هحطها في أصل تاني')>-1&&!last(run,"x=>x.certBack==='k1'"));
  const a0=P(run).a;
  run("app.cashCert('k1','save');");
  const x=last(run,"x=>x.certBack==='k1'");
  t('«صرفتها» + «أصل تاني»', x&&x.wsv==='save'&&P(run).a===r2(a0+5000));
  run(`app.go('log');app.setF('dir','tr');openTxn='${x.id}';app.startTxnEdit(${E},'${x.id}')`);
  t('صرف الشهادة بيتعدل من التعديل الصغير', V().indexOf('هحطها في أصل تاني')>-1);
  run("app.eTxnPick('wsv','spend');");run(`app.saveTxnEdit('${x.id}')`);
  t('غيّرت رأيك: للمصاريف', last(run,"x=>x.certBack==='k1'").wsv==='spend'&&P(run).a===a0);
}
{ // من غير تقسيم: مفيش سؤال
  const s=S();s.certs=[{id:'k1',name:'شهادة 1',amount:5000,monthly:50,start:'2026-01-05',end:'2026-09-20',account:'cib',bank:'cib',type:'cert',covered:'2026-09'}];
  const {run,V}=boot(s);run("D.psplit=null;save();app.go('add');app.setKind('transfer');app.setAccount('inv');app.setTo('cib');");
  t('من غير تقسيم: مفيش سؤال', strip(V()).indexOf('هتعمل بيها إيه؟')<0);
  run("app.go('home');app.cashCert('k1');");
  t('من غير تقسيم: «صرفتها» على طول', !!last(run,"x=>x.certBack==='k1'"));
}

/* ---------- الأصول اللي بتضيفها بإيدك ---------- */
{ const {run,V}=boot(S());
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  const p0=P(run);
  run("app.go('assets');");
  t('«ضيف أصل» في «أصولك»', V().indexOf('app.masNew()')>-1);
  run("app.masNew();");
  t('فورم الأصل', strip(V()).indexOf('دفعت فيه فلوس دلوقتي؟')>-1);
  run("app.masSet('masnm','شقة');app.masSet('masv','2500');app.masSet('masmo','400');");
  t('لازم تجاوب «دفعت فيه فلوس؟»', run("masOk()")===false);
  run("app.masPaid(true);");
  t('«أيوه»: لازم الحساب', run("masOk()")===false&&V().indexOf('دفعت من إيه؟')>-1);
  run("app.masPick('acc','cib');app.masSet('masamt','800');app.masSave();");
  const m=JSON.parse(run("JSON.stringify(D.massets[0])"));
  t('الأصل اتضاف بقيمته واللي بيجيبه', m&&m.name==='شقة'&&m.value===2500&&m.monthly===400);
  const b=last(run,"x=>x.masBuy");
  t('اللي دفعته اتسجل', b&&b.amount===800&&b.account==='cib'&&b.kind==='settle'&&b.dir==='out');
  let p=P(run);t('الدفع قلل «لسه ماتحولش»، والمصاريف زي ما هي', p.a===r2(p0.a-800)&&p.e===p0.e, JSON.stringify([p0,p]));
  t('فتحت شاشته بعد الحفظ', run("atab")==='mas:'+m.id);
  run("app.setAtab('');");let sv=strip(V());
  t('في «أصولك» بقيمته واللي بيجيبه، والمجموع تحت الصفوف', /شقة حوالي 400 في الشهر 2,500 قيمتها دلوقتي بتجيبلك حوالي [\d,.]+ في الشهر [\d,]+/.test(sv), sv.slice(sv.indexOf('أصولك'),sv.indexOf('أصولك')+300));
  const A=JSON.parse(run("JSON.stringify(assetsInfo())"));
  t('داخل في القيمة واللي بيجيبه في الشهر', A.M.length===1&&A.M[0].v===2500&&A.M[0].mo===400);
  t('الشرا مش مصروف ولا دخل', run("isXferLike(D.txns.find(x=>x.masBuy))")===true);

  // جالي منه فلوس
  run(`app.setAtab('mas:${m.id}');app.masGo('in');`);
  t('«جالي منه فلوس»: لازم الحساب والمبلغ', run("masXOk()")===false);
  run("app.masXPick('acc','cib');app.masXSet('masxamt','400');app.masDo();");
  const y=last(run,"x=>x.kind==='yield'&&x.mas");
  t('اتسجل «عائد شقة»', y&&y.amount===400&&y.note==='عائد شقة'&&y.account==='cib');
  const p1=P(run);t('كله للأصول', p1.a===r2(p.a+400)&&p1.e===p.e&&p1.l===p.l, JSON.stringify([p,p1]));
  t('في «دخلك من أصولك» في الرسم', per(run,run("today()")).a===400);
  t('برّه «دخلك»', run("isAstInc(D.txns.find(x=>x.mas&&x.kind==='yield'))")===true);

  // صرفت عليه «من دخله» برسوم
  run("app.masGo('exp');");
  t('«تتخصم من إيه؟» بالتلات اختيارات', /من دخله.*الالتزامات.*المصاريف/.test(strip(V())));
  run("app.masXPick('from','inc');app.masXPick('acc','cib');app.masXSet('masxamt','100');");
  t('من البنك: لازم تجاوب على الرسوم', run("masXOk()")===false);
  run("app.masFee(true);");run("app.masDo();");
  const ex=last(run,"x=>x.masExp");
  t('«من دخله»: عائد بالسالب والرسوم معاه', ex&&ex.amount===-100.5&&ex.kind==='yield'&&/مصاريف شقة \(منها رسوم 0.5/.test(ex.note), JSON.stringify(ex));
  const p2=P(run);t('اتخصمت من الأصول', p2.a===r2(p1.a-100.5)&&p2.e===p1.e, JSON.stringify([p1,p2]));
  t('بتقلل دخله في الرسم', per(run,run("today()")).a===299.5);
  run("app.go('log');");
  t('في السجل: «من دخله»', strip(V()).indexOf('من دخله')>-1);

  // صرفت عليه من الالتزامات: فورم المصروف العادي
  run(`app.go('assets');app.setAtab('mas:${m.id}');app.masGo('exp');app.masXPick('from','liab');app.masExpGo();`);
  t('فتح فورم المصروف وعليه الأصل', run("tab")==='add'&&run("draft.mas")===m.id&&run("draft.masLia")===true&&strip(V()).indexOf('بتتخصم من')>-1);
  run("app.setAccount('cash');app.setCat('other');app.setExtra(false);app.dset('amount','60');app['saveEntry']();");
  const le=last(run,"x=>x.kind==='expense'&&x.mas");
  t('المصروف عليه الأصل ومتعلّم التزام', le&&le.lia===true&&le.amount===60, JSON.stringify(le));
  t('في «التزاماتك» باسم الأصل', run(`JSON.stringify(liabCtx().E.filter(e=>e.v===60).map(e=>e.K[1]))`)==='["مصاريف شقة"]', run(`JSON.stringify(liabCtx().E.map(e=>e.K))`));
  const p3=P(run);t('اتخصم من الالتزامات', p3.l===r2(Math.max(0,p2.l-60))&&p3.a===p2.a, JSON.stringify([p2,p3]));
  // التعديل: «شيل» الأصل بيشيل الالتزام
  const op=le.op;run(`openOp('${op}');`);
  t('التعديل بيفتح بالأصل', run("draft.mas")===m.id&&run("draft.masLia")===true);
  run("app.masUnlink();app['saveEntry']();");
  const le2=last(run,`x=>x.op==='${op}'`);
  t('شلت الأصل: المصروف عادي', le2&&!le2.mas&&!le2.lia, JSON.stringify(le2));
  // التعديل من غير تغيير مابيغيّرش حاجة
  run(`app.go('assets');app.setAtab('mas:${m.id}');app.masGo('exp');app.masXPick('from','exp');app.masExpGo();app.setAccount('cash');app.setCat('other');app.setExtra(false);app.dset('amount','30');app['saveEntry']();`);
  const e3=last(run,"x=>x.kind==='expense'&&x.mas&&x.amount===30");
  t('من المصاريف: عليه الأصل ومش التزام', e3&&!e3.lia);
  const before=run("JSON.stringify(D.txns)");run(`openOp('${e3.op}');app['saveEntry']();`);
  t('فتحت وحفظت من غير تغيير: نفس البيانات', run("JSON.stringify(D.txns)")===before);
  run("app.go('log');");t('السجل بيوري اسم الأصل جنب المصروف', strip(V()).indexOf('شقة')>-1);

  // عدّل القيمة والاسم
  run(`app.go('assets');app.setAtab('mas:${m.id}');app.masEdit();app.masSet('masnm','شقة 2');app.masSet('masv','2700');app.masSave();`);
  const m2=JSON.parse(run("JSON.stringify(D.massets[0])"));
  t('التعديل: القيمة والاسم', m2.value===2700&&m2.name==='شقة 2'&&m2.vAt==='2026-09-25');
  t('أوصاف حركاته مشيت مع الاسم', last(run,"x=>x.kind==='yield'&&x.mas&&x.amount>0").note==='عائد شقة 2');

  // بعته
  run("app.masGo('sell');app.masXPick('acc','cib');app.masXSet('masxamt','3000');");
  t('البيع: لازم «هتعمل بيها إيه؟»', run("masXOk()")===false&&V().indexOf('هحطها في أصل تاني')>-1);
  const p4=P(run);
  run("app.masXPick('wsv','spend');app.masDo();");
  const sl=last(run,"x=>x.masSell");
  t('البيع اتسجل والأصل اتعلّم', sl&&sl.amount===3000&&sl.wsv==='spend'&&run("D.massets[0].sold")===true);
  let p5=P(run);t('«هصرفها»: للمصاريف بـ«سحبت من أصولك»', p5.e===r2(p4.e+3000)&&p5.back.some(x=>x.id===sl.id), JSON.stringify([p4,p5]));
  run("app.setAtab('');");
  t('المباع تحت وباهت ومش في القيمة', /opacity:.5[^>]*><span class="nm"><span class="nmt"><span class="nmx">شقة 2<\/span><span class="hlk">/.test(V())&&JSON.parse(run("JSON.stringify(assetsInfo())")).M.length===0);
}
{ // مسح حركة البيع بيرجّع الأصل، والتراجع
  const s=S();s.massets=[{id:'m1',name:'أرض',value:1000,since:'2026-09-01'}];
  const {run,V}=boot(s);
  run("app.go('assets');app.setAtab('mas:m1');app.masGo('sell');app.masXPick('acc','cash');app.masXSet('masxamt','1500');app.masXPick('wsv','save');app.masDo();");
  const sl=last(run,"x=>x.masSell");
  t('«أصل تاني»: البيع في الأصول', sl.wsv==='save'&&run("D.massets[0].sold")===true);
  run(`app.delTxn(${E},'${sl.id}');`);
  t('مسحت البيع: الأصل رجع زي ما كان', run("D.massets[0].sold")===false&&run("D.massets[0].soldOn===undefined"));
  // مسح الأصل نفسه
  run("app.go('assets');app.setAtab('mas:m1');app.masGo('in');app.masXPick('acc','cash');app.masXSet('masxamt','50');app.masDo();");
  run("app.masGo('del');");t('المسح بيسأل الأول', V().indexOf('app.masDel()')>-1);
  run("app.masDel();");
  t('الأصل اتشال وحركاته فضلت', run("D.massets.length")===0&&!!last(run,"x=>x.mas==='m1'"));
  run("app.go('log');");t('السجل شغال من غير الأصل', strip(V()).indexOf('عائد أرض')>-1);
  run("app.undoLast();");
  t('التراجع بيرجّعه', run("D.massets.length")===1, run("String(!!lastUndo)"));
}
{ // نسخة قديمة من غير massets، ومزامنة
  const s=S();delete s.massets;
  const {run}=boot(s);
  t('النسخة القديمة بتفتح', run("Array.isArray(D.massets)&&D.massets.length===0")===true);
  const a={_sv:1,txns:[],massets:[{id:'m1',name:'أ',value:10,since:'2026-09-01'}]}, b={_sv:2,txns:[],massets:[{id:'m2',name:'ب',value:20,since:'2026-09-02'}]};
  const m=JSON.parse(run(`JSON.stringify(syncMerge({_sv:0,txns:[],massets:[]},${JSON.stringify(a)},${JSON.stringify(b)}))`));
  t('المزامنة بتجمع الأصول من الجهازين', (m.massets||[]).map(x=>x.id).sort().join()==='m1,m2', JSON.stringify(m.massets));
}
{ // من غير تقسيم: البيع على طول، ومفيش سؤال
  const s=S();s.massets=[{id:'m1',name:'أرض',value:1000,since:'2026-09-01'}];
  const {run,V}=boot(s);run("D.psplit=null;save();app.go('assets');app.setAtab('mas:m1');app.masGo('sell');app.masXPick('acc','cash');app.masXSet('masxamt','100');");
  t('من غير تقسيم: مفيش سؤال والحفظ متاح', V().indexOf('هحطها في أصل تاني')<0&&run("masXOk()")===true);
}
/* ---------- اللي المراجعة لقته ---------- */
{ // مصروف «الالتزامات» بعد ما الأصل يتمسح: التعديل بيسيبه التزام
  const s=S();s.massets=[{id:'m1',name:'أرض',value:1000,since:'2026-09-01'}];
  const {run,V}=boot(s);
  run("app.go('assets');app.setAtab('mas:m1');app.masGo('exp');app.masXPick('from','liab');app.masExpGo();app.setAccount('cash');app.setCat('other');app.setExtra(false);app.dset('amount','60');app['saveEntry']();");
  const le=last(run,"x=>x.kind==='expense'&&x.mas");
  run("app.go('assets');app.setAtab('mas:m1');app.masGo('del');app.masDel();");
  const l0=run("JSON.stringify(liabCtx().E.map(e=>e.v))");
  run(`openOp('${le.op}');draft.note='تعديل';app['saveEntry']();`);
  const le2=last(run,`x=>x.op==='${le.op}'`);
  t('الأصل اتمسح: تعديل المصروف بيسيبه على الأصل والتزام', le2.mas==='m1'&&le2.lia===true&&run("JSON.stringify(liabCtx().E.map(e=>e.v))")===l0, JSON.stringify(le2));
  // تعديل من غير تغيير
  const b=run("JSON.stringify(D.txns)");run(`openOp('${le.op}');app['saveEntry']();`);
  t('وفتحه وحفظه من غير تغيير مابيغيّرش حاجة', run("JSON.stringify(D.txns)")===b);
}
{ // الدفع من حسابين: الجزء التاني عليه الأصل وبيتعد التزام
  const s=S();s.massets=[{id:'m1',name:'أرض',value:1000,since:'2026-09-01'}];
  const {run}=boot(s);
  run("app.go('assets');app.setAtab('mas:m1');app.masGo('exp');app.masXPick('from','liab');app.masExpGo();app.setAccount('card');app.setCat('other');app.setArr(false);app.setExtra(true);app.dset('amount','1000');app.partOn('entry');app.partSetAmt('entry','200');app['saveEntry']();");
  const pt=last(run,"x=>x.partOf");
  t('الجزء التاني عليه الأصل والتزام', pt&&pt.mas==='m1'&&pt.lia===true, JSON.stringify(pt));
  t('صرفت عليه = المبلغ كله', run("masStats(masOf('m1')).out")===1000);
}
{ // فاتورة بتتراجع: «كمّل» مابيضيعهاش، ومصروف بدأته بيفضل
  const s=S();s.massets=[{id:'m1',name:'أرض',value:1000,since:'2026-09-01'}];
  const {run}=boot(s);
  run("scan={stage:'review',items:[{name:'عصير',amount:10,cat:'drinks'}],merchant:'م',date:'2026-09-20',account:'cash',err:''};app.go('assets');app.setAtab('mas:m1');app.masGo('exp');app.masXPick('from','exp');app.masExpGo();");
  t('فاتورة بتتراجع: مافتحش فورم المصروف ولا حط الأصل', run("tab")==='assets'&&!run("draft.mas")&&run("scan.stage")==='review');
  run("scan={stage:'idle',items:[],merchant:'',date:today(),account:'',err:''};app.go('add');app.setKind('expense');draft.note='بدأته';app.go('assets');app.setAtab('mas:m1');app.masGo('exp');app.masXPick('from','exp');app.masExpGo();");
  t('مصروف بدأته: بيفضل والأصل اتحط عليه', run("tab")==='add'&&run("draft.note")==='بدأته'&&run("draft.mas")==='m1');
}
{ // تعديل سطر البيع من التعديل الصغير: تاريخ البيع بيمشي معاه. مسح سطر الشرا: الأصل بيفضل
  const s=S();s.massets=[{id:'m1',name:'أرض',value:1000,since:'2026-09-01'}];
  const {run,V}=boot(s);
  run("app.go('assets');app.setAtab('mas:m1');app.masGo('sell');app.masXPick('acc','cash');app.masXSet('masxamt','1500');app.masXPick('wsv','spend');app.masDo();");
  const sl=last(run,"x=>x.masSell");
  run(`app.go('log');app.setF('dir','tr');openTxn='${sl.id}';app.startTxnEdit(${E},'${sl.id}');eTxn.date='2026-09-20';app.saveTxnEdit('${sl.id}');`);
  t('تاريخ البيع مشي مع السطر', run("D.massets[0].soldOn")==='2026-09-20');
  run("app.go('assets');app.masNew();app.masSet('masnm','محل');app.masSet('masv','500');app.masPaid(true);app.masPick('acc','cash');app.masSet('masamt','500');app.masSave();");
  const bu=last(run,"x=>x.masBuy");
  run(`app.delTxn(${E},'${bu.id}');`);
  t('مسحت سطر الشرا: الأصل فاضل', run("D.massets.some(m=>m.name==='محل')")===true&&!last(run,"x=>x.masBuy"));
  // «من دخله» برسوم اتغير مبلغه: الرسوم بقت جوه المبلغ
  run("app.setAtab(D.massets.find(m=>m.name==='محل')&&'mas:'+D.massets.find(m=>m.name==='محل').id);app.masGo('exp');app.masXPick('from','inc');app.masXPick('acc','cib');app.masXSet('masxamt','100');app.masFee(true);app.masDo();");
  const ex=last(run,"x=>x.masExp");
  run(`app.go('log');app.setF('dir','');openTxn='${ex.id}';app.startTxnEdit(${E},'${ex.id}');eTxn.amount='120';app.saveTxnEdit('${ex.id}');`);
  const ex2=last(run,"x=>x.masExp");
  t('غيّرت المبلغ: الوصف من غير الرسوم القديمة والإشارة زي ما هي', ex2.amount===-120&&ex2.note==='مصاريف محل', JSON.stringify(ex2));
}
{ // تحويل قديم من الاستثمار: فتحه وحفظه من غير تغيير مابيضيفش حاجة
  const {run}=boot(S());
  add(run,tx({id:'i1',kind:'transfer',amount:4000,account:'cib',to:'inv'}));
  run("app.go('add');app.setKind('transfer');app.setAccount('inv');app.setTo('cib');app.setPSwap(false);app.dset('amount','300');app.setWsv('spend');app['saveEntry']();");
  const x=last(run,"x=>x.kind==='transfer'&&x.account==='inv'");
  run(`delete D.txns.find(y=>y.id==='${x.id}').wsv;delete D.ops['${x.op}'].d.wsv;save();`);
  const b=run("JSON.stringify(D.txns)");run(`openOp('${x.op}');`);
  t('القديم بيفتح على «هصرفها»', run("draft.wsv")==='spend');
  run("app['saveEntry']();");
  t('حفظته من غير تغيير: مااتضافش عليه حاجة', run("JSON.stringify(D.txns)")===b);
}
{ // سؤال الشهادة: بيبدأ فاضي بعد «إلغاء»، و«صرفتها» تاني بيقفله
  const s=S();s.certs=[{id:'k1',name:'شهادة 1',amount:5000,monthly:50,start:'2026-01-05',end:'2026-09-20',account:'cib',bank:'cib',type:'cert',covered:'2026-09'}];
  const {run,V}=boot(s);
  run("app.go('assets');app.setAtab('certs');app.startCertEdit('k1');app.certWsvSet('k1','save');app.cancelCertEdit();app.startCertEdit('k1');");
  t('بعد «إلغاء»: الاختيار بيبدأ فاضي', !run("certWsv['k1']"));
  run("app.go('home');app.cashCert('k1');app.cashCert('k1');");
  t('«صرفتها» تاني: السؤال اتقفل', V().indexOf('caskk1')<0&&run("certAsk")==='');
}
done();
