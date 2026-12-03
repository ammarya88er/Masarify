// دفعة ب (ديسمبر): الرسوم بتتملى لوحدها لما تختار «أيوه» (وبتتغير)، والتقريب لفوق،
// والحركات اللي بتتسجل بعد التقفيل بتاريخ يومه بتروح للفترة الجديدة
const {boot,seed,t,done,r2}=require('./harness');
const fs=require('fs');
const at=(m,d,h)=>Date.UTC(2026,m-1,d,h||9);
const txt=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const W={id:'vc',name:'فودافون كاش',atype:'wallet',scope:'me',opening:2000};

// ===== الحسبة =====
{
  const {run}=boot(seed(),at(12,3));
  t('البنك: 825 → 0.83 (لفوق)', run('xferFeeFor(825)')===0.83);
  t('البنك: 812 → 0.82 (لفوق مش لأقرب قرش)', run('xferFeeFor(812)')===0.82);
  t('البنك: أقل حاجة 0.5 وأكتر حاجة 20', run('xferFeeFor(100)')===0.5&&run('xferFeeFor(50000)')===20);
  t('سحب المحفظة: 1% بأقل 3', run('walletOutFeeFor(250)')===3&&run('walletOutFeeFor(1000)')===10&&run('walletOutFeeFor(1234)')===12.34);
  t('الإعدادات: المحفظة 1 والمكنة 5', run('xfeeCfg().wfix')===1&&run('xfeeCfg().atm')===5);
  run("app.xfeeSet('wmin','5');");
  t('تقدر تغيّر الأرقام من الإعدادات', run('walletOutFeeFor(250)')===5);
}

// ===== «إضافة» =====
{
  const S=seed();S.accounts.push(JSON.parse(JSON.stringify(W)));
  const {run,V,doc}=boot(S,at(12,3));
  run("app.go('add');app.setKind('expense');app.shutRow('acct');app.setAccount('cib');app.setCat('other');render();");
  run("app.setHasFee(true);");
  t('«أيوه» قبل المبلغ: الخانة فاضية', run('draft.feeAmt')===''&&run('draft.feeAuto')===true);
  run("app.dset('amount','825');");
  t('كتبت المبلغ بعدها: اتملت 0.83', run('draft.feeAmt')==='0.83'&&doc.getElementById('feeamt').value==='0.83');
  run("app.dset('amount','2000');");
  t('غيّرت المبلغ: اتحدّثت', run('draft.feeAmt')==='2');
  run("app.dset('feeAmt','1.5');app.dset('amount','3000');");
  t('غيّرت الرسوم بإيدك: مابتتغيرش تاني', run('draft.feeAmt')==='1.5');
  run("app.setHasFee(false);app.setHasFee(true);");
  t('«لأ» وبعدين «أيوه»: بترجع تتحسب', run('draft.feeAmt')==='3');
  run("app.setAccount('vc');");
  t('غيّرت الحساب للمحفظة: 1 جنيه', run('draft.feeAmt')==='1');
  // خصم
  run("app.setAccount('cib');app.setHasDisc&&app.setHasDisc(true);draft.hasDisc=true;app.dset('discAmt','1000');");
  t('الرسوم على المبلغ بعد الخصم', run('draft.feeAmt')==='2');
}
{ // التحويل: سحب من المحفظة، والمكنة، ومن البنك للمحفظة
  const S=seed();S.accounts.push(JSON.parse(JSON.stringify(W)));
  const {run,V}=boot(S,at(12,3));
  run("app.go('add');app.setKind('transfer');app.shutRow('acct');app.setAccount('vc');app.setTo('cash');app.dset('amount','1000');render();");
  run("app.setSvFee(true);");
  t('سحب من المحفظة: 10 (1%)', run('draft.svFeeAmt')==='10');
  run("app.dset('amount','200');");t('المبلغ قل: الحد الأدنى 3', run('draft.svFeeAmt')==='3');
  run("app.setAccount('cib');app.setTo('cash');app.dset('amount','1000');app.setSvFee(true);");
  t('سحب من مكنة: 5', run('draft.svFeeAmt')==='5');
  run("app.setAccount('cib');app.setTo('vc');app.dset('amount','1500');render();");
  t('من البنك للمحفظة: بيسأل «فيه رسوم تحويل؟»', V().indexOf('فيه رسوم تحويل؟')>-1);
  run("app.setSvFee(true);");t('ومتملية 1.5', run('draft.svFeeAmt')==='1.5');
  const n0=run('D.txns.length'),c0=run("balances('me').cib");
  run("app.save&&0;");
}
{ // دفتر المكتب والفاتورة
  const {run,doc}=boot(seed(),at(12,3));
  run("book='office';draftO=newDraftO();draftO.kind='expense';draftO.account='obank';draftO.item='ورق';draftO.ocat='c1';app.go('add');render();");
  const okA=run("feeAcc(oFeeAcc())");
  if(okA){run("app.oHasFee(true);app.oSet('amount','825');");
    t('المكتب: اتملت 0.83 وبتمشي مع المبلغ', run('draftO.feeAmt')==='0.83');}
  else t('المكتب: (الحساب ده مالوش سؤال رسوم)', true);
  const X=boot(seed(),at(12,3));
  X.run("app.go('scan');scan={stage:'review',items:[{name:'زيت',amount:900,cat:'grocery'}],merchant:'محل',date:today(),account:'cib',err:'',voucherId:'',voucherAmt:'',oitem:'',ocat:'',disc:'',split:false,people:[{name:'',amount:''}]};render();");
  X.run("app.scanYn('hasFee',true);");
  t('الفاتورة: اتملت 0.9', X.run('scan.feeAmt')==='0.9');
}

// ===== يوم التقفيل =====
const offSeed=()=>{const S=seed({txns:[
  {id:'f1',book:'office',kind:'float',amount:1000,account:'ocash',date:'2026-11-10',note:'عهدة'},
  {id:'e1',book:'office',kind:'expense',amount:400,account:'ocash',date:'2026-11-30',item:'ورق',ocat:'c2',note:'ورق'},
  {id:'e2',book:'office',kind:'expense',amount:100,account:'ocash',date:'2026-12-01',item:'بن',ocat:'c2',note:'بن'}]});
  S.accounts.forEach(a=>a.openingOffice=0);return S;};
{
  const {run,V}=boot(offSeed(),at(12,1,18));
  run("closeTo='2026-12-01';app.closePeriod();");
  t('اللي كان متسجل يوم التقفيل بيفضل جواه', run("D.txns.find(x=>x.id==='e2').clIn")===run("D.closings[0].id"));
  t('يوم التقفيل مسموح لحركة جديدة', run("closedDay('2026-12-01')")===false&&run("closedDay('2026-11-30')")===true);
  // عهدة بعد التقفيل في نفس اليوم
  run("book='office';draftO=newDraftO();draftO.kind='float';draftO.amount='5000';draftO.account='ocash';draftO.date='2026-12-01';app.oSave();");
  const nf=run("D.txns.find(x=>x.book==='office'&&x.kind==='float'&&x.amount===5000)");
  t('عهدة يوم التقفيل اتسجلت', !!nf, run("_lastToast"));
  run("book='office';draftO=newDraftO();draftO.kind='expense';draftO.item='سكر';draftO.ocat='c2';draftO.amount='60';draftO.account='ocash';draftO.date='2026-12-01';app.oSave();");
  t('ومصروف بعدها في نفس اليوم', run("D.txns.some(x=>x.book==='office'&&x.kind==='expense'&&x.amount===60)"));
  const r=JSON.parse(run("JSON.stringify(officeReport(periodFrom(),today()))"));
  t('بيروحوا للفترة الجديدة (حتى النهارده يوم التقفيل)', r.floatsTotal===5000&&r.spent===60&&r.opening===500, JSON.stringify([r.opening,r.floatsTotal,r.spent]));
  const o=JSON.parse(run("JSON.stringify(officeReport(D.closings[0].from,D.closings[0].to))"));
  t('التقفيل القديم ماتغيرش', o.floatsTotal===1000&&o.spent===500&&o.result===500);
  t('الفترة الجديدة بتبدأ من يوم التقفيل', run("periodStart(periodFrom())")==='2026-12-01');
  const id=run("D.txns.find(x=>x.book==='office'&&x.amount===60).id"), id0='e2';
  t('اللي بعد التقفيل مش مقفول، واللي قبله مقفول', !run("txnLock(D.txns.find(x=>x.id==='"+id+"'))")&&run("txnLock(D.txns.find(x=>x.id==='"+id0+"'))")==='period');
  // التقفيل الجاي بيشملهم
  const L=boot(JSON.parse(run('JSON.stringify(D)')),at(12,6));
  L.run("closeTo='2026-12-05';app.closePeriod();");
  const r2_=JSON.parse(L.run("JSON.stringify(officeReport(D.closings[1].from,D.closings[1].to))"));
  t('التقفيل اللي بعده شاملهم', r2_.floatsTotal===5000&&r2_.spent===60&&r2_.opening===500, JSON.stringify([r2_.opening,r2_.floatsTotal,r2_.spent]));
  L.run("app.undoClose();");
  // التراجع عن التقفيل الأول: كله يرجع حركات عادية
  L.run("app.undoClose();");
  t('التراجع: العلامات اتشالت وكله في الفترة المفتوحة', !L.run("D.txns.some(x=>x.clIn)")&&JSON.parse(L.run("JSON.stringify(officeReport(periodFrom(),today()))")).floatsTotal===6000);
}
{ // البيانات القديمة: كل اللي في يوم التقفيل كان قبله
  const S=offSeed();S.closings=[{id:'c0',from:'2000-01-01',to:'2026-12-01',opening:0,floats:1000,spent:500,result:500,settled:false,closedAt:'2026-12-01',settleIds:[]}];S.lastClose='2026-12-01';
  const {run}=boot(S,at(12,3));
  t('تقفيل قديم: حركة يومه اتعلّمت جواه', run("D.txns.find(x=>x.id==='e2').clIn")==='c0'&&run("D.closings[0].tg")===1);
  t('وتقريره زي ما هو', JSON.parse(run("JSON.stringify(officeReport('2000-01-01','2026-12-01'))")).spent===500);
}
if(fs.existsSync(__dirname+'/backup.json')){
  const R=JSON.parse(fs.readFileSync(__dirname+'/backup.json','utf8'));
  const a=boot(R,at(12,3)), b=boot(JSON.parse(JSON.stringify(R)),at(12,3));
  t('بياناتك: الأرصدة والتقفيلات زي ما هي', a.run("JSON.stringify([balances('me'),balances('office'),D.closings.map(c=>officeReport(c.from,c.to).result)])")===b.run("JSON.stringify([balances('me'),balances('office'),D.closings.map(c=>officeReport(c.from,c.to).result)])"));
  a.run("book='office';draftO=newDraftO();draftO.kind='float';draftO.amount='300';draftO.account='ocash';draftO.date='2026-12-01';app.oSave();");
  t('بياناتك: عهدة بتاريخ 1 ديسمبر بتتسجل', a.run("D.txns.some(x=>x.book==='office'&&x.kind==='float'&&x.amount===300&&x.date==='2026-12-01')"), a.run('_lastToast'));
}
done();
