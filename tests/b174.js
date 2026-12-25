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
done();
