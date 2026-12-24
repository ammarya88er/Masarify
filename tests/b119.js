// السجل: صف واحد لكل عملية، وربط سطور الرسوم القديمة، وهيدر البحث من غير «مصروف 0»
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12);
const txt=x=>x.V().replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
const ltxt=x=>x.els['loglist'].innerHTML.replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
const TX=(o,q)=>Object.assign({book:'me',kind:'expense',_q:q},o);
/* بيانات قديمة: كل رسوم اتسجلت بعد حركتها على طول (_q بعدها) */
const OLD=()=>seed({accounts:seed().accounts.concat([{id:'wal',name:'محفظة',opening:500,scope:'me',atype:'wallet'}]),
  txns:[
  TX({id:'f1',amount:0.5,cat:'fees',account:'cib',date:'2026-09-14',note:'رسوم — سلفة'},2),
  TX({id:'m1',amount:300,cat:'lentcat',account:'cib',date:'2026-09-14',note:'سلفة'},1),
  TX({id:'f2',amount:7,cat:'fees',account:'cib',date:'2026-09-13',note:'عمولة'},4),
  TX({id:'i2',kind:'income',amount:900,account:'cib',date:'2026-09-13',note:'دخل'},3),
  TX({id:'f3',amount:5,cat:'fees',account:'cib',date:'2026-09-12',note:'عمولة سحب'},6),
  TX({id:'m3',kind:'transfer',amount:600,account:'cib',to:'cash',date:'2026-09-12'},5),
  TX({id:'f4',amount:40,cat:'fees',account:'cib',date:'2026-09-11',note:'عمولة'},8),
  TX({id:'m4',kind:'transfer',amount:190,account:'cib',to:'card',date:'2026-09-11',note:'سداد'},7),
  TX({id:'f5',amount:3.5,cat:'fees',account:'card',date:'2026-09-10',note:'ضريبة'},10),
  TX({id:'m5',amount:150,cat:'bills',account:'card',date:'2026-09-10',note:'رصيد'},9),
  TX({id:'f6',amount:0.5,cat:'fees',account:'cib',date:'2026-09-09',note:'رسوم'},12),
  TX({id:'m6',amount:80,cat:'food',account:'cash',date:'2026-09-09',note:'أكل'},11),
  TX({id:'f7',amount:0.5,cat:'fees',account:'cib',date:'2026-09-08',note:'رسوم مكتب'},14),
  TX({id:'m7',book:'office',amount:50,account:'cib',date:'2026-09-08',item:'بند',note:'بند'},13),
  TX({id:'f8',amount:1,cat:'fees',account:'cib',date:'2026-09-07',note:'عمولة تحويل'},16),
  TX({id:'m8',kind:'transfer',amount:200,account:'cib',to:'wal',date:'2026-09-07'},15),
  TX({id:'f9',amount:1,cat:'fees',account:'cib',date:'2026-09-06',note:'رسوم'},18),
  TX({id:'m9',amount:70,cat:'food',account:'cib',date:'2026-09-05',note:'أكل'},17)]});
{const x=boot(OLD(),NOW),run=x.run;
  const L=JSON.parse(run("JSON.stringify(D.txns.filter(t=>t.feeOf).map(t=>t.id+'>'+t.feeOf).sort())"));
  t('الرسوم القديمة اتربطت بالحركة اللي قبلها على طول (نفس اليوم والحساب)', JSON.stringify(L)==='["f1>m1","f3>m3","f7>m7","f8>m8"]', JSON.stringify(L));
  t('بعد دخل، أو تحويل للكارت (مالوش رسوم)، أو على الكارت، أو حساب تاني، أو يوم تاني: لوحدها', ['f2','f4','f5','f6','f9'].every(i=>!run("D.txns.find(t=>t.id==='"+i+"').feeOf")));
  const b0=run("JSON.stringify([balances('me'),balances('office')])");
  t('الربط ماغيّرش ولا رصيد', b0===boot(Object.assign(OLD(),{_feeLink1:1}),NOW).run("JSON.stringify([balances('me'),balances('office')])"));
  run("app.go('log');render();");const v=txt(x);
  t('السجل: السلفة صف واحد بـ300.50 و«منها رسوم 0.50»', v.indexOf('منها رسوم 0.50')>-1&&v.indexOf('−300.50')>-1&&v.indexOf('رسوم — سلفة')<0, v.slice(0,600));
  t('السحب من المكنة صف واحد: 605 و«منها عمولة 5»', v.indexOf('منها عمولة 5')>-1&&v.indexOf('605')>-1);
  t('العمولة بعد الدخل لسه صف لوحدها', v.indexOf('عمولة ')>-1&&v.indexOf('−7')>-1);
  t('عدد الحركات في الهيدر = عدد الصفوف', v.indexOf('× 14 عملية')>-1, v.match(/× [^·]*/)+'');
  run("openTxn='m1';render();");t('لما الصف يتفتح: سطر الرسوم جواه لوحده', /class="subrows"[\s\S]*رسوم — سلفة/.test(x.V()));
  run("openTxn='f1';render();");t('ولو فتحت سطر الرسوم نفسه: الصف بيفضل مفتوح وزرار «عدّل» بتاعه ظاهر', /class="subrows"[\s\S]*startTxnEdit\(event,'f1'\)/.test(x.V()));
  // فلتر على حساب تاني: الرسوم لوحدها
  run("openTxn=null;app.setF('cat','fees');");t('فلتر «رسوم»: سطور الرسوم كل واحد لوحده', txt(x).indexOf('رسوم — سلفة')>-1);
  run("app.setF('cat','');app.setF('month','');");
  // مسح الحركة الأصلية: الرسوم بتتمسح معاها، والتراجع بيرجّع الاتنين بالظبط
  const pre=run("JSON.stringify(dCmp(JSON.stringify(D)))");
  run("openTxn='m1';render();");t('زرار المسح: «امسح العملية كلها»', x.V().indexOf('امسح العملية كلها')>-1);
  run("app.delTxn({stopPropagation(){}},'m1');app.delTxn({stopPropagation(){}},'m1');");
  t('المسح شال السلفة ورسومها', !run("D.txns.some(t=>t.id==='m1'||t.id==='f1')"));
  run("app.undoLast()");t('التراجع رجّع كل حاجة زي ما كانت', run("JSON.stringify(dCmp(JSON.stringify(D)))")===pre);
  // تعديل الحركة الأصلية من غير تغيير: ولا رقم اتغير والربط فضل
  run("app.startTxnEdit({stopPropagation(){}},'m1');");
  t('التعديل بيفتح بـ«فيها رسوم؟ أيوه» ومبلغها', run("draft.hasFee")===true&&run("draft.feeAmt")==='0.5');
  run("app.saveEntry();");
  t('تعديل من غير تغيير: الأرقام والربط القديم زي ما هم', run("JSON.stringify([balances('me'),balances('office')])")===b0&&run("(function(){const f=D.txns.find(t=>t.id==='f1'),m=D.txns.find(t=>t.id==='m1');return !f.op&&!m.op&&f.feeOf==='m1';})()"));
  run("app.startTxnEdit({stopPropagation(){}},'m1');app.dset('amount','400');app.saveEntry();");
  t('غيّرت المبلغ: رسوم واحدة بس (مش اتنين)', run("D.txns.filter(t=>t.op===D.txns.find(x=>x.id==='m1').op&&t.cat==='fees').length")===1&&run("balances('me').cib")===JSON.parse(b0)[0].cib-100);
  run("app.startTxnEdit({stopPropagation(){}},'m1');app.dset('date','2026-09-15');app.saveEntry();");
  t('غيّرت التاريخ: الرسوم اتنقلت معاه', run("D.txns.filter(t=>t.op===D.txns.find(x=>x.id==='m1').op).every(t=>t.date==='2026-09-15')"));
  // السحب من المكنة: التحويل بيفتح بعمولته
  run("app.startTxnEdit({stopPropagation(){}},'m3');");
  t('تعديل السحب: «فيه عمولة سحب؟ أيوه» بـ5', run("draft.svFee")===true&&run("draft.svFeeAmt")==='5');
  run("app.saveEntry();");t('من غير تغيير: الرصيد زي ما هو', run("JSON.stringify([balances('me'),balances('office')])")===JSON.stringify([JSON.parse(b0)[0],JSON.parse(b0)[1]]).replace(/"cib":[^,}]*/,'"cib":'+run("balances('me').cib"))&&run("(m=>!m.op&&D.txns.filter(t=>t.feeOf==='m3').length)(D.txns.find(x=>x.id==='m3'))")===1);
  // مصروف المكتب (التعديل الصغير): الرسوم بتمشي مع التاريخ
  run("openTxn='m7';app.startTxnEdit({stopPropagation(){}},'m7');eTxn.date='2026-09-09';app.saveTxnEdit('m7');");
  t('تاريخ مصروف المكتب اتغير: رسومك اتنقلت معاه ولسه مربوطة', run("D.txns.find(t=>t.id==='f7').date")==='2026-09-09'&&run("D.txns.find(t=>t.id==='f7').feeOf")==='m7');
  // الربط بيحصل مرة واحدة بس
  run("delete D.txns.find(t=>t.id==='f8').feeOf;normalizeData();");
  t('الترحيل مابيتعادش بعد أول مرة', !run("D.txns.find(t=>t.id==='f8').feeOf"));
}
// المزامنة: نسخة قديمة من غير الربط بترجع — الربط بيفضل، ومفيش فلوس اتغيرت
{const x=boot(OLD(),NOW),run=x.run;
  const res=run(`(function(){const base=JSON.parse(JSON.stringify(D));base.txns.forEach(t=>delete t.feeOf);delete base._feeLink1;
    const remote=JSON.parse(JSON.stringify(base));remote._sv=1;D._sv=Date.now();
    const m=syncMerge(base,JSON.parse(JSON.stringify(D)),remote);
    return JSON.stringify([m.txns.length,m.txns.filter(t=>t.feeOf).length,m.txns.reduce((a,t)=>a+t.amount,0)]);})()`);
  t('دمج مع نسخة قديمة: نفس السطور ونفس الفلوس والربط فضل', res==='[18,4,'+run("D.txns.reduce((a,t)=>a+t.amount,0)")+']', res);
  /* جهاز تاني مسح الحركة الأصلية بس (نسخة قديمة من البرنامج): الرسوم بتفضل لوحدها في السجل */
  run("D.txns=D.txns.filter(t=>t.id!=='m3');app.go('log');render();");
  t('رسوم حركتها اتمسحت من جهاز تاني: بتظهر صف لوحدها', txt(x).indexOf('عمولة سحب')>-1);
}
// عملية جديدة: الرسوم والجزء من حساب تاني ومصاريف التدبير والتحصيل
{const S=seed({_autoSince:'2026-09-01',
  txns:[
    TX({id:'a1',amount:100,cat:'food',account:'card',date:'2026-09-19',note:'أوردر',op:'o1'},3),
    TX({id:'a2',amount:20,cat:'food',account:'cash',date:'2026-09-19',note:'أوردر',partOf:'a1',op:'o1'},4),
    TX({id:'s1',amount:110,cat:'subs',account:'card',date:'2026-09-20',note:'اشتراك'},1),
    TX({id:'s2',amount:3.3,cat:'fees',account:'card',date:'2026-09-23',note:'مصاريف تدبير — اشتراك',arrFee:true},2),
    TX({id:'c1',amount:-40,cat:'lentcat',account:'cib',date:'2026-09-22',note:'تحصيل من سامي — سلفة'},5),
    TX({id:'c2',amount:-60,cat:'lentcat',account:'cib',date:'2026-09-22',note:'تحصيل من سامي — أكل'},6),
    TX({id:'c3',amount:-15,cat:'lentcat',account:'cash',date:'2026-09-22',note:'تحصيل من رامي — سلفة'},7),
    TX({id:'y1',kind:'yield',amount:-12,account:'cib',date:'2026-09-21',note:'عائد صندوق'},8)],
  ops:{o1:{f:'entry',b:'me',d:{kind:'expense',amount:'120',cat:'food',account:'card',note:'أوردر',date:'2026-09-19',partOn:true,partAcc:'cash',partAmt:'20'}}},
  subs:[{id:'su',name:'اشتراك',amount:110,cur:'EGP',cycle:'monthly',next:'2026-10-20',account:'card',cat:'subs',payments:[{d:'2026-09-20',t:'s1',paid:110,fee:3.3,feePending:false,feeTxn:'s2'}],dues:[]}],
  owed:[{id:'w1',who:'سامي',amount:40,got:true,gotTxns:['c1'],gotAmount:40,date:'2026-09-01'},{id:'w2',who:'سامي',amount:60,got:true,gotTxns:['c2'],gotAmount:60,date:'2026-09-02'},
    {id:'w3',who:'رامي',amount:15,got:true,gotTxns:['c3'],gotAmount:15,date:'2026-09-03'}]});
  const x=boot(S,NOW),run=x.run;run("app.go('log');render();");const v=txt(x);
  t('دفع من حسابين صف واحد: «كارت المشتريات 100 + كاش 20» بـ120', v.indexOf('كارت المشتريات 100 + كاش 20')>-1&&v.indexOf('−120')>-1&&v.indexOf('باقي الدفع')<0, v.slice(0,500));
  t('مصاريف التدبير جوه صف الاشتراك: 113.30 و«منها تدبير 3.30»', v.indexOf('منها تدبير 3.30')>-1&&v.indexOf('−113.30')>-1);
  t('يوم الاشتراك مجموعه فيه التدبير', /20 سبتمبر[^]*?مصروف 113.30/.test(v)||v.indexOf('مصروف 113.30')>-1);
  t('تحصيل من نفس الشخص في نفس اليوم صف واحد بـ+100 و«حاجتين»', v.indexOf('تحصيل من سامي حاجتين')>-1&&v.indexOf('+100')>-1&&/(سلفة، أكل|أكل، سلفة)/.test(v), v);
  t('تحصيل من شخص تاني صف لوحده', v.indexOf('تحصيل من رامي — سلفة')>-1);
  run("app.toggleColl('me|2026-09-22|'+pk('سامي'));");
  t('لما تفتح صف التحصيل: كل تحصيل سطر لوحده', /class="subrows"[\s\S]*تحصيل من سامي — أكل[\s\S]*تحصيل من سامي — سلفة/.test(x.V()));
  run("app.setF('acct','cash');");const vc=txt(x);
  t('فلتر الكاش: «باقي الدفع» لوحده بـ20', vc.indexOf('باقي الدفع')>-1&&vc.indexOf('−20')>-1);
  run("app.setF('acct','');");
  // البحث اللي بيطلّع عائد بس: من غير «مصروف 0»
  run("app.search('عائد صندوق');");const vs=ltxt(x);
  t('بحث طلّع عائد بس: «عملية واحدة · عائد −12» مش «مصروف 0»', vs.indexOf('عملية واحدة · عائد −12')>-1&&vs.indexOf('مصروف 0')<0, vs.slice(0,300));
  run("app.search('');app.setF('dir','out');app.search('عائد');");
  t('في «خارج» نفس الكلام', ltxt(x).indexOf('مصروف 0')<0&&ltxt(x).indexOf('عملية واحدة · عائد −12')>-1, ltxt(x).slice(0,200));
  run("app.search('');app.setF('dir','');app.search('تحصيل');");const vi=ltxt(x);
  t('بحث طلّع تحصيل بس: «راجع» بالمبلغ مش صفر', vi.indexOf('راجع 115')>-1, vi.slice(0,300));
  // الرئيسية: آخر حاجات بنفس الصفوف
  run("app.search('');app.go('home');render();");const vh=txt(x);
  t('الرئيسية: آخر حاجات صف واحد للدفع من حسابين', vh.indexOf('كارت المشتريات 100 + كاش 20')>-1&&vh.indexOf('باقي الدفع')<0);
}
// الرئيسية: «عدّل» على صف فيه رسوم بيفتح مكانه حتى لو سطوره بعد أول 6 سطور
{const L=[];for(let i=0;i<4;i++)L.push(TX({id:'h'+i,amount:10+i,cat:'food',account:'cash',date:'2026-09-2'+(4-i),note:'أكل '+i,op:'oh'+i,_q:20+i}),TX({id:'hf'+i,amount:0.5,cat:'fees',account:'cash',date:'2026-09-2'+(4-i),note:'رسوم',op:'oh'+i,_q:30+i}));
  L.push(TX({id:'hx',kind:'transfer',amount:600,account:'cib',to:'cash',date:'2026-09-19',op:'ohx',_q:40}),TX({id:'hxf',amount:5,cat:'fees',account:'cib',date:'2026-09-19',note:'عمولة سحب',op:'ohx',_q:41}));
  const ops={};for(let i=0;i<4;i++)ops['oh'+i]={f:'entry',b:'me',d:{kind:'expense',amount:String(10+i),cat:'food',account:'cash',note:'أكل '+i,date:'2026-09-2'+(4-i)}};
  ops.ohx={f:'entry',b:'me',d:{kind:'transfer',amount:'600',account:'cib',to:'cash',date:'2026-09-19',svFee:true,svFeeAmt:'5'}};
  const x=boot(seed({txns:L,ops:ops}),NOW),run=x.run;run("app.go('home');render();");
  t('الرئيسية: الصف الخامس هو السحب بعمولته', txt(x).indexOf('منها عمولة 5')>-1);
  run("openTxn='hx';app.startTxnEdit({stopPropagation(){}},'hx');");
  t('«عدّل» عليه بيفتح مكانه في الرئيسية', run("tab")==='home'&&run("editInline")==='hx', run("tab")+' '+run("editInline"));
}
done();
