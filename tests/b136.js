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
  t('السداد غطّى الفواتير 30 (التزام) بالرصيد الزيادة', F.paid.pay===30, JSON.stringify(F.paid));
  t('مفيش رصيد زيادة فاضل', F.CR.card===0, JSON.stringify(F.CR));
  /* سداد تاني 50: يغطي الأكل 40 ويفضل 10 رصيد */
  run("D.txns.unshift({id:'pay2',book:'me',kind:'transfer',account:'cib',to:'card',amount:50,date:'2026-11-16'});stampQ();save();");
  const G=JSON.parse(run("JSON.stringify(cardFifo())"));
  t('سداد 50: الأكل 40 اتدفع، والطابور فاضي', qSum(run)===0&&G.food.pay2===40, JSON.stringify(G.food));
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
  t('الأكل 50 اتغطى من المرتجع، والطابور فاضي', qSum(run)===0&&F.food.rf===50, JSON.stringify(F.food));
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
done();
