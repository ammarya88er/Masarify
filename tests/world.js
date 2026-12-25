// عالم مشترك لاختبارات b182 – b185: بيانات متألفة فيها كل أنواع الحسابات، وفورمات بتتملي بنفس دوسات الشاشة، وملخص للأرقام كلها.
// مش اختبار لوحده (run.sh مابيشغّلوش).
const H=require('./harness');
const E='{stopPropagation(){}}', NOW=Date.UTC(2026,11,16,9), DAY='2026-12-15', J=JSON.stringify;
const base=o=>H.seed(Object.assign({monthMode:'salary',salDay:5,foodAmt:2000,vehicles:[{id:'v1',name:'العربية',odo:1000}],
  accounts:[{id:'cash',name:'كاش',opening:20000,openingOffice:0,scope:'me',atype:'cash'},{id:'cib',name:'بنك',opening:30000,openingOffice:0,scope:'both',atype:'bank'},
    {id:'wal',name:'محفظة',opening:5000,scope:'me',atype:'wallet'},{id:'card',name:'كارت المشتريات',opening:40000,limit:40000,credit:true,atype:'credit',stmtDay:20,graceDay:15,insure:false,scope:'me',secured:[],payFrom:'cib'},
    {id:'ocash',name:'كاش العهدة',opening:0,openingOffice:0,scope:'office',atype:'cash'},{id:'inv',name:'استثمار',opening:0,scope:'me',atype:'invest',balOn:'2026-12-01'}],
  txns:[{id:'sal0',book:'me',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-12-05',spl:'n',sr:1,_q:3},
    {id:'fl0',book:'office',kind:'float',amount:6000,account:'ocash',date:'2026-12-06',_q:4},{id:'fl1',book:'office',kind:'float',amount:4000,account:'cib',date:'2026-12-06',_q:5}],
  psplit:{start:'2026-12-04',q:0,a0:0,l0:500,m0:55000,v:4},
  vouchers:[{id:'v500',code:'9001',amount:500,used:false},{id:'v100',code:'9002',amount:100,used:false}]},o||{}));
const BASE=['sal0','fl0','fl1'];

/* ===== أشكال العمليات: «فلوسي» (F.E)، المكتب (F.O)، الفواتير (F.R) ===== */
const SH={
E:{cash:{acc:'cash',amt:300},bankfee:{acc:'cib',amt:400,fee:true},bank:{acc:'cib',amt:150,cat:'home'},wal:{acc:'wal',amt:250},walfee:{acc:'wal',amt:250,fee:true},card:{acc:'card',amt:600},cardarr:{acc:'card',amt:600,arr:1,cat:'devices'},
  disc:{acc:'cash',amt:500,disc:50},part:{acc:'card',amt:500,part:['cash',120]},share:{acc:'cash',amt:300,share:100},whole:{acc:'cib',amt:200,whole:'زيزو'},vch:{acc:'cash',amt:800,v:['v500']},vchfull:{amt:500,v:['v500']},vch2:{acc:'cib',amt:900,v:['v500','v100'],fee:true},
  flt:{acc:'cash',amt:400,flt:150},mix:{acc:'card',amt:700,disc:40,share:100,part:['cib',200]},vshare:{acc:'card',amt:900,v:['v500'],share:600,arr:1},fuel:{acc:'cash',amt:100,cat:'fuel',fuel:4},bills:{acc:'cib',amt:350,cat:'bills'},
  inc:{k:'income',acc:'cib',amt:900},loan:{k:'income',acc:'cash',amt:1000,loan:'زيزو'},wcash:{k:'transfer',acc:'wal',to:'cash',amt:500,fee:true},b2w:{k:'transfer',acc:'cib',to:'wal',amt:700,fee:true},atm:{k:'transfer',acc:'cib',to:'cash',amt:700},inv:{k:'transfer',acc:'cib',to:'inv',amt:1000},pay:{k:'transfer',acc:'cib',to:'card',amt:200}},
O:{oc:{acc:'ocash',amt:300},ob:{acc:'cib',amt:400},obf:{acc:'cib',amt:400,fee:true},op:{acc:'ocash',amt:500,part:['cib',200]},omine:{acc:'ocash',amt:500,mine:120},omineall:{acc:'ocash',amt:333,mine:'all'},otome:{acc:'ocash',amt:250,tome:'cash'},
  ocard:{acc:'card',amt:301},opaid:{acc:'ocash',amt:300,paid:320,dif:'cash'},oflt:{k:'float',acc:'ocash',amt:1000},ofltb:{k:'float',acc:'cib',amt:800},oxf:{k:'xfer',acc:'cib',to:'ocash',amt:600}},
R:{rcash:{acc:'cash',items:[['أ',100],['ب',200,{cat:'home'}]]},rcard:{acc:'card',items:[['أ',100],['ب',200]]},rwho:{acc:'cib',items:[['أ',100],['ب',200,{who:'زيزو'}]]},roff:{acc:'cash',items:[['أ',100],['ب',203,{off:true}]]},
  rdisc:{acc:'cash',disc:30,items:[['أ',100],['ب',200]]},rvch:{acc:'cash',v:['v500'],items:[['أ',300],['ب',400,{cat:'home'}]]},rpart:{acc:'card',part:['cash',80],items:[['أ',100],['ب',200]]},
  rsplit:{acc:'cash',share:90,items:[['أ',100],['ب',200]]},rmix:{acc:'card',v:['v100'],disc:20,items:[['أ',100],['ب',200,{who:'زيزو'}],['ج',303,{off:true}]]}}};
/* الفورم من الأول للآخر، سواء جديد أو تعديل لعملية تانية خالص */
const fillE=p=>{const k=p.k||'expense';let s=`app.setKind('${k}');`;
  if(k==='expense'){
    s+=`dVchs().slice().forEach(id=>app.setVch(id));`;(p.v||[]).forEach(v=>s+=`app.setVch('${v}');`);
    if(p.acc)s+=`app.setAccount('${p.acc}');`;s+=`app.setCat('${p.cat||'grocery'}');app.dset('amount','${p.amt}');app.setExtra(false);`;
    if(p.fuel)s+=`app.setFuelType('92');app.dset('liters','${p.fuel}');app.dset('odo','1100');app.setVeh('v1');`;
    s+=`app.setHasFee(${!!p.fee});`;
    if(p.disc||p.share||p.whole||p.part||p.flt||p.arr){s+=`app.setExtra(true);`;
      if(p.disc)s+=`app.xtra('disc');app.dset('discAmt','${p.disc}');`;
      if(p.share)s+=`app.xtra('owed');app.setOwedKind('share');app.owedPerson(0,'name','زيزو');app.owedPerson(0,'amount','${p.share}');`;
      if(p.whole)s+=`app.xtra('owed');app.setOwedKind('lent');app.owedPerson(0,'name','${p.whole}');`;
      if(p.flt)s+=`app.xtra('float');app.dset('floatAmt','${p.flt}');app.setFloatAcct('ocash');`;
      if(p.part)s+=`app.xtra('part');app.partAcc('entry','${p.part[0]}');app.partSetAmt('entry','${p.part[1]}');`;
      if(p.arr)s+=`app.xtra('arr');`;}
  }else if(k==='income')s+=`app.setAccount('${p.acc}');`+(p.loan?`app.setLoan('loan');if(draft.from!=='${p.loan}')app.setFrom('${p.loan}');`:`app.setLoan('in');app.setIcat('other_in');`)+`app.dset('amount','${p.amt}');`;
  else s+=`app.setPSwap(false);app.setAccount('${p.acc}');app.setTo('${p.to}');app.dset('amount','${p.amt}');`+(p.to==='cash'||p.to==='wal'?`app.setSvFee(${!!p.fee});`:`app.setHasFee(${!!p.fee});`)+(p.to==='inv'?`app.setXall('some');app.dset('amount','${p.amt}');`:'');
  return s+`app.setDate('${p.date||DAY}');app.dset('note','حاجة');`;};
const fillO=p=>{const k=p.k||'expense';let s=`app.oKind('${k}');`;
  if(k==='expense'){s+=`app.oSetExtra(false);app.oAccount('${p.acc}');app.oSet('item','${p.item||'ورق'}');app.oCat('c1');app.oSet('amount','${p.amt}');app.oHasFee(${!!p.fee});`;
    if(p.mine||p.tome||p.part||p.paid){s+=`app.oSetExtra(true);`;
      if(p.mine)s+=`app.oXtra('mine');app.oMineFrom('cash');`+(p.mine==='all'?`app.oMineAll('all');`:`app.oMineAll('part');app.oSet('mineAmt','${p.mine}');`);
      if(p.tome)s+=`app.oXtra('tome');app.oTo('${p.tome}');`;
      if(p.part)s+=`app.oXtra('part');app.partAcc('office','${p.part[0]}');app.partSetAmt('office','${p.part[1]}');`;
      if(p.paid)s+=`app.oXtra('paid');app.oSet('paid','${p.paid}');app.oDiffTo('${p.dif}');`;}
    if(p.acc==='card')s+=`app.oCardFrom('later');`;}
  else if(k==='float')s+=`app.oAccount('${p.acc}');app.oSet('amount','${p.amt}');`;
  else s+=`app.oSwap(false);app.oAccount('${p.acc}');app.oTo('${p.to}');app.oSet('amount','${p.amt}');app.oXFee(false);`;
  return s+`app.oDate('${p.date||DAY}');app.oSet('onote','');`;};
const fillR=p=>`scan.items=${J(p.items.map(([name,amount,o])=>Object.assign({name,amount,cat:'grocery'},o||{})))};scanVchs().slice().forEach(id=>app.scanVch(id));app.scanExtra(false);scan.owe={};scan.discOn=${!!p.disc};app.scanDisc('${p.disc||''}');`
  +`app.scanMerchant('محل');app.scanDate('${p.date||DAY}');app.scanAccount('${p.acc}');${(p.v||[]).map(v=>`app.scanVch('${v}');`).join('')}app.scanYn('hasFee',false);`
  +(p.items.some(i=>i[2]&&i[2].off)?`app.scanOItem('ورق');app.scanOcat('c1');`:'')
  +(p.part||p.share?`app.scanExtra(true);`:'')+(p.part?`app.scanXtra('part');app.partAcc('scan','${p.part[0]}');app.partSetAmt('scan','${p.part[1]}');`:'')
  +(p.share?`app.scanXtra('split');app.scanPerson(0,'name','زيزو');app.scanPerson(0,'amount','${p.share}');`:'');
const FORM={E:[fillE,'saveEntry','entry',"app.setBook('me');app.go('add');app.clearEntry();"],O:[fillO,'oSave','office',"app.setBook('office');app.go('add');app.clearEntry();"],R:[fillR,'saveReceipt','receipt',"app.setBook('me');app.go('scan');app.manualBill();"]};

/* ===== البرنامج، ومعاه أدوات ===== */
const r2=x=>Math.round(x*100)/100;
/* أسرع: نفس ناتج toLocaleString اللي البرنامج بيستعمله في fmt */
const fast=x=>{x.run("Number.prototype.toLocaleString=(f=>function(l,o){const v=Number(this), m=o&&o.maximumFractionDigits;if(!(Math.abs(v)<1e12)||!(m===0||m===2&&o.minimumFractionDigits===2))return f.call(this,l,o);const p=Math.abs(v).toFixed(m).split('.');return (v<0?'-':'')+p[0].replace(/\\B(?=(\\d{3})+$)/g,',')+(p[1]?'.'+p[1]:'');})(Number.prototype.toLocaleString);globalThis.__r=render;");};
function X(o){
  const x=H.boot(o&&o.s||base(),o&&o.now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.run("globalThis.__m='';globalThis.alert=m=>{__m+=m+'|';};(f=>{app.toast=m=>{__m+=m+'|';return f(m);};})(app.toast);app.setBook('me');app.go('home');");
  fast(x);/* وملو الفورم من غير رسم مع كل دوسة (بيترسم مرة قبل الحفظ) */
  x.fill=js=>x.run(`render=()=>{};try{${js}}finally{render=__r;}render();`);
  x.msg=()=>{const a=x.run('__m');x.run("__m=''");return a;};
  x.raw=()=>x.run('JSON.stringify(D)');
  /* يرجع لنسخة قديمة كأن البرنامج اتقفل واتفتح عليها (أسرع من boot جديد) */
  x.put=s=>x.run(`localStorage.setItem(SKEY,${J(s)});load();lastUndo=null;editOp=null;editHold=null;editInline=null;eTxn=null;draftHold=null;draft=newDraft();draftO=newDraftO();openTxn=null;_pIx=null;_lrC=null;_nmIdx=null;_plIdx=null;closeTo=today();save();app.setBook('me');app.go('home');`);
  x.ids=()=>x.J('D.txns.map(t=>t.id)');
  /* السطر الأحمر اللي بيقول الحفظ مقفول ليه */
  x.why=()=>(((x.V().match(/hint xmiss"[^>]*>[^<]+</g)||[]).filter(z=>z.indexOf('display:none')<0)[0]||'').replace(/^[^>]*>|<$/g,'')||(x.V().match(/(فاضل|جاوب على كل)[^<]*(<[^>]+>[^<]*){0,3}/)||[''])[0]).replace(/<[^>]+>/g,'').trim();
  /* زرار الحفظ: مقفول يعني مش هيعرف يدوس عليه، فبنرجّع السبب اللي ظاهر */
  x.save=fn=>{const w=x.pay(fn), b=x.run('JSON.stringify([D.txns,D.owed,D.floatLoans])'), was=x.run('editOp?1:0');if(w===''){x.run(`app['${fn}']()`);return x.run('JSON.stringify([D.txns,D.owed,D.floatLoans])')===b&&!was||x.run('editOp?1:0')?'مااتحفظش: '+x.msg():'';}
    return 'مقفول: '+(w===null?'مفيش زرار':w==='-'?x.why():w);};
  /* تسجيل شكل جديد: بيرجّع السبب لو مااتحفظش، وx.last فيه أول سطر في العملية */
  x.add=(g,k)=>{const b=x.ids(), F=FORM[g];x.run(F[3]);x.fill(F[0](typeof k==='string'?SH[g][k]:k));const w=x.save(F[1]);x.last=x.main(x.ids().filter(i=>b.indexOf(i)<0),g==='O');return w;};
  /* السطر الأساسي من شوية سطور: مش رسوم ولا «باقي الدفع» ولا مرتجع */
  x.main=(ids,off)=>{const L=x.J("D.txns.map(t=>({id:t.id,p:!!(t.partOf||t.retOf||t.refundOf||t.feeOf),b:t.book||'me',c:t.cat,k:t.kind,it:(t.items||[]).length}))").filter(t=>ids.indexOf(t.id)>-1&&!t.p&&t.c!=='fees');
    const M=L.filter(t=>off===undefined||(t.b==='office')===!!off);return (M.find(t=>t.it&&t.b==='me')||M.find(t=>t.k==='expense')||M[0]||{}).id;};
  x.edit=id=>{x.run(`app.go('log');app.startTxnEdit(${E},'${id}')`);return x.run("editOp&&D.ops[editOp]?D.ops[editOp].f:''");};
  x.to=(g,k)=>{x.fill(FORM[g][0](SH[g][k]));return x.save(FORM[g][1]);};
  x.del=id=>x.run(`app.setBook((D.txns.find(t=>t.id==='${id}')||{}).book||'me');app.delTxn(${E},'${id}')`);
  x.dig=()=>x.J(`(()=>{const R=v=>Math.round((Number(v)||0)*100)/100||0, nz=o=>{const q={};Object.keys(o).sort().forEach(k=>{const v=R(o[k]);if(v)q[k]=v;});return q;};
    const M=monthStats(), P=partsView(), ow={};openOwed().forEach(o=>{ow[o.who]=(ow[o.who]||0)+(Number(o.amount)||0);});const c={};M.byCat.forEach(k=>{c[k[0]]=k[1];});
    return {me:nz(balances('me')),office:nz(balances('office')),owed:nz(ow),loan:R(loanBalance()),ofee:R(ofeeBalance()),spent:R(M.spent),earned:R(M.earned),cat:nz(c),parts:[R(P.P.a),R(P.P.l),R(P.P.e),R(P.e)],food:[P.food.used,P.food.left],coming:R(P.C.liab),
      vch:D.vouchers.filter(v=>!v.used).map(v=>v.id).sort().join(),lines:D.txns.map(t=>[t.book||'me',t.kind,t.dir||'',R(t.amount),t.account||'',t.to||'',t.date,t.cat||t.ocat||t.icat||'',t.refWait?'w':'',(t.items||[]).length,t.partOf?'part':''].join(' ')).sort()};})()`);
  /* سطور بتشاور على حاجة مش موجودة */
  x.orph=()=>x.J(`(()=>{const ids={};D.txns.forEach(t=>ids[t.id]=1);const out=[];
    D.txns.forEach(t=>{['feeOf','partOf','refundOf','retOf','arrOf','net','itemOf','refFee','refFx','subFee'].forEach(k=>{if(typeof t[k]==='string'&&t[k]&&!ids[t[k]])out.push(k);});if(t.op&&!(D.ops||{})[t.op])out.push('op');});
    (D.owed||[]).forEach(o=>{if(o.srcTxn&&!o.got&&!ids[o.srcTxn])out.push('owed');(o.gotTxns||[]).forEach(g=>{if(!ids[g])out.push('gotTxns');});});
    (D.floatLoans||[]).concat(D.ofees||[]).forEach(o=>{if(o.srcTxn&&!ids[o.srcTxn])out.push('loan');});
    (D.subs||[]).forEach(s=>(s.payments||[]).forEach(p=>{if(p.t&&!ids[p.t])out.push('pay');}));
    const L={};D.txns.forEach(t=>{if(t.link)L[t.link]=(L[t.link]||0)+1;});Object.keys(L).forEach(k=>{if(L[k]<2)out.push('link');});
    Object.keys(D.ops||{}).forEach(k=>{if(!D.txns.some(t=>t.op===k))out.push('op من غير سطور');});return out.filter((k,i)=>out.indexOf(k)===i);})()`);
  /* أرقام لازم تتساوى دايمًا: الأجزاء التلاتة = الفلوس، وطابور الكارت = اللي عليه، ومفيش سطر يتيم، ولا NaN على الشاشة */
  x.sane=()=>{const o=[], P=x.J("(()=>{const v=partsView();return [v.P.a+v.P.l+v.P.e,D.accounts.filter(a=>a.scope!=='office'&&!a.credit&&a.atype!=='invest').reduce((s,a)=>s+(balances('me')[a.id]||0),0)];})()");
    if(Math.abs(P[0]-P[1])>0.011)o.push('الأجزاء '+r2(P[0])+' والفلوس '+r2(P[1]));
    const c=x.J("[(cardFifo().Q.card||[]).reduce((a,i)=>a+i.l+i.e,0),40000-(balances('me').card||0)]");if(c[1]>0&&Math.abs(c[0]-c[1])>0.011)o.push('طابور الكارت '+r2(c[0])+' وعليه '+r2(c[1]));
    const h=x.orph();if(h.length)o.push('سطر يتيم: '+h.join());if(/NaN|undefined/.test(x.V().replace(/="undefined"/g,'')))o.push('NaN على الشاشة');return o;};
  return x;}
/* الفرق بين ملخصين، بالكلام */
const diff=(a,b,p)=>{p=p||'';const o=[];new Set([...Object.keys(a||{}),...Object.keys(b||{})]).forEach(k=>{const m=a?a[k]:undefined,n=b?b[k]:undefined;if(J(m)===J(n))return;
  if(Array.isArray(m)&&typeof(m[0]||(n||[])[0])==='string')o.push(p+k+': فيه ['+m.filter(v=>n.indexOf(v)<0).join(' | ')+'] والمفروض ['+n.filter(v=>m.indexOf(v)<0).join(' | ')+']');
  else if(m&&n&&typeof m==='object'&&!Array.isArray(m))o.push(...diff(m,n,p+k+'.'));else o.push(p+k+': '+J(m)+' والمفروض '+J(n));});return o;};
/* تجميع الغلطات: كل نوع مرة، ومعاه أمثلة */
const bag=()=>{const G={};let n=0;return {add(k,w){n++;(G[k]=G[k]||[]).push(w);},get n(){return n;},txt(){return Object.keys(G).slice(0,6).map(k=>'\n     ['+G[k].length+'] '+k.slice(0,300)+' ← '+G[k].slice(0,3).join(' ، ')).join('');}};};
/* عشوائي ثابت: نفس الرقم = نفس الخطوات كل مرة */
const rnd=s=>{let n=s*7919+13;const f=()=>{n=(n*48271)%2147483647;return n/2147483647;};for(let i=0;i<5;i++)f();f.pick=a=>a[Math.floor(f()*a.length)];return f;};
const iso=d=>new Date(d).toISOString().slice(0,10);
module.exports={H,E,J,NOW,DAY,BASE,SH,FORM,X,base,fast,diff,bag,rnd,iso,r2,t:H.t,done:H.done};
