// «فلوسك الفترة دي» صفحة لوحدها، الكارت الكبير الجديد، «التزاماتك» كل شهر، و«احفظ» في إعدادات الأرقام
const {boot,seed,t,done,r2,chOpen}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,10,16,9);   // 16 نوفمبر — المرتب يوم 14
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
const sal=(d,id,a)=>tx({id,kind:'income',salary:true,icat:'salary',amount:a||9000,account:'cib',date:d,spl:'n',sr:1});

{ // الصفحة: من الكارت الكبير ومن «شوف»، رجوع للرئيسية، والرئيسية منوّرة تحت
  const {run,V}=boot(seed({monthMode:'',salDay:14,txns:[sal('2026-10-14','s0'),sal('2026-11-14','s1')]}),NOW);
  run("app.go('home');");
  t('الكارت الكبير بيفتح الصفحة', V().indexOf(`<div class="hero" onclick="app.go('period')">`)>-1);
  run("app.go('period');");const v=V(), sv=strip(v);
  t('العنوان ورجوع «الرئيسية» وتحته لحد المرتب', /^ ?فلوسك الفترة دي الرئيسية لحد المرتب 14 ديسمبر · فاضل 28 يوم المصاريف/.test(sv)&&v.indexOf(`onclick="app.go('home')"`)>-1, sv.slice(0,160));
  t('مكان السكرول بتاعها لوحده', run("pageKey()")==='me|period');
  run("app.go('assets');");const a=strip(V());
  t('«الأصول» من غير تفاصيل الفترة', a.indexOf('فلوسك الفترة دي')<0&&a.indexOf('المحجوز لحد المرتب')<0&&a.indexOf('أصولك')>-1);
}
{ // الكارت الكبير بعد التقسيم: الأكل لسه فاضل منه ← «بعد X للأكل»، والمجموع + المحجوز = الرقم الكبير
  const s=seed({monthMode:'',salDay:14,foodAmt:600,txns:[sal('2026-10-14','s0'),sal('2026-11-14','s1'),
    tx({id:'g1',cat:'grocery',amount:150,date:'2026-11-15'})]});
  s.accounts.find(a=>a.id==='card').insure=false;s.accounts.push({id:'sv',name:'ادخار',atype:'save',scope:'me',opening:0,openingOffice:0});
  const {run,V}=boot(s,NOW);
  run("stampQ();D.psplit={start:'2026-10-14',q:0,a0:0,l0:0,m0:15000,v:4};save();app.go('home');");
  const pv=JSON.parse(run("JSON.stringify(partsView())"));
  t('فلوس الأكل: 600 − 150 = 450 فاضلين', pv.food.left===450, JSON.stringify(pv.food));
  t('«المصاريف»: «بعد 450<br>للأكل»', V().indexOf('<div class="pm">بعد <span class="n">450</span><br>للأكل</div>')>-1, (V().match(/المصاريف<\/div>.{0,160}/)||[''])[0]);
  t('المربعات + المحجوز من المصاريف = الرقم الكبير', r2(pv.e+pv.P.l+pv.P.a+450+pv.stmtE+pv.oth+pv.over)===run("bookTotal('me')"));
  t('«الأصول»: «لسه ماحولتهاش»', /الأصول<\/div><div class="pv">[0-9,.]+<\/div><div class="pm">لسه ماحولتهاش</.test(V()));
  run("D.txns.unshift({id:'mv',book:'me',kind:'transfer',account:'cib',to:'sv',amount:"+pv.P.a+",date:'2026-11-16'});stampQ();save();render();");
  t('حولت الأصول كلها: «حولتها كلها»', /<div class="pt okb"><div class="pn">الأصول<\/div><div class="okt">حولتها كلها<\/div><div class="ock"><svg/.test(V())&&!/الأصول<\/div><div class="pv">/.test(V()), (V().match(/الأصول<\/div>.{0,120}/)||[''])[0]);
}
{ // «التزاماتك» كل شهر: قسطين (من غير اللي خلص)، اشتراك أسبوعي محسوب على الشهر، والموقف مش داخل
  const s=seed({monthMode:'',salDay:14,txns:[sal('2026-11-14','s1')],
    installments:[{id:'i1',name:'تلاجة',monthly:500,months:10,paid:3,total:5000,account:'cash',cat:'devices',payments:[]},
      {id:'i2',name:'غسالة',monthly:250,months:4,paid:1,total:1000,account:'cash',cat:'devices',payments:[]},
      {id:'i3',name:'قديم',monthly:100,months:2,paid:2,total:200,account:'cash',cat:'devices',payments:[]}],
    subs:[{id:'w',name:'أسبوعي',amount:30,cur:'EGP',cycle:'weekly',next:'2026-11-20',account:'cib',cat:'subs',payments:[],dues:[]},
      {id:'m',name:'شهري',amount:100,cur:'EGP',cycle:'monthly',next:'2026-11-25',account:'cib',cat:'subs',payments:[],dues:[]},
      {id:'x',name:'هيقف',amount:400,cur:'EGP',cycle:'monthly',next:'2026-11-28',account:'cib',cat:'subs',cancelAtEnd:true,payments:[],dues:[]}]});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run,V}=boot(s,NOW);
  const L=JSON.parse(run("JSON.stringify(liabMonthly())")), R={};L.rows.forEach(r=>R[r.nm]=r);
  t('الأقساط: 500 + 250 = 750، قسطين', R['الأقساط']&&R['الأقساط'].v===750&&/^قسطين · كل شهر$/.test(R['الأقساط'].sb[0]), JSON.stringify(R['الأقساط']));
  t('فاضل منهم: 3,500 + 750 = 4,250', /فاضل منهم <span class="n">4,250<\/span>/.test(R['الأقساط'].sb[1]), R['الأقساط'].sb[1]);
  t('الاشتراكات: 100 + 30 × 52 ÷ 12 (130) = 230، والموقف مش داخل', R['الاشتراكات']&&R['الاشتراكات'].v===230&&/اشتراكين/.test(R['الاشتراكات'].sb), JSON.stringify(R['الاشتراكات']));
  t('المجموع = 980', L.tot===980);
  run("app.go('assets');");const sv=strip(V());
  t('في الشاشة: الصفوف وتحتهم «بتدفع كل شهر حوالي 980»', /التزاماتك الأقساط قسطين · كل شهر فاضل منهم 4,250 750 الاشتراكات اشتراكين · كل شهر 230 بتدفع كل شهر حوالي 980/.test(sv), sv.slice(sv.indexOf('التزاماتك'),sv.indexOf('التزاماتك')+250));
  t('السهم جنب العنوان (‹ بيفتح شاشة)', /<span class="nmt"><span class="nmx">الأقساط<\/span><span class="hlk"><svg class="chev"[^>]*><path d="M14\.5 6 8\.5 12l6 6"\/><\/svg><\/span>/.test(V()));
}
{ // تجريبي هيتجدد سنوي: مش في «الاشتراكات» كل شهر، وبيظهر في «مش كل شهر» بس لو ميعاده الفترة دي.
  // والتزامات تانية الفترة دي: تأمين الكارت وفاتورة (تصنيف «فواتير») بأساميهم
  const s=seed({monthMode:'',salDay:14,txns:[sal('2026-11-14','s1'),
      tx({id:'b1',cat:'bills',note:'كهربا',amount:320,account:'cib',date:'2026-11-15'}),
      tx({id:'n1',cat:'grocery',amount:90,date:'2026-11-15'}),
      tx({id:'f1',cat:'fees',insFee:true,note:'تأمين',amount:45,account:'card',date:'2026-11-15'})],
    subs:[{id:'ty',name:'تجربة سنوي',amount:1200,cur:'EGP',cycle:'trial',willRenew:true,afterCycle:'yearly',next:'2027-03-01',account:'cib',cat:'subs',payments:[],dues:[]},
      {id:'tw',name:'تجربة أسبوعي',amount:30,cur:'EGP',cycle:'trial',willRenew:true,afterCycle:'weekly',next:'2026-11-20',account:'cib',cat:'subs',payments:[],dues:[]}]});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run,V}=boot(s,NOW);
  const L=JSON.parse(run("JSON.stringify(liabMonthly())")), R={};L.rows.forEach(r=>R[r.nm]=r);
  t('التجريبي السنوي برا «الاشتراكات»، والأسبوعي 30 × 52 ÷ 12 = 130', R['الاشتراكات']&&R['الاشتراكات'].v===130&&/اشتراك واحد/.test(R['الاشتراكات'].sb), JSON.stringify(R['الاشتراكات']));
  t('السنوي مش الفترة دي: مش في «مش كل شهر»', !R['مش كل شهر']);
  t('«التزامات تانية»: 320 + 45 = 365 بأساميهم، والبقالة مش داخلة', R['التزامات تانية']&&R['التزامات تانية'].v===365&&/كهربا/.test(R['التزامات تانية'].sb)&&/تأمين/.test(R['التزامات تانية'].sb)&&/ · الفترة دي$/.test(R['التزامات تانية'].sb), JSON.stringify(R['التزامات تانية']));
  t('المجموع = 130 + 365 = 495', L.tot===495, L.tot);
}
{ // اسم طويل: الاسم بيتقص والسهم يفضل باين (برا الجزء اللي بيتقص)
  const {run,V}=boot(seed({monthMode:'',txns:[sal('2026-11-14','s1')]}),NOW);
  run("D.massets=[{id:'ma',name:'اسم طويل جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا',value:1000}];save();app.go('assets');");
  t('السهم برا .nmx', /<span class="nmt"><span class="nmx">اسم طويل[^<]*<\/span><span class="hlk">/.test(V()));
}
{ // «أصولك»: «قيمتها دلوقتي» تحت الصفوف، وبتجيب كام بالقروش
  const {run,V}=boot(seed({monthMode:'',txns:[sal('2026-11-14','s1')],certs:[{id:'c1',type:'cert',amount:20000,monthly:187.5,start:'2026-07-04',end:'2029-07-04',account:'cib',bank:'cib',covered:'2026-10',payments:[]}],_certp1:1}),NOW);
  run("app.go('assets');");const sv=strip(V());
  t('الشهادات بالقروش، والمجموع تحتها قبل «ضيف أصل»', /أصولك الشهادات شهادة واحدة · حوالي 187.50 في الشهر 20,000 .*قيمتها دلوقتي بتجيبلك حوالي 187.50 في الشهر 20,000 ضيف أصل/.test(sv), sv.slice(0,400));
}
{ // الرسم: «دخلك من أصولك» تحت صفوف الأصول، و«مصاريفك» تحت الالتزامات وباقي المصاريف
  const {run,V}=boot(seed({monthMode:'',salDay:14,txns:[sal('2026-10-14','s0'),sal('2026-11-14','s1'),
    tx({id:'ci',kind:'income',icat:'certint',amount:150,account:'cib',date:'2026-11-03',note:'شهادة — عائد'}),
    tx({id:'e1',cat:'other',amount:600,date:'2026-11-01'})]}),NOW);
  run("app.go('assets');app.achSel('2026-10-14');");let sv=strip(V());
  t('مقفولين: سطر الفترة وتحته المجموعين بس', /من 14 أكتوبر لـ 13 نوفمبر دخلك من أصولك أصولك جابت 25% من مصاريفك 150 مصاريفك 600 *$/.test(sv), sv.slice(sv.indexOf('من 14 أكتوبر')));
  chOpen(run,V);sv=strip(V());
  t('مفتوحين: المجموع فوق وحاجاته تحته — الشهادة تحت «دخلك من أصولك»، والتصنيف تحت «مصاريفك»', /من 14 أكتوبر لـ 13 نوفمبر دخلك من أصولك أصولك جابت 25% من مصاريفك 150 شهادة عائد · يوم 3 نوفمبر 150 مصاريفك 600 حاجات تانية 600 *$/.test(sv), sv.slice(sv.indexOf('من 14 أكتوبر')));
}
{ // إعدادات الأرقام: الكتابة مابتحفظش، «احفظ» بتحفظ
  const {run,V}=boot(seed({monthMode:''}),NOW);
  run("app.go('settings');");
  run("app.openSet('food');");const SF=V();run("app.openSet('month');");const SM=V(), $=id=>run("document.getElementById('"+id+"')");
  const oi=(h,k)=>{const m=h.match(new RegExp('<input[^>]*oninput="([^"]*'+k+'[^"]*)"'));return m?m[1].replace(/&#39;/g,"'"):'';};
  t('الخانات التلاتة ليها oninput', !!oi(SF,'numFix')&&!!oi(SM,"'day'")&&!!oi(SM,"'tol'"));
  [["'day'",'27'],["'tol'",'5']].forEach(([k,v])=>run("(function(){"+oi(SM,k)+"}).call({value:'"+v+"'})"));
  t('الكتابة (oninput) مابتحفظش: زي ما هي', run("D.foodAmt")===undefined&&run("D.salDay")===undefined&&run("D.psplitTol")===undefined, [run("D.foodAmt"),run("D.salDay"),run("D.psplitTol")]);
  t('مفيش onchange أو onblur بيحفظ', !/<input[^>]*(onchange|onblur)=/.test(SF+SM));
  run("app.msSave();app.openSet('food');document.getElementById('foodamt').value='750';app.foodSave();");
  t('«احفظ»: فلوس الأكل 750، المرتب يوم 27، الفرق 5', run("D.foodAmt")===750&&run("D.salDay")===27&&run("D.psplitTol")===5);
  t('ورسالة «اتحفظ»', run("_lastToast")==='اتحفظ');
  run("app.openSet('food');document.getElementById('foodamt').value='';app.foodSave();");
  t('فاضية + «احفظ»: اتشالت', run("D.foodAmt")===undefined);
  run("app.openSet('month');app.msSet('day','40');app.msSave();");
  t('يوم مرتب غلط (40): مااتحفظش، و«احفظ» مقفول وفوقه السبب', run("D.salDay")===27&&$('mssave').disabled===true&&/اكتب يوم من/.test($('mswhy').innerHTML)&&run("setPg")==='month');
  run("app.msSet('day','');");t('مسحته: «احفظ» اتفتح', $('mssave').disabled===false&&$('mswhy').innerHTML==='');
  run("app.msSave();");t('يوم المرتب فاضي: اتشال', run("D.salDay")===undefined);
}
done();
