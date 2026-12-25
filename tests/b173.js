// الدفعة 1 من الفحص الأعمق، الفورمات: رسالة المرتب، الرسوم في التعديل، الفاتورة من غير سعر، الفاوتشر المتكرر، تعديل الشهادة، وشاشة البداية
const {boot,seed,t,done}=require('./harness');
const E='{stopPropagation(){}}', U=(y,m,d)=>Date.UTC(y,m-1,d,12), r2=x=>Math.round(x*100)/100, tick=()=>new Promise(r=>setImmediate(r));
const CATS=[{id:'gro',label:'بقالة'},{id:'med',label:'صحة'},{id:'other',label:'حاجات تانية'},{id:'fees',label:'عمولات ورسوم'}];
const TX=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
function wrap(x){x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.toast=()=>x.run('_lastToast');
  x.bal=id=>x.J("balances('me')")[id];
  x.save=js=>{const was=x.J('D.txns.map(t=>t.id)');x.run(js+";app['saveEntry']()");return x.J('D.txns').filter(t=>!was.includes(t.id));};
  x.exp=o=>x.save(`app.setBook('me');app.go('add');app.setKind('expense');Object.assign(draft,${JSON.stringify(Object.assign({account:'cib',cat:'gro',note:'حاجة',date:'2026-09-15',extra:false,arr:false},o))});draft.catPicked=true;app.dset('amount','${o.amt}');app.setHasFee(true);render()`);
  x.edit=id=>x.run(`app.setBook('me');app.go('log');app.startTxnEdit(${E},'${id}')`);
  x.fee=()=>x.J("D.txns.filter(t=>t.cat==='fees').map(t=>t.amount)");
  return x;}
const mk=(o,now)=>wrap(boot(seed(Object.assign({cats:CATS,monthMode:'salary',salDay:8,officeOn:false},o)),now||U(2026,9,16)));
const T=[], block=(n,f)=>T.push([n,f]);

block('رسالة المرتب', async()=>{
  const sms=async(acc)=>{const x=mk({psplit:{start:'2026-08-01',q:0,a0:0,l0:0,m0:15000,v:4},foodAmt:2000,foodCats:['gro'],txns:[{id:'s1',book:'me',kind:'income',amount:6000,account:'cib',date:'2026-08-08',note:'مرتب',salary:true,_q:1}]},U(2026,9,8));
    x.run(`readSms=async()=>({ops:[{kind:'income',amount:9000,account:'${acc}',place:'',note:'إيداع',date:'2026-09-08'}]});app.readSmsNow('x')`);for(let i=0;i<8;i++)await tick();x.id=x.J('D.txns.find(t=>t.amount===9000).id');return x;};
  let x=await sms('cib');const a0=x.J('partsCalc()').a;
  t('الدخل من رسالة بيستنى تفاصيله', x.J(`D.txns.find(t=>t.id==='${x.id}').needs`)===true&&x.J('salaryDatesAll()').length===1);
  x.run(`app.go('home');alertsOpen=true;app.startNeeds('${x.id}')`);
  t('بيسأل على النوع والتقسيم بعده', /نوع الدخل/.test(x.V())&&!/بيتقسم إزاي/.test(x.V())&&x.pay('saveNeeds')==='-');
  x.run("app.ndPick('icat','salary')");t('المرتب: بيسأل على التقسيم و«احفظ» مقفول', /بيتقسم إزاي/.test(x.V())&&x.pay('saveNeeds')==='فاضل: بيتقسم إزاي');
  x.run("app.ndPick('spl','n')");t('جاوبت: مفتوح', x.pay('saveNeeds')==='');x.run(`app.saveNeeds('${x.id}')`);
  const p=x.J('partsCalc()');t('الأصول زادت 3,000 والفترة بدأت من النهارده', r2(p.a-a0)===3000&&x.J('salaryDatesAll()').join()==='2026-08-08,2026-09-08'&&x.J('partsView().food').from==='2026-09-08', p.a+' '+a0);
  t('ومااتحسبش مرتين', x.bal('cib')===10000+6000+9000&&!x.J(`D.txns.find(t=>t.id==='${x.id}').needs`));
  x=await sms('');x.run(`app.go('home');alertsOpen=true;app.startNeeds('${x.id}');app.ndPick('icat','salary');app.ndPick('spl','n')`);
  t('من غير حساب: مقفول لحد ما يختار', x.pay('saveNeeds')==='فاضل: دخلت على أنهي حساب');x.run(`app.ndAcct('cib');app.saveNeeds('${x.id}')`);t('اختار: اتسجل', x.bal('cib')===25000&&x.J('salaryDatesAll()').length===2);
});

block('الرسوم في التعديل', ()=>{
  let x=mk(), L=x.exp({amt:'1000'});t('1,000 رسومها 1', x.fee().join()==='1');const id=L.find(q=>q.cat!=='fees').id;
  x.edit(id);x.run("app.dset('amount','5000');app['saveEntry']()");t('بقت 5,000: رسومها 5 مرة واحدة', x.fee().join()==='5'&&x.bal('cib')===4995, x.fee().join());
  x.edit(id);x.run("app.dset('feeAmt','2');app['saveEntry']()");x.edit(id);x.run("app.dset('amount','3000');app['saveEntry']()");t('كتب الرسوم بإيده: ماتتغيرش', x.fee().join()==='2'&&x.bal('cib')===6998, x.fee().join());
  x.run('app.undoLast()');t('تراجع', x.bal('cib')===4998);
  /* بفاوتشر وبجزء من حساب تاني: الرسوم على اللي خرج من البنك */
  x=mk();L=x.exp({amt:'1000',extra:true,partOn:true,partAcc:'cash',partAmt:'400'});const m=L.find(q=>q.cat!=='fees'&&!q.partOf).id;t('جزء 400 كاش: رسوم 600 = 0.6', x.fee().join()==='0.6', x.fee().join());
  x.edit(m);x.run("app.dset('amount','2400');app['saveEntry']()");t('بقى 2,400: رسوم 2,000 = 2', x.fee().join()==='2'&&x.bal('cib')===7998&&x.bal('cash')===4600, x.fee().join());
  /* سحب من مكنة: رقم ثابت */
  x=mk();x.save(`app.setBook('me');app.go('add');app.setKind('transfer');app.setAccount('cib');app.setTo('cash');app.dset('swap',false);app.dset('amount','500');app.setSvFee(true)`);
  const w=x.J("D.txns.find(t=>t.kind==='transfer').id"), f0=x.fee().join();x.edit(w);x.run("app.dset('amount','700');app['saveEntry']()");t('سحب: الرسوم مرة واحدة', x.fee().join()===f0&&f0==='5'&&x.bal('cib')===9295&&x.bal('cash')===5700, x.fee().join());
  /* سطر رسوم قديم مربوط من بره العملية (feeOf) */
  const old=()=>mk({txns:[{id:'f',book:'me',kind:'expense',amount:1,cat:'fees',account:'cib',date:'2026-09-10',note:'رسوم',feeOf:'e',_q:2},{id:'e',book:'me',kind:'expense',amount:1000,cat:'gro',account:'cib',date:'2026-09-10',note:'حاجة',_q:1}]});
  x=old();x.edit('e');t('رسوم قديمة: باينة في الفورم', x.run('draft.hasFee')===true&&x.run('draft.feeAmt')==='1');
  x.run("app.dset('note','تاني');app['saveEntry']()");t('حفظ: مرة واحدة', x.fee().join()==='1'&&x.bal('cib')===8999, x.fee().join());
  x=old();x.edit('e');x.run("app.setHasFee(false);app['saveEntry']()");t('«لأ»: الرسوم القديمة اتشالت', x.fee().length===0&&x.bal('cib')===9000);
  x=old();x.edit('e');x.run("app.dset('amount','2000');app['saveEntry']()");t('المبلغ زاد: القديمة بتمشي معاه', x.fee().join()==='2'&&x.bal('cib')===7998, x.fee().join());
  x.run('app.undoLast()');t('تراجع بيرجّع السطر القديم', x.fee().join()==='1'&&x.bal('cib')===8999&&x.J("(legStrip(D,null),D.txns.find(t=>t.cat==='fees').feeOf)")==='e');
  /* ونفس الحاجة والمصروف متسجل كعملية (الرسوم لسه سطر لوحده بره منها) */
  const op=()=>{const y=mk();const l=y.save(`app.setBook('me');app.go('add');app.setKind('expense');Object.assign(draft,{account:'cib',cat:'gro',note:'حاجة',date:'2026-09-15',extra:false,arr:false,amount:'1000'});draft.catPicked=true;app.setHasFee(false);render()`);y.id=l[0].id;
    y.run(`D.txns.unshift({id:'f',book:'me',kind:'expense',amount:1,cat:'fees',account:'cib',date:'2026-09-15',note:'رسوم',feeOf:'${y.id}',_q:9});save()`);y.edit(y.id);return y;};
  x=op();x.run("app.setHasFee(true);app.dset('note','تاني');app['saveEntry']()");t('عملية ورسومها بره منها: مرة واحدة', x.fee().join()==='1'&&x.bal('cib')===8999, x.fee().join());
  x=op();x.run("app.dset('amount','2000');app['saveEntry']()");t('والمبلغ زاد: رسوم 2 مرة واحدة', x.fee().join()==='2'&&x.bal('cib')===7998, x.fee().join());
  x=op();x.run("app.setHasFee(false);app['saveEntry']()");t('و«لأ» بتشيلها', x.fee().length===0&&x.bal('cib')===9000);
});

block('فاتورة من غير سعر', ()=>{
  const x=mk(), S=(its,o)=>x.run(`app.go('scan');scan=Object.assign(scan0(),{stage:'review',items:${JSON.stringify(its)},merchant:'محل',date:today(),account:'cash',extra:false,hasFee:false},${JSON.stringify(o||{})});render()`);
  S([{name:'جبنة',amount:0,cat:'gro'}]);t('مقفول وبيقول ليه', x.pay('saveReceipt')!==''&&/فاضل: السعر/.test(TX(x.V())), x.pay('saveReceipt'));
  x.run("app['saveReceipt']()");t('ومااتسجلتش', x.J('D.txns').length===0);
  S([{name:'جبنة',amount:0,cat:'gro'},{name:'لبن',amount:30,cat:'gro'}]);t('صنف واحد من غير سعر: بيقول، ومش بيقفل', /من غير سعر: « ?جبنة ?»/.test(TX(x.V()))&&x.pay('saveReceipt')==='');
  x.run("app['saveReceipt']()");t('واتسجلت بـ30', x.J('D.txns').length===1&&x.J('D.txns[0].amount')===30);
  S([{name:'لبن',amount:30,cat:'gro'}],{disc:'30'});x.run("app['saveReceipt']()");t('خصم غطّى الفاتورة كلها: بتتسجل', x.J('D.txns').length===2&&x.J('D.txns[0].amount')===0);
  const y=mk({txns:[{id:'z',book:'me',kind:'expense',amount:0,cat:'gro',account:'cash',date:'2026-09-10',note:'محل',items:[{name:'هدية',amount:0,cat:'gro'}]}]});
  y.edit('z');t('فاتورة قديمة بصفر: تعديلها مش مقفول', y.run("scan.stage")!=='review'||y.run('scanNoPrice()')===false);
});

block('نفس الفاوتشر مرتين', async()=>{
  const V={vouchers:[{id:'v1',code:'111222333',amount:100,expiry:'2027-01-01',used:false},{id:'v2',code:'444555666',amount:50,expiry:'2027-01-01',used:false}]}, x=mk(V);
  x.run("app.goVouchers();showVch=true;vchDraft={code:'',amount:'',expiry:''};");
  const set=o=>x.run(Object.keys(o).map(k=>`app.vchSet('${k}','${o[k]}')`).join(';')+";app.vchWho('me')");
  set({code:'111 222 333',amount:'100',expiry:'2027-01-01'});t('مقفول وبيقول', x.run('vchAddOk()')===false&&x.run('vchAddWhy()')==='الفاوتشر ده متسجل قبل كده.');x.run('app.addVch()');t('ومااتضافش', x.J('D.vouchers').length===2);
  set({code:'777888999',expiry:'2026-09-15'});t('تاريخه فات: مقفول وبيقول', x.run('vchAddOk()')===false&&x.run('vchAddWhy()')==='تاريخ الانتهاء ده فات.');x.run('app.addVch()');t('ومااتضافش ', x.J('D.vouchers').length===2);
  set({expiry:'2026-09-16'});t('آخر يوم النهارده: ينفع', x.run('vchAddOk()')===true);x.run('app.addVch()');t('واتضاف', x.J('D.vouchers').length===3);
  const paste=async m=>{x.run(`showVch=true;vchDraft={code:'',amount:'',expiry:''};vchMsg='';navigator.clipboard={readText:async()=>${JSON.stringify(m)}};app.pasteVchMsg()`);for(let i=0;i<6;i++)await tick();return x.run('vchDraft.code');};
  t('رسالة خصم من البنك: مش فاوتشر', await paste('تم خصم 1500 جم من حسابك المنتهي بـ 9876')===''&&x.run('vchMsg')!=='');
  t('رقم لوحده', await paste('9988 7766')==='99887766');
  const ed=(id,c)=>x.run(`document.getElementById('evcode').value='${c}';document.getElementById('evamt').value='50';document.getElementById('evexp').value='2027-01-01';app.saveEdit('${id}')`), code=()=>x.J("D.vouchers.find(v=>v.id==='v2').code");
  ed('v2','111222333');t('تعديل فاوتشر برقم فاوتشر تاني: بيترفض', code()==='444555666');ed('v2','444555667');t('وبرقم جديد: بيتحفظ', code()==='444555667');
});

block('تعديل الشهادة', ()=>{
  const x=mk({certs:[{id:'c',name:'شهادة',amount:5000,monthly:50,day:5,start:'2026-09-10',end:'2029-09-10',account:'cib',bank:'cib',payments:[]}],txns:[{id:'b',book:'me',kind:'settle',dir:'out',account:'cib',amount:5000,certBuy:'c',date:'2026-09-10',note:'شهادة',_q:1}]});
  const b0=x.bal('cib');x.run("app.go('assets');atab='certs';render();app.startCertEdit('c')");
  t('الفورم فتح والسعر 5,000', x.doc.getElementById('camt').value==='5000'&&b0===5000, b0);
  x.doc.getElementById('camt').value='40000';x.run("app.saveCertEdit('c')");
  t('40,000 والبنك فيه 10,000: مابيتحفظش', x.J('D.certs[0].amount')===5000&&x.bal('cib')===b0, x.J('D.certs[0].amount')+' '+x.bal('cib'));
  x.doc.getElementById('camt').value='9000';x.run("app.saveCertEdit('c')");t('9,000: بيتحفظ', x.J('D.certs[0].amount')===9000&&x.bal('cib')===1000, x.bal('cib'));
});

block('شاشة البداية', ()=>{
  const x=wrap(boot(null,U(2026,9,16)));
  x.run("['cash','bank','credit'].forEach(k=>app.welAdd(k));app.welSet(0,'opening','500');app.welSet(1,'opening','5000');app.welSet(2,'opening','20000');app.welSet(2,'owed','1500');render()");
  t('كامل: مفتوح والمجموع 5,500 من غير حد الكارت', x.run('welWhy()')===''&&x.run('welTotal()')===5500, x.run('welWhy()'));
  x.run("app.welSalary('salary','9000')");t('كتب المرتب: لازم يختار الحساب', x.run('welWhy()')==='فاضل: المرتب دخل على أنهي حساب.');
  t('الكارت مش من الاختيارات', x.J('welSalAccs().map(o=>o.i)').join()==='0,1');
  x.run('app.welDone()');t('من غير اختيار: مابيبدأش', x.J('D.accounts.length')===0);
  /* الموبايل قفل البرنامج في النص */
  x.run('render()');const st=Object.assign({},x.store);boot.raw=st;const y=wrap(boot(null,U(2026,9,16)));t('قفل وفتح: اللي كتبه موجود', y.J('wel.accs').length===3&&y.J('wel.salary')==='9000', JSON.stringify(y.J('wel')));
  y.run("app.welSalary('salaryAcc',1);app.welSalary('salaryDate','2026-09-10');app.welDone()");
  const A=y.J('D.accounts'), B=y.J("balances('me')");
  t('الأرصدة زي ما كتبها، والمرتب جواها', B[A[0].id]===500&&B[A[1].id]===5000&&y.run("bookTotal('me')")===5500, JSON.stringify(B));
  t('المرتب في السجل بتاريخه', y.J('D.txns').length===1&&y.J('D.txns[0].amount')===9000&&y.J('salaryDatesAll()').join()==='2026-09-10');
  t('الكارت: عليه 1,500 ومتاح 18,500', y.run(`cardDebt(D.accounts.find(a=>a.credit))`)===1500&&B[A[2].id]===18500);
  t('واللي كان بيتكتب اتمسح', !Object.keys(y.store).some(k=>/draft$/.test(k)&&y.store[k]));
  const c=wrap(boot(null,U(2026,9,16)));c.run("app.welAdd('credit');app.welSet(0,'opening','20000');app.welSet(0,'owed','0');app.welSalary('salary','9000')");t('كارت بس ومعاه مرتب: بيقول محتاج حساب', /حساب ينزل عليه المرتب/.test(c.run('welWhy()')), c.run('welWhy()'));c.run("app.welSalary('salary','')");t('ومن غير مرتب: مفتوح', c.run('welWhy()')==='');
  const z=wrap(boot(null,U(2026,9,16)));z.run("app.welAdd('bank');app.welSet(0,'opening','3000');app.welSalary('salary','9000');render()");t('حساب واحد: بيتختار لوحده', z.run('welWhy()')===''&&z.run('welSalAcc()')===0);
  z.run('app.welDone()');t('مرتب أكبر من اللي فاضل: الرصيد 3,000', z.run("bookTotal('me')")===3000);
});
(async()=>{for(const [n,f] of T)try{await f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,500),false);}done('b173');})();
