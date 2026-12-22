// الكارت الكبير بعد تقسيم الدخل: المصاريف / الالتزامات / الأصول، «على الكارت» و«ليك عند الناس» تحتهم، التفاصيل، وتنبيه «خلصت»
const {boot,seed,t,done,r2}=require('./harness');
const inv={id:'inv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0};
const S=o=>{const s=seed(o);s.accounts.push(Object.assign({},inv));return s;};
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',date:'2026-09-26',note:''},o);
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();`);
{ // التلات مربعات والسطرين
  const {run,V}=boot(S({txns:[tx({id:'k1',cat:'other',amount:700,account:'card',date:'2026-09-20'})]}));
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  run("app.go('home');");const v=strip(V());
  t('المربعات: المصاريف والالتزامات والأصول', /المصاريف/.test(v)&&/الالتزامات/.test(v)&&/الأصول/.test(v)&&!/تقدر تصرف/.test(v));
  t('الأصول 1,000 لسه ماحولتهاش', /الأصول 1,000 لسه ماحولتهاش/.test(v), v.slice(0,400));
  t('الالتزامات 1,000 (مفيش حاجة قبل المرتب: من غير سطر، ومن غير «فاضل من» والشريط)', /الالتزامات 1,000 الأصول/.test(v)&&!/فاضل من/.test(v)&&V().indexOf('class="pbr"')<0);
  t('مفيش سطور الكارت والناس تحت المربعات', V().indexOf('class="hx"')<0&&!/ليك عند الناس/.test(v.slice(0,v.indexOf('محتاج انتباهك'))));
  const p=JSON.parse(run("JSON.stringify(partsView())"));
  t('المصاريف = فلوسك − الأصول − الالتزامات', r2(p.P.liquid-p.P.a-p.P.l)===p.P.e&&p.e===p.P.e);
  run("app.go('period');render();");const w=strip(V());
  /* «فلوسك الفترة دي»: مربع المصاريف، و«المحجوز لحد المرتب» من اللي معاك، والمجموع + المصاريف = اللي معاك.
     مفيش حاجة هتنزل قبل المرتب: الجزء كله في «الباقي في جزء الالتزامات» */
  t('التفاصيل: مربع المصاريف والمحجوز', /المصاريف · تقدر تصرف منها لحد المرتب 16,000 المحجوز لحد المرتب من 18,000 معاك في حساباتك الأصول لسه ماحولتهاش 1,000 الباقي في جزء الالتزامات بيفضل للشهور الجاية 1,000 المحجوز كله 2,000 برا المحجوز/.test(w), w.slice(w.indexOf('فلوسك الفترة'),w.indexOf('فلوسك الفترة')+400));
  t('الكارت لوحده برا المحجوز', /برا المحجوز على الكارت لسه ماسددتهوش 700/.test(w));
  t('مفيش سطر «عائد شهادات لسه ماتحولش» القديم', !/عائد شهادات لسه ماتحولش/.test(w));
}
{ // المصاريف خلصت: تنبيه ورسالة وقت التسجيل
  const {run,V}=boot(S());
  /* 6000 كلها للأصول ولسه ماتحولتش: المصاريف تخلص والفلوس لسه في الحساب */
  run("app.go('add');app.setKind('income');app.setIcat('salary');app.setSpl('save');app.setAccount('cib');app.dset('amount','6000');app.saveEntry();");
  run("app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('other');app.dset('amount','4000');app.saveEntry();");
  t('لسه مخلصتش', run("partsOut()")==='');
  run("app.go('add');app.setKind('expense');app.setAccount('cib');app.setCat('other');app.dset('amount','11500');app.saveEntry();");
  t('خلصت', run("partsOut()")==='e', run("JSON.stringify(partsView())"));
  t('رسالة وقت التسجيل', run("_lastToast")==='خلّي بالك: المصاريف خلصت لحد المرتب', run("_lastToast"));
  run("app.go('home');alertsOpen=true;render();");
  t('تنبيه في «محتاج انتباهك»', /المصاريف خلصت/.test(strip(V())));
  run("app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('other');app.dset('amount','5');app.saveEntry();");
  t('حركة تانية وهي خلصانة: مفيش رسالة تانية', run("_lastToast")!=='خلّي بالك: المصاريف خلصت لحد المرتب');
}
{ // الالتزامات خلصت وفيه اشتراك جاي من البنك
  const s=S({subs:[{id:'u1',name:'اشتراك',amount:300,cur:'EGP',cycle:'monthly',next:'2026-09-28',account:'cib',cat:'subs',payments:[],dues:[]}],
    txns:[tx({id:'s0',kind:'income',salary:true,amount:2000,account:'cib',date:'2026-09-01'})]});
  const {run,V}=boot(s);
  const p=JSON.parse(run("JSON.stringify(partsView())"));
  t('في البداية: الاشتراك الجاي في الالتزامات', p.P.l===300&&p.C.liab===300, JSON.stringify(p.C));
  add(run,tx({id:'b1',cat:'bills',amount:300,account:'cib'}));
  t('الالتزامات خلصت', run("partsOut()").indexOf('l')>-1);
  run("app.go('home');alertsOpen=true;render();");
  t('تنبيه «الالتزامات خلصت»', /الالتزامات خلصت/.test(strip(V())));
}
{ // قبل البداية: الكارت زي ما هو
  require('./harness').boot.noSplit=1;
  const {run,V}=boot(S());require('./harness').boot.noSplit=0;
  run("app.go('home');");
  t('من غير تقسيم: تقدر تصرف', /تقدر تصرف/.test(strip(V()))&&!/الالتزامات/.test(strip(V())));
}
{ // سحبت من أصولك: سطر في التفاصيل
  const {run,V}=boot(S());
  add(run,tx({id:'x3',kind:'transfer',amount:500,account:'inv',to:'cib'}));
  run("app.go('home');app.go('period');aOpen={x:1,c:1,r:1};render();");
  t('سطر «سحبت من أصولك»', /سحبت من أصولك 26 سبتمبر · راحت للمصاريف 500/.test(strip(V())));
}
done();
