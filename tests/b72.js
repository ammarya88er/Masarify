// صف الفاتورة في سطر واحد، وملخص الشهر مع المرتب
const {boot,seed,t,done}=require('./harness');
{ // صف الفاتورة
  const {run,V}=boot(seed({txns:[{id:'p',book:'me',kind:'expense',amount:10,cat:'drinks',account:'cash',date:'2026-09-01',items:[{name:'شاي',amount:10,cat:'drinks'}]}]}));
  run("app.go('scan');app.manualBill();scan.items=[{name:'شاي',amount:30,cat:'drinks',qty:2}];render();");
  const v=V();
  t('سطر واحد من غير فاصل', v.indexOf('class="rl r1"')>-1&&v.indexOf('class="br"')<0);
  t('العدد جنب الاسم', /class="nml"><span class="qx on"/.test(v));
  t('التصنيف تحت الاسم بسهم صغير', v.indexOf('class="sub"')>-1&&v.indexOf('مشروبات</span><svg class="chev"')>-1);
  t('تغيّر السعر كلمة «أغلى» مش سهم لوحده', v.indexOf('↑ أغلى')>-1&&v.indexOf('class="pa ')<0);
  run("app.priceFor(0);");
  t('الدوسة بتوري آخر سعر', V().indexOf('آخر مرة')>-1);
}
const tx=(id,date,amt,o)=>Object.assign({id:id,book:'me',kind:'expense',amount:amt,cat:'other',account:'cash',date:date},o||{});
const sal=(id,date)=>({id:id,book:'me',kind:'income',amount:10000,account:'cash',date:date,salary:true,note:'مرتب'});
const S=()=>seed({monthMode:'salary',txns:[sal('s1','2026-08-20'),
  tx('a','2026-09-01',100,{cat:'snacks',items:[{name:'شيبسي',amount:30,cat:'snacks',qty:3},{name:'بسبوسة',amount:70,cat:'snacks'}]}),
  tx('b','2026-09-05',40,{cat:'snacks',items:[{name:'شيبسي',amount:10,cat:'snacks'},{name:'كيكة',amount:30,cat:'snacks'}]}),
  tx('b2','2026-09-05',20,{cat:'snacks',items:[{name:'شيبسي',amount:20,cat:'snacks'}]}),
  tx('c','2026-09-06',900,{cat:'bills',note:'نت'}),tx('d','2026-09-07',50,{cat:'bills',note:'رصيد'}),tx('d2','2026-09-08',60,{cat:'bills',note:'رصيد'}),tx('d3','2026-09-09',70,{cat:'bills',note:'رصيد'}),
  tx('e','2026-09-10',500,{cat:'transport',note:'أوبر'}),
  tx('f','2026-09-12',200,{cat:'produce',items:[{name:'موز',amount:100,cat:'produce'},{name:'خيار',amount:100,cat:'produce',who:'علي'}]})]});
{ // اللي اخترته بس بيظهر في الملخص («ممكن تقلل من» اتشالت)
  const s=seed({monthMode:'salary',txns:[sal('s1','2026-08-20'),sal('s2','2026-09-20'),
    tx('m1','2026-09-01',60,{cat:'stimulants',items:[{name:'مونستر',amount:60,cat:'stimulants'}]}),
    tx('m2','2026-09-03',60,{cat:'stimulants',items:[{name:'مونستر',amount:60,cat:'stimulants'}]}),
    tx('m3','2026-09-04',100,{cat:'stimulants',note:'قهوة'}),
    tx('f1','2026-09-02',300,{cat:'fuel',note:'بنزين'}),tx('f2','2026-09-09',300,{cat:'fuel',note:'بنزين'}),tx('f3','2026-09-16',300,{cat:'fuel',note:'بنزين'})]});
  const {run}=boot(s,Date.UTC(2026,8,26,9));
  const P="{from:'2026-08-20',to:'2026-09-19'}";
  t('من غير اختيار: مفيش «ممكن تقلل من» ولا مونستر', run("sumBody("+P+")").indexOf('ممكن تقلل')<0&&run("lvSumHtml("+P+")")==='');
  run("D.cutPick={};D.cutPick[lvKey('مونستر')]='quit';");const h=run("lvSumHtml("+P+")");
  t('مونستر «أبطّله» مرتين بـ120، والبنزين لأ', /مونستر<\/bdi><span[^>]*>أبطّله · مرتين<\/span><\/span>\s*<span class="vl n">120</.test(h)&&h.indexOf('بنزين<')<0);
}
{ // قبل المرتب التاني: مفيش ملخص
  const {run,V}=boot(S(),Date.UTC(2026,8,15,9));run("app.go('home');");
  t('مفيش شهر خلص لسه', V().indexOf('ملخص الشهر من')<0);
}
{ const s=S();s.txns.push(sal('s2','2026-09-20'));
  const {run,V}=boot(s,Date.UTC(2026,8,26,9));run("app.go('home');");
  t('في الرئيسية سطر صغير بس، والملخص مقفول', V().indexOf('ملخص الشهر اللي فات جاهز')>-1&&V().indexOf('اللي انت اخترتها بس')<0);
  run("D.cutPick={};D.cutPick[lvKey('شيبسي')]='less';D.cutPick[lvKey('خيار')]='less';D.cutPickCat={transport:'quit'};app.sumNewToggle();");
  const v=V();
  t('«افتحه» بيوري ملخص الشهر اللي خلص', v.indexOf('الشهر من 20 أغسطس لـ 19 سبتمبر')>-1);
  t('فيه مصاريفك ودخلك وفاضل', v.indexOf('>مصاريفك<')>-1&&v.indexOf('>دخلك<')>-1&&v.indexOf('>فاضل<')>-1);
  t('كل التصنيفات ظاهرة', ['سناكس وحلويات','فواتير','مواصلات','خضار وفاكهة'].every(x=>v.indexOf(x)>-1));
  const h0=v.indexOf('اللي بتقلله وتبطّله</h4>'), hi=v.slice(h0,v.indexOf('<div class="hs2"',h0));
  t('الشيبسي «أقلله» 3 مرات', h0>-1&&hi.indexOf('شيبسي')>-1&&hi.indexOf('أقلله · 3 مرات')>-1, hi.slice(0,600));
  t('تصنيف كله «أبطّله»: صف باسمه', hi.indexOf('كل «مواصلات»')>-1&&hi.indexOf('أبطّله · مرة واحدة')>-1&&hi.indexOf('>500<')>-1);
  t('اللي مااخترتوش مش فيها', hi.indexOf('بسبوسة')<0&&hi.indexOf('رصيد')<0);
  t('نصيب حد تاني مش محسوب (الخيار)', hi.indexOf('خيار')<0);
  t('مفيش زرار صورة', v.indexOf('كصورة')<0);
  run("app.sumHide(lastDonePeriod().key);");
  t('✕ بيشيله ومايرجعش', V().indexOf('ملخص الشهر اللي فات جاهز')<0);
  run("app.go('month');");
  t('«ملخص الشهر» في حركة الشهر بيفتح ملخص الفترة المختارة', V().indexOf('ماجبتش ولا حاجة من اللي اخترتها في الفترة دي.')>-1);
}
done();
