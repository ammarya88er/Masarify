/* الدفعة التانية من ملاحظات المرحلة 2: خانات بتضيع، تاريخ فاضي، زراير بتقول «اتحفظ» ومابتحفظش أو ساكتة، حساب مستخبي، والتراجع وانت بتكتب */
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), J=JSON.stringify;
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const mk=(o,now)=>{const x=boot(seed(o),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.btn=k=>{const b=x.doc.querySelectorAll('#view button.btn[onclick]').find(b=>b.getAttribute('onclick').indexOf('app.'+k+'(')===0);return b?{off:b.disabled,line:b.previousElementSibling?strip(b.previousElementSibling.innerHTML).trim():''}:null;};
  x.off=k=>{const b=x.btn(k);return !!b&&b.off===true;};x.on=k=>{const b=x.btn(k);return !!b&&b.off===false;};
  x.val=id=>x.doc.getElementById(id).value;
  x.type=(id,v)=>{const e=x.doc.getElementById(id);e.value=v;e.tagName='INPUT';e.closest=()=>({});x.fire('input',{target:e});};
  /* تقويم الموبايل لما تدوس «مسح»: القيمة الفاضية بتوصل لنفس الكود اللي على الخانة */
  x.clr=k=>{const T=(x.V().match(/<input[^>]*type="(?:date|month)"[^>]*>/g)||[]).find(h=>h.indexOf('app.'+k+'(')>-1);if(!T)throw new Error('مفيش خانة تاريخ '+k);
    const oc=T.match(/onchange="([^"]*)"/)[1].replace(/&#39;/g,"'"), v=(T.match(/ value="([^"]*)"/)||[])[1]||'';x.run('(function(){'+oc+'}).call({value:"",defaultValue:"'+v+'"})');};
  x.why=id=>{const m=x.V().match(new RegExp('id="'+id+'"[^>]*>([^<]*)<'));return m?m[1]:'';};
  x.toast=()=>x.run('_lastToast');x.txt=()=>strip(x.V());return x;};
const entry=(k,acc)=>`app.go('add');app.setKind('expense');app.setAccount('${acc||'cash'}');app.setCat('eatout');draft.hasDisc=draft.owed=draft.fromFloat=draft.hasFee=false;draft.extra=false;app.dset('amount','${k}');render();`;
const exp=(id,o)=>Object.assign({id,book:'me',kind:'expense',amount:40,account:'cash',cat:'eatout',date:'2026-09-20'},o||{});
const cert=o=>Object.assign({id:'c',name:'شهادة 1',type:'cert',amount:10000,monthly:150,start:'2026-03-10',end:'2029-03-10',day:0,account:'cib',bank:'cib',payments:[],covered:'2026-09'},o||{});
const sub=o=>Object.assign({id:'s',name:'اشتراك',amount:300,cur:'EGP',cycle:'monthly',next:'2026-10-10',day:10,account:'cash',cat:'subs',payments:[{d:'2026-09-10',t:'sp',paid:300}],people:[],dues:[]},o||{});
const B=[];const block=(n,f)=>B.push([n,f]);

block('16: الشهادة', ()=>{ const x=mk({certs:[cert()],accounts:seed().accounts.concat([{id:'b2',name:'بنك تاني',atype:'bank',scope:'me',opening:0,openingOffice:0}])});
  x.run("app.go('assets');atab='certs';render();app.startCertEdit('c');");
  x.type('cno','AB12');x.type('camt','12000');x.type('cmo','170');x.type('cday','7');x.type('cend','2029-05-10');x.run("render();app.openRow('cebc');");x.run("app.certEditBank_c('b2')");
  t('16: عدّل الشهادة: اللي كتبته بيفضل بعد «غيّر» واختيار البنك', ['cno','camt','cmo','cday','cend'].map(x.val).join()==='AB12,12000,170,7,2029-05-10', ['cno','camt','cmo','cday','cend'].map(x.val).join());
  x.run("app.saveCertEdit('c');");t('16: واتحفظ', J(x.J("[D.certs[0].no,D.certs[0].amount,D.certs[0].monthly,D.certs[0].day,D.certs[0].end]"))==='["AB12",12000,170,7,"2029-05-10"]', J(x.J("D.certs[0]"))); });
block('16: الادخار والسحبة', ()=>{ const x=mk({subs:[sub()],txns:[exp('sp',{amount:300,cat:'subs',date:'2026-09-10'})],accounts:seed().accounts.concat([{id:'sv',name:'توفير',atype:'save',scope:'me',opening:1000,openingOffice:0,saveFreq:'month',saveDay:1,saveStart:'2026-09-01',saveRate:0,saveRates:[{from:'2026-09-01',rate:0}],goals:[]}])});
  x.run("app.go('wallet');app.setWtab('accounts');app.editAccount('sv');");x.type('goalnm','رحلة');x.type('goalamt','900');x.type('balin','1100');x.run("app.openRow('x');");
  t('16: حساب الادخار: الهدف والرصيد بيفضلوا', ['goalnm','goalamt','balin'].map(x.val).join()==='رحلة,900,1100', ['goalnm','goalamt','balin'].map(x.val).join());
  x.run("app.setWtab('subs');app.startRepeat('s');");x.type('repamt','500');x.run("app.setRepDate('2026-09-24');");t('16: «اتسحب تاني»: المبلغ بيفضل بعد «إمبارح»', x.val('repamt')==='500', x.val('repamt')); });

block('17: التاريخ', ()=>{ const x=mk({closings:[]});
  x.run(entry('50'));x.clr('setDate');t('17: مسح التاريخ في التقويم: التاريخ اللي قبله بيفضل', x.run('draft.date')==='2026-09-25', x.run('draft.date'));
  x.run("app.setBook('office');app.go('close');closeDtOpen=true;render();");x.clr('setCloseTo');t('17: «التقفيل» مابيقولش NaN', x.run('closeTo')==='2026-09-25'&&x.V().indexOf('NaN')<0, x.run('closeTo'));
  const y=mk({subs:[sub()],txns:[exp('sp',{amount:300,cat:'subs',date:'2026-09-10'})]});y.run("app.go('wallet');app.setWtab('subs');app.startSubEdit('s');");y.clr('sdPick');t('17: «الخصم الجاي» في الاشتراك', y.run('sDraft.next')==='2026-10-10', y.run('sDraft.next'));
  y.run("app.go('log');app.setBook('me');app.go('add');");const bk=mk({certs:[cert()],txns:[{id:'ci',book:'me',kind:'income',icat:'certint',amount:150,account:'cib',date:'2026-09-10',note:'شهادة 1 — عائد',bkDate:'2026-09-09'}]});
  bk.run("D.certs[0].payments=[{d:'2026-09-10',t:'ci'}];app.go('log');openTxn='ci';app.startTxnEdit({stopPropagation(){}},'ci');");if(bk.run('!!eTxn')&&/eTxnBk/.test(bk.V())){bk.clr('eTxnBk');t('17: التاريخ الاختياري لسه بيتمسح', !bk.run('eTxn.bkDate'), bk.run('eTxn.bkDate'));}else t('17: فورم التعديل الصغير اتفتح', false, bk.run('editOp'));
  const c=mk();c.run("app.go('assets');atab='certs';showCert=true;certDraft.ded=false;certDraft.start='2026-01-10';render();");c.clr('certSet');t('17: «آخر عائد وصلك» وتاريخ الشراء مابيبقوش فاضيين', c.run("certDraft.lastGot!==''&&certDraft.start!==''")); });

block('18: التعديل الصغير', ()=>{ const x=mk({txns:[{id:'st',book:'me',kind:'settle',dir:'in',debt:true,from:'سمير',amount:40,account:'cash',date:'2026-09-20',note:'سلفة'},exp('z0',{amount:0,vouchers:undefined})]});
  x.run("app.go('log');openTxn='st';eTxn=null;app.startTxnEdit({stopPropagation(){}},'st');");
  if(x.run('!!eTxn')){x.type('etamt','');x.run("app.eTxnSet('amount','');render();");t('18: مبلغ فاضي في التعديل الصغير: مقفول', x.off('saveTxnEdit'), J(x.btn('saveTxnEdit')));
    x.run("app.saveTxnEdit('st');");t('18: ومابيقولش «اتعدلت»', x.toast()!=='اتعدلت'&&x.run('!!eTxn'), x.toast());
    x.type('etamt','55');x.run("app.eTxnSet('amount','55');");t('18: كتبت رقم: بيفتح', x.on('saveTxnEdit'));x.run("app.saveTxnEdit('st');");t('18: واتعدل', x.run("D.txns.find(t=>t.id==='st').amount")===55);}
  else t('18: الفورم الصغير اتفتح', false, x.run('editOp')); });
block('18: الحساب', ()=>{ const x=mk();
  x.run("app.go('settings');app.toggleSet('accs');app.openAccCfg('cash');app.accCfgSet('cash','name','');render();");t('18: اسم الحساب فاضي: مقفول', x.off('saveAccount'), J(x.btn('saveAccount')));
  x.run("app.saveAccount('cash');");t('18: ومابيقولش «اتحفظ»', x.toast()!=='اتحفظ'&&x.run("D.accounts[0].name")==='كاش', x.toast());
  x.run("app.openAccCfg('card');app.accCfgSet('card','limit','');render();");t('23: حد الكارت فاضي: مقفول', x.off('saveAccount'));x.run("app.saveAccount('card');");t('23: والحد زي ما هو', x.run("D.accounts.find(a=>a.id==='card').limit")===42000);
  x.run("app.accCfgSet('card','limit','42000');app.accCfgSet('card','stmtDay','');render();app.saveAccount('card');");t('18: يوم الكشف الفاضي مابيرجعش 20 من وراك', x.off('saveAccount')&&x.run("!!accOpen"));
  x.run("app.accCfgSet('card','stmtDay','20');render();");t('18: كله مكتوب: مفتوح', x.on('saveAccount'), J(x.btn('saveAccount')));
  x.run("app.openAccCfg('cash');app.accCfgSet('cash','name','كارت المشتريات');render();app.saveAccount('cash');");t('23: اسم حساب مكرر: مرفوض', x.toast()==='الاسم ده مستخدم'&&x.run("D.accounts[0].name")==='كاش', x.toast()+x.run("D.accounts[0].name"));
  x.run("app.accCfgSet('cash','name','كاشي');app.saveAccount('cash');");t('23: اسم جديد: بيتحفظ', x.run("D.accounts[0].name")==='كاشي'&&x.toast()==='اتحفظ'); });
block('18: الشهادة والاشتراك والقسط', ()=>{ const x=mk({certs:[cert({day:7})],subs:[sub()],txns:[exp('sp',{amount:300,cat:'subs',date:'2026-09-10'})]});
  x.run("app.go('assets');atab='certs';render();app.startCertEdit('c');");x.type('camt','');t('18: مبلغ الشهادة فاضي: مقفول', x.off('saveCertEdit'));x.type('camt','10000');x.type('cmo','');t('18: والعائد', x.off('saveCertEdit'));
  x.run("app.saveCertEdit('c');");t('18: ومابيقولش «اتعدلت»', x.toast()!=='اتعدلت'&&x.run("certEdit")==='c', x.toast());x.type('cmo','150');x.type('cend','2020-01-01');x.run("app.saveCertEdit('c');");t('18: تاريخ تجديد قبل الشراء: مرفوض', x.run("D.certs[0].end")==='2029-03-10'&&x.toast()!=='اتعدلت', x.run("D.certs[0].end")+x.toast());
  x.type('cend','2029-03-10');x.type('cday','');x.run("app.saveCertEdit('c');");t('18: اليوم الفاضي = نفس يوم الشراء (مكتوب كده تحته)', x.run("D.certs[0].day")===0||x.run("D.certs[0].day")===7);
  x.run("app.go('wallet');app.setWtab('subs');app.startRepeat('s');");x.type('repamt','');t('18: «اتسحب تاني» بخانة فاضية: مقفول', x.off('addRepeat'));x.run("app.addRepeat('s');");t('18: ومابيسجلش السعر القديم', x.run("D.txns.length")===1, x.run("D.txns.length"));
  x.run("app.cancelRepeat();app.startSubEdit('s');app.sdSet('amount','');render();");t('18: تعديل اشتراك بقيمة فاضية: مقفول', x.off('saveSubEdit'));x.run("app.saveSubEdit('s');");t('18: ومابيقولش «اتعدل»', x.toast()!=='اتعدل'&&x.run("editSub")==='s');
  x.run("app.sdSet('amount','320');app.sdSet('name','');render();");t('18: والاسم الفاضي كمان', x.off('saveSubEdit'));x.run("app.sdSet('name','اشتراك');render();");t('18: كامل: مفتوح', x.on('saveSubEdit'), J(x.btn('saveSubEdit')));x.run("app.saveSubEdit('s');");t('18: واتحفظ', x.run("D.subs[0].amount")===320);
  const y=mk({installments:[{id:'i',name:'تليفون',src:'office',total:1200,monthly:100,months:12,paid:0,account:'cash',cat:'eatout',when:'day',day:5,start:'2026-09',payments:[],plan:Array(12).fill(100)}]});
  y.run("app.go('wallet');app.setWtab('ins');app.startInsEdit('i');app.iDraftSet('name','');render();");t('18: اسم القسط فاضي: مقفول', y.off('saveInsEdit'));y.run("app.saveInsEdit('i');");t('18: ومابيقولش «اتعدل»', y.toast()!=='اتعدل'&&y.run("insEdit")==='i');
  y.run("app.iDraftSet('name','تليفون');app.iDraftSet('total','');render();app.saveInsEdit('i');");t('18: والمبلغ الفاضي', y.off('saveInsEdit')&&y.run("D.installments[0].total")===1200);y.run("app.iDraftSet('total','1200');render();");t('18: كامل: مفتوح', y.on('saveInsEdit'), J(y.btn('saveInsEdit'))); });
block('18: الرسوم', ()=>{ const x=mk();x.run(entry('500','cib')+"app.setHasFee(true);");t('18: الرسوم اتملت لوحدها: مفتوح', x.on('saveEntry'), x.run('draft.feeAmt'));
  x.run("app.dset('feeAmt','');render();");t('18: «أيوه» على الرسوم وخانتها فاضية: مقفول بسطره', x.off('saveEntry')&&/الرسوم/.test(x.why('xmiss-entry')), x.why('xmiss-entry'));
  x.run("app['saveEntry']();");t('18: ومابتتسجلش من غير رسوم', x.run("D.txns.length")===0);x.run("app.setHasFee(false);");t('18: «لأ»: مفتوح', x.on('saveEntry'));
  x.run("app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('cib');draftO.item='ورق';app.oCat('c1');draftO.extra=false;draftO.mine=draftO.toMe=false;app.oSet('amount','300');app.oHasFee(true);app.oSet('feeAmt','');render();");t('18: والمكتب نفس الحكاية', x.off('oSave')&&/الرسوم/.test(x.why('xmiss-office')), J(x.btn('oSave')));
  x.run("app['oSave']();");t('18: ومابيتسجلش', x.run("D.txns.length")===0);x.run("app.oSet('feeAmt','2');render();");t('18: كتبتها: مفتوح', x.on('oSave')); });

block('19', ()=>{ const x=mk({txns:[exp('n',{needs:true,note:'خصم',place:'محل'})],accounts:seed().accounts.map(a=>a.id==='cib'?Object.assign({},a,{fees:[{id:'f',name:'مصاريف',amount:0,every:3,cycle:'monthly',next:'2026-09-20'}]}):a),vehicles:[{id:'v1',name:'العربية'}]});
  x.run("app.go('home');alertsOpen=true;app.startNeeds('n');");t('19: «سجّل تفاصيله» من غير تصنيف: مقفول', x.off('saveNeeds'));x.run("app.ndPick('cat','eatout');");t('19: اخترت التصنيف: مفتوح', x.on('saveNeeds'), J(x.btn('saveNeeds')));
  x.run("app.feeAskOpen('cib|f');");t('19: «اتخصم كام؟» فاضية: مقفول', x.off('feeAskSave'), J(x.btn('feeAskSave')));x.type('feeaskin','20');t('19: كتبت رقم: مفتوح', x.on('feeAskSave'));
  x.run("app.go('settings');app.toggleSet('cats');app.toggleSetSub('mine');");t('19: ضيف تصنيف من غير اسم: مقفول', x.off('addCat'));x.type('newcat','هدايا');t('19: وبيفتح', x.on('addCat'));
  x.run("app.catEditOpen('me',D.cats[0].id);");x.type('catedin','');x.run("app.catEditSet('');render();");t('19: اسم التصنيف فاضي: مقفول', x.off('catEditSave'));
  x.run("app.toggleSetSub('icats');");t('19: نوع دخل', x.off('icatAdd'));x.run("app.toggleSetSub('ocats');");t('19: تصنيف المكتب', x.off('ocatAdd'));x.run("app.toggleSetSub('groups');");t('19: مجموعة', x.off('addGroup'));
  x.run("app.toggleSet('daftar');");x.type('ofeelim','');t('19: حد الرسوم فاضي: مقفول', x.off('saveOfeeLimit'));
  x.run("app.go('wallet');app.setWtab('accounts');showAcc=true;render();");
  x.run("app.goVeh('v1');app.renameVeh('v1');");x.type('vehnewname','');t('19: اسم المركبة فاضي: مقفول', x.off('saveVehName'));x.run("app.saveVehName('v1');");t('19: ومابيقولش «اتغير»', x.toast()!=='اتغير'); });
block('19: باقي الزراير', ()=>{ const x=mk({certs:[cert({covered:'2026-08'})],subs:[sub()],txns:[exp('sp',{amount:300,cat:'subs',date:'2026-09-10'}),exp('u',{amount:500,usd:10,rate:50,pending:true,account:'card'})]});
  x.run("app.go('home');alertsOpen=true;app.startFix('u','final');");x.type('fixin','');t('19: «المبلغ الحقيقي» فاضي: مقفول', x.off('confirmFix'), J(x.btn('confirmFix')));x.run("app.confirmFix('u');");t('19: ومابيقفلش من غير ما يحفظ', x.run("fixFor")==='u');
  x.run("app.startFix('u','hold');");t('19: «محجوز» من غير رصيد: مقفول', x.off('fixHold'), J(x.btn('fixHold')));
  x.run("app.go('wallet');app.setWtab('subs');app.startUpgrade('s');app.upSet('amount','');render();");t('19: الترقية بمبلغ فاضي: مقفول', x.off('doUpgrade'));x.run("app.doUpgrade('s');");t('19: ومابتقفلش', x.run("upFor")==='s');
  x.run("app.certPayOpen('c');");if(x.btn('confirmCertEarly')){x.type('cera','');t('19: «نزل كام؟» فاضية: مقفول', x.off('confirmCertEarly'));x.type('cera','150');x.run("app.setCertEarlyD(yesterday());app.setCertEarlyD('')");t('19: مسحت التاريخ: القديم بيفضل', x.run('certEarlyD.d===yesterday()')===true);}else t('19: فورم «نزل؟» اتفتح', false); 
  const g=mk();g.run("app.go('settings');app.toggleSet('data');");t('19: «اربط» من غير مفتاح: مقفول', g.off('ghConnect'), J(g.btn('ghConnect'))); });

block('20', ()=>{ const x=mk();x.run(entry('100')+"app.setExtra(true);app.xtra('owed');app.setOwedKind('lent');app.owedPerson(0,'name','سمير');draft.cat='';app.setAccount('__other__');app.setFrom('مصطفى');");
  t('20: «كلها ليا عند حد» وبعدها «حد دفعهالي»: التصنيف بيرجع يتسأل', x.V().indexOf('id="catrow"')>-1&&!x.run('draft.owed'));x.run("app.setCat('eatout');draft.extra=false;render();");t('20: وبعد ما تختاره الحفظ بيفتح', x.on('saveEntry'), J(x.btn('saveEntry')));
  x.run("app.clearEntry();"+entry('100')+"app.setExtra(true);app.xtra('owed');app.setOwedKind('share');app.owedPerson(0,'name','سمير');app.owedPerson(0,'amount','500');app.setAccount('__other__');app.setFrom('مصطفى');draft.extra=false;render();");t('20: «متقسمة» أكبر من المبلغ وبعدها «حد دفعهالي»: مش مقفول من غير سبب', x.on('saveEntry'), J(x.btn('saveEntry')));
  x.run("app.setBook('office');app.go('add');app.oKind('xfer');app.oSwap(false);app.oSet('amount','100');app.oTo('cib');app.oAccount('cib');");t('20: تحويل المكتب: نفس الحساب في الناحيتين، الوجهة بتتشال', x.run('draftO.to')!=='cib', x.run('draftO.to'));
  x.run("app.setBook('me');app.go('wallet');app.setWtab('vouchers');showVch=true;Object.assign(vchDraft,{code:'1234567',amount:'100',expiry:'2026-12-01',who:'other',oname:'سمير',ophone:'0123',ocard:'123456'});render();");t('20: فاوتشر حد تاني بموبايل ناقص: السطر بيقول ليه', x.off('addVch')&&/موبايل/.test(x.why('vchwhy')), J(x.btn('addVch')));
  x.run("app.vchSet('ophone','01234567890');render();");t('20: كمّلته: مفتوح', x.on('addVch')); });

block('21', ()=>{ const x=mk({accounts:seed().accounts.concat([{id:'iv',name:'منصة',atype:'invest',scope:'me',opening:700,openingOffice:0,invStart:'2026-09-01',revEvery:30,revLast:'2026-09-24',secured:[]}])});
  x.run("app.go('add');app.setAccount('card');app.setKind('transfer');");t('21: الكارت من «مصروف» لـ«تحويل»: بيتشال', x.run('draft.account')==='', x.run('draft.account'));
  x.run("app.setAccount('iv');app.setKind('income');");t('21: حساب الاستثمار من «تحويل» لـ«دخل»: بيتشال', x.run('draft.account')==='', x.run('draft.account'));
  x.run("app.setAccount('cash');app.setKind('expense');");t('21: حساب ينفع في الاتنين: بيفضل', x.run('draft.account')==='cash');
  x.run("app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('card');app.oKind('float');");t('21: والمكتب: الكارت مابيفضلش في «استلام عهدة»', x.run('draftO.account')!=='card', x.run('draftO.account')); });

block('22', ()=>{ const x=mk({subs:[sub({id:'tr',cycle:'trial',amount:0,willRenew:true,payments:[],next:'2026-10-02',cur:'USD'})]});
  x.run("app.go('wallet');app.setWtab('subs');app.startConv('tr');");t('22: خطة التجربة المجانية مابتملاش «ضيف اشتراك»', x.run("subDraft.cur")===''&&x.run("subDraft.next")!=='2026-10-02', x.run("subDraft.cur+subDraft.next"));
  t('22: خطة من غير مبلغ: مقفول', x.off('savePlan'));x.run("app.convSet('amount','12');render();");t('22: كتبت المبلغ: مفتوح', x.on('savePlan'), J(x.btn('savePlan')));x.run("app.savePlan('tr');");t('22: واتحفظت على الاشتراك', x.run("D.subs[0].amount")===12&&x.run("subDraft.amount")!=='12'); });

block('23', ()=>{ const x=mk({vehicles:[{id:'v1',name:'العربية'}],lines:[{id:'l',name:'خط',price:100,next:'2026-10-05',every:28}]});x.run("app.go('settings');app.toggleSet('prices');");x.type('p92in','');t('23: سعر البنزين فاضي: مقفول', x.off('savePrices'));x.run("app.savePrices();");t('23: ومابيبقاش صفر', x.run('D.p92')===15.25&&x.run('D.p95')===17, x.run('D.p92'));
  x.type('p92in','16');x.run("app.savePrices();");t('23: واتحفظ الجديد', x.run('D.p92')===16&&x.run('D.p95')===17);
  x.run("app.toggleSet('xfee');");t('23: الرسوم فيها «احفظ»', !!x.btn('xfeeSave')&&!/xfeeSet/.test(x.V()));x.type('xf_rate','');t('23: نسبة فاضية: مقفول', x.off('xfeeSave'));x.type('xf_rate','0.2');t('23: مابتتحفظش وانت بتكتب', x.run('xfeeCfg().rate')!==0.2);x.run("app.xfeeSave();");t('23: وبتتحفظ بالزرار', x.run('xfeeCfg().rate')===0.2);
  x.run("app.toggleSet('lines');");t('23: الباقات فيها «احفظ»', !!x.btn('lineCfgSave'));x.type('lc_pct','');t('23: فاضية: مقفول', x.off('lineCfgSave'));x.type('lc_pct','65');x.run("app.lineCfgSave();");t('23: واتحفظت', x.run('linePct()')===65);
  x.run("app.goVeh('v1');app.mCfgToggle();");t('23: الصيانة فيها «احفظ»', !!x.btn('mCfgSave'));x.type('mc_oil','2500');x.run("app.mCfgSet('v1','filter','km');");t('23: اختيار الفلتر مابيمسحش اللي كتبته', x.val('mc_oil')==='2500', x.val('mc_oil'));x.type('mc_filterKm','6000');x.run("app.mCfgSave('v1');");t('23: واتحفظت', J(x.J("[vehMcfg(D.vehicles[0]).oil,vehMcfg(D.vehicles[0]).filterKm]"))==='[2500,6000]', J(x.J("vehMcfg(D.vehicles[0])")));
  x.run("app.go('wallet');app.setWtab('gam');app.toggleGam();Object.assign(gamDraft,{name:'ج',amount:'100',months:'10',turn:'3',prePaid:'20',account:'cash'});render();");t('23: جمعية 10 شهور مدفوع منها 20: مقفول بسطره', x.off('saveGam')&&/10/.test(x.why('gamwhy')), J(x.btn('saveGam')));
  x.run("app.gamSet('prePaid','4');render();");t('23: 4 شهور: مفتوح', x.on('saveGam')); });

block('24 و25', ()=>{ const x=mk({vehicles:[{id:'v1',name:'العربية',regExp:'2026-10-01'},{id:'v2',name:'السكوتر'}],accounts:seed().accounts.concat([{id:'iv',name:'منصة',atype:'invest',scope:'me',opening:0,openingOffice:0,closed:true,secured:[]},{id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'iv',opening:0,openingOffice:0,saveFreq:'month',saveDay:1,saveStart:'2026-09-01',saveRate:0,saveRates:[],saveWithdraw:'2026-09-27'}])});
  x.run("vehTab='v2';app.go('home');alertsOpen=true;render();");const oc=(x.V().match(/onclick="(app\.goVeh\([^"]*\))">جدّدها/)||[])[1];x.run(oc.replace(/&#39;/g,"'"));t('24: «جدّدها» بتفتح نفس المركبة', x.run('vehTab')==='v1', x.run('vehTab'));
  x.run("app.go('home');render();");t('25: صندوق جوه حساب استثمار مقفول: مفيش تنبيه سحب', x.txt().indexOf('سحب من صندوق')<0); });
block('26', ()=>{ const x=mk({accounts:seed().accounts.concat([{id:'sv',name:'توفير',atype:'save',scope:'me',opening:1000,openingOffice:0,saveFreq:'month',saveDay:1,saveStart:'2026-09-01',saveRate:0,saveRates:[],saveWithdraw:'2026-09-28'}]),
    txns:[exp('rf',{refWait:true,amount:-40,refundOf:'q',date:'2026-09-22',note:'مرتجع'}),exp('rs',{refundSince:'2026-09-14',refundWait:true})]});
  t('26: 3 أيام مش «3 يوم»', J(x.J("[whenLabel('2026-09-28'),whenLabel('2026-09-20'),whenLabel('2026-09-23'),whenLabel('2026-10-06'),whenLabel('2026-09-26')]"))===J(['باقي 3 أيام','متأخر 5 أيام','متأخر يومين','باقي 11 يوم','بكرة']), J(x.J("[whenLabel('2026-09-28'),whenLabel('2026-09-20')]")));
  x.run("app.go('home');alertsOpen=true;render();");t('26: والتنبيهات', /بقاله 3 أيام/.test(x.txt())&&/باقي 3 أيام/.test(x.txt())&&!/(^|\D)([3-9]|10) يوم(\s|$)/.test(x.txt()), (x.txt().match(/.{20}\d+ يوم.{6}/g)||[]).join('|')); });

block('27', ()=>{ let full=false, al=[];boot.lsHook=ls=>{const s=ls.setItem.bind(ls);ls.setItem=(k,v)=>{if(full&&(k==='masarify:v3'||/imgq/.test(k))){const e=new Error('q');e.name='QuotaExceededError';throw e;}s(k,v);};};
  const x=mk();x.run("globalThis.__al=[];alert=m=>__al.push(m);");x.run(entry('60'));full=true;x.run("app['saveEntry']();");
  t('27: المساحة خلصت: رسالة واحدة بس', x.J('__al').length===1, x.J('__al').length);x.run("app.go('settings');app.toggleSet('daftar');app.saveOfeeLimit();");t('27: والإشعار مابيقولش «اتحفظ»', x.toast()!=='اتحفظ'&&/مااتحفظ/.test(x.toast()), x.toast());
  full=false;x.run("app.toggleSet('daftar');app.saveOfeeLimit();");t('27: المساحة رجعت: «اتحفظ» عادي', x.toast()==='اتحفظ');
  full=true;x.run("ghToken='tok';ghRepo='a/b';D.rcImgs=[];");t('27: صورة الفاتورة: لو المساحة خلصت بتفضل مستنية تترفع', x.run("rcImgAdd('t1',['data'])")===true&&x.J('Object.keys(imgQ())').length===1, J(x.J('imgQ()'))); });

block('28', async()=>{ const x=mk();x.run("localStorage.setItem(AKEY,'k');globalThis.__e=null;readReceipt=async()=>{throw __e;};shrinkAll=async f=>[f];shrinkKeep=async f=>'i';");const tick=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};
  const lat=s=>/[A-Za-z]{3,}/.test(s||'');
  for(const e of ["aiErr('Internal server error','api_error')","aiErr('model: bad','not_found_error')","aiErr('Could not process image','invalid_request_error')","new TypeError(\"Cannot read properties of null (reading 'name')\")"]){
    x.run("scan=scan0();scanLive=0;app.go('add');__e="+e+";app.pickFile({files:[{name:'a'}],value:''});");await tick();t('28: غلط من الخدمة بالعربي: '+e.slice(0,30), x.run('scan.err')&&!lat(x.run('scan.err')), x.run('scan.err'));
    x.run("readSms=async()=>{throw __e;};app.readSmsNow('x');");await tick();t('28: ورسالة البنك', x.run('sms.err')&&!lat(x.run('sms.err')), x.run('sms.err')); }
  x.run("scan=scan0();scanLive=0;app.go('add');readReceipt=async()=>({merchant:'null',date:null,total:'1,250.50',discount:null,items:[null,{name:'لبن',amount:'1,200',cat:'dairy',qty:'2'},{name:null,amount:'50.5',cat:'bakery'}]});app.pickFile({files:[{name:'a'}],value:''});");await tick();
  t('28: صنف فاضي ومبلغ «1,200» بيتقروا صح', x.run('scan.stage')==='review'&&J(x.J('scan.items.map(i=>[i.name,i.amount])'))===J([['لبن',1200],['صنف',50.5]])&&x.run('scan.readTot')===1250.5, J(x.J('scan.items'))+x.run('scan.err'));t('28: «null» مش اسم محل', x.run('scan.merchant')==='', x.run('scan.merchant'));
  x.run("scan=scan0();scanLive=0;app.go('add');readReceipt=async()=>({merchant:'م',items:'مفيش'});app.pickFile({files:[{name:'a'}],value:''});");await tick();t('28: رد من غير أصناف: رسالة مفهومة', x.run('scan.stage')==='idle'&&!lat(x.run('scan.err'))&&!!x.run('scan.err'), x.run('scan.err'));
  t('28: والخصم اللي بالسالب بيفضل بالسالب', x.J("scanItemsFrom({items:[{name:'خصم',amount:'-20'},{name:'خصم',amount:-5}]}).map(i=>i.amount)").join()==='-20,-5');
  x.run("readSms=async()=>({ops:[null,{kind:'expense',amount:'1,500.25',account:'cash',place:'null',date:'2026-09-24'}]});app.readSmsNow('x');");await tick();t('28: رسالة البنك فيها سطر فاضي: الباقي بيتسجل', x.run("D.txns.length")===1&&x.run("D.txns[0].amount")===1500.25&&x.run("D.txns[0].place")!=='null', x.run('sms.err')+J(x.J('D.txns'))); });

block('29', ()=>{ const x=mk();x.run(entry('700')+"app.dset('place','محل');draft.note='كلام';app.setKind('income');app.setLoan('sale');draft.saleWhat='شنطة';draft.from='سمير';app.setSaleGot(true);app.setAccount('cash');draft.saleGotAmt='700';draft.spl='n';render();app.saleEntrySave();");
  t('29: مكان وملاحظة «مصروف» مابيروحوش للبيعة', x.run("D.txns.length")===1&&!x.run("D.txns[0].place")&&x.run("D.txns[0].note").indexOf('كلام')<0, J(x.J('D.txns')));
  t('29: عدد تجديدات كبير أوي: مفيش NaN', x.run("String(promoEndDate('2026-10-10','monthly','99999999',''))").indexOf('NaN')<0, x.run("String(promoEndDate('2026-10-10','monthly','99999999',''))")); });

block('هـ1', ()=>{ const one=seed().accounts.filter(a=>a.id!=='card'), x=mk();
  x.run("app.go('assets');atab='certs';render();app.toggleCert();");t('هـ1: بنك واحد: الشهادة بتاخده لوحدها وعائدها عليه', x.run("certDraft.bank+certDraft.account")==='cibcib', x.run("certDraft.bank+'/'+certDraft.account"));
  x.run("app.setBook('office');app.go('add');app.oKind('xfer');app.oSwap(false);app.oAccount('ocash');");t('هـ1: تحويل المكتب: وجهة واحدة بتتختار', x.run('draftO.to')==='cib', x.run('draftO.to'));
  x.run("app.oKind('expense');app.clearEntry();app.oKind('xfer');app.oSwap(true);");t('هـ1: مبادلة المكتب: حساب العهدة وحسابي', x.run("draftO.account+'/'+draftO.myAcc")==='ocash/cash', x.run("draftO.account+'/'+draftO.myAcc"));
  x.run("app.setBook('me');app.go('add');app.setKind('transfer');app.setPSwap(true);");t('هـ1: ونفسها من «فلوسي»', x.run("draft.sOff+'/'+draft.sMy")==='ocash/cash', x.run("draft.sOff+'/'+draft.sMy"));
  const y=mk({accounts:one.filter(a=>a.id!=='cib'),ofees:[{id:'o',type:'pay',amount:300,date:'2026-09-20'}]});
  y.run("app.go('home');alertsOpen=true;app.startOfee();");t('هـ1: رسوم المكتب: حساب عهدة واحد', y.run('ofeeAcct')==='ocash', y.run('ofeeAcct'));
  y.run("app.setBook('office');app.go('add');app.oKind('expense');");t('هـ1: مصروف المكتب بحساب واحد', y.run('draftO.account')==='ocash', y.run('draftO.account'));
  y.run("app.setBook('me');app.go('wallet');app.setWtab('ins');app.toggleIns();");t('هـ1: «مقسط على إيه؟» من غير كارت', y.run('insDraft.src')==='office', y.run('insDraft.src'));
  const v=mk({accounts:seed().accounts.concat([{id:'iv',name:'منصة',atype:'invest',scope:'me',opening:700,openingOffice:0,invStart:'2026-09-01',revEvery:30,revLast:'2026-09-24',secured:[]},{id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'iv',opening:500,openingOffice:0,saveFreq:'day',saveStart:'2026-09-01',saveRates:[{from:'2026-09-01',rate:0}],saveRate:0,secured:[]}])});
  v.run("app.go('assets');atab='inv';render();app.invGo('iv','tofund');");t('هـ1: صندوق واحد', v.run('invF.fund')==='fd', v.run('invF&&invF.fund'));
  const z=mk();z.run("app.setBook('office');app.go('add');app.oKind('expense');");t('هـ1: أكتر من حساب: «دفعت من إيه؟» فاضية', z.run('draftO.account')==='');z.run("app.setBook('me');app.go('add');");t('هـ1: وفي «فلوسي»', z.run('draft.account')===''); });

block('التراجع', ()=>{ const x=mk();x.run(entry('30')+"app.saveEntry();");x.run(entry('77')+"app.dset('place','دكان');app.undoLast();");
  t('التراجع وانت بتكتب: العملية رجعت', x.run('D.txns.length')===0);t('واللي بتكتبه زي ما هو', x.run('draft.amount+draft.place')==='77دكان', x.run('draft.amount+draft.place'));
  x.run("app.clearEntry();"+entry('30')+"app.saveEntry();app.undoLast();");t('مابتكتبش حاجة: الفورم بيرجع بالعملية زي الأول', x.run('draft.amount')==='30', x.run('draft.amount'));
  x.run("app.clearEntry();app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('ocash');draftO.item='ورق';app.oCat('c1');draftO.extra=false;draftO.mine=draftO.toMe=draftO.hasFee=false;app.oSet('amount','20');app.oSave();app.go('add');app.oKind('expense');app.oSet('amount','88');draftO.item='حبر';app.undoLast();");t('والمكتب كمان', x.run('D.txns.length')===0&&x.run('draftO.amount+draftO.item')==='88حبر', x.run('draftO.amount+draftO.item'));
  x.run("app.setBook('me');"+entry('30')+"app.saveEntry();app.setBook('office');app.go('home');app.undoLast();");t('تراجع في دفتر واللي بتكتبه في التاني: الاتنين سليمين', x.run('draftO.amount')==='88', x.run('draftO.amount'));
  const y=mk({txns:[exp('z')]});y.run("app.go('log');app.askDel('z');app.delTxn({stopPropagation(){}},'z');"+entry('66')+"app.go('log');app.undoLast();");t('مسحت حاجة وبتكتب جديدة وتراجعت: اللي بتكتبه موجود', y.run('D.txns.length')===1&&y.run('draft.amount')==='66', y.run('D.txns.length')+'/'+y.run('draft.amount'));
  const w=mk({txns:[exp('z'),exp('y',{amount:12})]});w.run("app.go('log');app.askDel('y');app.delTxn({stopPropagation(){}},'y');"+entry('66')+"app.go('log');app.startTxnEdit({stopPropagation(){}},'z');app.undoLast();app.go('add');");t('وفيه تعديل مفتوح فوقها: برضو موجودة', w.run('draft.amount')==='66'&&!w.run('editOp'), w.run('draft.amount')); });

block('كلمة واحدة', ()=>{ const src=require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');t('«خدت» كلمة واحدة في كل الشاشات', !/أخدت/.test(src), (src.match(/أخدت\S*/g)||[]).length); });

/* ---- مراجعة الدفعة ---- */
block('مراجعة: رفع الصور', async()=>{
  const net=()=>{const files={}, log=[];let n=0;return {files,log,failAt:0,fetch(self){return async(u,o)=>{const p=decodeURIComponent(String(u).split('/contents/')[1]||u), b=JSON.parse((o&&o.body)||'{}');n++;
    if(n===self.failAt)throw new Error('net');
    if(o&&o.method==='PUT'){if(/bad/.test(p))return {ok:false,status:403,json:async()=>({}),text:async()=>'{}'};if(files[p]&&b.sha!==files[p])return {ok:false,status:422,json:async()=>({}),text:async()=>'{}'};files[p]='s'+n;log.push(p);if(self.onPut)self.onPut();return {ok:true,status:200,json:async()=>({content:{sha:files[p]}})};}
    return files[p]?{ok:true,status:200,json:async()=>({sha:files[p],encoding:'base64',content:'QQ==',size:1})}:{ok:false,status:404,json:async()=>({}),text:async()=>'{}'};};}};};
  const go=(q,imgs)=>{const x=mk({rcImgs:imgs.map(i=>({id:i,t:'a',until:'2026-12-20',n:1})),txns:[exp('a')]}), N=net();x.run('globalThis').fetch=N.fetch(N);x.run("ghToken='x';ghRepo='a/b';localStorage.setItem(IMGQ,'"+JSON.stringify(q)+"')");return [x,N];};
  const up=x=>x.run("imgUpload().then(()=>'ok',()=>'err')"), left=x=>x.run('Object.keys(imgQ()).join()'), al=x=>{x.run("app.go('home');");return /مقدرتش أرفع صورة/.test(x.V());};
  let [x,N]=go({e1:['AA','BB'],e2:['CC']},['e1','e2']);N.failAt=2;await up(x);t('النت قطع بعد أول صورة: الفاتورة لسه مستنية ومن غير تنبيه', left(x)==='e1,e2'&&!al(x), left(x));
  await up(x);t('المرة التانية بتكمّل الصورتين والفاتورة اللي بعدها', left(x)===''&&N.log.length===3&&x.run('D.rcImgs.every(e=>e.p)'), left(x)+N.log.join());
  [x,N]=go({bad:['AA'],e2:['CC']},['bad','e2']);await up(x);t('فاتورة مرفوضة مابتوقفش اللي بعدها، والتنبيه ظاهر', left(x)==='bad'&&al(x), left(x));
  x.run("app.ghDisconnect();");t('فصلت المزامنة: التنبيه بيروح', !al(x));
  [x,N]=go({e1:['AA']},['e1']);let once=0;N.onPut=()=>{if(!once++)x.run("rcImgAdd('a',['ZZ'])");};await up(x);t('فاتورة اتسجلت وإحنا بنرفع: صورها مابتضيعش', x.run('D.rcImgs.length')===2&&x.run('D.rcImgs.every(e=>e.p)')&&left(x)==='', left(x)+x.run('JSON.stringify(D.rcImgs)')); });
block('مراجعة: الأقفال', ()=>{
  let x=mk({installments:[{id:'i1',name:'غسالة',total:6000,monthly:1000,months:6,paid:2,account:'cash',src:'office',cat:'other',when:'salary',payments:[]}]});
  x.run("app.go('wallet');app.setWtab('ins');app.startInsEdit('i1');app.iDraftSet('name','');app.plSet('mo','500');app.plSet('n','8');");t('القسط من غير اسم: مقفول حتى بعد ما تكتب الخطة', x.doc.getElementById('insedsave').disabled===true);
  x.run("app.iDraftSet('name','غسالة');");t('وكتبت الاسم: مفتوح', x.doc.getElementById('insedsave').disabled===false);
  x=mk();x.run("app.go('add');app.setKind('expense');app.setAccount('cib');app.setHasFee(true);");t('«أيوه» على الرسوم قبل المبلغ: من غير سطر أحمر', x.run("extraMiss('entry')")==='');
  x.run("app.dset('amount','100');");t('والرسوم اتملت', Number(x.run('draft.feeAmt'))>0&&x.run("extraMiss('entry')")==='');x.run("app.dset('feeAmt','');");t('مسحتها: السطر ظهر', /الرسوم/.test(x.run("extraMiss('entry')")));
  x=mk();x.run("book='office';app.go('add');app.oKind('expense');app.oAccount('cib');app.oHasFee(true);");t('والمكتب كمان', x.run("extraMiss('office')")==='');
  x=mk({txns:[exp('z0',{amount:0,vouchers:[{id:'vv',amount:50}]})],vouchers:[{id:'vv',code:'A',amount:50,used:true,usedOn:'2026-09-20',expiry:'2026-12-01'}]});
  x.run("app.go('log');app.startTxnEdit({stopPropagation(){}},'z0');openTxn='z0';render();");t('عملية قديمة بصفر: «احفظ» مفتوح', x.on('saveTxnEdit'));x.run("app.eTxnSet('place','محل');app.saveTxnEdit('z0');");t('وبتتحفظ', x.run('D.txns[0].place')==='محل'&&!Number(x.run('D.txns[0].amount')));
  const ins=o=>{const y=mk({installments:[Object.assign({id:'i1',name:'أ',monthly:1000,months:6,paid:2,account:'cash',src:'office',cat:'other',payments:[]},o)]});y.run("app.go('wallet');app.setWtab('ins');app.startInsEdit('i1');");return y.run('insEdOk(D.installments[0])');};
  t('قسط قديم من غير إجمالي: مفتوح', ins({})===true);t('وقسط بيوم ومن غير رقم اليوم: مفتوح', ins({total:6000,when:'day'})===true);
  x=mk({subs:[{id:'s1',name:'أ',amount:0,cur:'EGP',cycle:'monthly',next:'2026-10-02',account:'card',cat:'subs',payments:[],dues:[]}]});x.run("app.go('wallet');app.setWtab('subs');app.startSubEdit('s1');");t('اشتراك قديم بصفر: مفتوح', x.run('sdOk()')===true);
  x=mk({certs:[{id:'c',name:'ش',type:'cert',amount:10000,start:'2026-01-10',bank:'cib',account:'cib',payments:[]}]});x.run("app.go('assets');atab='certs';render();app.startCertEdit('c');");x.type('cno','A1');t('شهادة قديمة من غير عائد: مفتوحة', x.on('saveCertEdit'));x.run("app.saveCertEdit('c');");t('وبتتحفظ', x.run('D.certs[0].no')==='A1');
  x=mk({accounts:[{id:'cash',name:'كاش',opening:9000,scope:'me',atype:'cash'},{id:'vcash',name:'محفظة',closed:true,opening:0,scope:'me',atype:'wallet'}],gams:[{id:'g1',name:'ج',role:'mem',amount:500,months:6,start:'2026-05',turn:4,payMode:'salary',col:{}}]});
  x.run("app.go('wallet');app.setWtab('gam');app.startGamEdit('g1');");t('تعديل جمعية من غير حساب: مابيتملاش لوحده', !x.run('gamDraft.account'));
  x=mk({officeOn:false});x.run("app.go('settings');showAddAcc=true;accDraft.name='كاش العهدة';render();");t('اسم زي حساب مكتب مخفي: ينفع', x.run("accNameUsed('كاش العهدة','')")===false&&x.run("accNameUsed('كاش','')")===true);
  t('الفاصلة في رد القراءة', x.run("[aiNum('12,50'),aiNum('1,200'),aiNum('1,200.50'),aiNum('1.200,50'),aiNum('-12,5')].join()")==='12.5,1200,1200.5,1200.5,-12.5', x.run("[aiNum('12,50'),aiNum('1,200'),aiNum('1,200.50'),aiNum('1.200,50'),aiNum('-12,5')].join()")); });

(async()=>{for(const [n,f] of B){try{await f();}catch(e){t(n+': الاختبار وقف', false, String(e&&e.message).slice(0,160));}}done();})();
