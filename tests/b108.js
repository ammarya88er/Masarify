// الدفعة ١ (ديسمبر): رسالة كشف الكارت وفرق الكشف، «مش فاكر»، «اشحن رصيد» بعد المرتب،
// فلوسك من التقفيل القديم، التأمين والدمغة كتنبيه لحد «نزل»، الكلمات، و.gitignore
const {boot,seed,t,done,r2}=require('./harness');
const fs=require('fs'), path=require('path');
const at=(m,d,h)=>Date.UTC(2026,m-1,d,h||9);
const txt=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const card=(o,extra)=>{const s=seed(extra);Object.assign(s.accounts.find(a=>a.id==='card'),o);return s;};
const ex=(id,date,amount,o)=>Object.assign({id,book:'me',kind:'expense',amount,cat:'grocery',account:'card',date,note:'حاجة '+id},o||{});
const MSG=(l4,amt,mn,due,mon)=>'كشف حساب شهر '+mon+' لبطاقتك الائتمانية المنتهية بـ '+l4+' هو '+amt+' جم ، الحد الأدنى للسداد قبل '+due+' هو '+mn+' جم';

(async()=>{
// ===== ١) الكشف =====
{
  const {run}=boot(seed());
  const r=JSON.parse(run('JSON.stringify(parseStmtMsg('+JSON.stringify(MSG('١٢٣٤','٢٬٥٢٣٫١٦','٤٤٢٫٦٦','١٥/١٢','نوفمبر'))+'))'));
  t('قراية الرسالة: أرقام عربي وفاصلة وعلامة عشرية', r.last4==='1234'&&r.amt===2523.16&&r.min===442.66&&r.dueD===15&&r.dueM===12&&r.mon===11, JSON.stringify(r));
  t('رسالة مش كشف: null', run("parseStmtMsg('تم خصم 120 جم من بطاقتك')")===null);
  t('الشهر رقم: 11/2026', run('parseStmtMsg('+JSON.stringify(MSG('1234','100','50','15/12','11/2026'))+').mon')===11);
}
{ // خانة الكشف: الزرار جواها، بيملا الرقمين بعد ما يتأكد من الكارت والشهر
  const S=card({opening:40000,last4:'1234',stmtDay:20,graceDay:15},{txns:[ex('a','2026-11-10',2000)]});
  const {run,V,doc}=boot(S,at(11,23));
  run("app.go('home');alertsOpen=true;app.stmtOpen('card');");
  const v=V();
  t('«الصق رسالة البنك» جوه خانة الكشف', v.indexOf("app.stmtPaste('card','2026-11')")>-1&&v.indexOf('الصق رسالة البنك')>-1);
  t('الجملة اللي بتوديك على مكان تاني اتشالت', v.indexOf('وهيتقرا لوحده')<0);
  run('app.stmtFill("card","2026-11",'+JSON.stringify(MSG('9999','2,000.00','300','15/12','نوفمبر'))+')');
  t('كارت تاني: مابيملاش', doc.getElementById('stincard').value===''&&run('_lastToast')==='دي رسالة كشف كارت تاني (المنتهي بـ9999) — مش هملاها', run('_lastToast'));
  run('app.stmtFill("card","2026-11",'+JSON.stringify(MSG('1234','1,500.00','300','15/11','أكتوبر'))+')');
  t('شهر تاني: مابيملاش', doc.getElementById('stincard').value===''&&run('_lastToast').indexOf('دي رسالة كشف أكتوبر، والكشف المفتوح نوفمبر')===0, run('_lastToast'));
  run('app.stmtFill("card","2026-11",'+JSON.stringify(MSG('1234','1,921.00','300.50','15/12','نوفمبر'))+')');
  t('نفس الكارت والشهر: بيملا المبلغ والحد الأدنى', doc.getElementById('stincard').value==='1921'&&doc.getElementById('stmincard').value==='300.5', doc.getElementById('stincard').value+'|'+doc.getElementById('stmincard').value);
  t('ولسه ماحفظش لحد «احفظ»', run('(D.cardStmts||[]).length')===0);
  run("app.stmtSave('card','2026-11');");
  t('«احفظ»: اتسجل الكشف', run("JSON.stringify(D.cardStmts.map(e=>[e.key,e.amt,e.min,e.due]))")==='[["2026-11",1921,300.5,"2026-12-15"]]');
}
{ // «الصق رسالة البنك» العادية: رسالة الكشف بتتقرا على الجهاز من غير مفتاح
  const S=card({opening:40000,last4:'1234'});
  const {run}=boot(S,at(11,23));
  run('navigator.clipboard={readText:async()=>'+JSON.stringify(MSG('1234','1,921.00','300','15/12','نوفمبر'))+'};');
  await run('app.pasteSms()');
  t('من «فاتورة»: الكشف اتسجل على الكارت ده من غير مفتاح', run("JSON.stringify(D.cardStmts.map(e=>[e.acct,e.key,e.amt]))")==='[["card","2026-11",1921]]', run("JSON.stringify(D.cardStmts)"));
  t('مفيش حركة اتسجلت', run('D.txns.length')===0);
  run('navigator.clipboard={readText:async()=>'+JSON.stringify(MSG('5555','100','50','15/12','نوفمبر'))+'};');
  await run('app.pasteSms()');
  t('كارت مش عندك: بيقولك', run('sms.err')==='مفيش عندك كارت آخر أرقامه 5555.');
}
{ // اسم الزرار واحد في كل البرنامج
  const src=fs.readFileSync(process.env.MASARIFY_HTML||path.join(__dirname,'../index.html'),'utf8');
  t('«الصق رسالة بنك» مابقتش موجودة', src.indexOf('الصق رسالة بنك')<0&&(src.match(/>الصق رسالة البنك</g)||[]).length>=2&&src.indexOf("'الصق رسالة البنك'")>-1);
}
{ // فرق الكشف: البرنامج حاسب أكتر، والفرق = آخر حركات قبل الكشف
  const S=card({opening:42000,stmtDay:20,graceDay:15},{_qmax:5,txns:[ex('a','2026-11-05',1000,{_q:1}),ex('b','2026-11-18',300,{place:'كارفور',_q:2}),ex('c','2026-11-19',200,{_q:3}),
    ex('d','2026-11-19',150,{place:'سبينيس',_q:4}),ex('e','2026-11-25',90,{_q:5})],cardStmts:[{id:'s',acct:'card',key:'2026-11',amt:1000,min:100,due:'2026-12-15'}]});
  const {run,V}=boot(S,at(11,26));run("app.go('home');alertsOpen=true;render();");
  const a0=txt(V()),a=a0.slice(a0.indexOf('لسه مانزلتش')-60,a0.indexOf('لسه مانزلتش')+400);
  t('التنبيه بيقول أنهي حركات لسه مانزلتش', a.indexOf('3 عمليات من 18 لـ 19 نوفمبر لسه مانزلتش — هتنزل في كشف ديسمبر')>-1, a.slice(a.indexOf('لسه مانزلتش')-80,a.indexOf('لسه مانزلتش')+40));
  t('وتحته أساميها', a.indexOf('كارفور')>-1&&a.indexOf('سبينيس')>-1&&a.indexOf('حاجة c')>-1&&a.indexOf('حاجة e')<0);
  t('بيفضل لحد «تمام»', V().indexOf("app.stmtSeen('s')")>-1);
  run("app.stmtSeen('s');");t('«تمام»: اختفى', V().indexOf('لسه مانزلتش')<0);
  // فرق مش متفسر
  const S2=JSON.parse(JSON.stringify(S));S2.cardStmts[0].amt=1100;
  const b=boot(S2,at(11,26));b.run("app.go('home');alertsOpen=true;render();");const v2=txt(b.V());
  t('فرق مش متفسر: التنبيه زي ما هو', v2.indexOf('كشف كارت المشتريات — نوفمبر 2026')>-1&&v2.indexOf('لسه مانزلتش')<0);
  const S3=JSON.parse(JSON.stringify(S));S3.cardStmts[0].amt=1800;
  const c=boot(S3,at(11,26));c.run("app.go('home');alertsOpen=true;render();");
  t('الكشف أكبر من البرنامج: التنبيه زي ما هو', txt(c.V()).indexOf('كشف كارت المشتريات — نوفمبر 2026')>-1);
  const S4=JSON.parse(JSON.stringify(S));S4.cardStmts[0].amt=1500;
  const d=boot(S4,at(11,26));d.run("app.go('home');alertsOpen=true;render();");
  t('حركة واحدة: «عملية يوم 19 نوفمبر»', txt(d.V()).indexOf('عملية يوم 19 نوفمبر لسه مانزلتش')>-1);
}

// ===== ٢) «مش فاكر» =====
{
  const {run,V}=boot(seed({txns:[ex('f','2026-11-20',15,{cat:'forgot',account:'cash'})]}),at(11,25));
  t('«مش فاكر» جنب «حاجات تانية»', run("D.cats.map(c=>c.id).join()").endsWith('forgot,other'));
  run("app.go('home');catsOpen=true;render();");
  t('بيتحسب في المصروف وبيظهر في «راح فين»', V().indexOf('<span>مش فاكر</span>')>-1);
  t('بيتحسب في المصروف', run("JSON.stringify(Object.keys(D.cats))")!==''&&V().indexOf('>15<')>-1);
  t('مش في قايمة التصنيفات اللي بتتبعت لقراية الفواتير', run("promptText([])").indexOf('forgot')<0&&run("promptText([])").indexOf('other')>-1);
  // بيانات قديمة: بيتضاف مرة واحدة
  const S=seed({cats:[{id:'grocery',label:'بقالة',color:'#000'},{id:'subs',label:'اشتراكات',color:'#000'},{id:'other',label:'حاجات تانية',color:'#000'}]});
  const o=boot(S,at(11,25));
  t('بيانات قديمة: اتضاف قبل «حاجات تانية»', o.run("D.cats.map(c=>c.id).join()").indexOf('forgot,other')>-1);
  const S2=JSON.parse(JSON.stringify(S));S2._forgotCat=1;
  t('لو مسحته: مابيرجعش', boot(S2,at(11,25)).run("D.cats.some(c=>c.id==='forgot')")===false);
}

// ===== ٣) «اشحن رصيد» بعد المرتب =====
{
  const ln=(id,name,next,o)=>Object.assign({id,name,price:100,period:28,next,since:'2026-11-01',log:[{t:'set',bal:0,d:'2026-11-01'}]},o||{});
  const sal={id:'sl',book:'me',kind:'income',amount:5000,account:'cib',date:'2026-11-23',salary:true,note:'مرتب'};
  const S=seed({lines:[ln('a','فليكس','2026-12-10'),ln('b','النت','2026-12-27'),ln('c','موبايل','2026-12-12')],
    txns:[sal,{id:'ch',book:'me',kind:'expense',amount:150,cat:'bills',account:'cash',date:'2026-11-25',line:'c',note:'رصيد — موبايل'}]});
  S.lines[2].log.push({t:'charge',bal:105,d:'2026-11-25',tx:'ch'});S.lines[2].log[1].bal=0;
  const {run,V}=boot(S,at(11,26));run("app.go('home');alertsOpen=true;render();");
  const v=V(),k=v.indexOf('>اشحن رصيد<'),a=k>-1?txt(v.slice(k,k+1200)):'';
  t('التجديد قبل المرتب الجاي ومفيش شحن: بيظهر', a.indexOf('فليكس')>-1, a);
  t('التجديد بعد المرتب الجاي: مابيظهرش', a.indexOf('النت')<0);
  t('شحنت من بعد آخر مرتب: مابيظهرش', a.indexOf('موبايل')<0);
  const S2=JSON.parse(JSON.stringify(S));S2.lines=[S2.lines[1]];
  const b=boot(S2,at(11,26));b.run("app.go('home');alertsOpen=true;render();");
  t('كلهم بعد المرتب الجاي: مفيش تنبيه خالص', b.V().indexOf('>اشحن رصيد<')<0);
}

// ===== ٤) فلوسك من التقفيل القديم =====
const offSeed=()=>{const L='L1';const S=seed({txns:[
  {id:'f1',book:'office',kind:'float',amount:1000,account:'ocash',date:'2026-11-10',note:'عهدة'},
  {id:'e1',book:'office',kind:'expense',amount:920,account:'ocash',date:'2026-11-12',item:'ورق',ocat:'c2',note:'ورق'},
  {id:'e2',book:'office',kind:'expense',amount:160,account:'ocash',date:'2026-11-20',item:'بن',ocat:'c2',note:'بن',link:L},
  {id:'o1',book:'office',kind:'float',amount:80,account:'ocash',date:'2026-11-20',link:L,note:'من فلوسي — بن'},
  {id:'m1',book:'me',kind:'settle',dir:'out',amount:80,account:'cash',date:'2026-11-20',omine:true,link:L,note:'حطيت في المكتب — بن'}],
  floatLoans:[{id:'fl1',dir:'back',amount:80,date:'2026-11-20',note:'بن',srcTxn:'e2'}]});
  /* الدفتر بيبدأ من صفر عشان الأرقام تبقى واضحة */
  S.accounts.forEach(a=>a.openingOffice=0);return S;};
{
  const {run,B,V,setNow}=boot(offSeed(),at(11,30));
  let r=JSON.parse(run("JSON.stringify(officeReport(periodFrom(),'2026-11-30'))"));
  t('قبل التقفيل: «مطلوب لصالحي 80»', r.result===-80&&r.actResult===0, JSON.stringify([r.opening,r.result,r.actResult]));
  run("closeTo='2026-11-30';closeMode='carry';app.closePeriod();");
  t('التقفيل: الـ80 فضلت عليه', run("D.closings[0].own")===80);
  r=JSON.parse(run("JSON.stringify(officeReport(periodFrom(),'2026-12-05'))"));
  t('الفترة الجديدة بتبدأ بالفلوس اللي في حسابات الدفتر فعلًا (صفر، مش −80)', r.opening===0&&r.result===0, JSON.stringify([r.opening,r.result]));
  const old=JSON.parse(run("JSON.stringify(officeReport(D.closings[0].from,D.closings[0].to))"));
  t('التقفيل القديم لسه «مطلوب لصالحي 80»', old.result===-80&&run("repSetLbl(officeReport(D.closings[0].from,D.closings[0].to))")==='');
  run("app.go('home');alertsOpen=true;render();");let a=txt(V());
  t('«العهدة عليها ليك» مكتوب جنبها إنها من التقفيل اللي فات', a.indexOf('العهدة عليها ليك من التقفيل اللي فات (لغاية 30 نوفمبر')>-1, a.slice(a.indexOf('العهدة عليها ليك')-10,a.indexOf('العهدة عليها ليك')+80));
  t('وجنبها «وصل» و«خدتها»، ومفيش «سوّها»، ومفيش سطر تاني بنفس الـ80', V().indexOf(">وصل</button>")>-1&&V().indexOf(">خدتها</button>")>-1&&V().indexOf('سوّها')<0&&(a.match(/العهدة عليها ليك/g)||[]).length===1);
  run("app.clOpen('got','"+run("D.closings[0].id")+"');");
  t('«وصل»: سطر الشرح، و«وصل إزاي؟» تحويل / كاش من غير اختيار', txt(V()).indexOf('حد حوّلهالك أو اداهالك كاش')>-1&&V().indexOf('وصل إزاي؟')>-1&&V().indexOf("app.clGot(")<0);
  run("app.clHow('bank');");
  t('تحويل: على نصيبك في CIB', txt(V()).indexOf('هتدخل على نصيبك في حساب CIB')>-1);
  run("app.clHow('cash');");
  t('كاش: على الكاش بتاعك', txt(V()).indexOf('هتدخل على كاش')>-1);
  const cash0=B('me','cash');
  setNow(at(12,2));run("app.clDate('2026-12-02');app.clGot('"+run("D.closings[0].id")+"');");
  t('المبلغ بيدخل كامل على الكاش', B('me','cash')===r2(cash0+80));
  /* لما البرنامج يتفتح تاني: «وصل» مايتضاعفش ومفيش حركة «من العهدة» زيادة */
  {const re=boot(JSON.parse(run('JSON.stringify(D)')),at(12,2));
   t('بعد ما البرنامج يتفتح تاني: الكاش زي ما هو والحركة 80 بس', re.B('me','cash')===r2(cash0+80)&&re.run("D.txns.filter(x=>x.clBack).map(x=>x.amount).join()")==='80'&&!re.run("D.txns.some(x=>x.flIn&&x.date==='2026-12-02')"));}
  t('الدين اتقفل', Math.abs(run('loanBalance()'))<0.005&&run('oldOwed().length')===0);
  t('حسابات الدفتر ماتغيرتش', B('office','ocash')===0);
  r=JSON.parse(run("JSON.stringify(officeReport(periodFrom(),'2026-12-05'))"));
  t('ومش ظاهر في تقرير الفترة الجديدة', r.opening===0&&r.floats.length===0&&r.items.length===0&&r.result===0);
  t('التقفيل القديم: «اتسوّت يوم 2 ديسمبر»', run("repSetLbl(officeReport(D.closings[0].from,D.closings[0].to))").indexOf('اتسوّت يوم')>-1
    &&txt(run("app.setBook('office');app.goClose();app.viewClose(D.closings[0].id);document.getElementById('view').innerHTML")).indexOf('اتسوّت يوم')>-1);
  // مسح حركة «وصلت» بيرجّع الدين
  const tid=run("D.txns.find(x=>x.clBack).id");
  run("app.go('log');app.delTxn&&0;");
  run("(function(){const t=D.txns.find(x=>x.id==='"+tid+"');D.txns=D.txns.filter(x=>x.id!=='"+tid+"');D.floatLoans=D.floatLoans.filter(l=>l.srcTxn!=='"+tid+"');})()");
  t('لو اتمسحت: الـ80 رجعت مستنياك', run('oldOwed().length')===1&&run('oldOwed()[0].rem')===80);
}
{ // خدتها من فلوس الدفتر بدل التحويل: برضه على التقفيل القديم
  const S=offSeed();S.txns.push({id:'f2',book:'office',kind:'float',amount:500,account:'ocash',date:'2026-12-01',note:'عهدة جديدة'});
  const {run,B}=boot(S,at(12,3));
  run("closeTo='2026-11-30';app.closePeriod();");
  const id=run("D.closings[0].id"), cash0=B('me','cash');
  run("app.clOpen('cl','"+id+"');flPay.bfrom='ocash';app.clTake('"+id+"');");
  t('الـ80 طلعت من كاش الدفتر ودخلت الكاش بتاعك', B('office','ocash')===500-80&&B('me','cash')===r2(cash0+80));
  t('اتحسبت على التقفيل القديم', run('oldOwed().length')===0&&run("repSetLbl(officeReport(D.closings[0].from,D.closings[0].to))").indexOf('اتسوّت')>-1);
  const r=JSON.parse(run("JSON.stringify(officeReport(periodFrom(),'2026-12-03'))"));
  t('وظاهرة سطر في تقرير الفترة الجديدة، والرقم بيطابق الحساب', r.opening===0&&r.floatsTotal===420&&r.result===420&&r.actResult===420
    &&txt(run("closeTo='2026-12-03';app.setBook('office');app.goClose();document.getElementById('view').innerHTML")).indexOf('رجعلي فلوسي من التقفيل اللي فات')>-1, JSON.stringify([r.opening,r.floatsTotal,r.result,r.actResult]));
  run("closeTo='2026-12-03';app.closePeriod();");
  const r3=JSON.parse(run("JSON.stringify(officeReport(periodFrom(),'2026-12-10'))"));
  t('التقفيل اللي بعده: مفيش فلوس ليك، والمرحّل = اللي في الحساب', !run("D.closings[1].own")&&r3.opening===420);
}
{ // من غير فلوسك: التقفيل زي ما هو
  const S=offSeed();S.txns=S.txns.filter(x=>!x.link);S.floatLoans=[];
  const {run}=boot(S,at(11,30));run("closeTo='2026-11-30';app.closePeriod();");
  t('مفيش فلوسك: مفيش own', run("D.closings[0].own")===undefined&&run('oldOwed().length')===0);
}

{ // كل دفتر ليه فلوس عند التاني: الاتنين بيظهروا
  const S=offSeed();const {run,V}=boot(S,at(12,3));
  run("closeTo='2026-11-30';app.closePeriod();");
  run("D.floatLoans.push({id:'tk',dir:'take',amount:50,date:'2026-12-02',note:'خدت'});render();");
  t('المكتب عليه ليك 80 من القديم، وعليك 50 من الجديد', run('oldOwed()[0].rem')===80&&run('loanNow()')===50);
  run("app.go('home');alertsOpen=true;render();");const a=txt(V());
  t('السطرين ظاهرين، والعادي زراره «رجّعتها»', a.indexOf('عليك للعهدة')>-1&&a.indexOf('من التقفيل اللي فات')>-1&&V().indexOf('>رجّعتها</button>')>-1);
}
{ // «تقدر تصرف»: نفس أسامي التنبيهات، والرسوم بعد الحد بس
  const S=offSeed();S.ofees=[{id:'f',type:'fee',amount:1.63,date:'2026-11-23',note:'x'}];
  const {run}=boot(S,at(11,30));
  const L=()=>JSON.parse(run("JSON.stringify(spendCalc().rows?0:0)")),R=()=>run("JSON.stringify(spendCalc())");
  t('«العهدة عليها ليك 80» من غير الرسوم', R().indexOf('"العهدة عليها ليك"')>-1&&R().indexOf('عليه ليك')<0&&R().indexOf('رسوم')<0, R().slice(0,300));
  run("D.ofeeLimit=1;");
  t('الرسوم وصلت الحد: سطر «رسوم المكتب ليك»', R().indexOf('"رسوم المكتب ليك"')>-1);
}
{ // تصليح البيانات اللي اتضاعفت قبل كده
  const S=offSeed();S.closings=[{id:'cl1',from:'2000-01-01',to:'2026-11-30',opening:0,floats:1000,spent:1080,result:0,settled:false,closedAt:'2026-11-30',settleIds:[],own:80,tg:1}];S.lastClose='2026-11-30';
  S.txns.push({id:'g1',book:'me',kind:'settle',dir:'in',amount:160,account:'cash',date:'2026-12-02',clBack:'cl1',note:'وصلتني فلوسي',link:'flg1'},
    {id:'flL9',book:'me',kind:'settle',dir:'in',amount:80,account:'cash',date:'2026-12-02',flIn:true,link:'flg1',note:'من العهدة — وصلتني فلوسي'});
  S.floatLoans.push({id:'L9',dir:'take',amount:80,date:'2026-12-02',note:'وصلت',oldCl:'cl1',srcTxn:'g1'});
  const S0=offSeed();S0.closings=S.closings;S0.lastClose=S.lastClose;
  const {run,B}=boot(S,at(12,4)), base=boot(S0,at(12,4)).B('me','cash');
  t('البيانات اللي اتضاعفت: رجعت 80 والحركة الزيادة اتشالت', run("D.txns.find(x=>x.id==='g1').amount")===80&&!run("D.txns.some(x=>x.id==='flL9')")&&!run("D.txns.find(x=>x.id==='g1').link")&&B('me','cash')===r2(base+80));
  t('والدين متقفل', run('oldOwed().length')===0);
}
// ===== ٥) التأمين والدمغة: تنبيه بس لحد «نزل» =====
{
  const S=card({opening:40000,insLast:'2026-11',stmtDay:20},{_insFix1:1});
  const {run,V,B,doc,setNow}=boot(S,at(12,1));run("render();");
  t('التأمين مابيتسجلش لوحده', !run("D.txns.some(t=>t.insFee)")&&run("D.arrPend.filter(e=>e.fee==='ins').length")===1);
  t('مش داخل في رصيد الكارت', B('me','card')===40000);
  run("app.go('home');alertsOpen=true;render();");
  const e=run("D.arrPend[0].id");
  t('بيظهر تنبيه «تأمين متوقع» وجنبه «نزل»', txt(V()).indexOf('تأمين متوقع')>-1&&V().indexOf("app.startFeeFix('arr|"+e+"')\">نزل<")>-1);
  run("app.startFeeFix('arr|"+e+"');");
  t('التاريخ أوله يوم 1', run('feeDate')==='2026-12-01'&&V().indexOf('نزل إمتى؟')>-1&&V().indexOf('نزل كام بالظبط؟')>-1);
  setNow(at(12,3));run("app.setFeeDate('2026-12-03');");doc.getElementById('feein').value='19.5';run("app.confirmArr('"+e+"');");
  t('«نزل»: اتسجل بالمبلغ والتاريخ اللي اخترتهم', run("JSON.stringify(D.txns.filter(t=>t.insFee).map(t=>[t.amount,t.date,!!t.pending,t.cat]))")==='[[19.5,"2026-12-03",false,"fees"]]');
  t('والتنبيه اختفى ومابيرجعش', (run("render();render();"),run("D.arrPend.length"))===0&&B('me','card')===r2(40000-19.5));
}
{ // «مانزلش»
  const {run}=boot(card({opening:40000,insLast:'2026-11'},{_insFix1:1}),at(12,1));run("render();");
  const e=run("D.arrPend[0].id");run("app.noArr('"+e+"');render();");
  t('«مانزلش»: اختفى ومابيتسجلش', run("D.arrPend.length")===0&&!run("D.txns.some(t=>t.insFee)"));
}
{ // البيانات القديمة: التأمين/الدمغة التقديري بيتحول لتنبيه بنفس الـ id
  const S=card({opening:40000,insLast:'2026-12'},{_insFix1:1,txns:[
    {id:'auto:in:card:2026-12',book:'me',kind:'expense',amount:39.54,cat:'fees',account:'card',date:'2026-12-01',insFee:true,pending:true,note:'تأمين كارت المشتريات — ديسمبر 2026'},
    {id:'auto:in:card:2026-11',book:'me',kind:'expense',amount:15,cat:'fees',account:'card',date:'2026-11-01',insFee:true,note:'تأمين كارت المشتريات — نوفمبر 2026'},
    {id:'st1',book:'me',kind:'expense',amount:7,cat:'fees',account:'card',date:'2026-10-01',stampFee:true,pending:true,note:'ضريبة دمغة'}]});
  const {run,B}=boot(S,at(12,1));
  t('تأمين ديسمبر (39.54) بقى تنبيه بنفس الـ id', run("JSON.stringify(D.arrPend.map(e=>[e.id,e.amount,e.fee,e.date]))").indexOf('["auto:in:card:2026-12",39.54,"ins","2026-12-01"]')>-1);
  t('والدمغة التقديرية كمان', run("D.arrPend.some(e=>e.id==='st1'&&e.fee==='stamp')"));
  t('اتشالوا من السجل، وتأمين نوفمبر اللي نزل زي ما هو', !run("D.txns.some(t=>t.pending&&(t.insFee||t.stampFee))")&&run("D.txns.some(t=>t.id==='auto:in:card:2026-11'&&t.amount===15)"));
  t('رصيد الكارت ماتغيرش', B('me','card')===40000-15);
}
{ // الدمغة: أول مرة 1 يناير
  const S=card({opening:30000,stampLast:'2026-10'},{_insFix1:1});
  t('ديسمبر: مفيش دمغة', boot(S,at(12,1)).run("render();(D.arrPend||[]).filter(e=>e.fee==='stamp').length")===0);
  const j=boot(S,Date.UTC(2027,0,1,9));j.run('render();');
  t('1 يناير: تنبيه دمغة', j.run("JSON.stringify(D.arrPend.filter(e=>e.fee==='stamp').map(e=>e.date))")==='["2027-01-01"]'&&!j.run("D.txns.some(t=>t.stampFee)"));
}

// ===== ٦) الكلمات =====
{
  const src=fs.readFileSync(process.env.MASARIFY_HTML||path.join(__dirname,'../index.html'),'utf8');
  /* الكلام اللي بيظهر بس (من غير الملاحظات اللي جوه الكود) */
  const vis=src.replace(/\/\*[\s\S]*?\*\//g,'');
  const bad=['اتختار','اتزامنت','اتقيد','اتغطى','اتوحّدوا','اتخبى','اتقسطت','اترقّى','اتأكدت فايدة','اتجابت'].filter(w=>vis.indexOf(w)>-1);
  t('مفيش ولا كلمة من القديمة', bad.length===0, bad.join());
  t('الجملة الجديدة في الـ3 أماكن', (src.match(/ده التصنيف اللي اخترته آخر مرة سجلت حاجة زيها — غيّره لو مش هو/g)||[]).length===3);
  ['جت بيانات جديدة من جهاز تاني',"'اتسجل '+plural",'غطّتها الفاوتشرات',"'بقوا كلهم «'","toast('خبّيته')","toast('قسّطتها')"].forEach(w=>t('موجودة: '+w,src.indexOf(w)>-1));
}

// ===== ٧) .gitignore =====
{
  const g=fs.readFileSync(path.join(__dirname,'../.gitignore'),'utf8').split('\n');
  t('.gitignore: نسخ البيانات بأساميها', ['tests/backup.json','masareef-*.json','*masareef-*.json','tests/*masareef*.json','masarify-*.json','*masarify-*.json','tests/*masarify*.json','tests/*.json'].every(p=>g.indexOf(p)>-1));
}

// ===== على بياناتك =====
if(fs.existsSync(__dirname+'/backup.json')){
  const R=JSON.parse(fs.readFileSync(__dirname+'/backup.json','utf8'));
  const {run}=boot(R,at(12,1));run('render();');
  /* التأمين/الدمغة المتوقعين اللي لسه مانزلوش بقوا تنبيه، والأرصدة زي ما هي */
  const P=R.txns.filter(x=>(x.insFee||x.stampFee)&&x.pending);
  t('بياناتك: مفيش تأمين أو دمغة «تقديري» في السجل', !run("D.txns.some(t=>(t.insFee||t.stampFee)&&t.pending)")&&P.every(x=>run("D.arrPend.some(e=>e.id==='"+x.id+"')")));
  const R2=JSON.parse(JSON.stringify(R));R2.txns=R2.txns.filter(x=>!((x.insFee||x.stampFee)&&x.pending));
  const b=boot(R2,at(12,1));b.run('render();');
  t('بياناتك: الأرصدة زي ما هي', run("JSON.stringify([balances('me'),balances('office')])")===b.run("JSON.stringify([balances('me'),balances('office')])"));
  t('بياناتك: «مش فاكر» اتضاف', run("D.cats.map(c=>c.id).join()").indexOf('forgot,other')>-1);
  ['me','office'].forEach(bk=>['home','log','add','settings','wallet'].forEach(tb=>{let err='';
    try{run("app.setBook('"+bk+"');app.go('"+tb+"');alertsOpen=true;render();");}catch(e){err=e.message;}
    t('بياناتك: '+bk+'/'+tb+' بتفتح',!err,err);}));
}
done();
})();
