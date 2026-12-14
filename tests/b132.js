// الدفعة B: «فلوسك الفترة دي» الجديدة (مربع المصاريف، المحجوز لحد المرتب، واللي مش محجوز)، وكارت المكتب بيفتح «التقفيل»
const {boot,seed,t,done,r2}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,10,16,9);   // 16 نوفمبر — المرتب يوم 14
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
const sal=(d,id)=>tx({id,kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:d,spl:'n',sr:1});
const base=()=>{const s=seed({monthMode:'',salDay:14,txns:[sal('2026-10-14','s0'),
    tx({id:'f1',cat:'fuel',veh:'v1',amount:100,date:'2026-10-30'}),tx({id:'f2',cat:'fuel',veh:'v1',amount:100,date:'2026-11-06'}),tx({id:'f3',cat:'fuel',veh:'v1',amount:100,date:'2026-11-13'}),
    tx({id:'cp',cat:'subs',amount:150,account:'card',date:'2026-11-03',note:'نت'}),tx({id:'cx',cat:'other',amount:200,account:'card',date:'2026-11-05',note:'هدوم'}),
    tx({id:'r1',amount:60,account:'card',date:'2026-11-08',cat:'other',note:'مرتجع',refWait:true})],
  subs:[{id:'u1',name:'تليفون',amount:120,cur:'EGP',cycle:'monthly',next:'2026-11-29',account:'cib',cat:'subs',payments:[],dues:[]},
    {id:'u2',name:'موسيقى',amount:79,cur:'EGP',cycle:'monthly',next:'2026-12-02',account:'card',cat:'subs',arr:true,owner:'other',ownerName:'وليد',payments:[],dues:[]}],
  arrPend:[{id:'ap',acct:'cib',amount:12,note:'شرا',date:'2026-11-15'}],
  owed:[{id:'o1',who:'طارق',amount:250,date:'2026-11-01'}]});
  s.accounts.find(a=>a.id==='card').insure=false;return s;};
{ const {run,V}=boot(base(),NOW);
  run("D.txns.unshift("+JSON.stringify(sal('2026-11-14','s1'))+");stampQ();save();app.go('period');aOpen={l:1,o:1,cd:1,r:1};render();");
  const pv=JSON.parse(run("JSON.stringify(partsView())")), S=JSON.parse(run("JSON.stringify(spendCalc())"));
  const v=V(), sv=strip(v);
  const E=pv.e, tot=r2(pv.P.liquid-E);
  t('المربع فوق: «المصاريف · تقدر تصرف منها لحد المرتب» بنفس رقم الرئيسية', sv.indexOf('فلوسك الفترة دي')<sv.indexOf('المصاريف · تقدر تصرف منها لحد المرتب')&&v.indexOf('<div class="sbv n">'+run(`fmt(${E})`)+'</div>')>-1, sv.slice(0,300));
  run("app.go('home');");const hv=strip(V());run("app.go('period');");
  t('نفس رقم «المصاريف» في الكارت الكبير', hv.indexOf('المصاريف '+run(`fmt(${E})`))>-1);
  /* الصفوف المحجوزة: مجموعها = «المحجوز كله»، والمجموع + المصاريف = اللي معاك */
  const LI=pv.C.liab, rest=r2(pv.P.l-LI);
  const rows=[pv.P.a>0.004?pv.P.a:0,LI,rest,pv.stmtE,pv.oth];
  t('المحجوز كله = الصفوف', r2(rows.reduce((x,y)=>x+y,0))===tot, JSON.stringify([rows,tot]));
  t('«المحجوز كله» ورقمه صح', sv.indexOf('المحجوز كله '+run(`fmt(${tot})`))>-1&&sv.indexOf('مجموع المحجوز')<0);
  t('عنوان «المحجوز لحد المرتب» ومعاه «من … معاك في حساباتك»', sv.indexOf('المحجوز لحد المرتب من '+run(`fmt(${pv.P.liquid})`)+' معاك في حساباتك الأصول')>-1&&sv.indexOf('فلوسك الجاهزة')<0);
  t('الأصول: لسه ماحولتهاش', sv.indexOf('الأصول لسه ماحولتهاش '+run(`fmt(${pv.P.a})`))>-1);
  /* الجزء أكتر من اللي هينزل: «التزامات قبل المرتب» باللي هينزل بس (150 على الكارت + 120 تليفون + 2.37 تدبير اشتراك صاحبك)، والباقي في صف لوحده */
  t('التزامات قبل المرتب = 272.37، والباقي في جزء الالتزامات لوحده', pv.over<0.005&&LI===272.37&&rest>0&&sv.indexOf('التزامات قبل المرتب')>-1&&sv.indexOf('الباقي في جزء الالتزامات بيفضل للشهور الجاية '+run(`fmt(${rest})`))>-1, sv.slice(sv.indexOf('المحجوز لحد'),sv.indexOf('المحجوز لحد')+400));
  t('بتفتح: الاشتراك الجاي، واللي نزل على الكارت ولسه ماسددتهوش', /تليفون/.test(sv)&&/نت نزل على الكارت 3 نوفمبر · لسه ماسددتهوش 150/.test(sv), sv.slice(sv.indexOf('التزامات قبل المرتب'),sv.indexOf('التزامات قبل المرتب')+400));
  t('مفيش بنزين محجوز (فيه تفويلات قبل كده)', !/بنزين/.test(sv));
  t('مصاريف جاية: التدبير المستني ونصيب صاحبك', /مصاريف جاية/.test(sv)&&/شرا — تدبير مستني دلوقتي 12/.test(sv)&&/موسيقى — نصيب وليد جاي يوم 2 ديسمبر 79/.test(sv), sv.slice(sv.indexOf('مصاريف جاية'),sv.indexOf('مصاريف جاية')+300));
  t('برا المحجوز: الكارت ومنه 150 محجوزين', /برا المحجوز على الكارت لسه ماسددتهوش منه 150 محجوزين/.test(sv), sv.slice(sv.indexOf('برا المحجوز'),sv.indexOf('برا المحجوز')+200));
  t('ليك عند الناس بالأخضر وبتفتح: المرتجع المحجوز', /ليك عند الناس [\d,.]+ /.test(sv)&&sv.indexOf('مرتجع محجوز — مرتجع 60')>-1&&/ليك عند الناس<\/span><span class="hlk">.*?<\/span><\/span><\/span><span class="vl n" style="color:var\(--mint\)">/.test(v));
  t('مفيش «بيتخصم لحد المرتب» ولا «باقي اللي عليك»', sv.indexOf('بيتخصم لحد المرتب')<0&&sv.indexOf('باقي اللي عليك')<0);
}
{ // الالتزامات اللي جاية أكتر من الجزء: «الالتزامات اللي جاية لحد المرتب» بالكامل، والفرق من المصاريف
  const s=base();s.subs[0].amount=4000;
  const {run,V}=boot(s,NOW);
  run("D.txns.unshift("+JSON.stringify(sal('2026-11-14','s1'))+");stampQ();save();app.go('period');");
  const pv=JSON.parse(run("JSON.stringify(partsView())"));const sv=strip(V()).replace(/ ،/g,'،');
  t('الجزء أقل من اللي جاي', pv.over>0.004);
  t('«التزامات قبل المرتب» باللي هينزل كله: جزء الالتزامات فيه … والباقي … من المصاريف، ومفيش «الباقي في جزء الالتزامات»', sv.indexOf('الباقي في جزء الالتزامات')<0&&sv.indexOf('التزامات قبل المرتب جزء الالتزامات فيه '+run(`fmt(${pv.P.l})`)+'، والباقي '+run(`fmt(${pv.over})`)+' من المصاريف '+run(`fmt(${r2(pv.P.l+pv.over)})`))>-1, sv.slice(sv.indexOf('محجوز منها'),sv.indexOf('محجوز منها')+300));
}
{ // المحجوز أكتر من الفلوس: المربع أحمر ومكتوب بكام
  const s=base();s.accounts.forEach(a=>{if(!a.credit)a.opening=0;});
  const {run,V}=boot(s,NOW);
  run("D.txns.unshift("+JSON.stringify(sal('2026-11-14','s1'))+");stampQ();save();D.subs[0].amount=30000;app.go('period');");
  const pv=JSON.parse(run("JSON.stringify(partsView())"));const v=V(), sv=strip(v);
  t('المصاريف بالسالب', pv.e<0);
  t('المربع أحمر وفيه «المحجوز أكتر من اللي معاك» من غير الرقم تاني', v.indexOf('class="sbox neg"')>-1&&/<div class="sbs">المحجوز أكتر من اللي معاك<\/div>/.test(v));
}
{ // قسط الكارت اللي هينزل في كشف قبل المرتب
  const s=base();const {run,V}=boot(s,NOW);
  run("D.txns.unshift("+JSON.stringify(sal('2026-11-14','s1'))+");D.installments=[{id:'i1',name:'جهاز',mode:'bank',src:'card',principal:1200,months:6,monthly:210,rate:0.01,firstKey:'2026-11',buyDate:'2026-11-02',paid:0,payments:[]}];D.txns.push({id:'ib',book:'me',kind:'expense',amount:1200,cat:'devices',account:'card',date:'2026-11-02',insBuy:'i1',note:'جهاز'});stampQ();save();app.go('period');aOpen={l:1};render();");
  const sch=JSON.parse(run("JSON.stringify(insSchedule(D.installments[0]))")), T=run("spendCalc().target");
  const nx=sch.filter(e=>e.bill>run("today()")&&e.bill<=T);
  const sv=strip(V());
  t('القسط الجاي في كشفه: «قسط N من 6 · هينزل في الكشف …»', nx.length>0&&nx.every(e=>sv.indexOf('جهاز قسط '+e.k+' من 6 · هينزل في الكشف')>-1), JSON.stringify(nx)+sv.slice(sv.indexOf('الالتزامات'),sv.indexOf('الالتزامات')+400));
  const C=JSON.parse(run("JSON.stringify(liabInfo())")), pv=JSON.parse(run("JSON.stringify(partsView())"));
  const it=[...V().matchAll(/<div class="arow ach-d">.*?<span class="vl n">([^<]+)<\/span><\/div>/g)].map(m=>Number(m[1].replace(/,/g,'')));
  t('حاجات الالتزامات مجموعها = اللي جاي لحد المرتب', r2(it.reduce((x,y)=>x+y,0))===C.liab, JSON.stringify([it,C.liab]));
}
{ // كارت المكتب بيفتح «التقفيل» وعليه سهم
  const {run,V}=boot(seed({}),NOW);run("app.setBook('office');app.go('home');");
  t('كارت المكتب: سهم وبيفتح «التقفيل»', V().indexOf('<div class="hero" onclick="app.goClose()">')>-1&&/رصيد العهدة معاك<svg class="chev"/.test(V()));
  run("app.goClose();");t('فتح «التقفيل»', run("tab")==='close');
}
{ // الرسم: كل التزام بيقول هو إيه واتدفع إزاي، والمصاريف = الالتزامات + باقي المصاريف = ملخص الفترة
  const s=seed({monthMode:'',salDay:14,txns:[sal('2026-10-14','s0'),sal('2026-11-14','s1'),
    tx({id:'p1',cat:'subs',amount:79,account:'card',date:'2026-10-20',note:'موسيقى'}),tx({id:'a1',cat:'fees',amount:2.37,account:'card',date:'2026-10-22',arrFee:true,arrOf:'p1',note:'تدبير'}),
    tx({id:'p2',cat:'subs',amount:100,account:'card',date:'2026-11-15',note:'نت'}),
    tx({id:'ip',cat:'devices',amount:500,account:'cash',date:'2026-10-18',note:'تلاجة — قسط'}),
    tx({id:'w1',cat:'bills',amount:300,account:'cib',date:'2026-10-21',note:'كهربا'}),tx({id:'w2',cat:'fees',amount:0.5,account:'cib',date:'2026-10-21',feeOf:'w1',note:'رسوم'}),
    tx({id:'v1',cat:'grocery',amount:150,account:'cash',date:'2026-10-25',voucher:{id:'vv',amount:50}})],
    subs:[{id:'u2',name:'موسيقى',amount:79,cur:'EGP',cycle:'monthly',next:'2026-11-20',account:'card',cat:'subs',arr:true,owner:'other',ownerName:'وليد',payments:[{d:'2026-10-20',t:'p1',feeTxn:'a1'}],dues:[{id:'d1',who:'وليد',amount:79,srcTxn:'p1',date:'2026-10-20'}]},
      {id:'u3',name:'نت',amount:100,cur:'EGP',cycle:'monthly',next:'2026-12-15',account:'card',cat:'subs',arr:true,payments:[{d:'2026-11-15',t:'p2'}],dues:[]}],
    installments:[{id:'i2',name:'تلاجة',monthly:500,months:10,paid:3,total:5000,account:'cash',cat:'devices',payments:[{d:'2026-10-18',m:'2026-10',t:'ip',type:'front'}]}]});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run,V}=boot(s,NOW);
  const M=JSON.parse(run("JSON.stringify(astChart())")), P=M.find(p=>p.k==='2026-10-14'), Q=M.find(p=>p.k==='2026-11-14');
  M.forEach(p=>{t('فترة '+p.k+': مصاريفك = ملخص الفترة = الالتزامات + باقي المصاريف', p.s===r2(run(`periodSummary('${p.from}','${p.to}').spent`))&&r2(p.lv+Object.values(p.C).reduce((x,v)=>x+v,0))===p.s, JSON.stringify(p.C));});
  t('الفاوتشر جوه مصاريفك', P.vch===50);
  run("app.go('assets');app.achSel('2026-10-14');app.aTog('ac:2026-10-14:L');");let sv=strip(V());
  t('اشتراك صاحبك: التدبير بس «(بتاع وليد) — تدبير»', /موسيقى \(بتاع وليد\) — تدبير نزل على الكارت 20 أكتوبر 2\.37/.test(sv), sv.slice(sv.indexOf('ومصاريفك')));
  t('القسط: «قسط 3 من 10 · دفعت …»', /قسط 3 من 10 · دفعت 18 أكتوبر 500/.test(sv));
  t('الفاتورة ورسومها مرة واحدة: «ومعاه رسوم»', /كهربا ومعاه رسوم · دفعت 21 أكتوبر 300\.50/.test(sv));
  t('منها … غطّتها الفاوتشرات', /مصاريفك منها 50 غطّتها الفاوتشرات/.test(sv));
  run("app.achSel('2026-11-14');app.aTog('ac:2026-11-14:L');");sv=strip(V());
  t('اشتراك قبل ما تدبيره ينزل: «اشتراك · نزل على الكارت …»', /نت اشتراك · نزل على الكارت إمبارح 100/.test(sv), sv.slice(sv.indexOf('ومصاريفك')));
  t('الفترة الجارية: «من 14 نوفمبر لحد النهارده»', sv.indexOf('من 14 نوفمبر لحد النهارده')>-1, sv.slice(sv.indexOf('ومصاريفك')));
}
{ // العائد «عائد · يوم …»، وقسط الكارت بيوم الكشف نفسه في الرسم زي «الالتزامات اللي جاية»
  const s=base();s.txns.push(tx({id:'ci',kind:'income',icat:'certint',amount:150,account:'cib',date:'2026-11-03',note:'شهادة — عائد'}));
  s.txns.push(tx({id:'cb',cat:'devices',amount:1200,account:'card',date:'2026-09-02',note:'جهاز',insBuy:'i1'}));
  const {run,V}=boot(s,NOW);
  run("D.txns.unshift("+JSON.stringify(sal('2026-11-14','s1'))+");D.installments=[{id:'i1',name:'جهاز',mode:'bank',src:'card',principal:1200,months:6,monthly:210,rate:0.01,firstKey:'2026-09',buyDate:'2026-09-02',buyTxn:'cb',paid:0,payments:[]}];stampQ();save();app.go('assets');app.achSel('2026-10-14');");
  let sv=strip(V());
  t('العائد: «عائد · يوم 3 نوفمبر»', /عائد · يوم 3 نوفمبر 150/.test(sv), sv.slice(sv.indexOf('دخلك من أصولك'),sv.indexOf('دخلك من أصولك')+300));
  const sch=JSON.parse(run("JSON.stringify(insSchedule(D.installments[0]))")), e=sch.find(z=>z.bill>='2026-10-14'&&z.bill<='2026-11-13');
  run("app.aTog('ac:2026-10-14:L');");sv=strip(V());
  t('قسط الكارت في الرسم بيوم الكشف نفسه', !!e&&e.date!==e.bill&&sv.indexOf('نزل في الكشف '+run(`dLabel('${e.date}')`))>-1&&sv.indexOf('نزل في الكشف '+run(`dLabel('${e.bill}')`))<0, JSON.stringify(e)+' '+sv.slice(sv.indexOf('الالتزامات'),sv.indexOf('الالتزامات')+300));
}
{ // يوم المرتب قبل ما تسجل حاجة: الفترة الجديدة ليها عمود
  const s=base();const {run}=boot(s,Date.UTC(2026,11,14,9));
  run("D.txns.unshift("+JSON.stringify(sal('2026-11-14','s1'))+","+JSON.stringify(sal('2026-12-14','s2'))+");D.txns=D.txns.filter(t=>t.date<'2026-12-14'||t.id==='s2');stampQ();save();");
  const M=JSON.parse(run("JSON.stringify(astChart())"));
  t('الفترة اللي لسه بادية بتظهر', M[M.length-1].k==='2026-12-14', JSON.stringify(M.map(p=>p.k)));
}
done();
