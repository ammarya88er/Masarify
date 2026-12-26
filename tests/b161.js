// قفل «احفظ» لو المبلغ أكبر من اللي في الحساب: كل زراير الدفع في الدفترين، والسطر اللي فوق الزرار، والتجربة في السر مابتغيّرش حاجة
const fs=require('fs'),path=require('path');
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}';
const H=fs.readFileSync(process.env.MASARIFY_HTML||path.join(__dirname,'../index.html'),'utf8'), SRC=H.slice(H.lastIndexOf('<script>')+8,H.lastIndexOf('</script>'));
/* كل متغير في البرنامج بيتغير (let برا الدوال)، من غير الفهارس المؤقتة */
const VARS=[];SRC.split('\n').forEach(l=>{if(!/^let /.test(l))return;let s=l.slice(4),d=0,q='',cur='',out=[];
  for(const c of s){if(q){if(c===q)q='';cur+=c;continue;}if(c==="'"||c==='"'||c==='`')q=c;if('([{'.includes(c))d++;if(')]}'.includes(c))d--;if(c===';'&&!d)break;if(c===','&&!d){out.push(cur);cur='';}else cur+=c;}
  out.push(cur);out.forEach(x=>{const m=x.match(/^\s*(\w+)/);if(m&&!/^_(pIx|lrC|nmIdx|plIdx)/.test(m[1])&&m[1]!=='dryRun')VARS.push(m[1]);});});
const SNAP='JSON.stringify(['+VARS.map(v=>`(typeof ${v}==='undefined'||${v}===undefined?null:${v})`).join(',')+'])';
const S=o=>seed(Object.assign({txns:[
    {id:'dl',book:'me',kind:'settle',dir:'in',debt:true,from:'سمير',amount:8000,account:'cib',date:'2026-09-01',note:'سلفة'}],
  accounts:[{id:'cash',name:'كاش',opening:5000,openingOffice:0,scope:'me',atype:'cash'},{id:'cib',name:'البنك',opening:2000,openingOffice:20000,scope:'both',atype:'bank'},
    {id:'card',name:'كارت المشتريات',opening:42000,limit:42000,credit:true,atype:'credit',stmtDay:20,graceDay:15,scope:'me',secured:[],insLast:'2026-09'},
    {id:'ocash',name:'كاش العهدة',opening:0,openingOffice:3000,scope:'office',atype:'cash'},{id:'iv',name:'منصة',atype:'invest',scope:'me',opening:700,revEvery:7,invStart:'2026-09-01',color:'#111'}],
  subs:[{id:'s1',name:'مجلة',amount:300,cur:'EGP',cycle:'monthly',next:'2026-09-25',account:'cash',payments:[]}],
  installments:[{id:'i1',name:'كنبة',total:6000,monthly:1000,months:6,paid:0,day:25,account:'cash',src:'office',payments:[],firstMonth:'2026-09',start:'2026-09'}],
  gams:[{id:'g1',name:'جمعية',amount:500,months:10,start:'2026-09',day:25,turn:8,account:'cash',paid:[]}],
  lines:[{id:'l1',name:'باقة',price:100,period:28,next:'2026-10-20',log:[{t:'set',bal:0,d:'2026-09-01'}]}],
  massets:[{id:'m1',name:'مكنة',value:1000,since:'2026-09-01'}],ofeeLimit:10},o||{}));
const mk=o=>{const x=boot(S(o),NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.run("globalThis.__a='';globalThis.alert=m=>{__a+=m;};");return x;};
/* open: بيفتح الفورم ويكتب مبلغ على قد الرصيد؛ big: بيخليه أكبر بشوية. why: السطر */
/* من غير نسخة اللي بيتكتب (masarify:draft): دي بتتغير مع الكتابة نفسها */
const ST=x=>JSON.stringify(Object.assign({},x.store,{'masarify:draft':undefined}));
const chk=(name,k,o)=>{const x=o.x||mk(o.seed);if(o.pre)x.run(o.pre);x.run(o.open);
  if(o.ok)x.run(o.ok);x.run('render()');const a=x.pay(k);if(o.ok)t(name+': على قد الرصيد مفتوح', a==='', a);
  const s0=x.run(SNAP), st=ST(x);x.run(o.big+';payLock()');const live=x.pay(k);x.run('render()');if(/app\.\w*[sS]et\w*\(/.test(o.big))t(name+': وهو بيكتب بيقفل', live===o.why, live);
  t(name+': أكبر من الرصيد مقفول', x.pay(k)===o.why, x.pay(k)+' / '+live);
  const s1=x.run(SNAP), st1=ST(x);x.run("payLock();payLock()");
  const s2=x.run(SNAP);if(s1!==s2){const A=JSON.parse(s1),B=JSON.parse(s2);t(name+': التجربة غيّرت '+VARS.filter((v,i)=>JSON.stringify(A[i])!==JSON.stringify(B[i])),false);}
  else t(name+': التجربة ماغيّرتش حاجة', ST(x)===st1&&st1===st);
  /* والقفل = الرفض: لو الحفظ اتنادى برضه بيترفض */
  const d0=x.run('JSON.stringify(Object.assign({},D,{_sv:0}))');x.run("__a=''");x.run(o.save);t(name+': والحفظ نفسه بيترفض', x.run('__a').includes(o.why)&&x.run('JSON.stringify(Object.assign({},D,{_sv:0}))')===d0, x.run('__a'));
  if(o.ok){x.run(o.ok);x.run('render()');t(name+': رجّعته على قد الرصيد فتح', x.pay(k)==='', x.pay(k));x.run("__a=''");x.run(o.save);t(name+': واتسجل', x.run('__a')===''&&x.run('JSON.stringify(Object.assign({},D,{_sv:0}))')!==d0, x.run('__a'));}
  return x;};
const cash='«كاش» فيه 5,000 بس.';
const entry="app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('eatout');YN_ENTRY.forEach(k=>{if(draft[k]===undefined)draft[k]=false;});draft.extra=false;render();";
chk('مصروف','saveEntry',{open:entry,ok:"app.dset('amount','5000')",big:"app.dset('amount','5000.5')",save:"app['saveEntry']()",why:cash});
chk('مصروف كارت','saveEntry',{open:entry+"app.setAccount('card');",ok:"app.dset('amount','42000')",big:"app.dset('amount','46201')",save:"app['saveEntry']()",why:'«كارت المشتريات» المتاح فيه 42,000، ومسموح تعدّي الحد بـ4,200 بس.'});
chk('تحويل','saveEntry',{open:"app.go('add');app.setKind('transfer');app.setAccount('cash');app.setTo('cib');draft.swap=false;draft.svFee=false;draft.hasFee=false;",ok:"app.dset('amount','5000')",big:"app.dset('amount','5001')",save:"app['saveEntry']()",why:cash});
chk('جزء من حساب تاني','saveEntry',{open:entry+"draft.extra=true;app.setAccount('cib');draft.hasFee=false;app.xtra('part');app.partAcc('entry','cash');app.dset('amount','9000');",ok:"app.partSetAmt('entry','5000')",big:"app.partSetAmt('entry','5001')",save:"app['saveEntry']()",why:cash});
{ const x=mk();x.run(entry+"app.dset('amount','4000');render();app['saveEntry']();app.go('log');");const id=x.J("D.txns.find(t=>t.amount===4000).id");
  chk('تعديل مصروف','saveEntry',{x,open:`app.startTxnEdit(${E},'${id}');`,ok:"app.dset('amount','4500')",big:"app.dset('amount','6000')",save:"app['saveEntry']()",why:'كده «كاش» هيبقى بالسالب (1,000).'}); }
{ const x=mk({txns:[{id:'old',book:'me',kind:'expense',amount:4000,cat:'other',account:'cash',date:'2026-09-20',note:'كرسي'}]});x.run("app.go('log');openTxn='old';eTxn=null;");
  x.run(`app.startTxnEdit(${E},'old')`);x.run("if(editOp){app.cancelEditOp();}eTxn={id:'old',amount:'4000',date:'2026-09-20',note:'كرسي',account:'cash',cat:'other',place:''};tab='log';openTxn='old';");
  chk('التعديل الصغير','saveTxnEdit',{x,open:"render()",ok:"app.eTxnSet('amount','5000');payLock()",big:"app.eTxnSet('amount','5500');payLock()",save:"app.saveTxnEdit('old')",why:'كده «كاش» هيبقى بالسالب (500).'}); }
chk('فاتورة','saveReceipt',{open:"app.go('scan');app.manualBill();Object.assign(scan,{account:'cash',merchant:'محل',hasFee:false,extra:false,split:false,fromFloat:false,imgs:['data:image/png;base64,AAAA']});",ok:"scan.items=[{name:'شاي',amount:5000,cat:'other'}]",big:"scan.items=[{name:'شاي',amount:5000,cat:'other'},{name:'بن',amount:3,cat:'other'}];",save:"app['saveReceipt']()",why:cash});
chk('اشتراك','confirmPaySub',{seed:{subs:[{id:'s1',name:'مجلة',amount:5000,cur:'EGP',cycle:'monthly',next:'2026-09-25',account:'cash',payments:[]}]},open:"app.paySub('s1')",ok:"D.subs[0].amount=5000",big:"D.subs[0].amount=5200",save:"app.confirmPaySub('s1')",why:cash});
{ /* السحبة الزيادة: المبلغ بيتقري من الخانة نفسها */
  const x=mk();x.run("app.go('wallet');wtab='subs';app.startRepeat('s1')");const f=v=>{x.doc.getElementById('repamt').value=v;x.run('payLock()');};f('5000');t('سحبة زيادة: مفتوح', x.pay('addRepeat')==='', x.pay('addRepeat'));f('5001');t('سحبة زيادة: مقفول', x.pay('addRepeat')===cash, x.pay('addRepeat'));f('10');t('سحبة زيادة: فتح تاني', x.pay('addRepeat')===''); }
chk('ترقية اشتراك','doUpgrade',{seed:{subs:[{id:'s1',name:'مجلة',amount:300,cur:'EGP',cycle:'monthly',next:'2026-10-25',account:'cash',payments:[]}]},open:"app.go('wallet');wtab='subs';app.startUpgrade('s1')",ok:"upDraft.refund='';app.upSet('amount','5000')",big:"upDraft.refund='';app.upSet('amount','5100')",save:"app.doUpgrade('s1')",why:cash});
chk('قسط','confirmPay',{pre:entry+"app.dset('amount','4500');render();app['saveEntry']();",open:"app.startPay('i1')",big:"payDate=today()",save:"app.confirmPay('i1')",why:'«كاش» فيه 500 بس.'});
chk('سداد دين','confirmDebtPay',{open:"app.go('home');app.startDebtPay('d_سمير');app.setDebtAcct('cash');",ok:"app.setDebtAmt('d_سمير','5000')",big:"app.setDebtAmt('d_سمير','5001')",save:"app.confirmDebtPay('d_سمير')",why:cash});
{ const x=mk({txns:[{id:'dl',book:'me',kind:'settle',dir:'in',debt:true,from:"O'Neil",amount:8000,account:'cib',date:'2026-09-01',note:'سلفة'}]});x.run("app.go('home')");const g=x.J("'d_'+peopleLedger()[0].who");x.run(`app.startDebtPay(${JSON.stringify(g)});app.setDebtAcct('cash');app.setDebtAmt(${JSON.stringify(g)},'7000');render()`);t('اسم فيه علامة \' بيتقري صح', x.pay('confirmDebtPay')===cash, x.pay('confirmDebtPay')); }
chk('جمعية','gamDo',{open:"app.go('wallet');wtab='gams';app.gamStart('g1','pay');app.gamActAcc('cash')",ok:"app.gamActSet('amount','5000')",big:"app.gamActSet('amount','5001')",save:"app.gamDo()",why:cash});
chk('شحن باقة','lineCharge',{open:"app.go('wallet');wtab='subs';app.lineOpen('l1','charge');app.lineAcct('cash')",ok:"app.lineSet('paid','5000')",big:"app.lineSet('paid','5001')",save:"app.lineCharge('l1')",why:cash});
chk('سداد الكارت','doPayCard',{pre:entry+"app.setAccount('card');app.dset('amount','12000');render();app['saveEntry']();",open:"app.payCardGo('card');app.payCardMode('part');app.setPayCardFrom('cib')",ok:"app.payCardSet('amount','10000')",big:"app.payCardSet('amount','10001')",save:"app.doPayCard('card',12000)",why:'«البنك» فيه 10,000 بس.'});
chk('شهادة','addCert',{open:"app.go('assets');atab='certs';showCert=true;Object.assign(certDraft,{monthly:'10',day:'5',start:today(),end:'2029-09-25',account:'cib',bank:'cib',ded:true,fee:''});render()",ok:"app.certSet('amount','10000')",big:"app.certSet('amount','11000')",save:"app.addCert()",why:'«البنك» فيه 10,000 بس.'});
chk('قسط جديد على الكارت','addIns',{open:"app.go('wallet');wtab='ins';showIns=true;Object.assign(insDraft,{name:'كنبة',src:'card',cat:'home',buyDate:'2026-09-25',months:'10'});",ok:"Object.assign(insDraft,{total:'42000',monthly:'4200'})",big:"Object.assign(insDraft,{total:'50000',monthly:'5000'})",save:"app.addIns()",why:'«كارت المشتريات» المتاح فيه 42,000، ومسموح تعدّي الحد بـ4,200 بس.'});
chk('تحويل للاستثمار','invSave',{open:"app.go('assets');atab='inv';app.invGo('iv','in');app.invPick('acc','cash');if(invF.all===undefined)invF.all='part';",ok:"app.invSet('amt','5000')",big:"app.invSet('amt','5001')",save:"app.invSave()",why:cash});
chk('شرا أصل','masSave',{open:"app.go('assets');app.masNew();masF={name:'خزنة',value:'100',paid:true,acc:'cash',date:today(),amt:'1'};",ok:"masF.amt='5000'",big:"masF.amt='5001'",save:"app.masSave()",why:cash});
chk('مصاريف أصل','masDo',{open:"app.go('assets');atab='mas:m1';masAct='exp';masX={date:today(),from:'inc',acc:'cash',amt:'1'};",ok:"app.masXSet('amt','5000')",big:"app.masXSet('amt','5001')",save:"app.masDo()",why:cash});
/* المكتب */
const oc='«كاش العهدة» فيه 3,000 بس.';
const off="app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('ocash');app.oCat('c1');app.oSet('item','ورق');draftO.hasFee=false;draftO.extra=false;";
chk('مصروف مكتب','oSave',{open:off,ok:"app.oSet('amount','3000')",big:"app.oSet('amount','3001')",save:"app['oSave']()",why:oc});
chk('مكتب وجزء من فلوسك','oSave',{open:off+"app.oSet('amount','4000');draftO.extra=true;app.oMine(true);app.oMineAll('part');draftO.mineFrom='cash';",ok:"app.oSet('mineAmt','1000')",big:"app.oSet('mineAmt','900')",save:"app['oSave']()",why:oc});
chk('اديت عهدة لحد','hdGiveSave',{open:"app.setBook('office');app.go('home');hdFor='new';hdMode='give';hdD={date:today(),acc:'ocash',who:'زيزو',lines:[]};",ok:"app.hdSet('amt','3000')",big:"app.hdSet('amt','3001')",save:"app.hdGiveSave()",why:oc});
const held="app.setBook('office');app.go('add');hdD={date:today(),acc:'ocash',who:'زيزو',amt:'1000',lines:[]};hdMode='give';app.hdGiveSave();app.go('home');alertsOpen=true;globalThis.__h=D.holders[0].id;app.hdOpen(__h,'settle');";
chk('صفّي وصرف زيادة','hdSettleSave',{open:held+"hdD.acc='ocash';hdD.payNow=true;hdD.fee=false;hdD.lines=[{item:'حبر',ocat:'c1',amount:'1'}];",ok:"hdD.lines[0].amount='3000'",big:"hdD.lines[0].amount='3500'",save:"app.hdSettleSave(__h)",why:'«كاش العهدة» فيه 2,000 بس.'});
chk('ادفع له','hdPaySave',{open:held+"hdD.payNow=false;hdD.lines=[{item:'حبر',ocat:'c1',amount:'5000'}];app.hdSettleSave(__h);alertsOpen=true;app.hdOpen(__h,'pay');app.hdAcc('ocash');hdD.fee=false;",ok:"app.hdSet('amt','2000')",big:"app.hdSet('amt','2001')",save:"app.hdPaySave(__h)",why:'«كاش العهدة» فيه 2,000 بس.'});
{ const pre="app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),{kind:'expense',item:'ورق',ocat:'c1',amount:'4000',account:'card',cardFrom:'later',date:'2026-09-24',extra:false});draftO.ocatPicked=true;app.oSave();app.go('home');alertsOpen=true;";
  const x=mk();x.run(pre+"app.goLoans()");const f=v=>{x.doc.getElementById('loanin').value=v;x.run('payLock()');};f('3000');t('خدتها: على قد كاش المكتب مفتوح', x.pay('settleLoan')==='', x.pay('settleLoan'));f('4000');t('خدتها: أكبر مقفول', x.pay('settleLoan')===oc, x.pay('settleLoan'));
  const y=mk({accounts:S().accounts.map(a=>a.id==='cib'?Object.assign({},a,{openingOffice:0}):a)});y.run(pre+"app.goClose();closeOpen=true;app.setCloseMode('carry');app.closePeriod();app.go('home');alertsOpen=true;app.clOpen('cl',D.closings[0].id)");t('خدتها من التقفيل: مقفول', y.pay('clTake')===oc, y.pay('clTake')); }
{ const x=mk({ofees:[{id:'f1',amount:3500,date:'2026-09-20',note:'عمولة'}]});x.run("app.setBook('office');app.go('home');alertsOpen=true;app.startOfee();app.setOfeeAcct('ocash');app.setOfeeTo('cash')");if(x.pay('takeOfee')===null)x.run("app.setBook('me');app.go('home');alertsOpen=true;ofeeFor=true;ofeeAcct='ocash';ofeeTo='cash';render()");t('أخدت الرسوم: مقفول', x.pay('takeOfee')===oc, x.pay('takeOfee')); }
{ const x=mk({txns:[{id:'n1',book:'office',kind:'expense',amount:9000,account:'ocash',date:'2026-09-20',item:'ورق',note:'ورق',ocat:'c1'}]});x.run("app.setBook('office');app.go('home');alertsOpen=true;app.negOpen('ocash');render()");t('«من فلوسي» والكاش مايكفيش: مقفول', x.pay('negSave')===cash, x.pay('negSave')); }
{ const x=mk({accounts:S().accounts.map(a=>a.id==='cib'?Object.assign({},a,{opening:2900}):a),txns:[]});x.run(""+off.replace(/render\(\);$/,'')+"app.oSet('amount','100');render();app['oSave']();app.goClose();closeOpen=true;app.setCloseMode('settle');app.setCloseCash('cash');app.setCloseFee(false);render()");
  t('سداد التقفيل على قد نصيبك: مفتوح', x.pay('closePeriod')==='', x.pay('closePeriod'));x.run("app.setCloseFee(true);closeFeeAmt='30';render()");t('والعمولة أكتر من نصيبك: مقفول', x.pay('closePeriod')==='«البنك» فيه 2,900 بس.', x.pay('closePeriod'));x.run("app.setCloseMode('carry')");t('والباقي ينتقل: مفتوح', x.pay('closePeriod')===''); }
{ // الزرار المقفول عشان حاجة ناقصة بيفضل مقفول من غير سطر الرصيد
  const x=mk();x.run("app.go('add');app.setKind('expense');app.setAccount('cash');app.dset('amount','9000');render()");t('أسئلة لسه ماتجاوبتش', x.pay('saveEntry')==='-');
  x.run(entry+"app.dset('amount','9000')");t('وهو بيكتب: بيقفل', (x.run('payLock()'),x.pay('saveEntry')===cash));x.run("app.dset('amount','')");t('ومسح المبلغ: مقفول من غير السطر', (x.run('payLock()'),x.pay('saveEntry')==='-'), x.pay('saveEntry')); }
{ // حساب بالسالب من قبل: السطر بيقول بالسالب كام، والدخل عادي
  const x=mk({txns:[{id:'n1',book:'me',kind:'expense',amount:5400,account:'cash',date:'2026-09-20',cat:'other',note:'س'}]});x.run(entry+"app.dset('amount','10');render()");t('بالسالب: بيقول كام', x.pay('saveEntry')==='«كاش» مافيهوش فلوس (بالسالب 400).', x.pay('saveEntry'));
  x.run("app.setKind('income');app.setIcat('other_in');render()");t('والدخل عليه مفتوح', x.pay('saveEntry')==='', x.pay('saveEntry')); }
{ // كل زرار بيحفظ دفع ليه class="btn" عشان القفل يشوفه
  const K=JSON.parse(mk().run('JSON.stringify(Object.keys(PAYSAVE))')), miss=K.filter(k=>{const L=SRC.match(new RegExp('<button[^\\n]*?(?:\\n[^\\n]*?)?app\\.'+k+'\\(','g'))||[];return !L.length||!L.every(b=>/class="btn"/.test(b.slice(b.lastIndexOf('<button'))));});
  t('كل زراير الدفع القفل بيشوفها ('+K.length+')', !miss.length, miss.join()); }
{ // كل متغير الحفظ ممكن يغيّره (هو أو أي دالة بيناديها) لازم يرجع بعد التجربة: PAYUI
  const x=mk(), P=JSON.parse(x.run('JSON.stringify([Object.keys(PAYUI),Object.keys(PAYSAVE)])')), L=SRC.split('\n'), F={};
  L.forEach((l,i)=>{let m=l.match(/^(?:async )?function (\w+)\(/);if(m){let j=i;while(!/\}\s*(\/\*.*)?$/.test(L[j])||(j===i?false:!/^\}/.test(L[j])&&!/^  .*\}$/.test(L[j]))||(j>i&&!/^\}/.test(L[j])&&!/^(function|const|let|\/\*)/.test(L[j+1]||'')))j++;F[m[1]]=L.slice(i,j+1).join('\n');}
    else if((m=l.match(/^const (\w+)=.*=>/)))F[m[1]]=l;});
  const a0=L.findIndex(l=>/^const appRaw=/.test(l));L.forEach((l,i)=>{const m=i>a0&&l.match(/^  (?:async )?(\w+)\(.*\)\s*\{/);if(!m)return;let j=i+1;while(j<L.length&&!/^  (?:async )?\w+\(.*\)\s*\{/.test(L[j])&&!/^\};/.test(L[j]))j++;F['app.'+m[1]]=L.slice(i,j).join('\n');});
  /* مابتشتغلش في التجربة */
  const STOP=['render','bgRender','imgUpload','app.toast','lvAutoSoon','inlineScroll','scheduleGhPush','payTry','payLock','ghSync'], seen={}, q=P[1].map(k=>'app.'+k).concat('opWrap');
  /* tryWhy نتيجة التجربة نفسها (الرفض ليه)، وبتتصفّر أول كل تجربة */
  /* lsSeen وsaveN وsaveBad بيتغيّروا بعد «if(dryRun)return» في save، وimgMem في حفظ الصور بس (التجربة من غير صور) */
  const CACHE=/^_(pIx|pIxA|pIxN|lrC|lrA|lrN|nmIdx|nmKey|nmPairs|plIdx|plKey|pgIx|pgR|fsC|sdM|sdC|offOld)$/, bad={};
  while(q.length){const f=q.pop();if(seen[f]||STOP.includes(f)||!F[f])continue;seen[f]=1;const b=F[f].replace(/\/\*[\s\S]*?\*\//g,'').replace(/'(?:\\.|[^'\\])*'/g,"''"), sg=b.slice(0,b.indexOf('{')+1);
    VARS.concat('msg').forEach(v=>{if(new RegExp('(^|[^\\w.$])'+v+'(=(?![=>])|\\+\\+|[+-]=)').test(b)&&!new RegExp('\\b(const|let|var) [^;]*\\b'+v+'=').test(b)&&!new RegExp('\\b'+v+'\\b').test(sg)&&!P[0].includes(v)&&v!=='D'&&v!=='dryRun'&&!CACHE.test(v)&&!/^(lsSeen|saveN|saveBad|imgMem|tryWhy)$/.test(v))bad[v]=f;});
    (b.match(/\b(?:app\.)?\w+(?=\()/g)||[]).forEach(n=>q.push(n));}
  t('التجربة بترجّع كل حاجة الحفظ بيغيّرها ('+Object.keys(seen).length+' دالة)', !Object.keys(bad).length&&Object.keys(seen).length>100, JSON.stringify(bad)); }
{ // تاريخ ونوع دفعة القسط اللي اخترتهم بيتسجلوا زي ما هم
  const go=js=>{const x=mk();x.run(js+"render();payLock();app.confirmPay('i1')");return x.J('[D.txns.find(t=>/كنبة/.test(t.note||"")).date,D.installments[0].paid,D.installments[0].payments[0].type||""]').join('|');};
  t('قسط بتاريخ إمبارح', go("app.startPay('i1');app.setPayDate('2026-09-24');").startsWith('2026-09-24|1'), go("app.startPay('i1');app.setPayDate('2026-09-24');"));
  t('دفعة زيادة بتفضل زيادة', go("app.startPay('i1','extra');app.payAmt('700');")==='2026-09-25|0|extra', go("app.startPay('i1','extra');app.payAmt('700');")); }
{ // التقفيل: «غيّر» التاريخ بيفتح ويقفل
  const x=mk();x.run(off.replace(/render\(\);$/,'')+"app.oSet('amount','100');render();app['oSave']();app.goClose();app.closeTog();app.closeDt()");const a=x.run('closeDtOpen');x.run('app.closeDt()');t('صف التاريخ في التقفيل بيقفل', a===true&&x.run('closeDtOpen')===false&&x.pay('closePeriod')==='', x.pay('closePeriod')); }
{ // النصيحة على قد الفورم
  const x=mk(), do_=(k,js)=>x.run(js+`;(payTry('${k}',[])||{}).todo`);
  t('مصروف: حساب تاني', do_('saveEntry',entry+"app.dset('amount','6000')").includes('ادفع الباقي من حساب تاني'));
  t('تحويل: قلّل المبلغ', do_('saveEntry',"app.setKind('transfer');app.setAccount('cash');app.setTo('cib');draft.swap=false;draft.svFee=false;draft.hasFee=false;app.dset('amount','6000');render()").includes('قلّل المبلغ')); }
done('b161');
