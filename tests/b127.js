// الرسم البياني في «الأصول»: دخلك من أصولك ومصاريفك، عمود لكل فترة مرتب (الدفعة B)
const {boot,seed,t,done,r2,chOpen}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
// تواريخ مش موجودة في بياناته: المرتب يوم 13
const NOW=Date.UTC(2026,9,11,9);
const sal=[tx({id:'s1',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-07-13'}),tx({id:'s2',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-09-13'})];
const pay=(id,amount,date,o)=>tx(Object.assign({id,amount,date,account:'card',cat:'subs'},o||{}));

{const s=seed({monthMode:'',txns:sal.concat([
    tx({id:'y1',kind:'income',icat:'certint',amount:300,account:'cib',date:'2026-08-07',note:'شهادة — عائد'}),
    tx({id:'y2',kind:'yield',amount:45.5,account:'cib',date:'2026-08-31',note:'عائد'}),
    tx({id:'y3',kind:'yield',amount:-20,account:'cib',date:'2026-09-30',note:'عائد'}),
    tx({id:'y4',kind:'income',icat:'certint',amount:300,account:'cib',date:'2026-09-07',note:'شهادة — عائد'}),
    pay('p1',200,'2026-08-16',{note:'أول'}),tx({id:'f1',amount:6,date:'2026-09-02',account:'card',cat:'fees',arrFee:true,arrOf:'p1',note:'تدبير'}),
    tx({id:'b1',amount:150,date:'2026-09-21',account:'cash',cat:'bills',note:'كهربا'}),
    tx({id:'e1',amount:400,date:'2026-09-21',account:'cash',cat:'other',note:'هدوم'}),
    tx({id:'g1',kind:'settle',amount:500,date:'2026-10-03',account:'cash',gam:'gm',dir:'out',note:'جمعية'})]),
    gams:[{id:'gm',name:'الشغل',amount:500,months:10,start:'2026-10'}],
    subs:[{id:'u1',name:'أول',amount:200,cur:'EGP',cycle:'monthly',next:'2026-10-16',account:'card',cat:'subs',arr:false,payments:[{d:'2026-08-16',t:'p1',feeTxn:'f1'}],dues:[]}]});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run,V}=boot(s,NOW);
  run("D.installments=[{id:'i1',name:'جهاز',mode:'bank',src:'card',principal:1200,months:6,monthly:210,rate:0.01,firstKey:'2026-09',buyDate:'2026-08-25',paid:0,payments:[]}];D.txns.push({id:'ib',book:'me',kind:'expense',amount:1200,cat:'devices',account:'card',date:'2026-08-25',insBuy:'i1',note:'جهاز'});stampQ();save();");
  const M=JSON.parse(run("JSON.stringify(astChart())")), at={};M.forEach(x=>at[x.k]=x);
  t('عمود لكل فترة مرتب من أول مرتب', M.map(x=>x.k).join()==='2026-07-13,2026-09-13', M.map(x=>x.k).join());
  t('دخلك من أصولك: عائد الشهادات والاستثمار في فترته', at['2026-07-13'].a===645.5, at['2026-07-13'].a);
  t('الخسارة بتطرح', at['2026-09-13'].a===-20, at['2026-09-13'].a);
  /* «مصاريفك» = نفس رقم الرئيسية وملخص الشهر، و= الالتزامات + باقي المصاريف */
  M.forEach(p=>{const ps=r2(run(`periodSummary('${p.from}','${p.to}').spent`));
    t('مصاريف '+p.k+' = ملخص الفترة', p.s===ps, p.s+' '+ps);
    t('مصاريف '+p.k+' = الالتزامات + باقي المصاريف', r2(p.lv+Object.values(p.C).reduce((x,v)=>x+v,0))===p.s, JSON.stringify(p.C));
    t('الالتزامات '+p.k+' = مجموع صفوفها', r2(Object.values(p.L).reduce((x,g)=>x+g.v,0))===p.lv);});
  const P1=at['2026-07-13'], P2=at['2026-09-13'];
  const K=(G,k)=>G[Object.keys(G).find(x=>x.indexOf(k+'|')===0)];   /* مفتاح الصف: الحاجة والتصنيف */
  const u=K(P1.L,'sub:u1');
  t('الاشتراك وتدبيره مرة واحدة يوم الدفع', u&&u.v===206&&u.L.length===1&&u.L[0].m&&u.L[0].f&&u.L[0].d==='2026-08-16', JSON.stringify(u));
  const sch=JSON.parse(run("JSON.stringify(insSchedule(D.installments[0]))"));
  const ib=K(P2.L,'ins:i1')||{L:[]}, inP2=sch.filter(e=>e.bill>='2026-09-13'&&e.bill<='2026-10-11');
  t('قسط الكارت في كشفه، بنمرته', ib.L.length===inP2.length&&ib.L.every(x=>x.w==='stmt'&&/^قسط \d من 6$/.test(x.qn)), JSON.stringify(ib));
  t('الفواتير التزام، والعادي في «باقي المصاريف»', K(P2.L,'x:'+run("pk('كهربا')")).v===150&&P2.C.other===400, JSON.stringify(P2.C));
  t('دفعة الجمعية مش مصروف: مش في الرسم', !Object.keys(P2.L).some(k=>k.indexOf('gam:')===0));
  run("app.go('assets');");let v=V(), sv=strip(v);
  t('الرسم في آخر الشاشة بعنوانه ومفتاح الألوان', sv.indexOf('دخلك من أصولك ومصاريفك')>sv.indexOf('التزاماتك ·')&&/دخلك من أصولك مصاريفك/.test(sv));
  t('الأحدث الأول (على الشمال)، وتحته يوم المرتب وشهره', v.indexOf("achSel('2026-09-13')")<v.indexOf("achSel('2026-07-13')")&&/13 يوليو<small class="n">2026<\/small>/.test(v)&&/>13 سبتمبر</.test(v));
  t('الفترة دي مختارة من الأول، ومقفولة: السطر بالفترة والمجموعين بس', /من 13 سبتمبر لحد النهارده دخلك من أصولك أصولك جابت −2.67% من مصاريفك -20 مصاريفك 748 *$/.test(sv), sv.slice(sv.indexOf('ومصاريفك'),sv.indexOf('ومصاريفك')+300));
  t('دخلك من أصولك بالسالب: أحمر', /color:var\(--clay\)"><b>-20/.test(v));
  /* مفتوحة: الخسارة تحت «دخلك من أصولك»؛ والتصنيفات تحت «مصاريفك» من الأكبر: 400 + 198 + 150 = 748، والالتزامات جوه تصنيفاتها */
  chOpen(run,V);sv=strip(V());
  t('مفتوحة: الخسارة تحت «دخلك من أصولك»، والتصنيفات بالترتيب والالتزامات جواها', /أصولك جابت −2.67% من مصاريفك -20 حساب CIB خسارة · يوم 30 سبتمبر -20 مصاريفك 748 حاجات تانية 400 أجهزة وأثاث حاجة واحدة 198 جهاز قسط 1 من 6 · نزل في الكشف 20 سبتمبر 198 فواتير حاجة واحدة 150 كهربا دفعت 21 سبتمبر 150 *$/.test(sv), sv.slice(sv.indexOf('من 13 سبتمبر')));
  t('مفيش صفوف «الالتزامات» و«باقي المصاريف» لوحدهم', sv.indexOf('باقي المصاريف')<0&&!/ الالتزامات \d/.test(sv));
  run("app.achSel('2026-07-13');");sv=strip(V());
  const pct=(P1.a/P1.s*100).toFixed(2);
  t('دوست على فترة قديمة: من … لـ …، ومقفولة من الأول', sv.indexOf('من 13 يوليو لـ 12 سبتمبر دخلك من أصولك أصولك جابت '+pct+'% من مصاريفك 645.50 مصاريفك 206')>-1, sv.slice(sv.indexOf('ومصاريفك'),sv.indexOf('ومصاريفك')+200));
  chOpen(run,V);sv=strip(V());
  t('الأصول بتفتح (الشهادة «مرتين» بتاريخ كل مرة)، والاشتراك جوه «اشتراكات»: «اشتراك وتدبير · نزل على الكارت»', /645\.50 شهادة مرتين 600 عائد · يوم 7 أغسطس 300 عائد · يوم 7 سبتمبر 300 حساب CIB عائد · يوم 31 أغسطس 45\.50 مصاريفك 206 اشتراكات حاجة واحدة 206 أول اشتراك وتدبير · نزل على الكارت 16 أغسطس 206/.test(sv), sv.slice(sv.indexOf('من 13 يوليو')));
  run("app.achSel('2026-07-13');");
  t('العمود المختار باين', V().indexOf(`<button class="ach-m on" onclick="app.achSel('2026-07-13')">`)>-1);
  t('أطول عمود أقل من الارتفاع كله أو قده (مقياس واحد)', !/height:(1[0-9]{2}\.[1-9]|[2-9][0-9]{2})/.test(V()));
  const on=m=>V().indexOf(`<button class="ach-m on" onclick="app.achSel('${m}')">`)>-1;
  run("app.go('home');app.go('assets');");t('رجعت للشاشة: الفترة دي مختارة تاني', on('2026-09-13'));
  run("app.achSel('2026-07-13');app.setAtab('certs');app.setAtab('');");t('رجعت من الشهادات: الفترة دي مختارة تاني', on('2026-09-13'));
  run("app.achSel('2026-07-13');app.setBook('office');app.setBook('me');");t('رجعت من الدفتر التاني: الفترة دي مختارة تاني', on('2026-09-13'));
  run("app.achSel('2026-07-13');app.aTog('r');");t('فتحت قسم في نفس الشاشة: الفترة المختارة زي ما هي', on('2026-07-13'));
}
// بالتقويم: عمود لكل شهر
{const {run,V}=boot(seed({txns:sal.concat([tx({id:'b1',amount:150,date:'2026-09-21',cat:'bills'})])}),NOW);
  const M=JSON.parse(run("JSON.stringify(astChart())"));
  t('بالتقويم: عمود لكل شهر فيه حاجة', M&&M.map(x=>x.k).join()==='2026-09-01', M&&M.map(x=>x.k).join());
  run("app.go('assets');");t('تحت العمود اسم الشهر بس', /<div class="ach-x" dir="rtl">سبتمبر<small class="n">2026<\/small><\/div>/.test(V()));}
// مفيش بيانات: مفيش رسم
{const {run,V}=boot(seed({txns:[tx({id:'e',amount:50,date:'2026-10-02',cat:'other'})]}),NOW);
  run("app.go('assets');");t('فيه مصاريف بس: الرسم ظاهر بعمود مصاريفك', V().indexOf('ach-sc')>-1);}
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
