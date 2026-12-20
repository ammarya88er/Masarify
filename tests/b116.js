// المرحلة 2 — الدفعة 3: باقي الرئيسية في الدفترين (زي صور التصميم)
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,11,6,9);
const strip=v=>v.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const fs=require('fs');const html=fs.readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
const ex=(id,amt,acc,d,o)=>Object.assign({id,book:'me',kind:'expense',amount:amt,cat:'grocery',account:acc,date:d,note:'م'+id},o||{});
// --- الترتيب: الكارت الكبير، محتاج انتباهك، حساباتك، الشهر ده، آخر حاجات
{const x=boot(seed({owed:[{id:'o1',amount:100,who:'سامي',date:'2026-11-20',note:'غدا',got:false}],
    txns:[{id:'s',book:'me',kind:'income',amount:5000,account:'cib',date:'2026-12-01',salary:true,icat:'salary'}].concat([1,2,3,4,5,6,7].map(i=>ex('e'+i,10*i,'cash','2026-12-0'+(i%5+1))))}),NOW);
  x.run("app.go('home');alertsOpen=true;render();");const v=x.V(), p=k=>v.indexOf(k);
  t('الترتيب زي التصميم', p('class="hero')<p('محتاج انتباهك')&&p('محتاج انتباهك')<p('<h3>حساباتك')&&p('<h3>حساباتك')<p('الشهر ده')&&p('الشهر ده')<p('آخر حاجات'));
  t('«محتاج انتباهك»: العدد و«اقفل» بسهم، من غير ▲▼', /محتاج انتباهك <span class="cnt">· \d+<\/span>/.test(v)&&/app\.toggleAlerts\(\)">اقفل<svg class="chev"/.test(v)&&!/[▲▼]/.test(v));
  x.run("app.toggleAlerts();");t('بيتقفل و«افتح»', /app\.toggleAlerts\(\)">افتح<svg/.test(x.V())&&x.V().indexOf('class="panel"')<0);
  t('آخر حاجات: كارت واحد فيه 5 حركات ولينك للسجل', (v.match(/class="txgrp"/g)||[]).length===1&&(v.slice(p('class="txgrp"')).match(/class="tx"/g)||[]).length===5&&/app\.go\('log'\)">السجل<svg/.test(v));
  t('«كل الحسابات» بيفتح المحفظة', v.indexOf("app.go('wallet');app.setWtab('accounts')")>-1);
  t('مفيش خط ملون جنب الحسابات في الرئيسية', v.slice(p('<h3>حساباتك'),p('الشهر ده')).indexOf('class="rail"')<0);
}
// --- الشخص: عدد الحاجات والمبلغ، والتفاصيل بتاريخها الأقدم فوق
{const x=boot(seed({owed:[{id:'o2',amount:200,who:'سامي',date:'2026-11-25',note:'عشا',got:false},{id:'o1',amount:100,who:'سامي',date:'2026-10-03',note:'غدا',got:false}]}),NOW);
  x.run("app.go('home');alertsOpen=true;owedOpen=false;render();");let v=x.V();
  t('الشخص: «حاجتين · 300» و«افتح التفاصيل»', /حاجتين · <span class="n" style="color:var\(--mint\)">300<\/span>/.test(v)&&v.indexOf('افتح التفاصيل')>-1&&v.indexOf('class="det2"')<0);
  x.run("app.toggleOwedPanel();");v=x.V();
  t('التفاصيل: الأقدم فوق', v.indexOf('class="det2"')>-1&&v.indexOf('غدا')<v.indexOf('عشا')&&v.indexOf('اقفل التفاصيل')>-1);
  t('زراير الشخص: «استلمت» و«فكّره» من غير المبلغ جنبهم', /<div class="side">\s*<button class="chip sm" onclick="app\.startOwedGet/.test(v));
}
{// أكتر من شخص: كل واحد تفاصيله بتتفتح لوحدها
  const x=boot(seed({owed:[{id:'a',amount:50,who:'سامي',date:'2026-11-01',note:'أ',got:false},{id:'b',amount:70,who:'هالة',date:'2026-11-02',note:'ب',got:false}]}),NOW);
  x.run("app.go('home');alertsOpen=true;owedOpen=true;render();");let v=x.V();
  t('أكتر من شخص: سطر «فلوس ليك» وكل شخص لوحده', v.indexOf('عند شخصين')>-1&&v.indexOf('<bdi>سامي</bdi> عليه')>-1&&v.indexOf('class="det2"')<0);
  x.run("app.toggleOwedDet('g_سامي');");v=x.V();
  t('تفاصيل سامي بس', (v.match(/class="det2"/g)||[]).length===1&&v.indexOf('class="det2"')>v.indexOf('<bdi>سامي</bdi>'));
}
// --- الحسابات: الكارت والحساب المشترك
{const x=boot(seed({txns:[ex('k',2400,'card','2026-12-02'),{id:'o',book:'office',kind:'float',amount:2000,account:'cib',date:'2026-12-01'}]}),NOW);
  x.run("app.go('home');");const v=strip(x.V());
  const lim=x.run("D.accounts.find(a=>a.id==='card').limit");
  t('الكارت: «متاح … من …» و«عليك 2,400» و«سدد»', v.indexOf('متاح')>-1&&new RegExp('من '+String(lim).replace(/\B(?=(\d{3})+(?!\d))/g,',')).test(v)&&v.indexOf('عليك 2,400')>-1&&x.V().indexOf("app.payCardGo('card')")>-1&&x.V().indexOf('class="cbar"')>-1);
  t('الحساب المشترك: «نصيب المكتب … · في الحساب …»', /نصيب المكتب [\d,]+ · في الحساب [\d,]+/.test(v));
}
// --- الشهر ده: صرفت ودخلك، «راح فين» بيتفتح في مكانه، والفترة بتفتح شاشة الشهر
{const x=boot(seed({monthMode:'',txns:[{id:'s',book:'me',kind:'income',amount:5000,account:'cib',date:'2026-11-20',salary:true,icat:'salary'},ex('a',120,'cash','2026-12-01')]}),NOW);
  x.run("app.go('home');catsOpen=false;render();");let v=x.V();
  t('«مصاريفك 120» و«دخلك 5,000»', v.indexOf('<div>مصاريفك<b style="color:var(--clay)">120</b>')>-1&&v.indexOf('<div>دخلك<b style="color:var(--mint)">5,000</b>')>-1);
  t('«راح فين» مقفول بـ«افتح»', /راح فين[\s\S]{0,200}افتح<svg/.test(v)&&v.indexOf('class="cats"')<0);
  x.run("app.toggleCats();");t('بيتفتح في مكانه', x.V().indexOf('class="cats"')>-1);
  t('الفترة «من …» بتفتح شاشة الشهر', /app\.go\('month'\)">من 20 نوفمبر<svg/.test(v));
  x.run("app.go('month');");v=x.V();
  t('شاشة الشهر: الشهور والملخص ورجوع', v.indexOf('class="mpills"')>-1&&v.indexOf('صرفت على إيه')>-1&&v.indexOf("app.go('home')")>-1);
  t('الرئيسية منوّرة تحت وانت في شاشة الشهر', /nav button:not\(\.fab\)'\)\.forEach\(x=>x\.classList\.toggle\('on',x\.dataset\.tab===\(\(tab==='month'\|\|tab==='period'\)\?'home':tab\)\)\)/.test(html));
  x.run("app.setBook('office');render();");t('المكتب مالوش شاشة شهر: بيرجع للرئيسية', x.run("tab")==='home');
}
// --- المكتب: «الفترة دي»، «اقفل الفترة»، «اديت عهدة لحد»، آخر حاجات
{const x=boot(seed({lastClose:'2026-11-30',txns:[{id:'f',book:'office',kind:'float',amount:1000,account:'ocash',date:'2026-12-01'},
    {id:'e',book:'office',kind:'expense',amount:300,account:'ocash',date:'2026-12-02',item:'ورق',ocat:''}]}),NOW);
  x.run("app.setBook('office');app.go('home');");let v=x.V();
  t('«الفترة دي» فيها صرفت ورسوم ليك و«التقرير»', /الفترة دي[\s\S]{0,100}app\.goClose\(\)">التقرير<svg/.test(v)&&v.indexOf('<div>صرفت<b style="color:var(--clay)">300</b>')>-1&&v.indexOf('<div>رسوم ليك<b>')>-1);
  t('«اقفل الفترة» و«آخر تقفيل 30 نوفمبر»', v.indexOf('اقفل الفترة')>-1&&v.indexOf('آخر تقفيل 30 نوفمبر')>-1);
  x.run("app.hdOpen('new','give');");t('«اديت عهدة لحد» بيفتح الفورم في مكانه', x.V().indexOf('لمين؟')>-1);
  t('آخر حاجات المكتب في كارت', /class="txgrp"[\s\S]*ورق/.test(x.V()));
}
// --- على بياناتك
{let d=null;try{d=require('./backup.json');}catch(e){}
  if(d){const x=boot(d,NOW);x.run("app.go('home');alertsOpen=true;render();");let v=x.V();
    t('بياناتك: الرئيسية من غير ▲▼', !/[▲▼]/.test(v)&&v.indexOf('الشهر ده')>-1);
    x.run("app.setBook('office');app.go('home');");t('بياناتك: رئيسية المكتب', x.V().indexOf('الفترة دي')>-1&&x.V().indexOf('رصيد العهدة معاك')>-1);
    x.run("app.setBook('me');app.go('month');");t('بياناتك: شاشة الشهر', x.V().indexOf('صرفت على إيه')>-1);}
}
// --- مراجعة الدفعة: الشهر بيرجع للحالي، «سدد» لكارت من غير حد، ومن غير خط متقطع، و«أقلله» مستخبية وانت بتعدّل
{const x=boot(seed({monthMode:'',txns:[{id:'s1',book:'me',kind:'income',amount:5000,account:'cib',date:'2026-10-20',salary:true,icat:'salary'},
    {id:'s2',book:'me',kind:'income',amount:5000,account:'cib',date:'2026-11-20',salary:true,icat:'salary'},ex('a',120,'cash','2026-12-01'),ex('b',80,'cash','2026-11-01')]}),NOW);
  x.run("app.go('month');");const old=x.run("salaryPeriods()[1].key");x.run("app.setMonth('"+old+"');");
  t('شاشة الشهر: اخترت شهر قديم', x.run("month")===old);
  x.run("app.go('home');");const v=x.V();
  t('الرئيسية بترجع للشهر الحالي', /<h3>الشهر ده<\/h3>/.test(v)&&/app\.go\('month'\)">من 20 نوفمبر<svg/.test(v)&&v.indexOf('<div>مصاريفك<b style="color:var(--clay)">120</b>')>-1);
  x.run("app.go('month');app.setMonth('"+old+"');app.setBook('office');render();");t('المكتب وانت في شهر قديم: الشهر بيرجع', x.run("month")===x.run("monthOf(today())"));
}
{const S=seed();S.accounts.forEach(a=>{if(a.id==='card'){a.limit=0;a.opening=0;}});S.txns=[ex('k',300,'card','2026-12-02')];
  const x=boot(S,NOW);x.run("app.go('home');");const v=x.V();
  t('كارت من غير حد: «عليك 300» و«سدد» زي المحفظة', v.indexOf("app.payCardGo('card')")>-1&&strip(v).indexOf('عليك 300')>-1);
}
{const src=fs.readFileSync(__dirname+'/s0.js','utf8')+html;
  t('صفوف الرئيسية مش بتستعمل كلاس «rt» بتاع الفاتورة', !/class="crow rt"|<span class="rt">/.test(src)&&html.indexOf('.crow .rt')<0);
  t('«سدد» وزراير «محتاج انتباهك» نفس العرض', /\.obtn\{[^}]*width:96px/.test(html)&&/\.alert \.side\{[^}]*width:96px/.test(html));
}
{const x=boot(seed({cutPick:{'شيبسي':'less'},txns:[ex('a',20,'cash','2026-12-01',{items:[{name:'شيبسي',amount:20,cat:'grocery'}]})]}),NOW);
  x.run("app.go('home');");const on=x.run("lvOn()");
  t('«الحاجات اللي بتقللها» ظاهرة عادي', !on||x.V().indexOf('الحاجات اللي بتقللها')>-1);
  x.run("app.toggleTxn('a');app.startTxnEdit({stopPropagation(){}},'a');");
  t('وانت بتعدّل من الرئيسية: مستخبية', x.run("editInline")!=='a'||x.V().indexOf('الحاجات اللي بتقللها')<0);
}
done();
