// الثوابت على بياناتك الحقيقية — لازم تعدّي قبل أي رفع:
// ١) تعديل أي حركة من غير ما تغيّر حاجة مايغيّرش أي رقم
// ٢) عمليات عشوائية كتير (تسجيل ثم مسح) بترجّع البيانات والأرصدة زي ما كانت
// ٣) مفيش حاجات بتشاور على حركات مش موجودة أكتر من اللي كان
// بيتشغّل كله مع بعض، أو جزء لوحده عشان الأجزاء تشتغل مع بعض في نفس الوقت:
//   node inv.js edit 0/3   (التعديل: كل تالت حركة)   ·   node inv.js rand   ·   node inv.js undo
const {boot,t,done}=require('./harness');
const PART=process.argv[2]||'', [SH,OF]=(process.argv[3]||'0/1').split('/').map(Number);
const fs=require('fs');
const NOW=Date.UTC(2026,9,15,9,0,0);
/* فلوس الأكل شغالة في الاختبار (لو مفيش مبلغ في بياناتك) عشان حسبتها تتفحص هي كمان */
const data=()=>{const d=JSON.parse(fs.readFileSync(__dirname+'/backup.json','utf8')), D=d.data||d;if(!(Number(D.foodAmt)>0))D.foodAmt=4000;return d;};
/* مقارنة بالمعنى: ترتيب المفاتيح مايفرقش، وعلامة العملية (op) مش بيانات */
const canon=v=>Array.isArray(v)?v.map(canon):(v&&typeof v==='object')?Object.keys(v).filter(k=>k!=='op'&&v[k]!==undefined&&v[k]!==null&&v[k]!=='').sort().reduce((o,k)=>{o[k]=canon(v[k]);return o;},{}):v;
const strip=s=>{const o=JSON.parse(s);delete o._sv;delete o.ghLastSync;delete o.ops;return JSON.stringify(canon(o));};
/* التعديل: لو اتفتحت شاشة العملية بنحفظها زي ما هي، ولو اتفتح التعديل الصغير بنحفظه */
const editSave=(run,id,opened)=>{run(`app.startTxnEdit({stopPropagation(){}},'${id}')`);if(opened)opened();
  const f=run("editOp&&D.ops[editOp]?D.ops[editOp].f:''");
  if(f==='entry')run('app.saveEntry()');else if(f==='office')run('app.oSave()');else if(f==='receipt')run('app.saveReceipt()');
  else run(`app.saveTxnEdit('${id}')`);
  return f;};
const orphans=run=>JSON.parse(run(`(function(){const ids={};D.txns.forEach(t=>ids[t.id]=1);let n=0;
  (D.owed||[]).forEach(o=>{if(o.srcTxn&&!o.got&&!ids[o.srcTxn])n++;});
  (D.subs||[]).forEach(s=>(s.payments||[]).forEach(p=>{if(p.t&&!ids[p.t])n++;}));
  (D.certs||[]).forEach(c=>(c.payments||[]).forEach(p=>{if(p.t&&!ids[p.t])n++;}));
  D.txns.forEach(t=>{if(t.feeOf&&!ids[t.feeOf])n++;});
  const L={};D.txns.forEach(t=>{if(t.link)L[t.link]=(L[t.link]||0)+1;});Object.keys(L).forEach(k=>{if(L[k]<2)n++;});
  return n;})()`));
const bal=run=>run("JSON.stringify([balances('me'),balances('office')])");
/* الأجزاء وفلوس الأكل */
const parts=run=>run("(()=>{const v=partsView();return JSON.stringify(v?[v.e,v.P.a,v.P.l,v.food]:null);})()");
let seedN=7;const rnd=()=>{seedN=(seedN*48271)%2147483647;return seedN/2147483647;};
const pick=a=>a[Math.floor(rnd()*a.length)];

if(!PART||PART==='edit'){ // ١) تعديل من غير تغيير
  const {run}=boot(data(),NOW);run('render();');
  const ids=JSON.parse(run("JSON.stringify(D.txns.map(t=>t.id))")).filter((x,i)=>i%OF===SH);
  const bad=[];
  ids.forEach(id=>{
    /* الفتح لوحده مسموحله بحاجة واحدة: يحوّل ربط الرسوم القديم (feeOf) لربط العملية. أي حاجة غير كده غلط، والحفظ بعد الفتح مايغيّرش حاجة خالص */
    const noFee=s=>s.replace(/"feeOf":"[^"]*",/g,''), raw=strip(run('JSON.stringify(D)'));
    let before=raw;
    editSave(run,id,()=>{before=strip(run('JSON.stringify(D)'));if(noFee(raw)!==noFee(before))bad.push(id+':open');});
    if(run('editOp?1:0')){bad.push(id+':stuck');run('app.cancelEditOp()');}
    const after=strip(run('JSON.stringify(D)'));
    /* العملية القديمة اللي اتحفظت من غير تغيير: بترجع زي ما كانت بالحرف (من غير أي علامة جديدة) */
    if(raw!==after)bad.push(id);
  });
  t('تعديل من غير تغيير مايغيّرش حاجة ('+ids.length+' حركة)', bad.length===0, bad.slice(0,5).join(','));
}
if(!PART||PART==='rand'){ // ٢ و٣) عمليات عشوائية وبعدين مسحها
  const {run}=boot(data(),NOW);run('render();');
  /* رصيد للاختبار: لو الحسابات قربت تخلص، الدفع بيترفض والعمليات تقل */
  run("D.accounts.filter(a=>a.scope!=='office'&&!a.closed&&!a.credit&&!isFxAcc(a.id)&&!isStash(a)).forEach((a,i)=>D.txns.unshift({id:'tst'+i,book:'me',kind:'settle',dir:'in',amount:20000,account:a.id,date:today(),note:'رصيد للاختبار'}));sortTxns();save();render();");
  const b0=bal(run), o0=orphans(run), n0=run('D.txns.length'), p0=parts(run);
  t('فلوس الأكل شغالة في الاختبار', run('!!foodSet()'));
  const accs=JSON.parse(run("JSON.stringify(accountsFor('me').filter(a=>!a.closed&&!isFxAcc(a.id)&&!isStash(a)).map(a=>a.id))"));
  const cats=JSON.parse(run("JSON.stringify(D.cats.map(c=>c.id))"));
  const made=[];
  for(let i=0;i<200;i++){
    const kind=pick(['expense','expense','income','transfer']);
    const acc=pick(accs);let to=pick(accs);if(to===acc)to=accs.find(a=>a!==acc);
    const amt=(Math.floor(rnd()*12000)/100+1).toFixed(2);
    run(`app.go('add');app.setKind('${kind}');app.setAccount('${acc}');`+(kind==='transfer'?`app.setTo('${to}');`:'')
      +(kind==='expense'?`app.setCat('${pick(cats)}');`:'')+`app.dset('amount','${amt}');app.dset('note','اختبار ${i}');app.saveEntry();`);
    const id=run(`(D.txns.find(t=>t.note==='اختبار ${i}')||{}).id`);
    if(id)made.push(id);
  }
  t('العمليات اتسجلت', made.length>150, made.length);
  t('مفيش حاجات معلقة زيادة بعد التسجيل', orphans(run)<=o0, orphans(run)+' vs '+o0);
  made.forEach(id=>run(`app.delTxn({stopPropagation(){}},'${id}')`));
  t('بعد المسح عدد الحركات رجع', run('D.txns.length')===n0);
  t('بعد المسح الأرصدة رجعت بالظبط', bal(run)===b0);
  t('بعد المسح الأجزاء وفلوس الأكل رجعوا بالظبط', parts(run)===p0, parts(run)+' vs '+p0);
  t('مفيش حاجات معلقة زيادة بعد المسح', orphans(run)<=o0);
}
if(!PART||PART==='undo'){ // ٤) التراجع: أي تسجيل أو تعديل أو مسح وبعده «تراجع» بيرجّع البيانات زي ما كانت بالظبط
  const {run}=boot(data(),NOW);run('render();');
  const accs=JSON.parse(run("JSON.stringify(accountsFor('me').filter(a=>!a.closed&&!isFxAcc(a.id)&&!isSave(a)&&!a.credit).map(a=>a.id))"));
  const all=JSON.parse(run("JSON.stringify(D.txns.map(t=>t.id))"));
  const bad=[];
  for(let i=0;i<60;i++){
    /* التراجع عن تعديل بيرجّع فورمه مفتوح: بيتقفل الأول، عشان المقارنة تبقى على بيانات من غير تعديل مفتوح */
    run('if(editOp)app.cancelEditOp()');
    let before=strip(run('JSON.stringify(D)'));
    const what=i%3;
    if(what===0)run(`app.go('add');app.setKind('expense');app.setAccount('${pick(accs)}');app.setCat('other');app.dset('amount','${(i+1)*7}');app.saveEntry();`);
    else if(what===1){const id=pick(all);if(!run(`D.txns.some(t=>t.id==='${id}')`))continue;run(`app.delTxn({stopPropagation(){}},'${id}')`);}
    else{const id=pick(all);if(!run(`D.txns.some(t=>t.id==='${id}')`))continue;
      run(`app.startTxnEdit({stopPropagation(){}},'${id}')`);
      /* فتح سطر قديم في شاشة العملية بيحوّل ربط الرسوم القديم (feeOf) لربط العملية مرة واحدة — ده قبل التعديل */
      before=strip(run('JSON.stringify(D)'));
      if(run('editOp?1:0')){const f=run('D.ops[editOp].f');
        if(f==='entry')run("app.dset('note','تعديل');app.saveEntry()");else if(f==='office')run("app.oSet('onote','تعديل');app.oSave()");else run('app.saveReceipt()');}
      else{run("if(eTxn)eTxn.date='2026-01-01'");run(`app.saveTxnEdit('${id}')`);}}
    if(!run('lastUndo?1:0'))continue;
    run('app.undoLast()');
    if(strip(run('JSON.stringify(D)'))!==before)bad.push(i+':'+what);
  }
  t('التراجع بيرجّع البيانات بالظبط', bad.length===0, bad.join(','));
}
done();
