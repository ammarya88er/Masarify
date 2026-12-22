// قايمة الرأي: اللي بتدفعه للمكتب من فلوسك — أصناف المكتب في فاتورتك في «العهدة عليها ليك»، والتقريب لأقرب 5 لوحده
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}';
const mk=(ex,now)=>{const s=seed(ex);s.accounts.forEach(a=>{a.openingOffice=0;});s.officeOn=true;const x=boot(s,now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.f=o=>x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),${JSON.stringify(o)});draftO.ocatPicked=true;app.oSave()`);
  x.f({kind:'float',amount:'3000',account:'ocash',date:'2026-09-20'});
  x.scan=(items,o)=>x.run(`app.setBook('me');app.go('scan');app.manualBill();scan.items=${JSON.stringify(items)};Object.assign(scan,${JSON.stringify(Object.assign({account:'cash',merchant:'محل',date:'2026-09-25',ocat:'c1',oitem:'ورق',hasFee:false,extra:false},o))});app.saveReceipt()`);
  x.me=k=>x.J(`balances('me')['${k||'cash'}']`);x.of=()=>x.J("Object.values(balances('office')).filter(v=>Math.abs(v)>0.004)").join();x.loan=()=>x.J('loanBalance()');
  x.edit=(id,js,save)=>x.run(`app.go('log');app.startTxnEdit(${E},'${id}');${js||''};${save||'app.saveReceipt()'}`);return x;};
const I=(name,amount,off)=>({name,amount,cat:'other',off:off||undefined});
const lone=x=>x.J("Object.entries(D.txns.reduce((a,t)=>{if(t.link)a[t.link]=(a[t.link]||0)+1;return a;},{})).filter(e=>e[1]<2).length");
{ // فاتورة كاش وكارت
  for(const acc of ['cash','cib','card']){const x=mk(), b=x.me(acc);x.scan([I('شاي',20),I('ورق',97,1)],{account:acc});
    t(acc+': حسابك دفع 117 كلها', Math.round((b-x.me(acc))*100)/100===117, x.me(acc));
    t(acc+': المكتب عليه ليك 100، وحساباته زي ما هي', x.loan()===-100&&x.of()==='3000', x.loan()+' '+x.of());
    t(acc+': البند 100 والأصلي 97', x.J("D.txns.filter(t=>t.book==='office'&&t.kind==='expense').map(t=>[t.amount,t.real,t.item])").join()==='100,97,ورق');
    t(acc+': مصروفك 20 بس', x.J("monthStats().spent")===20, x.J("monthStats().spent"));
    x.run("app.setBook('office');app.go('home');alertsOpen=true;render()");t(acc+': تنبيه «العهدة عليها ليك» مش «بالسالب»', x.V().includes('العهدة عليها ليك')&&!x.V().includes('بالسالب')&&!x.V().includes('استردها'));
    // خدتها كلها: 97 رجوع فلوس و3 باقي تقريب
    const c=x.me();x.run("app.goLoans();document.getElementById('loanin').value='100';app.settleLoan()");
    t(acc+': خدتها 100: 3 «باقي تقريب»', x.me()===c+100&&x.loan()===0&&x.of()==='2900'&&x.J("D.txns.filter(t=>t.icat==='diff').map(t=>t.amount)").join()==='3', x.me()+' '+x.of());
    const id=x.J("D.txns.find(t=>t.items&&t.book==='me').id"), s0=x.run('JSON.stringify(D)');x.edit(id);t(acc+': تعديل من غير تغيير مابيغيّرش حاجة', x.run('JSON.stringify(D)')===s0);
    x.edit(id,"scan.items[1].amount=99");t(acc+': غيّرت 97 لـ99: لسه 100', x.J("D.txns.filter(t=>t.book==='office'&&t.kind==='expense').map(t=>[t.amount,t.real])").join()==='100,99'&&x.loan()===0, x.loan());
    x.run(`app.delTxn(${E},'${id}')`);t(acc+': مسحها: مفيش بواقي', lone(x)===0&&x.J("D.txns.filter(t=>t.items).length")===0, x.run('JSON.stringify(D.txns)')); } }
{ // خصم وفاوتشر
  const x=mk(), b=x.me();x.scan([I('شاي',100),I('ورق',300,1)],{disc:'40',discOn:true});t('خصم 40: عليك 90، والمكتب 270', b-x.me()===360&&x.loan()===-270&&x.J("monthStats().spent")===90, x.me()+' '+x.loan());
  const y=mk({vouchers:[{id:'v1',code:'123456',amount:200,used:false}]}), c=y.me();y.scan([I('شاي',40),I('ورق',200,1)],{voucherId:'v1'});
  t('الفاوتشر غطى 200 من 240: دفعت 40، والمكتب عليه 200 كلها', c-y.me()===40&&y.loan()===-200&&y.J("monthStats().spent")===40, y.me()+' '+y.loan()+' '+y.J("monthStats().spent")); }
{ // جزء من حساب تاني
  const x=mk(), b=x.me(), c=x.me('cib');x.scan([I('شاي',20),I('ورق',100,1)],{account:'cib',extra:true,partOn:true,partAcc:'cash',partAmt:'110'});
  t('110 كاش و10 بنك: الجزء التاني بيغطي حاجة المكتب والباقي من حاجتك', b-x.me()===110&&c-x.me('cib')===10&&x.J("monthStats().spent")===20&&x.loan()===-100, (b-x.me())+' '+(c-x.me('cib'))); }
{ // صنف اتحوّل للمكتب بعد ما اتسجل
  const x=mk({vouchers:[{id:'v1',code:'123456',amount:200,used:false}]}), b=x.me();x.scan([I('شاي',100),I('ورق',99)],{voucherId:'v1'});const c=x.me(), id=x.J("D.txns.find(t=>t.items).id"), s0=x.run("JSON.stringify([balances('me'),balances('office'),D.txns.find(t=>t.items)])");
  x.run(`app.eItemOffice('${id}',1)`);t('الفاوتشر مغطيها: كاشك مابيزيدش', x.me()===c&&x.loan()===-100&&x.of()==='3000', x.me()+' '+c+' '+x.loan());
  x.run(`app.delTxn(${E},D.txns.find(t=>t.itemOf).id)`);t('مسحه: رجع لفاتورته، ومن غير بواقي', x.run("JSON.stringify([balances('me'),balances('office'),D.txns.find(t=>t.items)])")===s0&&lone(x)===0&&x.loan()===0);
  x.run(`app.eItemOffice('${id}',1);app.delTxn(${E},'${id}')`);t('مسح الفاتورة كلها: سطوره كلها بتتشال', x.J("D.txns.map(t=>t.kind)").join()==='float'&&x.loan()===0, x.run('JSON.stringify(D.txns)')); }
{ // فورم المكتب: كل خصم لوحده لأقرب 5
  const x=mk(), c=x.me('card'), k=x.me();
  x.f({kind:'expense',item:'ورق',ocat:'c1',amount:'999',account:'card',cardFrom:'later',date:'2026-09-24',extra:false});t('كارت «هاخدها بعدين»: 999 ← 1000', x.loan()===-1000&&c-x.me('card')===999&&x.of()==='3000', x.loan());
  x.f({kind:'expense',item:'حبر',ocat:'c1',amount:'101',account:'ocash',mine:true,mineAll:true,mineFrom:'cash',hasFee:false,extra:true,date:'2026-09-24'});t('كلها من فلوسك: 101 ← 105', x.loan()===-1105&&k-x.me()===101&&x.of()==='3000', x.loan());
  x.f({kind:'expense',item:'دباسة',ocat:'c1',amount:'150',account:'ocash',mine:true,mineAll:false,mineAmt:'52',mineFrom:'cash',hasFee:false,extra:true,date:'2026-09-24'});t('جزء 52 من فلوسك: 55 ليك، و98 من كاش المكتب', x.loan()===-1160&&k-x.me()===153&&x.of()==='2902', x.loan()+' '+x.of());
  t('التقرير: صرفت 1000 + 105 + 153', x.J("officeReport(periodFrom(),today()).spent")===1258&&x.J('loanRnd()')===8, x.J("officeReport(periodFrom(),today()).spent"));
  x.f({kind:'expense',item:'أقلام',ocat:'c1',amount:'48',account:'card',cardFrom:'ocash',cardTo:'cash',date:'2026-09-24',extra:false});t('خدتها على طول: 50 من كاش المكتب، 2 باقي تقريب', x.of()==='2852'&&k-x.me()===103&&x.loan()===-1160&&x.J("D.txns.filter(t=>t.icat==='diff').map(t=>t.amount)").join()==='2', x.of()+' '+x.me());
  x.f({kind:'expense',item:'أقلام',ocat:'c1',amount:'48',account:'card',cardFrom:'ocash',cardTo:'cash',paid:'48',date:'2026-09-24',extra:false});t('كتبت 48 بالظبط: زي ما كتبت', x.of()==='2804');
  x.f({kind:'expense',item:'أقلام',ocat:'c1',amount:'98',account:'card',cardFrom:'ocash',cardTo:'cash',paid:'60',date:'2026-09-24',extra:false});t('خدت 60 من 98: فاضل ليك 40', x.of()==='2744'&&x.loan()===-1200, x.of()+' '+x.loan());
  // تقفيل: فلوسك على التقفيل، وفيها فرق التقريب
  x.run("app.goClose();closeOpen=true;app.setCloseMode('carry');app.closePeriod()");const w=x.me();x.run("app.go('home');app.clOpen('got',D.closings[0].id);app.clHow('cash');app.clGot(D.closings[0].id)");
  t('«وصل» على التقفيل: 1200 دخلت، منهم 10 باقي تقريب', x.me()===w+1200&&x.loan()===0&&x.J('loanRndAll()')===0&&x.J("D.txns.filter(t=>t.icat==='diff').reduce((a,t)=>a+t.amount,0)")===12, x.me()-w+' '+x.J('loanRndAll()'));
  x.run(`app.delTxn(${E},D.txns.find(t=>t.clBack).id)`);t('مسحها بيرجّع كله', x.me()===w&&x.loan()===-1200&&lone(x)===0, x.me()+' '+w); }
{ // عملية اتسجلت قبل التقريب: بتفضل زي ما هي لو اتعدل اسمها
  const x=mk();x.f({kind:'expense',item:'ورق',ocat:'c1',amount:'999',account:'card',cardFrom:'later',date:'2026-09-24',extra:false});const id=x.J("D.txns.find(t=>t.amount===1000).id");
  x.run(`(op=>{delete D.ops[op].r5;D.txns.forEach(t=>{if(t.op===op&&t.book==='office'){t.amount=999;delete t.real;}});D.floatLoans.forEach(l=>{if(l.op===op){l.amount=999;delete l.rnd;}});})(D.txns.find(t=>t.id==='${id}').op);save()`);
  x.run("app.setBook('office')");x.edit(id,"draftO.item='ورق طباعة'",'app.oSave()');t('الاسم اتغير والمبلغ زي ما هو', x.loan()===-999&&x.J("D.txns.find(t=>t.item==='ورق طباعة').amount")===999, x.loan()); }
{ // الشاشات بتقول المبلغ
  const x=mk();x.run(`app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('card');app.oCardFrom('later');app.oSet('amount','999');render()`);t('الفورم: هيتسجل عليه 1,000', x.V().replace(/<[^>]+>/g,'').includes('هيتسجل عليه 1,000'));
  x.run(`app.setBook('me');app.go('scan');app.manualBill();scan.items=[{name:'ورق',amount:97,cat:'other',off:true}];scan.account='cash';render()`);t('الفاتورة: هيتسجل عليه 100', x.V().replace(/<[^>]+>/g,'').includes('هيتسجل عليه 100')); }
done('b156');
