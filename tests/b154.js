// قايمة الرأي (1): المرتجع على حساب تختاره، نصيب حد دفعه بيبقى عليك، المرتجع المحجوز بيمشي مع التعديل، «البنك لغى التقسيط»
const {boot,seed,t,done,r2}=require('./harness');
const add=(run,acc,amt,more)=>run(`app.go('add');app.setKind('expense');app.setAccount('${acc}');app.setCat('other');app.dset('amount','${amt}');app.dset('note','كرسي');${more||''}app.saveEntry();`);
const main="D.txns.find(x=>x.note==='كرسي'&&!x.partOf&&!x.refundOf&&!x.obk)";
const refund=(run,acc)=>run(`(function(){const m=${main};app.toggleRefundWait({stopPropagation(){}},m.id);app.startRefundBack(m.id);${acc?`app.setRbackAcc(m.id,'${acc}');`:''}app.confirmRefundBack(m.id);})()`);
const arrive=run=>run("D.txns.filter(x=>x.refWait&&x.refundOf).map(x=>x.id).forEach(id=>app.refArrived(id))");
const P=run=>JSON.parse(run('JSON.stringify(partsCalc())'));

{ // 2) المرتجع على حساب تاني
  const {run,V,B}=boot(seed());
  add(run,'cib',300);run("app.go('home')");
  run(`app.toggleRefundWait({stopPropagation(){}},${main}.id);app.startRefundBack(${main}.id);alertsOpen=true;render();`);
  t('السؤال ظاهر وبيبدأ على الحساب اللي اتدفع منه', /رجعت على أنهي حساب؟/.test(V())&&/chip on"[^"]*"[^"]*\('cib'\)/.test(V()));
  run(`app.setRbackAcc(${main}.id,'cash');app.confirmRefundBack(${main}.id)`);
  t('محجوز: مفيش رصيد اتغير', B('me','cash')===5000&&B('me','cib')===9700, B('me','cash')+'/'+B('me','cib'));
  arrive(run);
  t('وصل على الكاش', B('me','cash')===5300&&B('me','cib')===9700, B('me','cash')+'/'+B('me','cib'));
  t('المصروف صفر', r2(run("spendTxns().filter(t=>t.kind==='expense').reduce((a,t)=>a+mySpend(t),0)"))===0);
}
{ // كارت بتدبير: رجع كاش = من غير تدبير راجع، والكشف لسه عليه المبلغ كله
  const go=acc=>{const b=boot(seed());add(b.run,'card',1000,"draft.arr=true;");refund(b.run,acc);return b;};
  const a=go(''),c=go('cash');
  t('رجع على الكارت: معاه تدبيره', a.run("D.txns.filter(x=>x.refFee).length")===1);
  t('رجع كاش: من غير تدبير راجع', c.run("D.txns.filter(x=>x.refFee).length")===0);
  t('الكشف: محجوز على الكارت مايتحسبش، وعلى الكاش يتحسب', a.run("cardOwedAt(D.accounts.find(x=>x.id==='card'),'2026-09-26')")===0&&c.run("cardOwedAt(D.accounts.find(x=>x.id==='card'),'2026-09-26')")===1000);
}
{ // مدفوعة من حسابين: كل جزء باختياره
  const {run,B}=boot(seed());
  add(run,'cib',300,"app.partOn('entry');app.partAcc('entry','cash');app.partSetAmt('entry','100');");
  run(`app.toggleRefundWait({stopPropagation(){}},${main}.id);app.startRefundBack(${main}.id);`);
  run(`app.setRbackAcc(${main}.id,'cash');app.confirmRefundBack(${main}.id)`);arrive(run);
  t('الجزئين رجعوا كاش', B('me','cash')===5200&&B('me','cib')===9800, B('me','cash')+'/'+B('me','cib'));
}
const owedOp=(o)=>{const b=boot(seed(o));const {run}=b;
  add(run,'cash',400,"app.setExtra&&0;draft.owed=true;draft.owedKind='split';draft.owedPeople=[{name:'فلان',amount:'150'}];");
  return b;};
const collect=(run,v)=>run(`app.startOwedGet('g_فلان');app.setOwedAcct('cash');app.setOwedGot('${v}',0);app.confirmOwedGet('g_فلان')`);
const net=run=>r2(run("(peopleLedger().find(x=>x.who==='فلان')||{net:0}).net"));
const spent=run=>r2(run("spendTxns().filter(t=>t.kind==='expense').reduce((a,t)=>a+mySpend(t),0)"));
{ // 1) دفع نصيبه، وبعدها رجعت كلها
  const b=owedOp(), {run,B}=b;
  t('عليه 150', net(run)===150, net(run));collect(run,150);
  t('دفعها', net(run)===0&&B('me','cash')===4750, B('me','cash'));
  refund(run);t('محجوز: لسه مفيش حاجة عليك', net(run)===0);
  const e0=P(run);arrive(run);
  t('وصل: عليك له 150 والكاش رجعله 400', net(run)===-150&&B('me','cash')===5150, net(run)+'/'+B('me','cash'));
  t('المصروف كله صفر', spent(run)===0, spent(run));
  const e1=P(run);t('المصاريف زادت 400 والالتزامات زي ما هي', r2(e1.e-e0.e)===400&&e1.l===e0.l, JSON.stringify([e0.e,e1.e,e0.l,e1.l]));
  run("D.psplit.l0=500;save()");const e2=P(run);
  run("app.go('home');app.startDebtPay('d_فلان');app.setDebtAcct('cash');app.confirmDebtPay('d_فلان')");
  const e3=P(run);
  t('رجّعتله: الحساب خلص والكاش 5000', net(run)===0&&B('me','cash')===5000, net(run)+'/'+B('me','cash'));
  t('السداد من المصاريف مش من الالتزامات', e3.l===e2.l&&r2(e3.e-e2.e)===-150, JSON.stringify([e2,e3].map(x=>[x.l,x.e])));
  t('ومش في التزاماتك', run("liabCtx().E.length")===0, run("JSON.stringify(liabCtx().E)"));
  t('والمصروف لسه صفر', spent(run)===0);
}
{ // الدفع جزء، والمسح والتراجع والمزامنة
  const {run,B}=owedOp();collect(run,60);refund(run);arrive(run);
  t('دفع 60 بس: عليك 60', net(run)===-60, net(run));
  t('سطرين بس', run("D.txns.filter(x=>x.obk).length")===2);
  run("save();save();");t('الحفظ تاني مابيكررش', run("D.txns.filter(x=>x.obk).length")===2);
  run("openTxn='';app.delTxn({stopPropagation(){}},D.txns.find(x=>x.obk&&x.debt).id)");
  t('السطر مابيتمسحش لوحده', run("D.txns.filter(x=>x.obk).length")===2);
  const s0=run("JSON.stringify(D.txns.map(x=>[x.id,x.amount]).sort())");
  run("app.delTxn({stopPropagation(){}},D.txns.find(x=>x.refundOf).id)");
  t('مسحت المرتجع: اللي عليك راح ونصيبه رجع عليه', run("D.txns.filter(x=>x.obk).length")===0&&net(run)===90, net(run));
  run('app.undoLast()');
  t('تراجع: رجع زي ما كان', run("JSON.stringify(D.txns.map(x=>[x.id,x.amount]).sort())")===s0&&net(run)===-60, net(run));
  /* التحصيل اتمسح: مابقاش دافع حاجة */
  run("app.delTxn({stopPropagation(){}},D.txns.find(x=>x.amount===-60).id)");
  t('مسحت التحصيل: مش عليك حاجة', net(run)===0&&run("D.txns.filter(x=>x.obk).length")===0, net(run));
  t('والكاش 5000', B('me','cash')===5000, B('me','cash'));
}
{ // جهازين داسوا «وصل» من غير نت: مابيتكررش
  const {run}=owedOp();collect(run,150);refund(run);
  const base=run('JSON.stringify(D)');arrive(run);const a=run('JSON.stringify(D)');
  run(`D=${base};normalizeData();`);arrive(run);const c=run('JSON.stringify(D)');
  run(`D=merge3(dKey(${JSON.stringify(base)}),dKey(${JSON.stringify(a)}),dKey(${JSON.stringify(c)}),false);normalizeData();save();`);
  t('بعد الدمج سطرين و150', run("D.txns.filter(x=>x.obk).length")===2&&net(run)===-150, run("D.txns.filter(x=>x.obk).length")+'/'+net(run));
}
{ // مرتجع وصل قبل التحديث: مفيش حاجة بتظهر لوحدها
  const {run}=owedOp();collect(run,150);refund(run);arrive(run);
  run("D.txns.forEach(x=>{delete x.ob;});D.txns=D.txns.filter(x=>!x.obk);save();");
  t('القديم زي ما هو', net(run)===0);
}
const editAmt=(run,v,more)=>run(`(function(){const m=${main};app.startTxnEdit({stopPropagation(){}},m.id);if(editOp){app.dset('amount','${v}');${more||''}app.saveEntry();}else{app.eTxnSet('amount','${v}');app.saveTxnEdit(m.id);}})()`);
{ // 3) التعديل بعد المرتجع
  const {run,B}=boot(seed());add(run,'cash',100);refund(run);editAmt(run,120);
  t('المحجوز مشي مع المبلغ الجديد', run("D.txns.find(x=>x.refundOf).amount")===-120, run("JSON.stringify(D.txns.map(x=>[x.amount,x.refundOf,x.op]))"));
  arrive(run);t('الكاش 5000', B('me','cash')===5000, B('me','cash'));
  editAmt(run,150);t('اللي وصل مابيتغيرش', run("D.txns.find(x=>x.refundOf).amount")===-120&&B('me','cash')===4970, B('me','cash'));
}
{ // حسابين، والتدبير
  const {run}=boot(seed());add(run,'card',300,"draft.arr=true;app.partOn('entry');app.partAcc('entry','cash');app.partSetAmt('entry','100');");refund(run);
  t('الأول: 200 و100 وتدبير 6', run("D.txns.filter(x=>x.refundOf).map(x=>x.amount).sort().join()")==='-100,-200'&&run("D.txns.find(x=>x.refFee).amount")===-6, run("JSON.stringify(D.txns.map(x=>[x.amount,x.account]))"));
  editAmt(run,500);
  t('بعد التعديل: 400 و100 وتدبير 12', run("D.txns.filter(x=>x.refundOf).map(x=>x.amount).sort().join()")==='-100,-400'&&run("D.txns.filter(x=>x.refFee).map(x=>x.amount).join()")==='-12', run("JSON.stringify(D.txns.map(x=>[x.amount,x.account]))"));
  editAmt(run,500,"app.partOn('entry');");
  t('الجزء التاني اتشال: المرتجع كله 500 على الكارت', run("D.txns.filter(x=>x.refundOf).map(x=>x.amount+x.account).join()")==='-500card', run("JSON.stringify(D.txns.map(x=>[x.amount,x.account,x.refundOf]))"));
}
{ // مرتجع غيّرت مبلغه بإيدك: مابيتلمسش. وتعديل الاسم بس مايغيّرش حاجة
  const {run}=boot(seed());add(run,'cash',100);refund(run);
  run("(function(){const r=D.txns.find(x=>x.refundOf);app.startTxnEdit({stopPropagation(){}},r.id);app.eTxnSet('amount','80');app.saveTxnEdit(r.id);})()");
  editAmt(run,120);t('فضل 80', run("D.txns.find(x=>x.refundOf).amount")===-80, run("D.txns.find(x=>x.refundOf).amount"));
}
{ // حسابه اتغير والمرتجع لسه محجوز
  const {run,B}=boot(seed());add(run,'cash',100);refund(run);editAmt(run,100,"app.setAccount('cib');");arrive(run);
  t('المرتجع راح على الحساب الجديد', B('me','cash')===5000&&B('me','cib')===10000, B('me','cash')+'/'+B('me','cib'));
}
{ // 4) البنك لغى التقسيط: 6000 على 6 شهور من غير فايدة، من يوليو
  const {run,V,setNow}=boot(seed(),Date.UTC(2026,8,25,12));
  run(`D.installments=[{id:'i1',name:'كرسي',mode:'bank',src:'card',account:'card',principal:6000,rate:0,monthly:1000,months:6,paid:0,intPosted:0,buyDate:'2026-07-25',firstKey:'2026-08',firstMonth:'2026-08',day:20,total:6000,tail:0,payments:[]}];
    D.txns.unshift({id:'b1',book:'me',kind:'expense',amount:6000,cat:'home',account:'card',date:'2026-07-25',note:'كرسي',insBuy:'i1'});cardInsAll();sortTxns();save();`);
  t('نزل قسطين وعليك 2000', run("D.installments[0].paid")===2&&run("cardDebt(D.accounts.find(a=>a.id==='card'))")===6000&&run("cardOwedAt(D.accounts.find(a=>a.id==='card'),'2026-09-26')")===2000, run("cardOwedAt(D.accounts.find(a=>a.id==='card'),'2026-09-26')"));
  const sp=()=>spent(run);t('المصروف لحد دلوقتي 2000', sp()===2000, sp());
  run("app.go('wallet');wtab='ins';render();app.insStopGo('i1')");
  t('الفورم بيقول الباقي 4000', /4,000/.test(V())&&/لغاه إمتى/.test(V()));
  run("app.insStopFee('75');app.insStopSave('i1')");
  t('الباقي نزل مرة واحدة: المصروف 6000 + 75', sp()===6075, sp());
  t('القسط خلص، والمطلوب من الكارت كله', run("insDone(D.installments[0])")===true&&run("cardOwedAt(D.accounts.find(a=>a.id==='card'),'2026-09-26')")===6075, run("cardOwedAt(D.accounts.find(a=>a.id==='card'),'2026-09-26')"));
  t('الطابور = رصيد الكارت', r2(run("cardFifo().Q.card.reduce((a,x)=>a+x.l+x.e,0)"))===r2(run("cardDebt(D.accounts.find(a=>a.id==='card'))")));
  t('مكتوب إن البنك لغاه', /البنك لغى التقسيط يوم/.test(V())&&/رجّع التقسيط/.test(V()));
  setNow(Date.UTC(2026,10,25,12));run('cardInsAll();render();');
  t('بعد شهرين: مفيش قسط نزل تاني', sp()===6075&&run("D.installments[0].paid")===3, sp());
  run("app.insStopBack('i1')");
  t('رجّعته: 4 أقساط نزلت، والرسوم راحت', sp()===4000&&run("D.installments[0].paid")===4&&!run("D.txns.some(x=>x.insStop)"), sp());
  /* رجعت الحاجة: الأقساط ماشية ومكتوب كده */
  run(`app.toggleRefundWait({stopPropagation(){}},'b1');app.startRefundBack('b1');alertsOpen=true;app.go('home');app.startRefundBack('b1');`);
  t('فورم المرتجع بيقول الأقساط هتفضل', /الأقساط هتفضل تنزل/.test(V()));
  run("app.confirmRefundBack('b1');app.go('wallet');wtab='ins';render();");
  t('والقسط مكتوب عليه إنها رجعت', /الأقساط ماشية زي ما هي/.test(V()));
  arrive(run);run("app.insStopGo('i1');app.insStopSave('i1')");
  t('رجعت واتلغى التقسيط: المصروف صفر والكارت مفيش عليه', sp()===0&&run("cardDebt(D.accounts.find(a=>a.id==='card'))")===0, sp()+'/'+run("cardDebt(D.accounts.find(a=>a.id==='card'))"));
}
{ // فايدة لسه مستنية بعد يوم الإلغاء بتتشال
  const {run}=boot(seed(),Date.UTC(2026,8,25,12));
  run(`D.installments=[{id:'i1',name:'كرسي',mode:'bank',src:'card',account:'card',principal:6000,rate:0.02,monthly:1071.15,months:6,paid:0,intPosted:0,buyDate:'2026-07-25',firstKey:'2026-08',firstMonth:'2026-08',day:20,total:6000,tail:0,payments:[]}];
    D.txns.unshift({id:'b1',book:'me',kind:'expense',amount:6000,cat:'home',account:'card',date:'2026-07-25',note:'كرسي',insBuy:'i1'});cardInsAll();sortTxns();save();`);
  t('فايدتين مستنيين', run("D.txns.filter(x=>x.insInt).length")===2);
  run("app.go('wallet');wtab='ins';render();app.insStopGo('i1');app.insStopDate('2026-09-01');app.insStopSave('i1')");
  t('الإلغاء 1 سبتمبر: فايدة واحدة بس', run("D.txns.filter(x=>x.insInt).length")===1&&run("D.installments[0].stop.k")===1, run("JSON.stringify(D.installments[0])"));
  t('مجموع الأقساط = المبلغ', r2(run("insSchedule(D.installments[0]).reduce((a,e)=>a+e.prin,0)"))===6000);
}
done();
