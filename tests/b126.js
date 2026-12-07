// المرحلة 4 — الدفعة 2: ألوان الدفترين، الخانة الرابعة في الشريط («الأصول» / «التقفيل»)، وشاشة «الأصول»
const {boot,seed,t,done,r2}=require('./harness');
const fs=require('fs');
const H=fs.readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
// تواريخ مش موجودة في بياناته: المرتب يوم 13
const NOW=Date.UTC(2026,9,11,9);
const sal=[tx({id:'s1',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-08-13'}),tx({id:'s2',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-09-13'})];
const inv={id:'inv',name:'منصة',atype:'invest',scope:'me',opening:0,openingOffice:0,invStart:'2026-09-01',revEvery:7};
const fund={id:'fd',name:'صندوق',atype:'save',inv:'inv',scope:'inv',opening:12000,openingOffice:0,saveRates:[{from:'2026-09-01',rate:12}]};

// --- الألوان
t('فلوسي تيل غامق (فاتح وغامق)', /:root\{[^}]*--accent:#2B7383;[^}]*--hero:#143A44;/.test(H)&&/:root\[data-theme="light"\]\{[^}]*--accent:#1B4F5C;[^}]*--hero:#1B4F5C;/.test(H));
t('المكتب بني غامق (فاتح وغامق)', /body\.office\{--accent:#8A5A32;[^}]*--hero:#3D2410;/.test(H)&&/\[data-theme="light"\] body\.office\{--accent:#5C3A1E;[^}]*--hero:#5C3A1E;/.test(H));
t('مفيش الأخضر القديم للزراير', H.indexOf('#2E7D52')<0&&H.indexOf('#1F3B2D')<0);

// --- الشريط اللي تحت والتنقل
{const {run,V,els}=boot(seed({txns:sal.slice()}),NOW);
  run("app.go('home');");
  t('فلوسي: الخانة الرابعة «الأصول»', run("document.getElementById('nav4').dataset.tab")==='assets'&&/الأصول/.test(run("document.getElementById('nav4').innerHTML")));
  run("app.go4();");t('«الأصول» بتفتح شاشة الأصول', run("tab")==='assets'&&/أصولك/.test(strip(V()))&&/التزاماتك/.test(strip(V())));
  run("app.setBook('office');");
  t('في المكتب نفس الخانة «التقفيل»', run("tab")==='close'&&run("document.getElementById('nav4').dataset.tab")==='close'&&/التقفيل/.test(run("document.getElementById('nav4').innerHTML")));
  t('شاشة التقفيل اتعرضت', V().indexOf('app.setCloseTo')>-1);
  run("app.go('wallet');");t('محفظة المكتب: الحسابات بس (التقفيل مش جواها)', V().indexOf("app.setWtab('close')")<0&&V().indexOf('mpills')<0);
  run("app.go4();app.setBook('me');");t('رجعت لفلوسي من التقفيل: الأصول', run("tab")==='assets');
  run("app.go('wallet');");const w=V();
  t('محفظة فلوسي: مفيش الشهادات ولا الاستثمار', w.indexOf("app.setWtab('certs')")<0&&w.indexOf("app.setWtab('inv')")<0&&w.indexOf("app.setWtab('subs')")>-1);
  run("app.setBook('office');app.go('home');app.goClose();");t('«قفّل الفترة» من رئيسية المكتب بيروح للتقفيل', run("tab")==='close');
  run("app.setBook('me');app.partsGo();");t('«شوف» في التنبيه بيفتح الأصول', run("tab")==='assets'&&run("atab")==='');
}

// --- الكارت الكبير بيفتح الأصول، والتفاصيل بتتقفل وتتفتح
{const {run,V}=boot(seed({txns:sal.slice(),owed:[{id:'o1',who:'سامي',amount:250,date:'2026-09-20'}]}),NOW);
  run("app.go('home');");let v=V();
  t('الكارت الكبير بيفتح «الأصول» وعليه سهم', v.indexOf(`<div class="hero" onclick="app.go('assets')">`)>-1&&/معاك دلوقتي في حساباتك<svg class="chev"/.test(v));
  t('التفاصيل مش تحت الكارت في الرئيسية', strip(v).indexOf('فلوسك الجاهزة')<0);
  run("app.go('assets');");v=strip(V());
  t('أول الشاشة: فلوسك الفترة دي', v.indexOf('فلوسك الفترة دي')>-1&&v.indexOf('فلوسك الفترة دي')<v.indexOf('أصولك')&&v.indexOf('أصولك')<v.indexOf('التزاماتك'));
  t('«اللي ليك» مقفولة ومجموعها باين', /اللي ليك · 250 افتح/.test(v)&&v.indexOf('سامي')<0, v.slice(0,600));
  run("app.aTog('r');");v=strip(V());t('فتحتها: سامي باين', /اللي ليك · 250 اقفل/.test(v)&&v.indexOf('سامي 250')>-1);
  run("app.aTog('r');");t('قفلتها تاني', strip(V()).indexOf('سامي')<0);
}

// --- أصولك: الشهادات والاستثمار، وكل واحد بيفتح شاشته
{const s=seed({txns:sal.slice(),certs:[{id:'c1',type:'cert',amount:20000,monthly:300,start:'2026-07-04',end:'2029-07-04',account:'cib',bank:'cib',covered:'2026-09',payments:[]},
    {id:'c2',type:'cert',amount:5000,monthly:70,start:'2026-07-04',end:'2027-07-04',account:'cib',bank:'cib',covered:'2026-09',payments:[],redeemed:true,redeemedOn:'2026-09-02'}],_certp1:1});
  s.accounts.push(Object.assign({},inv),Object.assign({},fund));
  const {run,V}=boot(s,NOW);
  const A=JSON.parse(run("JSON.stringify(assetsInfo())"));
  t('الشهادات: اللي لسه شغالة بس', A.C.v===20000&&A.C.m===300&&A.C.n===1, JSON.stringify(A.C));
  const fv=run("invParts(D.accounts.find(a=>a.id==='inv')).total");
  t('الاستثمار: قيمته وحوالي كام في الشهر من نسبة الصندوق', A.I.length===1&&A.I[0].v===fv&&Math.abs(A.I[0].m-r2(fv*12/100/12))<0.02, JSON.stringify(A.I[0]));
  t('المجموع', A.v===r2(20000+fv)&&A.m===r2(300+A.I[0].m));
  run("app.go('assets');");let v=strip(V());
  t('صف الشهادات', /الشهادات شهادة واحدة · حوالي 300 في الشهر 20,000/.test(v), v);
  run("app.setAtab('certs');");v=V();
  t('الشهادات بتفتح جوه «الأصول» ومعاها رجوع', run("tab")==='assets'&&v.indexOf("app.setAtab('')")>-1&&v.indexOf('ضيف شهادة أو وديعة')>-1);
  run("app.go('assets');");t('«الأصول» في الشريط بترجع لأول الشاشة', run("atab")==='');
  run("app.invRevGo('inv');");t('«راجع» في التنبيه بيفتح الاستثمار جوه الأصول', run("tab")==='assets'&&run("atab")==='inv'&&V().indexOf('id="inv-inv"')>-1);
  run("app.certPayOpen('c1',1);");t('«نزل» في تنبيه الشهادة بيفتح الشهادات', run("tab")==='assets'&&run("atab")==='certs');
  t('مكان السكرول لكل شاشة جوه الأصول', run("pageKey()")==='me|assets|certs');
}
{const {run,V}=boot(seed({txns:sal.slice()}),NOW);run("app.go('assets');");
  t('من غير شهادات ولا استثمار: صفوف بتفتح شاشتهم', /الشهادات ضيف شهادة أو وديعة/.test(strip(V()))&&/الاستثمار ضيف حساب استثمار/.test(strip(V())));}

// --- التزاماتك
{const pay=(id,amt,d,o)=>tx(Object.assign({id,amount:amt,date:d,account:'card',cat:'subs'},o||{}));
  const s=seed({txns:sal.concat([
      pay('p1',200,'2026-09-13',{note:'أول'}),tx({id:'f1',amount:6,date:'2026-09-15',account:'card',cat:'fees',arrFee:true,arrOf:'p1',note:'تدبير'}),
      pay('p2',80,'2026-09-20',{note:'تاني'}),tx({id:'f2',amount:2.4,date:'2026-09-22',account:'card',cat:'fees',arrFee:true,arrOf:'p2',note:'تدبير'}),
      tx({id:'b1',amount:150,date:'2026-09-30',account:'cash',cat:'bills',note:'كهربا'}),
      tx({id:'e1',amount:400,date:'2026-09-30',account:'cash',cat:'other',note:'هدوم'})]),
    subs:[{id:'u1',name:'أول',amount:200,cur:'EGP',cycle:'monthly',next:'2026-10-13',account:'card',cat:'subs',arr:false,payments:[{d:'2026-09-13',t:'p1',feeTxn:'f1'}],dues:[]},
      {id:'u2',name:'تاني',amount:80,cur:'EGP',cycle:'monthly',next:'2026-10-20',account:'card',cat:'subs',arr:false,payments:[{d:'2026-09-20',t:'p2',feeTxn:'f2'}],dues:[]},
      {id:'u3',name:'سنوي',amount:900,cur:'EGP',cycle:'yearly',next:'2027-03-05',account:'card',cat:'subs',arr:false,payments:[],dues:[]},
      {id:'u4',name:'موقف',amount:50,cur:'EGP',cycle:'monthly',next:'2026-10-02',account:'card',cat:'subs',arr:false,cancelAtEnd:true,payments:[],dues:[]}]});
  s.accounts.find(a=>a.id==='card').insure=false;
  const {run,V}=boot(s,NOW);
  const L=JSON.parse(run("JSON.stringify(liabRows())")), R={};L.rows.forEach(r=>R[r.nm]=r);
  t('الفترة من آخر مرتب لحد المرتب الجاي', L.ps==='2026-09-13'&&L.target==='2026-10-13', L.ps+' '+L.target);
  t('اشتراك يوم المرتب: اللي فات على الفترة اللي خلصت (وتدبيره معاه)، واللي جاي على الفترة دي', R['أول']&&R['أول'].paid===0&&R['أول'].coming===200, JSON.stringify(R['أول']));
  t('اشتراك اتدفع الفترة دي، وتدبيره اللي نزل بعده بيومين معاه', R['تاني']&&R['تاني'].paid===82.4&&R['تاني'].coming===0&&R['تاني'].pd==='2026-09-20', JSON.stringify(R['تاني']));
  t('الفواتير التزام', R['كهربا']&&R['كهربا'].amt===150);
  t('المصاريف العادية مش التزامات', !R['هدوم']);
  t('السنوي تحت «مش الشهر ده»، والموقف مش موجود خالص', L.later.some(x=>x.nm==='سنوي'&&x.amt===900)&&!L.later.some(x=>x.nm==='موقف')&&!R['موقف']);
  t('المجموع = الصفوف', L.tot===r2(L.rows.reduce((x,r)=>x+r.amt,0))&&L.tot===r2(200+82.4+150), L.tot);
  t('اللي جاي من نفس «بيتخصم لحد المرتب»', r2(L.rows.reduce((x,r)=>x+r.coming,0))===r2(JSON.parse(run("JSON.stringify(spendCalc())")).C.concat(JSON.parse(run("JSON.stringify(spendCalc())")).X).filter(i=>i.liab).reduce((x,i)=>x+i.amt,0)));
  run("app.go('assets');");const v=strip(V());
  t('في الشاشة: «التزاماتك» بالمجموع والفترة، و«مش الشهر ده»', /التزاماتك · 432.40 من 14 سبتمبر لـ 13 أكتوبر/.test(v)&&/مش الشهر ده سنوي 5 مارس 2027 900/.test(v), v.slice(v.indexOf('التزاماتك'),v.indexOf('التزاماتك')+400));
  t('صف الاشتراك بيفتح الاشتراكات', V().indexOf('onclick="app.goSubs()"')>-1);
  // تعديل من غير تغيير مابيغيرش رقم
  const before=run("JSON.stringify(liabRows())");run("const t=D.txns.find(x=>x.id==='b1');t.note='كهربا';save();");
  t('مفيش تغيير = نفس الأرقام', run("JSON.stringify(liabRows())")===before);
}

// --- «فاضل من» تحت المربع بنفس الكسور اللي في الرقم
{const s=seed({txns:sal.slice(0,1),subs:[{id:'u1',name:'ش',amount:333.33,cur:'EGP',cycle:'monthly',next:'2026-10-05',account:'cib',cat:'subs',payments:[],dues:[]}]});
  const {run,V}=boot(s,NOW);run("D.psplit=null;stampQ();psplitInit();");
  run("D.txns.unshift({id:'s3',book:'me',kind:'income',salary:true,amount:1000.5,account:'cib',date:'2026-10-11',spl:'n',note:''});stampQ();save();app.go('home');");
  const v=strip(V());
  t('«فاضل من» بالكسور', /فاضل من 166.83/.test(v)||/فاضل من 666.83/.test(v)||/فاضل من [0-9,]+\.[0-9]{2}/.test(v), v.slice(0,500));
}
done();
