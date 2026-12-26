// الشكل ومراجعة الدفعات (تاني جزء): مسح عملية متقسّطة، و«أيوه» ناقصة في فورم الاشتراك
const {boot,seed,t,done}=require('./harness');
const EV='{stopPropagation(){}}', NOW=Date.UTC(2026,8,16,12), TX=h=>h.replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const mk=o=>{const x=boot(seed(Object.assign({monthMode:'cal'},o||{})),NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');return x;};
{ // ---- عملية من «+» اتقسطت من السجل: مسحها بيشيل القسط وفوايده، و«تراجع» بيرجّع كله
  const x=mk({});const c0=x.B('me','card'),i0=x.J('D.installments||[]').length;
  x.run("app.setBook('me');app.go('add');app.setKind('expense');app.setCat('home');draft.account='card';draft.amount='1200';draft.note='مكنسة';draft.extra=false;draft.isOwed=false;draft.hasFee=false;draft.date='2026-09-10';render();app.saveEntry()");
  const id=x.run("(D.txns.find(z=>z.note==='مكنسة')||{}).id");
  t('العملية اتسجلت من الفورم (ليها op)', !!id&&!!x.run(`D.txns.find(z=>z.id==='${id}').op`));
  x.run(`app.go('log');app.qOpen(${EV},'${id}');app.qSet('months','6');app.qSet('monthly','210');app.qSave('${id}')`);
  t('اتقسطت', x.J('D.installments').length===i0+1&&!!x.run(`D.txns.find(z=>z.id==='${id}').insBuy`));
  const insId=x.run(`D.txns.find(z=>z.id==='${id}').insBuy`),snap=x.run('JSON.stringify([D.installments,D.txns.map(z=>z.id).sort()])');
  x.run(`app.delTxn(${EV},'${id}')`);
  t('اتمسحت: القسط راح معاها', x.J('D.installments').length===i0&&!x.J('D.txns').some(z=>z.insId===insId||z.insBuy===insId), x.J('D.installments').map(z=>z.name).join());
  t('والكارت رجع زي ما كان', Math.abs(x.B('me','card')-c0)<0.005, x.B('me','card')-c0);
  x.run('app.undoLast()');t('«تراجع»: كله رجع', x.run('JSON.stringify([D.installments,D.txns.map(z=>z.id).sort()])')===snap);
}
{ // ---- فورم الاشتراك: اللي تحت «أيوه» لازم يكمل
  const base={name:'ش',owner:'me',cycle:'monthly',amount:'50',cur:'EGP',next:'2026-09-20',account:'card'};
  const go=o=>{const x=mk({subs:[]});x.run(`app.setBook('me');app.go('wallet');app.setWtab('subs');showSub=true;Object.assign(subDraft,${JSON.stringify(Object.assign({},base,o))});render()`);return [x.run('subOk()'),TX(x.run('FWHY.subsave()'))];};
  let r=go({promo:true,split:false});t('سعر مخفض فاضي: مقفول وبيقول الاتنين', r[0]===false&&/فاضل: السعر المخفض، السعر المخفض لحد إمتى/.test(r[1]), r[1]);
  r=go({promo:true,promoAmt:'30',split:false});t('السعر من غير المدة', r[0]===false&&r[1]==='فاضل: السعر المخفض لحد إمتى', r[1]);
  r=go({promo:true,promoAmt:'30',promoN:'3',split:false});t('كامل: مفتوح', r[0]===true&&r[1]==='', r[1]);
  r=go({promo:false,split:true,people:[{name:'زيزو',amount:''}]});t('اسم من غير مبلغ', r[0]===false&&/نصيبه/.test(r[1]), r[1]);
  r=go({promo:false,split:true,people:[{name:'',amount:'20'}]});t('مبلغ من غير اسم', r[0]===false&&/اسم كل واحد/.test(r[1]), r[1]);
  r=go({promo:false,split:true,people:[{name:'زيزو',amount:'80'}]});t('أكبر من القيمة', r[0]===false&&/أكبر من قيمة الاشتراك/.test(r[1]), r[1]);
  r=go({promo:false,split:true,people:[{name:'زيزو',amount:'20'},{name:'',amount:''}]});t('صف فاضي زيادة مابيقفلش', r[0]===true&&r[1]==='', r[1]);
  r=go({owner:'other',ownerName:'زيزو',promo:false,split:true,people:[{name:'',amount:''}]});t('بتاع حد تاني: «متقسم» مش بيتسأل', r[0]===true, r[1]);
}
{ // ---- تعديل اشتراك: نفس القاعدة، والقديم من غير تغيير مابيقفلش
  const S=p=>({id:'s',name:'ش',amount:50,cur:'EGP',cycle:'monthly',next:'2026-09-20',account:'card',cat:'subs',arr:false,payments:[],dues:[],people:p||[]});
  const go=p=>{const x=mk({subs:[S(p)]});x.run("app.setBook('me');app.go('wallet');app.setWtab('subs');app.startSubEdit('s')");return x;};
  let x=go([{name:'زيزو',amount:80}]);t('قديم نصيب الناس فيه أكبر: مفتوح من غير تغيير', x.run('sdOk()')===true&&x.run('FWHY.sdsave()')==='');
  x.run("app.sdPerson(0,'amount','90')");t('ولو غيّرته: مقفول والسبب ظاهر', x.run('sdOk()')===false&&/أكبر من قيمة/.test(x.run('FWHY.sdsave()')));
  x=go();x.run("sDraft.promo=true;sDraft.promoAmt='30';render()");t('سعر مخفض من غير مدة: مقفول', x.run('sdOk()')===false&&/لحد إمتى/.test(x.run('FWHY.sdsave()')), x.run('FWHY.sdsave()'));
  x.run("app.saveSubEdit('s')");t('والحفظ نفسه بيرفض', x.run('editSub')==='s');
}
{ // ---- حاجات كانت من غير اختبار
  const mkI=c=>{const s=seed({monthMode:'cal'});s.accounts.push({id:'inv',name:'محفظة أسهم',opening:c||0,scope:'me',atype:'invest',balOn:'2026-09-01'},{id:'f1',name:'صندوق يومي',opening:1000,scope:'me',atype:'save',inv:'inv',rate:20,every:'day',balOn:'2026-09-01'});return boot(s,NOW);};
  /* حساب الاستثمار كان بالسالب 300: حوّل له 1000، يبقى فيه 700 بس يتحطوا في الصندوق */
  const x=mkI(-300);x.run("D.txns.unshift({id:uid(),book:'me',date:today(),kind:'transfer',amount:1000,account:'cib',to:'inv',note:''});sortTxns();save()");
  t('«لسه برا الصندوق» مايزيدش عن اللي في الحساب', x.run("invOutX(D.accounts.find(a=>a.id==='inv')).v")===700, x.run("(invOutX(D.accounts.find(a=>a.id==='inv'))||{}).v"));
  const y=mkI(500);y.run("D.txns.unshift({id:'k1',book:'me',date:'2026-09-10',kind:'transfer',amount:100,account:'inv',to:'f1',note:''},{id:'k2',book:'me',date:'2026-09-10',kind:'transfer',amount:100,account:'cib',to:'cash',note:''});sortTxns();save()");
  t('«كرّر»: مش للتحويل القديم بين الاستثمار وصندوقه', y.run("rptOk(D.txns.find(z=>z.id==='k1'))")===false&&y.run("rptOk(D.txns.find(z=>z.id==='k2'))")===true);
  t('يوم أكبر من 31 مش تاريخ', y.run("dayQ('45/12')")===null&&y.run("dayQ('12/45')")===null&&y.run("dayQ('25/12')")!==null);
}
{ // ---- رصيد بالسالب في «دفتر المكتب»: الرقم في خانته عشان الناقص مايتقلبش
  const x=mk({});x.run("D.txns.unshift({id:'o9',book:'office',kind:'expense',amount:50,cat:'misc',item:'ورق',account:'ocash',date:'2026-09-10'});sortTxns();save();app.setBook('me');app.openSet('daftar')");
  const h=(x.V().match(/لسه فيه رصيد عهدة:.*?<\/div>/)||[''])[0];t('الأرقام في رصيد العهدة معزولة', /<span class="n">[^<]*\d/.test(h)&&!/\d/.test(h.replace(/<span class="n">.*?<\/span>/g,'')), h.slice(0,200));
}
{ // ---- البحث بإجمالي الصف مع تصنيف متختار، ومع صنف في اسمه نفس الرقم
  const x=mk({txns:[{id:'r1',book:'me',kind:'expense',amount:380,account:'cib',cat:'home',merchant:'محل',date:'2026-09-10',_q:1,items:[{name:'كيس 500',amount:228,cat:'home'},{name:'لمبة',amount:152,cat:'home'}]},{id:'r2',book:'me',kind:'expense',amount:120,account:'cash',cat:'home',date:'2026-09-10',partOf:'r1',note:'باقي الدفع',_q:2}]});
  const S=c=>{x.run(`app.setBook('me');app.go('log');fCat='${c}';q='500'`);return TX(x.run('logList()'));};
  let r=S('home');t('بتصنيف: الفاتورة كلها، 500', /مصروف 500 /.test(r)&&/لمبة/.test(r), r.slice(0,200));
  r=S('');t('من غير تصنيف: الصف كامل بـ 500 مش صنف لوحده', /مصروف 500 /.test(r), r.slice(0,200));
}
{ // ---- سنة اللي فات: يوم من السنة اللي فاتت بسنته، واللي جاي قريب من غيرها
  const y=boot(seed({monthMode:'cal'}),Date.UTC(2027,0,5,12));
  t('5 يناير: يوم من السنة اللي فاتت', y.run("dLabel('2026-02-08')")==='8 فبراير 2026'&&y.run("dLabel('2027-01-02')")==='2 يناير'&&y.run("dLabel('2027-01-04')")==='إمبارح');
  const z=boot(seed({monthMode:'cal'}),Date.UTC(2027,0,1,12));t('1 يناير: «إمبارح» من غير سنة', z.run("dLabel('2026-12-31')+dLabelY('2026-12-31')")==='إمبارحإمبارح');
  const w=boot(seed({monthMode:'cal'}),Date.UTC(2026,11,30,12));t('اللي جاي قريب من غير سنة', w.run("dLabel('2027-01-02')")==='2 يناير'&&w.run("dLabelY('2027-01-02')")==='2 يناير 2027');
  t('صورة التقفيل: «اتسوّت يوم …» بسنته', w.run("repSetLbl({result:-5,clOwn:{done:1,date:'2026-12-20'}},1)")===' — اتسوّت يوم 20 ديسمبر 2026'&&w.run("repSetLbl({result:-5,clOwn:{done:1,date:'2026-12-20'}})")===' — اتسوّت يوم 20 ديسمبر');
}
{ // ---- تحويل من رسالة بنك حسابه مش معروف: الحساب اللي طلع منه مايتعرضش يدخل عليه
  const x=mk({});x.run("nd={acct:'',to:'cib'};app.ndAcct('cib')");t('اختيار نفس الحساب بيفضّي «اتحولت لأنهي حساب»', x.run('nd.to')==='');
}
done();
