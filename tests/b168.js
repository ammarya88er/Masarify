/* الإعدادات: قايمة في مجموعات، كل صف بيفتح صفحته، «احفظ» بيحفظ اللي اتغير بس ويرجّع للقايمة */
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12);
const mk=(o,now)=>{const x=boot(seed(o),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.type=(id,v)=>{x.doc.getElementById(id).value=v;};x.open=k=>x.run("app.go('settings');app.openSet('"+k+"');");x.pg=()=>x.run('setPg');
  x.has=k=>x.V().indexOf("openSet('"+k+"')")>-1;return x;};
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,300),false);}};

block('القايمة', ()=>{
  const x=mk();x.run("app.go('settings')");
  const all=x.J('Object.keys(SETPGS)'), grp=x.J('SETGRPS.map(g=>g[1])').flat();
  t('كل صفحة ليها مكان واحد في القايمة', all.length===grp.length&&all.every(k=>grp.filter(g=>g===k).length===1), grp.join());
  t('من غير باقات ولا أصناف مكررة: صفوفهم مش باينة', !x.has('lines')&&!x.has('catdup')&&x.has('accs')&&x.has('wipe'));
  const y=mk({lines:[{id:'l',name:'خط',price:100,next:'2026-10-05',every:28}],txns:[1,2].map(i=>({id:'d'+i,book:'me',kind:'expense',amount:10,account:'cash',date:'2026-09-2'+i,cat:'grocery',items:[{name:'صنف تجربة',amount:10,cat:i===1?'grocery':'snacks'}]}))});
  y.run("app.go('settings')");t('وبيبانوا لما يبقى فيه', y.has('lines')&&y.has('catdup'));
  y.run("app.goCatDup();");t('«راجعها» بتفتح صفحة الأصناف المكررة', y.pg()==='catdup'&&y.run('tab')==='settings');
  y.run("app.catDupSet('صنف تجربة','grocery');");t('ظبطت آخر واحد: الرئيسية زي الأول', y.run('tab')==='home');
  y.run("tab='settings';setPg='catdup';render()");t('صفحة مابقاش ليها لازمة: القايمة بتظهر مكانها', y.pg()===''&&!y.has('catdup')&&y.has('accs'));
  const z=mk({officeOn:false});z.run("app.go('settings')");t('المكتب مقفول: صف الدفتر بس', z.has('daftar')&&!z.has('ocats')&&!z.has('groups'));
  const n=mk({bookName:'الورشة'});n.run("app.go('settings')");t('المجموعة باسم الدفتر', n.V().indexOf('<div class="sgrp">الورشة</div>')>-1&&n.V().indexOf('تصنيفات الورشة')>-1&&n.V().indexOf('المكتب')<0);
  const i=mk({accounts:seed().accounts.concat([{id:'iv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0}])});i.run("app.go('settings')");
  t('عدد الحسابات = اللي في الصفحة (من غير حساب الاستثمار)', i.V().indexOf('>4 حسابات<')>-1);
  x.run("navigator.standalone=true;app.go('settings')");t('مفتوح من أيقونته: «نزّل البرنامج» مش باين', !x.has('inst')&&x.has('theme'));
});
block('الفتح والرجوع', ()=>{
  const x=mk();x.open('accs');x.run("app.openAccCfg('cib');app.accCfgSet('cib','name','غلط');app.openSet('');");
  t('رجعت للقايمة', x.pg()===''&&x.has('accs'));
  x.run("app.openSet('accs')");t('الصفحة بتفتح من أولها، واللي مااتحفظش راح', x.run('accOpen')===null&&x.run("accCfg.cib.name")==='حساب CIB');
  x.run("app.go('home');app.go('settings')");t('الترس بيفتح القايمة مش آخر صفحة', x.pg()==='');
  x.open('key');x.run("app.go('settings')");t('والترس وانت جوه صفحة بيرجّع للقايمة', x.pg()==='');
  x.run("app.go('home');app.goVchSet()");t('«كمّل بيانات الفاوتشرات»', x.pg()==='vch'&&x.V().indexOf('vchcard')>-1);
  x.open('wipe');x.run("app.askDel('wipe');app.openSet('');app.openSet('wipe')");t('تأكيد المسح مابيفضلش مفتوح', x.V().indexOf('app.wipe()')<0);
  t('مكان القايمة ومكان الصفحة كل واحد لوحده', x.run("setPg='';pageKey()")!==x.run("setPg='food';pageKey()"));
});
block('بداية الشهر والمرتب', ()=>{
  const x=mk();x.open('month');const was=x.J("[D.monthMode,D.salDay,D.psplitTol,icatSplits('salary'),icatSplits('diff')]");
  x.run("app.msMode('salary');app.msSplit('diff');app.msSplit('salary');app.msSet('day','12');app.msSet('tol','0');");
  t('مفيش حاجة بتتحفظ قبل «احفظ»', JSON.stringify(x.J("[D.monthMode,D.salDay,D.psplitTol,icatSplits('salary'),icatSplits('diff')]"))===JSON.stringify(was));
  x.run("app.openSet('');app.openSet('month');");t('خرجت من غير حفظ: رجعت زي ما هي', x.run('msGet().mode')==='cal'&&x.run('msGet().day')==='');
  x.run("app.msMode('salary');app.msSplit('diff');app.msSplit('salary');app.msSet('day','12');app.msSet('tol','0');app.msSave();");
  t('«احفظ»: الخمسة اتحفظوا مرة واحدة ورجعت للقايمة', x.run('D.monthMode')==='salary'&&x.run('D.salDay')===12&&x.run('D.psplitTol')===0&&x.run("icatSplits('diff')")===true&&x.run("icatSplits('salary')")===false&&x.pg()==='');
  x.run("app.undoLast()");t('«تراجع»: الخمسة رجعوا', JSON.stringify(x.J("[D.monthMode,D.salDay,D.psplitTol,icatSplits('salary'),icatSplits('diff')]"))===JSON.stringify(was), JSON.stringify(x.J("[D.monthMode,D.salDay,D.psplitTol]")));
  x.open('month');x.run("app.msSet('day','0')");t('يوم 0: مقفول', x.doc.getElementById('mssave').disabled===true);
  x.run("app.msSave()");t('والحفظ نفسه بيرفض', x.pg()==='month'&&x.run('D.salDay')===undefined);
  x.run("app.msSet('day','31')");t('يوم 31: مفتوح', x.doc.getElementById('mssave').disabled===false);
});
block('اللي مااتلمسش مابيتكتبش فوق تغيير جه من برا', ()=>{
  const x=mk({fx:{on:true,curs:['USD','EUR'],rates:{USD:50,EUR:60},manual:{}},salDay:9});
  x.open('month');x.run("D.salDay=15;D.icats.find(c=>c.id==='diff').split=true;app.msSet('tol','25');app.msSave();");
  t('الشهر: يوم المرتب والتقسيم اللي جم من جهاز تاني فضلوا', x.run('D.salDay')===15&&x.run("icatSplits('diff')")===true&&x.run('D.psplitTol')===25);
  x.open('prices');x.type('p92in','20');x.run("D.rate=77;D.fx.rates.EUR=66;app.savePrices();");
  t('الأسعار: اللي كتبته بس', x.run('D.p92')===20&&x.run('D.rate')===77&&x.run('D.p95')===17&&x.run('D.fx.rates.EUR')===66);
  t('والسعر اللي مالمستوش مابقاش «يدوي»', !x.run('D.fx.manual.EUR')&&!x.run('D.fx.manual.USD'));
  x.open('prices');x.type('fxr_USD','51.5');x.run("app.savePrices();");
  t('سعر العملة بنفس «احفظ»، وبقى يدوي', x.run('D.fx.rates.USD')===51.5&&x.run('D.fx.manual.USD')===true&&!x.run('D.fx.manual.EUR')&&x.pg()==='');
  x.open('prices');x.type('fxr_USD','');x.type('ratein','80');x.run("app.savePrices();");
  t('سعر عملة فاضي: مفيش حاجة بتتحفظ', x.run('D.rate')===77&&x.pg()==='prices');
  x.open('daftar');x.type('bknamein','الورشة');x.run("D.ofeeLimit=350;app.saveBook();");
  t('الدفتر: الاسم اتحفظ والحد اللي جه من برا فضل', x.run('bookName()')==='الورشة'&&x.run('D.ofeeLimit')===350);
  x.open('xfee');x.type('xf_atm','7');x.run("D.xferFee=Object.assign(xfeeCfg(),{rate:0.3});app.xfeeSave();");
  t('الرسوم: المكنة 7 والنسبة اللي جت من برا فضلت', x.run('xfeeCfg().atm')===7&&x.run('xfeeCfg().rate')===0.3);
  x.open('food');x.run("D.foodAmt=900;app.foodSave();");t('فلوس الأكل: ماكتبتش حاجة فمااتغيرتش', x.run('D.foodAmt')===900);
});
block('صفحة مفتوحة والبيانات اتغيرت من تحتها', ()=>{
  const u=x=>x.run("app.undoLast()");
  const x=mk({salDay:9});x.open('month');x.run("app.msSplit('diff');app.msSet('day','17');app.msMode('salary');app.msSave();");
  x.open('month');u(x);
  t('«تراجع» والصفحة مفتوحة تاني: الشاشة بتقول اللي متسجل', x.run('D.salDay')===9&&x.run('msGet().day')==='9'&&x.run("msGet().spl.diff")===false&&x.run('msGet().mode')==='cal'&&x.V().indexOf('value="9"')>-1&&x.V().indexOf('value="17"')<0, x.run('msGet().day'));
  x.run("app.msSet('day','17');app.msSplit('diff');app.msSave();");t('والحفظ بعدها بيحفظ بجد', x.run('D.salDay')===17&&x.run("icatSplits('diff')")===true);
  x.open('month');x.run("app.msSet('tol','25');D.salDay=21;render();");t('تغيير جه من جهاز تاني: بيبان، واللي كتبته فضل', x.run('msGet().day')==='21'&&x.run('msGet().tol')==='25');
  x.run("app.msSave();");t('والحفظ سابه زي ما هو', x.run('D.salDay')===21&&x.run('D.psplitTol')===25);
  const a=mk();a.open('accs');a.run("app.openAccCfg('cib');app.accCfgSet('cib','name','اسم جديد');app.saveAccount('cib');");
  t('اسم الحساب اتحفظ', a.run("accName('cib')")==='اسم جديد');
  a.run("app.openAccCfg('cib')");u(a);t('الحساب: «تراجع» رجّع الاسم في الخانة كمان', a.run("accName('cib')")==='حساب CIB'&&a.run('accCfg.cib.name')==='حساب CIB');
  a.run("app.openAccCfg('cib');app.accCfgSet('cib','last4','1234');D.accounts.find(z=>z.id==='cib').name='من جهاز تاني';app.saveAccount('cib');");
  t('وحفظ حاجة في الحساب مابيرجّعش اسم اتغير من جهاز تاني', a.run("accName('cib')")==='من جهاز تاني'&&a.run("D.accounts.find(z=>z.id==='cib').last4")==='1234');
  a.run("app.feeEdOpen('cib','');app.feeEdSet('name','رسوم تجربة');app.feeEdPick('next','2026-10-20');app.feeEdSave();app.feeEdOpen('cib',D.accounts.find(z=>z.id==='cib').fees[0].id);app.feeEdSet('amount','30');D.accounts.find(z=>z.id==='cib').fees[0].name='اسم تاني';app.feeEdSave();");
  t('ومصاريف الحساب زيها', a.J("D.accounts.find(z=>z.id==='cib').fees.map(f=>[f.name,f.amount])").join()==='اسم تاني,30');
  const c=mk();c.open('cats');c.run("app.catEditOpen('me','grocery');");const was=c.run('catEdit.val');c.run("app.catEditSet('تصنيف تجربة');app.catEditSave();app.catEditOpen('me','grocery');");u(c);
  t('والتصنيف زيه', c.run('catEdit?catEdit.val:""')===was&&was!=='تصنيف تجربة'&&c.V().indexOf('تصنيف تجربة')<0);
  const o=mk();o.open('month');o.run("app.shutRow('monthmode');app.msMode('salary');");t('صف الاختيارات اتلم', o.V().indexOf('من أول الشهر')<0);
  o.run("app.openSet('');app.openSet('month');");t('وبيرجع مفتوح لما تخرج وتدخل تاني', o.V().indexOf('من أول الشهر')>-1&&o.V().indexOf('من المرتب')>-1);
  o.run("app.go('add');app.openSet('key');");t('«فين أحط المفتاح؟» بيفتح صفحته', o.pg()==='key'&&o.run('tab')==='settings');
});
block('الاسم وحد الرسوم مع بعض', ()=>{
  const x=mk();x.open('daftar');x.type('bknamein','الورشة');x.type('ofeelim','500');x.run("app.saveBook();");
  t('«احفظ» واحد للاتنين', x.run('D.ofeeLimit')===500&&x.run('bookName()')==='الورشة'&&x.pg()==='');
  x.open('daftar');x.type('ofeelim','');x.type('bknamein','تاني');x.run("app.saveBook();");t('الحد فاضي: مفيش حاجة بتتحفظ', x.run('bookName()')==='الورشة'&&x.pg()==='daftar');
});
block('آخر مزامنة', ()=>{
  const x=mk(), a=m=>x.run("agoTxt('"+new Date(NOW-m*60000).toISOString()+"')");
  t('دلوقتي / دقايق / ساعات / إمبارح', a(0)==='دلوقتي'&&a(1)==='من دقيقة'&&a(2)==='من دقيقتين'&&a(5)==='من 5 دقايق'&&a(59)==='من 59 دقيقة'&&a(60)==='من ساعة'&&a(185)==='من 3 ساعات'&&a(24*60)==='إمبارح', [0,1,2,5,59,60,185,1440].map(a).join(' | '));
  t('ساعة الجهاز متأخرة: «دلوقتي» مش رقم بالسالب', a(-30)==='دلوقتي');
});
done();
