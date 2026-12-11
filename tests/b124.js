// تقسيم الدخل — حالات زيادة: المسح والتراجع، فلوس البداية، قسط الكارت، الـ sync، التدبير، السؤال على حساب مش جاهز
const {boot,seed,t,done,r2}=require('./harness');
const inv={id:'inv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0};
const S=o=>{const s=seed(o);s.accounts.push(Object.assign({},inv));return s;};
const P=run=>JSON.parse(run("JSON.stringify(partsCalc())"));
const sum=p=>r2(p.a+p.l+p.e);
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',date:'2026-09-25',note:''},o);
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();`);
const E="{stopPropagation(){}}";

{ // المسح والتراجع بيرجعوا الأجزاء زي ما كانت
  const {run}=boot(S());
  run("app.go('add');app.setKind('income');app.setAccount('cib');app.dset('amount','3000');app.setIcat('salary');app.setSpl('n');app['saveEntry']();");
  add(run,tx({id:'x1',kind:'transfer',amount:600,account:'cib',to:'inv'}));
  add(run,tx({id:'f1',cat:'fuel',amount:150}));
  const p0=JSON.stringify(P(run));
  run("app.go('log');openTxn='x1';render();app.delTxn("+E+",'x1');");
  t('المسح: الأصول رجعت 1000', P(run).a===1000&&sum(P(run))===P(run).liquid);
  run("app.undoLast();");
  t('التراجع: زي ما كانت بالظبط', JSON.stringify(P(run))===p0, JSON.stringify(P(run))+' / '+p0);
  const sid=run("D.txns.find(x=>x.salary).id");
  run("app.go('log');openTxn='"+sid+"';render();app.delTxn("+E+",'"+sid+"');");
  t('مسح المرتب: مفيش أصول ولا التزامات منه', P(run).a===0&&P(run).l===0);
  run("app.undoLast();");
  t('والتراجع رجّعه', JSON.stringify(P(run))===p0);
}
{ // فلوس البداية: الالتزامات الجاية لحد المرتب بتتحجز، والباقي مصاريف؛ ودفعها بيقللها
  const s=S({subs:[{id:'n1',name:'اشتراك',amount:100,cur:'EGP',cycle:'monthly',next:'2026-09-28',account:'cib',cat:'subs',payments:[],dues:[],people:[],owner:'me'}]});
  const {run}=boot(s);
  const ps=JSON.parse(run("JSON.stringify(D.psplit)"));
  t('البداية: الاشتراك الجاي في الالتزامات', ps.l0===100&&ps.a0===0&&ps.m0===15000, JSON.stringify(ps));
  let p=P(run);t('المصاريف = الباقي', p.l===100&&p.e===14900&&sum(p)===p.liquid);
  add(run,tx({id:'k1',cat:'subs',amount:100,account:'cib',date:'2026-09-28'}));
  p=P(run);t('دفعه: الالتزامات خلصت والمصاريف زي ما هي', p.l===0&&p.e===14900, JSON.stringify(p));
  add(run,tx({id:'old',cat:'other',amount:500,date:'2026-09-20'}));
  run("D.txns.find(x=>x.id==='old')._q=0;");
  p=P(run);t('حركة قبل البداية مالهاش دعوة بالالتزامات (بس بتقلل فلوسك)', p.l===0&&p.e===14400&&sum(p)===p.liquid);
}
{ // قسط الكارت: الأصل مش التزام كله يوم الشرا — كل قسط بيدخل في كشفه
  const {run}=boot(S());
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  run("app.go('wallet');wtab='ins';showIns=true;insDraft={name:'',total:'',monthly:'',months:'',paid:'0',day:'',account:'',src:''};render();");
  run("app.insSrc('card');app.insBuyDate('2026-09-20');app.insSet('name','جهاز');app.insCat('devices');app.insSet('total','1200');app.insSet('months','6');app.insSet('monthly','200');app.addIns();");
  t('الشرا بالقسط اتسجل', run("D.txns.some(x=>x.insBuy)"));
  add(run,tx({id:'k2',cat:'other',amount:400,account:'card',date:'2026-09-26'}));
  add(run,tx({id:'p1',kind:'transfer',amount:400,account:'cib',to:'card',date:'2026-09-27'}));
  let p=P(run);t('سداد قبل أول قسط: غطى الشرا العادي بس', p.l===1000, JSON.stringify(p));
  const bill=run("insSchedule(D.installments[0])[0].bill");
  add(run,tx({id:'p2',kind:'transfer',amount:200,account:'cib',to:'card',date:dayShift(bill,1)}));
  p=P(run);t('سداد بعد أول قسط: القسط التزام', p.l===800&&sum(p)===p.liquid, JSON.stringify(p)+' '+bill);
  function dayShift(d,n){const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);}
}
{ // الـ sync: البداية الأقدم هي اللي بتفضل
  const {run}=boot(S());
  const a={start:'2026-09-20',q:5,a0:0,l0:0,m0:100}, b={start:'2026-09-25',q:9,a0:0,l0:0,m0:200};
  const m1=JSON.parse(run(`JSON.stringify(syncMerge(null,{_sv:1,txns:[],psplit:${JSON.stringify(b)}},{_sv:2,txns:[],psplit:${JSON.stringify(a)}}))`));
  t('الأقدم من التاني', m1.psplit&&m1.psplit.start==='2026-09-20'&&m1.psplit.q===5);
  const m2=JSON.parse(run(`JSON.stringify(syncMerge(null,{_sv:2,txns:[],psplit:${JSON.stringify(a)}},{_sv:1,txns:[],psplit:${JSON.stringify(b)}}))`));
  t('الأقدم من عندك', m2.psplit&&m2.psplit.start==='2026-09-20');
  const m3=JSON.parse(run(`JSON.stringify(syncMerge(null,{_sv:1,txns:[]},{_sv:2,txns:[],psplit:${JSON.stringify(b)}}))`));
  t('نسخة من غير بداية: بتاخد اللي فيها', m3.psplit&&m3.psplit.start==='2026-09-25');
}
{ // التدبير: بتاع اشتراك التزام، وبتاع شرا عادي مع الشرا
  const {run}=boot(S());
  add(run,tx({id:'b1',cat:'other',amount:1000,account:'cib'}));
  add(run,tx({id:'f1',cat:'fees',amount:30,account:'cib',arrFee:true,arrOf:'b1'}));
  add(run,tx({id:'b2',cat:'subs',amount:100,account:'cib'}));
  add(run,tx({id:'f2',cat:'fees',amount:3,account:'cib',arrFee:true,arrOf:'b2'}));
  t('تدبير شرا عادي: مصاريف', run("liabOf(D.txns.find(x=>x.id==='f1'))")===0);
  t('تدبير اشتراك: التزامات', run("liabOf(D.txns.find(x=>x.id==='f2'))")===3);
}
{ // السؤال مايظهرش لو الدخل داخل حساب استثمار
  const {run,V}=boot(S());
  run("app.go('add');app.setKind('income');app.setAccount('inv');app.dset('amount','500');app.setIcat('salary');");
  t('حساب استثمار: مفيش «بيتقسم إزاي؟»', !/بيتقسم إزاي/.test(V()));
  run("app.setAccount('cib');");
  t('حساب جاهز: بيسأل', /بيتقسم إزاي/.test(V()));
}
{ // الجمعية اللي عليك لحد المرتب: من الالتزامات الجاية
  const s=S({gams:[{id:'g1',name:'جمعية',amount:500,months:10,start:'2026-09',day:28,turn:8,account:'cash',paid:[]}]});
  const {run}=boot(s);
  const it=JSON.parse(run("JSON.stringify(spendCalc().X.filter(i=>/جمعية/.test(i.label)))"));
  t('الجمعية في اللي جاي وعليها التزام', it.length===1&&it[0].liab===1, JSON.stringify(it));
}
{ // نصيب صاحبك في اشتراك أو بنزين مش التزام
  const s=S({subs:[{id:'n1',name:'اشتراك',amount:300,cur:'EGP',cycle:'monthly',next:'2026-10-25',account:'cib',cat:'other',payments:[{d:'2026-09-25',t:'k1',paid:300}],
    dues:[{id:'d1',who:'س',amount:100,srcTxn:'k1',date:'2026-09-25'}],people:[],owner:'me'}],txns:[tx({id:'k1',cat:'other',amount:300,account:'cib'})]});
  const {run}=boot(s);
  t('اشتراك 300 منه 100 لصاحبك: التزام 200', run("liabOf(D.txns.find(x=>x.id==='k1'))")===200);
  add(run,tx({id:'v1',cat:'bills',amount:400,lia:true}));
  run("D.owed.push({id:'o1',amount:100,who:'س',date:'2026-09-25',srcTxn:'v1',cat:'bills'});");
  t('فاتورة 400 منها 100 لصاحبك: التزام 300', run("liabOf(D.txns.find(x=>x.id==='v1'))")===300);
  add(run,tx({id:'v2',cat:'repair',veh:'v1',amount:400}));
  t('صيانة المركبة مش التزام', run("liabOf(D.txns.find(x=>x.id==='v2'))")===0);
}
{ // مسح قسط أو اشتراك: الدفعات اللي اتدفعت بتفضل التزامات
  const s=S({installments:[{id:'i1',name:'سلفة',total:3000,monthly:500,months:6,paid:0,account:'cash',cat:'devices',firstMonth:'2026-09',payments:[]}]});
  const {run}=boot(s);
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  add(run,tx({id:'q1',cat:'devices',amount:500,note:'سلفة — قسط'}));
  run("D.installments[0].payments.push({d:'2026-09-25',m:'2026-09',t:'q1',amount:500,type:'front'});");
  const p0=JSON.stringify(P(run));
  t('القسط التزام', P(run).l===500);
  run("app.delIns('i1');");
  t('بعد مسح القسط: الأرقام زي ما هي', JSON.stringify(P(run))===p0, JSON.stringify(P(run)));
}
{ // جهازين بدأوا نفس اليوم: الاتنين بيختاروا نفس البداية
  const {run}=boot(S());
  const a={start:'2026-09-25',q:5,a0:0,l0:0,m0:100}, b={start:'2026-09-25',q:9,a0:0,l0:0,m0:200};
  const m1=JSON.parse(run(`JSON.stringify(syncMerge(null,{_sv:1,txns:[],psplit:${JSON.stringify(a)}},{_sv:2,txns:[],psplit:${JSON.stringify(b)}}))`));
  const m2=JSON.parse(run(`JSON.stringify(syncMerge(null,{_sv:2,txns:[],psplit:${JSON.stringify(b)}},{_sv:1,txns:[],psplit:${JSON.stringify(a)}}))`));
  t('نفس البداية من الناحيتين', m1.psplit.q===5&&m2.psplit.q===5);
}
{ // نوع الدخل اتقفل بعد ما اتقسم: التعديل من غير تغيير مابيشيلش التقسيم
  const {run}=boot(S());
  run("D.icats.find(c=>c.id==='diff').split=true;");
  run("app.go('add');app.setKind('income');app.setAccount('cash');app.dset('amount','900');app.setIcat('diff');app.setSpl('n');app['saveEntry']();");
  const id=run("D.txns[0].id"), p0=JSON.stringify(P(run));
  run("D.icats.find(c=>c.id==='diff').split=false;");
  run(`app.startTxnEdit({stopPropagation(){}},'${id}')`);
  if(run("!!eTxn")){run(`app.saveTxnEdit('${id}')`);}else run("app['saveEntry']();");
  t('التقسيم فضل', run(`D.txns.find(x=>x.id==='${id}').spl`)==='n'&&JSON.stringify(P(run))===p0);
}
{ // تدبير شرا عادي مستني: بيتشال من «المصاريف» زي ما كان بيتشال من «تقدر تصرف»
  const {run}=boot(S());
  add(run,tx({id:'b1',cat:'other',amount:1000,account:'cib'}));
  run("D.arrPend=[{id:'ap1',acct:'cib',amount:30,src:'b1',note:'حاجة'}];");
  const v=JSON.parse(run("JSON.stringify(partsView())"));
  t('المصاريف ناقص التدبير', v.oth===30&&v.e===r2(v.P.e-30), JSON.stringify({oth:v.oth,e:v.e,pe:v.P.e}));
}
done();
