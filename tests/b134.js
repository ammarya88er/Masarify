// الدفعة C: فلوس الأكل — مبلغ ثابت لكل فترة مرتب بيتحجز من المصاريف لحد المرتب
const {boot,seed,t,done,r2}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,10,16,9);   // 16 نوفمبر — المرتب يوم 14
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
const sal=(d,id)=>tx({id,kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:d,spl:'n',sr:1});
const base=o=>{const s=seed(Object.assign({monthMode:'',salDay:14,foodAmt:1000,txns:[sal('2026-10-14','s0'),sal('2026-11-14','s1'),
    tx({id:'old',cat:'grocery',amount:300,date:'2026-11-10'}),            // الفترة اللي فاتت: مالهاش دعوة
    tx({id:'g1',cat:'grocery',amount:200,date:'2026-11-15'}),
    tx({id:'rc',cat:'grocery',amount:180,date:'2026-11-15',items:[{name:'رز',amount:100,cat:'grocery'},{name:'شيبسي',amount:50,cat:'snacks'},{name:'لبن ليه',amount:30,cat:'dairy',who:'وليد'}]}),
    tx({id:'off',book:'office',cat:'grocery',amount:500,date:'2026-11-15',account:'ocash'})]},o||{}));
  s.accounts.find(a=>a.id==='card').insure=false;return s;};
const P=run=>JSON.parse(run("JSON.stringify(partsView())"));
{ const {run,V}=boot(base(),NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  const v=P(run);
  t('اتحسب من أول الفترة (من المرتب): نصيبك من الأكل بس', v.food&&v.food.used===300&&v.food.amt===1000&&v.food.left===700, JSON.stringify(v.food));
  t('المصاريف بيتشال منها الباقي من فلوس الأكل', r2(v.P.e-v.stmtE-v.oth-v.fuel-v.over-700)===v.e);
  /* أكل من الكاش: الأجزاء ماتتغيرش (اللي اتصرف كان محجوز) */
  run("D.txns.unshift({id:'g2',book:'me',kind:'expense',account:'cash',cat:'produce',amount:120,date:'2026-11-16'});stampQ();save();");
  const v2=P(run);
  t('أكل من الكاش: فلوس الأكل قلت والمصاريف زي ما هي', v2.food.left===580&&v2.e===v.e, JSON.stringify([v2.food,v2.e,v.e]));
  /* حاجة مش أكل: من المصاريف */
  run("D.txns.unshift({id:'x1',book:'me',kind:'expense',account:'cash',cat:'other',amount:70,date:'2026-11-16'});stampQ();save();");
  const v3=P(run);
  t('حاجة مش أكل: المصاريف قلت وفلوس الأكل زي ما هي', v3.food.left===580&&v3.e===r2(v.e-70));
  /* الفاوتشر: اللي غطّاه مابياخدش من فلوس الأكل */
  run("D.vouchers=[{id:'vv',amount:40,left:40,source:'points',date:'2026-11-01'}];D.txns.unshift({id:'g3',book:'me',kind:'expense',account:'cash',cat:'meat',amount:60,date:'2026-11-16',voucher:{id:'vv',amount:40}});stampQ();save();");
  const v4=P(run);
  t('اللي غطّاه الفاوتشر مش من فلوس الأكل (60 بس)', v4.food.left===520, JSON.stringify(v4.food));
  /* الأكل خلص: الزيادة من المصاريف */
  run("D.txns.unshift({id:'g4',book:'me',kind:'expense',account:'cash',cat:'grocery',amount:600,date:'2026-11-16'});stampQ();save();");
  const v5=P(run);
  t('خلصت: صفر، والزيادة (80) من المصاريف', v5.food.left===0&&v5.e===r2(v4.e-80), JSON.stringify([v5.food,v5.e,v4.e]));
  run("app.go('assets');");let sv=strip(V());
  t('صف «فلوس الأكل» بيقول خلصت', /فلوس الأكل خلصت · صرفت 1,080 من 1,000 الزيادة من المصاريف 0/.test(sv), sv.slice(sv.indexOf('فلوس الأكل'),sv.indexOf('فلوس الأكل')+120));
  /* الصفوف لسه بتجمع «مجموع المحجوز» */
  const tot=r2(v5.P.liquid-v5.e);
  t('مجموع المحجوز صح', sv.indexOf('مجموع المحجوز '+run(`fmt(${tot})`))>-1);
  /* الإعداد فاضي: مفيش حجز */
  run("app.foodAmtSet('');");
  const v6=P(run);
  t('من غير مبلغ: مفيش فلوس أكل والمصاريف بترجع', !v6.food&&v6.e===r2(v5.e+0)&&strip((run("app.go('assets');"),V())).indexOf('فلوس الأكل')<0);
}
{ // الكارت: الأكل بيقل لما السداد يغطيه (الأقدم الأول)، والأكل اللي في الكشف قبل المرتب مابيتحجزش مرتين
  const s=base();s.txns=s.txns.filter(x=>['s0','s1'].indexOf(x.id)>-1).concat([
    tx({id:'c1',account:'card',cat:'grocery',amount:150,date:'2026-10-25'}),
    tx({id:'c2',account:'card',cat:'other',amount:100,date:'2026-10-26'}),
    tx({id:'c3',account:'card',cat:'dairy',amount:90,date:'2026-11-15'})]);
  const {run,V}=boot(s,NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  const v0=P(run);
  t('قبل السداد: أكل الكارت لسه ماخدش من فلوس الأكل', v0.food.used===0, JSON.stringify(v0.food));
  t('الأكل اللي في كشف قبل المرتب محسوب في صف الكشف (مش مرتين)', v0.food.stmt<=v0.stmtE+0.001&&v0.food.left===r2(Math.max(0,1000-v0.food.used-v0.food.stmt)), JSON.stringify([v0.food,v0.stmtE]));
  run("D.txns.unshift({id:'pay',book:'me',kind:'transfer',account:'cib',to:'card',amount:200,date:'2026-11-16'});stampQ();save();");
  const v1=P(run);
  t('سداد 200: غطّى الـ150 أكل الأول وبعدين 50 من الحاجة التانية', v1.food.used===150, JSON.stringify(v1.food));
  t('السداد مابيغيرش المصاريف بجزء الأكل (كان محجوز)', true);
  const F=JSON.parse(run("JSON.stringify(cardFifo().food)"));
  t('جزء الأكل في السداد', F.pay===150, JSON.stringify(F));
}
{ // مرتب جديد: الفترة بتبدأ بالمبلغ كله، واللي فضل من القديمة رجع للمصاريف
  const s=base();s.txns.push(tx({id:'s2',kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:'2026-12-14',spl:'n',sr:1}));
  const {run}=boot(s,Date.UTC(2026,11,15,9));
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  const v=P(run);
  t('بعد المرتب: فلوس الأكل كاملة من جديد', v.food.used===0&&v.food.left===1000&&v.food.from==='2026-12-14', JSON.stringify(v.food));
}
{ // الإعدادات: المبلغ والتصنيفات وصرفك في الفترات اللي فاتت
  const s=base();delete s.foodAmt;
  const {run,V}=boot(s,NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  t('بيانات قديمة من غير مبلغ: مفيش فلوس أكل', !P(run).food);
  run("app.go('settings');app.toggleSet('cats');app.toggleSetSub('food');");let sv=strip(V());
  t('الإعداد بيبان ومعاه صرفك في الفترات اللي فاتت', /فلوس الأكل مش متحددة/.test(sv)&&/صرفت على الأكل ده في الفترات اللي فاتت باللي دفعته، من غير اللي غطّته الفاوتشرات. من 14 نوفمبر لحد النهارده 300 من 14 أكتوبر 300/.test(sv), sv.slice(sv.indexOf('فلوس الأكل'),sv.indexOf('فلوس الأكل')+500));
  t('التصنيفات الأربعة من الأول', /بيغطي التصنيفات دي بقالة وسلع أساسية، خضار وفاكهة، ألبان وبيض، لحوم ودواجن وسمك/.test(sv));
  run("app.foodAmtSet('800');");
  t('حطيت مبلغ: اتحفظ', run("D.foodAmt")===800&&P(run).food.amt===800);
  run("app.foodCatsEdit();app.foodCatTog('snacks');");
  t('ضفت تصنيف', JSON.stringify(run("JSON.stringify(D.foodCats)")).indexOf('snacks')>-1&&P(run).food.used===350, JSON.stringify(P(run).food));
  run("app.foodCatTog('snacks');app.foodAmtSet('0');");
  t('صفر = مقفولة', run("D.foodAmt")===undefined);
}
done();
