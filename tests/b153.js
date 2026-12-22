/* «فيها حاجة تانية؟»: اللي اتعلّم عليه وساب فاضي بيقفل الحفظ، والسطر اللي فوق الزرار بيقول ناقص إيه */
const {boot,seed}=require('./harness');
let bad=0;const t=(l,c,x)=>{if(c)console.log('  ok  '+l);else{bad++;console.log('  FAIL  '+l+(x!==undefined?' :: '+x:''));}};
const mk=()=>{const x=boot(seed());x.st=(b)=>{x.run('render()');const v=x.V();const m=v.match(new RegExp('id="'+b+'"( disabled)?')), h=v.match(/id="xmiss-\w+">([^<]*)</);return (m?(m[1]?'مقفول':'مفتوح'):'—')+'|'+(h?h[1]:'');};return x;};
const is=(l,a,b)=>t(l,a===b,a);
const entry=()=>{const x=mk();x.run("app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('eatout');app.dset('amount','100');app.setExtra(true)");x.s=()=>x.st('entrysave');return x;};
{ const x=entry();x.run("app.xtra('disc')");is('خصم فاضي',x.s(),'مقفول|فاضل تكمّل: خصم');
  x.run("app.dset('discAmt','10')");t('وهو بيكتب الزرار بيفتح والسطر بيختفي', x.run('entryOk()')===true&&x.doc.getElementById('entrysave').disabled===false&&x.doc.getElementById('xmiss-entry').textContent==='');
  is('خصم 10',x.s(),'مفتوح|');x.run("app.dset('discAmt','150')");is('خصم أكبر من المبلغ',x.s(),'مقفول|الخصم أكبر من المبلغ — قلّله');
  x.run("app.dset('discAmt','');app.xtra('disc');app.xtra('note')");is('ملاحظة فاضية',x.s(),'مقفول|فاضل تكمّل: ملاحظة');x.run("app.dset('note','  ')");is('ملاحظة مسافات',x.s(),'مقفول|فاضل تكمّل: ملاحظة');
  x.run("app.dset('note','حاجة');app.xtra('float')");is('جزء من العهدة فاضي',x.s(),'مقفول|فاضل تكمّل: جزء من العهدة');x.run("app.dset('floatAmt','120')");is('العهدة أكبر من المبلغ',x.s(),'مقفول|اللي من العهدة أكبر من المبلغ — قلّله');
  x.run("app.dset('floatAmt','40')");is('كله مكتوب',x.s(),'مفتوح|');x.run("app.xtra('float');app.setExtra(false)");is('«لأ»',x.s(),'مفتوح|'); }
{ const x=entry(), P=(k,v)=>x.run(`app.owedPerson(0,'${k}','${v}')`);x.run("app.xtra('owed');app.setOwedKind('share')");const M='مقفول|فاضل تكمّل: فلوس ليا عند حد';
  is('متقسمة فاضية',x.s(),M);P('amount','20');is('مبلغ من غير اسم',x.s(),M);P('name','زيزو');is('اسم ومبلغ',x.s(),'مفتوح|');
  x.run("app.owedPersonAdd()");is('سطر زيادة فاضي مابيمنعش',x.s(),'مفتوح|');x.run("app.owedPerson(1,'name','بوبو')");is('اسم تاني من غير مبلغ',x.s(),M);
  x.run("app.owedPersonDel(1)");P('name','');P('amount','');x.run("app.setOwedKind('lent')");is('كلها ليا، من غير اسم',x.s(),M);P('name','زيزو');is('كلها ليا، الاسم كفاية',x.s(),'مفتوح|');
  x.run('app.saveEntry()');t('واتسجلت 100 عنده', x.run("D.owed.filter(o=>o.who==='زيزو').reduce((a,o)=>a+o.amount,0)")===100); }
{ const x=mk();x.run("app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('ocash');app.oCat('c1');app.oSet('item','ورق');app.oSet('amount','100');app.oSetExtra(true);app.oXtra('note')");
  is('المكتب: ملاحظة فاضية',x.st('osave'),'مقفول|فاضل تكمّل: ملاحظة');x.run("app.oSet('onote','س')");is('المكتب: اتكتبت',x.st('osave'),'مفتوح|');
  x.run("app.oXtra('mine')");is('المكتب: جزء من فلوسي فاضي',x.st('osave'),'مقفول|فاضل تكمّل: جزء من فلوسي'); }
{ const x=mk();x.run("app.go('scan');app.manualBill();scan.items=[{name:'شاي',amount:100,cat:'eatout'}];scan.account='cash';scan.merchant='م';app.scanExtra(true);app.scanXtra('split')");
  is('الفاتورة: قسّمها فاضية',x.st('saveRec'),'مقفول|فاضل تكمّل: قسّمها مع ناس');x.run("app.scanPerson(0,'name','زيزو');app.scanPerson(0,'amount','30')");t('بيفتح وهو بيكتب', x.doc.getElementById('saveRec').disabled===false);is('اتكتبت',x.st('saveRec'),'مفتوح|');
  x.run("app.scanXtra('float')");is('الفاتورة: العهدة فاضية',x.st('saveRec'),'مقفول|فاضل تكمّل: جزء من العهدة'); }
{ /* عملية قديمة متحفوظة باختيار فاضي: بتتفتح وتتحفظ عادي ومفيش رقم بيتغير */
  const x=entry();x.run("app.setExtra(false);app.saveEntry()");x.run("Object.values(D.ops).forEach(o=>{Object.assign(o.d,{extra:true,hasDisc:true,fromFloat:true,owed:true,owedKind:'share'});});save();");
  const b=x.run("JSON.stringify([balances('me'),balances('office'),D.owed])");x.run("app.go('log');app.startTxnEdit({stopPropagation(){}},D.txns.find(t=>t.op).id)");const op=!!x.run('editOp');x.run('app.saveEntry()');
  t('القديمة بتتحفظ من غير تغيير', op&&!x.run('editOp')&&x.run("JSON.stringify([balances('me'),balances('office'),D.owed])")===b); }
console.log(bad?'>>> '+bad+' فشل':'>>> كله تمام');process.exit(bad?1:0);
