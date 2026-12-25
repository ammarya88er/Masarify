// اشتراك المكتب والتقفيل: أي حاجة بتتسجل على الاشتراك بعد التقفيل (تدبير، مرتجع، مبلغ نهائي، دفعة متأخرة) بتروح للفترة الجديدة، والتقرير القديم مابيتغيرش
const {boot,seed,t,done}=require('./harness');
const day=d=>Date.UTC(2026,8,d,12), J=JSON.stringify, E='{stopPropagation(){}}';
const FL=[{id:'f1',book:'office',kind:'float',amount:9000,account:'ocash',date:'2026-09-10',note:'عهدة'}];
function mk(o,now){const s=seed({subs:[Object.assign({id:'s',name:'موقع',amount:201,cur:'EGP',cycle:'monthly',next:'2026-09-24',account:'card',cat:'subs',arr:true,owner:'office',ocat:'c1',payments:[],dues:[]},o)],txns:JSON.parse(J(FL))});
  s.accounts.forEach(a=>{a.openingOffice=0;});const x=boot(s,now||day(24));x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.run("globalThis.__toast='';(f=>{app.toast=m=>{__toast+=m+'|';return f(m)}})(app.toast)");x.msg=()=>{const a=x.run('__toast');x.run("__toast=''");return a;};
  x.pay=(d,take)=>x.run(`app.setBook('me');app.subCharged('s');app.setPaySubDate('${d}');app.setPaySubTake(${!!take});${take?"app.setPaySubFrom('ocash');":''}app.confirmPaySub('s')`);
  x.fee=(i,v,d)=>{const p=x.J('D.subs[0].payments')[i];x.run(`app.setBook('me');app.startFeeFix('s|${p.t}');${d?`app.setFeeDate('${d}');`:''}`);x.doc.getElementById('feein').value=String(v);x.run(`app.confirmFee('s|${p.t}')`);};
  x.close=d=>x.run(`app.setBook('office');app.goClose();app.closeTog();app.setCloseTo('${d}');app.closePeriod()`);
  x.up=(amt,ref,d)=>x.run(`app.setBook('me');app.startUpgrade('s');upDraft={amount:'${amt}',refund:'${ref}',acct:'card',date:'${d}'};app.doUpgrade('s')`);
  x.got=()=>x.run("app.refArrived(D.txns.find(t=>t.sofRef&&!t.refFee&&t.refWait).id)");
  x.old=()=>{const r=x.J("(c=>officeReport(c.from,c.to))(D.closings[0])");return [r.spent,r.result,r.items.map(i=>i.item+' '+i.sum).join()].join('/');};
  x.now=()=>{const r=x.J("officeReport(periodFrom(),'2099-01-01')");return [r.opening,r.spent,r.result].join('/');};
  x.owe=()=>-x.J('loanBalance()');x.oc=()=>x.B('office','ocash');return x;}
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,500),false);}};

block('التدبير بعد التقفيل', ()=>{
  const x=mk();x.pay('2026-09-24');x.close('2026-09-24');const o=x.old();t('التقفيل: 205', o==='205/8795/اشتراك موقع 205', o);
  x.setNow(day(25));x.fee(0,6.03);
  t('التقرير القديم زي ما اتبعت', x.old()===o, x.old());t('الفترة الجديدة: مرحّل 9000 وصرفت 10', x.now()==='9000/10/8990', x.now());
  t('والمكتب عليه 215 وكاشه زي ما هو', x.owe()===215&&x.oc()===9000, x.owe()+' '+x.oc());
  const d=x.run('JSON.stringify(D.txns.concat(D.floatLoans))');x.run('subOffAll()');t('البناء من تاني مابيغيّرش حاجة', x.run('JSON.stringify(D.txns.concat(D.floatLoans))')===d);
  x.run('app.undoClose()');t('لغيت التقفيل: 215 مرة واحدة', x.J("officeReport('2000-01-01','2099-01-01').spent")===215&&x.owe()===215, x.now());
  x.run('subOffAll()');x.close('2026-09-24');t('وقفلت تاني لنفس اليوم: التدبير بتاع تاني يوم برا', x.old()===o&&x.now()==='9000/10/8990', x.old()+' '+x.now());
});
block('شهر بعد شهر', ()=>{
  const x=mk();x.pay('2026-09-24');x.fee(0,6.03);x.close('2026-09-24');const o=x.old();x.setNow(Date.UTC(2026,9,24,12));x.pay('2026-10-24');x.fee(1,6.03);
  x.run(`(id=>app.delTxn(${E},id))(D.subs[0].payments[1].feeTxn)`);
  t('مسحت تدبير أكتوبر: تقفيل سبتمبر مااتلمسش', o==='215/8785/اشتراك موقع 215'&&x.old()===o&&x.now()==='9000/205/8795', x.old()+' '+x.now());
  x.run("(s=>{s.name='موقع تاني'})(D.subs[0]);subOffAll()");t('غيّرت اسم الاشتراك: التقرير القديم باسمه القديم', x.old()===o, x.old());
});
block('تاريخ جوه فترة متقفلة', ()=>{
  const x=mk({next:'2026-09-20'});x.close('2026-09-22');const o=x.old();t('قفلت 22 من غير الاشتراك', /^0\/9000/.test(o), o);
  x.pay('2026-09-20');t('خصم 20 سبتمبر اتأكد بعد التقفيل: في الفترة الجديدة بتاريخه', x.old()===o&&x.now()==='9000/205/8795'&&x.J("D.txns.find(t=>t.sof&&t.kind==='expense').date")==='2026-09-20', x.old()+' '+x.now());
  x.fee(0,6.03,'2026-09-21');t('وتدبيره بتاريخ 21 كمان', x.old()===o&&x.now()==='9000/215/8785', x.old()+' '+x.now());
  x.close('2026-09-24');const c=x.J("(c=>officeReport(c.from,c.to).spent)(D.closings[1])");t('والتقفيل اللي بعده فيه الـ215', c===215&&x.old()===o, c);
});
block('المرتجع', ()=>{
  const x=mk({next:'2026-09-22'});x.pay('2026-09-22');x.fee(0,6.03);x.up(301,50,'2026-09-23');const w=x.owe();
  x.run('subOffAll()');t('المرتجع لسه محجوز: مابيقلش من اللي ليك', w===520&&x.owe()===520, w+' '+x.owe());
  x.got();t('وصل: 201 + 6.03 − 50 − 1.5 = 155.53، يعني 160 بدل 215', x.owe()===465, x.owe());
  const y=mk({next:'2026-09-22'});y.pay('2026-09-22');y.up(301,50,'2026-09-23');y.got();t('قبل التدبير: 149.5 يعني 150 + 305', y.owe()===455, y.owe());
  y.close('2026-09-24');const o=y.old();y.setNow(day(26));y.fee(0,6.03);
  t('التدبير بعد التقفيل: القديم زي ما هو', y.old()===o&&/^455\//.test(o), y.old()+' كان '+o);
  t('والفرق كله (155.53 يعني 160) في الجديدة', y.owe()===465&&y.now()==='9000/10/8990', y.owe()+' '+y.now());
  t('سطر الفرق لوحده: التدبير 10', y.J("D.txns.filter(t=>t.sof&&t.kind==='expense'&&effD(t)>D.lastClose).map(t=>t.amount)").reduce((a,b)=>a+b,0)===10);
  const z=mk({next:'2026-09-22'});z.pay('2026-09-22');z.up(301,50,'2026-09-23');z.got();z.close('2026-09-24');const q=z.old();z.setNow(day(26));z.up(401,40,'2026-09-26');z.got();
  t('مرتجع تاني بعد التقفيل: القديم زي ما هو', z.old()===q, z.old()+' كان '+q);
});
block('بالدولار: المبلغ النهائي بعد التقفيل', ()=>{
  const x=mk({cur:'USD',amount:10,arr:false});x.pay('2026-09-24');const a=x.owe();x.close('2026-09-24');const o=x.old();x.setNow(day(25));x.fee(0,533);
  t('500 بقت 533 (535): الفرق 35 في الفترة الجديدة', a===500&&x.old()===o&&x.owe()===535&&x.now()==='9000/35/8965', x.old()+' '+x.owe()+' '+x.now());
  t('وفرق التقريب 2', x.J('loanRndAll()')===2, x.J('loanRndAll()'));
});
block('«تراجع آخر دفعة» وهي جوه تقفيل', ()=>{
  const x=mk();x.pay('2026-09-24');x.close('2026-09-24');const o=x.old(), d=x.run('JSON.stringify(D)');x.msg();x.run("app.undoSubPay('s')");
  t('بيرفض وكل حاجة زي ما هي', x.run('JSON.stringify(D)')===d&&x.msg()==='اتراجع عن التقفيل الأول|'&&x.old()===o);
  x.run('app.undoClose()');x.run("app.undoSubPay('s')");t('بعد ما لغيت التقفيل: بيتراجع', x.J('D.subs[0].payments.length')===0&&x.owe()===0&&!x.J("D.txns.some(t=>t.sof)"));
});
block('خدتها وقت الخصم', ()=>{
  const x=mk();x.pay('2026-09-24',1);t('205 طلعت من كاش المكتب لكاشك', x.oc()===8795&&x.B('me','cash')===5205, x.oc()+' '+x.B('me','cash'));x.close('2026-09-24');const o=x.old();x.setNow(day(25));x.fee(0,6.03);
  t('التدبير بعد التقفيل: القديم زي ما هو، والفلوس زي ما هي، والمكتب عليه 10', x.old()===o&&x.oc()===8795&&x.B('me','cash')===5205&&x.owe()===10&&x.now()==='8795/10/8785', x.old()+' '+x.now()+' '+x.owe());
});
block('المبلغ النهائي بيتقرب لنفس الرقم بعد التقفيل', ()=>{
  const x=mk({cur:'USD',amount:10,arr:false});x.pay('2026-09-24');x.close('2026-09-24');const o=x.old();x.setNow(day(25));x.fee(0,497);
  t('500 بقت 497 (برضه 500): المكتب عليه 500 وفرق التقريب 3', x.old()===o&&x.owe()===500&&x.J('loanRndAll()')===3&&x.now()==='9000/0/9000', x.owe()+' '+x.J('loanRndAll()')+' '+x.now());
  x.run("app.setBook('office');app.go('home')");const c=x.J('oldOwed().map(o=>o.c.id)')[0];x.run(`app.clTake('${c}')`);
  const me=x.J("D.txns.filter(t=>t.book==='me'&&t.kind!=='expense'&&t.date==='2026-09-25').map(t=>[t.kind,t.amount])");
  t('«خدتها»: 497 فلوسك و3 «باقي تقريب»', J(me.sort())===J([['income',3],['settle',497]]), J(me));
  const y=mk({amount:203,next:'2026-09-20'});y.pay('2026-09-20');y.up(300,1.2,'2026-09-21');y.got();
  t('مرتجع 1.2 (و0.03 من تدبيره) من 203: 201.77 برضه 205، وفرق التقريب بقى 3.23', y.owe()===505&&y.J('loanRndAll()')===3.23, y.owe()+' '+y.J('loanRndAll()'));
});
block('الاشتراك اتمسح والمرتجع لسه محجوز', ()=>{
  const x=mk({arr:false,amount:200,next:'2026-09-20'});x.pay('2026-09-20');x.up(300,100,'2026-09-21');x.run("app.delSub('s')");
  t('المسح ماغيّرش حاجة: 500', x.owe()===500&&x.J('D.subs.length')===0, x.owe());x.got();
  t('«وصل»: المكتب عليه 400 مش 500', x.owe()===400&&x.J("officeReport('2000-01-01','2099-01-01').spent")===400, x.owe());
  x.run('app.undoLast()');t('والتراجع بيرجّعه', x.owe()===500);
  const y=mk({next:'2026-09-20'});y.pay('2026-09-20');y.fee(0,6.03);y.run("app.delSub('s')");y.run(`(id=>app.delTxn(${E},id))(D.txns.find(t=>/^تدبير/.test(t.note)&&t.book==='me').id)`);
  t('مسحت التدبير بعد ما الاشتراك اتمسح: 205', y.owe()===205, y.owe());
  y.run(`(id=>app.delTxn(${E},id))(D.txns.find(t=>t.sofP&&t.book==='me').id)`);t('ومسحت الخصم: ولا حاجة فاضلة', y.owe()===0&&!y.J("D.txns.some(t=>t.sof||t.sofP)"));
});
block('تاريخ اتعدل بعد ما لغيت التقفيل', ()=>{
  const x=mk({next:'2026-09-22',arr:false});x.close('2026-09-24');x.pay('2026-09-23');x.run('app.undoClose()');const id=x.J('D.subs[0].payments[0].t');
  x.run(`app.setBook('me');app.go('log');app.startTxnEdit(${E},'${id}');eTxn.date='2026-09-22';app.saveTxnEdit('${id}')`);x.close('2026-09-24');
  t('لسه بتاع الفترة الجديدة', /^0\//.test(x.old())&&x.now()==='9000/205/8795', x.old()+' '+x.now());
});
block('جهازين: واحد قفل وأكّد 533 والتاني أكّد 533', ()=>{
  const x=mk({cur:'USD',amount:10,arr:false});x.pay('2026-09-24');const base=x.run('JSON.stringify(D)');const S=JSON.parse(base);
  const A=boot(JSON.parse(base),day(24)), B=boot(JSON.parse(base),day(25));const fee=(z,v)=>{const p=JSON.parse(z.run('JSON.stringify(D.subs[0].payments[0])'));z.run(`app.setBook('me');app.startFeeFix('s|${p.t}')`);z.doc.getElementById('feein').value=String(v);z.run(`app.confirmFee('s|${p.t}')`);};
  A.run("app.setBook('office');app.goClose();app.closeTog();app.setCloseTo('2026-09-24');app.closePeriod()");A.setNow(day(25));fee(A,533);fee(B,533);
  const m=JSON.parse(A.run(`JSON.stringify(syncMerge(${base},${A.run('JSON.stringify(D)')},${B.run('JSON.stringify(D)')}))`));
  const owe=m.floatLoans.reduce((a,l)=>a+(l.dir==='back'?1:-1)*l.amount,0), sp=m.txns.filter(t=>t.sof&&t.kind==='expense').reduce((a,t)=>a+t.amount,0);
  t('المكتب عليه 535 مرة واحدة', owe===535&&sp===535, owe+' '+sp);
});
block('الاشتراك اتمسح وبعده الكارت بتاعه', ()=>{
  const go=(del)=>{const x=mk({next:'2026-09-20',account:'card2'});x.run("D.accounts.push(Object.assign({},D.accounts.find(a=>a.id==='card'),{id:'card2',name:'كارت تاني',insure:false}))");
    x.run("D.subs.push(Object.assign({},D.subs[0],{id:'b',name:'خدمة',account:'card',payments:[],dues:[]}))");x.pay('2026-09-20');x.fee(0,6.03,'2026-09-21');x.close('2026-09-22');const o=x.old();
    x.run(del?"app.setBook('me');app.delSub('s')":"D.subs[0].account='card';save()");x.run("app.delAccount('card2')");t('الكارت اتمسح', !x.J("D.accounts.some(a=>a.id==='card2')"));
    x.run("app.setBook('me');app.subCharged('b');app.setPaySubDate('2026-09-24');app.setPaySubTake(false);app.confirmPaySub('b')");
    x.run("app.startFeeFix('b|'+D.subs.find(s=>s.id==='b').payments[0].t)");x.doc.getElementById('feein').value='3';x.run("app.confirmFee('b|'+D.subs.find(s=>s.id==='b').payments[0].t)");
    t((del?'الاشتراك اتمسح':'الاشتراك اتنقل')+': التقفيل القديم 215 والمكتب عليه 215 + 210', /^215\//.test(o)&&x.old()===o&&x.owe()===425, x.old()+' '+x.owe());};
  go(1);go(0);
});
block('حساب دفعت منه للمكتب واتمسح', ()=>{
  const x=mk({subs:[]});x.run("app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),{kind:'expense',account:'ocash',date:'2026-09-20',item:'ورق',amount:'200',ocat:'c1',hasFee:false,extra:true,mine:true,mineAmt:'200',mineFrom:'cash'});draftO.ocatPicked=true;app.oSave()");
  x.close('2026-09-22');const o=x.old(), n=x.now();t('القفل: صرفت 200 والباقي 8800', /^200\/8800\//.test(o)&&n==='9000/0/9000', o+' '+n);
  x.run("app.setBook('me');app.delAccount('cash')");t('مسحت الحساب: التقرير القديم والمرحّل زي ما هما', !x.J("D.accounts.some(a=>a.id==='cash')")&&x.old()===o&&x.now()===n&&x.owe()===200, x.old()+' '+x.now());
});
block('«أكّد المبلغ» و«محجوز» من التنبيه', ()=>{
  const x=mk({cur:'USD',amount:10,arr:false});x.pay('2026-09-24');const id=x.J('D.subs[0].payments[0].t');x.run(`app.setBook('me');app.go('home');app.startFix('${id}','final')`);x.doc.getElementById('fixin').value='533';x.run(`app.confirmFix('${id}')`);
  t('533: المكتب عليه 535 على طول', x.owe()===535&&x.J('D.subs[0].payments[0].paid')===533, x.owe());
  const y=mk({cur:'USD',amount:10,arr:false});y.pay('2026-09-24');const i2=y.J('D.subs[0].payments[0].t'), b=y.J("balances('me').card");y.run(`app.setBook('me');app.go('home');app.startFix('${i2}','hold')`);y.doc.getElementById('fixbal').value=String(b-33);y.run(`app.fixHold('${i2}')`);
  t('والمحجوز 533 كمان', y.owe()===535, y.owe());
});
block('جهازين: واحد مسح الاشتراك والتاني غيّر فيه', ()=>{
  const x=mk();x.pay('2026-09-24');const base=x.run('JSON.stringify(D)'), key=JSON.parse(base).subs[0].payments[0].t;
  const dev=js=>{const z=boot(JSON.parse(base),day(25));z.doc.getElementById('feein').value='6.03';z.run("app.setBook('me')");z.run(js);return z.run('JSON.stringify(D)');}, F=`app.startFeeFix('s|${key}');document.getElementById('feein').value='6.03';app.confirmFee('s|${key}');`;
  const chk=(n,A,B)=>[[A,B],[B,A]].forEach(p=>{const m=boot(JSON.parse(x.run(`JSON.stringify(syncMerge(${base},${p[0]},${p[1]}))`)),day(25));const J1=c=>JSON.parse(m.run('JSON.stringify('+c+')'));m.run('subOffAll()');
    t(n+': 215 وتدبير واحد مش مستني تاني', -J1('loanBalance()')===215&&J1("D.txns.filter(t=>t.sofP&&t.book==='me').length")===2&&J1("D.subs.every(s=>s.payments.every(p=>p.feeTxn&&!p.feePending))")===true, J1('loanBalance()'));});
  chk('مسح هنا وأكّد التدبير هناك', dev("app.delSub('s')"), dev(F));
  chk('أكّد التدبير ومسح هنا، وغيّر الاسم هناك', dev(F+"app.delSub('s')"), dev("D.subs[0].name='موقع جديد';save()"));
});
done();
