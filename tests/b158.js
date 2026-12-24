// الرصيد جنب الحساب في كل مكان الفلوس بتطلع منه، ورفض الحفظ لو المبلغ أكتر من اللي فيه
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}';
const txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const mk=o=>{const s=seed(o);const x=boot(s,NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.run('globalThis.__a="";globalThis.alert=m=>{__a=m;}');
  x.T=()=>txt(x.V());x.no=()=>{const a=x.run('__a');x.run('__a=""');return a;};return x;};
const exp=(x,acc,amt,more)=>x.run(`app.setBook('me');app.go('add');app.setKind('expense');app.setAccount('${acc}');app.setCat('repair');app.dset('amount','${amt}');${more||''}`);
{ // الأرقام جنب الأسامي
  const x=mk();exp(x,'cash','10');x.run('openRow={};render()');
  t('مصروف: كاش وبنك برصيدهم، والكارت بالمتاح', /كاش · 5,000 حساب CIB · 10,000 كارت المشتريات · متاح 42,000/.test(x.T()));
  t('الحساب المشترك: نصيبك بس', !x.T().includes('30,000')&&!x.T().includes('CIB · 20,000'));
  x.run("app.setKind('income');render()");t('دخل: من غير أرصدة', /كاش حساب CIB/.test(x.T())&&!/كاش · 5,000/.test(x.T()));
  x.run("app.setKind('transfer');app.setAccount('cash');openRow={};render()");const v=x.T();t('تحويل: اللي بيطلع منه برصيده، واللي بيروحله من غير', /كاش · 5,000/.test(v)&&(v.match(/حساب CIB · 10,000/g)||[]).length===1&&/لأنهي حساب؟ \* حساب CIB /.test(v), v.slice(v.indexOf('لأنهي'),v.indexOf('لأنهي')+80));
  x.run("app.setBook('office');app.go('add');app.oKind('expense');openRow={};render()");t('المكتب: نصيبه بس، والكارت بالمتاح', /نصيب المكتب في حساب CIB · 20,000/.test(x.T())&&/كاش العهدة · 3,000/.test(x.T())&&/كارت المشتريات · متاح 42,000/.test(x.T()));
  x.run("app.oKind('float');openRow={};render()");t('المكتب استلم: من غير أرصدة', /كاش العهدة/.test(x.T())&&!/كاش العهدة · /.test(x.T()));
  x.run("app.setBook('me');app.go('scan');app.manualBill();openRow={};render()");t('الفاتورة', /كاش · 5,000/.test(x.T())&&/متاح 42,000/.test(x.T())); }
{ // الرفض
  const x=mk(), d=()=>x.run('JSON.stringify([D.txns,D.accounts,D.ops,D.subs,D.installments])'), d0=d();
  exp(x,'cash','5000.01',"app.dset('note','تصليح');");x.run('app.saveEntry()');const a=x.no();
  t('5000.01 من كاش فيه 5000: اترفض، ومفيش حاجة اتسجلت', d()===d0&&/«كاش» فيه 5,000 بس/.test(a), a);
  t('والفورم زي ما هو', x.run('tab')==='add'&&x.run('draft.amount')==='5000.01'&&x.run('draft.note')==='تصليح'&&x.run('draft.account')==='cash'&&x.run('draft.cat')==='repair');
  t('والتراجع مش شايل حاجة', x.run('lastUndo===null'));
  x.run("app.dset('amount','5000');app.saveEntry()");t('5000 بالظبط: بيتسجل', !x.no()&&x.B('me','cash')===0);
  exp(x,'cash','1');x.run('app.saveEntry()');t('فاضي: «مافيهوش فلوس»', /مافيهوش فلوس/.test(x.no())&&x.B('me','cash')===0);
  exp(x,'cib','9999',"app.setHasFee(true);app.dset('feeAmt','2');");x.run('app.saveEntry()');t('9999 ومعاها رسوم 2 من 10000: اترفض', /«حساب CIB» فيه 10,000 بس/.test(x.no())&&x.B('me','cib')===10000, x.B('me','cib'));
  exp(x,'card','46201');x.run('app.saveEntry()');t('الكارت بالمتاح', /المتاح فيه 42,000، ومسموح تعدّي الحد بـ4,200 بس/.test(x.no())&&x.B('me','card')===42000);
  // جزء من حساب تاني بيحلها
  exp(x,'cib','10500',"app.setExtra(true);draft.partOn=true;draft.partAcc='cash';draft.partAmt='500';");x.run('app.saveEntry()');t('الجزء التاني من كاش فاضي: اترفض وقال أنهي حساب', /«كاش» مافيهوش/.test(x.no())&&x.B('me','cib')===10000, x.B('me','cib')); }
{ // التعديل
  const x=mk();exp(x,'cash','4000');x.run('app.saveEntry()');const id=x.J('D.txns[0].id');x.run("D.accounts.find(a=>a.id==='cash').opening=3000;save()");
  x.run(`app.go('log');app.startTxnEdit(${E},'${id}');app.dset('note','اسم');app.saveEntry()`);t('حساب بالسالب من قبل كده: تعديل الاسم عادي', !x.no()&&x.J('D.txns[0].note')==='اسم'&&x.B('me','cash')===-1000);
  x.run(`app.go('log');app.startTxnEdit(${E},'${id}');app.dset('amount','3500');app.saveEntry()`);t('وتقليل المبلغ عادي', !x.no()&&x.B('me','cash')===-500);
  x.run(`app.go('log');app.startTxnEdit(${E},'${id}');app.dset('amount','3600');app.saveEntry()`);t('وزيادته اترفضت، والتعديل لسه مفتوح', /هيبقى بالسالب \(600\)/.test(x.no().replace(/[−‎]/g,'-'))&&x.B('me','cash')===-500&&!!x.run('editOp')&&x.run('draft.amount')==='3600', x.run('draft.amount'));
  x.run("app.dset('amount','2000');app.saveEntry()");t('وصلّحها من نفس الفورم', !x.no()&&x.B('me','cash')===1000&&x.J('D.txns.length')===1); }
{ // الفورم الصغير، الاشتراك، القسط، الجمعية، سداد الكارت
  const o=mk({txns:[{id:'old',book:'me',kind:'expense',amount:100,cat:'repair',account:'cash',date:'2026-09-20',note:'قديم'}]});
  o.run("app.go('log');openTxn='old';eTxn=JSON.parse(JSON.stringify(D.txns[0]));eTxn.amount='9000';app.saveTxnEdit('old')");t('الفورم الصغير: اترفض ولسه مفتوح', !!o.no()&&o.J('D.txns[0].amount')===100&&o.J('eTxn&&eTxn.amount')==='9000', o.run('JSON.stringify(eTxn)'));
  const s=mk({subs:[{id:'s1',name:'خدمة',amount:6000,cur:'EGP',next:'2026-09-25',account:'cash',cycle:'monthly',owner:'me',dues:[],payments:[]}]});
  s.run("app.go('wallet');app.setWtab('subs');paySubFor='s1';paySubDate='2026-09-25';render()");t('الاشتراك: بيقول هيتخصم من إيه وفيه كام', /هيتخصم من كاش \(فيه 5,000 ?\)/.test(s.T()));
  s.run("app.confirmPaySub('s1')");t('الاشتراك: اترفض ومربع الدفع لسه مفتوح', !!s.no()&&s.J('D.txns.length')===0&&s.J('D.subs[0].payments.length')===0&&s.J('D.subs[0].next')==='2026-09-25'&&s.run('paySubFor')==='s1');
  const c=mk({txns:[{id:'c1',book:'me',kind:'expense',amount:12000,cat:'repair',account:'card',date:'2026-09-20',note:'x'}]});
  c.run("app.go('wallet');payCard={id:'card',mode:'other',amount:'11000',from:'cib',date:'2026-09-25'};app.doPayCard('card')");t('سداد الكارت بأكتر من اللي في البنك: اترفض', !!c.no()&&c.J('D.txns.length')===1&&c.run('payCard.amount')==='11000'); }
{ // المكتب
  const x=mk(), f=o=>x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),${JSON.stringify(Object.assign({kind:'expense',item:'ورق',ocat:'c1',date:'2026-09-25',hasFee:false},o))});draftO.ocatPicked=true;app.oSave()`);
  f({amount:'3100',account:'ocash',extra:false});const a=x.no();t('أكتر من كاش العهدة: اترفض ويقول «جزء من فلوسي»', /«كاش العهدة» فيه 3,000 بس/.test(a)&&/جزء من فلوسي/.test(a)&&x.J('D.txns.length')===0&&x.run('draftO.amount')==='3100', a);
  f({amount:'3100',account:'ocash',mine:true,mineAll:false,mineAmt:'100',mineFrom:'cash',extra:true});t('100 من فلوسك: اتسجلت', !x.no()&&x.B('office','ocash')===0&&x.B('me','cash')===4900, x.B('office','ocash'));
  f({amount:'6000',account:'ocash',mine:true,mineAll:true,mineFrom:'cash',extra:true});t('كلها من فلوسك وكاشك مش مكفي: اترفض', /«كاش» فيه 4,900 بس/.test(x.no())&&x.B('me','cash')===4900);
  f({amount:'20001',account:'cib',extra:false});t('نصيب المكتب في الحساب المشترك مش مكفي (وفلوسك فيه مابتتحسبش)', /«نصيب المكتب في حساب CIB» فيه 20,000 بس/.test(x.no())); }
{ // اللي البنك بيخصمه لوحده، والدخل، والمسح: مابيترفضوش
  const x=mk({txns:[{id:'p8',book:'me',kind:'expense',amount:100,cat:'subs',account:'cash',date:'2026-08-24',note:'خدمة'}],subs:[{id:'s1',name:'خدمة',amount:100,cur:'EGP',next:'2026-10-24',account:'cash',cycle:'monthly',arr:true,owner:'me',dues:[],payments:[{d:'2026-08-24',t:'p8',paid:100,fee:3,feePending:true}]}]});
  x.run("D.accounts.find(a=>a.id==='cash').opening=100;save();app.go('home')");x.doc.getElementById('feein').value='3';x.run("feeDate='2026-08-26';app.confirmFee('s1|p8')");t('التدبير بينزل عادي', !x.no()&&x.B('me','cash')===-3, x.B('me','cash'));
  x.run("app.setBook('me');app.go('add');app.setKind('income');app.setIcat('other_in');app.setAccount('cash');app.dset('amount','2');app.saveEntry()");t('والدخل على حساب بالسالب عادي', !x.no()&&x.B('me','cash')===-1);
  x.run(`app.delTxn(${E},D.txns.find(t=>t.kind==='income').id)`);t('والمسح عادي', !x.no()&&x.B('me','cash')===-3); }
{ // فاتورة فيها صور مستنية: الرفض مابيسيبش صورة لحركة مش موجودة
  const x=mk();x.run("app.setBook('me');app.go('scan');app.manualBill();scan.items=[{name:'شاي',amount:9000,cat:'other'}];Object.assign(scan,{account:'cash',merchant:'محل',date:'2026-09-25',hasFee:false,extra:false,imgs:['QUJD']});app.saveReceipt()");
  t('الفاتورة: اترفضت وأصنافها وصورتها زي ما هي', !!x.no()&&x.J('D.txns.length')===0&&x.J('scan.items[0].amount')===9000&&x.J('(scan.imgs||[]).length')===1&&x.run('scan.stage')==='review'&&!/QUJD/.test(x.store['masarify:imgq']||'')); }
done('b158');
