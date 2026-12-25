// الدفعة 3 من الفحص الأعمق (الفورمات والزراير): السطر اللي بيقول ناقص إيه، ويوم الشهر، وأزرار التاريخ، واللي بيرجع بعد دوسة غلط
const {boot,seed,t,done}=require('./harness');
const TX=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const CATS=[{id:'gro',label:'بقالة'},{id:'med',label:'صحة'},{id:'other',label:'حاجات تانية'},{id:'subs',label:'اشتراكات'},{id:'fees',label:'عمولات ورسوم'}];
const NOW=Date.UTC(2026,8,16,12), EV='{stopPropagation(){}}';
const mk=(o,now)=>{const x=boot(seed(Object.assign({cats:CATS,monthMode:'salary',salDay:8},o)),now||NOW);
  x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.tx=()=>TX(x.V());return x;};
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.message).slice(0,160),false);}};
const TXN=(id,o)=>Object.assign({id,book:'me',kind:'expense',amount:100,account:'cash',cat:'gro',date:'2026-09-14',note:'عيش',_q:1},o);

block('ناقص إيه',()=>{
  let x=mk();x.run("app.go('wallet');app.setWtab('subs');showSub=true;subDraft=subNew();subDraft.amount='50';render()");
  let w=x.pay('addSub')||'';t('اشتراك: بيقول اللي ناقص', /^فاضل: اسم الاشتراك، الاشتراك ده بتاع مين/.test(w)&&/العملة/.test(w), w);
  t('والسطر العام مابقاش موجود', !/جاوب على كل الأسئلة/.test(x.tx()));
  x.run("app.go('assets');atab='certs';showCert=true;certDraft=certNew();certDraft.amount='1000';render()");
  w=x.pay('addCert')||'';t('شهادة', /^فاضل: /.test(w)&&/اتخصم من الحساب ده/.test(w), w);
  x.run("app.go('wallet');app.setWtab('ins');showIns=true;insDraft=insNew();Object.assign(insDraft,{name:'دولاب',src:'loan',monthly:'100',months:'6',when:'day',day:'5',cat:'gro'});render()");
  w=x.pay('addIns');t('قسط ناقص حاجة واحدة', /^فاضل: /.test(w||'')&&!/اسم|عدد/.test(w), w);
  /* فورم فاضي: مفيش كلام أحمر من الأول */
  x.run("insDraft=insNew();render()");t('قسط فاضي: ساكت', x.pay('addIns')==='-', x.pay('addIns'));
});
block('يوم الشهر',()=>{
  let x=mk({certs:[{id:'c',name:'شهادة',type:'cert',bank:'cib',account:'cib',amount:1000,monthly:15,day:20,start:'2026-01-20',payments:[]}]});
  const I=d=>x.run(`Object.assign(insDraft,insNew(),{name:'دولاب',src:'cash',monthly:'100',months:'6',account:'cib',cat:'gro',when:'day',day:'${d}'});insOk()`);
  t('قسط يوم 45 أو 0: لأ', !I('45')&&!I('0')&&!I('')&&!!I('31')&&!!I('1'));
  x.run("app.go('wallet');app.setWtab('ins');showIns=true;insDraft.day='45';render()");t('وبيقول السبب', /31/.test(x.pay('addIns')||''), x.pay('addIns'));
  x.run("app.go('assets');atab='certs';app.startCertEdit?app.startCertEdit('c'):(certEdit='c');render()");
  const b=x.J('D');x.run("document.getElementById('cday')&&(document.getElementById('cday').value='48');app.saveCertEdit('c')");
  t('تعديل شهادة بيوم 48: مفيش حاجة اتغيرت', x.J('D.certs[0].day')===20&&JSON.stringify(x.J('D.certs'))===JSON.stringify(b.certs));
});
block('دخل اتغير نوعه لنوع بيتقسم',()=>{
  const x=mk({psplit:{start:'2026-09-01',q:0,a0:0,l0:0,m0:0,v:4},txns:[TXN('m',{kind:'income',amount:300,cat:undefined,account:'cash',note:'حاجة',icat:'diff',date:'2026-09-14',_q:9})],_qmax:9});
  x.run(`app.go('log');app.startTxnEdit(${EV},'m');if(!eTxn)eTxn=1;`);
  x.run("editOp=null;eTxn={id:'m',amount:'300',date:'2026-09-14',account:'cash',place:'',note:'حاجة',icat:(D.icats.find(c=>icatSplits(c.id))||{}).id,spl:'',from:''};tab='log';openTxn='m';render()");
  t('السؤال مطلوب: «احفظ» مقفول وبيقول ليه', x.run("eSplAsk(D.txns[0])")===true&&x.pay('saveTxnEdit')==='فاضل: بيتقسم إزاي', x.pay('saveTxnEdit'));
  x.run("app.eTxnPick('spl','n')");t('ولما يتجاوب بيفتح', x.pay('saveTxnEdit')==='', x.pay('saveTxnEdit'));
});
block('صنف من غير اسم',()=>{
  const x=mk();x.run("app.go('add');app.manualBill();scan.items=[{name:'',amount:50,cat:'gro'}];scan.account='cash';scan.extra=false;scan.fromFloat=false;scan.split=false;render()");
  t('بيقفل ويقول اسم الصنف', x.run('scanSaveOk()')===false&&/فاضل: اسم الصنف/.test(x.tx()), x.tx().slice(-200));
  x.run("app.iset(0,'name','جبنة')");t('ولما يتكتب بيفتح', x.run('scanSaveOk()')===true);
  /* فاتورة قديمة فيها صنف من غير اسم */
  const y=mk({txns:[TXN('r',{amount:50,items:[{name:'',amount:50,cat:'gro'}],merchant:'محل',note:'محل',op:'op1'})],ops:{op1:{k:'scan',b:'me',d:{items:[{name:'',amount:50,cat:'gro'}],merchant:'محل',account:'cash',date:'2026-09-14',disc:''}}}});
  y.run(`app.startTxnEdit(${EV},'r')`);t('القديمة بتتعدل', !!y.run('editOp')&&y.run('scanSaveOk()')===true);
});
block('«أيوه» وبعدها «لأ»',()=>{
  const x=mk({txns:[TXN('n',{amount:80,account:'cib',cat:'other',needs:true,place:'محل'})]});
  x.run("app.go('add');scan=scan0();app.manualBill();Object.assign(scan,{items:[{name:'جبنة',amount:50,cat:'gro',who:'رامز'},{name:'ورق',amount:30,cat:'gro',off:true}],account:'cash',date:'2026-09-15',match:'n'});render()");
  const S='[scan.items.map(i=>[i.off,i.who]),scan.account,scan.date]', b=JSON.stringify(x.J(S));
  x.run('app.scanMatchSet(true)');t('«أيوه» بتاخد حسابها', x.run('scan.account')==='cib');
  x.run('app.scanMatchSet(false)');t('«لأ» بترجّع كل العلامات', JSON.stringify(x.J(S))===b, JSON.stringify(x.J(S)));
});
block('«لأ» بعد ما القايمة اتغيرت',()=>{
  const x=mk({txns:[TXN('n',{amount:100,account:'cib',cat:'other',needs:true,place:'محل'})]});
  x.run("app.go('add');scan=scan0();app.manualBill();Object.assign(scan,{items:[{name:'جبنة',amount:50,cat:'gro'},{name:'ورق',amount:30,cat:'gro',off:true},{name:'لبن',amount:20,cat:'gro',who:'رامز'}],account:'cash',date:'2026-09-15',match:'n'});app.scanMatchSet(true);scan.items.splice(0,1);app.scanMatchSet(false)");
  t('كل علامة على صنفها', x.J("scan.items.map(i=>[i.name,!!i.off,i.who||''].join(':'))").join()==='ورق:true:,لبن:false:رامز', JSON.stringify(x.J('scan.items')));
  t('ومفيش علامة زيادة على الصنف', x.J("scan.items.some(i=>'mw' in i)")===false&&x.run('scan.matchWas===undefined')===true);
  x.run("app.scanMatchSet(true)");t('مع «أيوه»: العلامة مابتتسجلش في البيانات', x.J('scan.items.length')===2);
  x.run("Object.assign(scan,{extra:false,split:false,fromFloat:false});app.saveReceipt()");t('ولا بعد الحفظ', !/"mw"|matchWas/.test(x.run('JSON.stringify(D)'))&&x.run("D.txns.find(y=>y.id==='n').needs")!==true);
});
block('اليوم اتغير والفورم مفتوح',()=>{
  const x=mk({owed:[{id:'o',who:'رامز',amount:100,date:'2026-09-05',cat:'other',lent:true}]});
  x.run("app.go('home');alertsOpen=true;owedOpen=true;app.startOwedGet('g_رامز');debtDate=ofeeDate=negDate=flPay.date=today();render()");
  x.setNow(NOW+864e5);x.run('render()');
  t('التاريخ مشي مع اليوم', x.J('[owedDate,debtDate,ofeeDate,negDate,flPay.date]').every(d=>d==='2026-09-17'), JSON.stringify(x.J('[owedDate,debtDate,ofeeDate,negDate,flPay.date]')));
  x.run("app.setOwedDate('2026-09-10')");x.setNow(NOW+2*864e5);x.run('render()');t('واللي اخترته بيفضل', x.run('owedDate')==='2026-09-10');
});
block('فورم لسه مفتوح',()=>{
  const x=mk({owed:[{id:'o',who:'رامز',amount:100,date:'2026-09-05',cat:'other',lent:true}]});
  x.run("app.go('home');alertsOpen=true;owedOpen=true;render();window.event={type:'click'};app.startOwedGet('g_رامز')");
  t('مفيش سطر أحمر من الأول', x.pay('confirmOwedGet')==='-', x.pay('confirmOwedGet'));
  x.run("window.event={type:'click'};app.setOwedDate('2026-09-10')");t('وبعد أول دوسة بيقول', x.pay('confirmOwedGet')==='فاضل: دخلت على أنهي حساب', x.pay('confirmOwedGet'));
  x.run("window.event=undefined");
});
block('أول فتح: يوم الكشف',()=>{
  const x=mk({accounts:[],txns:[]});x.run("wel=wel0();app.welAdd?0:0;wel.accs=[{kind:'credit',name:'كارت',opening:'1000',owed:'0',stmtDay:'45'}];wel.monthMode='cal'");
  t('45 بيقفل ويقول ليه', /31/.test(x.run('welWhy()')), x.run('welWhy()'));x.run("wel.accs[0].stmtDay='20'");t('و20 تمام', x.run('welWhy()')==='', x.run('welWhy()'));
});
block('تنبيه الادخار',()=>{
  const A=o=>[{id:'cash',name:'كاش',opening:500,scope:'me',atype:'cash'},{id:'cib',name:'حساب CIB',opening:900,openingOffice:0,scope:'both',atype:'bank'},
    Object.assign({id:'sv',name:'ادخار',opening:1000,scope:'me',atype:'save',saveRate:0,saveFreq:'month',saveDay:1,saveStart:'2026-09-01',saveWithdraw:'2026-09-16'},o)];
  let x=mk({accounts:A()});x.run("app.go('home');alertsOpen=true;render()");
  t('فيه فلوس: التنبيه موجود ومن غير «النهارده» مرتين', /سحب من ادخار/.test(x.tx())&&!/النهارده · النهارده/.test(x.tx()));
  x.run("draft.kind='expense';draft.amount='77';draft.note='جبنة';draft.cat='gro';draft.account='cash';app.saveWithdrawGo('sv')");
  t('«حوّل»: فورم جديد والمكتوب متركن', x.run('draft.amount')===''&&x.run('draft.note')===''&&x.run("draftHold&&draftHold.amount")==='77'&&x.run('draft.account')==='sv');
  t('والفورم الجديد مش محسوب إني كتبت فيه', x.run('dWork(draft,newDraft())')===false);
  t('ومفيش سؤال العهدة', !/بيني وبين العهدة/.test(x.tx()));
  x.run("app.setKind('expense');app.setKind('transfer')");t('وبيرجع لو غيّرت النوع', /بيني وبين العهدة/.test(x.tx()));
  x=mk({accounts:A({opening:0})});x.run("app.go('home');alertsOpen=true;render()");t('فاضي: مفيش تنبيه', !/سحب من ادخار/.test(x.tx()));
  x=mk({accounts:A({saveWithdraw:'2026-09-15'})});x.run("app.go('home');alertsOpen=true;render()");t('تاني يوم: «كان إمبارح»', /كان إمبارح/.test(x.tx())&&!/فات يوم/.test(x.tx()));
});
block('سؤال العهدة في التحويل',()=>{
  const x=mk();x.run("app.go('add');app.setKind('transfer')");
  t('بادئ على «لأ» وجنبها «غيّر»', /بيني وبين العهدة؟ لأ غيّر/.test(x.tx()), x.tx().slice(0,200));
  t('ومش محسوب إني كتبت حاجة', x.run('draftState()')===null||x.run('draftState()')===undefined);
  x.run("app.shutRow('pswap');app.setPSwap(true)");t('«أيوه» بتفتح التعويض', x.run('draft.swap')===true&&/العهدة/.test(x.tx()));
  x.run("app.setPSwap(false);Object.assign(draft,{account:'cash',to:'cib',amount:'50',svFee:false});app.saveEntry()");
  t('والتحويل العادي بيتسجل من غيرها', x.J('D.txns.length')===1&&x.B('me','cash')===4950);
  x.run("draft=newDraft();Object.assign(draft,{kind:'transfer',noSwap:1,account:'cash',to:'cib',amount:'50',svFee:false});app.saveEntry()");
  t('والعلامة الداخلية مابتتسجلش مع العملية', x.J('D.txns.length')===2&&!/noSwap/.test(x.run('JSON.stringify(D)')));
});
block('الكارت اللي رجع',()=>{
  const C=(id,o)=>Object.assign({id,name:id,type:'cert',bank:'cib',account:'cib',amount:1000,monthly:10,day:5,start:'2026-01-05',payments:[]},o);
  const S=()=>({certs:[C('a'),C('b',{redeemed:true}),C('c')]});
  const x=mk(S());x.run("Object.assign(D.accounts.find(a=>a.id==='card'),{closed:true,secured:[],freedCerts:['a','b','zz','c']});D.accounts.push({id:'card2',name:'كارت تاني',credit:true,atype:'credit',limit:500,opening:500,scope:'me',secured:['c']});save();app.reopenCard('card')");
  const a=x.J("D.accounts.find(a=>a.id==='card')");
  t('الشهادة اللي لسه موجودة بس بترجع', JSON.stringify(a.secured)==='["a"]'&&a.freedCerts===undefined&&!a.closed, JSON.stringify(a.secured));
});
block('تراجع',()=>{
  const L=[{id:'l',name:'النت',price:520,period:30,next:'2026-09-18',since:'2026-08-01',log:[{t:'set',bal:20,d:'2026-09-01'}]}];
  const x=mk({lines:L,txns:[TXN('s',{kind:'income',amount:9000,salary:true,cat:undefined,account:'cib',note:'مرتب',date:'2026-09-08'})]});
  x.run("app.go('home');alertsOpen=true;render()");
  t('«باقة النت بتتجدد بعد يومين»', /باقة النت بتتجدد بعد يومين/.test(x.tx()), (x.tx().match(/باقة النت.{0,40}/)||[''])[0]);
  const b=x.run('JSON.stringify(D.donSkip||0)');x.run('app.donSkip()');t('«شفتها» في التبرع بترجع', x.run('lastUndo?1:0')===1);
  x.run('app.undoLast()');t('ورجعت', x.run('JSON.stringify(D.donSkip||0)')===b);
  x.run('lastUndo=null;D.lastBackup=today();save();');x.run("app.lineGo&&app.go('home')");
  x.run("lastUndo=null;app.nameNo('جبنة','جبنه')");t('«لأ» على اسمين بترجع', x.run('lastUndo?1:0')===1&&x.run("(D.nameNo||[]).length")===1);
  x.run('app.undoLast()');t('والاسمين رجعوا', x.run("(D.nameNo||[]).length")===0);
});
block('صنف راح للمكتب والتعديل مفتوح',()=>{
  const x=mk({txns:[TXN('r',{amount:100,account:'cib',merchant:'محل',place:'محل',note:'محل',items:[{name:'جبنة',amount:50,cat:'gro'},{name:'لبن',amount:30,cat:'gro'},{name:'عيش',amount:20,cat:'gro'}]})]});
  x.run("eTxn={id:'r',amount:'100',date:'2026-09-14',account:'cib',place:'محل',cat:'gro',note:'كلام جديد',from:'',ocat:'',icat:'',itemNames:{2:'عيش بلدي'},itemCats:{1:'med'}};render();app.eItemOffice('r',0)");
  t('الفورم لسه مفتوح باللي اتكتب', x.run('eTxn&&eTxn.note')==='كلام جديد'&&x.run('eTxn.amount')==='50', x.run('eTxn&&eTxn.amount'));
  t('والاسم المكتوب ماشي مع صنفه', JSON.stringify(x.J('eTxn&&[eTxn.itemNames,eTxn.itemCats]'))==='[{"1":"عيش بلدي"},{"0":"med"}]', JSON.stringify(x.J('eTxn&&[eTxn.itemNames,eTxn.itemCats]')));
  x.run("app.saveTxnEdit('r')");const r=x.J("D.txns.find(y=>y.id==='r')");
  t('والحفظ بيحطه على الصنف الصح', r&&r.amount===50&&r.items.map(i=>i.name+i.cat).join()==='لبنmed,عيش بلديgro', JSON.stringify(r&&r.items));
});
block('أزرار التاريخ',()=>{
  const O={owed:[{id:'o',who:'رامز',amount:100,date:'2026-09-05',cat:'other',lent:true}],txns:[TXN('d',{kind:'settle',dir:'in',amount:70,cat:undefined,debt:true,from:'فادي',date:'2026-09-05'})]};
  let x=mk(O);x.run("app.go('home');alertsOpen=true;owedOpen=true;debtOpen=true;app.startOwedGet('g_رامز');app.setOwedAcct('cash')");
  t('«استلمت»: بادئ النهارده', x.run('owedDate')==='2026-09-16'&&/app\.setOwedDate/.test(x.V()));
  x.run("app.setOwedDate('2026-09-10');app.confirmOwedGet('g_رامز')");t('واتسجلت بيومها', x.J("D.txns.filter(y=>/تحصيل/.test(y.note||'')).map(y=>y.date)").join()==='2026-09-10'&&x.run('D.owed[0].gotOn')==='2026-09-10');
  x.run("app.startDebtPay('d_فادي');app.setDebtAcct('cash');app.setDebtDate('2026-09-17')");
  t('«سددت»: بكرة بيقفل', /لسه ماجاش/.test(x.pay('confirmDebtPay')||''));
  const n=x.J('D.txns.length');x.run("app.confirmDebtPay('d_فادي')");t('ومابيتسجلش', x.J('D.txns.length')===n);
  x.run("app.setDebtDate('2026-09-12');app.confirmDebtPay('d_فادي')");t('وبيوم فات بيتسجل بيه', x.J("D.txns.filter(y=>y.debtPay).map(y=>y.date)").join()==='2026-09-12');
  x.run("app.startDebtPay('d_فادي')");x.run("debtFor=null;app.startOwedGet('g_x')");t('الفتح من جديد: النهارده', x.run('owedDate')==='2026-09-16');
  /* المكتب: فلوسك في العهدة والرسوم، وفترة متقفلة */
  x=mk({lastClose:'2026-09-10',closings:[{id:'k',from:'2026-08-01',to:'2026-09-10',mode:'carry'}],floatLoans:[{id:'f',dir:'back',amount:200,date:'2026-09-12',note:'x'}],ofees:[{id:'z',type:'add',amount:300,date:'2026-09-12'}]});
  x.run("book='office';tab='home';alertsOpen=true;app.goLoans();flPay.bfrom='ocash';flPay.bto='cash';document.getElementById('loanin').value='200';app.flDate('2026-09-08')");
  t('«خدتها» جوه فترة متقفلة: مقفول وبيقول', /فترة متقفلة/.test(x.pay('settleLoan')||''), x.pay('settleLoan'));
  x.run("document.getElementById('loanin').value='200';app.settleLoan()");t('ومابتتسجلش', x.J('D.floatLoans.length')===1);
  x.run("app.flDate('2026-09-13');document.getElementById('loanin').value='200';app.settleLoan()");
  t('وبعد التقفيل بتتسجل بيومها', x.J("D.txns.map(y=>y.date)").every(d=>d==='2026-09-13')&&x.J('D.txns.length')===2&&x.run('loanNow()')==0, JSON.stringify(x.J("D.txns.map(y=>[y.date,y.amount])")));
  x.run("book='me';app.startOfee();app.setOfeeAcct('ocash');app.setOfeeTo('cash');app.setOfeeDate('2026-09-14');app.takeOfee()");
  t('الرسوم: السطرين والقيد بنفس اليوم', x.J("D.txns.filter(y=>/رسوم/.test(y.note||'')).map(y=>y.date).concat(D.ofees.filter(f=>f.type==='take').map(f=>f.date))").join()==='2026-09-14,2026-09-14,2026-09-14');
  x=mk({txns:[{id:'g',book:'office',kind:'expense',amount:3400,account:'ocash',date:'2026-09-12',item:'ورق',ocat:'c1',note:'ورق',_q:1}]});
  x.run("book='office';tab='home';alertsOpen=true;app.negOpen('ocash');app.setNegDate('2026-09-13');app.negSave('ocash')");
  t('«من فلوسي»: بيومها والحساب بقى صفر', x.B('office','ocash')===0&&x.B('me','cash')===4600&&x.J("D.txns.filter(y=>y.id!=='g').map(y=>y.date)").join()==='2026-09-13,2026-09-13');
});
block('وانت بتكتب',()=>{
  const x=mk();x.run("app.go('wallet');app.setWtab('ins');showIns=true;insDraft=insNew();Object.assign(insDraft,{src:'cash',total:'1000',monthly:'100',months:'12'});render()");
  t('الأقساط أكبر من المبلغ', /أكبر من المبلغ بـ ?200/.test(x.tx())&&/data-live="insgap"/.test(x.V()));
  t('السطور كلها ليها كلامها', x.J("Object.keys(LIVE)").length>=6&&(x.V().match(/data-live="(\w+)"/g)||[]).every(k=>x.run("typeof LIVE['"+k.slice(11,-1)+"']")==='function'));
  x.run("app.insSet('months','8')");t('وبيتغير مع الرقم', /فاضل.*200/.test(TX(x.run('LIVE.insgap()'))));
});
done();
