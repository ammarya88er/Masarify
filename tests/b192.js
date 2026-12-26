// الشكل ومراجعة الدفعات (أول جزء): «كرّر» على عملية قديمة رسومها سطر لوحده، «خصم محتاج تفاصيل»، سبب قفل حفظ الفاتورة، وكلام اتوحّد
const {boot,seed,t,done}=require('./harness');
const EV='{stopPropagation(){}}', NOW=Date.UTC(2026,8,16,12), TX=h=>h.replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const mk=o=>{const x=boot(seed(Object.assign({monthMode:'cal'},o||{})),NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');return x;};

{ // ---- «كرّر»: عملية بخانات قديمة (من غير v:2) ورسومها سطر لوحده
  const old=(amt,fee)=>({txns:[{id:'a',op:'oa',book:'me',kind:'expense',amount:amt,account:'cib',cat:'home',date:'2026-09-01',note:'مكنسة',_q:1},
      {id:'f',book:'me',kind:'expense',amount:fee,account:'cib',cat:'fees',date:'2026-09-01',note:'عمولة تحويل',feeOf:'a',_q:2}],
    ops:{oa:{f:'entry',b:'me',d:{kind:'expense',amount:String(amt),cat:'home',account:'cib',note:'مكنسة',date:'2026-09-01'}}}});
  const go=(amt,fee)=>{const x=mk(old(amt,fee));x.run(`app.setBook('me');app.go('log');app.rptTxn(${EV},'a')`);return x;};
  let x=go(2000,2);
  t('«كرّر»: الرسوم القديمة بتيجي معاه', x.run('draft.hasFee')===true&&Number(x.run('draft.feeAmt'))===2, x.run('draft.feeAmt'));
  t('والأصل مااتغيرش', x.J("D.txns.find(z=>z.id==='f').feeOf")==='a'&&x.run('feeKidEd')==='');
  const b0=x.B('me','cib');x.run('app.dset("amount","3000")');x.run('app.saveEntry()');
  t('المبلغ اتغير: الرسوم المحسوبة لوحدها مشيت معاه (3000 + 3)', Math.abs(x.B('me','cib')-(b0-3003))<0.005, b0-x.B('me','cib'));
  x=go(2000,7);t('رسوم كتبتها بإيدك بتفضل زي ما هي', Number(x.run('draft.feeAmt'))===7&&!x.run('draft.feeAuto'));
  { // تحويل قديم: كاش من البنك بعمولة سحب في سطر لوحده
    const o={txns:[{id:'a',op:'oa',book:'me',kind:'transfer',amount:500,account:'cib',to:'cash',date:'2026-09-01',note:'',_q:1},{id:'f',book:'me',kind:'expense',amount:5,account:'cib',cat:'fees',date:'2026-09-01',note:'عمولة سحب',feeOf:'a',_q:2}],
      ops:{oa:{f:'entry',b:'me',d:{kind:'transfer',amount:'500',account:'cib',to:'cash',date:'2026-09-01'}}}};
    const y=mk(o);y.run(`app.setBook('me');app.go('log');app.rptTxn(${EV},'a')`);
    t('والتحويل زيه', y.run('draft.svFee')===true&&Number(y.run('draft.svFeeAmt'))===5, y.run('draft.svFeeAmt'));}
  { // والتعديل زي ما كان: السطر القديم بيدخل في العملية
    const y=mk(old(2000,2));y.run("openOp('oa')");t('«عدّل» لسه بيفتح على الرسوم ومربوط بسطرها', y.run('draft.hasFee')===true&&y.run('feeKidEd')==='f');}
}
{ // ---- «خصم محتاج تفاصيل»
  const x=mk({txns:[{id:'n1',book:'me',kind:'expense',needs:true,amount:445,account:'cib',date:'2026-09-15',place:'MART',note:'',_q:1},{id:'n2',book:'me',kind:'transfer',needs:true,amount:500,account:'cib',date:'2026-09-15',note:'سحب',_q:2}].concat(
    ['home','grocery','transport','health','out'].map((c,i)=>({id:'c'+i,book:'me',kind:'expense',amount:10+i,account:'cash',cat:c,date:'2026-09-1'+i,note:'x',_q:3+i})))});
  x.run("app.setBook('me');app.go('home');alertsOpen=true;render();app.startNeeds('n1')");
  const n=()=>(x.V().match(/app\.ndPick\('cat',v\)/g)||[]).length, n0=n();
  t('التصنيفات: الأكتر استخدامًا و«كل التصنيفات»', /catAllOpen\('ndcat'\)/.test(x.V())&&n0<=10, n0);
  x.run("app.catAllOpen('ndcat')");t('«كل التصنيفات» بيفتحهم كلهم من غير المقفولين', n()===x.J('D.cats.length')-x.J('LOCKED.length')&&n()>n0, n());
  const has=c=>x.V().indexOf("ndPick('cat',v)))(v))('"+c+"')")>-1;
  t('«فلوس عند الناس» و«اشتراكات» مش فيهم، و«بيت» فيهم', has('home')&&!has('lentcat')&&!has('subs'));
  x.run("app.startNeeds('n1');app.startNeeds('n2')");const h=x.V().split('اتحولت لأنهي حساب؟')[1].split('ndsave')[0];
  t('الحساب اللي الفلوس خرجت منه مش معروض', !/ndTo[^>]*'cib'/.test(h)&&/'cash'/.test(h));
}
{ // ---- الفاتورة: صنف من غير تصنيف وحساب مااتختارش، الاتنين بيتقالوا
  const x=mk({});x.run("app.setBook('me');app.go('scan');app.manualBill();scan.items=[{name:'حاجة',amount:20,cat:'',qty:1}];scan.merchant='محل';render()");
  t('السطر بيقول الحساب ناقص كمان', /فاضل: [^<]*دفعت من إيه/.test(x.V())&&/id="catneed">/.test(x.V()));
  x.run("scan.items[0].off=true;scan.items[0].cat='home';render()");t('صنف واحد للعهدة: «هيتسجل … لوحده»', /صنف واحد للعهدة[^]*هيتسجل في دفتر [^<]* لوحده\./.test(x.V()));
  x.run("scan.items.push({name:'تاني',amount:5,cat:'home',qty:1,off:true});render()");t('واتنين: «هتتسجل … لوحدها»', /صنفين للعهدة[^]*هتتسجل في دفتر [^<]* لوحدها\./.test(x.V()));
}
{ // ---- «ضيف قسط» على الكارت: من غير تصنيف مايتحفظش
  const x=mk({});x.run("app.setBook('me');app.go('wallet');app.setWtab('ins');showIns=true;app.insSrc('card');app.insSet('name','غسالة');app.insSet('total','12000');app.insSet('months','12');app.insSet('monthly','1100');render()");
  t('قسط على الكارت من غير تصنيف: الحفظ مقفول والسبب ظاهر', x.run('insOk()')===false&&/التصنيف/.test(x.run('FWHY.inssave()')), x.run('FWHY.inssave()'));
  x.run("insDraft.cat='home';render()");t('ومع التصنيف بيتفتح', x.run('insOk()')===true&&x.run('FWHY.inssave()')==='');
}
{ // ---- السنة بتبان بس لو مش السنة دي، والمتسجل بسنته
  const x=mk({});
  t('السنة دي: من غير سنة، وغيرها بسنتها', x.run("dayLabel('2026-12-24')+'|'+dayLabel('2027-01-03')+'|'+mLabel('2026-12')+'|'+mLabel('2025-12')")==='24 ديسمبر|3 يناير 2027|ديسمبر|ديسمبر 2025');
  t('ملاحظات السطور بسنتها', x.run("mFull('2026-12')+'|'+dayFull('2026-12-24')")==='ديسمبر 2026|24 ديسمبر 2026');
  const s=require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
  const bad=s.split('\n').filter(l=>/note:[^\n]*\b(dayLabel|mLabel)\(/.test(l)&&!/cloMsg/.test(l));t('مفيش ملاحظة بتتخزن من غير سنتها', bad.length===0, bad.map(l=>l.trim().slice(0,120)).join(' || '));
}
{ // ---- سداد الكارت: المبلغ على الزرار، وبيمشي مع الكتابة
  const x=mk({txns:[{id:'p',book:'me',kind:'expense',amount:900,account:'card',cat:'home',date:'2026-09-10',note:'حاجة',_q:1}]});
  x.run("app.setBook('me');app.go('wallet');app.startPayCard('card')");
  t('الزرار «احفظ — 900 جنيه»', /احفظ — 900 جنيه/.test(TX(x.V())));
  x.run("app.payCardMode('part');app.payCardSet('amount','250')");t('«مبلغ تاني»: بيمشي مع اللي كتبته', TX(x.run('LIVE.paycbtn()')).trim()==='احفظ — 250 جنيه');
  x.run("app.payCardSet('amount','')");t('فاضي: «احفظ» بس', x.run('LIVE.paycbtn()')==='احفظ');
}
{ // ---- مركباتي: مفيش «مفيش صيانات» فوق صيانة مسجلة
  const v=ml=>({vehicles:[{id:'v1',name:'سكوتر',type:'scooter',maintLog:ml}]}),go=ml=>{const x=mk(v(ml));x.run("app.setBook('me');app.go('wallet');app.setWtab('veh')");return x.V();};
  t('صيانة بإيدك: السطر مابيظهرش', !/مفيش صيانات مسجلة/.test(go([{id:'m1',part:'oil',odo:8000,date:'2026-09-10'}]))&&/عند <span class="n">8,000/.test(go([{id:'m1',part:'oil',odo:8000,date:'2026-09-10'}])));
  t('ومن غير أي صيانة بيظهر', /مفيش صيانات مسجلة/.test(go([])));
}
{ // ---- رخصة خلصت: «كانت بتنتهي»
  const x=mk({});const g=d=>{x.run(`app.setBook('me');app.go('wallet');app.setWtab('veh');app.setLicExp('${d}');render()`);return x.V();};
  t('خلصت: «كانت بتنتهي»، ولسه: «بتنتهي»', />كانت بتنتهي 1 سبتمبر</.test(g('2026-09-01'))&&/>بتنتهي 1 أكتوبر</.test(g('2026-10-01')));
}
{ // ---- «إمبارح / النهارده»: من غير سنة لازقة فيها أول يناير، ومن غير «يوم» قبلها
  const x=boot(seed({monthMode:'cal'}),Date.UTC(2027,0,1,12));
  t('أول يناير: «إمبارح» من غير 2026، واليوم اللي قبله بسنته', x.run("dLabelY('2026-12-31')+'|'+dLabelY('2026-12-30')+'|'+spanY('2026-12-31','2027-01-01')")==='إمبارح|30 ديسمبر 2026|من إمبارح لحد النهارده', x.run("dLabelY('2026-12-31')"));
  t('«يوم» قبل الرقم بس', x.run("onDayY('2027-01-01')+'|'+onDayY('2026-12-31')+'|'+onDayY('2026-12-30')")==='النهارده|إمبارح|يوم 30 ديسمبر 2026');
}
{ // ---- البحث بالرقم المكتوب على الصف لما يكون فيه أكتر من سطر
  const x=mk({txns:[
    {id:'c1',book:'me',kind:'expense',amount:-100,account:'cash',cat:'owed',date:'2026-09-10',note:'زيزو — غدا',_q:1},{id:'c2',book:'me',kind:'expense',amount:-250,account:'cash',cat:'owed',date:'2026-09-10',note:'زيزو — هدية',_q:2},
    {id:'m',book:'me',kind:'expense',amount:400,account:'cib',cat:'home',date:'2026-09-09',note:'مكنسة',_q:3},{id:'f',book:'me',kind:'expense',amount:0.5,account:'cib',cat:'fees',date:'2026-09-09',note:'عمولة تحويل',feeOf:'m',_q:4},
    {id:'p',book:'me',kind:'expense',amount:380,account:'cib',cat:'home',date:'2026-09-08',note:'طلب',_q:5},{id:'p2',book:'me',kind:'expense',amount:120,account:'cash',cat:'home',date:'2026-09-08',note:'طلب',partOf:'p',_q:6},
    {id:'z',book:'me',kind:'expense',amount:77,account:'cash',cat:'home',date:'2026-09-07',note:'حاجة لوحدها',_q:7}],
    owed:[{id:'o1',who:'زيزو',amount:100,got:true,gotTxns:['c1'],date:'2026-09-01'},{id:'o2',who:'زيزو',amount:250,got:true,gotTxns:['c2'],date:'2026-09-01'}]});
  x.run("app.setBook('me');app.go('log')");const S=v=>{x.run(`q='${v}'`);return TX(x.run('logList()'));};
  t('350: صف التحصيل كله', /تحصيل من زيزو/.test(S('350'))&&/350/.test(S('350'))&&!/مكنسة|لوحدها/.test(S('350')), S('350'));
  t('400.5: العملية برسومها', /مكنسة/.test(S('400.5'))&&/400\.50/.test(S('400.5'))&&!/طلب/.test(S('400.5')), S('400.5'));
  t('500: الدفع من حسابين، و120 لسه بيلاقي جزءه', /طلب/.test(S('500'))&&!/مكنسة/.test(S('500'))&&/120/.test(S('120')), S('500'));
  t('ورقم مش موجود: مفيش نتايج', /مفيش نتايج/.test(S('351')), S('351'));
}
{ // ---- سجل فاضي خالص، وسعر صنف طويل، وتحويل المكتب بنفس اسم الحساب في الناحيتين
  const x=mk({txns:[]});x.run("app.setBook('me');app.go('log')");t('مفيش أي عملية: «لسه مفيش عمليات»', /لسه مفيش عمليات/.test(x.run('logList()')));
  const y=mk({});t('السعر الطويل بيصغر', y.run("[prFs('1234.75'),prFs('12345.75'),prFs('123456.75')].join('|')")==='|font-size:12.5px|font-size:11px');
  y.run("app.setBook('office');app.go('add');app.oKind('xfer');app.oAccount('ocash')");
  t('«لأنهي حساب؟» في المكتب: «نصيب المكتب في …»', /نصيب المكتب/.test(y.V().split('لأنهي حساب؟')[1]||''), TX(y.V().split('لأنهي حساب؟')[1]||'').slice(0,200));
}
{ // ---- كلام اتوحّد: مايرجعش القديم
  const s=require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
  t('«ماقدرتش» و«ماعملتش» و«لحد» بس', !/(^|[^ا])مقدرتش|معملتش|لغاية|مفيهوش/.test(s));
  t('«جددت بدري» و«ماسجلتش» و«اقفل» بس', !/خلصت بدري|(^|[^ا])مسجلتش|اقفل التعديل|تراكمي ويبان|خلال الربع\.</.test(s));
  t('زرار الحفظ «احفظ» في تأكيد المبلغ وتجديد الباقة', /app\.confirmFix\('\$\{t\.id\}'\)">احفظ</.test(s)&&/app\.lineRenew\('\$\{l\.id\}'\)">احفظ</.test(s));
}
done();
