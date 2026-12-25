/* الدفعة 2 من قايمة المرحلة 3: الملاحظة كارت لوحدها، «مصاريف تدبير» و«خرج من العهدة مبلغ مختلف» و«المحل» جوه «فيها حاجة تانية؟»،
   فاتورة المكتب من غير تصنيف لكل صنف، الرصيد الحالي في «ضيف حساب»، سداد الكارت، شريط التراجع، تدبير الاشتراك في تصنيفه،
   الصفوف المقفولة، ملخص الشهر، «باقي الاختيارات»، وتبويبات المحفظة */
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12);
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const mk=(o,now)=>{const x=boot(seed(o),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.txt=()=>strip(x.V());
  x.off=id=>{const m=x.V().match(new RegExp('id="'+id+'"([^>]*)>'));return m?/ disabled/.test(m[1]):null;};
  x.T=[];x.run("globalThis.__T=[];setTimeout=(f,ms)=>{__T.push({f,ms});return __T.length;};clearTimeout=i=>{if(i)__T[i-1]=null;};");return x;};
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,300),false);}};
const E="app.go('add');app.setKind('expense');app.dset('amount','100');app.setAccount('cash');app.setCat('eatout');draft.hasFee=false;";
const EC="app.go('add');app.setKind('expense');app.dset('amount','1000');app.setAccount('card');app.setCat('devices');";
const O="app.setBook('office');app.go('add');app.oSet('amount','300');draftO.item='ورق';app.oPick?0:0;draftO.ocat='c1';draftO.hasFee=false;";
const VC=[{id:'v1',code:'111',amount:1000,expiry:'2026-12-30',added:'2026-09-01',used:false}];
const EV="{stopPropagation(){}}";
const bal=(x,id)=>Math.round(x.run("balances('me')['"+id+"']")*100)/100;

block('الملاحظة', ()=>{
  let x=mk();x.run(E+"render()");
  t('كارت لوحدها، والحفظ مستني «فيها حاجة تانية؟» بس', /ملاحظة \(اختياري\)/.test(x.V())&&x.off('entrysave')===true);
  x.run("app.dset('note','غدا');app.setExtra(false);");
  t('«لأ» مابتمسحش الملاحظة والحفظ اتفتح', x.run('draft.note')==='غدا'&&x.off('entrysave')===false);
  x.run("app['saveEntry']()");t('اتسجلت بالملاحظة', x.J('D.txns.length')===1&&x.run('D.txns[0].note')==='غدا');
  x=mk();x.run(O+"render()");t('المكتب: نفس الكارت', /ملاحظة \(اختياري\)|ملاحظات/.test(x.V()));
  x.run("app.oSet('onote','للمخزن');draftO.account='ocash';app.oSetExtra(false);");
  t('المكتب: «لأ» مابتمسحهاش', x.run('draftO.onote')==='للمخزن');
  x.run("app['oSave']()");t('المكتب: اتسجلت', x.J("D.txns.filter(t=>t.book==='office').length")===1&&x.run('D.txns[0].note')==='للمخزن', x.run('JSON.stringify(D.txns)'));
});
block('كلام محفوظ من النسخة القديمة', ()=>{
  const old=(k,d)=>{boot.raw={'masarify:draft':JSON.stringify(Object.assign({v:1,book:k==='draftO'?'office':'me',tab:'add'},{[k]:d}))};return mk();};
  let x=old('draft',{kind:'expense',amount:'50',account:'cash',cat:'eatout',note:'سندوتش',noteOn:true,extra:true,hasFee:false,date:'2026-09-25'});
  t('«أيوه» كانت للملاحظة بس: بقت «لأ»، والكلام موجود', x.run('draft.note')==='سندوتش'&&x.run('draft.extra')===false&&x.run("'noteOn' in draft")===false, x.run('JSON.stringify(draft)').slice(0,200));
  x.run("app.go('add')");t('والحفظ مفتوح', x.off('entrysave')===false);
  x=old('draft',{kind:'expense',amount:'50',account:'cash',cat:'eatout',note:'سندوتش',noteOn:true,hasDisc:true,discAmt:'5',extra:true,hasFee:false,date:'2026-09-25'});
  t('ومعاها خصم: بتفضل «أيوه»', x.run('draft.extra')===true&&x.run('draft.hasDisc')===true);
  x=old('draftO',{kind:'expense',amount:'50',item:'قهوة',account:'ocash',ocat:'c1',onote:'سندوتش',noteOn:true,extra:true,hasFee:false,date:'2026-09-25'});
  t('المكتب زيه', x.run('draftO.onote')==='سندوتش'&&x.run('draftO.extra')===false, x.run('JSON.stringify(draftO)').slice(0,250));
});
block('مصاريف التدبير', ()=>{
  let x=mk({vouchers:VC});x.run(EC+"render()");
  t('السؤال القديم مش موجود', !/ليها مصاريف تدبير|فيها مصاريف تدبير/.test(x.txt()));
  x.run("app.setExtra(true)");t('اختيار جوه «فيها حاجة تانية؟»', /app\.xtra\('arr'\)/.test(x.V())&&x.off('entrysave')===true);
  x.run("app.xtra('arr')");t('اخترته: الحفظ اتفتح', x.run('draft.arr')===true&&x.off('entrysave')===false);
  x.run("app.setAccount('cash')");t('رحت للكاش: اتشال، والسؤال رجع من غير إجابة', !x.run('draft.arr')&&x.run('draft.extra===undefined')&&!/app\.xtra\('arr'\)/.test(x.V()));
  x.run("app.setAccount('card')");t('رجعت للكارت: اختيارك رجع', x.run('draft.arr')===true&&x.run('draft.extra')===true&&x.off('entrysave')===false);
  x.run("app.xtra('disc');app.dset('discAmt','10');app.setAccount('cash');app.setAccount('card')");t('ومعاه خصم: الاتنين رجعوا', x.run('draft.arr')===true&&x.run('draft.hasDisc')===true);
  x.run("app.setAccount('cash');app.setExtra(false)");t('كاش و«لأ»: مفتوح', x.off('entrysave')===false);
  x.run("app.setAccount('card')");t('وبعدها كارت: السؤال اتفتح تاني والحفظ مقفول', x.run('draft.extra===undefined')&&x.off('entrysave')===true);
  x.run("app.setExtra(false)");t('«لأ» والكارت: مفتوح', x.off('entrysave')===false&&x.run('draft.arr')===false);
  x.run("app.setExtra(true);app.xtra('arr');app.setExtra(false)");t('«لأ» بتشيله', x.run('draft.arr')===false&&x.off('entrysave')===false);
  x.run("app.setExtra(true);app.xtra('arr');draft.vchIds=['v1'];render()");
  t('فاوتشر غطّى كله: بيستخبى ومابيقفلش الحفظ', !/app\.xtra\('arr'\)/.test(x.V())&&x.run('draft.arr')===true&&x.off('entrysave')===false);
  x.run("draft.vchIds=[];render()");t('والفاوتشر اتشال: رجع زي ما هو', /app\.xtra\('arr'\)/.test(x.V())&&x.run('draft.arr')===true);
  x.run("app['saveEntry']()");t('التدبير مستني تأكيدك: 3% من 1000', x.J('D.arrPend').length===1&&Math.abs(x.J('D.arrPend')[0].amt||x.J('D.arrPend')[0].amount)===30, x.run('JSON.stringify(D.arrPend)'));
  const id=x.run('D.txns[0].id'), a=x.run('JSON.stringify([D.txns,D.arrPend])');
  x.run(`app.go('log');app.startTxnEdit(${EV},'${id}')`);t('فتحتها تتعدل: «أيوه» والتدبير متعلّم', x.run('draft.extra')===true&&x.run('draft.arr')===true);
  x.run("app['saveEntry']()");const op=s=>s.replace(/"op":"[^"]*",?/g,'');t('حفظ من غير تغيير: زي ما كانت', op(x.run('JSON.stringify([D.txns,D.arrPend])'))===op(a));
});
block('التدبير مع التعديل', ()=>{
  const x=mk(), M="D.txns.find(t=>t.cat==='devices')", N=()=>x.J("[D.arrPend.length,D.txns.filter(t=>t.arrFee).length]").join();
  x.run(EC+"app.setExtra(true);app.xtra('arr');app['saveEntry']();document.getElementById('feein').value='30';app.confirmArr(D.arrPend[0].id)");t('التدبير اتأكد: مفيش حاجة مستنية', N()==='0,1', N());
  x.run(`app.go('log');app.startTxnEdit(${EV},${M}.id);app.setAccount('cash');app.setExtra(false);app['saveEntry']()`);
  x.run(`app.go('log');app.startTxnEdit(${EV},${M}.id);app.setAccount('card')`);t('كاش اتعدل لكارت: لازم تجاوب', x.off('entrysave')===true);
  x.run("app.setExtra(true);app.xtra('arr');app['saveEntry']()");t('التدبير مارجعش يستنى تاني', N()==='0,1'&&x.run(M+'.account')==='card', N());
  const y=mk();y.run(E+"app.setExtra(false);app['saveEntry']();app.go('log');app.startTxnEdit("+EV+",D.txns[0].id)");t('تعديل كاش من غير تغيير: مفتوح', y.off('entrysave')===false);
});
block('كارت من غير حد', ()=>{
  const x=mk({foodAmt:3000,txns:[{id:'sal',book:'me',kind:'income',amount:9000,salary:true,icat:'salary',account:'cib',date:'2026-09-02',_q:1}]});
  x.run("app.go('wallet');app.setWtab('accounts');showAddAcc=true;render();app.accSet('name','كارت تاني');app.accType('credit');app.accPickSec(false);app.accPickIns(false);app.accPickStamp(false);app.accSet('bal','1200');app.addAccount();");
  const id=x.run('D.accounts[D.accounts.length-1].id');x.run(`app.startPayCard('${id}');app.setPayCardFrom('cib');render();app.doPayCard('${id}',payCardDue('${id}'))`);
  t('سددت الـ1200', x.J(`cardDebt(D.accounts[D.accounts.length-1])`)===0);
  x.run(`app.go('add');app.setKind('expense');app.dset('amount','500');app.setAccount('${id}');app.setCat(foodCatIds()[0]);app.setExtra(false);app['saveEntry']()`);
  t('أكل بـ500 على الكارت لسه ماتسددش: فلوس الأكل زي ما هي', x.J('partsView().food.left')===3000&&x.J('cardDebt(D.accounts[D.accounts.length-1])')===500, x.run('JSON.stringify(partsView().food)'));
});
block('المكتب: المبلغ المختلف والمحل', ()=>{
  let x=mk();x.run(O+"draftO.account='ocash';app.oSetExtra(true)");
  t('الاختيارين موجودين والحفظ مقفول', /app\.oXtra\('paid'\)/.test(x.V())&&/app\.oXtra\('place'\)/.test(x.V())&&x.off('osavebtn')!==false);
  x.run("app.oXtra('paid')");t('فتحت المبلغ وسبته فاضي: مقفول', x.J('extraMiss?1:0')===1&&/disabled/.test((x.V().match(/<button[^>]*app\.oSave\(\)[^>]*>/)||[''])[0]));
  x.run("app.oSet('paid','320');render()");const dis=()=>/disabled/.test((x.V().match(/<button[^>]*app\.oSave\(\)[^>]*>/)||['disabled'])[0]);
  t('الفرق 20 داخل على كاش', !dis()&&x.txt().indexOf('هيتسجل عليه 320 في سطر واحد، و 20 هيدخل رصيدك')>-1);
  x.run("app.oXtra('paid')");t('شيلته: اتمسح هو وحساب الفرق', !x.run('draftO.paid')&&!x.run('draftO.diffTo'));
  x.run("app.oXtra('place')");t('المحل فاضي: مقفول', dis());
  x.run("app.oSet('place','مكتبة');render()");t('كتبته: مفتوح', !dis());
  x.run("app['oSave']()");t('اتسجل بالمحل', x.run('D.txns[0].place')==='مكتبة');
  x.run(`app.go('log');app.startTxnEdit(${EV},D.txns[0].id)`);t('التعديل بيفتح عليه', x.run('draftO.extra')===true&&x.run('draftO.placeOn')===true&&/value="مكتبة"/.test(x.V()));
  x.run("app.oSetExtra(false)");t('«لأ» بتمسحه', !x.run('draftO.place'));
});
block('المحل في الدخل والتحويل', ()=>{
  const x=mk();x.run("app.go('add');app.setKind('income');render()");t('الدخل: مفيش محل', !/المحل أو المكان/.test(x.V()));
  x.run("draft.place='فرع';render()");t('متسجل من قبل: باين', /المحل أو المكان/.test(x.V()));
  x.run("draft=newDraft();app.setKind('transfer');render()");t('التحويل: مفيش محل', !/المحل أو المكان/.test(x.V()));
  x.run("app.setKind('expense');render()");t('المصروف: موجود', /المحل أو المكان/.test(x.V()));
});
block('عائد الشهادات', ()=>{
  const x=mk({txns:[{id:'c',book:'me',kind:'income',icat:'certint',amount:150,account:'cib',date:'2026-09-10',note:'عائد',_q:1}]});
  x.run("app.go('add');app.setKind('income');openRow={icat:'all'};render()");t('مش في فورم الدخل', x.J("icatPickL('').filter(c=>c.id==='certint').length")===0&&!/>عائد الشهادات</.test(x.V()));
  t('سجل قديم عليه: بيفضل باين له', x.J("icatPickL('certint').filter(c=>c.id==='certint').length")===1);
});
block('فاتورة المكتب', ()=>{
  const S="scan=Object.assign(scan0(),{stage:'review',merchant:'محل',date:today(),account:'ocash',ocat:'c1',item:'أدوات',split:false,hasFee:false,extra:false,items:[{name:'ورق',amount:50,cat:'',raw:'WARAQ'},{name:'حبر',amount:70,cat:'',raw:'HEBR'}]});tab='scan';render();";
  const x=mk({scanLearn:{}});x.run("D.scanLearn[rawKey('WARAQ')]={n:'ورق',c:'devices'};app.setBook('office');"+S);
  t('من غير «اختار تصنيف»', !/rneed|>التصنيف<\/option>/.test(x.V())&&/id="catneed" style="display:none"/.test(x.V())&&!x.run('scanCatMissing()'));
  x.run("app['saveReceipt']()");const T=x.J('D.txns[0]');t('اتسجلت 120', T&&T.amount===120&&T.items.length===2&&T.book==='office', JSON.stringify(T));
  t('اللي اتعلمه عن الصنف لسه موجود', x.run("D.scanLearn[rawKey('WARAQ')].c")==='devices');
  x.run("app.go('log');app.toggleTxn(D.txns[0].id)");t('السجل: الأصناف من غير تصنيف', /ورق/.test(x.V())&&!/حاجات تانية/.test(x.txt()));
  x.run(`app.startTxnEdit(${EV},D.txns[0].id);app['saveReceipt']()`);t('تعديل من غير تغيير', x.J('D.txns.length')===1&&x.J('D.txns[0].amount')===120);
  const y=mk();y.run(S.replace("ocash","cash"));t('فاتورتي أنا: التصنيف لسه مطلوب', y.run('scanCatMissing()')===true);
});
block('ضيف حساب', ()=>{
  let x=mk();const open="app.go('wallet');app.setWtab('accounts');showAddAcc=true;render();", btn=()=>(x.V().match(/<button[^>]*app\.addAccount\(\)[^>]*>/)||[''])[0];
  x.run(open+"app.accSet('name','محفظة تانية');app.accType('wallet');");
  t('بيسأل الرصيد الحالي وهو لازم', /الرصيد الحالي/.test(x.V())&&/ disabled/.test(btn())&&/الرصيد الحالي/.test(x.pay('addAccount')));
  const n0=x.J('D.accounts.length');x.run("app.addAccount()");t('من غير رصيد: مابيتضافش', x.J('D.accounts.length')===n0);
  x.run("app.accSet('bal','250.5');render()");t('اللي كتبته بيفضل بعد الرسم', /id="newbal"[^>]*value="250.5"/.test(x.V()));
  x.run("app.addAccount()");t('الرصيد 250.5', bal(x,x.run('D.accounts[D.accounts.length-1].id'))===250.5);
  t('الفورم فضي', x.run('accDraft.bal')===''&&x.run('accDraft.name')==='');
  x.run(open+"app.accSet('name','فاضي');app.accType('cash');app.accSet('bal','0');app.addAccount()");t('صفر مسموح', x.J('D.accounts.length')===n0+2&&bal(x,x.run('D.accounts[D.accounts.length-1].id'))===0);
  x.run(open+"app.accSet('name','كارت تاني');app.accSet('bal','70');app.accType('credit');");
  t('الكارت: بيسأل عليك كام، والرقم القديم اتمسح', /عليك كام للكارت دلوقتي؟/.test(x.V())&&x.run('accDraft.bal')==='');
  x.run("app.accPickSec(false);app.accPickIns(false);app.accPickStamp(false);app.accSet('limit','10000');app.accSet('bal','1200');app.addAccount()");
  const c=x.J('D.accounts[D.accounts.length-1]');
  t('الكارت: المتاح 8800 وعليك 1200', c.limit===10000&&c.opening===8800&&x.run("cardDebt(D.accounts[D.accounts.length-1])")===1200&&c.balOn==='2026-09-25', JSON.stringify(c));
  t('ومفيش كشف فات ميعاده', !/فات ميعاد/.test((x.run("app.go('home')"),x.txt())));
  x=mk();x.run(open+"app.accSet('name','توفير');app.accType('save');app.svSet('new','saveRate','12',1);app.svSet('new','saveStart','2026-07-01',1);app.accSet('bal','20000');app.addAccount();");
  let sv=x.run('D.accounts[D.accounts.length-1].id');const row=()=>(x.run("app.go('home')"),(x.txt().match(/توفير ([\d,.]+)/)||[])[1]);t('ادخار بدأ من شهور: الشاشة فيها اللي كتبته بالظبط', row()==='20,000', row());
  x.run("render();saveAccrueAll();render();");t('وبيفضل كده بعد الرسم', row()==='20,000', row());
  t('والعائد اللي فات متسجل جوه الرقم', x.J("D.txns.filter(t=>t.account==='"+sv+"'&&t.saveInt).length")===2&&x.J("D.accounts[D.accounts.length-1].opening")<20000);
  x.run("app.goAccounts();editAcct='"+sv+"';render()");t('«الرصيد الحالي» بيفتح على نفس رقم الشاشة', /id="balin"[^>]*value="20000"/.test(x.V()));
  x.run("document.getElementById('balin').value='25000';app.setBalance('"+sv+"')");t('ظبّطته على 25000: الشاشة 25,000', row()==='25,000', row());
  x.run("app.goAccounts();editAcct='"+sv+"';render()");const op0=x.J("D.accounts[D.accounts.length-1].opening");x.run("document.getElementById('balin').value='25000';app.setBalance('"+sv+"')");t('ظبّطته من غير تغيير: مفيش حاجة اتغيرت', x.J("D.accounts[D.accounts.length-1].opening")===op0);
});
block('سداد الكارت', ()=>{
  const ins=[{id:'i',name:'جهاز',monthly:1000,months:6,paid:0,account:'cib',src:'card',start:'2026-09-22',payments:[]}];
  const T=[{id:'b',book:'me',kind:'expense',amount:500,cat:'eatout',account:'card',date:'2026-09-21',_q:1}];
  let x=mk({installments:ins,txns:T.concat([{id:'p',book:'me',kind:'expense',amount:6000,cat:'devices',account:'card',date:'2026-09-22',_q:2}])});
  x.run("app.goAccounts();app.startPayCard('card')");const io=x.J("insOnAccount('card')");
  t('فيه أقساط وغيرها: بيبدأ «من غير الأقساط» بـ500', io===6000&&x.run('payCard.mode')==='noins'&&x.J("payCardAmt('card',payCardDue('card'))")===500, io+' '+x.run('payCard.mode'));
  x.run("app.goPayCard('card')");t('ومن التنبيه زيه', x.run('payCard.mode')==='noins');
  x=mk({txns:T});x.run("app.goAccounts();app.startPayCard('card')");t('من غير أقساط: «المبلغ كله»', x.run('payCard.mode')==='full'&&!/من غير الأقساط/.test(x.V()));
});
block('شريط التراجع', ()=>{
  const x=mk({txns:[{id:'a',book:'me',kind:'expense',amount:10,cat:'eatout',account:'cash',date:'2026-09-24',_q:1}]});
  const pill=()=>x.doc.getElementById('undopill').innerHTML, tm=()=>x.J("__T.map((z,i)=>z&&z.ms===5000?i:-1).filter(i=>i>-1)");
  x.run(E+"app.setExtra(false);app['saveEntry']()");
  t('ظاهر وليه ميعاد 5 ثواني واحد', /تراجع/.test(pill())&&tm().length===1, tm().join());
  x.run('render();render();');t('الرسم مابيزودش ميعاد', tm().length===1);
  x.run('app.undoAskOn()');t('وهو بيسأل «ترجّع»: مفيش ميعاد', tm().length===0&&/ترجّع/.test(pill()));
  x.run('app.undoNo()');t('«لأ»: الميعاد بدأ من جديد', tm().length===1);
  const a=tm()[0];x.run(E+"app.setExtra(false);app['saveEntry']()");t('عملية جديدة: ميعاد جديد بدل القديم', tm().length===1&&tm()[0]>a);
  x.run('__T['+tm()[0]+'].f()');t('الـ5 ثواني عدت: اختفى', pill()==='');
  x.run('render()');t('ومابيرجعش مع الرسم', pill()==='');
});
block('تدبير الاشتراك', ()=>{
  const S=()=>({subs:[{id:'s',name:'برنامج',amount:200,cycle:'monthly',next:'2026-10-10',account:'card',cat:'subs',payments:[{d:'2026-09-10',t:'p',feeTxn:'f',fee:6,paid:200}]},
      {id:'w',name:'لعبة',amount:100,cycle:'monthly',next:'2026-10-11',account:'card',cat:'subs',owner:'other',ownerName:'سامي',payments:[{d:'2026-09-11',t:'q',feeTxn:'g',fee:3,paid:100}]}],
    txns:[{id:'p',book:'me',kind:'expense',amount:200,cat:'subs',account:'card',date:'2026-09-10',note:'برنامج',_q:1},
      {id:'f',book:'me',kind:'expense',amount:6,cat:'fees',account:'card',date:'2026-09-12',arrFee:true,note:'مصاريف تدبير — برنامج',_q:2},
      {id:'q',book:'me',kind:'expense',amount:100,cat:'lentcat',account:'card',date:'2026-09-11',note:'لعبة',_q:3},
      {id:'g',book:'me',kind:'expense',amount:3,cat:'fees',account:'card',date:'2026-09-13',note:'مصاريف تدبير — لعبة',_q:4},
      {id:'d',book:'me',kind:'expense',amount:1000,cat:'devices',account:'card',date:'2026-09-14',note:'سماعة',_q:5},
      {id:'h',book:'me',kind:'expense',amount:30,cat:'fees',account:'card',date:'2026-09-16',arrFee:true,arrOf:'d',note:'مصاريف تدبير — سماعة',_q:6}]});
  const x=mk(S()), cats=()=>{const o={};x.J("periodSummary('2026-09-01','2026-09-30').byCat").forEach(e=>{o[e[0]]=e[1];});return o;}, L=()=>x.J("['f','g','h'].map(i=>liabOf(D.txns.find(t=>t.id===i)))").join();
  let c=cats();t('الاشتراكات 209 (200 + 6 + 3)، والرسوم 30 بس', c.subs===209&&c.fees===30&&c.devices===1000, JSON.stringify(c));
  const l0=L();t('الالتزامات زي ما هي', l0==='6,3,0', l0);
  x.run("app.go('log');fCat='fees';render()");t('فلتر «عمولات ورسوم»: تدبير السماعة بس', /سماعة/.test(x.V())&&!/برنامج/.test(x.V())&&/مصروف <span class="n">30</.test(x.V()));
  x.run("fCat='subs';render()");t('فلتر «اشتراكات»: 209', /مصروف <span class="n">209</.test(x.V()), x.txt().slice(0,300));
  x.run("fCat='';app.delSub('s');app.delSub('w')");c=cats();t('مسحت الاشتراكات: نفس الأرقام', c.subs===209&&c.fees===30&&L()===l0, JSON.stringify(c)+L());
  x.run(`app.go('log');app.toggleTxn('f');app.startTxnEdit(${EV},'f')`);t('تعديل التدبير: بيقول تصنيفه', /بيتحسب في «اشتراكات» مع اشتراكه/.test(x.V()));
  const y=mk(S());y.run("app.toggleCats&&app.go('home');catsOpen=true;render()");t('الرئيسية زي الملخص', y.J("monthStats().byCat.find(e=>e[0]==='subs')[1]")===209);
});
block('تدبير الباقة القديمة', ()=>{
  [['me',{}],['other',{owner:'other',ownerName:'سامي'}]].forEach(([w,o])=>{
    const x=mk({subs:[Object.assign({id:'s',name:'برنامج',amount:1000,cycle:'monthly',cur:'EGP',next:'2026-10-10',account:'card',cat:'subs',arr:true,payments:[{d:'2026-09-10',t:'p',feeTxn:'f',fee:30,paid:1000}]},o)],
      txns:[{id:'p',book:'me',kind:'expense',amount:1000,cat:w==='me'?'subs':'lentcat',account:'card',date:'2026-09-10',note:'برنامج',_q:1},{id:'f',book:'me',kind:'expense',amount:30,cat:'fees',account:'card',date:'2026-09-12',arrFee:true,note:'مصاريف تدبير — برنامج',_q:2}]});
    const C=()=>{const o={};x.J("periodSummary('2026-09-01','2026-09-30').byCat").forEach(e=>{o[e[0]]=e[1];});return o;};
    x.run("app.startUpgrade('s');app.upSet('amount','2000');app.upSet('refund','600');app.doUpgrade('s')");
    /* 30 دفعهم − 18 راجعين = 12، ومعاهم 1000 + 2000 − 600 لو الاشتراك بتاعي */
    const want=w==='me'?2412:12;let c=C();t(w+': التدبير الراجع في «اشتراكات»', c.subs===want&&!c.fees, JSON.stringify(c));
    x.run("app.refArrived(D.txns.find(t=>t.refWait&&!t.refFee).id)");c=C();t(w+': وبعد «وصل» كمان', c.subs===want&&!c.fees, JSON.stringify(c));});
  const x=mk({subs:[{id:'s',name:'برنامج',amount:1000,cycle:'monthly',next:'2026-10-10',account:'card',cat:'subs',payments:[{d:'2026-09-10',t:'p',feeTxn:'f',fee:30,paid:1000}]}],
    txns:[{id:'p',book:'me',kind:'expense',amount:1000,cat:'subs',account:'card',date:'2026-09-10',note:'برنامج',_q:1},{id:'f',book:'me',kind:'expense',amount:30,cat:'fees',account:'card',date:'2026-09-12',note:'مصاريف تدبير — برنامج',_q:2}]});
  x.run(`app.delSub('s');confirmKey='txnp';app.delTxn(${EV},'p')`);t('مسحت الاشتراك وبعده الدفعة: التدبير اتمسح معاها', x.J('D.txns.length')===0, x.run('JSON.stringify(D.txns)'));
});
block('صفوف مقفولة', ()=>{
  const it=n=>({name:n,amount:20,cat:'snacks'}), P={};
  let x=mk({cutPick:{},txns:[{id:'a',book:'me',kind:'expense',amount:100,cat:'snacks',account:'cash',date:'2026-09-20',_q:1,items:['شيبسي','كولا','مصاصة','بونبون','لبان'].map(it)}]});
  x.run("['شيبسي','كولا','مصاصة','بونبون','لبان'].forEach(n=>D.cutPick[lvKey(n)]='quit');app.go('home')");
  t('الرئيسية: 3 وبعدها «شوف الباقي (2)»', /شوف الباقي \(2\)/.test(x.V())&&/مصاصة/.test(x.V())&&!/لبان/.test(x.V()));
  x.run("app.lvMore('home')");t('فتحته: الخمسة', /لبان/.test(x.V())&&/أول 3 بس/.test(x.V()));
  x.run("app.go('log');app.go('home')");t('سيبت الشاشة ورجعت: مقفول', !/لبان/.test(x.V()));
  x.run("['بونبون','لبان'].forEach(n=>delete D.cutPick[lvKey(n)]);render()");t('3 بس: مفيش زرار', !/شوف الباقي/.test(x.V()));
  x=mk({vouchers:VC.concat([{id:'v2',code:'222',amount:50,expiry:'2026-09-01',used:false},{id:'v3',code:'333',amount:60,expiry:'2026-12-01',used:true,usedOn:'2026-09-02'}])});
  x.run("app.goVouchers()");t('اللي انتهى واللي استخدمته في صف مقفول', /فاوتشرات خلصت <span class="mini">· 2</.test(x.V())&&/>111</.test(x.V())&&!/>222<|>333</.test(x.V()));
  x.run("app.lvMore('vch')");t('بيفتحوا', />222</.test(x.V())&&/>333</.test(x.V()));
});
block('ملخص الشهر', ()=>{
  const x=mk({cutPick:{},cutPickCat:{snacks:'quit'},txns:[
    {id:'a',book:'me',kind:'expense',amount:90,cat:'snacks',account:'cash',date:'2026-09-10',_q:1,items:[{name:'شيبسي 100 جرام',amount:30,cat:'snacks'},{name:'كيكة',amount:60,cat:'snacks'}]},
    {id:'b',book:'me',kind:'expense',amount:50,cat:'snacks',account:'cash',date:'2026-09-12',_q:2,items:[{name:'شيبسي 50 جرام',amount:20,cat:'snacks'},{name:'لب',amount:30,cat:'snacks'}]}]});
  x.run("D.cutPick[lvKey('شيبسي')]='less';D.cutPick[lvKey('لب')]='none';");const h=x.run("lvSumHtml({from:'2026-09-01',to:'2026-09-30'})"), s=strip(h);
  t('الصنف بحجمين صف واحد، واختياره بيكسب على تصنيفه', /شيبسي أقلله · مرتين 50/.test(s)&&/كل «سناكس وحلويات» أبطّله · مرة واحدة 60/.test(s), s);
  t('اللي عليه «لأ» مش فيه، والأكبر الأول', !/لب </.test(h)&&s.indexOf('كل «')<s.indexOf('شيبسي'));
  const S=x.J("lvStats('2026-09-01','2026-09-30')");t('نفس أرقام الرئيسية', S.less.amount===50&&S.quit.amount===60);
  t('مفيش «ممكن تقلل من»', !/ممكن تقلل/.test(x.run("sumBody({from:'2026-09-01',to:'2026-09-30'})")));
});
block('الاستثمار والتبويبات', ()=>{
  const x=mk();x.run("D.accounts.push({id:'iv',name:'منصة',opening:1000,scope:'me',atype:'invest',inv:0},{id:'fd',name:'صندوق',opening:500,scope:'me',atype:'save',inv:'iv',saveStart:'2026-09-01',saveRate:10,saveRates:[{from:'2026-09-01',rate:10}],saveFreq:'day'});app.go('assets');app.setAtab('inv');");
  const has=k=>x.V().indexOf("app.invGo('iv','"+k+"')")>-1;
  t('باين تلاتة بس', has('in')&&has('tofund')&&has('rev')&&!['out','fund','fromfund','buy','cfg'].some(has)&&/باقي الاختيارات/.test(x.V()));
  x.run("app.invMore('iv')");t('بيفتح الباقي', ['out','fund','fromfund','buy','cfg'].every(has));
  x.run("app.invGo('iv','out');app.invMore('iv')");t('قفلته وفورمة منه مفتوحة: اتقفلت معاه', !has('out')&&x.run('invF===null'));
  x.run("app.invMore('iv');app.go('home');app.go('assets');app.setAtab('inv')");t('بيرجع مقفول لما تسيب الشاشة', !has('out'));
  x.run("app.go('wallet')");t('التبويبات بالترتيب الجديد', (x.V().match(/class="mpill[^"]*"[^>]*>([^<]+)/g)||[]).map(s=>s.replace(/.*>/,'')).join()==='الحسابات,الاشتراكات,مركباتي,الفاوتشرات,الأقساط,الجمعيات');
});
done();
