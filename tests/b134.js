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
  t('المصاريف بيتشال منها الباقي من فلوس الأكل', r2(v.P.e-v.stmtE-v.oth-v.over-700)===v.e);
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
  run("app.go('period');");let sv=strip(V());
  t('صف «فلوس الأكل» بيقول خلصت', /فلوس الأكل خلصت · صرفت 1,080 من 1,000 0/.test(sv), sv.slice(sv.indexOf('فلوس الأكل'),sv.indexOf('فلوس الأكل')+120));
  /* الصفوف لسه بتجمع «مجموع المحجوز» */
  const tot=r2(v5.P.liquid-v5.e);
  t('مجموع المحجوز صح', sv.indexOf('المحجوز كله '+run(`fmt(${tot})`))>-1);
  /* الإعداد فاضي: مفيش حجز */
  run("app.openSet('food');document.getElementById('foodamt').value='';app.foodSave();");
  const v6=P(run);
  t('من غير مبلغ: مفيش فلوس أكل والمصاريف بترجع', !v6.food&&v6.e===r2(v5.e+0)&&strip((run("app.go('period');"),V())).indexOf('فلوس الأكل')<0);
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
  run("D.txns.unshift({id:'pay',book:'me',kind:'transfer',account:'cib',to:'card',amount:200,date:'2026-11-16'});stampQ();save();");
  const v1=P(run);
  t('سداد 200: غطّى الـ150 أكل الأول وبعدين 50 من الحاجة التانية', v1.food.used===150, JSON.stringify(v1.food));
  /* السداد من البنك: الـ150 أكل كانت محجوزة في فلوس الأكل، فالمصاريف بتقل بالـ50 بس (الحاجة التانية) */
  t('السداد بيقلل المصاريف باللي مش أكل بس', v1.e===r2(v0.e-50), JSON.stringify([v0.e,v1.e]));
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
  run("app.go('settings');app.openSet('food');");let sv=strip(V());
  t('الإعداد بيبان ومعاه صرفك في الفترات اللي فاتت', /صرفت على الأكل ده في الفترات اللي فاتت باللي دفعته، من غير اللي غطّته الفاوتشرات، بيوم ما اشتريته. من 14 نوفمبر لحد النهارده 300 من 14 أكتوبر 300/.test(sv), sv.slice(sv.indexOf('فلوس الأكل'),sv.indexOf('فلوس الأكل')+500));
  t('التصنيفات الأربعة من الأول', /التصنيفات اللي بتتحسب أكل بقالة وسلع أساسية، خضار وفاكهة، ألبان وبيض، لحوم ودواجن وسمك/.test(sv));
  run("document.getElementById('foodamt').value='800';app.foodSave();");
  t('حطيت مبلغ: اتحفظ', run("D.foodAmt")===800&&P(run).food.amt===800);
  run("app.foodCatsEdit();app.foodCatTog('snacks');");
  t('ضفت تصنيف', JSON.stringify(run("JSON.stringify(D.foodCats)")).indexOf('snacks')>-1&&P(run).food.used===350, JSON.stringify(P(run).food));
  run("app.foodCatTog('snacks');app.openSet('food');document.getElementById('foodamt').value='0';app.foodSave();");
  t('صفر = مقفولة', run("D.foodAmt")===undefined);
}
{ // المرتجع كاش: من الفترة دي بيرجع لفلوس الأكل، ومن الفترة اللي فاتت بيرجع للمصاريف (ومايعدّيش المبلغ)
  const {run}=boot(base(),NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  const v0=P(run);
  run("D.txns.unshift({id:'r1',book:'me',kind:'expense',account:'cash',cat:'grocery',amount:-200,date:'2026-11-16',refundOf:'old',note:'مرتجع — قديم'});stampQ();save();");
  const v1=P(run);
  t('مرتجع أكل الفترة اللي فاتت: فلوس الأكل زي ما هي والمصاريف زادت 200', v1.food.used===v0.food.used&&v1.food.left===700&&v1.e===r2(v0.e+200), JSON.stringify([v0.food,v1.food,v0.e,v1.e]));
  run("D.txns.unshift({id:'r2',book:'me',kind:'expense',account:'cash',cat:'grocery',amount:-50,date:'2026-11-16',refundOf:'g1',note:'مرتجع — g1'});stampQ();save();");
  const v2=P(run);
  t('مرتجع أكل الفترة دي: رجع لفلوس الأكل (والمصاريف زي ما هي)', v2.food.used===250&&v2.e===v1.e, JSON.stringify([v2.food,v2.e,v1.e]));
  run("D.txns.unshift({id:'r3',book:'me',kind:'expense',account:'cash',cat:'grocery',amount:-400,date:'2026-11-16',refundOf:'g1',note:'مرتجع كبير'});stampQ();save();");
  const v3=P(run);
  t('اللي اتصرف عمره ما يبقى بالسالب', v3.food.used===0&&v3.food.left===1000, JSON.stringify(v3.food));
  /* مرتجع لسه محجوز: مالوش دعوة */
  run("D.txns=D.txns.filter(x=>x.id!=='r3');D.txns.unshift({id:'r4',book:'me',kind:'expense',account:'cash',cat:'grocery',amount:-90,date:'2026-11-16',refundOf:'g1',refWait:true});stampQ();save();");
  t('مرتجع محجوز لسه مابيرجعش', P(run).food.used===250);
}
{ // مرتجع على الكارت: جزء الأكل بيتشال من سطره هو، مش من أقدم سطر؛ واللي مش أكل من الفلوس اللي مش أكل
  const s=base();s.txns=s.txns.filter(x=>['s0','s1'].indexOf(x.id)>-1).concat([
    tx({id:'c1',account:'card',cat:'grocery',amount:150,date:'2026-10-25'}),
    tx({id:'c2',account:'card',cat:'other',amount:100,date:'2026-10-26'}),
    tx({id:'c3',account:'card',cat:'dairy',amount:90,date:'2026-11-15'}),
    tx({id:'rc3',account:'card',cat:'dairy',amount:-40,date:'2026-11-16',refundOf:'c3'}),
    tx({id:'rc2',account:'card',cat:'other',amount:-60,date:'2026-11-16',refundOf:'c2'})]);
  const {run}=boot(s,NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  const Q=JSON.parse(run("JSON.stringify(cardFifo().Q.card)"));
  const it=id=>Q.find(x=>x.t===id)||{};
  t('مرتجع الأكل اتشال من سطره (c3 فضل 50 أكل) وأقدم سطر أكل زي ما هو', it('c3').f===50&&it('c3').e===50&&it('c1').f===150&&it('c1').e===150, JSON.stringify(Q));
  t('مرتجع الحاجة التانية اتشال من الفلوس اللي مش أكل', it('c2').e===40, JSON.stringify(Q));
  t('مفيش أكل اتحسب اتصرف من المرتجعات', P(run).food.used===0, JSON.stringify(P(run).food));
  /* سداد كل اللي على الكارت: الأكل اللي اتصرف = 150 + 50 */
  run("D.txns.unshift({id:'pay',book:'me',kind:'transfer',account:'cib',to:'card',amount:240,date:'2026-11-16'});stampQ();save();");
  t('السداد: الأكل اللي فاضل على الكارت بس (200)', P(run).food.used===200, JSON.stringify(P(run).food));
  /* مرتجع أكل بعد ما اتسدد: بيرجع لفلوس الأكل */
  run("D.txns.unshift({id:'rc1',book:'me',kind:'expense',account:'card',cat:'grocery',amount:-30,date:'2026-11-16',refundOf:'c3'});stampQ();save();");
  t('مرتجع أكل بعد السداد: رجع لفلوس الأكل', P(run).food.used===170, JSON.stringify(P(run).food));
}
{ // جزء من حساب تاني: الكاش على طول، والكارت لما يتسدد. وسطر التزام بتصنيف أكل مابيتحسبش مرتين
  const s=base();s.txns=s.txns.filter(x=>['s0','s1'].indexOf(x.id)>-1).concat([
    tx({id:'m',account:'card',cat:'grocery',amount:80,date:'2026-11-15',op:'o1'}),
    tx({id:'pt',account:'cash',cat:'grocery',amount:20,date:'2026-11-15',partOf:'m',op:'o1',note:'باقي الدفع'}),
    tx({id:'lb',account:'cash',cat:'grocery',amount:70,date:'2026-11-15',lia:1})]);
  const {run}=boot(s,NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  const v=P(run);
  t('جزء الكاش (20) بس، والكارت لسه، والتزام مش من فلوس الأكل', v.food.used===20, JSON.stringify(v.food));
  const pre=r2(v.P.e-v.stmtE-v.oth-v.over-v.food.left);
  t('المصاريف = الجزء ناقص اللي جاي ناقص فلوس الأكل', pre===v.e);
}
{ // الفترة بترتيب التسجيل: سطر في يوم المرتب اتسجل قبله تبع الفترة اللي فاتت
  const s=base();s.txns.push(tx({id:'same',cat:'grocery',amount:40,date:'2026-11-14'}));
  const {run}=boot(s,NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};");
  /* «same» اتسجل قبل المرتب، و«after» بعده */
  run("D.txns.find(x=>x.id==='same')._q=1;D.txns.find(x=>x.id==='s1')._q=2;D.txns.unshift({id:'after',book:'me',kind:'expense',account:'cash',cat:'grocery',amount:25,date:'2026-11-14',note:''});stampQ();save();");
  t('قبل المرتب في نفس اليوم: مش من الفترة دي، وبعده: منها', P(run).food.used===325, JSON.stringify(P(run).food));
}
{ // التعديل من غير تغيير والمسح والتراجع
  const {run}=boot(base(),NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  const v0=P(run);
  run("app.startTxnEdit({stopPropagation(){}},'g1')");if(run("!!eTxn"))run("app.saveTxnEdit('g1')");else run("app['saveEntry']();");
  const v1=P(run);
  t('تعديل من غير تغيير: فلوس الأكل والمصاريف زي ما هم', v1.food.used===v0.food.used&&v1.e===v0.e, JSON.stringify([v0.food,v1.food]));
  run("app.go('log');openTxn='g1';render();app.delTxn({stopPropagation(){}},'g1');");
  const v2=P(run);
  t('المسح: رجعت 200 لفلوس الأكل', v2.food.used===r2(v0.food.used-200), JSON.stringify(v2.food));
  run("app.undoLast();");
  const v3=P(run);
  t('التراجع: زي الأول بالظبط', v3.food.used===v0.food.used&&v3.e===v0.e);
}
{ // اختيار التصنيفات: من غير فواتير ورسوم وفلوس الناس والاشتراكات، والأكتر استخدامًا مع «كل التصنيفات»
  const {run,V}=boot(base(),NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};D.txns.find(t=>t.id==='rc').items[2].who='';save();");   // صنف حد تاني تصنيفه مابيتحسبش من اللي بتستخدمه
  run("app.go('settings');app.openSet('food');app.foodCatsEdit();");
  const sv=strip(V()), i=sv.indexOf('التصنيفات اللي بتتحسب أكل'), part=sv.slice(i,sv.indexOf('نصيبك بس',i));
  t('التصنيفات اللي مالهاش دعوة مش موجودة', !/فواتير|عمولات ورسوم|فلوس عند الناس|اشتراكات/.test(part), part);
  t('فيه «كل التصنيفات»', part.indexOf('كل التصنيفات')>-1, part);
  run("app.foodCatsMore();");const p2=strip(V());
  t('«كل التصنيفات» بيفتح الباقي ولسه من غير الفواتير', p2.indexOf('كل التصنيفات ▾')<0&&!/فواتير|اشتراكات/.test(p2.slice(p2.indexOf('التصنيفات اللي بتتحسب أكل'),p2.indexOf('نصيبك بس'))), p2.slice(p2.indexOf('التصنيفات اللي بتتحسب أكل'),p2.indexOf('نصيبك بس')));
  run("app.openSet('food');app.openSet('food');");
  t('قفل الجزء وفتحه: الاختيار مقفول تاني', strip(V()).indexOf('كل التصنيفات ▾')<0&&run("foodCatsOpen")===false);
}
{ // أكل في كشف الكارت اللي قبل المرتب: محجوز في صف الكشف، فبيتشال من فلوس الأكل (مش مرتين)، والسداد مابيغيرش المصاريف
  const s=base();s.txns=s.txns.filter(x=>['s0','s1'].indexOf(x.id)>-1).concat([tx({id:'k1',account:'card',cat:'grocery',amount:150,date:'2026-10-15'})]);
  const {run}=boot(s,NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
  const v0=P(run);
  t('الكشف فيه 150 أكل: صف الأكل 850', v0.food.stmt===150&&v0.food.used===0&&v0.food.left===850&&v0.stmtE===150, JSON.stringify([v0.food,v0.stmtE]));
  t('المصاريف = الجزء ناقص الكشف ناقص 850 بس', v0.e===r2(v0.P.e-v0.stmtE-v0.oth-v0.over-850));
  run("D.txns.unshift({id:'kp',book:'me',kind:'transfer',account:'cib',to:'card',amount:150,date:'2026-11-16'});stampQ();save();");
  const v1=P(run);
  t('بعد السداد: اتصرف 150 والكشف خلص والمصاريف زي ما هي', v1.food.used===150&&v1.food.stmt===0&&v1.food.left===850&&v1.e===v0.e, JSON.stringify([v1.food,v1.e,v0.e]));
}
{ // مرتجع التزام على الكارت غطّى أكل: الأكل ده اتحسب (زي أي مرتجع)
  const mk=lia=>{const s=base();s.txns=s.txns.filter(x=>['s0','s1'].indexOf(x.id)>-1).concat([
    tx(Object.assign({id:'bl',account:'card',cat:lia?'bills':'other',amount:100,date:'2026-10-20'},lia?{lia:1}:{})),
    {id:'p1',book:'me',kind:'transfer',account:'cib',to:'card',amount:100,date:'2026-10-21'},
    tx({id:'fd',account:'card',cat:'grocery',amount:150,date:'2026-10-22'}),
    tx({id:'rb',account:'card',cat:lia?'bills':'other',amount:-100,date:'2026-11-15',refundOf:'bl'}),
    {id:'p2',book:'me',kind:'transfer',account:'cib',to:'card',amount:50,date:'2026-11-16'}]);
    const {run}=boot(s,NOW);run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");return P(run).food.used;};
  const a=mk(1), b=mk(0);
  t('مرتجع التزام ومرتجع عادي: نفس الأكل اللي اتصرف (150)', a===150&&b===150, a+' / '+b);
}
done();
