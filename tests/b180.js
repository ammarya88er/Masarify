// الدفعة 3 من الفحص الأعمق (الفورمات والزراير): الفاتورة اللي قرايتها بتفشل
const {boot,seed,t,done}=require('./harness');
const TX=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '), tick=()=>new Promise(r=>setImmediate(r)), wait=async()=>{for(let i=0;i<12;i++)await tick();};
const CATS=[{id:'gro',label:'بقالة'},{id:'med',label:'صحة'},{id:'other',label:'حاجات تانية'},{id:'fees',label:'عمولات ورسوم'}];
const NOW=Date.UTC(2026,8,16,12), IT="{merchant:'محل',date:'2026-09-15',items:[{name:'جبنة',amount:50,cat:'gro',raw:'جبنة'}]}";
const wrap=x=>{x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.tx=()=>TX(x.V());return x;};
/* الصورة بتتقص من غير متصفح، والقراية بترد باللي في __r (كلمة = غلط بالكود ده) */
const fake=x=>x.run(`globalThis.__n=[];shrinkAll=async f=>['t:'+f];shrinkKeep=async f=>'k:'+f;readReceiptAll=async(T,p)=>{__n.push(T.join());if(typeof __r==='string')throw aiErr(__r,__r);return __r;};`);
const mk=(o,raw)=>{boot.idb=1;if(raw)boot.raw=raw;const x=wrap(boot(raw?null:seed(Object.assign({cats:CATS,monthMode:'salary',salDay:8,officeOn:true},o)),NOW));boot.idb=0;fake(x);return x;};
const reopen=x=>{boot.idb=1;boot.raw=Object.assign({},x.store,{[require('./harness').IDB]:x.store[require('./harness').IDB]});const y=wrap(boot(null,NOW));boot.idb=0;fake(y);return y;};
(async()=>{
  for(const [c,m] of [['net','الطلب ماوصلش'],['slow','النت بطيء'],['busy','الخدمة زحمة'],['bad','مش مفهوم'],['authentication_error','المفتاح غلط'],['zzz','ماقدرتش أقرا الفاتورة']]){
    const x=mk();x.run(`__r='${c}';app.pickFile({files:['A'],value:''})`);await wait();
    t(c+': السبب باين والصورة موجودة', x.run('scan.stage')==='held'&&x.tx().includes(m)&&/app\.scanResume/.test(x.V())&&!/scanResume[^>]*disabled|disabled[^>]*scanResume/.test(x.V()), x.tx().slice(0,120));
    x.run(`__r=${IT};app.scanResume()`);await wait();
    t(c+': «اقرا الفاتورة» قرتها من نفس الصورة', x.run('scan.stage')==='review'&&x.J('__n').join('|')==='t:A|t:A'&&x.J('scan.imgs').join()==='k:A'&&x.run('scan.err')==='');}
  /* مفيش أصناف في الصورة: بترجع للأول زي ما كانت */
  let x=mk();x.run("__r={items:[]};app.pickFile({files:['A'],value:''})");await wait();
  t('مالقاش أصناف: صورة تانية', x.run('scan.stage')==='idle'&&/مالقتش أصناف/.test(x.tx()));
  /* فشلت، وبعدين البرنامج اتقفل: الصورة بترجع */
  x=mk();x.run("__r='net';app.pickFile({files:['A'],value:''})");await wait();
  let y=reopen(x);await wait();t('قفل وفتح بعد الفشل', y.run('scan.stage')==='held'&&y.run("tab")==='scan'&&!/وهو بيقرا/.test(y.tx())&&/اقرا الفاتورة/.test(y.tx()), y.tx().slice(0,150));
  y.run(`__r=${IT};app.scanResume()`);await wait();t('واتقرت', y.run('scan.stage')==='review'&&y.J('__n').join()==='t:A');
  x.run('app.cancelScan()');t('«إلغاء» بيشيلها', x.run('scan.stage')==='idle'&&!x.store['masarify:draft']);
  /* فاتورة عملية جاية من رسالة: بتفضل مربوطة بيها بعد الفشل */
  x=mk({txns:[{id:'n',book:'me',kind:'expense',amount:50,account:'cib',cat:'other',date:'2026-09-14',needs:true,place:'محل',_q:1}]});
  x.run("__r='net';app.pickFile({files:['A'],value:''},'n')");await wait();x.run(`__r=${IT};app.scanResume()`);await wait();
  t('عملية محتاجة مراجعة: لسه مربوطة', x.run('needsTxn')==='n'&&x.run('scan.date')==='2026-09-14'&&x.run('scan.account')==='cib');
  /* العملية اتمسحت وهي مستنية: بتتقرا كفاتورة عادية */
  x=mk({txns:[{id:'n',book:'me',kind:'expense',amount:50,account:'cib',cat:'other',date:'2026-09-14',needs:true,place:'محل',_q:1}]});
  x.run("__r='net';app.pickFile({files:['A'],value:''},'n')");await wait();x.run(`D.txns=[];save();__r=${IT};app.scanResume()`);await wait();
  t('والعملية اتمسحت: فاتورة لوحدها', !x.run('needsTxn')&&x.run('scan.stage')==='review');
  /* بتعدّل عملية تانية والقراية فشلت */
  x=mk({txns:[{id:'a',book:'me',kind:'expense',amount:20,account:'cash',cat:'gro',date:'2026-09-14',note:'عيش',_q:1}]});
  x.run("__r='net';app.pickFile({files:['A'],value:''});app.go('log');app.startTxnEdit({stopPropagation(){}},'a')");await wait();
  t('فشلت وانت بتعدّل: التعديل زي ما هو', !!x.run('editOp')&&x.run('editHold.scan.stage')==='held');
  x.run('app.cancelEditOp()');x.run("app.go('add')");x.run(`__r=${IT};app.scanResume()`);await wait();t('وبعده بتتقرا', x.run('scan.stage')==='review');

  /* «صوّر الباقي» وانت بتعدّل فاتورة قديمة: الصورة بتفضل */
  x=mk();x.run(`__r=${IT};app.pickFile({files:['A'],value:''})`);await wait();
  x.run("Object.assign(scan,{account:'cash',extra:false,split:false,fromFloat:false});app.saveReceipt()");await wait();
  x.run("app.startTxnEdit({stopPropagation(){}},D.txns.find(y=>y.items).id)");x.run("__r='net';app.addPhoto({files:['B'],value:''})");await wait();
  t('تعديل فاتورة: صورة الباقي لسه موجودة بعد الفشل', !!x.run('editOp')&&x.run('scan.stage')==='review'&&x.run('!!restPic(scan)')===true&&/app\.restRetry/.test(x.V()));

  /* «صوّر الباقي» */
  x=mk();x.run(`__r=${IT};app.pickFile({files:['A'],value:''})`);await wait();
  x.run("app.iset(0,'amount','60');__r='net';app.addPhoto({files:['B'],value:''})");await wait();
  t('«صوّر الباقي» فشلت: السبب وزرار', /الطلب ماوصلش/.test(x.tx())&&/اقرا الصورة تاني/.test(x.tx())&&x.J('scan.items').length===1&&Number(x.J('scan.items')[0].amount)===60&&!x.run('scan.busy'), x.tx().slice(0,300));
  y=reopen(x);await wait();t('قفل وفتح: الأصناف والصورتين', y.run('scan.stage')==='review'&&y.J('scan.items').length===1&&y.J('scan.imgs').join()==='k:A'&&/اقرا الصورة تاني/.test(y.tx())&&/لسه ماتقرتش/.test(y.tx()), y.tx().slice(0,200));
  for(const z of [x,y]){z.run("__r={items:[{name:'لبن',amount:30,cat:'gro',raw:'لبن'}]};app.restRetry()");await wait();
    t('قرتها: الجديد بس اتضاف', z.J('scan.items.map(i=>i.name)').join()==='جبنة,لبن'&&z.J('scan.imgs').join()==='k:A,k:B'&&!/اقرا الصورة تاني|ماوصلش/.test(z.tx())&&z.J('__n').pop()==='t:B');}
  y=reopen(x);await wait();t('وبعدها قفل وفتح: مفيش صورة مستنية', y.J('scan.imgs').join()==='k:A,k:B'&&!/اقرا الصورة تاني/.test(y.tx()));
  x.run("__r='net';app.addPhoto({files:['C'],value:''})");await wait();x.run("scan.account='cash';scan.items.forEach(i=>i.cat='gro');render();app.saveReceipt()");await wait();
  t('اتسجلت من غير ما الغلط يتخزن معاها', x.J('D.txns').length>0&&!x.J('Object.values(D.ops).some(o=>o.d.err)')&&!JSON.stringify(x.J('D')).includes('t:C'), x.run('_lastToast'));
  x.run("app.go('add')");t('والفاتورة الجاية نضيفة', !/اقرا الصورة تاني|ماوصلش/.test(x.tx()));
  done();
})();
