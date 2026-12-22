// المراجعة الشاملة، المرحلة 1 — «فلوسي»: المرتجعات والمسح، والأقساط المتأخرة، ورقم السجل، واليوم لما يتغير
const {boot,seed,t,done}=require('./harness');
const E='{stopPropagation(){}}', at=d=>Date.parse(d+'T09:00:00Z');
function world(now,o){
  const s=seed(Object.assign({monthMode:'salary',salDay:25,officeOn:false,vehicles:[],txns:[{id:'sal0',book:'me',kind:'income',salary:true,amount:30,account:'cib',date:'2026-11-23',spl:'n'}]},o||{}));
  s.accounts=[{id:'cash',name:'كاش',opening:5000,scope:'me',atype:'cash'},{id:'cib',name:'بنك',opening:10000,scope:'me',atype:'bank'},
    {id:'card',name:'كارت المشتريات',opening:42000,limit:42000,credit:true,atype:'credit',stmtDay:20,graceDay:15,insure:false,scope:'me',secured:[],payFrom:'cib'}];
  const x=boot(s,at(now||'2026-12-01'));
  x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.exp=(f)=>{f=Object.assign({acc:'cash',cat:'eatout',amt:100},f);
    x.run(`app.go('add');app.setKind('expense');app.setAccount('${f.acc}');app.setCat('${f.cat}');app.dset('amount','${f.amt}');${f.pre||''};app.saveEntry();`);
    return x.run("D.txns.slice().sort((a,b)=>b._q-a._q).find(t=>t.kind==='expense'&&!t.partOf&&!t.arrOf).id");};
  x.rec=(items,f)=>{f=Object.assign({acc:'cash'},f);x.run(`app.go('scan');scan={stage:'review',items:${JSON.stringify(items)},merchant:'محل',date:today(),account:'${f.acc}',err:'',vchIds:[],voucherId:'',voucherAmt:'',disc:''};app.saveReceipt();`);
    return x.run("D.txns.slice().sort((a,b)=>b._q-a._q).find(t=>t.items).id");};
  x.bal=()=>x.J("balances('me')");x.del=id=>x.run(`app.delTxn(${E},'${id}')`);
  x.refund=(id,hold)=>{x.run(`app.confirmRefundBack('${id}')`);if(!hold)x.J("D.txns.filter(t=>t.refWait&&!t.refFee).map(t=>t.id)").forEach(r=>x.run(`app.refArrived('${r}')`));};
  x.cat=()=>{const m={};x.J("D.txns.filter(t=>t.kind==='expense').map(t=>breakdown(t))").forEach(P=>P.forEach(p=>{m[p.cat]=Math.round(((m[p.cat]||0)+p.amount)*100)/100;}));return m;};
  return x;
}
const clean=s=>{const o=JSON.parse(s);delete o._sv;return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));};   // ترتيب الخانات مش فرق
const undoOk=(x,act)=>{const b=clean(x.run('JSON.stringify(D)'));act();x.run('app.undoLast()');return clean(x.run('JSON.stringify(D)'))===b;};

{ const x=world(), id=x.exp({amt:500});x.refund(id);
  t('مرتجع وصل: الكاش رجع 5000', x.bal().cash===5000);
  t('مسح المصروف وتراجع: زي ما كان بالظبط', undoOk(x,()=>x.del(id)));
  x.del(id);t('مسح مصروف مرتجعه وصل: المرتجع بيتمسح معاه، ومفيش فلوس بتزيد', x.bal().cash===5000&&x.run('D.txns.length')===1, x.bal().cash); }
{ const x=world(), id=x.rec([{name:'أ',amount:100,cat:'grocery'},{name:'ب',amount:300,cat:'home'}]);
  x.run(`retDate=today();retAcct='';app.doReturn('${id}',0)`);x.J("D.txns.filter(t=>t.refWait).map(t=>t.id)").forEach(r=>x.run(`app.refArrived('${r}')`));
  t('صنف رجع: 4700', x.bal().cash===4700, x.bal().cash);
  x.refund(id);t('الفاتورة كلها رجعت بعده: الصنف مايرجعش مرتين (5000)', x.bal().cash===5000, x.bal().cash);
  const c=x.cat();t('والتصنيفين بقوا صفر', !c.grocery&&!c.home, JSON.stringify(c));
  t('مفيش «مستني مرتجع» تاني', !/مستني مرتجع/.test(x.run(`openTxn='${id}';txnRow(D.txns.find(t=>t.id==='${id}'))`)));
  x.run(`app.doReturn('${id}',1)`);t('ولا صنف يرجع لوحده بعدها', x.bal().cash===5000&&x.run("D.txns.filter(t=>t.retOf).length")===1); }
{ const x=world(), id=x.rec([{name:'أ',amount:100,cat:'grocery'},{name:'ب',amount:900,cat:'home'}]);x.exp({cat:'grocery',amt:500});x.refund(id);
  const c=x.cat();t('مرتجع فاتورة بتصنيفين: كل تصنيف يرجعله بتاعه', c.grocery===500&&!c.home, JSON.stringify(c)); }
{ // نصيب حد لسه مادفعش
  const S="app.setExtra(true);app.setOwed(true);app.setOwedKind('share');app.owedPerson(0,'name','زيزو');app.owedPerson(0,'amount','100')";
  const x=world(), id=x.exp({amt:300,cat:'eatout',pre:S}), ow=x.run('JSON.stringify(D.owed)');
  t('قبل المرتجع عليه 100', x.J('D.owed.map(o=>o.amount)').join()==='100');
  x.refund(id);t('الحاجة رجعت: مابقاش عليه حاجة، والصرف صفر', x.J('openOwed().length')===0&&x.bal().cash===5000&&!Object.values(x.cat()).some(v=>v), JSON.stringify(x.cat()));
  const rf=x.run("D.txns.find(t=>t.refundOf).id");t('مسح المرتجع وتراجع بالظبط', undoOk(x,()=>x.del(rf)));
  x.del(rf);t('المرتجع اتمسح: الـ100 رجعت عليه زي ما كانت', x.run('JSON.stringify(D.owed)')===ow, x.run('JSON.stringify(D.owed)'));
  x.refund(id);x.run(`app.startTxnEdit(${E},'${id}');app.dset('note','تعديل');app.saveEntry();`);
  t('تعديل المصروف بعد المرتجع مايرجّعش اللي عليه', x.J('openOwed().length')===0&&x.run("D.txns.some(t=>t.note==='تعديل')"));
  x.del(x.run("D.txns.find(t=>t.refundOf).id"));t('والمسح بعد التعديل بيرجّعه مرة واحدة', x.J('openOwed().map(o=>o.amount)').join()==='100', x.run('JSON.stringify(D.owed)')); }
{ // دفع 40 من الـ100 وبعدين الحاجة رجعت
  const S="app.setExtra(true);app.setOwed(true);app.setOwedKind('share');app.owedPerson(0,'name','زيزو');app.owedPerson(0,'amount','100')";
  const x=world(), id=x.exp({amt:300,pre:S});
  x.run("Object.assign(D.owed[0],{amount:60,gotAmount:40,orig:100,gotTxns:['g1']});D.txns.unshift({id:'g1',book:'me',kind:'expense',cat:'lentcat',amount:-40,account:'cash',date:today(),note:'تحصيل — x'});save();");
  x.refund(id);t('الباقي (60) مابقاش عليه', x.J('openOwed().length')===0);
  x.del(x.run("D.txns.find(t=>t.refundOf).id"));t('ومسح المرتجع بيرجّع الـ60', x.J('openOwed().map(o=>[o.amount,o.gotAmount])').join()==='60,40', x.run('JSON.stringify(D.owed)')); }
{ // تعديل بعد المرتجع واللي عليه دافع جزء، وتعديل نصيبه نفسه
  const S="app.setExtra(true);app.setOwed(true);app.setOwedKind('share');app.owedPerson(0,'name','زيزو');app.owedPerson(0,'amount','100')";
  const x=world(), id=x.exp({amt:300,pre:S});
  x.run("Object.assign(D.owed[0],{amount:60,gotAmount:40,orig:100,gotTxns:['g1']});D.txns.unshift({id:'g1',book:'me',kind:'expense',cat:'lentcat',amount:-40,account:'cash',date:today(),note:'تحصيل — x'});save();");
  x.refund(id);x.run(`app.startTxnEdit(${E},'${id}');app.dset('note','تعديل');app.saveEntry();`);
  t('دافع جزء: التعديل بعد المرتجع بيتحفظ ومايرجّعش الباقي', x.run("D.txns.some(t=>t.note==='تعديل')")&&x.J('openOwed().length')===0);
  x.del(x.run("D.txns.find(t=>t.refundOf).id"));t('ومسح المرتجع بيرجّع الـ60', x.J('openOwed().map(o=>[o.amount,o.gotAmount])').join()==='60,40', x.run('JSON.stringify(D.owed)'));
  const y=world(), i2=y.exp({amt:300,pre:S});y.refund(i2);y.run(`app.startTxnEdit(${E},'${i2}');app.owedPerson(0,'amount','150');app.saveEntry();`);
  t('نصيبه اتعدل بعد المرتجع: لسه مش عليه', y.J('openOwed().length')===0);
  y.del(y.run("D.txns.find(t=>t.refundOf).id"));t('ومسح المرتجع بيرجّعه بالنصيب الجديد', y.J('openOwed().map(o=>o.amount)').join()==='150', y.run('JSON.stringify(D.owed)')); }
{ // من حسابين
  const x=world(), id=x.exp({acc:'card',amt:300,pre:"app.setExtra(true);app.partOn('entry');app.partAcc('entry','cash');app.partSetAmt('entry','100')"});
  t('كارت 200 + كاش 100', x.bal().card===41800&&x.bal().cash===4900, JSON.stringify(x.bal()));
  x.run(`app.confirmRefundBack('${id}')`);t('المرتجع لكل حساب لوحده', x.J("D.txns.filter(t=>t.refundOf).map(t=>t.account+t.amount).sort()").join()==='card-200,cash-100');
  x.J("D.txns.filter(t=>t.refWait).map(t=>t.id)").forEach(r=>x.run(`app.refArrived('${r}')`));
  t('والعملية كلها رجعت', x.bal().card===42000&&x.bal().cash===5000&&!Object.values(x.cat()).some(v=>Math.abs(v)>0.01), JSON.stringify([x.bal(),x.cat()]));
  x.del(id);t('ومسحها بيمسح المرتجعين', x.run('D.txns.length')===1&&x.bal().card===42000); }
{ // تدبير اتأكد على شرا وعلى دفعة اشتراك
  const x=world();x.run("D.subs.push({id:'s1',name:'خدمة',amount:200,cur:'EGP',cycle:'monthly',next:'2026-12-01',account:'card',cat:'subs',payments:[],dues:[],people:[],myShare:null,owner:'me',arr:true});save();render();paySubFor='s1';paySubDate='2026-12-01';app.confirmPaySub('s1');");
  const p=x.J('D.subs[0].payments[0]');x.els.feein={value:'6'};x.run(`app.confirmFee('s1|${p.t}')`);
  t('الدفعة 200 وتدبيرها 6', x.bal().card===41794, x.bal().card);
  t('مسح وتراجع بالظبط', undoOk(x,()=>x.del(p.t)));
  x.del(p.t);t('مسح الدفعة بيمسح تدبيرها', x.bal().card===42000&&x.run('D.txns.length')===1&&!x.J('D.subs[0].payments[0]').feeTxn, x.bal().card);
  const id=x.exp({acc:'card',amt:1000});x.run(`D.txns.unshift({id:'ar',book:'me',kind:'expense',cat:'fees',arrFee:true,arrOf:'${id}',amount:30,account:'card',date:today(),note:'تدبير'});save();`);
  x.del(id);t('مسح شرا بيمسح تدبيره', x.bal().card===42000, x.bal().card); }
{ // مرتجع التزام اتدفع جزء منه من المصاريف
  const x=world();x.run("D.psplit={start:'2026-11-23',q:0,a0:0,l0:100,m0:15000,v:4};D.txns.forEach(t=>{t.spl=undefined;t._q=0;});save();");
  t('الالتزامات 100', x.J('partsCalc().l')===100);const id=x.exp({acc:'cib',cat:'bills',amt:400});
  t('فاتورة 400: الالتزامات 0 و300 من المصاريف', x.J('partsCalc().l')===0);const e=x.J('partsCalc().e');
  x.refund(id);t('المرتجع: 100 للالتزامات و300 للمصاريف', x.J('partsCalc().l')===100&&Math.abs(x.J('partsCalc().e')-e-300)<0.01, JSON.stringify(x.J('partsCalc()'))); }
{ // محجوز
  const x=world(), id=x.exp({amt:500});x.refund(id,1);const S=x.J('spendCalc()');
  t('مرتجع محجوز 500 في «ليك عند الناس»', S.R.some(i=>i.amt===500&&/^مرتجع محجوز — /.test(i.label)&&!/مرتجع — /.test(i.label.slice(13))), JSON.stringify(S.R)); }
{ // قسط سلفة متأخر
  const x=world('2026-12-20',{installments:[{id:'i1',name:'سلفة',mode:'plan',monthly:500,months:12,paid:1,day:10,when:'day',account:'cib',firstMonth:'2026-10',covered:'2026-10',payments:[{t:'z',d:'2026-10-10',m:'2026-10',amount:500}]}]});
  const n=()=>x.J("spendCalc().X.filter(i=>/قسط/.test(i.label)).map(i=>i.amt)");
  t('نوفمبر وديسمبر متأخرين: محجوز 1000', n().reduce((a,b)=>a+b,0)===1000, JSON.stringify(n()));
  x.run("D.installments[0].covered='2026-12';save();");t('المدفوع لحد ديسمبر: مفيش قبل 25 ديسمبر', n().length===0, JSON.stringify(n())); }
{ // دفعة اشتراك بتاع حد تاني اتعدل مبلغها
  const x=world();x.run("D.subs.push({id:'s1',name:'خدمة',amount:200,cur:'EGP',cycle:'monthly',next:'2026-12-01',account:'cib',cat:'subs',payments:[],dues:[],people:[],owner:'other',ownerName:'زيزو'});save();render();paySubFor='s1';paySubDate='2026-12-01';app.confirmPaySub('s1');");
  const id=x.J('D.subs[0].payments[0]').t;t('عليه 200', x.J('D.subs[0].dues[0]').amount===200);
  x.run(`app.startTxnEdit(${E},'${id}');eTxn.amount='250';app.saveTxnEdit('${id}');`);
  t('الدفعة بقت 250: عليه 250، والتزامك صفر', x.J('D.subs[0].dues[0]').amount===250&&x.run(`liabOf(D.txns.find(t=>t.id==='${id}'))`)===0, JSON.stringify(x.J('D.subs[0].dues'))); }
{ // شهادة خلصت مدتها
  const C=e=>({certs:[{id:'c1',name:'ش',amount:10000,monthly:100,day:10,start:'2025-12-10',end:e,account:'cib',covered:'2026-12',payments:[]}]});
  t('شهادة شغالة بتجيب 100', world('2026-12-20',C('2028-12-10')).J('assetsInfo().C.m')===100);
  const a=world('2026-12-20',C('2026-12-10')).J('assetsInfo().C');t('خلصت مدتها: قيمتها موجودة ومابتجيبش عائد', a.v===10000&&a.m===0, JSON.stringify(a)); }
{ // السجل: القسط في كشفه، والتحصيل في شهر صرفته
  const S={monthMode:'cal',txns:[{id:'b1',book:'me',kind:'expense',amount:1200,cat:'home',account:'card',date:'2026-11-10',insBuy:'i1',note:'غسالة'},{id:'e1',book:'me',kind:'expense',amount:300,cat:'eatout',account:'cash',date:'2026-11-12'},
      {id:'g1',book:'me',kind:'expense',amount:-100,cat:'lentcat',account:'cash',date:'2026-12-02',note:'تحصيل'}],
    owed:[{id:'o1',who:'زيزو',amount:100,got:true,gotOn:'2026-12-02',srcTxn:'e1',gotTxns:['g1']}],
    installments:[{id:'i1',mode:'bank',name:'غسالة',principal:1200,months:6,monthly:200,rate:0,src:'card',firstKey:'2026-11',buyDate:'2026-11-10',paid:0,payments:[]}]};
  const x=world('2026-12-21',S);const hd=m=>{x.run(`app.setBook('me');app.go('log');fMonth='${m}';render()`);return x.V().replace(/<[^>]+>/g,'');};
  const nov=x.J("periodSummary('2026-11-01','2026-11-30').spent"), dec=x.J("periodSummary('2026-12-01','2026-12-31').spent");
  t('نوفمبر: قسط 200 + 300 − 100 = 400، وديسمبر: قسط 200', nov===400&&dec===200, nov+' '+dec);
  t('السجل نوفمبر 400 زي الرئيسية', /مصروف 400 ·/.test(hd('2026-11'))&&/من غير 100 رجعولك في شهر تاني/.test(hd('2026-11')), hd('2026-11').match(/مصروف .{0,120}/)[0]);
  t('والسجل ديسمبر 200', /مصروف 200 ·/.test(hd('2026-12'))&&/200 أقساط نزلت في الكشف/.test(hd('2026-12')), hd('2026-12').match(/(مصروف|راجع) .{0,120}/)[0]); }
{ // البرنامج مفتوح واليوم اتغير
  const x=world('2026-12-10',{officeOn:true});x.run("app.go('add');app.setKind('expense');");x.run("app.go('home')");x.setNow(at('2026-12-12'));
  x.run("app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('eatout');app.dset('amount','100');app.saveEntry();");
  t('التسجيل بتاريخ النهارده مش يوم ما البرنامج اتفتح', x.run("D.txns.find(t=>t.amount===100).date")==='2026-12-12');
  t('والمكتب والتقفيل كمان', x.run('draftO.date')==='2026-12-12'&&x.run('closeTo')==='2026-12-12');
  x.run("app.go('add');app.setDate('2026-12-05');");x.setNow(at('2026-12-13'));x.run('render()');t('تاريخ اخترته بنفسك بيفضل', x.run('draft.date')==='2026-12-05'); }
done();
