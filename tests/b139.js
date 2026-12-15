// الصندوق اليومي: العائد رقم واحد بيكبر كل يوم (من المراجعات)، سطر واحد في السجل، وأرقام حساب الاستثمار من غير قروش
const {boot,seed,t,done}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,10,12,9);   // 12 نوفمبر
const inv={id:'iv',name:'منصة',atype:'invest',scope:'me',opening:0,openingOffice:0,revEvery:7,invStart:'2026-10-05',revLast:'2026-10-19'};
const fund={id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'iv',opening:0,openingOffice:0,saveFreq:'day',saveStart:'2026-10-05',
  saveRates:[{from:'2026-10-05',rate:18}],revPts:[{d:'2026-10-19',v:10070,q:100}]};
const tx=o=>Object.assign({book:'me',kind:'transfer',note:''},o);
const base=()=>[tx({id:'a1',amount:12000,account:'cib',to:'iv',date:'2026-10-05',_q:1}),tx({id:'a2',amount:10000,account:'iv',to:'fd',date:'2026-10-05',_q:2})];
const mk=x=>{const s=seed({txns:base().concat(x||[])});s.accounts=s.accounts.concat([inv,fund].map(a=>JSON.parse(JSON.stringify(a))));
  s.accounts.find(a=>a.id==='cib').opening=20000;return boot(s,NOW);};
const F="D.accounts.find(a=>a.id==='fd')";

/* بالحساب: الـ10,000 بتكسب من 7 أكتوبر (بعد يومين). من 5 لـ 19 أكتوبر: 12 يوم × 10,000 = 120,000 جنيه-يوم،
   والمكسب 10,070 − 10,000 = 70 → النسبة 70 ÷ 120,000 × 365 = 21.29% في السنة.
   بعد المراجعة: 10,070 × 21.29% ÷ 365 في اليوم. لحد 12 نوفمبر (24 يوم) = 10,210.97، ولحد 31 أكتوبر (12 يوم) = 10,140.48 */
{ const {run,V}=mk();
  t('يوم المراجعة: القيمة اللي كتبتها بالظبط', run("fundVal("+F+",'2026-10-19')")===10070);
  t('بين البداية والمراجعة: كل جنيه بيكسب نفس الحتة (5 أيام = 29.17)', run("fundVal("+F+",'2026-10-12')")===10029.17);
  t('اتعلّم 21.29%', run("saveRateOn("+F+",'2026-11-01')")===21.29);
  t('النهارده 10,210.97، والعائد 210.97', run("fundVal("+F+",today())")===10210.97&&run("fundRet("+F+",today())")===210.97);
  t('لحد آخر أكتوبر: 140.48', run("fundRet("+F+",'2026-10-31')")===140.48);
  t('مفيش سطر عائد متخزن بيتعمل آخر الشهر', run("D.txns.filter(x=>x.kind==='yield').length")===0);
  // السجل: سطر واحد من غير فلتر، وبالشهر جزءه بس (بالجنيه: 211 = 140 + 71)
  run("app.go('log');fMonth='';render();");let v=strip(V());
  t('السجل: سطر واحد «عائد صندوق» من أول الصندوق بيزيد كل يوم', /عائد صندوق من 5 أكتوبر لحد النهارده · بيزيد كل يوم \+211/.test(v)&&(v.match(/عائد صندوق/g)||[]).length===1, v.slice(0,400));
  t('السطر في كارت النهارده', /النهارده [^]*عائد صندوق/.test(v)&&v.indexOf('عائد صندوق')<v.indexOf('5 أكتوبر')+60);
  run("fMonth='2026-10';render();");v=strip(V());
  t('أكتوبر: «عائد صندوق — أكتوبر 2026» 140 «اللي دخل في أكتوبر بس»', /عائد صندوق — أكتوبر 2026 اللي دخل في أكتوبر بس \+140/.test(v), v.slice(0,500));
  run("fMonth='2026-11';render();");v=strip(V());
  t('نوفمبر: 211 − 140 = 71 «لحد النهارده»', /عائد صندوق — نوفمبر 2026 لحد النهارده · بيزيد كل يوم \+71/.test(v), v.slice(0,500));
  run("fMonth='';render();");
  t('السطر مابيتفتحش ولا يتعدل', !/onclick="[^"]*fund:fd/.test(V()));
  // شاشة الاستثمار من غير قروش
  run("app.go('assets');app.setAtab('inv');");v=strip(V());
  t('الاستثمار: قيمة الصندوق 10,211 من غير قروش', v.indexOf('10,211')>-1&&v.indexOf('10,210.97')<0, v.slice(0,600));
  t('أرقام «الأصول» كمان: قيمة الحساب 12,211 (10,211 + 2,000 كاش)', run("assetsInfo().I[0].v")===12211);
  // السحب: لحد القيمة كلها بالعائد
  run("app.invGo('iv','fromfund');app.invPick('fund','fd');app.invSet('amt','10211');");
  t('تسحب لحد 10,211', run("invOk()")===true&&strip(V()).indexOf('تقدر تسحب لحد 10,211')>-1, strip(V()).slice(0,500));
  run("app.invSet('amt','10212');");t('أكتر من كده: مقفول', run("invOk()")===false);
  run("app.invGo('');");
  // المراجعة: فرق رصيد الكاش أقل من نص جنيه (المنصة بتقرّب) مابيتسجلش
  run("app.invGo('iv','rev');app.invSet('cash','2000.3');app.invSave();");
  t('فرق كاش 0.30: مفيش سطر', run("D.txns.filter(x=>x.kind==='yield'&&x.account==='iv').length")===0);
}
{ // سطر عائد قديم متخزن (قبل التحديث): مستخبي جوه السطر الواحد ومابيغيرش القيمة
  const {run,V}=mk([{id:'old',book:'me',kind:'yield',amount:140,account:'fd',date:'2026-10-31',saveInt:true,note:'عائد صندوق — أكتوبر 2026'}]);
  t('القيمة زي ما هي 10,210.97، وجزء منها في الرصيد المتخزن', run("fundVal("+F+",today())")===10210.97&&run("saveAccrued("+F+")")===70.97&&run("balances('me').fd")===10140);
  run("app.go('log');fMonth='';render();");const v=strip(V());
  t('السجل: السطر القديم مش ظاهر لوحده', v.indexOf('عائد صندوق — أكتوبر')<0&&/عائد صندوق من 5 أكتوبر لحد النهارده · بيزيد كل يوم \+211/.test(v));
}
{ // تحويل في نفس يوم المراجعة: اللي اتسجل بعدها مش جوه رقمها، واللي اتسجل قبلها جواه
  const after=mk([tx({id:'a3',amount:1000,account:'iv',to:'fd',date:'2026-10-19',_q:200})]);
  t('اتسجل بعد المراجعة: يومها 10,070 + 1,000 = 11,070', after.run("fundVal("+F+",'2026-10-19')")===11070);
  /* الـ1,000 بتكسب من 21 أكتوبر لحد 11 نوفمبر (22 يوم) بنفس النسبة: 1,000 × 21.29% ÷ 365 × 22 = 12.83 */
  t('وبيكسب من بعد يومين: 10,210.97 + 12.83 = 11,223.80', after.run("fundVal("+F+",today())")===11223.8&&after.run("saveRateOn("+F+",'2026-11-01')")===21.29);
  const before=mk([tx({id:'a3',amount:1000,account:'iv',to:'fd',date:'2026-10-19',_q:50})]);
  t('اتسجل قبل المراجعة: جوه الرقم اللي كتبته (10,070)', before.run("fundVal("+F+",'2026-10-19')")===10070);
}
{ // مراجعة في يوم بداية الصندوق نفسه: الرقم اللي كتبته بيمشي
  const {run}=mk();run(F+".revPts=[{d:'2026-10-05',v:10012,q:100}];save();");
  t('يوم البداية: 10,012 (العائد 12)', run("fundVal("+F+",'2026-10-05')")===10012&&run("fundRet("+F+",'2026-10-05')")===12);
}
done();
