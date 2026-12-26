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
{ // ---- كلام اتوحّد: مايرجعش القديم
  const s=require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
  t('«ماقدرتش» و«ماعملتش» و«لحد» بس', !/(^|[^ا])مقدرتش|معملتش|لغاية|مفيهوش/.test(s));
  t('زرار الحفظ «احفظ» في تأكيد المبلغ وتجديد الباقة', /app\.confirmFix\('\$\{t\.id\}'\)">احفظ</.test(s)&&/app\.lineRenew\('\$\{l\.id\}'\)">احفظ</.test(s));
}
done();
