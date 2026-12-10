// المرحلة 4 — الدفعة 3: الرسم البياني في «الأصول» (دخل من أصولك / راح على التزاماتك كل شهر)
const {boot,seed,t,done,r2}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
// تواريخ مش موجودة في بياناته: المرتب يوم 13
const NOW=Date.UTC(2026,9,11,9);
const sal=[tx({id:'s1',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-07-13'}),tx({id:'s2',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-09-13'})];
const pay=(id,amount,date,o)=>tx(Object.assign({id,amount,date,account:'card',cat:'subs'},o||{}));

{const s=seed({txns:sal.concat([
    tx({id:'y1',kind:'income',icat:'certint',amount:300,account:'cib',date:'2026-08-07',note:'شهادة — عائد'}),
    tx({id:'y2',kind:'yield',amount:45.5,account:'cib',date:'2026-08-31',note:'عائد'}),
    tx({id:'y3',kind:'yield',amount:-20,account:'cib',date:'2026-09-30',note:'عائد'}),
    tx({id:'y4',kind:'income',icat:'certint',amount:300,account:'cib',date:'2026-09-07',note:'شهادة — عائد'}),
    pay('p1',200,'2026-08-16',{note:'أول'}),tx({id:'f1',amount:6,date:'2026-09-02',account:'card',cat:'fees',arrFee:true,arrOf:'p1',note:'تدبير'}),
    tx({id:'b1',amount:150,date:'2026-09-21',account:'cash',cat:'bills',note:'كهربا'}),
    tx({id:'b2',amount:99,date:'2026-09-22',account:'cash',cat:'bills',note:'مستني',refWait:true}),
    tx({id:'e1',amount:400,date:'2026-09-21',account:'cash',cat:'other',note:'هدوم'}),
    tx({id:'g1',kind:'settle',amount:500,date:'2026-10-03',account:'cash',gam:'gm',dir:'out',note:'جمعية'})]),
    gams:[{id:'gm',name:'الشغل',amount:500,months:10,start:'2026-10'}],
    subs:[{id:'u1',name:'أول',amount:200,cur:'EGP',cycle:'monthly',next:'2026-10-16',account:'card',cat:'subs',arr:false,payments:[{d:'2026-08-16',t:'p1',feeTxn:'f1'}],dues:[]}]});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run,V}=boot(s,NOW);
  run("D.installments=[{id:'i1',name:'جهاز',mode:'bank',src:'card',principal:1200,months:6,monthly:210,rate:0.01,firstKey:'2026-09',buyDate:'2026-08-25',paid:0,payments:[]}];D.txns.push({id:'ib',book:'me',kind:'expense',amount:1200,cat:'devices',account:'card',date:'2026-08-25',insBuy:'i1',note:'جهاز'});stampQ();save();");
  const M=JSON.parse(run("JSON.stringify(astChart())")), at={};M.forEach(x=>at[x.m]=x);
  const sch=JSON.parse(run("JSON.stringify(insSchedule(D.installments[0]))"));
  const insIn=m=>r2(sch.filter(e=>e.bill.slice(0,7)===m&&e.bill<'2026-10-11').reduce((x,e)=>x+r2(e.prin+e.int),0));
  t('الشهور من أول شهر في البيانات لحد الشهر ده', M.map(x=>x.m).join()==='2026-07,2026-08,2026-09,2026-10', M.map(x=>x.m).join());
  t('دخل من أصولك: عائد الشهادات والاستثمار في شهره', at['2026-08'].a===345.5, at['2026-08'].a);
  t('الخسارة بتطرح من الشهر', at['2026-09'].a===280, at['2026-09'].a);
  t('المرتب مش من دخل أصولك', at['2026-07'].a===0);
  t('التدبير مع اشتراكه وبتاريخه، وقسط الكارت في شهر كشفه مش يوم الشرا', at['2026-08'].l===r2(206+insIn('2026-08')), at['2026-08'].l+' '+insIn('2026-08'));
  t('الفواتير التزام، والعادي والمحجوز لأ', at['2026-09'].l===r2(150+insIn('2026-09')), at['2026-09'].l);
  t('دفعة الجمعية التزام', at['2026-10'].l===r2(500+insIn('2026-10')), at['2026-10'].l);
  // نفس أرقام «التزاماتك»: الفترة دي (14 سبتمبر لحد النهارده) = اللي اتدفع في الرسم من 14 سبتمبر
  const L=JSON.parse(run("JSON.stringify(liabRows())")), paid=r2(L.rows.reduce((x,r)=>x+r.paid,0));
  const E=JSON.parse(run("JSON.stringify(liabCtx().E)")), eP=r2(E.filter(e=>e.d>'2026-09-13').reduce((x,e)=>x+e.v,0));
  t('الرسم و«التزاماتك» من نفس الحسبة', paid===eP, paid+' '+eP);
  run("app.go('assets');");let v=V(), sv=strip(v);
  t('الرسم في آخر الشاشة بعنوانه ومفتاح الألوان', sv.indexOf('أصولك والتزاماتك كل شهر')>sv.indexOf('التزاماتك ·')&&/دخل من أصولك راح على التزاماتك/.test(sv));
  t('الأحدث الأول (على الشمال)، والسنة تحت أول شهر', v.indexOf("achSel('2026-10')")<v.indexOf("achSel('2026-07')")&&/يوليو<small class="n">2026<\/small>/.test(v));
  t('الشهر ده مختار من الأول: أرقامه تحت الرسم', /أكتوبر 2026 · لحد النهارده دخل من أصولك 0 راح على التزاماتك/.test(sv), sv.slice(sv.indexOf('كل شهر'),sv.indexOf('كل شهر')+300));
  run("app.achSel('2026-09');");sv=strip(V());
  t('دوست على سبتمبر: أرقامه', /سبتمبر 2026 دخل من أصولك 280.00 راح على التزاماتك/.test(sv)||/سبتمبر 2026 دخل من أصولك 280 راح على التزاماتك/.test(sv), sv.slice(sv.indexOf('كل شهر'),sv.indexOf('كل شهر')+300));
  t('العمود المختار باين', V().indexOf(`<button class="ach-m on" onclick="app.achSel('2026-09')">`)>-1);
  t('أطول عمود أقل من الارتفاع كله أو قده (مقياس واحد)', !/height:(1[0-9]{2}\.[1-9]|[2-9][0-9]{2})/.test(V()));
  run("app.go('home');app.go('assets');");
  t('رجعت للشاشة: الشهر ده مختار تاني', V().indexOf(`<button class="ach-m on" onclick="app.achSel('2026-10')">`)>-1);
  const on=m=>V().indexOf(`<button class="ach-m on" onclick="app.achSel('${m}')">`)>-1;
  run("app.achSel('2026-08');app.setAtab('certs');app.setAtab('');");t('رجعت من الشهادات: الشهر ده مختار تاني', on('2026-10'));
  run("app.achSel('2026-08');app.setBook('office');app.setBook('me');");t('رجعت من الدفتر التاني: الشهر ده مختار تاني', on('2026-10'));
  run("app.achSel('2026-08');app.aTog('r');");t('فتحت قسم في نفس الشاشة: الشهر المختار زي ما هو', on('2026-08'));
  // الخسارة بالأحمر
  run("app.achSel('2026-07');D.txns.push({id:'y9',book:'me',kind:'yield',amount:-15,account:'cib',date:'2026-07-30',note:'عائد'});stampQ();save();render();");
  t('شهر عائده بالسالب: الرقم أحمر والعمود فاضي', /color:var\(--clay\)">−?-?15/.test(V())||V().indexOf('color:var(--clay)">-15')>-1, strip(V()).slice(-200));
}
// مفيش بيانات: مفيش رسم
{const {run,V}=boot(seed({txns:[tx({id:'e',amount:50,date:'2026-10-02',cat:'other'})]}),NOW);
  run("app.go('assets');");t('مفيش أصول ولا التزامات: الرسم مش ظاهر', V().indexOf('ach-sc')<0);}
{const {run,V}=boot(seed({txns:[]}),NOW);run("app.go('assets');");t('من غير ولا عملية: مفيش رسم', V().indexOf('ach-sc')<0);}
// المكتب: مفيش رسم (شاشة التقفيل)
{const {run,V}=boot(seed({txns:sal.concat([tx({id:'b1',amount:150,date:'2026-09-21',cat:'bills'})])}),NOW);
  run("app.setBook('office');app.go4();");t('المكتب: التقفيل من غير رسم', V().indexOf('ach-sc')<0);}
// شريط الكارت في الرئيسية: مليان وبيقل بالصرف (زي المحفظة)
{const {run,V}=boot(seed({txns:[tx({id:'c1',amount:4200,date:'2026-10-02',account:'card',cat:'other'})]}),NOW);
  run("app.go('home');");const m=V().match(/<span class="cbar"><i style="width:([0-9.]+)%/);
  t('الرئيسية: الشريط = المتاح من الحد', !!m&&Math.abs(Number(m[1])-90)<0.01, m&&m[1]);
  run("app.go('wallet');");t('المحفظة: نفس المعنى', /width:90%/.test(V()));}
done();
