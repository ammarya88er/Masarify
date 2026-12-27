// فحص الاستخدام — الغلط الواضح: البحث باليوم زي ما بيتكتب (ورقم لوحده = مبلغ بس)، واسم الصنف اللي اتعدل بعد الحفظ
// بيتعلّم، وتنبيه الاشتراك بيقول بتاع مين، و«شيل خالص» بدوستين، ومفيش رسالة مرتين
const {boot,seed,t,done}=require('./harness');
const TX=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '), EV='{stopPropagation(){}}';
const NOW=Date.UTC(2026,8,16,12), tick=()=>new Promise(r=>setImmediate(r));
const mk=(o,now)=>{const x=boot(seed(o||{}),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.tx=()=>TX(x.V());return x;};
const EX=(id,date,amount,o)=>Object.assign({id,book:'me',kind:'expense',amount,account:'cash',cat:'grocery',date,note:'حاجة '+id,_q:1},o);

(async()=>{
{ // ---- البحث
  const x=mk({monthMode:'cal',txns:[EX('a','2026-09-16',70),EX('b','2026-09-15',20),EX('c','2026-09-14',26),EX('d','2026-09-12',300),EX('e','2026-08-22',40),EX('f','2026-08-02',50),EX('g','2025-08-22',60),
    EX('h','2026-08-20',90,{items:[{name:'جبنة',amount:60,cat:'grocery'},{name:'لبن',amount:30,cat:'grocery'}],note:'فاتورة'})].map(z=>z)});
  x.run("app.go('log')");
  const S=q=>{x.run(`app.search(${JSON.stringify(q)})`);const h=x.run('logList()');return (h.match(/id="tx-([a-z])"/g)||[]).map(m=>m.slice(7,-1)).sort().join('');};
  t('رقم لوحده = المبلغ بس (20 مش كل حاجة في 2026)', S('20')==='b', S('20'));
  x.run("D.txns.find(z=>z.id==='g').note='كيس 200 جرام'");t('و«20» مش بتلاقي «200 جرام»، و«200» بتلاقيه', S('20')==='b'&&S('200')==='g', S('20')+' '+S('200'));
  t('و26 كمان', S('26')==='c', S('26'));
  t('و12 مش بيطلّع يوم 12', S('12')==='', S('12'));
  t('«22 أغسطس» بيطلّع اليوم ده في أي سنة', S('22 أغسطس')==='eg', S('22 أغسطس'));
  t('«2 أغسطس» مش بيطلّع 22', S('2 أغسطس')==='f', S('2 أغسطس'));
  t('من غير همزة ونص الاسم', S('22 اغس')==='eg', S('22 اغس'));
  t('بالسنة', S('22 أغسطس 2026')==='e', S('22 أغسطس 2026'));
  t('الشهر لوحده', S('أغسطس')==='efgh'&&S('أغسطس 2026')==='efh', S('أغسطس')+' '+S('أغسطس 2026'));
  t('22/8 و 22-8 و 22/8/2026 و 22/8/26', S('22/8')==='eg'&&S('22-8')==='eg'&&S('22/8/2026')==='e'&&S('22/8/26')==='e', [S('22/8'),S('22-8'),S('22/8/2026'),S('22/8/26')].join());
  t('بترتيب البرنامج القديم', S('2026-08-22')==='e'&&S('08-22')==='eg'&&S('2026-08')==='efh', [S('2026-08-22'),S('08-22'),S('2026-08')].join());
  t('أرقام عربي', S('٢٢/٨')==='eg', S('٢٢/٨'));
  t('النهارده وإمبارح وأول إمبارح', S('النهارده')==='a'&&S('إمبارح')==='b'&&S('أول إمبارح')==='c', [S('النهارده'),S('إمبارح'),S('أول إمبارح')].join());
  t('تاريخ مش موجود أو غلط: مفيش نتايج ومفيش عطل', S('31/2')===''&&S('45/18')===''&&S('0/0')===''&&S('/')==='', [S('31/2'),S('45/18')].join());
  t('يوم الفاتورة بيجيبها كلها مش صنف صنف', S('20 أغسطس')==='h'&&!/سطرين/.test(TX(x.run('logList()'))), TX(x.run('logList()')).slice(0,80));
  t('اسم الصنف لسه شغال', /جبنة/.test((S('جبنة'),TX(x.run('logList()')))));
  /* جوه تصنيف متختار */
  x.run("app.setF('cat','grocery')");t('ومع تصنيف متختار', (S('22/8/2026'),TX(x.run('logList()'))).indexOf('مصروف 40')>-1, TX(x.run('logList()')).slice(0,80));
}
{ // ---- شرا بالقسط على الكارت: يوم الشرا مابيجيبش أقساط أيام تانية في المجموع، ويوم الكشف بيجيب قسطه
  const x=mk({monthMode:'cal',txns:[EX('p','2026-06-10',600,{account:'card',cat:'devices',insBuy:'i1',note:'سماعة'}),EX('q','2026-06-10',35)],
    installments:[{id:'i1',name:'سماعة',mode:'bank',src:'card',principal:600,months:6,monthly:100,rate:0,firstKey:'2026-07',buyDate:'2026-06-10',paid:0,payments:[]}]});
  x.run("app.go('log');app.search('10 يونيو')");const h=TX(x.run('logList()'));
  t('رقم اليوم: المصروف التاني بس (والقسط بيتحسب في يوم كشفه)', /مصروف 35 /.test(h), h.slice(0,100));
  const d=x.J("insShareTx(today()).map(z=>[z.date,z.amount])");t('فيه أقساط نزلت فعلًا', d.length>0, JSON.stringify(d));
  x.run("app.search('سماعة')");t('والبحث بالاسم زي ما كان: مجموع أقساطها', TX(x.run('logList()')).indexOf('مصروف '+d.reduce((a,z)=>a+z[1],0))>-1, TX(x.run('logList()')).slice(0,80)+JSON.stringify(d));
}
{ // ---- التعلّم: عدّلت اسم الصنف وتصنيفه بعد الحفظ
  const x=mk({txns:[]});x.run("localStorage.setItem(AKEY,'sk-ant-1');shrinkAll=async()=>['b64'];shrinkKeep=async()=>'small';");
  const read=async items=>{x.run("fetch=async()=>({status:200,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:"+JSON.stringify(JSON.stringify({merchant:'سوق',date:'16/09/2026',items}))+"}]})});app.go('scan');app.pickFile({files:[{}],value:''})");for(let i=0;i<12;i++)await tick();};
  const R=[{raw:'YOG GRK 500',name:'زبادي يوناني كبير 500 جرام',qty:1,amount:40,cat:'dairy'},{raw:'BISC X',name:'بسكويت',qty:1,amount:10,cat:'snacks'}];
  const save="Object.assign(scan,{extra:false,split:false,fromFloat:false,hasFee:false});app.scanAccount('cash');app.saveReceipt();";
  const L=k=>x.J(`(D.scanLearn[rawKey('${k}')]||{})`), id=()=>x.run("D.txns.find(z=>z.items).id");
  await read(R);x.run(save);
  t('أول قراءة: الاسم زي ما اتقرا', L('YOG GRK 500').n==='زبادي يوناني كبير 500 جرام');
  x.run(`app.startTxnEdit(${EV},'${id()}');app.iset(0,'name','زبادي');app.setItemCat(1,'grocery');app.saveReceipt()`);
  t('الاسم الجديد اتعلّم', L('YOG GRK 500').n==='زبادي'&&L('YOG GRK 500').c==='dairy', JSON.stringify(L('YOG GRK 500')));
  t('والتصنيف الجديد', L('BISC X').n==='بسكويت'&&L('BISC X').c==='grocery', JSON.stringify(L('BISC X')));
  t('ومفيش علامة من الفورم اتحفظت', !/"lw"/.test(x.run('JSON.stringify(D)')));
  x.run(`app.startTxnEdit(${EV},'${id()}');app.iset(0,'name','زبادي لايت');app.saveReceipt()`);t('وتعديل تاني كمان', L('YOG GRK 500').n==='زبادي لايت');
  x.run('app.undoLast()');t('التراجع بيرجّعه', L('YOG GRK 500').n==='زبادي');
  await read(R);t('الفاتورة الجاية: بالاسم والتصنيف بتوعك', x.J('scan.items.map(i=>[i.name,i.cat])').join()==='زبادي,dairy,بسكويت,grocery', JSON.stringify(x.J('scan.items')));
  x.run(save);
  /* تعديل فاتورة قديمة والكلام اتقرا بعدها في واحدة أحدث: الأحدث هو اللي بيمشي */
  const old=x.J("D.txns.filter(z=>z.items).map(z=>z.id)").slice(-1)[0];
  x.run(`app.startTxnEdit(${EV},'${old}');app.iset(0,'name','حاجة تانية');app.saveReceipt()`);t('تعديل فاتورة أقدم مابيغيرش اللي اتعلمه من الأحدث', L('YOG GRK 500').n==='زبادي', L('YOG GRK 500').n);
  /* فتح وإلغاء، وفتح وحفظ من غير تغيير */
  const b=x.run('JSON.stringify(D)');x.run(`app.startTxnEdit(${EV},'${id()}');app.iset(0,'name','غيره');app.cancelEditOp()`);t('إلغاء: مفيش حاجة اتغيرت', x.run('JSON.stringify(D)')===b);
}
{ // اللي اتعلمه قبل كده من غير رقم عملية: بيمشي بس لو الاسم القديم مابقاش موجود
  const it=n=>[{name:n,amount:40,cat:'grocery'},{name:'لبن',amount:10,cat:'grocery'}];
  const go=two=>{const x=mk({scanLearn:{'raw one':{n:'جبنة رومي مبشورة',c:'grocery'}},txns:[EX('r','2026-09-15',50,{items:it('جبنة رومي مبشورة'),merchant:'سوق',op:'o1'})].concat(two?[EX('s','2026-09-10',50,{items:it('جبنة رومي مبشورة'),merchant:'سوق'})]:[]),
    ops:{o1:{f:'receipt',b:'me',d:{stage:'review',items:it('جبنة رومي مبشورة'),merchant:'سوق',date:'2026-09-15',account:'cash'}}}});
    x.run(`app.startTxnEdit(${EV},'r');app.iset(0,'name','جبنة رومي');Object.assign(scan,{extra:false});app.saveReceipt()`);return x;};
  let x=go(0);t('قديم: الاسم اتغير فعلًا', x.run("D.txns[0].items[0].name")==='جبنة رومي');
  t('قديم والاسم مابقاش موجود: اتعلّم', x.run("D.scanLearn['raw one'].n")==='جبنة رومي', x.run("D.scanLearn['raw one'].n"));
  x=go(1);t('قديم ولسه موجود في فاتورة تانية: زي ما هو', x.run("D.scanLearn['raw one'].n")==='جبنة رومي مبشورة');
}
{ // ---- اشتراكين بنفس الاسم
  const S=(id,o)=>Object.assign({id,name:'Musicly',amount:100,cur:'EGP',cycle:'month',next:'2026-10-14',account:'card',payments:[{t:'t'+id,d:'2026-09-14',fee:3,feePending:true}]},o);
  const x=mk({subs:[S('s1'),S('s2',{owner:'other',ownerName:'رامز'}),S('s3',{next:'2026-09-16',payments:[],owner:'other',ownerName:'نادر'})],
    txns:[EX('ts1','2026-09-14',100,{account:'card',cat:'subs',note:'Musicly'}),EX('ts2','2026-09-14',100,{account:'card',cat:'subs',note:'Musicly'})]});
  x.run("app.go('home');alertsOpen=true;render()");const h=x.tx();
  t('تنبيه التدبير: بتاع مين', (h.match(/Musicly \(بتاع رامز\) تدبير دفعة/g)||[]).length===1&&/Musicly تدبير دفعة/.test(h), h.slice(0,600));
  t('و«مستني الخصم» كمان', /Musicly \(بتاع نادر\) 100 جنيه · مستني الخصم/.test(h));
}
{ // ---- «شيل خالص» و«امسح» في سجل الصيانة بدوستين
  const x=mk({owed:[{id:'o1',who:'رامز',amount:500,date:'2026-09-10',note:'سلفة'}]});
  x.run("app.go('home');alertsOpen=true;app.startOwedGet('g_رامز')");
  t('أول دوسة بتسأل بس', /askDel\('owdg_رامز'\)/.test(x.V())&&!/onclick="app\.dropOwedGroup/.test(x.V()));
  x.run("app.askDel('owdg_رامز')");t('وبعدها «أكّد»', /onclick="app\.dropOwedGroup\('g_رامز'\)">أكّد — شيل خالص/.test(x.V())&&x.run('D.owed.length')===1);
  x.run("app.cancelOwedGet();app.startOwedGet('g_رامز')");t('قفل الفورم بيرجّع السؤال من الأول', !/onclick="app\.dropOwedGroup/.test(x.V()));
  const b=x.run('JSON.stringify(D.owed)');x.run("app.dropOwedGroup('g_رامز')");t('زرار التراجع بيقول اللي حصل', x.run('lastUndo.label')==='شلت اللي ليك عند رامز', x.run('lastUndo.label'));
  x.run('app.undoLast()');t('والتراجع بيرجّعها', x.run('JSON.stringify(D.owed)')===b);
  const y=mk({vehicles:[{id:'v1',name:'العربية',odo:9000,odoOn:'2026-09-10',parts:undefined,maintLog:[{id:'m1',part:'oil',odo:5000,date:'2026-08-01'}]}]});
  y.run("app.go('wallet');app.setWtab('veh');app.mLogOpen('v1','oil')");
  t('سجل الصيانة: المسح بيسأل الأول', !/onclick="app\.mLogDel/.test(y.V())&&/askDel\('mlm1'\)/.test(y.V()), y.tx().slice(0,200));
  y.run("app.askDel('mlm1')");t('وبعدها بيمسح', /onclick="app\.mLogDel\('v1','m1'\)">أكّد المسح/.test(y.V()));
}
{ // ---- الرسالة اللي بتقول نفس كلام زرار التراجع بتختفي
  const x=mk(), S=m=>x.run(`TOASTSAME.test(${JSON.stringify(m)})`);
  t('التكرار بيختفي', ['اتحول','اتسجلت','اتسجل السداد','اتسجل الكشف','اتضافت البيعة','خبّيته','تمام'].every(S));
  t('واللي بتقول حاجة زيادة بتفضل', !['اتحول المكتب','وصل','غيّرت الباقة','مااتحفظتش','هيرجعلك بعد المرتب'].some(S));
}
{ // ---- يوم ميعاد المرتب نفسه: «لحد المرتب النهارده» كانت بتبان كإن المرتب نزل
  const SL=d=>({id:'s'+d,book:'me',kind:'income',icat:'salary',salary:true,amount:9000,account:'cash',date:d,note:'مرتب',_q:1});
  const at=(m,d)=>{const x=mk({txns:[SL('2026-08-20')],salDay:20},Date.UTC(2026,m,d,12));return x.run('tillLine(spendCalc())');};
  t('يوم الميعاد', at(8,20)==='المرتب ميعاده النهارده', at(8,20));
  t('واللي قبله زي ما هو', /^لحد المرتب .*فاضل يوم واحد$/.test(at(8,19)), at(8,19));
  t('واللي بعده لو المرتب اتأخر', at(8,22)==='لحد ما المرتب ينزل', at(8,22));
}
{ // ---- مراجعة الدفعة: التعلّم في الحالات اللي كانت ناقصة
  const N=()=>{const x=mk({txns:[],cats:undefined});x.run("localStorage.setItem(AKEY,'sk-ant-1');shrinkAll=async()=>['b64'];shrinkKeep=async()=>'small';");
    x.read=async items=>{x.run("fetch=async()=>({status:200,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:"+JSON.stringify(JSON.stringify({merchant:'سوق',date:'16/09/2026',items}))+"}]})});app.go('scan');app.pickFile({files:[{}],value:''})");for(let i=0;i<12;i++)await tick();};
    x.L=k=>{const m=x.J(`(D.scanLearn[rawKey('${k}')]||{})`);return m.n+'|'+m.c;};
    x.sv="Object.assign(scan,{extra:false,split:false,fromFloat:false,hasFee:false});if(!editOp)app.scanAccount('cash');app.saveReceipt();";
    x.ed=c=>x.run(`app.startTxnEdit(${EV},D.txns.find(z=>z.items).id);${c};app.saveReceipt()`);return x;};
  const R=(raw,name,amount,cat)=>({raw,name,qty:1,amount,cat}), TWO=[R('CHIPS TOM','شيبسي',10,'snacks'),R('CHIPS SALT','شيبسي',12,'snacks'),R('MILK','لبن',20,'dairy')];
  let x=N();await x.read(TWO);x.run(x.sv);x.ed("app.iset(0,'name','شيبسي طماطم');app.iset(1,'name','شيبسي ملح');app.iset(2,'name','لبن كامل')");
  t('صنفين بنفس الاسم بقوا اسمين: مفيش واحد بياخد اسم التاني', x.L('CHIPS TOM')==='شيبسي|snacks'&&x.L('CHIPS SALT')==='شيبسي|snacks', x.L('CHIPS TOM')+' '+x.L('CHIPS SALT'));
  t('واللي لوحده اتعلّم عادي', x.L('MILK')==='لبن كامل|dairy', x.L('MILK'));
  x=N();await x.read(TWO);x.run(x.sv);x.ed("app.setItemCat(0,'grocery');app.iset(1,'name','شيبسي ملح')");
  t('وواحد تصنيفه والتاني اسمه: زي ما هم', x.L('CHIPS TOM')==='شيبسي|snacks'&&x.L('CHIPS SALT')==='شيبسي|snacks', x.L('CHIPS TOM')+' '+x.L('CHIPS SALT'));
  x=N();await x.read(TWO);x.run(x.sv);x.ed("scan.items.splice(0,1);app.iset(0,'name','شيبسي ملح')");
  t('وواحد اتمسح والتاني اتغير اسمه: زي ما هم', x.run("D.txns.find(z=>z.items).items.length")===2&&x.L('CHIPS TOM')==='شيبسي|snacks'&&x.L('CHIPS SALT')==='شيبسي|snacks', x.L('CHIPS TOM')+' '+x.L('CHIPS SALT'));
  x=N();await x.read(TWO);x.run(x.sv);x.ed("app.iset(0,'name','بطاطس');app.iset(1,'name','بطاطس')");
  t('والاتنين لنفس الاسم الجديد: اتعلّموا', x.L('CHIPS TOM')==='بطاطس|snacks'&&x.L('CHIPS SALT')==='بطاطس|snacks', x.L('CHIPS TOM')+' '+x.L('CHIPS SALT'));
  /* نفس الفاتورة اتقرت مرتين والتانية اتمسحت */
  x=N();await x.read([R('MILK','لبن',20,'dairy')]);x.run(x.sv);const a=x.run("D.txns.find(z=>z.items).id");await x.read([R('MILK','لبن',20,'dairy')]);x.run(x.sv);
  x.run(`(()=>{const b=D.txns.find(z=>z.items&&z.id!=='${a}');app.delTxn({stopPropagation(){}},b.id);})()`);t('الفاتورة التانية اتمسحت فعلًا', x.run('D.txns.filter(z=>z.items).length')===1);
  x.ed("app.iset(0,'name','لبن كامل')");t('عملية اللي اتعلمه اتمسحت: التعديل في اللي فاضلة بيتعلّم', x.L('MILK')==='لبن كامل|dairy', x.L('MILK'));
  /* تصنيف اتمسح */
  x=N();await x.read([R('MILK','لبن',20,'dairy')]);x.run(x.sv);x.run("app.delCat('dairy')");t('مسح التصنيف مابيسيبش رقمه في اللي اتعلمه', x.L('MILK')==='لبن|', x.L('MILK'));
  x.run("D.scanLearn[rawKey('MILK')].c='dairy'");x.ed("app.iset(0,'name','لبن كامل');app.setItemCat(0,'grocery')");t('ولو نسخة قديمة رجّعته: التعديل بيتعلّم', x.L('MILK')==='لبن كامل|grocery', x.L('MILK'));
  /* التعديل الصغير (فاتورة من غير عملية محفوظة) */
  x=N();await x.read([R('MILK','لبن',20,'dairy'),R('CHEESE','جبنة كبيرة',30,'dairy')]);x.run(x.sv);x.run("(()=>{const z=D.txns.find(q=>q.items);z.sms=1;delete D.ops[z.op];delete z.op;z.id='q1';eTxn=null;})()");
  x.run("eTxn={id:'q1',date:D.txns[0].date,note:'',place:'سوق',account:'cash'};app.eItemName(1,'جبنة');app.eItemCat(0,'grocery');app.saveTxnEdit('q1')");
  t('التعديل الصغير: الاسم والتصنيف بيتعلّموا', x.J("D.txns[0].items.map(i=>i.name+i.cat)").join()==='لبنgrocery,جبنةdairy'&&x.L('MILK')==='لبن|grocery'&&x.L('CHEESE')==='جبنة|dairy', x.L('MILK')+' '+x.L('CHEESE'));
}
{ // ---- «×» جنب «فلوس ليك» في التعديل الصغير: بيتشال مع «احفظ» بس
  const go=()=>{const x=mk({txns:[EX('w','2026-09-15',100)],owed:[{id:'o1',who:'رامز',amount:40,date:'2026-09-15',srcTxn:'w'},{id:'o2',who:'نادر',amount:10,date:'2026-09-15',srcTxn:'w'}]});
    x.run("openTxn='w';eTxn={id:'w',amount:'100',date:'2026-09-15',note:'حاجة w',place:'',account:'cash',cat:'grocery'};app.removeOwed('o1')");return x;};
  let x=go();t('قبل الحفظ: لسه في البيانات، ومش باين في الفورم', x.J('D.owed.map(o=>o.id)').join()==='o1,o2'&&!/removeOwed\('o1'\)/.test(x.run("txnEditForm(D.txns[0])"))&&/removeOwed\('o2'\)/.test(x.run("txnEditForm(D.txns[0])")));
  const b=x.run('JSON.stringify(D)');x.run('app.cancelTxnEdit()');t('«إلغاء» مابيمسحش حاجة', x.run('JSON.stringify(D)')===b);
  x=go();x.run("app.saveTxnEdit('w')");t('«احفظ» بيشيله هو بس', x.J('D.owed.map(o=>o.id)').join()==='o2', x.J('D.owed.map(o=>o.id)').join());
  x.run('app.undoLast()');t('والتراجع بيرجّعه', x.J('D.owed.map(o=>o.id)').join()==='o1,o2');
}
{ // ---- «أكّد المسح» مابيفضلش مفتوح لما تقفل وتفتح
  const x=mk({vehicles:[{id:'v1',name:'العربية',odo:9000,odoOn:'2026-09-10',maintLog:[{id:'m1',part:'oil',odo:5000,date:'2026-08-01'}]}],owed:[{id:'o1',who:'رامز',amount:500,date:'2026-09-10',note:'سلفة'}]});
  x.run("app.go('wallet');app.setWtab('veh');app.mLogOpen('v1','oil');app.askDel('mlm1')");t('السؤال ظاهر', /mLogDel\('v1','m1'\)/.test(x.V()));
  x.run("app.mLogOpen('v1','oil')");t('فتح السجل تاني بيرجّعه «امسح»', !/onclick="app\.mLogDel/.test(x.V())&&/askDel\('mlm1'\)/.test(x.V()));
  x.run("app.askDel('mlm1');app.setWtab('subs');app.setWtab('veh')");t('وتبويب تاني كمان', !/onclick="app\.mLogDel/.test(x.V()));
  x.run("app.go('home');alertsOpen=true;app.startOwedGet('g_رامز');app.askDel('owdg_رامز');app.toggleAlerts();app.toggleAlerts()");t('وقفل التنبيهات', !/onclick="app\.dropOwedGroup/.test(x.V())&&/askDel\('owdg_رامز'\)/.test(x.V()));
}
{ // ---- طرق تانية لكتابة التاريخ
  const x=mk({monthMode:'cal',txns:[EX('a','2026-06-10',10),EX('b','2026-07-10',20),EX('c','2025-07-10',30)]});x.run("app.go('log')");
  const S=q=>{x.run(`app.search(${JSON.stringify(q)})`);return (x.run('logList()').match(/id="tx-([a-z])"/g)||[]).map(m=>m.slice(7,-1)).sort().join('');};
  t('«يونيه» و«يوليه»', S('يونيه')==='a'&&S('10 يوليه')==='bc'&&S('10 يوليه 2026')==='b', [S('يونيه'),S('10 يوليه'),S('10 يوليه 2026')].join());
  t('السنة برقمين بعد الشهر', S('10 يوليو 26')==='b'&&S('10 يوليو 25')==='c', S('10 يوليو 26'));
  t('شهر/سنة', S('7/2026')==='b'&&S('07-2025')==='c'&&S('13/2026')==='', [S('7/2026'),S('07-2025')].join());
}
{ // ---- اشتراك المكتب ليه نفس اسم اشتراكك، وزرار التراجع بعد التصفية
  const S=(id,o)=>Object.assign({id,name:'Musicly',amount:100,cur:'EGP',cycle:'month',next:'2026-09-16',account:'card',payments:[]},o);
  const x=mk({officeOn:true,subs:[S('s1'),S('s2',{owner:'office',ocat:'c1'})]});x.run("app.go('home');alertsOpen=true;render()");
  t('اشتراك المكتب باين إنه بتاع المكتب', /Musicly \(بتاع المكتب\) 100 جنيه · مستني الخصم/.test(x.tx())&&/Musicly 100 جنيه · مستني الخصم/.test(x.tx()), x.tx().slice(0,400));
  x.run("app.setBook('office');app.go('home');app.hdOpen('new','give');app.hdSet('who','سامي');app.hdAcc('ocash');app.hdSet('amt','100');app.hdGiveSave()");
  const h=x.run('D.holders[0]&&D.holders[0].id');x.run(`app.hdOpen('${h}','settle');app.hdLine(0,'item','شاي');app.hdLine(0,'ocat',D.ocats[0].id,1);app.hdLine(0,'amount','100');app.hdSettleSave('${h}')`);
  t('زرار التراجع بيقول إن التصفية اتسجلت', x.run(`holderBal('${h}')`)===0&&x.run('lastUndo.label')==='صفّيت مع سامي', x.run('lastUndo&&lastUndo.label'));
}
done();
})();
