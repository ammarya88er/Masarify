// رصيد زيادة على الكارت: سداد أكتر من اللي في الطابور، أو مرتجع والكارت فاضي، بيفضل يغطي اللي بعده
// (طابور الكارت لازم يساوي رصيد الكارت: cardDebt)
const {boot,seed,t,done,r2}=require('./harness');
const NOW=Date.UTC(2026,10,16,9);   // 16 نوفمبر — المرتب يوم 14
const tx=o=>Object.assign({book:'me',kind:'expense',account:'card',note:''},o);
const sal=(d,id)=>tx({id,kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:d,spl:'n',sr:1});
const base=txns=>{const s=seed({monthMode:'',salDay:14,foodAmt:1000,txns});s.accounts.find(a=>a.id==='card').insure=false;return s;};
const qSum=run=>r2(JSON.parse(run("JSON.stringify(cardFifo().Q.card)")).reduce((x,i)=>x+i.l+i.e,0));
const split=run=>run("D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
{ // سداد 130 والكارت عليه 100، وبعده في نفس اليوم سطر فواتير 30 (اتسجل بعد السداد)، وبعدها أكل 40
  const {run}=boot(base([
    tx({id:'e3',cat:'grocery',amount:40,date:'2026-11-15',_q:5}),
    tx({id:'e2',cat:'bills',amount:30,date:'2026-11-14',_q:4}),
    tx({id:'pay',kind:'transfer',account:'cib',to:'card',amount:130,date:'2026-11-14',_q:3}),
    tx({id:'e1',cat:'clothes',amount:100,date:'2026-11-13',_q:2}),
    sal('2026-10-14','s0')]),NOW);
  split(run);
  t('رصيد الكارت 40 (100 + 30 + 40 − 130)', run("cardDebt(D.accounts.find(a=>a.id==='card'))")===40);
  t('الطابور = رصيد الكارت: الأكل 40 بس لسه ماتسددش', qSum(run)===40, qSum(run));
  const F=JSON.parse(run("JSON.stringify(cardFifo())"));
  t('الرصيد الزيادة من السداد غطّى الفواتير 30 (التزام) يوم السطر نفسه', F.cpaid.e2===30&&!F.paid.pay, JSON.stringify([F.paid,F.cpaid]));
  t('مفيش رصيد زيادة فاضل', F.CR.card===0, JSON.stringify(F.CR));
  /* سداد تاني 50: يغطي الأكل 40 ويفضل 10 رصيد */
  run("D.txns.unshift({id:'pay2',book:'me',kind:'transfer',account:'cib',to:'card',amount:50,date:'2026-11-16'});stampQ();save();");
  const G=JSON.parse(run("JSON.stringify(cardFifo())"));
  t('سداد 50: الأكل 40 اتدفع، والطابور فاضي', qSum(run)===0&&G.food.pay2===40&&G.paid.pay2===0, JSON.stringify(G.food));
  t('الـ10 الزيادة فضلت رصيد = اللي متاح فوق الحد', G.CR.card===10&&r2(run("availOf('card')")-42000)===10, JSON.stringify(G.CR));
}
{ // مرتجع 60 والكارت فاضي، وبعده أكل 50 على الكارت: اتغطى من المرتجع
  const {run}=boot(base([
    tx({id:'g',cat:'grocery',amount:50,date:'2026-11-16',_q:5}),
    tx({id:'rf',cat:'clothes',amount:-60,refundOf:'c1',date:'2026-11-15',_q:4}),
    tx({id:'pay',kind:'transfer',account:'cib',to:'card',amount:60,date:'2026-11-12',_q:3}),
    tx({id:'c1',cat:'clothes',amount:60,date:'2026-11-11',_q:2}),
    sal('2026-11-14','s0')]),NOW);
  split(run);
  t('رصيد الكارت: 10 زيادة (60 − 60 − 60 + 50)', r2(run("availOf('card')")-42000)===10);
  const F=JSON.parse(run("JSON.stringify(cardFifo())"));
  t('الأكل 50 اتغطى من المرتجع يوم السطر، والطابور فاضي', qSum(run)===0&&F.cfood.g===50&&!F.food.rf, JSON.stringify([F.food,F.cfood]));
  t('فاضل 10 رصيد', F.CR.card===10, JSON.stringify(F.CR));
  /* فلوس الأكل: الأكل اللي غطّاه المرتجع اتصرف من فلوس الأكل */
  const f=JSON.parse(run("JSON.stringify(foodCalc())"));
  t('فلوس الأكل: صرفت 50', f.used===50&&f.left===950, JSON.stringify(f));
}
{ // من غير رصيد زيادة: زي الأول بالظبط
  const {run}=boot(base([
    tx({id:'e2',cat:'grocery',amount:30,date:'2026-11-15',_q:4}),
    tx({id:'pay',kind:'transfer',account:'cib',to:'card',amount:70,date:'2026-11-14',_q:3}),
    tx({id:'e1',cat:'clothes',amount:100,date:'2026-11-13',_q:2}),
    sal('2026-10-14','s0')]),NOW);
  split(run);
  const F=JSON.parse(run("JSON.stringify(cardFifo())"));
  t('سداد أقل من اللي عليه: فاضل 30 من الهدوم و30 أكل', qSum(run)===60&&F.CR.card===0&&run("cardDebt(D.accounts.find(a=>a.id==='card'))")===60);
}
{ // رصيد زيادة من قبل المرتب بيغطي أكل وفواتير بعده: بيتحسبوا في الفترة الجديدة يوم السطر
  const {run}=boot(base([
    tx({id:'b',cat:'bills',amount:30,date:'2026-11-15',_q:6}),
    tx({id:'g',cat:'grocery',amount:40,date:'2026-11-15',_q:5}),
    sal('2026-11-14','s1'),
    tx({id:'pay',kind:'transfer',account:'cib',to:'card',amount:170,date:'2026-11-12',_q:3}),
    tx({id:'c',cat:'clothes',amount:100,date:'2026-11-11',_q:2})]),NOW);
  run("D.psplit={start:'2026-11-10',q:0,a0:0,l0:100,m0:15000,v:4};save();");
  t('الكارت فاضي (100 + 40 + 30 − 170)', qSum(run)===0&&run("cardDebt(D.accounts.find(a=>a.id==='card'))")===0);
  const f=JSON.parse(run("JSON.stringify(foodCalc())"));
  t('فلوس الأكل: الأكل 40 اتحسب في الفترة الجديدة', f.from==='2026-11-14'&&f.used===40&&f.left===960, JSON.stringify(f));
  /* الالتزامات: 100 من البداية + 3000 (تلت المرتب) − 30 الفواتير يوم 15، ويوم 13 لسه 100 */
  t('جزء الالتزامات قبل المرتب لسه 100 (الفواتير لسه مانزلتش)', run("partsCalc({upTo:'2026-11-13'}).l")===100);
  t('وبعدها 100 + 3000 − 30 = 3070', run("partsCalc().l")===3070, run("partsCalc().l"));
}
{ // رصيد افتتاحي فوق الحد، ومرتجع التزام والكارت فاضي، ودخل على الكارت
  const s=base([
    tx({id:'g',cat:'grocery',amount:20,date:'2026-11-16',_q:7}),
    tx({id:'cb',kind:'income',icat:'other',amount:15,account:'card',date:'2026-11-15',_q:6}),
    tx({id:'rf',cat:'bills',amount:-30,refundOf:'b',date:'2026-11-15',_q:5}),
    tx({id:'pay',kind:'transfer',account:'cib',to:'card',amount:30,date:'2026-11-13',_q:4}),
    tx({id:'b',cat:'bills',amount:30,date:'2026-11-12',_q:3}),
    sal('2026-10-14','s0')]);
  s.accounts.find(a=>a.id==='card').opening=42010;   // 10 زيادة فوق الحد
  const {run}=boot(s,NOW);split(run);
  /* 10 + 30 − 30 + 30 (مرتجع) + 15 (دخل) − 20 أكل = 35 رصيد زيادة */
  const F=JSON.parse(run("JSON.stringify(cardFifo())"));
  t('رصيد زيادة 35 = اللي متاح فوق الحد', F.CR.card===35&&r2(run("availOf('card')")-42000)===35&&qSum(run)===0, JSON.stringify(F.CR));
  /* الافتتاحي 10 راح للفواتير، فالسداد 30 فضل منه 10؛ الأكل 20 = 10 من السداد + 10 من المرتجع، والدخل 15 لسه رصيد */
  t('الأكل 20 اتغطى من السداد والمرتجع يوم السطر', F.cfood.g===20&&!F.cpaid.g, JSON.stringify([F.cfood,F.cpaid]));
  t('فلوس الأكل: صرفت 20', run("foodCalc().used")===20);
}
{ // سداد قبل بداية التقسيم فضل منه رصيد غطّى فواتير بعد البداية: الأجزاء ماتتغيرش (فلوسه خرجت قبل البداية)
  const mk=withB=>base([].concat(withB?[tx({id:'b',cat:'bills',amount:30,date:'2026-11-15',_q:5})]:[],[
    tx({id:'pay',kind:'transfer',account:'cib',to:'card',amount:130,date:'2026-11-12',_q:3}),
    tx({id:'c',cat:'clothes',amount:100,date:'2026-11-11',_q:2})]));
  const P=withB=>{const {run}=boot(mk(withB),NOW);run("D.psplit={start:'2026-11-13',q:3,a0:0,l0:500,m0:14870,v:4};save();");
    return JSON.parse(run("JSON.stringify([partsCalc(),cardFifo().cpaid])"));};
  const [a]=P(false), [b,cp]=P(true);
  t('الفواتير اللي غطّاها الرصيد: الالتزامات 500 والمصاريف زي ما هي', b.l===500&&a.l===500&&b.e===a.e&&!cp.b, JSON.stringify([a.l,a.e,b.l,b.e,cp]));
}
done();
