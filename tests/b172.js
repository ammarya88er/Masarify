// الدفعة 1 من الفحص الأعمق، الأرقام: التدبير المحجوز، المرتب على جزئين والمتأخر، فلوس الأكل يوم المرتب، القسط ومصروفه، المرتجع المحجوز في الكشف، والرسم
const {boot,seed,t,done}=require('./harness');
const E='{stopPropagation(){}}', U=(y,m,d)=>Date.UTC(y,m-1,d,12), r2=x=>Math.round(x*100)/100;
const CATS=[{id:'gro',label:'بقالة'},{id:'med',label:'صحة'},{id:'bills',label:'فواتير'},{id:'subs',label:'اشتراكات'},{id:'dev',label:'أجهزة'},{id:'other',label:'حاجات تانية'},{id:'fees',label:'عمولات ورسوم'}];
function mk(o,now){const x=boot(seed(Object.assign({cats:CATS,monthMode:'salary',salDay:8,officeOn:false},o)),now||U(2026,9,16));
  x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.exp=o=>{const was=x.J('D.txns.map(t=>t.id)');x.run(`app.go('add');app.setKind('expense');Object.assign(draft,${JSON.stringify(Object.assign({account:'card',cat:'other',amount:'1000',note:'حاجة',date:x.run('today()'),hasFee:false,extra:false,arr:false},o))});draft.catPicked=true;render();app['saveEntry']()`);
    return x.J('D.txns').filter(t=>!was.includes(t.id));};
  x.edit=id=>x.run(`app.setBook('me');app.go('log');app.startTxnEdit(${E},'${id}')`);
  return x;}
const SAL=(d,q,o)=>Object.assign({id:'s'+d+(q||''),book:'me',kind:'income',amount:6000,account:'cib',date:d,note:'مرتب',salary:true,_q:q||1},o);
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,500),false);}};

block('تدبير شرا عادي', ()=>{
  /* الكشف يوم 20 وسداده يوم 15: بعد المرتب (8/10)، فمفيش كشف محجوز */
  const x=mk({psplit:{start:'2026-09-01',q:0,a0:0,l0:0,m0:15000,v:4},txns:[SAL('2026-09-08',1,{spl:'n',sr:1})]});
  const v=()=>{const p=x.J('partsView()');return Object.assign(p,{sum:r2(p.e+p.P.l+p.P.a+p.stmtE+p.oth+p.over+(p.food?p.food.left:0))});}, big=()=>x.run("bookTotal('me')");
  const e0=v().e;x.exp({arr:true,extra:true});const p1=v();
  t('مستني: 30 اتشالت من «المصاريف»', r2(e0-p1.e)===30&&p1.oth===30, p1.e+' '+p1.oth);
  t('المربعات + المحجوز = الرقم الكبير', p1.sum===big(), p1.sum+' '+big());
  x.run("app.go('period');aOpen.o=1;render()");t('في «مصاريف جاية»، ومفيش «جاي على الكارت»', /مصاريف جاية/.test(x.V())&&!/جاي على الكارت/.test(x.V())&&/— تدبير/.test(x.V()));
  x.run("document.getElementById('feein').value='30';app.confirmArr(D.arrPend[0].id)");const p2=v();
  t('بعد «نزل»: «المصاريف» زي ما هي', x.J('D.arrPend.length')===0&&p2.e===p1.e&&p2.oth===30&&p2.sum===big(), p2.e+' '+p1.e);
  x.run("app.go('period');aOpen.o=1;render()");t('ومكتوب إنه نزل ولسه ماتسددش', /مصاريف جاية/.test(x.V())&&/نزل على الكارت النهارده · لسه ماسددتهوش/.test(x.V()));
  t('و«على الكارت»: منه 30 محجوزين', /منه <span class="n">30<\/span> محجوزين/.test(x.V()));
  x.run("D.txns.unshift({id:'pay',book:'me',kind:'transfer',account:'cib',to:'card',amount:1030,date:today()});save();render()");const p3=v();
  t('سددت الكارت: الـ30 طلعت من المصاريف مرة واحدة', p3.oth===0&&r2(p1.e-p3.e)===1000&&p3.sum===big(), p3.e+' '+p1.e);
  /* في كشف سداده قبل المرتب: محجوز في صف الكشف بس */
  const y=mk({psplit:{start:'2026-09-01',q:0,a0:0,l0:0,m0:15000,v:4},txns:[SAL('2026-09-08',1,{spl:'n',sr:1}),
    {id:'b',book:'me',kind:'expense',amount:1000,cat:'other',account:'card',date:'2026-09-10',_q:2},{id:'f',book:'me',kind:'expense',amount:30,cat:'fees',account:'card',date:'2026-09-11',arrFee:true,arrOf:'b',_q:3}]},U(2026,9,16));
  const c0=y.J('partsView()');y.run("Object.assign(D.accounts.find(a=>a.id==='card'),{stmtDay:15,graceDay:5});save()");const c=y.J('partsView()');
  t('الكشف قبل المرتب فيه التدبير: محجوز مرة واحدة', c0.oth===30&&c0.stmtE===0&&c.oth===0&&c.stmtE===1030&&r2(c0.e-c.e)===1000, JSON.stringify([c0.oth,c0.stmtE,c.oth,c.stmtE]));
});

block('المرتب', ()=>{
  const x=mk({psplit:{start:'2026-08-01',q:0,a0:0,l0:0,m0:0,v:4},foodAmt:2000,foodCats:['gro'],txns:[SAL('2026-08-08',1),SAL('2026-09-08',2),
    {id:'g1',book:'me',kind:'expense',amount:500,cat:'gro',account:'cash',date:'2026-09-09',_q:3},SAL('2026-09-11',4,{amount:3000}),{id:'g2',book:'me',kind:'expense',amount:200,cat:'gro',account:'cash',date:'2026-09-12',_q:5}]});
  t('مرتب على جزئين: فترة واحدة', x.J('salaryPeriods().map(p=>p.key)').join()==='2026-09-08,2026-08-08');
  t('فلوس الأكل ماابتدتش من جديد', x.J('partsView().food').used===700&&x.J('partsView().food').left===1300, JSON.stringify(x.J('partsView().food')));
  t('المرتب الجاي في ميعاده', x.run('nextSalary()')==='2026-10-08');
  t('والرسم: عمود واحد فيه الـ700', x.J("astChart().find(p=>p.k==='2026-09-08')").s===700);
  const w=mk({txns:[SAL('2026-08-08',1),SAL('2026-08-27',2,{amount:500}),SAL('2026-09-08',3)]});t('فلوس اتسجلت «مرتب» في نص الشهر: المرتب اللي في ميعاده بيبدأ فترة', w.J('salaryDatesAll()').join()==='2026-08-08,2026-08-27,2026-09-08'&&w.run('nextSalary()')==='2026-10-08', w.J('salaryDatesAll()').join());
  const y=mk({txns:[SAL('2026-08-08',1),SAL('2026-08-24',2)]});t('بعد 16 يوم: فترة جديدة', y.J('salaryDatesAll()').length===2);
  const z=mk({txns:[SAL('2026-08-08',1),SAL('2026-08-23',2)]});t('بعد 15 يوم: نفس الفترة', z.J('salaryDatesAll()').length===1);
});

block('مرتب اتأخر للشهر اللي بعده', ()=>{
  const ins={id:'i1',name:'جهاز',monthly:500,months:10,paid:2,when:'salary',account:'cib',src:'office',covered:'2026-08',firstMonth:'2026-07',tail:0,payments:[],total:5000,cat:'dev',day:1};
  const x=mk({salDay:28,installments:[ins],txns:[SAL('2026-07-28',1),SAL('2026-08-28',2),SAL('2026-10-01',3)]},U(2026,10,2));
  t('مرتب 1/10 بتاع سبتمبر', x.run('curPeriodMonth()')==='2026-09');
  t('قسط واحد مستحق مش اتنين', x.J('insDue(D.installments[0])')===true&&x.J("spendCalc().X.filter(i=>/قسط/.test(i.label)).length")===1);
  x.run("D.installments[0].covered='2026-09'");t('اتدفع: مابقاش مستحق', x.J('insDue(D.installments[0])')===false);
  x.setNow(U(2026,10,28));x.run("D.txns.unshift("+JSON.stringify(SAL('2026-10-28',4))+")");t('ومرتب أكتوبر: القسط بتاعه بيستحق', x.J('insDue(D.installments[0])')===true);
  const y=mk({salDay:28,txns:[SAL('2026-08-28',2),SAL('2026-10-01',3)]},U(2026,10,2));
  y.run("app.go('wallet');insDraft={name:'تلاجة',total:'5000',monthly:'500',months:'10',paid:'0',day:'',account:'cib',src:'other',when:'salary',cat:'dev'};app.addIns()");
  t('قسط جديد بعد مرتب متأخر: مستحق معاه', y.J('D.installments.length')===1&&y.J('insDue(D.installments[0])')===true, JSON.stringify(y.J('D.installments')));
});

block('فلوس الأكل يوم المرتب بترتيب التسجيل', ()=>{
  const G=(id,v,q)=>({id,book:'me',kind:'expense',amount:v,cat:'gro',account:'cash',date:'2026-09-08',_q:q});
  const x=mk({psplit:{start:'2026-08-01',q:0,a0:0,l0:0,m0:0,v:4},foodAmt:2000,foodCats:['gro'],txns:[SAL('2026-08-08',1),G('a',300,2),SAL('2026-09-08',3),G('b',200,4)]});
  const H=x.run('foodSetHtml()'), n=(H.match(/crow"[^>]*><span>من [^<]*<\/span><span class="n">([\d,.]+)/g)||[]).map(s=>s.match(/([\d,.]+)$/)[1]);
  t('صفحة الإعدادات زي الصف: 200 للفترة دي و300 للي قبلها', n.join()==='200,300'&&x.J('partsView().food').used===200, n.join()+' '+x.J('partsView().food').used);
});

block('حاجة متقسطة على الكارت', ()=>{
  const I=()=>{const x=mk({psplit:null},U(2026,9,16));const [m]=x.exp({amount:'1200',cat:'dev',note:'شاشة'});x.run(`app.go('log');app.qOpen(null,'${m.id}');app.qSet('months','6');app.qSet('monthly','210');app.qSave('${m.id}')`);x.id=m.id;x.i=()=>x.J('D.installments[0]');x.t=()=>x.J(`D.txns.find(t=>t.id==='${m.id}')`);return x;};
  let x=I();t('اتقسطت', x.i().principal===1200&&x.i().monthly===210);
  x.edit(x.id);t('الفورم: الحساب مابيتغيرش', /متقسطة عليه/.test(x.V())&&!/setKind\(/.test(x.V())&&!/app\.setAccount\(/.test(x.V()));
  x.run("app.dset('amount','900');render();app['saveEntry']()");t('المبلغ 900: القسط معاه بنفس النسبة', x.i().principal===900&&x.i().monthly===157.5&&x.t().amount===900, JSON.stringify(x.i()));
  x.run('app.undoLast()');t('تراجع: الاتنين رجعوا', x.i().principal===1200&&x.t().amount===1200);
  x.edit(x.id);x.run("app.setDate('2026-09-14');app.dset('note','تلفزيون');render();app['saveEntry']()");t('التاريخ والاسم كمان', x.i().buyDate==='2026-09-14'&&x.i().name==='تلفزيون');
  const s=JSON.stringify(x.J('[D.txns,D.installments]'));x.edit(x.id);x.run("app['saveEntry']()");t('حفظ من غير تغيير: زي ما هو', JSON.stringify(x.J('[D.txns,D.installments]'))===s);
  x.edit(x.id);x.run("draft.account='cib';render()");t('حساب تاني: «احفظ» مقفول وبيقول ليه', /متقسطة على «كارت المشتريات»/.test(x.pay('saveEntry')), x.pay('saveEntry'));
  x.run("app['saveEntry']()");t('والحفظ نفسه بيترفض', x.t().account==='card'&&x.i().principal===1200&&x.run('draft.amount')==='1200');x.run('app.cancelEdit()');
  /* عدّل من شاشة الأقساط: «عدّل» من السجل يفتح على الجديد */
  x.run("insBankApply(D.installments[0],{amount:800,date:'2026-09-15',name:'شاشة كبيرة'});save()");x.edit(x.id);
  t('اتعدل من الأقساط: فورم السجل على الجديد', x.run('draft.amount')==='800'&&x.run('draft.date')==='2026-09-15'&&x.run('draft.note')==='شاشة كبيرة', x.run('draft.amount'));
  x.run("app.dset('note','شاشة');app['saveEntry']()");t('وحفظ الاسم بس: المبلغ 800 زي ما هو', x.t().amount===800&&x.i().principal===800);
  /* بيانات من النسخة القديمة: القسط اتعدل 800 والعملية المحفوظة لسه 1200، أو المصروف 900 والقسط لسه 1200 */
  const stale=js=>{const y=I();y.run(js+";save()");return y;};
  x=stale("Object.assign(D.installments[0],{principal:800,monthly:140});D.txns.find(t=>t.insBuy).amount=800");
  x.edit(x.id);t('قسط قديم 800: الفورم بيفتح على 800', x.run('draft.amount')==='800', x.run('draft.amount'));x.run("app.dset('note','تاني');app['saveEntry']()");t('وتغيير الاسم مابيرجّعش 1200', x.t().amount===800&&x.i().principal===800&&x.i().monthly===140, JSON.stringify(x.i()));
  const old9="D.txns.find(t=>t.insBuy).amount=900;D.ops[D.txns.find(t=>t.insBuy).op].d.amount='900'";
  x=stale(old9);x.run("insBankApply(D.installments[0],{amount:1000});save()");x.edit(x.id);x.run("app.dset('note','تاني');app['saveEntry']()");t('مصروف 900 وقسط 1200: القسط اتعدل 1000، والاسم مابيغيّرش مبلغ', x.t().amount===1000&&x.i().principal===1000, x.t().amount+' '+x.i().principal);
  x=stale(old9);x.edit(x.id);x.run("app.dset('amount','1000');app['saveEntry']()");t('والمصروف بقى 1000: القسط 1000', x.i().principal===1000, x.i().principal);
  /* اتنقلت من الكارت على النسخة القديمة */
  const mv="const m0=D.txns.find(t=>t.insBuy);m0.account='cib';D.ops[m0.op].d.account='cib'";
  x=stale(mv);x.edit(x.id);x.run("app.dset('note','تاني');render()");t('كانت اتنقلت من الكارت: بتتعدل', x.pay('saveEntry')===''&&!/متقسطة عليه/.test(x.V()));x.run("app['saveEntry']()");t('والاسم اتغير', x.t().note==='تاني'&&x.t().account==='cib');
  x.edit(x.id);x.run("app.setAccount('card');draft.extra=false;draft.arr=false;app.dset('amount','1100');render();app['saveEntry']()");t('وبترجع للكارت والقسط على مبلغها', x.t().account==='card'&&x.i().principal===1100, x.t().account+' '+x.i().principal);
  /* فاتورة متقسطة: اسم القسط، وصنف اتنقل للمكتب */
  const R=()=>{const y=mk({psplit:null,officeOn:true});y.run(`app.go('scan');scan=Object.assign(scan0(),{stage:'review',items:[{name:'أ',amount:700,cat:'dev'},{name:'ب',amount:500,cat:'dev'}],merchant:'محل',date:today(),account:'card',extra:false,hasFee:false});render();app['saveReceipt']()`);y.id=y.J('D.txns[0].id');y.run(`app.go('log');app.qOpen(null,'${y.id}');app.qSet('months','6');app.qSet('monthly','210');app.qSave('${y.id}')`);y.i=()=>y.J('D.installments[0]');y.t=()=>y.J(`D.txns.find(t=>t.id==='${y.id}')`);return y;};
  const sv=(y,js)=>{y.edit(y.id);y.run(js+";render();app['saveReceipt']()");};
  x=R();x.run("insBankApply(D.installments[0],{name:'شاشة'});save()");sv(x,'scan.items[1].amount=400');t('سعر صنف اتغير: القسط 1,100 واسمه زي ما هو', x.i().principal===1100&&x.i().name==='شاشة'&&x.t().note==='شاشة', JSON.stringify([x.i().principal,x.i().name,x.t().note]));
  sv(x,"scan.merchant='معرض'");t('غيّر المحل: الاسم اتغير', x.i().name==='معرض', x.i().name);
  x=R();x.run(`app.eItemOffice('${x.id}',1)`);t('صنف للمكتب: القسط 1,200 والسطر 700', x.i().principal===1200&&x.t().amount===700);
  sv(x,"scan.date='2026-09-14'");t('التاريخ بس: القسط لسه 1,200', x.i().principal===1200&&x.i().monthly===210&&x.i().buyDate==='2026-09-14', JSON.stringify(x.i()));
  sv(x,'scan.items[0].amount=800');t('والسعر زاد 100: القسط 1,300', x.i().principal===1300&&x.t().amount===800, x.i().principal);
  x=R();sv(x,'scan.items[1].off=true;scan.ocat=D.ocats[0].id');t('للمكتب من جوه الفورم: لسه 1,200 على الكارت', x.i().principal===1200&&x.t().amount===700, x.i().principal+' '+x.t().amount);
  /* فايدة اتأكدت */
  x=I();x.run(`D.txns.unshift({id:'fi',book:'me',kind:'expense',amount:12,cat:'fees',account:'card',date:'2026-09-20',insInt:true,insId:D.installments[0].id,note:'فايدة قسط شاشة (1/6)'});save()`);
  x.edit(x.id);x.run("app.dset('amount','900');render()");t('فايدة اتأكدت: المبلغ مايتغيرش', /أكدت فايدة/.test(x.pay('saveEntry')), x.pay('saveEntry'));
  x.run("app['saveEntry']()");t('ومااتغيرش', x.t().amount===1200&&x.i().principal===1200);
  x.run("app.dset('amount','1200');app.dset('note','شاشة 2');render()");t('الاسم بس: مفتوح', x.pay('saveEntry')==='');x.run("app['saveEntry']()");t('واتغير', x.i().name==='شاشة 2'&&x.t().note==='شاشة 2');
});

block('صنف رجع ولسه محجوز في الكشف', ()=>{
  const it=[{name:'أ',amount:200,cat:'gro'},{name:'ب',amount:100,cat:'gro'}];
  const x=mk({txns:[{id:'r',book:'me',kind:'expense',amount:300,cat:'gro',account:'card',date:'2026-09-02',items:it,_q:1},{id:'c',book:'me',kind:'expense',amount:500,cat:'other',account:'card',date:'2026-09-03',_q:2}]},U(2026,9,21));
  const st=()=>x.run("cardStmtLeft(D.accounts.find(a=>a.id==='card'),'2026-09')");
  t('من غير مرتجع: 800', st()===800, st());
  x.run("D.txns.unshift({id:'q',book:'me',kind:'expense',amount:-100,cat:'gro',account:'card',date:'2026-09-19',retOf:'r',retIx:1,retName:'ب',refWait:true,_q:3});D.txns.find(t=>t.id==='r').items[1].returned=true;save()");
  t('صنف بـ100 محجوز: 700', st()===700, st());
  x.run("D.txns.unshift({id:'q2',book:'me',kind:'expense',amount:-200,cat:'gro',account:'card',date:'2026-09-20',refundOf:'r',refWait:true,_q:4});D.txns.find(t=>t.id==='r').refundDone=true;save()");
  t('والباقي رجع محجوز: 500 (كل حاجة مرة واحدة)', st()===500, st());
  x.run("delete D.txns.find(t=>t.id==='q').refWait;save()");t('الصنف وصل: لسه 500', st()===500, st());
  const y=mk({txns:[{id:'r',book:'me',kind:'expense',amount:300,cat:'gro',account:'card',date:'2026-09-02',items:it,_q:1},{id:'q',book:'me',kind:'expense',amount:-100,cat:'gro',account:'cash',date:'2026-09-19',retOf:'r',retIx:1,retName:'ب',refWait:true,_q:3}]},U(2026,9,21));
  t('راجع على الكاش: الكارت عليه 300 كلها', y.run("cardStmtLeft(D.accounts.find(a=>a.id==='card'),'2026-09')")===300);
});

block('الرسم زي «راح فين»', ()=>{
  const X=(L,o)=>mk(Object.assign({txns:[SAL('2026-09-08',1)].concat(L)},o)), C=x=>x.J("(()=>{const p=astChart()[astChart().length-1],o={};Object.keys(p.C).forEach(c=>{if(Math.abs(p.C[c])>0.004)o[c]=(o[c]||0)+p.C[c];});Object.values(p.L).forEach(g=>{o[g.cat]=(o[g.cat]||0)+g.v;});return o;})()"), eq=(a,b)=>JSON.stringify(Object.keys(a).sort().map(k=>[k,r2(a[k])]))===JSON.stringify(Object.keys(b).sort().map(k=>[k,b[k]]));
  const R=[{name:'نت',amount:200,cat:'bills'},{name:'دوا',amount:300,cat:'med'}];
  let x=X([{id:'r',book:'me',kind:'expense',amount:400,cat:'med',account:'cash',date:'2026-09-10',items:R,voucher:{id:'v',code:'1',amount:100},_q:2}]);
  t('فاتورة فيها «فواتير» وفاوتشر: 200 و300', eq(C(x),{bills:200,med:300}), JSON.stringify(C(x)));
  x=X([{id:'a',book:'me',kind:'expense',amount:150,cat:'bills',note:'نت',account:'cash',date:'2026-09-10',_q:2},{id:'b',book:'me',kind:'expense',amount:90,cat:'subs',note:'نت',account:'cash',date:'2026-09-11',_q:3}]);
  t('نفس الاسم في تصنيفين: كل واحد في تصنيفه', eq(C(x),{bills:150,subs:90}), JSON.stringify(C(x)));
  x=X([{id:'m1',book:'me',kind:'yield',mas:'zz',amount:500,account:'cash',date:'2026-09-10',note:'عائد محل',_q:2},{id:'m2',book:'me',kind:'yield',mas:'zz',amount:-120.5,account:'cib',date:'2026-09-11',note:'مصاريف محل (منها رسوم 0.50)',_q:3}],{massets:[]});
  t('أصل اتمسح: صفه باسمه من غير الرسوم', x.J("Object.values(astChart()[astChart().length-1].A).map(g=>g.nm)").join()==='محل', x.J("Object.values(astChart()[astChart().length-1].A).map(g=>g.nm)").join());
});

block('بيعة أسهم غلط', ()=>{
  const ac=[{id:'cash',name:'كاش',opening:5000,scope:'me',atype:'cash'},{id:'inv',name:'استثمار',opening:0,scope:'me',atype:'invest'},{id:'st',name:'سهم',opening:0,scope:'me',atype:'stock',inv:'inv'}];
  const x=mk({accounts:ac,txns:[{id:'in',book:'me',kind:'transfer',account:'cash',to:'inv',amount:2000,date:'2026-09-01',_q:1},{id:'buy',book:'me',kind:'transfer',account:'inv',to:'st',amount:500,invQ:10,date:'2026-09-02',_q:2},{id:'sell',book:'me',kind:'transfer',account:'st',to:'inv',amount:320,invQ:4,date:'2026-09-03',_q:3}]});
  const has=id=>x.J(`!!D.txns.find(t=>t.id==='${id}')`), del=id=>x.run(`app.delTxn(${E},'${id}')`);
  t('معاه 6 أسهم', x.run("stockQty('st')")===6, x.run("stockQty('st')"));
  del('buy');t('الشرا بيفضل طول ما البيع موجود', has('buy'));
  del('sell');t('البيع بيتمسح والأسهم ترجع 10', !has('sell')&&x.run("stockQty('st')")===10, x.run("stockQty('st')"));
  del('buy');t('وبعده الشرا', !has('buy'));
});
done('b172');
