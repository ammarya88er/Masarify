/* الدفعة الأولى من ملاحظات المرحلة 2: تسجيل مكرر أو غلط، حاجة بتضيع، تنبيه بيختفي، المزامنة، والبرنامج في شباكين */
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), J=JSON.stringify;
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const mk=(o,now)=>{const x=boot(seed(o),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')'));
  x.btn=k=>{const b=x.doc.querySelectorAll('#view button.btn[onclick]').find(b=>b.getAttribute('onclick').indexOf('app.'+k+'(')===0);return b?{off:b.disabled,line:b.previousElementSibling?strip(b.previousElementSibling.innerHTML).trim():''}:null;};
  /* كتابة في خانة: زي المتصفح، حدث input بيوصل للصفحة */
  x.type=(id,v)=>{const e=x.doc.getElementById(id);e.value=v;e.tagName='INPUT';e.closest=()=>({});x.fire('input',{target:e});};return x;};
const entry=(k,acc)=>`app.go('add');app.setKind('expense');app.setAccount('${acc||'cash'}');app.setCat('eatout');draft.hasDisc=draft.owed=draft.fromFloat=draft.hasFee=false;draft.extra=false;app.dset('amount','${k}');`;
const rec="scan=Object.assign(scan0(),{stage:'review',items:[{name:'لبن',amount:100,cat:'dairy'},{name:'عيش',amount:50,cat:'bakery'}],merchant:'محل',date:'2026-09-24',account:'cash',extra:false,split:false,hasFee:false,fromFloat:false});";

(async()=>{
/* 1 */
{ const x=mk();x.run(rec+"book='me';tab='scan';app.saveReceipt();");const id=x.run("D.txns[0].id");
  x.run(`app.go('log');app.startTxnEdit({stopPropagation(){}},'${id}');`);t('الفاتورة اتفتحت للتعديل', x.run("!!editOp&&scan.stage==='review'"));
  x.run("app.setBook('office');app.setBook('me');app.go('add');");
  t('1: تغيير الدفتر وانت بتعدل فاتورة: التعديل بيتقفل ومفيش فاتورة مفتوحة تتسجل تاني', x.run("!editOp&&scan.stage==='idle'&&D.txns.length===1")&&x.B('me','cash')===4850); }
/* 2 */
{ const x=mk({floatLoans:[{id:'f1',dir:'take',amount:400,date:'2026-09-20',acct:'ocash'}],ofees:[{id:'o1',type:'pay',amount:300,date:'2026-09-20'}]});
  x.run("app.setBook('office');app.go('home');alertsOpen=true;app.goLoans();");
  t('2: خانة «رجّعت كام» بتبدأ على الكل', x.doc.getElementById('loanin').value==='400', x.doc.getElementById('loanin').value);
  x.type('loanin','100');x.run("app.flPaySet_to('ocash');");
  t('كتبت 100 واخترت الحساب: بتفضل 100', x.doc.getElementById('loanin').value==='100', x.doc.getElementById('loanin').value);
  x.run("app.settleLoan()");t('واتسجل 100 بس', x.run("loanNow()")===300, x.run("loanNow()"));
  x.run("app.setBook('me');app.go('home');alertsOpen=true;app.startOfee();app.setOfeeMode('part');");x.type('ofeein','50');
  x.run("app.setOfeeAcct('ocash');app.setOfeeTo('cash');");x.run("app.takeOfee()");t('الرسوم: كتبت 50 واخترت الحساب، اتسجل 50', x.run("ofeeBalance()")===250, x.run("ofeeBalance()"));
  /* نفس الخانة في فورم تاني مابتاخدش اللي اتكتب في الأول */
  x.run("app.startOfee();app.setOfeeMode('part');");t('فورم جديد بيبدأ على رقمه', x.doc.getElementById('ofeein').value==='250', x.doc.getElementById('ofeein').value); }
{ const x=mk({arrPend:[{id:'a1',amount:9,acct:'card',date:'2026-09-20',note:'س'},{id:'a2',amount:9,acct:'card',date:'2026-09-21',note:'ص'}]});
  x.run("app.go('home');alertsOpen=true;app.startFeeFix('arr|a1');");x.type('feein','12');x.run("app.setFeeDate('2026-09-24');");
  t('التدبير: كتبت 12 وغيّرت التاريخ، بتفضل 12', x.doc.getElementById('feein').value==='12', x.doc.getElementById('feein').value);
  x.run("app.startFeeFix('arr|a2');");t('فتحت تدبير تاني: على رقمه هو', x.doc.getElementById('feein').value==='9', x.doc.getElementById('feein').value); }
/* 3 */
{ const x=mk({txns:[{id:'e',book:'me',kind:'expense',amount:1300,account:'card',cat:'eatout',date:'2026-09-24'}]});
  x.run("app.go('wallet');app.setWtab('accounts');app.startPayCard('card');app.setPayCardFrom('cib');app.payCardMode('part');");
  t('3: «مبلغ تاني» بيبدأ على اللي عليك', x.run("payCard.amount")==='1300'&&x.btn('doPayCard').off===false, x.run("payCard.amount"));
  x.run("app.payCardSet('amount','');");t('مسحت الرقم: «احفظ» مقفول وانت بتكتب', x.doc.getElementById('paycsave').disabled===true);
  x.run("render();");t('وبعد الرسم', x.btn('doPayCard').off===true);x.run("app.doPayCard('card',1300);");t('ومفيش سداد اتسجل', x.run("D.txns.length")===1);
  x.run("app.payCardSet('amount','200');");t('كتبت 200: بيفتح', x.doc.getElementById('paycsave').disabled===false);
  x.run("app.doPayCard('card',1300);");t('واتسجل 200', x.run("D.txns[0].amount")===200); }
/* 4 */
{ const x=mk({accounts:seed().accounts.concat([{id:'iv',name:'منصة',atype:'invest',scope:'me',opening:700,openingOffice:0,invStart:'2026-09-01',revEvery:7,secured:[]},
    {id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'iv',opening:5000,openingOffice:0,saveFreq:'day',saveStart:'2026-09-01',saveRates:[{from:'2026-09-01',rate:0}],saveRate:0,secured:[]}])});
  x.run("app.invRevGo('iv');");t('4: المراجعة مفتوحة من غير ما تلمس حاجة', x.btn('invSave').off===false);
  const n0=x.run("D.txns.length");
  x.run("app.invSet('cash','');");x.type('rvcash','');t('مسحت الرصيد: مقفول والسطر بيقول ليه', x.btn('invSave').off===true&&x.btn('invSave').line==='فيه خانة فاضية — اكتب رقمها', J(x.btn('invSave')));
  x.run("app.invSave();");t('ومفيش «تظبيط رصيد»', x.run("D.txns.length")===n0&&x.B('me','iv')===700);
  x.run("app.invSet('cash','700');app.invSet('v_fd','');app.invSave();");t('ولا نقطة مراجعة بصفر للصندوق', !x.J("(D.accounts.find(a=>a.id==='fd').revPts||[])").some(p=>p.v===0)&&x.run("!!invF"));
  x.run("app.invSet('v_fd','5100');app.invSet('cash','0');render();");t('الصفر المكتوب رقم سليم', x.btn('invSave').off===false);x.run("app.invSave();");t('واتسجل', x.B('me','iv')===0, x.B('me','iv')); }
/* 5 */
{ const x=mk();x.run("app.go('wallet');app.setWtab('accounts');app.editAccount('cash');");
  t('5: ظبّط الرصيد مفتوح والرقم موجود', x.btn('setBalance').off===false);x.type('balin','');t('خانة فاضية: مقفول', x.btn('setBalance').off===true);
  x.run("app.setBalance('cash');");t('والرصيد زي ما هو', x.B('me','cash')===5000);x.type('balin','0');t('صفر مكتوب: مفتوح', x.btn('setBalance').off===false);
  x.run("app.setBook('office');app.go('wallet');app.editAccount('ocash');");x.type('obalin','');x.run("app.setOfficeBalance('ocash');");t('والمكتب كمان', x.btn('setOfficeBalance').off===true&&x.B('office','ocash')===3000); }
/* 6 */
{ const x=mk(), tap=(dt,px)=>{x.now=(x.now||NOW)+dt;x.setNow(x.now);let stop=false;x.fire('click',{detail:1,clientX:100+(px||0),clientY:200,preventDefault(){},stopPropagation(){stop=true;}});return stop;};
  t('6: أول دوسة بتعدي', tap(1000)===false);x.run("save();");t('دوسة تانية في نفس المكان بعد ما الأولى سجّلت: مابتتحسبش', tap(200)===true);t('والتالتة كمان', tap(100)===true);
  t('بعد نص ثانية: بتتحسب', tap(600)===false);t('الأولى ماسجّلتش حاجة: التانية بتتحسب', tap(100)===false);x.run("save();");t('زرار في مكان تاني: بيتحسب', tap(100,80)===false); }
/* 7 */
{ const x=mk({ofees:[{id:'o1',type:'pay',amount:300,date:'2026-09-20'}],floatLoans:[{id:'f1',dir:'back',amount:400,date:'2026-09-20',acct:'ocash'}]});
  x.run("app.go('home');alertsOpen=true;app.startOfee();app.setOfeeMode('part');app.setOfeeAcct('ocash');app.setOfeeTo('cash');");x.type('ofeein','900');
  t('7: رسوم أكتر من اللي ليك: مقفول والسطر بيقول ليك كام', x.btn('takeOfee').off===true&&x.btn('takeOfee').line==='الرسوم اللي ليك 300 بس', J(x.btn('takeOfee')));
  x.run("app.takeOfee();");t('ومابتتسجلش', x.run("ofeeBalance()")===300);x.type('ofeein','300');t('300 بالظبط: مفتوح', x.btn('takeOfee').off===false&&x.btn('takeOfee').line==='');
  x.run("app.cancelOfee();app.setBook('office');app.go('home');alertsOpen=true;app.goLoans();");x.type('loanin','900');
  t('«خدتها» أكتر من اللي ليك: مقفول بسطره', x.btn('settleLoan').off===true&&x.btn('settleLoan').line==='العهدة عليها ليك 400 بس', J(x.btn('settleLoan')));
  x.run("app.settleLoan();");t('ومابيتسجلش 400 من وراك', x.run("loanNow()")===-400);x.type('loanin','');t('فاضية: مقفول', x.btn('settleLoan').off===true); }
/* 8 */
{ const x=mk();x.run("app.go('add');app.setKind('transfer');draft.swap=true;draft.sdir='take';draft.sOff='ocash';draft.sMy='cash';draft.amount='100';draft.date='2026-09-20';render();app.saveEntry();app.go('add');app.setKind('expense');");
  t('8: بعد مبادلة بتاريخ قديم، «+» بيبدأ على النهارده', x.run("D.txns.length>0&&draft.date")==='2026-09-25', x.run("draft.date")); }
/* 9 و13: قراية الفاتورة */
{ const mkR=o=>{const x=mk(o);x.run("globalThis.__q=[];readReceiptAll=()=>new Promise((ok,no)=>{__q.push({ok,no});});shrinkAll=async f=>f;shrinkKeep=async f=>f.name;");
    x.tick=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};x.pick=async n=>{x.run(`app.pickFile({files:[{name:'${n}'}],value:''});`);await x.tick();};
    x.reply=async(i,nm)=>{x.run(`__q[${i}].ok({merchant:'م',date:null,total:10,items:[{name:'${nm}',amount:10,cat:'dairy'}]});`);await x.tick();};return x;};
  { const x=mkR();x.run(rec+"tab='scan';app.saveReceipt();app.go('add');");const id=x.run("D.txns[0].id");await x.pick('a');x.run(`app.go('log');app.startTxnEdit({stopPropagation(){}},'${id}');`);await x.reply(0,'جديد');
    t('9أ: الرد مادخلش على الفاتورة اللي بتتعدل', x.J("scan.items.map(i=>i.name)").join()==='لبن,عيش'&&x.run("!!editOp"), J(x.J("scan.items.map(i=>i.name)")));
    x.run("app.cancelEditOp();");t('وبعد ما تقفل التعديل الفاتورة الجديدة موجودة', x.J("scan.items.map(i=>i.name)").join()==='جديد'&&x.run("scan.stage")==='review'); }
  { const x=mkR();x.run(rec+"tab='scan';app.saveReceipt();");const id=x.run("D.txns[0].id");x.run(rec+"tab='scan';render();app.addPhoto({files:[{name:'b'}],value:''});");await x.tick();
    x.run(`app.go('log');app.startTxnEdit({stopPropagation(){}},'${id}');`);await x.reply(0,'باقي');t('9ب: «صوّر الباقي» مادخلش على فاتورة تانية', x.J("scan.items.map(i=>i.name)").join()==='لبن,عيش');
    x.run("app.go('home');app.go('add');");t('وراح لفاتورته', x.J("scan.items.map(i=>i.name)").join()==='لبن,عيش,باقي'&&x.run("tab")==='scan', J(x.J("scan.items.map(i=>i.name)"))); }
  { const x=mkR();x.run("app.go('add');");await x.pick('a');x.run("app.setBook('office');app.go('add');");await x.reply(0,'لبن');
    t('9ج: غيّرت الدفتر وهي بتتقرا: مابتتفتحش في المكتب', x.run("tab")==='add'&&x.run("book")==='office'&&x.V().indexOf('ارجعلها')>-1&&x.V().indexOf('«فلوسي»')>-1);
    x.run("app.scanGo();");t('«ارجعلها» بيرجّعك لدفترها', x.run("book")==='me'&&x.run("tab")==='scan'&&x.V().indexOf('class="receipt"')>-1); }
  { const x=mkR();x.run("app.go('add');");await x.pick('a');x.run("app.cancelScan();");await x.pick('b');await x.reply(1,'التانية');await x.reply(0,'الأولى');
    t('9د: رد الصورة القديمة مابيبدّلش الجديدة', x.J("scan.items.map(i=>i.name)").join()==='التانية', J(x.J("scan.items.map(i=>i.name)"))); }
  { const x=mkR();x.run(rec+"tab='scan';app.saveReceipt();app.go('add');");const id=x.run("D.txns[0].id");await x.pick('a');x.run(`app.go('log');app.startTxnEdit({stopPropagation(){}},'${id}');`);
    x.run("app.addPhoto({files:[{name:'b'}],value:''});");await x.tick();t('«صوّر الباقي» والأولى لسه بتتقرا: بيقولك تستنى', x.run("__q.length")===1&&x.run("_lastToast")==='فيه فاتورة لسه بتتقرا');
    await x.reply(0,'الأولى');x.run("app.cancelEditOp();");t('والأولى بتوصل عادي', x.run("scan.stage")==='review'&&x.J("scan.items.map(i=>i.name)").join()==='الأولى'); }
  { const x=mkR();x.run(rec+"tab='scan';app.saveReceipt();");const id=x.run("D.txns[0].id");x.run(rec+"scan.bk='me';scan.items[0].name='مركونة';tab='scan';render();app.go('log');app.startTxnEdit({stopPropagation(){}},'"+id+"');tab='scan';render();app.setBook('office');");
    t('فاتورة مركونة ورا تعديل: مابتتنقلش للمكتب لما تغيّر الدفتر', x.run("scan.bk")==='me'&&x.run("scan.items[0].name")==='مركونة'&&x.run("tab")!=='scan', x.run("scan.bk+tab")); }
  { const x=mkR();x.run("app.go('add');");await x.pick('a');t('13: شاشة القراية فيها «إلغاء»', x.V().indexOf('app.cancelScan()')>-1&&x.V().indexOf('class="spin"')>-1);
    x.run("app.cancelScan();");await x.reply(0,'لبن');t('9هـ: لغيتها: مابترجعش لوحدها', x.run("scan.stage")==='idle'&&x.run("tab")!=='x'); }
  { const x=mkR();x.run("app.go('add');");await x.pick('a');x.run("__q[0].no(aiErr('slow','slow'));");await x.tick();t('القراية وقفت: السبب مكتوب وتقدر تبدأ تاني', x.run("scan.stage")==='idle'&&!!x.run("scan.err")&&x.V().indexOf('class="snap"')>-1); }
  { const x=mkR();x.run(rec+"tab='scan';app.saveReceipt();");const id=x.run("D.txns[0].id");x.run(`app.go('log');app.startTxnEdit({stopPropagation(){}},'${id}');`);
    x.fire('paste',{preventDefault(){},clipboardData:{items:[{type:'image/png',getAsFile:()=>({name:'a'})}]}});t('9و: لصق صورة وانت بتعدل: التعديل زي ما هو', x.run("!!editOp&&scan.items.length===2&&_lastToast")==='خلّص التعديل الأول'); }
  t('13: قراية الفاتورة ورسالة البنك ليهم وقت محدد', /RC_MAXTOK,AI_MS\)/.test(require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8'))); }
/* 10 (الجزء الواضح) */
{ const x=mk({txns:[{id:'z',book:'me',kind:'expense',amount:40,account:'cash',cat:'eatout',date:'2026-09-20'}]});
  x.run(entry('77')+"app.go('log');app.startTxnEdit({stopPropagation(){}},'z');");t('التعديل مفتوح', x.run("!!editOp&&draft.amount")==='40');x.run("app.cancelEditOp();app.go('add');");
  t('10: اللي كنت بتكتبه رجع بعد ما قفلت التعديل', x.run("draft.amount")==='77', x.run("draft.amount"));
  x.run("app.go('log');app.startTxnEdit({stopPropagation(){}},'z');app.dset('amount','45');app.saveEntry();app.go('add');");t('وبعد حفظ التعديل كمان', x.run("draft.amount")==='77'&&x.run("D.txns.length===1&&D.txns[0].amount")===45);
  x.run("app.donGo();");t('«اتبرعت»: فورم جديد', x.run("draft.cat+draft.amount")==='donation');x.run("app.go('home');app.go('add');");t('سبتها فاضية: اللي كنت بتكتبه رجع', x.run("draft.amount")==='77');
  x.run("app.donGo();app.setAccount('cash');draft.hasDisc=draft.owed=draft.fromFloat=draft.hasFee=false;draft.extra=false;app.dset('amount','10');app.saveEntry();");t('حفظت التبرع: رجع برضو', x.run("draft.amount")==='77'&&x.run("D.txns.some(t=>t.cat==='donation'&&t.amount===10)"));
  x.run(rec+"tab='scan';render();app.go('log');app.startTxnEdit({stopPropagation(){}},'z');app.cancelEditOp();");t('فاتورة بتتراجع: بتفضل بعد ما تفتح تعديل وتقفله', x.run("scan.stage==='review'&&scan.items.length")===2);
  x.run("app.go('home');app.go('add');app.cancelScan();app.undoLast();");t('التراجع بعد كده شغال', x.run("D.txns.some(t=>t.cat==='donation')")===false); }
/* 11 */
{ const x=mk({gams:[{id:'g',name:'ج',role:'in',amount:100,months:10,start:'2026-09',turn:3,payMode:'cash',day:5,members:[],col:{}}]});
  x.run("app.go('wallet');app.setWtab('gam');app.startGamEdit('g');app.startGamEdit('g');");t('11: «عدّل» وبعدها «إخفاء» في الجمعية', x.V().indexOf("app.startGamEdit('g')")>-1&&x.run("!showGam&&!gamEdit"));x.run("app.go('home');app.go('wallet');render();");t('والمحفظة بتفتح', x.run("tab")==='wallet'); }
/* 12 */
{ const T=[{id:'e',book:'me',kind:'expense',amount:1000,account:'card',cat:'eatout',date:'2026-09-10'},{id:'l',book:'me',kind:'expense',amount:300,account:'card',cat:'eatout',date:'2026-09-19'}];
  const at=(d,m,o)=>{const x=mk(Object.assign({txns:T.map(z=>Object.assign({},z))},o||{}),Date.UTC(2026,m||9,d,9));x.run("app.go('home');alertsOpen=true;render();");return strip(x.V());};
  t('12: يوم الميعاد: «النهارده آخر ميعاد»', at(15).includes('النهارده آخر ميعاد سداد')&&!at(15).includes('فات ميعاد'));
  t('بعده بيوم وبأربعة: لسه باين وبيقول فات من إمتى', at(16).includes('فات ميعاد سداد كارت المشتريات من يوم')&&at(19).includes('من 4 أيام')&&at(19).includes('فاضل 1,300'), at(19).slice(0,300));
  t('بعد الكشف الجديد: سطر واحد للكارت، والجديد مستني يتكتب', at(21).includes('فات ميعاد سداد')&&(at(21).match(/ميعاد سداد/g)||[]).length===1);
  const paid=(amt)=>T.concat([{id:'p',book:'me',kind:'transfer',amount:amt,account:'cib',to:'card',date:'2026-10-14'}]);
  t('اتسدد كله: مفيش سطر', !at(17,9,{txns:paid(1300)}).includes('فات ميعاد'));
  t('فاضل حتة: بيقول فاضل كام', at(17,9,{txns:paid(500)}).includes('فاضل 800'));
  t('فاضل بالظبط حركات آخر أيام (البنك لسه مانزّلهاش): مفيش سطر', !at(17,9,{txns:paid(1000)}).includes('فات ميعاد'));
  t('الكشف المكتوب بيكسب: اتسدد مبلغه', !at(17,9,{txns:paid(900),cardStmts:[{id:'s',acct:'card',key:'2026-09',amt:900,min:50,due:'2026-10-15'}]}).includes('فات ميعاد')); }
{ const x=mk();x.run("app.go('wallet');app.setWtab('accounts');app.editAccount('card');");x.type('balin','41000');x.run("app.setBalance('card');app.go('home');alertsOpen=true;render();");
  t('ظبّطت الكارت دلوقتي على إن عليه 1,000: مش «فات ميعاد» كشف قديم', x.B('me','card')===41000&&!x.V().includes('فات ميعاد سداد'));
  x.setNow(Date.UTC(2026,9,17,9));x.run("app.go('home');alertsOpen=true;render();");t('ولو ميعاد كشفه الجاي فات: بيبان', strip(x.V()).includes('فات ميعاد سداد كارت المشتريات من يومين')&&strip(x.V()).includes('فاضل 1,000')); }
{ const x=mk({txns:[{id:'e',book:'me',kind:'expense',amount:1000.4,account:'card',cat:'eatout',date:'2026-09-10'},{id:'p',book:'me',kind:'transfer',amount:1000,account:'cib',to:'card',date:'2026-10-14'}]},Date.UTC(2026,9,17,9));
  x.run("app.go('home');alertsOpen=true;render();");t('فاضل قروش بس: مفيش «فات ميعاد»', !x.V().includes('فات ميعاد سداد')); }
/* رسوم مستنية: خانة فاضية مابتمسحش التنبيه */
{ const x=mk({arrPend:[{id:'a1',amount:9,acct:'card',date:'2026-09-20',note:'س'}]});x.run("app.go('home');alertsOpen=true;app.startFeeFix('arr|a1');");x.type('feein','');
  t('تدبير فاضي: مقفول', x.btn('confirmArr').off===true);x.run("app.confirmArr('a1');");t('والتنبيه لسه موجود ومفيش «اتسجلت»', x.run("D.arrPend.length===1&&D.txns.length===0&&_lastToast")==='');
  x.type('feein','9');x.run("app.confirmArr('a1');");t('مكتوبة: بتتسجل', x.run("D.arrPend.length===0&&D.txns[0].amount")===9); }
{ const x=mk({ofees:[{id:'o1',type:'pay',amount:300,date:'2026-09-20'}]});x.run("app.go('home');alertsOpen=true;app.startOfee();app.setOfeeMode('part');");x.type('ofeein','900');
  t('أكتر من اللي ليك والحساب لسه ماتختارش: السبب باين برضو', x.btn('takeOfee').off===true&&x.btn('takeOfee').line==='الرسوم اللي ليك 300 بس', J(x.btn('takeOfee'))); }
/* 14 و15: المزامنة */
{ const F='/repos/u/r/contents/data/masarify-data.json';
  const srv=()=>{const S={files:{},n:0,fail:null,key:null,async fetch(u,o){o=o||{};const m=o.method||'GET',p=decodeURIComponent(String(u).replace('https://api.github.com',''));
      const R=(st,b)=>({ok:st<300,status:st,json:async()=>b,text:async()=>typeof b==='string'?b:J(b)}), tok=String((o.headers||{}).Authorization||'').split(' ').pop();
      if(S.key&&tok!==S.key)return R(401,{message:'Bad credentials'});if(S.fail)return R(S.fail,{message:'x'});
      if(p==='/repos/u/r')return R(200,{full_name:'u/r',permissions:{push:true}});const f=S.files[p];
      if(m==='GET')return f?R(200,{sha:f.sha,size:f.t.length,encoding:'base64',content:Buffer.from(f.t).toString('base64')}):R(404,{message:'nf'});
      if(m==='PUT'){const b=JSON.parse(o.body);if(f&&b.sha!==f.sha)return R(409,{message:'sha'});S.files[p]={sha:'s'+(++S.n),t:Buffer.from(b.content,'base64').toString()};return R(200,{content:{sha:S.files[p].sha}});}return R(200,{});}};return S;};
  const dev=(x,s,tok)=>{x.doc.__fetch=(u,o)=>s.fetch(u,o);x.run(`globalThis.fetch=(u,o)=>document.__fetch(u,o);ghToken='${tok||'t'}';ghRepo='u/r';autoHold=false;`);return x;};
  { const s=srv(),x=dev(mk({txns:[{id:'a',book:'me',kind:'expense',amount:10,account:'cash',cat:'eatout',date:'2026-09-20'}]}),s);await x.run("ghSync()");const good=s.files[F].t;
    for(const [n,b] of [['{}','{}'],['[]','[]'],['null','null'],['حركات null','{"accounts":[],"txns":null}'],['مقطوع',good.slice(0,200)],['صفحة','<html>']]){s.files[F]={sha:'q'+(++s.n),t:b};await x.run("ghSync()");
      t('15: ملف GitHub ('+n+'): بياناتك زي ما هي، والرسالة صح، والملف مااتكتبش فوقه', x.run("D.txns.length")===1&&/فيه مشكلة، وبياناتك على الموبايل زي ما هي/.test(x.run("ghState.msg"))&&s.files[F].t===b, x.run("ghState.msg")); }
    s.files[F]={sha:'ok'+(++s.n),t:good};await x.run("ghSync()");t('رجع سليم: بتزامن عادي', x.run("ghState.msg")===''&&x.run("D.txns.length")===1); }
  { const s=srv(),x=dev(mk(),s,'old');s.key='old';await x.run("ghSync()");s.key='new';await x.run("ghSync()");x.run("app.go('settings');setsOpen={data:1};setSub='data';render();");
    if(x.V().indexOf('ghkeyin')<0)x.run("setsOpen={};app.toggleSet('data');");if(x.V().indexOf('ghkeyin')<0)x.run("app.toggleSetSub('data');");
    t('14: المفتاح وقف: فيه خانة للمفتاح الجديد', x.V().indexOf('id="ghkeyin"')>-1&&x.V().indexOf('app.ghNewKey()')>-1);
    t('والزرار مقفول وهي فاضية', x.btn('ghNewKey').off===true);x.type('ghkeyin','bad');await x.run("ghNewKey()");t('مفتاح غلط: رسالة، والخانة لسه موجودة', /المفتاح غلط/.test(x.run("ghState.msg"))&&x.run("ghToken")==='old'&&x.V().indexOf('id="ghkeyin"')>-1);
    x.type('ghkeyin','new');await x.run("ghNewKey()");t('مفتاح سليم: اتحفظ وزامن، والخانة اختفت', x.run("ghToken")==='new'&&x.run("ghState.msg")===''&&x.V().indexOf('id="ghkeyin"')<0&&x.store['masarify:ghtoken']==='new'); }
  { const s=srv(),x=mk();x.doc.__fetch=(u,o)=>s.fetch(u,o);x.run("globalThis.fetch=(u,o)=>document.__fetch(u,o);");s.key='zz';x.doc.getElementById('ghtokin').value='bad';await x.run("ghConnect()");
    t('أول ربط بمفتاح غلط: الرسالة عن المفتاح نفسه', x.run("ghState.msg")==='المفتاح غلط أو وقف. راجع خطوات المفتاح.', x.run("ghState.msg")); }
/* شباكين */
  const two=()=>{const A=mk();const S=A.store;boot.lsHook=ls=>{ls.getItem=k=>k in S?S[k]:null;ls.setItem=(k,v)=>{S[k]=String(v);};ls.removeItem=k=>{delete S[k];};};
    const B=boot(null,NOW);B.J=c=>JSON.parse(B.run('JSON.stringify('+c+')'));B.type=(id,v)=>{const e=B.doc.getElementById(id);e.value=v;e.tagName='INPUT';e.closest=()=>({});B.fire('input',{target:e});};return {A,B,disk:()=>JSON.parse(S['masarify:v3']).txns.map(t=>t.amount).sort((a,b)=>a-b).join()};};
  const add=k=>entry(k)+"app.saveEntry();";
  { const {A,B,disk}=two();A.run(add(101));B.run(add(202));t('شباكين: كل واحد سجّل حاجة، الاتنين محفوظين', disk()==='101,202'&&B.B('me','cash')===5000-303, disk());
    B.run("app.undoLast();");t('تراجع في التاني: بتروح بتاعته بس', disk()==='101', disk());
    A.fire('storage',{key:'masarify:v3'},1);t('والأول شافها على طول', A.J("D.txns.map(t=>t.amount)").join()==='101');
    A.run("app.delTxn({stopPropagation(){}},D.txns[0].id);");if(A.run("D.txns.length"))A.run("app.delTxn({stopPropagation(){}},D.txns[0].id);");B.run(add(303));t('مسحت في شباك: مابترجعش من التاني', disk()==='303', disk()); }
  { const {A,B,disk}=two();A.run(add(101));B.run("save();");t('حفظ من غير دوسة (تسجيل تلقائي): مابيمسحش اللي في التاني', disk()==='101', disk());
    const id=A.run("D.txns[0].id");A.run(`app.go('log');app.startTxnEdit({stopPropagation(){}},'${id}');`);B.run(add(55));A.run("app.dset('amount','120');app.saveEntry();");t('تعديل في شباك وتسجيل في التاني: الاتنين بيتحفظوا', disk()==='55,120', disk()); }
  { const {A,B,disk}=two();A.run(add(100));const id=A.run("D.txns[0].id"), op=`app.go('log');app.startTxnEdit({stopPropagation(){}},'${id}');`;B.fire('storage',{key:'masarify:v3'},1);B.run(op);
    A.run(op+"app.dset('amount','200');app.saveEntry();");B.run("app.dset('note','س');app.saveEntry();");t('الحركة اتعدلت في شباك وهي مفتوحة في التاني: بيتقفل ويقولك، والمبلغ الجديد بيفضل', disk()==='200'&&!B.run("editOp")&&/اتعدلت من مكان تاني/.test(B.run("_lastToast")), disk()+B.run("_lastToast"));
    B.run(op);A.run(`app.delTxn({stopPropagation(){}},'${id}');`);if(A.run("D.txns.length"))A.run(`app.delTxn({stopPropagation(){}},'${id}');`);B.run("app.saveEntry();");t('اتمسحت هناك: مابترجعش', disk()===''&&/اتمسحت من مكان تاني/.test(B.run("_lastToast")), disk()); }
  { const {A,B}=two();B.run("app.go('wallet');app.setWtab('accounts');app.editAccount('cash');");A.run(add(100));B.type('balin','4800');B.run("app.setBalance('cash');");t('ظبّطت على 4,800 بعد ما شباك تاني صرف: الرصيد 4,800 بالظبط', B.B('me','cash')===4800, B.B('me','cash'));
    B.run("app.setBook('office');app.go('wallet');app.editAccount('ocash');");A.run("app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('ocash');app.oCat('c1');app.oSet('item','ورق');app.oSet('amount','100');draftO.extra=false;app.oSave();");
    B.type('obalin','2500');B.run("app.setOfficeBalance('ocash');");t('والمكتب كمان', A.B('office','ocash')===2900&&B.B('office','ocash')===2500, A.B('office','ocash')+' '+B.B('office','ocash')); }
  { const {A,B,disk}=two();A.run(add(101));B.run("globalThis.FileReader=function(){this.readAsText=()=>{this.result=JSON.stringify({accounts:[{id:'x'}],txns:[{id:'q',kind:'expense',account:'x',amount:1,book:'me'}],ops:5,subs:7});this.onload();};};globalThis.confirm=()=>true;app.importData({files:[{}],value:''});save();");
    t('ملف نسخة بايظ في شباك: اللي اتسجل في التاني بيفضل', disk()==='101', disk()); }
  { const {A,B,disk}=two(), s=srv();dev(A,s);dev(B,s);A.run(add(101));await A.run("ghSync()");B.run(add(202));await B.run("ghSync()");await A.run("ghSync()");
    const r=()=>JSON.parse(s.files[F].t).txns.map(t=>t.amount).sort((a,b)=>a-b).join();t('والمزامنة شغالة: اللي اتزامن من شباك مابيتمسحش من التاني ولا من GitHub', r()==='101,202'&&disk()==='101,202', r()+' / '+disk());
    A.run("D.txns=D.txns.filter(t=>t.amount!==101);save();");await A.run("ghSync()");await B.run("ghSync()");t('مسح في شباك واتزامن: بيفضل ممسوح', r()==='202'&&disk()==='202', r()); } }
done();
})().catch(e=>{console.log(' FAIL  '+e.stack);process.exitCode=1;});
