// المراجعة الشاملة، المرحلة 1 — المرتجعات لما الحالات تتقابل: حسابين + صنف رجع + تعديل + مسح + نصيب حد
const {boot,seed,t,done}=require('./harness');
const E='{stopPropagation(){}}', at=d=>Date.parse(d+'T09:00:00Z');
function world(now,o){
  const s=seed(Object.assign({monthMode:'salary',salDay:25,officeOn:false,vehicles:[],txns:[{id:'sal0',book:'me',kind:'income',salary:true,amount:30,account:'cib',date:'2026-11-23',spl:'n'}]},o||{}));
  s.accounts=[{id:'cash',name:'كاش',opening:5000,scope:'me',atype:'cash'},{id:'cib',name:'بنك',opening:10000,scope:'me',atype:'bank'},
    {id:'card',name:'كارت المشتريات',opening:42000,limit:42000,credit:true,atype:'credit',stmtDay:20,graceDay:15,insure:false,scope:'me',secured:[],payFrom:'cib'}];
  const x=boot(s,at(now||'2026-12-01'));
  x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.main=()=>x.run("(D.txns.slice().sort((a,b)=>b._q-a._q).find(t=>t.op&&t.kind==='expense'&&!t.partOf&&!t.feeOf)||{}).id");
  x.exp=f=>{f=Object.assign({acc:'cash',cat:'eatout',amt:100},f);
    x.run(`app.go('add');app.setKind('expense');app.setAccount('${f.acc}');app.setCat('${f.cat}');app.dset('amount','${f.amt}');${f.pre||''};app.saveEntry();`);return x.main();};
  x.rec=(items,f)=>{f=Object.assign({acc:'cash',more:''},f);
    x.run(`app.go('scan');scan={stage:'review',items:${JSON.stringify(items)},merchant:'محل',date:today(),account:'${f.acc}',err:'',vchIds:[],voucherId:'',voucherAmt:'',disc:''${f.more}};app.saveReceipt();`);return x.main();};
  x.arr=()=>x.J("D.txns.filter(t=>t.refWait&&!t.refFee).map(t=>t.id)").forEach(r=>x.run(`app.refArrived('${r}')`));
  x.ret=(id,ix,acc)=>{x.run(`retDate=today();retAcct='${acc||''}';app.doReturn('${id}',${ix})`);};
  x.refund=(id,hold)=>{x.run(`app.confirmRefundBack('${id}')`);if(!hold)x.arr();};
  x.bal=()=>{const b=x.J("balances('me')");return [b.cash,b.cib,b.card].join();};x.del=id=>x.run(`app.delTxn(${E},'${id}')`);
  x.part=()=>x.run("(D.txns.find(t=>t.partOf)||{}).id");
  x.edit=(id,js)=>x.run(`app.startTxnEdit(${E},'${id}');${js||''};app.saveEntry()`);
  x.chip=id=>/مستني مرتجع/.test(x.run(`openTxn='${id}';txnRow(D.txns.find(t=>t.id==='${id}'))`));
  x.cat=()=>{const m={};x.J("D.txns.filter(t=>t.kind==='expense').map(t=>breakdown(t))").forEach(P=>P.forEach(p=>{m[p.cat]=Math.round(((m[p.cat]||0)+p.amount)*100)/100;}));return m;};
  return x;
}
const clean=s=>{const o=JSON.parse(s);delete o._sv;return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));};
const undoOk=(x,act)=>{const b=clean(x.run('JSON.stringify(D)'));act();x.run('app.undoLast()');return clean(x.run('JSON.stringify(D)'))===b;};
const TWO="app.setExtra(true);app.partOn('entry');app.partAcc('entry','cash');app.partSetAmt('entry','100')";
const ITS=[{name:'أ',amount:200,cat:'grocery'},{name:'ب',amount:100,cat:'home'}], R2=",partOn:true,partAcc:'cash',partAmt:'100'";
const CLEAR='5000,10030,42000';

{ // 1: صنف رجع + حسابين: من أي سطر، مفيش رجوع مرتين
  const x=world(), id=x.rec(ITS,{acc:'card',more:R2});t('كارت 200 + كاش 100', x.bal()==='4900,10030,41800', x.bal());
  x.ret(id,0);x.ret(id,1,'cash');x.arr();t('الصنفين رجعوا لوحدهم: كله رجع', x.bal()===CLEAR, x.bal());
  t('مفيش «مستني مرتجع» على أي سطر', !x.chip(id)&&!x.chip(x.part()));
  x.refund(x.part());t('ولا فلوس تزيد لو اتنده من «باقي الدفع»', x.bal()===CLEAR, x.bal()); }
{ const x=world(), id=x.rec(ITS,{acc:'card',more:R2});x.run(`app.toggleRefundWait(${E},'${x.part()}')`);
  t('«مستني مرتجع» من «باقي الدفع» بيتعلّم على العملية كلها', x.run(`!!D.txns.find(t=>t.id==='${id}').refundSince`)===true);
  x.refund(x.part());t('ومرتجعها بيرجّع الحسابين', x.bal()===CLEAR&&x.J("D.txns.filter(t=>t.refundOf).length")===2, x.bal()); }
{ // 2: مافضلش حاجة على السطر الأساسي
  const x=world(), id=x.rec(ITS,{acc:'card',more:R2});x.ret(id,0);x.arr();x.refund(id);
  t('صنف 200 رجع على الكارت وبعده الباقي كله: كله رجع', x.bal()===CLEAR, x.bal());
  t('السطرين متعلّمين إنهم رجعوا', x.J("D.txns.filter(t=>t.op).map(t=>!!t.refundDone)").join()==='true,true');
  x.ret(id,1);x.arr();t('والصنف التاني مايرجعش تاني', x.bal()===CLEAR&&x.J("D.txns.filter(t=>t.retOf).length")===1, x.bal()); }
{ // 3: من حسابين لحساب بعد المرتجع، والعكس
  const x=world(), id=x.exp({acc:'card',amt:300,pre:TWO});x.refund(id);
  x.run(`app.startTxnEdit(${E},'${id}');app.setExtra(false);app.saveEntry();`);
  t('اتعدلت لحساب واحد: المرتجعين لسه مربوطين بيها', x.J("D.txns.filter(t=>t.partOf).length")===0&&x.J(`D.txns.filter(t=>t.refundOf==='${id}').length`)===2);
  t('والصرف صفر', !Object.values(x.cat()).some(v=>v), JSON.stringify(x.cat()));
  t('مسحها وتراجع بالظبط', undoOk(x,()=>x.del(id)));x.del(id);t('ومسحها بيمسح المرتجعين', x.bal()===CLEAR&&x.run('D.txns.length')===1, x.bal());
  const y=world(), i2=y.exp({acc:'card',amt:300});y.refund(i2);y.run(`app.startTxnEdit(${E},'${i2}');${TWO};app.saveEntry();`);
  t('من حساب لحسابين بعد المرتجع: مفيش مرتجع تاني', !y.chip(i2)&&!y.chip(y.part()));const b=y.bal();y.refund(y.part());t('والفلوس ماتزيدش', y.bal()===b);
  y.del(i2);t('ومسحها بيرجّع كل حاجة', y.bal()===CLEAR, y.bal()); }
{ // المرتجع من حسابين سطرين بيتمسحوا مع بعض
  const x=world(), id=x.exp({acc:'card',amt:300,pre:TWO});x.refund(id);const rp=x.run("D.txns.find(t=>t.refundOf&&t.account==='cash').id");
  t('الزرار بيقول «امسح العملية كلها»', /امسح العملية كلها/.test(x.run(`openTxn='${rp}';txnRow(D.txns.find(t=>t.id==='${rp}'))`)));
  t('مسح سطر من المرتجع وتراجع بالظبط', undoOk(x,()=>x.del(rp)));
  x.del(rp);t('المرتجع كله اتلغى والعملية زي ما كانت', x.bal()==='4900,10030,41800'&&x.chip(id)&&!x.J("D.txns.some(t=>t.refundDone)"), x.bal()); }
{ // 4: مسح صنف رجع وبعده الفاتورة كلها رجعت
  const x=world(), id=x.rec(ITS);x.ret(id,0);x.arr();x.refund(id);const r=x.run("D.txns.find(t=>t.retOf).id"), b=x.bal();
  x.del(r);t('الصنف مايتمسحش لوحده', x.bal()===b&&x.J("D.txns.some(t=>t.retOf)"));
  x.del(x.run("D.txns.find(t=>t.refundOf).id"));x.del(r);t('بعد مسح المرتجع الكبير يتمسح، والفاتورة ترجع كاملة', x.bal()==='4700,10030,42000'&&x.chip(id), x.bal()); }
{ // 5: الالتزامات بعد صنف رجع
  const PS="D.psplit={start:'2026-11-23',q:0,a0:0,l0:L0,m0:15000,v:4};D.txns.forEach(t=>{t.spl=undefined;t._q=0;});save();", l=x=>x.J('partsCalc().l');
  const x=world();x.run(PS.replace('L0','1000'));const id=x.rec([{name:'أ',amount:300,cat:'bills'},{name:'ب',amount:100,cat:'grocery'}]);
  t('فواتير 300 من 400: الالتزامات 700', l(x)===700, l(x));x.ret(id,1);x.arr();t('البقالة رجعت: لسه 700', l(x)===700);
  x.refund(id);t('والباقي رجع: 1000', l(x)===1000, l(x));
  const z=world();z.run(PS.replace('L0','1000'));const i3=z.rec([{name:'أ',amount:300,cat:'bills'},{name:'ب',amount:100,cat:'grocery'}]);z.ret(i3,0);z.arr();
  t('الفواتير رجعت لوحدها: 1000', l(z)===1000, l(z));z.refund(i3);t('والبقالة رجعت بعدها: لسه 1000', l(z)===1000, l(z));
  /* على الكارت: 400 فواتير، جزء الالتزامات فيه 100 بس وقت السداد، وبعدها رجعت، وفيه التزام تاني على الكارت */
  const y=world();y.run(PS.replace('L0','100'));const c1=y.exp({acc:'card',cat:'bills',amt:400});
  const pay=v=>y.run(`D.txns.unshift({id:uid(),book:'me',kind:'transfer',account:'cib',to:'card',amount:${v},date:today()});stampQ();save();`);pay(400);
  t('السداد خد الـ100 كلها', l(y)===0, l(y));y.run("D.txns.unshift({id:'sv',book:'me',kind:'income',amount:1500,spl:'n',sr:1,icat:'salary',account:'cib',date:today()});stampQ();save();");
  t('دخل جديد: 500', l(y)===500, l(y));y.exp({acc:'card',cat:'bills',amt:400});y.refund(c1);pay(0.01);
  t('400 رجعوا غطّوا الالتزام التاني: الجزء بيوفّر الـ100 اللي اتاخدت منه بس', Math.abs(l(y)-200)<0.02, l(y)); }
{ // 6: التنبيه
  const x=world(), id=x.rec(ITS,{acc:'card',more:R2}), txt=()=>{x.run("app.go('home')");return x.V().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');};
  x.run(`app.toggleRefundWait(${E},'${id}')`);t('المبلغ كله (300) وبالحسابين', /مستني مرتجع · من النهارده · كارت المشتريات و ?كاش 300 جنيه/.test(txt()), (txt().match(/مستني مرتجع .{0,70}/)||[])[0]);
  x.ret(id,0);t('بعد ما صنف رجع: 100', /مستني مرتجع · من النهارده · كاش 100 جنيه/.test(txt()), (txt().match(/مستني مرتجع .{0,70}/)||[])[0]);
  x.ret(id,1);t('كل الأصناف رجعت: التنبيه راح', !/مستني مرتجع ·/.test(txt())); }
{ // 7: الشهادة
  const C=(e,cov)=>({certs:[{id:'c1',name:'ش',amount:10000,monthly:100,day:10,start:'2025-12-10',end:e,account:'cib',covered:cov||'2026-12',payments:[]}]});
  const v=x=>{x.run("app.go('assets');atab='certs';render()");return x.V().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');};
  const a=world('2026-12-20',C('2026-12-10'));t('مدتها خلصت: «عائد الشهر» 0 ومفيش عائد جاي', /10,000 الإجمالي 0 عائد الشهر/.test(v(a))&&/مدتها خلصت 10 ديسمبر/.test(v(a))&&!/العائد الجاي/.test(v(a)), v(a).slice(0,260));
  const b=world('2026-12-09',C('2026-12-10'));t('قبل ما تخلص بيوم وآخر عائد نزل: لسه 100', b.J('assetsInfo().C.m')===100&&/100 عائد الشهر/.test(v(b))&&/تجديد 10 ديسمبر/.test(v(b))); }
{ // 8: تغيير بعد المرتجع في اللي كان على حد
  const S="app.setExtra(true);app.setOwed(true);app.setOwedKind('share');app.owedPerson(0,'name','زيزو');app.owedPerson(0,'amount','100')";
  const x=world(), id=x.exp({amt:300,pre:S});
  x.run("Object.assign(D.owed[0],{amount:60,gotAmount:40,orig:100,gotTxns:['g1']});D.txns.unshift({id:'g1',book:'me',kind:'expense',cat:'lentcat',amount:-40,account:'cash',date:today(),note:'تحصيل — x'});save();");
  x.refund(id);t('مسح التحصيل بعد المرتجع وتراجع بالظبط', undoOk(x,()=>x.del('g1')));x.del('g1');x.del(x.run("D.txns.find(t=>t.refundOf).id"));
  t('تحصيل اتمسح وبعده المرتجع: عليه الـ100 كلها', x.J('openOwed().map(o=>o.amount)').join()==='100', x.run('JSON.stringify(D.owed)'));
  const y=world();y.run("D.subs.push({id:'s1',name:'خدمة',amount:200,cur:'EGP',cycle:'monthly',next:'2026-12-01',account:'cib',cat:'subs',payments:[],dues:[],people:[],owner:'other',ownerName:'زيزو'});save();render();paySubFor='s1';paySubDate='2026-12-01';app.confirmPaySub('s1');");
  const p=y.J('D.subs[0].payments[0]').t;y.refund(p);y.run(`app.startTxnEdit(${E},'${p}');eTxn.amount='250';app.saveTxnEdit('${p}');`);y.del(y.run("D.txns.find(t=>t.refundOf).id"));
  t('الدفعة اتعدلت لـ250 بعد المرتجع، والمرتجع اتمسح: عليه 250', y.J('D.subs[0].dues.map(d=>d.amount)').join()==='250');
  const z=world(), i2=z.exp({amt:300});z.refund(i2);z.run(`app.startTxnEdit(${E},'${i2}');${S};app.saveEntry();`);t('شخص اتضاف بعد ما الحاجة رجعت: مش عليه حاجة', z.J('openOwed().length')===0); }
{ // 9 و10: اليوم اتغير
  const x=world('2026-12-10',{officeOn:true}), id=x.exp({amt:100});x.run(`app.startTxnEdit(${E},'${id}')`);x.setNow(at('2026-12-12'));x.run('render()');
  t('عملية بتتعدل: تاريخها زي ما هو، وفورم المكتب والفاتورة اتحركوا', x.J('[draft.date,draftO.date,scan.date]').join()==='2026-12-10,2026-12-12,2026-12-12', x.J('[draft.date,draftO.date,scan.date]').join());
  const y=world('2026-12-10');y.run("D.subs.push({id:'s1',name:'خدمة',amount:200,cur:'EGP',cycle:'monthly',next:'2026-12-10',account:'cib',cat:'subs',payments:[],dues:[],people:[]},{id:'s2',name:'خدمة2',amount:200,cur:'EGP',cycle:'monthly',next:'2026-12-20',account:'cib',cat:'subs',payments:[],dues:[],people:[]});save();render();app.paySub('s1')");
  y.setNow(at('2026-12-12'));y.run('render()');t('دفعة في ميعادها: تاريخها الميعاد', y.run('paySubDate')==='2026-12-10');
  y.setNow(at('2026-12-10'));y.run("render();app.paySub('s2')");t('ميعادها لسه جاي: بتبدأ النهارده', y.run('paySubDate')==='2026-12-10');y.setNow(at('2026-12-12'));y.run('render()');t('وبتمشي مع اليوم', y.run('paySubDate')==='2026-12-12'); }
{ // 11: الكشف والمرتجع محجوز
  const x=world('2026-12-22'), id=x.rec([{name:'أ',amount:100,cat:'grocery'},{name:'ب',amount:300,cat:'home'}],{acc:'card'});x.exp({acc:'card',amt:500});
  const s=()=>x.J("cardStmtLeft(D.accounts.find(a=>a.id==='card'),'2027-01')");t('الكشف 900', s()===900, s());x.ret(id,0);x.arr();t('صنف رجع: 800', s()===800, s());
  x.run(`app.toggleRefundWait(${E},'${id}')`);t('مستني مرتجع الباقي: 500', s()===500, s());x.refund(id,1);t('محجوز: 500', s()===500, s());x.arr();t('وصل: 500', s()===500, s());
  const y=world('2026-12-22'), i2=y.exp({acc:'cash',amt:300,pre:TWO.replace("'cash'","'cib'")});t('عملية من غير كارت مابتأثرش', y.J("cardStmtLeft(D.accounts.find(a=>a.id==='card'),'2027-01')")===0&&!!i2); }

{ // 12: مرتجعات اتسجلت قبل التحديث لسطر واحد من عملية من حسابين
  const old=(w,x,id)=>{const l=w==='part'?x.part():id;x.run(`(()=>{const l=D.txns.find(t=>t.id==='${l}');l.refundDone=true;D.txns.unshift({id:'or1',book:'me',kind:'expense',amount:-l.amount,account:l.account,cat:l.cat,date:today(),note:'مرتجع — قديم',refundOf:l.id});stampQ();save();})()`);};
  const mk=w=>{const x=world(), id=x.exp({acc:'card',amt:300,pre:TWO});old(w,x,id);return [x,id];};
  { const [x,id]=mk('part');t('الكاش كان رجع: لسه 200 على الكارت بس', x.J(`refundLeft(D.txns.find(t=>t.id==='${id}')).map(e=>[e.x.account,e.v])`).join()==='card,200');x.refund(id);t('والكاش مابيرجعش مرتين', x.bal()==='5000,10030,42000', x.bal()); }
  { const [x,id]=mk('part');x.edit(id,"app.dset('note','ن')");t('تعديل الملاحظة: الـ200 لسه يرجعوا', x.chip(id));x.refund(id);t('ورجعوا مرة واحدة', x.bal()==='5000,10030,42000', x.bal()); }
  { const [x,id]=mk('main');t('الكارت كان رجع: لسه 100 كاش', x.chip(id)&&x.J(`refundLeft(D.txns.find(t=>t.id==='${id}')).map(e=>[e.x.account,e.v])`).join()==='cash,100');x.refund(id);t('الكاش رجع', x.bal()==='5000,10030,42000', x.bal());
    x.del('or1');t('المسح بيشيل المرتجعين مع بعض', x.bal()==='4900,10030,41800'&&x.J("D.txns.filter(t=>t.refundOf||t.refundDone).length")===0, x.bal()); }
  { const [x,id]=mk('part');x.edit(id,"app.partOn('entry')");t('بقت من الكارت بس: لسه 200 من الـ300', x.J(`refundLeft(D.txns.find(t=>t.id==='${id}')).map(e=>e.v)`).join()==='200', x.run('JSON.stringify(D.txns)'));x.refund(id);t('والفلوس مابتزيدش', x.J("D.txns.filter(t=>t.id!=='sal0').reduce((a,t)=>a+t.amount,0)")===0); }
  { const x=world(), id=x.rec(ITS,{acc:'card',more:R2});old('part',x,id);x.ret(id,1,'cash');x.arr();x.refund(id);t('الكاش كان رجع، وبعده صنف رجع كاش: المجموع 300 بس', x.J("D.txns.filter(t=>t.id!=='sal0').reduce((a,t)=>a+t.amount,0)")===0, x.bal()); }
  { const x=world(), id=x.exp({acc:'card',amt:300,pre:TWO}), p=x.part();x.run(`D.txns.find(t=>t.id==='${p}').refundSince='2026-11-28';D.txns.find(t=>t.id==='${id}').refundSince='2026-11-30';normalizeData();save();`);
    t('«مستني مرتجع» القديم على «باقي الدفع» بيبقى على العملية (الأقدم)', x.J("D.txns.filter(t=>t.refundSince).map(t=>[t.id,t.refundSince])").join()===id+',2026-11-28');x.run(`app.toggleRefundWait(${E},'${p}')`);t('ودوسة واحدة بتلغيه', x.J("D.txns.filter(t=>t.refundSince).length")===0); } }
{ // 13: التزام اتسدد من الكارت ورجع عليه
  const go=(l0,other,after)=>{const y=world();y.run(`D.psplit={start:'2026-11-23',q:0,a0:0,l0:${l0},m0:15000,v:4};D.txns.forEach(t=>{t.spl=undefined;t._q=0;});save();`);
    const c=y.exp({acc:'card',cat:'bills',amt:400});y.run("D.txns.unshift({id:uid(),book:'me',kind:'transfer',account:'cib',to:'card',amount:400,date:today()});stampQ();save();");
    y.run("D.txns.unshift({id:'sv',book:'me',kind:'income',amount:1500,spl:'n',sr:1,icat:'salary',account:'cib',date:today()});stampQ();save();");
    if(other)y.exp({acc:'card',cat:other,amt:400});y.refund(c);if(after)y.exp({acc:'card',cat:after,amt:400});return y.J('partsCalc().l');};
  t('الرجوع غطّى أكل: الـ100 بترجع (600)', go(100,'eatout')===600, go(100,'eatout'));t('الكارت كان فاضي: 600', go(100,'')===600);t('وبعده أكل على الكارت: 600', go(100,'','eatout')===600);
  t('غطّى التزام تاني: 600 − 400 = 200', go(100,'bills')===200, go(100,'bills'));t('والتزام بعده غطّاه الرصيد: 200', go(100,'','bills')===200, go(100,'','bills'));t('الجزء كان فيه 1000: بترجع كلها (1500)', go(1000,'eatout')===1500, go(1000,'eatout')); }
{ // 14: التزام رجع وبعده بقى من حسابين
  const x=world();x.run("D.psplit={start:'2026-11-23',q:0,a0:0,l0:1000,m0:15000,v:4};D.txns.forEach(t=>{t.spl=undefined;t._q=0;});save();");const id=x.exp({acc:'cib',cat:'bills',amt:300});x.refund(id);x.edit(id,TWO);t('الالتزامات 1000', x.J('partsCalc().l')===1000, x.J('partsCalc().l')); }
{ // 15: شخصين بنفس الاسم (أو من غير اسم)
  for(const nm of [['زيزو','زيزو'],['','']]){const x=world(), id=x.exp({amt:300,pre:`app.setExtra(true);app.setOwed(true);app.setOwedKind('share');app.owedPerson(0,'name','${nm[0]}');app.owedPerson(0,'amount','50');app.owedPersonAdd();app.owedPerson(1,'name','${nm[1]}');app.owedPerson(1,'amount','70')`});
    x.refund(id);x.edit(id,"app.dset('note','ن')");x.edit(id,"app.dset('note','ن2')");x.del(x.run("D.txns.find(t=>t.refundOf).id"));t('نصيب كل واحد رجع زي ما هو: '+(nm[0]||'من غير اسم'), x.J('openOwed().map(o=>o.amount)').join()==='50,70', x.J('openOwed().map(o=>o.amount)').join());} }
{ // 16: صنف رجعت فلوسه واتشال من الفاتورة
  const x=world(), id=x.rec(ITS);x.ret(id,0);x.arr();const b=x.bal();x.run(`app.startTxnEdit(${E},'${id}');app.delItem(0);app.saveReceipt()`);t('مابيتحفظش، والفلوس زي ما هي', x.bal()===b&&!!x.run('editOp')&&/رجع وفلوسه رجعت/.test(x.run('_lastToast')), x.bal()+' '+b);x.run('app.cancelEditOp()');
  x.run(`app.startTxnEdit(${E},'${id}');scan.items[0].name='اسم تاني';app.saveReceipt()`);t('تغيير اسمه عادي ويفضل متعلّم', !x.run('editOp')&&x.J(`D.txns.find(t=>t.id==='${id}').items[0]`).returned===true&&x.bal()===b);
  x.run(`app.startTxnEdit(${E},'${id}');app.delItem(1);app.saveReceipt()`);t('وصنف تاني غيره بيتشال عادي', !x.run('editOp')&&x.J(`D.txns.find(t=>t.id==='${id}').items`).filter(i=>i.returned).length===1); }

{ // 17: عملية من حساب واحد رجعت، وبعدها اتعدلت من السجل وبقت من حسابين
  for(const acc of ['cib','card'])for(const hold of [0,1]){const x=world(), id=x.exp({acc,amt:300});x.refund(id,hold);x.run("app.go('log')");x.edit(id,TWO);const n=()=>x.J("D.txns.filter(t=>t.id!=='sal0').reduce((a,t)=>a+t.amount,0)");
    t('السطرين راجعين ومفيش «مستني مرتجع» ('+acc+(hold?' محجوز':'')+')', !x.chip(id)&&x.J("D.txns.filter(t=>t.refundDone).length")===2&&n()===0, x.run('JSON.stringify(D.txns)'));x.run(`app.confirmRefundBack('${id}')`);t('ومرتجع تاني مابيتسجلش', n()===0, n()); } }
{ // 18: الصنف اللي رجع وسط تعديلات الفاتورة
  const go=(items,ret,js)=>{const x=world(), id=x.rec(items.map(([n,v])=>({name:n,amount:v,cat:'grocery'})));x.ret(id,ret);x.arr();x.run("app.go('log')");
    return [].concat(js).map(j=>{x.run(`app.startTxnEdit(${E},'${id}');${j};app.saveReceipt()`);const bl=!!x.run('editOp');if(bl)x.run('app.cancelEditOp()');return (bl?'لأ ':'')+x.J(`D.txns.find(t=>t.id==='${id}').items`).map(i=>i.name+i.amount+(i.returned?'*':'')).join();}).join(' | ');};
  const C="scan.items.push({name:'c',amount:50,cat:'grocery'})", A=[['a',500],['b',100]];
  const is=(l,a,b)=>t(l,a===b,a);
  is('اتشال واتضاف غيره: مابيتحفظش', go(A,0,'app.delItem(0);'+C), 'لأ a500*,b100');is('صنفين بنفس الاسم واتشال اللي رجع', go([['x',500],['x',100]],0,'app.delItem(0)'), 'لأ x500*,x100');
  is('سعره قلّ', go(A,0,'scan.items[0].amount=50'), 'لأ a500*,b100');is('بقى بتاع حد', go(A,0,"scan.items[0].who='زيزو'"), 'لأ a500*,b100');
  is('اسمه اتغير واتضاف غيره', go(A,0,"scan.items[0].name='a2';"+C), 'a2500*,b100,c50');is('اسمه اتغير واتشال غيره', go([['a',500],['b',100],['c',50]],1,"scan.items[1].name='b2';app.delItem(0)"), 'b2100*,c50');
  is('اتشال اللي قبله، وبعدها اسمه اتغير', go([['a',500],['b',100],['c',50]],1,['app.delItem(0)',"scan.items[0].name='b2'"]), 'b100*,c50 | b2100*,c50');is('الترتيب اتقلب', go([['x',500],['x',100]],0,'scan.items.reverse()'), 'x100,x500*');
  const x=world(), id=x.rec(ITS);x.ret(id,0);x.arr();x.run("D.txns.forEach(t=>(t.items||[]).forEach(i=>{if(i.name==='أ')i.name='أأ';}));Object.values(D.ops).forEach(o=>(o.d.items||[]).forEach(i=>{if(i.name==='أ')i.name='أأ';}));save();");x.run(`app.startTxnEdit(${E},'${id}');scan.merchant='م';app.saveReceipt()`);
  t('اسمه اتغير من «أسامي الأصناف»: لسه متعلّم', x.J(`D.txns.find(t=>t.id==='${id}').items[0]`).returned===true);t('علامة الفورم مابتتحفظش في البيانات', !/"ret":/.test(x.run('JSON.stringify(D)'))); }
{ // 19: الرجوع على الكارت: بيرجّع لجزء الالتزامات اللي اتاخد من فلوسك الجاهزة بس
  const go=f=>{const y=world();y.run("D.psplit={start:'2026-11-23',q:0,a0:0,l0:5000,m0:15000,v:4};D.txns.forEach(t=>{t.spl=undefined;t._q=0;});save();");y.pay=a=>y.run(`D.txns.unshift({id:uid(),book:'me',kind:'transfer',account:'cib',to:'card',amount:${a},date:today()});stampQ();save();`);
    y.back=a=>y.run(`D.txns.unshift({id:uid(),book:'me',kind:'income',account:'card',amount:${a},date:today()});stampQ();save();`);y.B=(a,c)=>y.exp({acc:'card',cat:c||'bills',amt:a});f(y);return y.J('partsCalc().l');};
  const is=(l,a,b)=>t(l+': '+b,a===b,a);
  is('كاش باك غطّى فاتورة رجعت وبعدها غيرها', go(y=>{y.back(400);const a=y.B(400);y.refund(a);y.B(400);}), 5000);
  is('أكل اتسدد ورجع، غطّى فاتورة رجعت وبعدها غيرها', go(y=>{const f=y.B(400,'eatout');y.pay(400);y.refund(f);const a=y.B(400);y.refund(a);y.B(400);}), 5000);
  is('فاتورة من قبل التقسيم رجعت بعده', go(y=>{y.run("D.txns.push({id:'p1',book:'me',date:'2026-11-22',_q:0,kind:'expense',cat:'bills',amount:400,account:'card'},{id:'p2',book:'me',date:'2026-11-22',_q:0,kind:'transfer',account:'cib',to:'card',amount:400});save();");y.B(400);y.refund('p1');}), 5000);
  is('سداد، ورجوع، وفاتورة، ورجوعها، وفاتورة', go(y=>{const a=y.B(400);y.pay(400);y.refund(a);const b=y.B(400);y.refund(b);y.B(400);}), 4600);
  const two=(rest)=>go(y=>{const id=y.rec([{name:'a',amount:400,cat:'bills'},{name:'b',amount:100,cat:'bills'}],{acc:'card',more:",partOn:true,partAcc:'cib',partAmt:'400'"});y.pay(100);y.ret(id,0);y.arr();if(rest)y.refund(id);});
  is('من حسابين، والصنف الـ400 رجع على الكارت', two(0), 4900);is('والباقي رجع', two(1), 5000);
  /* التدبير: مايرجعش أكتر من اللي الكارت دفعه */
  const y=world(), id=y.rec([{name:'a',amount:400,cat:'home'},{name:'b',amount:100,cat:'home'}],{acc:'card',more:",partOn:true,partAcc:'cib',partAmt:'300'"});y.run(`D.txns.unshift({id:'ar',book:'me',kind:'expense',cat:'fees',arrFee:true,arrOf:'${id}',amount:6,account:'card',date:today(),note:'تدبير'});stampQ();save();`);
  y.ret(id,0);y.arr();y.refund(id);t('التدبير 6 ورجع منه 6 بس', y.J("D.txns.filter(t=>t.arrFee||t.refFee).reduce((a,t)=>a+t.amount,0)")===0, y.run("JSON.stringify(D.txns.filter(t=>t.arrFee||t.refFee))")); }

/* كل الحالات مع بعض بالعشوائي (نفس الأرقام كل مرة): الفلوس ماتزيدش، والمسح بيرجّع كل حاجة، والتراجع بالظبط، والتعديل من غير تغيير مابيغيرش */
{ let s=7;const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;}, R=n=>Math.floor(rnd()*n), P=a=>a[R(a.length)];
  const bad={}, seen={}, hit=(k,l)=>{if(!bad[k])bad[k]=JSON.stringify(l);};
  for(let it=0;it<140;it++){
    const x=world('2026-12-01'), b0=x.bal(), log=[], acc=P(['cash','cib','card']), two=rnd()<.5, items=rnd()<.6, fr=rnd()<.4, o2=acc==='cash'?'cib':'cash';let id;
    if(items){const its=[];for(let i=0;i<2+R(3);i++)its.push({name:'ص'+i,amount:(1+R(900))+R(100)/100,cat:P(['grocery','home','bills','eatout'])});if(fr)its[0].who='زيزو';
      id=x.rec(its,{acc,more:(fr?',split:true':'')+(two?`,partOn:true,partAcc:'${o2}',partAmt:'${Math.round(its.reduce((a,i)=>a+i.amount,0)*30)/100}'`:'')});}
    else id=x.exp({acc,amt:300.55,cat:P(['eatout','bills']),pre:(two||fr?'app.setExtra(true);':'')+(two?`app.partOn('entry');app.partAcc('entry','${o2}');app.partSetAmt('entry','100.25');`:'')+(fr?"app.setOwed(true);app.setOwedKind('share');app.owedPerson(0,'name','زيزو');app.owedPerson(0,'amount','77')":'')});
    if(!id){hit('nosave',[acc,two,items,fr]);continue;}
    log.push([acc,two,items,fr]);
    const snap=()=>clean(x.run('JSON.stringify(D)')), open=()=>x.run(`app.go('${rnd()<.5?'log':'home'}');app.startTxnEdit(${E},'${id}')`), sv=items?'app.saveReceipt()':'app.saveEntry()';
    for(let k=0;k<7;k++){const a=R(7);let nm='';
      if(a===0&&items){const n=x.J(`D.txns.find(t=>t.id==='${id}').items.length`);x.ret(id,R(n),rnd()<.3?o2:'');nm='صنف';}
      if(a===1){x.run(`app.confirmRefundBack('${two&&rnd()<.5?(x.part()||id):id}')`);nm='مرتجع';}
      if(a===2){const L=x.J("D.txns.filter(t=>t.refWait&&!t.refFee).map(t=>t.id)");if(L[0]){x.run(`app.refArrived('${L[0]}')`);nm='وصل';}}
      if(a===3){const L=x.J("D.txns.filter(t=>t.refundOf||t.retOf).map(t=>t.id)");if(L.length){const r=P(L), b=snap();x.del(r);if(snap()!==b){nm='مسح';if(rnd()<.5){x.run('app.undoLast()');if(snap()!==b)hit('undo',log);nm='مسح وتراجع';}}}}
      if(a===4){const L=()=>x.run('JSON.stringify([D.txns,D.owed])'), b=L();open();x.run(sv);if(x.run('editOp'))x.run('app.cancelEditOp()');if(L()!==b)hit('nochange',log);nm='تعديل من غير تغيير';}
      if(a===5){const L=()=>x.J("D.txns.map(t=>[t.amount,t.account,t.refundOf?1:0,t.retOf?1:0].join()).sort()").join('|')+x.J("openOwed().map(o=>o.amount)").join(), b=L();
        open();x.run(items?`scan.merchant='م'+uid();${sv}`:`app.setExtra(true);app.dset('note','ن'+uid());${sv}`);if(x.run('editOp')){x.run('app.cancelEditOp()');hit('editfail',log);}if(L()!==b)hit('edit',log);nm='تعديل';}
      if(nm){log.push(nm);seen[nm]=(seen[nm]||0)+1;}
      if(x.J("D.txns.filter(t=>t.kind==='expense').reduce((a,t)=>a+t.amount,0)")<-0.02)hit('money',log);
      if(Object.values(x.cat()).some(v=>v<-0.02))hit('cat',log.concat(x.cat()));
      if(x.J("D.txns.some(t=>(t.refundOf||t.retOf)&&!D.txns.some(z=>z.id===(t.refundOf||t.retOf)))"))hit('orphan',log);
      if(x.J("D.txns.some(t=>t.refundOf)")&&x.J('openOwed().length'))hit('owed',log);
    }
    x.del(id);if(x.bal()!==b0||x.J('D.owed.length'))hit('final',log.concat(x.bal()));
  }
  t('140 عملية عشوائي: مفيش فلوس بتزيد ولا سطر من غير أصل', !Object.keys(bad).length, JSON.stringify(bad));
  t('وكل حالة حصلت فعلًا كذا مرة', ['صنف','مرتجع','وصل','مسح','مسح وتراجع','تعديل من غير تغيير','تعديل'].every(k=>seen[k]>=20), JSON.stringify(seen)); }
done();
