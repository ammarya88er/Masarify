// نوع البنزين (92 / 95): بيبدأ فاضي في الفورم ولازم تختاره، والتسجيلات القديمة بتفتح على النوع المتسجل فيها
const {boot,seed,t,done,r2}=require('./harness');
const NOW=Date.UTC(2026,10,16,9);
const ev='{stopPropagation(){}}';
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
const base=()=>seed({monthMode:'',txns:[
  tx({id:'a95',cat:'fuel',veh:'v1',amount:120,liters:5,fuelType:'95',date:'2026-11-03'}),
  tx({id:'a92',cat:'fuel',veh:'v1',amount:90,liters:4.5,fuelType:'92',date:'2026-11-07'}),
  tx({id:'anot',cat:'fuel',veh:'v1',amount:80,date:'2026-11-09'}),
  tx({id:'aold',cat:'fuel',amount:70,date:'2026-08-29',note:'بنزين'})]});
{ const {run,V,B}=boot(base(),NOW);
  run("app.go('add');draft.kind='expense';app.shutRow('acct');app.setAccount('cash');app.setCat('fuel');app.setExtra(false);app.dset('amount','100');render();");
  t('فورم جديد: النوع فاضي', run("draft.fuelType")==='');
  t('مفيش اختيار متعلم عليه', V().indexOf('نوع البنزين <b>*</b>')>-1&&!/chip[^"]*on"[^>]*app\.setFuelType/.test(V()));
  t('الحفظ مقفول لحد ما تختار', run("entryOk()")===false&&/id="entrysave" disabled/.test(V()));
  const n0=run("D.txns.length");
  run("app['saveEntry']();");
  t('الحفظ مابيسجلش من غير نوع', run("D.txns.length")===n0);
  run("app.setFuelType('95');");
  t('اخترت 95: الحفظ اتفتح', run("entryOk()")===true);
  run("app['saveEntry']();");
  const f=JSON.parse(run("JSON.stringify(D.txns.find(x=>x.cat==='fuel'&&x.amount===100))"));
  t('اتسجل بـ 95 واللترات من سعر 95', f&&f.fuelType==='95'&&f.liters===r2(100/17)&&f.litersEst===true, JSON.stringify(f));
  run("app.go('add');draft.kind='expense';app.shutRow('acct');app.setAccount('cash');app.setCat('fuel');");
  t('الفورم اللي بعده بيبدأ فاضي تاني (مابيفتكرش آخر نوع)', run("draft.fuelType")==='');
}
{ // التعديل: كل سطر بيفتح على نوعه، والحفظ من غير تغيير مابيغيرش حاجة
  const {run,V,B}=boot(base(),NOW);
  const b0=B('me','cash'), all0=run("JSON.stringify(D.txns.map(x=>[x.id,x.amount,x.fuelType,x.liters,x.litersEst,x.veh]))");
  run(`app.startTxnEdit(${ev},'a95');`);
  t('سطر 95 بيفتح على 95', run("draft.fuelType")==='95'&&run("entryOk()")===true);
  run("app['saveEntry']();");
  run(`app.startTxnEdit(${ev},'a92');`);
  t('سطر 92 بيفتح على 92', run("draft.fuelType")==='92');
  run("app['saveEntry']();");
  const t95=JSON.parse(run("JSON.stringify(D.txns.find(x=>x.cat==='fuel'&&x.amount===120))")), t92=JSON.parse(run("JSON.stringify(D.txns.find(x=>x.cat==='fuel'&&x.amount===90))"));
  t('حفظ من غير تغيير: النوع واللترات زي ما هم', t95.fuelType==='95'&&t95.liters===5&&!t95.litersEst&&t92.fuelType==='92'&&t92.liters===4.5, JSON.stringify([t95,t92]));
  t('الرصيد ماتغيرش', B('me','cash')===b0);
  run(`app.startTxnEdit(${ev},'${t95.id}');app.setExtra(true);app.dset('note','ملاحظة');app.saveEntry();`);
  /* التعديل التاني بقى عملية (op): لسه بيفتح على النوع المتسجل في السطر */
  run(`app.startTxnEdit(${ev},'${t95.id}');`);
  t('التعديل التاني (من العملية) بيفتح على 95', run("draft.fuelType")==='95');
  run("app.cancelEditOp();");
  /* لو النوع في العملية مختلف عن السطر (اتسجلت زمان بالافتراضي)، السطر هو اللي بيكسب */
  run(`D.ops[D.txns.find(x=>x.id==='${t95.id}').op].d.fuelType='92';app.startTxnEdit(${ev},'${t95.id}');`);
  t('النوع من السطر مش من العملية', run("draft.fuelType")==='95');
  run("app.cancelEditOp();");
  run(`app.startTxnEdit(${ev},'anot');`);
  t('سطر من غير نوع بيفتح فاضي والحفظ مقفول', run("draft.fuelType")===''&&run("entryOk()")===false);
  run("app.setFuelType('92');app['saveEntry']();");
  const tn=JSON.parse(run("JSON.stringify(D.txns.find(x=>x.cat==='fuel'&&x.amount===80))"));
  t('اخترت 92 للسطر اللي كان من غير نوع', tn.fuelType==='92', JSON.stringify(tn));
  run(`app.startTxnEdit(${ev},'aold');`);
  t('سطر قديم من غير مركبة: بيفتح فاضي', run("draft.fuelType")===''&&run("entryOk()")===false);
  run("app.setFuelType('95');app['saveEntry']();");
  const to=JSON.parse(run("JSON.stringify(D.txns.find(x=>x.cat==='fuel'&&x.amount===70))"));
  t('السطر القديم خد النوع من غير مركبة ولا لترات (مفيش رقم اتغير)', to.fuelType==='95'&&!to.veh&&!to.liters, JSON.stringify(to));
  t('الرصيد في الآخر زي الأول', B('me','cash')===b0);
}
{ // المركبات مقفولة: مفيش سؤال نوع
  const s=base();s.vehicles=[];s.txns=[];
  const {run}=boot(s,NOW);
  run("app.go('add');draft.kind='expense';app.shutRow('acct');app.setAccount('cash');app.setCat('fuel');app.setExtra(false);app.dset('amount','50');");
  t('من غير مركبات: الحفظ مش مستني النوع', run("fuelNeed()")===false&&run("entryOk()")===true);
}
done();
