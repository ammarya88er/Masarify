// دخل بينزل مع المرتب: تنبيه بعد المرتب، «نزل» بدوسة، «عدّل»، «مانزلش الشهر ده»، وجهازين
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,9,28,12);
const S=(id,d,q)=>({id,book:'me',kind:'income',amount:9000,account:'cib',date:d,salary:true,_q:q});
const A=(id,d,q,o)=>Object.assign({id,book:'me',kind:'income',amount:70,account:'cib',to:null,note:'',date:d,icat:'badal',_q:q},o||{});
const base=()=>[S('s1','2026-07-28',1),A('a1','2026-07-28',2),S('s2','2026-08-28',3),A('a2','2026-08-29',4),S('s3','2026-09-27',5),A('a3','2026-09-28',6),S('s4','2026-10-28',7)];
const mk=(tx,o)=>{const x=boot(seed(Object.assign({txns:tx},o||{})),NOW);x.run("D.icats.push({id:'badal',label:'بدل ثابت',color:'#5B8DEF'});save()");
  x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.home=()=>{x.run("app.setBook('me');app.go('home');alertsOpen=true;render()");return x.V();};return x;};
const has=x=>x.home().indexOf("app.startFeeFix('al|")>-1;
const K='badal:cib:70';
{ const x=mk(base()), b0=x.B('me','cib'), n0=x.J('D.txns.length');
  t('بعد المرتب: التنبيه ظاهر بمبلغه و«نزل»', has(x)&&x.V().indexOf(`app.alwGot('${K}',1)`)>-1);
  t('الظهور لوحده ماكتبش حاجة', x.J('D.txns.length')===n0&&x.run('D.alwSkip===undefined'));
  t('مش بيبان في المكتب', (x.run("app.setBook('office');app.go('home');alertsOpen=true;render()"),x.V().indexOf("startFeeFix('al|")<0));x.home();
  x.run(`app.alwGot('${K}',1)`);const n=x.J("D.txns.find(t=>t.id.indexOf('al:')===0)");
  t('«نزل»: 70 على نفس الحساب بتاريخ النهارده ونوعه', n&&n.amount===70&&n.account==='cib'&&n.date==='2026-10-28'&&n.icat==='badal'&&n.kind==='income'&&!n.salary, JSON.stringify(n));
  t('الرصيد زاد 70 بس', Math.abs(x.B('me','cib')-b0-70)<0.005);t('والتنبيه راح', !has(x));
  x.run(`app.alwGot('${K}',1)`);t('دوسة تانية مابتسجلش مرتين', x.J('D.txns.length')===n0+1);
  x.run('app.undoLast()');t('«تراجع»: رجع زي ما كان والتنبيه رجع', x.J('D.txns.length')===n0&&Math.abs(x.B('me','cib')-b0)<0.005&&has(x));
}
{ // ---- «عدّل»: مبلغ وتاريخ
  const x=mk(base());x.home();x.run(`app.startFeeFix('al|${K}')`);
  t('الفورم مفتوحة بالمبلغ', /id="feein"[^>]*value="70"/.test(x.V())&&x.V().indexOf('مانزلش الشهر ده')>-1&&x.V().indexOf('عدّل<')<0);
  x.run("app.setFeeDate('2026-10-30')");x.doc.getElementById('feein').value='85';x.run(`app.alwGot('${K}')`);
  t('يوم لسه ماجاش: مابيتسجلش', !x.J("D.txns.some(t=>t.id.indexOf('al:')===0)"));
  x.run("app.setFeeDate('2026-10-27')");x.doc.getElementById('feein').value='85';x.run(`app.alwGot('${K}')`);
  const n=x.J("D.txns.find(t=>t.id.indexOf('al:')===0)");
  t('اتسجل 85 بتاريخ إمبارح، والتنبيه راح', n&&n.amount===85&&n.date==='2026-10-27'&&!has(x)&&x.run('feeFor')===null, JSON.stringify(n));
}
{ // ---- «مانزلش الشهر ده»: بيرجع مع المرتب الجاي، ولو مانزلش مرتين بيبطّل لوحده
  const x=mk(base());x.run(`app.alwNo('${K}')`);t('راح', !has(x));t('ومفيش فلوس اتسجلت', !x.J("D.txns.some(t=>t.id.indexOf('al:')===0)"));
  t('وبيتلغي بـ«تراجع»', x.J('lastUndo.label')==='قلت إنه مانزلش');x.run('app.undoLast()');t('رجع بعد التراجع', has(x));x.run(`app.alwNo('${K}')`);
  x.run("D.txns.unshift({id:'s5',book:'me',kind:'income',amount:9000,account:'cib',date:'2026-11-27',salary:true,_q:20})");t('المرتب الجاي: بيرجع', has(x));
  x.run(`app.alwNo('${K}')`);x.run("D.txns.unshift({id:'s6',book:'me',kind:'income',amount:9000,account:'cib',date:'2026-12-27',salary:true,_q:21})");t('مانزلش مرتين: بطّل', !has(x));
}
{ // ---- إمتى مابيطلعش
  const no=(nm,tx,o)=>t(nm, !has(mk(tx,o)));
  no('مرة واحدة من آخر 3', base().filter(z=>z.id!=='a2'&&z.id!=='a3'));
  t('مرتين من 3 كفاية', has(mk(base().filter(z=>z.id!=='a2'))));
  no('مبالغ مختلفة كل مرة', base().map(z=>z.id==='a1'?Object.assign(z,{amount:60}):z.id==='a2'?Object.assign(z,{amount:65}):z));
  no('بعيد عن يوم المرتب', base().map(z=>z.id==='a1'?Object.assign(z,{date:'2026-08-12'}):z.id==='a2'?Object.assign(z,{date:'2026-09-12'}):z));
  no('اتسجل قبل المرتب بيوم', base().concat([A('a4','2026-10-27',8)]));
  no('اتسجل بمبلغ تاني', base().concat([A('a4','2026-10-28',8,{amount:90})]));
  no('جه من رسالة البنك', base().concat([A('a4','2026-10-28',8,{fromSms:1})]));
  no('المرتب الجديد لسه مااتسجلش', base().filter(z=>z.id!=='s4').concat([A('a4','2026-09-28',9)]));
  no('سطور عاملها البرنامج من بيع', base().map(z=>z.icat?Object.assign(z,{saleOf:'q'}):z));
  const x=mk(base());x.run("D.accounts=D.accounts.filter(a=>a.id!=='cib')");t('الحساب اتمسح: مفيش تنبيه', x.J('salWith().length')===0);
  t('«دخل تاني» من غير اسم: مفيش', mk(base().map(z=>{if(z.icat)delete z.icat;return z;})).J('salWith().length')===0);
  const y=mk(base().map(z=>{if(z.icat){delete z.icat;z.note='مواصلات';}return z;}));t('«دخل تاني» بنفس الملاحظة: باسمها', y.home().indexOf('>مواصلات<')>-1);
  y.run("app.alwGot('other_in:cib:70',1)");const n=y.J("D.txns.find(t=>t.id.indexOf('al:')===0)");t('واتسجل بيها', n&&n.note==='مواصلات'&&!n.icat);
}
{ // ---- جهازين من غير نت: مرة واحدة
  const x=mk(base());x.run(`BB=JSON.stringify(D);app.alwGot('${K}',1);X1=JSON.stringify(D);D=JSON.parse(BB);app.alwGot('${K}',1);X2=JSON.stringify(D)`);
  t('سجلها الجهازين: سطر واحد بعد المزامنة', x.J("syncMerge(JSON.parse(BB),JSON.parse(X1),JSON.parse(X2)).txns.filter(t=>t.id.indexOf('al:')===0).length")===1);
  x.run(`D=JSON.parse(BB);app.alwNo('${K}');X3=JSON.stringify(D);D=syncMerge(JSON.parse(BB),JSON.parse(BB),JSON.parse(X3))`);t('«مانزلش» وصلت للجهاز التاني', x.J('salWith().length')===0);
}
{ // ---- نوع بيتقسم: بياخد نفس الاختيار اللي فات، وأجزاء الفلوس بتزيد بمبلغه بالظبط
  const x=mk(base().map(z=>z.icat?Object.assign(z,{spl:'save',sr:1}):z));
  x.run("D.icats.find(c=>c.id==='badal').split=true;save()");const sp=x.run('!!D.psplit');x.run(`app.alwGot('${K}',1)`);
  const n=x.J("D.txns.find(t=>t.id.indexOf('al:')===0)");t('كله للادخار زي المرات اللي فاتت', sp&&n.spl==='save'&&n.sr===1, sp+' '+JSON.stringify(n));
}
{ // ---- التعديل من السجل والمسح بعد «نزل»
  const x=mk(base());x.run(`app.alwGot('${K}',1)`);const id=x.J("D.txns.find(t=>t.id.indexOf('al:')===0).id"), b=x.B('me','cib');
  x.run("app.go('add')");x.run(`app.startTxnEdit({stopPropagation(){}},'${id}')`);t('بيفتح في الفورم العادي', x.run("tab")==='add'&&x.run('draftIcat()')==='badal', x.run('tab'));
  x.run('app.saveEntry()');t('حفظ من غير تغيير: الرصيد زي ما هو، ومفيش تنبيه', Math.abs(x.B('me','cib')-b)<0.005&&!has(x));
  x.run("app.delTxn({stopPropagation(){}},D.txns.find(t=>t.icat==='badal'&&t.date==='2026-10-28').id)");t('اتمسح: الرصيد نقص 70 والتنبيه رجع', Math.abs(x.B('me','cib')-b+70)<0.005&&has(x));
}
{ // ---- «اتسجل خلاص» بأي شكل: التنبيه بيروح، و«نزل» تاني مابتزودش فلوس
  const again=(nm,x,k)=>{const b=x.B('me','cib')+x.B('me','cash');x.run(`app.alwGot('${k||K}',1)`);t(nm, !has(x)&&Math.abs(x.B('me','cib')+x.B('me','cash')-b)<0.005, x.B('me','cib')+x.B('me','cash')-b);};
  const oth=()=>base().map(z=>{if(z.icat){delete z.icat;z.note='مواصلات';}return z;}), KO='other_in:cib:70';
  let x=mk(oth());x.run(`app.startFeeFix('al|${KO}')`);x.doc.getElementById('feein').value='85';x.run(`app.alwGot('${KO}')`);again('«دخل تاني» بمبلغ متغيّر', x, KO);
  x=mk(oth());x.run(`app.alwGot('${KO}',1);D.txns.find(t=>t.id.indexOf('al:')===0).amount=80;save()`);again('«دخل تاني» واتعدل مبلغه بعد «نزل»', x, KO);
  x=mk(oth().concat([{id:'zz',book:'me',kind:'income',amount:40,account:'cib',note:'حاجة تانية',date:'2026-10-28',_q:9}]));t('«دخل تاني» باسم تاني مايشيلش التنبيه', has(x));
  x=mk(base());x.run(`app.startFeeFix('al|${K}');app.setFeeDate('2026-10-20')`);x.doc.getElementById('feein').value='70';x.run(`app.alwGot('${K}')`);again('يوم بعيد قبل المرتب', x);
  x=mk(base().filter(z=>z.id!=='s4').concat([A('a4','2026-10-19',8),S('s4','2026-10-28',9)]));again('المرتب اتأخر والبدل نزل في ميعاده', x);
  x=mk(base().concat([{id:'n1',book:'me',kind:'income',amount:70,account:'cib',note:'إيداع',date:'2026-10-28',fromSms:1,needs:1,_q:9}]));again('رسالة بنك مستنية نوعها', x);
  x=mk(base().concat([A('a4','2026-10-28',8,{account:'cash'})]));again('اتسجل على حساب تاني', x);
  x=mk(base());x.run(`app.alwGot('${K}',1);D.txns.find(t=>t.id.indexOf('al:')===0).account='cash';save()`);again('اتعدل حسابه بعد «نزل»', x);
}
{ // ---- بدلين من نفس النوع: كل واحد لوحده
  const x=mk(base().concat([A('b1','2026-07-28',11,{amount:50}),A('b2','2026-08-28',12,{amount:50}),A('b3','2026-09-28',13,{amount:50})]));
  t('تنبيهين', x.J('salWith().length')===2);x.run(`app.alwGot('${K}',1)`);t('سجلت الأول: التاني لسه ظاهر', x.J('salWith().map(g=>g.amt)').join()==='50');
}
t('شهر من رسالة وشهر بإيدك: بيتعدّوا', has(mk(base().filter(z=>z.id!=='a1').map(z=>z.id==='a2'?Object.assign(z,{fromSms:1}):z))));
{ const x=mk(base());x.run(`app.alwNo('${K}');D.txns.find(t=>t.id==='s4').date='2026-10-27';save()`);t('«مانزلش» بتفضل لو تاريخ المرتب اتعدل', !has(x)); }
{ // ---- النوع بقى بيتقسم بعد كده: «نزل» بتفتح السؤال، ومفيش حفظ من غير إجابة
  const x=mk(base());x.run("D.icats.find(c=>c.id==='badal').split=true;save()");x.home();const n0=x.J('D.txns.length');x.run(`app.alwGot('${K}',1)`);
  t('السؤال اتفتح ومفيش حاجة اتسجلت', x.J('D.txns.length')===n0&&x.V().indexOf('بيتقسم إزاي؟')>-1&&x.V().indexOf('فاضل: بيتقسم إزاي')>-1);
  x.doc.getElementById('feein').value='70';x.run(`app.alwGot('${K}')`);t('والحفظ بيرفض', x.J('D.txns.length')===n0);
  x.run("app.alwSplSet('n')");x.doc.getElementById('feein').value='70';x.run(`app.alwGot('${K}')`);const n=x.J("D.txns.find(t=>t.id.indexOf('al:')===0)");t('بعد الإجابة اتسجل بيها', n&&n.spl==='n'&&n.sr===1);
}
done();
