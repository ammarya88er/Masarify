// المراجعة الشاملة، المرحلة 1 — المكتب: الفلوس اللي بينك وبين العهدة، التعديل والمسح، التقفيل وإلغاؤه، والصنف اللي بيتنقل للمكتب
const {boot,seed,t,done}=require('./harness');
const E='{stopPropagation(){}}';
const S=(o)=>{const s=seed(o||{});if(!(o&&o.keep)){s.accounts[1].openingOffice=0;s.accounts[3].openingOffice=0;}return s;};
function W(s){const x=boot(s||S());x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.of=o=>x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),${JSON.stringify(o)});draftO.ocatPicked=true;app.oSave()`);
  x.flt=(a,d)=>x.of({kind:'float',amount:String(a),account:'ocash',date:d||'2026-09-20'});
  x.exp=(a,d,own)=>x.of(Object.assign({kind:'expense',item:'ورق',ocat:'c1',amount:String(a),account:'ocash',date:d||'2026-09-21',hasFee:false,extra:!!own},own?{mine:true,mineAll:true,mineFrom:'cash'}:{}));
  x.mine=(a)=>x.run(`app.setBook('me');app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('repair');app.dset('amount','${a}');app.setFromFloat(true);app.dset('floatAmt','${a}');draft.floatAcct='ocash';app.saveEntry();`);
  x.loan=(v,js)=>{x.run(`app.setBook('office');app.go('home');app.goLoans();${js||''}`);x.doc.getElementById('loanin').value=String(v);x.run('app.settleLoan()');};
  x.close=(d,m)=>x.run(`app.setBook('office');app.go('close');app.setCloseTo('${d}');app.setCloseMode('${m||'carry'}');app.setCloseCash('cash');app.setCloseFee(false);app.closePeriod();`);
  x.b=()=>{const m=x.J("balances('me')"),o=x.J("balances('office')");return [m.cash,m.cib,o.ocash,o.cib].join();};
  x.line=i=>x.J(`D.closings.map(c=>closeLine(c).replace(/<[^>]+>/g,''))`)[i||0];
  x.lone=()=>x.J("(()=>{const L={};D.txns.forEach(t=>{if(t.link)L[t.link]=(L[t.link]||0)+1;});return Object.keys(L).filter(k=>L[k]<2).length;})()");
  x.txt=()=>x.V().replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');return x;}
const clean=s=>{const o=JSON.parse(s);delete o._sv;return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));};
const undoOk=(x,act)=>{const b=clean(x.run('JSON.stringify(D)'));act();const c=clean(x.run('JSON.stringify(D)'));x.run('app.undoLast()');return c!==b&&clean(x.run('JSON.stringify(D)'))===b;};

{ // 1: العهدة عليها ليك 100، وخدت 40 كاش منها لمصروف ليك: الـ40 لازم تطلع من كاش العهدة
  const x=W();x.flt(3000);x.exp(100,'',true);t('ليك 100', x.J('loanNow()')===-100&&x.b()==='4900,10000,3000,0', x.b());
  x.mine(40);t('بعد الـ40: ليك 60', x.J('loanNow()')===-60, x.b());
  x.loan(60,"app.flPaySet_bfrom('ocash');");t('خدت الـ60: كاش العهدة 2900 وكاشك 4960', x.b()==='4960,10000,2900,0'&&x.J('loanNow()')===0, x.b());t('ومفيش سطر ربطه لوحده', x.lone()===0);
  const id=x.run("D.txns.find(t=>t.book==='me'&&t.flBack).id");t('مسحها بيرجّع كل حاجة: ليك 60', (x.run(`app.delTxn(${E},'${id}')`),x.J('loanNow()')===-60&&x.b()==='4900,10000,3000,0'), x.b()); }
{ // وقبل التقفيل: الـ40 بتطلع من العهدة والباقي 60 بيفضل على التقفيل
  const x=W();x.flt(3000);x.exp(100,'2026-09-21',true);x.mine(40);x.run("D.txns.forEach(t=>{t.date='2026-09-22';});D.floatLoans.forEach(l=>l.date='2026-09-22');save();");
  x.close('2026-09-23');t('كاش العهدة 2960 وليك 60 على التقفيل', x.b()==='4900,10000,2960,0'&&x.J('oldOwed().map(o=>o.rem)').join()==='60', x.b()+' '+x.run('JSON.stringify(oldOwed())'));t('مفيش سطر ربطه لوحده', x.lone()===0);
  x.run('app.undoClose()');t('إلغاء التقفيل بيرجّعها 3000 وليك 60', x.b()==='4900,10000,3000,0'&&x.J('loanNow()')===-60, x.b()); }
{ // 2: رجّعت من البنك اللي خدته كاش
  const x=W(S({keep:1}));x.mine(300);x.loan(500,"app.flPaySet_from('cib');app.flPaySet_to('cib');");t('أكتر من اللي عليك: مابيتسجلش وبيقول', x.J('loanNow()')===300&&/أكتر من اللي عليك/.test(x.run('_lastToast')));
  x.loan(300,"app.flPaySet_from('cib');app.flPaySet_to('cib');");t('رجّعت 300 من البنك', x.b()==='5000,9700,2700,20300'&&x.J('loanNow()')===0, x.b());
  const id=x.run("D.txns.find(t=>t.flOut).id");t('مسحها وتراجع بالظبط', undoOk(x,()=>x.run(`app.delTxn(${E},'${id}')`)));
  x.run(`app.delTxn(${E},'${id}')`);t('مسحها: عليك 300 والأرصدة زي ما كانت', x.J('loanNow()')===300&&x.b()==='5000,10000,3000,20000'&&x.lone()===0, x.b());
  x.loan(300,"app.flPaySet_from('cib');app.flPaySet_to('cib');");const i2=x.run("D.txns.find(t=>t.flOut).id");x.run(`app.startTxnEdit(${E},'${i2}');eTxn.amount='200';app.saveTxnEdit('${i2}')`);
  t('عدّلتها لـ200: لسه عليك 100، والنقل بين حسابات العهدة 200', x.J('loanNow()')===100&&x.b()==='5000,9800,2800,20200', x.b()); }
{ // 3: تقفيل اتلغى بعد ما فلوسك وصلتلك
  for(const how of ['got','take']){const x=W();x.flt(1000);x.exp(300,'2026-09-21');x.exp(100,'2026-09-22',true);x.close('2026-09-23');t('عليها ليك 100 ('+how+')', x.J('oldOwed().map(o=>o.rem)').join()==='100');
    const c=x.run('D.closings[0].id');x.run(how==='got'?`app.go('home');app.clOpen('got','${c}');app.clHow('cash');app.clGot('${c}')`:`app.go('home');app.clOpen('cl','${c}');app.flPaySet_bfrom('ocash');app.clTake('${c}')`);
    const b=x.b();x.run('app.undoClose()');t('إلغاء التقفيل: مفيش دين تاني', x.J('loanNow()')===0&&x.b()===b, x.b());x.close('2026-09-23');
    t('قفلت تاني: مابيرجعش عليها ليك', x.J('oldOwed().length')===0&&x.J('loanBalance()')===0&&x.b()===b&&x.line()==='صرفت 400 · فضل معاك 600 · اتنقل', x.line()+' '+x.b()); } }
{ // 4: «وصل» اتعدلت لمبلغ أقل
  const x=W();x.flt(1000);x.exp(100,'2026-09-22',true);x.close('2026-09-23');const c=x.run('D.closings[0].id');x.run(`app.go('home');app.clOpen('got','${c}');app.clHow('cash');app.clGot('${c}')`);
  const id=x.run("(D.txns.find(t=>t.clBack||t.oldCl||t.flBack)||{}).id");x.run(`app.startTxnEdit(${E},'${id}');eTxn.amount='70';app.saveTxnEdit('${id}')`);t('اتعدلت لـ70: لسه 30', x.J('oldOwed().map(o=>o.rem)').join()==='30', x.run('JSON.stringify([oldOwed(),D.txns.map(t=>[t.amount,t.note])])')); }
{ // 5: رسوم المكتب
  const x=W(S({keep:1}));x.of({kind:'expense',item:'ورق',ocat:'c1',amount:'2000',account:'cib',date:'2026-09-25',hasFee:true,feeAmt:'20'});t('رسوم ليك 20', x.J('ofeeBalance()')===20);
  x.run("ofeeMode='full';app.setOfeeAcct('ocash');app.setOfeeTo('cash');app.takeOfee()");const b=x.b();t('خدتها', x.J('ofeeBalance()')===0);
  for(const bk of ['office','me']){const id=x.run(`D.txns.find(t=>t.book==='${bk}'&&(t.note||'').indexOf(t.book==='office'?'رسوم':'استرداد رسوم')===0).id`);t('مسح السطر من '+(bk==='me'?'فلوسي':'المكتب')+' وتراجع', undoOk(x,()=>{x.run(`app.delTxn(${E},'${id}')`);t('  الرسوم رجعت ليك والسطرين اتشالوا', x.J('ofeeBalance()')===20&&x.lone()===0&&x.J('D.txns.filter(t=>/^استرداد رسوم/.test(t.note||"")||(t.book==="office"&&/^رسوم/.test(t.note||""))).length')===0);}));}
  t('والأرصدة زي ما كانت', x.b()===b); }
{ // 6: حساب المكتب بالسالب وكمّلته من فلوسك
  const x=W();x.of({kind:'float',amount:'1000',account:'cib',date:'2026-09-20'});x.flt(100);x.exp(100);x.run(`app.delTxn(${E},D.txns.find(t=>t.kind==='float'&&t.amount===100).id)`);const b=x.b(), of0=x.J("balances('office').ocash");x.run("app.go('home');alertsOpen=true;app.negOpen('ocash');app.negSave('ocash')");
  const id=x.run("(D.txns.find(t=>/كمّلت/.test(t.note||''))||{}).id");t('اتسجل على المكتب ليك', of0<0&&!!id&&x.J("balances('office').ocash")===0&&x.J('loanBalance()')===of0, of0);x.run(`app.delTxn(${E},'${id}')`);t('مسح سطر بيشيل العملية كلها', x.b()===b&&x.lone()===0&&x.J('loanBalance()')===0, x.b()+' '+b); }
{ // 7: صنف من فاتورة عليها خصم اتنقل للمكتب
  const x=W(S({keep:1}));x.run(`app.go('scan');app.manualBill();scan.items=[{name:'شاي',amount:100,cat:'other'},{name:'ورق',amount:300,cat:'other'}];Object.assign(scan,{account:'cash',merchant:'محل',date:'2026-09-25',hasFee:false,discOn:true,disc:'40'});app.saveReceipt()`);
  const c=()=>x.J("balances('me').cash+(balances('office').cash||0)"), id=x.run("D.txns.find(t=>t.items).id"), b=c();t('دفعت 360', x.J(`D.txns.find(t=>t.id==='${id}').amount`)===360);x.run(`app.eItemOffice('${id}',1)`);
  t('المكتب 270 وانت 90، ومجموع الكاش زي ما هو', x.J("D.txns.filter(t=>t.kind==='expense').map(t=>t.amount).sort()").join()==='270,90'&&c()===b, x.run('JSON.stringify(D.txns)'));t('الخصم اللي فاضل عليك 10', x.J(`D.txns.find(t=>t.id==='${id}').discount`)==10);
  x.run(`app.delTxn(${E},D.txns.find(t=>t.itemOf).id)`);t('مسح سطر المكتب: الفاتورة 360 وخصمها 40', x.J(`(t=>[t.amount,t.discount,t.items.length])(D.txns.find(t=>t.id==='${id}'))`).join()==='360,40,2'&&c()===b); }
{ // 8: قفلت بـ«سدّدت الباقي» ولسه في عهدة مع حد
  const x=W();x.flt(1000);x.exp(200);x.run("app.go('home');app.hdOpen('new','give');app.hdSet('who','عادل');app.hdAcc('ocash');app.hdDate('2026-09-21');app.hdSet('amt','300');app.hdGiveSave();");
  x.run("app.go('close');app.closeTog();app.setCloseTo('2026-09-22');app.setCloseMode('settle');app.setCloseCash('cash');app.setCloseFee(false);");
  t('الفورم بيقول الـ300 لسه معاه', /لسه 300 من العهدة مع عادل/.test(x.txt()));x.run('app.closePeriod()');t('والتقفيل كمان', x.line()==='صرفت 200 · فضل معاك 800 · اتسدد منهم 500، و300 لسه مع عادل', x.line());t('ورصيده لسه 300', x.J("bookTotal('office')")===300);
  const y=W();y.flt(1000);y.exp(200);y.close('2026-09-22','settle');t('من غير حد: «اتسدد» زي ما هي', y.line()==='صرفت 200 · فضل معاك 800 · اتسدد', y.line()); }
{ // 9: مسح حساب عليه حركات في تقفيل
  const s=S();s.accounts.push({id:'obank',name:'بنك العهدة',opening:0,openingOffice:0,scope:'office',atype:'bank'});const x=W(s);x.of({kind:'float',amount:'1000',account:'obank',date:'2026-09-20'});x.of({kind:'expense',item:'ورق',ocat:'c1',amount:'1000',account:'obank',date:'2026-09-21',hasFee:false});
  x.close('2026-09-22');x.run("globalThis.__al=[];globalThis.alert=m=>__al.push(m)");x.run("app.delAccount('obank')");t('مابيتمسحش وبيقول ليه', x.J("D.accounts.some(a=>a.id==='obank')")&&/تقفيل/.test(x.J('__al').join()), x.run('JSON.stringify(__al)'));
  t('والتقفيل القديم زي ما هو', x.J('(r=>[r.floatsTotal,r.spent])(officeReport(D.closings[0].from,D.closings[0].to))').join()==='1000,1000'); }
{ // خدت 40 من العهدة واتخصمت من اللي ليك، وبعدها المصروف اتمسح أو قلّ
  const mk=()=>{const x=W();x.flt(3000);x.exp(100,'',true);x.mine(40);x.loan(60,"app.flPaySet_bfrom('ocash');");return x;}, id=x=>x.run("D.txns.find(t=>t.cat==='repair').id"), take=x=>x.loan(-x.J('loanNow()'),"app.flPaySet_bfrom('ocash');");
  { const x=mk();t('المسح بيترجع بالظبط', undoOk(x,()=>x.run(`app.delTxn(${E},'${id(x)}')`)));x.run(`app.delTxn(${E},'${id(x)}')`);t('اتمسح: ليك 40 وكاش العهدة 2940', x.J('loanNow()')===-40&&x.b()==='4960,10000,2940,0', x.b());take(x);t('خدتها: العهدة 2900 وكاشك 5000', x.b()==='5000,10000,2900,0', x.b()); }
  { const x=mk();x.run(`app.startTxnEdit(${E},'${id(x)}');app.dset('amount','10');app.dset('floatAmt','10');app.saveEntry()`);t('بقى 10: ليك 30', x.J('loanNow()')===-30&&x.b()==='4960,10000,2930,0', x.b());take(x);t('خدتها: العهدة 2900', x.b()==='4990,10000,2900,0', x.b()); }
  { const x=mk();x.run(`app.delTxn(${E},D.txns.find(t=>t.book==='office'&&t.kind==='expense').id)`);x.loan(100,"app.flPaySet_from('cash');app.flPaySet_to('ocash');");t('اللي ليك هو اللي اتمسح ورجّعت الـ100: العهدة 3000', x.b()==='4960,10000,3000,0'&&x.J('loanNow()')===0, x.b()); }
  { const x=W();x.flt(3000);x.mine(50);x.loan(50,"app.flPaySet_from('cash');app.flPaySet_to('ocash');");x.run(`app.delTxn(${E},'${id(x)}')`);t('رجّعت 50 ومسحت المصروف: العهدة 3050 وليك 50', x.J('loanNow()')===-50&&x.b()==='4950,10000,3050,0', x.b()); }
  { const x=W();x.flt(3000);x.exp(100,'2026-09-21',true);x.mine(40);x.run("D.txns.forEach(t=>{t.date='2026-09-22';});D.floatLoans.forEach(l=>l.date='2026-09-22');save();");x.close('2026-09-23');const l=x.line();x.run(`app.delTxn(${E},'${id(x)}')`);
    t('واتخصمت جوه تقفيل: التقفيل زي ما هو، والعهدة رجعت 3000', x.line()===l&&x.b()==='4900,10000,3000,0'&&x.J('loanNow()')===-40, x.b()+' '+x.line()); } }
{ // فلوسك وصلتك قبل ما تقفل
  for(const how of ['وصل','خدتها']){const x=W();x.flt(1000);x.exp(300,'2026-09-21');x.exp(100,'2026-09-22',true);x.close('2026-09-23');const c=x.run('D.closings[0].id');
    x.run(how==='وصل'?`app.go('home');app.clOpen('got','${c}');app.clHow('cash');app.clGot('${c}')`:`app.go('home');app.clOpen('cl','${c}');app.flPaySet_bfrom('ocash');app.clTake('${c}')`);
    const b=x.b();x.run('app.undoClose()');x.close('2026-09-21');x.close('2026-09-23');t('«'+how+'»، ولغيت، وقفلت بدري وبعدها تاني: ماترجعش عليه', x.b()===b&&x.J('oldOwed().length')===0&&x.J('loanNow()')===0, x.b()+' '+x.line(1)); }
  const x=W();x.flt(3000);x.exp(100,'2026-09-22',true);x.loan(100,"app.flPaySet_bfrom('ocash');");const b=x.b();x.close('2026-09-23');t('خدتها النهارده وقفلت لحد قبلها: التقفيل مابيقولش لسه', x.b()===b&&x.J('oldOwed().length')===0&&x.J('loanNow()')===0&&!/ماوصلتكش/.test(x.line()), x.line());
  x.run('app.undoClose()');x.close('2026-09-25');t('ولغيته وقفلت لحد النهارده', x.b()===b&&x.J('loanNow()')===0&&x.J('oldOwed().length')===0&&!x.J('D.txns.some(t=>t.oldCl||t.clLate||t.clFrom)'), x.line());
  const y=W();y.flt(3000);y.exp(100,'2026-09-22',true);y.exp(50,'2026-09-24',true);y.loan(150,"app.flPaySet_bfrom('ocash');");const b2=y.b();y.close('2026-09-23');t('خدت 150 مرة واحدة، والتقفيل عليه 100 منهم', y.b()===b2&&y.J('oldOwed().length')===0&&y.J('loanNow()')===0, y.b()+' '+y.J('loanNow()'));
  y.close('2026-09-25');t('والتقفيل اللي بعده مالوش حاجة', y.b()===b2&&y.J('oldOwed().length')===0&&y.J('loanNow()')===0, y.line(1)); }
{ // صنف اتحول للمكتب، وبعدها الفاتورة اتعدلت
  const x=W();x.flt(3000);x.run("app.setBook('me');app.go('scan');app.manualBill();scan.items=[{name:'شاي',amount:100,cat:'other'},{name:'ورق',amount:300,cat:'other'}];Object.assign(scan,{account:'cash',merchant:'محل',date:'2026-09-25',hasFee:false,extra:false,disc:'40'});app.saveReceipt()");
  const id=x.run("D.txns.find(t=>t.items).id"), v=()=>x.J("D.txns.filter(t=>t.kind==='expense').map(t=>t.book+t.amount).sort()").join();x.run(`app.eItemOffice('${id}',1)`);t('90 عليك و270 على المكتب', v()==='me90,office270', v());
  x.run(`app.startTxnEdit(${E},'${id}');scan.merchant='محل تاني';app.saveReceipt()`);t('غيّرت المحل: الصنف مابيرجعش', v()==='me90,office270', v());x.run(`app.delTxn(${E},D.txns.find(t=>t.itemOf).id)`);t('مسحت سطر المكتب: رجع للفاتورة', v()==='me360', v());
  x.run(`app.startTxnEdit(${E},'${id}');scan.merchant='محل';app.saveReceipt()`);t('وبعد التعديل لسه 360', v()==='me360'&&x.J('D.txns.find(t=>t.items).items.length')===2, v()); }
{ // كل اللي معاك مع حد وقت السداد
  const x=W();x.flt(300);x.run("app.setBook('office');app.go('home');app.hdOpen('new','give');app.hdSet('who','عادل');app.hdAcc('ocash');app.hdDate('2026-09-21');app.hdSet('amt','300');app.hdGiveSave();");x.close('2026-09-22','settle');t('السطر مابيقولش «اتسدد منهم 0»', /كلهم لسه مع عادل/.test(x.line())&&!/اتسدد/.test(x.line()), x.line()); }
{ // جهازين قفلوا نفس الفترة، والفلوس متخدة قبلها: السطور مابتتقسمش ومابتتغيرش، والرقم على التقفيل نفسه
  const x=W();x.flt(3000);x.exp(100,'2026-09-21',true);x.exp(50,'2026-09-24',true);x.loan(150,"app.flPaySet_bfrom('ocash');");const L=x.run('JSON.stringify(D.txns.map(t=>[t.id,t.amount]).sort())');x.close('2026-09-22');
  t('السطور زي ما هي بعد التقفيل', x.run('JSON.stringify(D.txns.map(t=>[t.id,t.amount]).sort())')===L&&x.b()==='5000,10000,2850,0'&&x.J('loanNow()')===0&&x.J('oldOwed().length')===0, x.b());
  const y=W();y.flt(3000);y.exp(100,'2026-09-21',true);y.mine(20);y.exp(50,'2026-09-24',true);y.loan(130,"app.flPaySet_bfrom('ocash');");y.close('2026-09-22');t('وجزء منها كان متخصم من اللي عليك', y.J('loanNow()')===0&&y.J('oldOwed().length')===0&&y.b()==='4980,10000,2850,0', y.b()+' '+y.J('loanNow()')); }
{ // تعديل مبلغ «رجعلي» و«سداد»: السطر اللي اتخصم مابيتغيرش معاه
  const ed=(x,q,v)=>x.run(`(()=>{const i=D.txns.find(t=>${q}).id;app.startTxnEdit(${E},i);eTxn.amount='${v}';app.saveTxnEdit(i);})()`);
  { const x=W();x.flt(3000);x.exp(50,'',true);x.mine(100);x.loan(50,"app.flPaySet_from('cash');app.flPaySet_to('ocash');");const o=x.J("balances('office').ocash");ed(x,"t.note==='سداد للعهدة'",20);t('السداد بقى 20: عليك 30 وكاش العهدة زي ما هو', o===2950&&x.J("balances('office').ocash")===2950&&x.J('loanNow()')===30, x.b()); }
  { const x=W();x.flt(3000);x.exp(100,'',true);x.mine(50);x.loan(50,"app.flPaySet_bfrom('ocash');");ed(x,"t.book==='me'&&t.kind==='settle'&&t.dir==='in'&&!/من العهدة/.test(t.note)",20);t('خدت 20 بدل 50: ليك 30 والعهدة 2930', x.J('loanNow()')===-30&&x.b()==='4920,10000,2930,0', x.b()); } }
{ // رجوع متسجل من نسخة قديمة (من غير al)
  const x=W();x.flt(3000);x.mine(100);x.loan(100,"app.flPaySet_from('cash');app.flPaySet_to('ocash');");const y=W(JSON.parse(x.run("D.floatLoans.forEach(l=>{delete l.al;});JSON.stringify(D)")));y.run(`app.delTxn(${E},D.txns.find(t=>t.cat==='repair').id)`);
  t('مسحت المصروف: الـ100 بترجع للعهدة', y.b()==='4900,10000,3100,0'&&y.J('loanNow()')===-100, y.b());
  y.run("app.setBook('office');app.go('log')");const bx=y.run("D.txns.find(t=>t.bx).id");y.run(`openTxn='${bx}';render()`);t('السطر اللي بيتظبط لوحده مالوش عدّل ولا امسح', y.V().includes('السطر ده بيتظبط لوحده')&&!y.V().includes(`startTxnEdit(event,'${bx}')`)&&!y.V().includes(`delTxn(event,'${bx}')`)); }
done();
