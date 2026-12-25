// المكتب بخطوات عشوائية ثابتة (نفس الرقم = نفس الخطوات): اشتراكات المكتب حوالين التقفيل (sub)، والعهدة واللي عند حد والرسوم والتقفيل (flo).
// بعد كل خطوة: مفيش فلوس بتظهر أو تختفي، وسطور الاشتراك = اللي اتدفع مقرّب، وتقرير أي تقفيل قديم زي ما هو، وسطور كارت «التقفيل» مجموعها الرقم الكبير، و«تراجع» بيرجّع بالظبط.
//   node b184.js sub 60   أو   node b184.js flo 100   خطوات أكتر · ورقم تالت = البذرة دي بس
const {H,fast,rnd,iso,r2,bag,J,E,t,done}=require('./world');
const PART=process.argv[2]||'', N=+process.argv[3]||0, ONLY=+process.argv[4]||0, DAY0=Date.UTC(2026,8,3,12), D1=864e5;
const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.keys(v).filter(k=>k!=='_q'&&v[k]!=null).sort().reduce((o,k)=>{o[k]=canon(v[k]);return o;},{}):v;
/* البيانات من غير الترتيب (تراجع) */
const st=q=>{const o=JSON.parse(q);return J([o.txns.map(z=>J(canon(z))).sort(),canon([o.floatLoans,o.closings,o.subs,o.ofees,o.holders,o.lastClose,o.ofile&&o.ofile.r])]);};
function mk(s){s.accounts.forEach(a=>{a.openingOffice=0;});const x=H.boot(s,DAY0);fast(x);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.raw=()=>x.run('JSON.stringify(D)');x.at=(id,v)=>{x.doc.getElementById(id).value=String(v);};
  /* كارت «التقفيل»: سطور الحسابات والناس ناقص الرقم الكبير */
  x.card=()=>{x.run("app.setBook('office');app.goClose()");const h=x.V(), c=h.slice(h.indexOf('<div class="hero"'),h.indexOf('app.closeDt()')), n=v=>Number(v.replace(/,/g,'')), m=c.match(/class="hb( red)?">([^<]*)</), big=n(m[2])*(m[1]?-1:1),
    L=(c.match(/<b class="(red)?">([^<]+)</g)||[]).map(q=>n(q.match(/>([^<]+)</)[1]));if(L.length)seenRows++;return [L.length?r2(L.reduce((a,b)=>a+b,0)-big):0,c];};
  /* تقارير التقفيلات: أول مرة نشوفها بنحفظها، وبعدها لازم تفضل زي ما هي */
  x.old={};x.reps=()=>{const L=x.J("D.closings.map(c=>{const r=officeReport(c.from,c.to);return [c.id,JSON.stringify([r.opening,r.spent,r.result,r.actResult,r.items.map(i=>i.item+' '+i.sum)])]})"), now={}, bad=[];L.forEach(([id,v])=>{if(x.old[id]&&x.old[id]!==v)bad.push(x.old[id]+' ← '+v);else if(x.old[id])kept++;now[id]=x.old[id]||v;});x.old=now;return bad;};
  x.expense=(v,ac,d,more)=>x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),{kind:'expense',account:'${ac}',date:'${d}',item:'ورق',amount:'${v}',ocat:'c1',hasFee:false${more||''}});draftO.ocatPicked=true;app.oSave()`);
  x.close=d=>x.run(`app.setBook('office');app.goClose();app.closeTog();app.setCloseTo('${d}');app.closePeriod()`);return x;}
let seenRows=0, kept=0, undone=0;
/* بيمشي الخطوات: acts[الاسم] بترجّع false لو مالهاش معنى، وchk بيرجّع الغلطات */
function walk(x,R,G,S,B,ran){const hist=[], bad={};let day=DAY0;
  const fail=(k,w)=>{if(bad[k])return;bad[k]=1;B.add(k,'بذرة '+S+': '+hist.slice(-7).join(' > ')+' — '+w);};
  for(let i=0,skip=0;i<G.steps&&skip<200;i++){const a=R.pick(G.pool), pre=x.raw(), t0=G.total();x.setNow(day);
    if(a==='day'){day+=D1*R.pick([1,1,2,5,12]);x.setNow(day);hist.push(iso(day).slice(5));}
    else{const c={ext:0,nm:a};if(G.acts[a](day,c)===false){i--;skip++;continue;}const post=x.raw(), ch=st(post)!==st(pre);hist.push(c.nm+(ch?'':' (اترفضت)'));if(ch)ran[a]=(ran[a]||0)+1;
      const d=r2(G.total()-t0), w=ch?c.ext:0;if(Math.abs(d-w)>0.01)fail('فلوس ظهرت أو اختفت','الفرق '+d+' والمفروض '+w);
      if(ch&&R()<0.3){x.run('app.undoLast()');undone++;if(st(x.raw())!==st(pre))fail('تراجع مارجّعش زي ما كان',c.nm);hist.push('تراجع');}}
    G.chk().forEach(([k,w])=>fail(k,w));x.reps().forEach(w=>fail('تقرير تقفيل قديم اتغير',w));
    /* يوم التقفيل نفسه فيه سطور من بعده: كارت التقفيل بيتحسب من اليوم اللي بعده */
    if(!G.sameDay&&x.J('D.lastClose')>=iso(day))continue;const [c,h]=x.card();if(Math.abs(c)>0.01)fail('كارت التقفيل مجموعه مش الرقم الكبير',c);if(/undefined|NaN|يوم إمبارح|يوم النهارده/.test(h))fail('كلام غلط في كارت التقفيل','');x.run("app.go('home');app.setBook('me')");}}

function subs(S,usd,B,ran){
  const x=mk(H.seed({subs:[{id:'s',name:'موقع',amount:usd?10:201,cur:usd?'USD':'EGP',cycle:'monthly',next:'2026-09-03',account:'card',cat:'subs',arr:!usd,owner:'office',ocat:'c1',payments:[],dues:[]}],
    txns:[{id:'f1',book:'office',kind:'float',amount:20000,account:'ocash',date:'2026-09-01',note:'عهدة'},{id:'m1',book:'me',kind:'income',icat:'other_in',amount:5000,account:'cash',date:'2026-09-01',note:'x'}]})), R=rnd(S), g=x.J;
  const P=()=>g('offPays().map(e=>e.p)'), sub=()=>g('D.subs.length')>0, del=id=>x.run(`app.delTxn(${E},'${id}')`);
  const edit=(id,v,dd)=>{x.run(`app.setBook('me');app.go('log');app.startTxnEdit(${E},'${id}')`);if(!g('!!eTxn'))return;if(x.V().indexOf('id="etamt"')>0)x.run(`app.eTxnSet('amount','${v}')`);if(dd)x.run(`eTxn.date='${dd}'`);x.run(`app.saveTxnEdit('${id}');if(eTxn)app.cancelTxnEdit()`);};
  const acts={
    pay:(d,c)=>{if(!sub())return false;const n=g('D.subs[0].next'), dd=R.pick([iso(d),iso(d-D1),n<=iso(d)?n:iso(d)]), tk=!usd&&R()<0.3;c.nm='دفعة '+dd.slice(5)+(tk?' وخدها':'');x.run(`app.setBook('me');app.subCharged('s');app.setPaySubDate('${dd}');app.setPaySubTake(${tk});${tk?"app.setPaySubFrom('ocash');":''}app.confirmPaySub('s')`);},
    fee:(d,c)=>{const L=sub()?P().filter(p=>p.t&&(usd?!p.settled:p.feePending)):[];if(!L.length)return false;const p=R.pick(L), v=usd?R.pick([493.4,498,500,503,533,480.55]):R.pick([6.03,4.1,9.35]);c.nm=(usd?'المبلغ النهائي ':'تدبير ')+v;x.run(`app.startFeeFix('s|${p.t}');app.setFeeDate('${iso(d-D1*R.pick([0,1]))}')`);x.at('feein',v);x.run(`app.confirmFee('s|${p.t}')`);},
    up:(d,c)=>{if(!sub()||!P().length)return false;const v=R.pick([50,33.33,120]);c.nm='غيّر الباقة ورجع '+v;x.run(`app.startUpgrade('s');upDraft={amount:'${usd?R.pick([12,8]):R.pick([301,251])}',refund:'${v}',acct:'${R.pick(['card','card','cash'])}',date:'${iso(d)}'};app.doUpgrade('s')`);},
    got:()=>{const L=g("D.txns.filter(t=>t.sofRef&&!t.refFee&&t.refWait).map(t=>[t.id,t.amount])");if(!L.length)return false;const q=R.pick(L);x.at('rain',q[1]);x.run(`app.refArrived('${q[0]}')`);},
    close:(d,c)=>{const k=iso(d-D1*R.pick([0,0,1,2]));c.nm='قفل لحد '+k.slice(5);x.close(k);},uclose:()=>{x.run('app.undoClose()');},
    take:(d,c)=>{const v=g('loanNow()');if(!v)return false;const u=R()<0.6?Math.abs(v):Math.max(1,Math.floor(Math.abs(v)/2));c.nm=(v<0?'خد ':'رجّع ')+u;x.run("app.setBook('office');app.go('home');app.goLoans()");x.at('loanin',u);x.run("flPay={from:'cash',to:'ocash',bfrom:'ocash',bto:'cash'};app.settleLoan()");},
    oldGot:()=>{const L=g('oldOwed().map(o=>o.c.id)');if(!L.length)return false;x.run(`app.clOpen('g','${L[0]}');app.clHow('cash');app.clGot('${L[0]}')`);},
    oldTake:()=>{const L=g('oldOwed().map(o=>o.c.id)');if(!L.length)return false;x.run(`app.clOpen('t','${L[0]}');flPay.bfrom='ocash';flPay.bto='cash';app.clTake('${L[0]}')`);},
    delFee:()=>{const L=P().filter(p=>p.feeTxn);if(!L.length)return false;del(R.pick(L).feeTxn);},
    editFee:(d,c)=>{const L=P().filter(p=>p.feeTxn);if(!L.length)return false;const v=R.pick([3,11.2]);c.nm='عدّل التدبير '+v;edit(R.pick(L).feeTxn,v,R.pick([null,iso(d),iso(d-3*D1)]));},
    editPay:(d,c)=>{const L=P().filter(p=>p.t);if(!L.length)return false;const v=R.pick([205.5,190,150.1]);c.nm='عدّل الدفعة '+v;edit(R.pick(L).t,v,R.pick([null,iso(d),iso(d-3*D1)]));},
    delRef:()=>{const L=g("D.txns.filter(t=>t.sofRef&&!t.refFee).map(t=>t.id)");if(!L.length)return false;del(R.pick(L));},
    undoPay:()=>{if(!sub()||!P().length)return false;x.run("app.undoSubPay('s')");},delPay:()=>{const L=P().filter(p=>p.t);if(!L.length||R()<0.6)return false;del(R.pick(L).t);},
    delSub:()=>{if(!sub()||!P().length||R()<0.6)return false;x.run("app.setBook('me');app.delSub('s')");},
    exp:d=>{x.expense(100,'ocash',iso(d));}};
  /* فلوسه + اللي المكتب عليه ليه (من غير التقريب) ثابتة: كل اللي دفعه للمكتب راجعله */
  const mine=()=>r2(g("(()=>{const b=balances('me');return D.accounts.reduce((a,c)=>a+(b[c.id]||0),0)-loanBalance()-loanRndAll()-D.txns.filter(t=>t.icat==='diff').reduce((a,t)=>a+t.amount,0)})()"));
  /* والمكتب: حساباته = اللي استلمه − اللي اتصرف + اللي عليه */
  const off=()=>r2(g("(()=>{const b=balances('office'), s=(k,q)=>D.txns.filter(t=>t.book==='office'&&t.kind===k&&!(q&&t.sof)).reduce((a,t)=>a+t.amount,0);return D.accounts.reduce((a,c)=>a+(b[c.id]||0),0)+loanBalance()-(s('float',1)-s('expense'))-D.floatLoans.filter(l=>l.dir==='take'&&l.oldCl&&!l.acct||/^وصلت/.test(l.note||'')).reduce((a,l)=>a+l.amount,0)})()"));
  /* سطور كل دفعة: المصروف في المكتب = الدفعة مقرّبة لأقرب 5 لفوق + التدبير مقرّب، والمرتجع اللي وصل بينزّله */
  const lines=()=>g(`(()=>{const o=[], up=v=>Math.ceil((v-1e-6)/5)*5, sum=(f,L)=>(L||D.txns).filter(f).reduce((a,z)=>a+z.amount,0);offPays().forEach(e=>{const p=e.p;if(!p.off||!p.t)return;const k=p.off.k, T=D.txns.find(z=>z.id===p.t);if(!T){if(D.txns.some(z=>z.sof===k))o.push('سطور دفعة اتمسحت');return;}
    const F=(D.txns.find(z=>z.id===p.feeTxn)||{}).amount||0, rf=sum(z=>z.sofP===k&&z.sofRef&&!z.refWait), want=rf>0?up(T.amount+F-rf):up(T.amount)+up(F), got=sum(z=>z.sof===k&&z.kind==='expense');
    if(Math.abs(want-got)>0.005)o.push('المكتب '+got+' والمفروض '+want);const L=sum(l=>l.sof===k,D.floatLoans), fl=sum(z=>z.sof===k&&z.kind==='float'), inn=sum(z=>z.sof===k&&z.kind==='expense'&&D.txns.some(y=>y.id===z.id+':in'));
    if(Math.abs(L-fl)>0.005||Math.abs(L+inn-got)>0.005)o.push('اللي ليه '+L+' واستلام '+fl+' ومصروف '+got);});
    const ids={};D.txns.forEach(z=>{if(ids[z.id])o.push('سطر متكرر');ids[z.id]=1;});D.floatLoans.forEach(l=>{if(l.srcTxn&&!ids[l.srcTxn])o.push('سلفة يتيمة');});return o;})()`);
  const m0=mine();
  walk(x,R,{steps:26,pool:['day','day','pay','pay','fee','fee','up','got','close','close','close','uclose','take','oldGot','oldTake','delFee','editFee','editPay','delRef','undoPay','delPay','exp','delSub'],acts,total:mine,
    chk:()=>{const o=[], f=off(), L=lines();if(Math.abs(mine()-m0)>0.01)o.push(['فلوسه اتغيرت',mine()-m0]);if(Math.abs(f)>0.01)o.push(['حسابات المكتب مش مظبوطة',f]);if(L.length)o.push(['سطور الاشتراك في المكتب',L.join(' ؛ ')]);
      /* إعادة بناء السطور مابتغيّرش رقم (سطر الفرق بعد التراجع عن التقفيل بيرجع يتجمع على سطره، والمجموع واحد) */
      const b=x.raw(), sum=()=>x.run("JSON.stringify([balances('me'),balances('office'),loanBalance(),loanRndAll(),officeReport('2000-01-01','2099-01-01').spent])"), s0=sum();x.run('subOffAll()');if(sum()!==s0)o.push(['بناء السطور من جديد غيّر الأرقام',s0+' ← '+sum()]);x.run(`D=JSON.parse(${J(b)});_pIx=null;`);return o;}},S,B,ran);}

function flo(S,B,ran){
  const x=mk(H.seed({txns:[{id:'f1',book:'office',kind:'float',amount:3000,account:'ocash',date:'2026-09-01',note:'عهدة'},{id:'f2',book:'office',kind:'float',amount:2000,account:'cib',date:'2026-09-01',note:'عهدة'}],ofees:[{id:'of',type:'fee',amount:300,date:'2026-09-01',note:'x'}]})), R=rnd(S), g=x.J;let wiped=0;
  const dt=d=>iso(d-D1*R.pick([0,0,0,1,2,4])), HL=()=>g("holders().map(h=>[h.id,holderBal(h.id)]).filter(z=>Math.abs(z[1])>0.01)"), hd=(id,w)=>`app.setBook('office');app.go('home');hdFor=null;app.hdOpen('${id}','${w}');`;
  const acts={
    exp:(d,c)=>{const v=R.pick([100,57.5,900]);c.nm='مصروف '+v;c.ext=-v;x.expense(v,R.pick(['ocash','cib']),dt(d));},
    float:(d,c)=>{const v=R.pick([500,1000]);c.ext=v;c.nm='عهدة '+v;x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),{kind:'float',account:'${R.pick(['ocash','cib'])}',date:'${dt(d)}',amount:'${v}'});app.oSave()`);},
    mine:(d,c)=>{const v=R.pick([200,205]), p=R.pick([v,50,51]);c.nm='مصروف '+v+' منه '+p+' من فلوسه';c.ext=-v;x.expense(v,'ocash',dt(d),`,mine:true,mineAmt:'${p}',mineFrom:'cash',extra:true`);},
    fromFloat:(d,c)=>{if(S%2)return false;const v=R.pick([150,300]);c.nm='مصروفه '+v+' من العهدة';c.ext=-v;x.run(`app.setBook('me');app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('other');app.dset('amount','${v}');draft.date='${dt(d)}';draft.extra=true;draft.fromFloat=true;draft.floatAcct='ocash';draft.floatAmt='${R.pick([v,100])}';app.saveEntry()`);},
    give:d=>{x.run(hd('new','give')+`app.hdSet('who','زيزو');app.hdAcc('${R.pick(['ocash','cib'])}');app.hdSet('amt','${R.pick([100,400])}');hdD.date='${dt(d)}';app.hdFee(false);app.hdGiveSave()`);},
    settleH:(d,c)=>{const L=HL().filter(z=>z[1]>0);if(!L.length)return false;const [id,v]=R.pick(L), w=R.pick([50,v,v+30]);c.nm='صفّى '+v+' صرف '+w;c.ext=-w;x.run(hd(id,'settle')+`app.hdLine(0,'item','شاي');app.hdLine(0,'ocat','c2',1);app.hdLine(0,'amount','${w}');hdD.date='${dt(d)}';${w<v?`app.hdAcc('ocash');app.hdSet('back','${r2(v-w)}');`:w>v?'app.hdPayNow(false);':''}app.hdSettleSave('${id}')`);},
    payH:d=>{const L=HL().filter(z=>z[1]<0);if(!L.length)return false;x.run(hd(L[0][0],'pay')+`app.hdAcc('ocash');hdD.date='${dt(d)}';app.hdPaySave('${L[0][0]}')`);},
    ofee:d=>{if(!(g('ofeeBalance()')>0))return false;x.run(`app.setBook('office');app.go('home');ofeeFor=false;app.startOfee();app.setOfeeAcct('ocash');app.setOfeeTo('cash');app.setOfeeMode('part');app.setOfeeDate('${dt(d)}')`);x.at('ofeein',50);x.run('app.takeOfee()');},
    settle:(d,c)=>{const v=g('loanNow()');if(Math.abs(v)<0.01)return false;const u=R.pick([Math.abs(v),Math.max(1,Math.floor(Math.abs(v)/3))]);c.nm=(v<0?'خد ':'رجّع ')+u;x.run(`app.setBook('office');app.go('home');loanFor=false;app.goLoans();Object.assign(flPay,{from:'cash',to:'ocash',bfrom:'ocash',bto:'cash'});app.flDate('${dt(d)}')`);x.at('loanin',u);x.run('app.settleLoan()');},
    close:(d,c)=>{const k=iso(d-D1*R.pick([0,0,1,2]));c.nm='قفل لحد '+k.slice(5);x.close(k);},uclose:()=>{x.run('app.undoClose()');},
    oldGot:(d,c)=>{const L=g('oldOwed().map(o=>[o.c.id,o.rem])');if(!L.length)return false;c.ext=L[0][1];x.run(`app.clOpen('g','${L[0][0]}');app.clHow('cash');app.clDate('${dt(d)}');app.clGot('${L[0][0]}')`);},
    oldTake:d=>{const L=g('oldOwed().map(o=>o.c.id)');if(!L.length)return false;x.run(`app.clOpen('t','${L[0]}');flPay.bfrom='ocash';flPay.bto='cash';app.clDate('${dt(d)}');app.clTake('${L[0]}')`);},
    move:d=>{const f=R.pick(['ocash','cib']);x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),{kind:'xfer',account:'${f}',to:'${f==='cib'?'ocash':'cib'}',date:'${dt(d)}',amount:'70',hasFee:false,xFee:false});app.oSave()`);},
    del:(d,c)=>{const L=g("D.txns.filter(t=>(t.kind==='expense'&&t.amount>0&&!D.txns.some(z=>z.link&&z.link===t.link&&z.cat==='fees')||t.kind==='float'&&!t.flIn&&!t.link||t.kind==='transfer')&&t.id!=='f1'&&t.id!=='f2').map(t=>[t.id,t.kind,t.real||t.amount,t.kind==='transfer'&&t.link?D.txns.filter(z=>z.link===t.link&&z.kind==='expense').reduce((a,z)=>a+z.amount,0):0])");if(!L.length)return false;const [id,k,v,w]=R.pick(L);c.nm='مسح '+k+' '+v;wiped=1;c.ext=k==='expense'?v:k==='float'?-v:w;/* تصفية العهدة عملية واحدة: مسح التحويل بيمسح مصروفها معاه */x.run(`app.delTxn(${E},'${id}')`);}};
  /* كل الفلوس في الدفترين مع بعض: بتتغير باللي اتصرف واللي استلمه بس */
  const total=()=>r2(g("(()=>{const o=balances('office'),m=balances('me');return D.accounts.reduce((a,c)=>a+(o[c.id]||0)+(m[c.id]||0),0)+holders().reduce((a,h)=>a+holderBal(h.id),0)-takesSum()})()"));
  walk(x,R,{steps:26,sameDay:1,pool:['day','day','exp','exp','float','mine','fromFloat','give','settleH','settleH','payH','payH','ofee','settle','close','close','close','uclose','oldGot','oldGot','oldTake','oldTake','move','del'],acts,total,
    /* مصروف اتسجل بعد تقفيل النهارده بيستنى الفترة الجديدة حتى لو التقفيل اتلغى في نفس اليوم: مالوش مقارنة ساعتها */
    chk:()=>{const o=[];
      /* السلاسل الفردي مافيهاش مصروف ليه من العهدة: لو طلع عليه حاجة يبقى خد فلوسه مرتين (إلا لو مصروف اتمسح بعد ما خدها) */
      if(S%2&&!wiped){const w=g('r2s(loanNow()-takesSum())');if(w>0.01)o.push(['العهدة دفعتله نفس الفلوس مرتين',w]);}
      const v=g("(()=>{const f=periodFrom();if(!f)return [0,0];const to=closeTo<f?f:closeTo,b=balances('office',to),A=Object.keys(b).reduce((a,k)=>a+b[k],0),r=officeReport(f,closeTo);return [A-r.actResult,r.actResult-r.result+loanNow()-takesSum()]})()");
      if(Math.abs(v[0])>0.01)o.push(['التقرير غير اللي في الحسابات',v[0]]);if(Math.abs(v[1])>0.01&&g("closeTo>=today()&&(D.lastClose===closeTo||!D.txns.some(t=>t.book==='office'&&effD(t)>closeTo))")&&!g("D.floatLoans.some(l=>/^وصلت/.test(l.note||''))"))o.push(['فلوسه في التقرير غير «العهدة عليها ليك»',v[1]]);return o;}},S,B,ran);}

const run=(nm,n,f,need)=>{const B=bag(), ran={};if(ONLY)f(ONLY,B,ran);else for(let S=1;S<=n;S++)f(S,B,ran);t(nm+' ('+n+' سلسلة)', !B.n, B.txt());
  if(process.env.WHY)console.log(J(ran));if(!ONLY&&!N){const z=need.filter(k=>!(ran[k]>=2));t(nm+': كل حاجة حصلت فعلًا', !z.length, z.map(k=>k+' '+(ran[k]||0)).join());}};
const SN=['pay','fee','up','got','close','uclose','take','oldGot','oldTake','delFee','editFee','editPay','delRef','undoPay','delPay','exp','delSub'];
if(!PART||PART==='sub'){run('اشتراك المكتب بالجنيه', N||16, (S,B,r)=>subs(S,false,B,r), SN);run('اشتراك المكتب بالدولار', N||16, (S,B,r)=>subs(S,true,B,r), SN.filter(k=>k!=='delFee'&&k!=='editFee'));}
if(!PART||PART==='flo')run('العهدة والتقفيل', N||24, flo, ['exp','float','mine','fromFloat','give','settleH','payH','ofee','settle','close','uclose','oldGot','oldTake','move','del']);
/* دفع 200 من فلوسه للمكتب، وخد منهم جزء (أو كلهم) قبل ما يقفل، وقفل لحد يوم الدفع أو بعده: كل اللي ياخده في الآخر 200 بالظبط */
if((!PART||PART==='flo')&&!ONLY){const B=bag();let n=0, own=0;
  [0,80,200].forEach(v=>[3,5].forEach(to=>['خدتها','وصل','تراجع وقفل تاني وخدتها'].forEach(how=>{
    const x=mk(H.seed({txns:[{id:'f1',book:'office',kind:'float',amount:3000,account:'ocash',date:'2026-09-01',note:'عهدة'}]})), d=k=>Date.UTC(2026,8,k,12), g=x.J, tag=['خد '+v+' قبل التقفيل','لحد '+to,how].join(' · ');n++;
    x.setNow(d(3));x.expense(200,'ocash','2026-09-03',",mine:true,mineAmt:'200',mineFrom:'cash',mineAll:'all',extra:true");const c0=g("balances('me').cash"), owe=g('loanNow()');if(owe!==-200){B.add('المكتب عليه '+owe+' والمفروض -200',tag);return;}
    const got=()=>r2(g("balances('me').cash")-c0), old=()=>g('oldOwed().map(o=>o.c.id)'), take=()=>{if(!v)return;x.run("app.setBook('office');app.go('home');app.goLoans()");x.at('loanin',v);x.run("Object.assign(flPay,{from:'cash',to:'ocash',bfrom:'ocash',bto:'cash'});app.settleLoan()");};
    const rest=()=>{const L=old();if(!L.length)return;if(how==='وصل')x.run(`app.clOpen('g','${L[0]}');app.clHow('cash');app.clGot('${L[0]}')`);else x.run(`app.clOpen('t','${L[0]}');flPay.bfrom='ocash';flPay.bto='cash';app.clTake('${L[0]}')`);};
    x.setNow(d(4));take();x.setNow(d(6));x.close('2026-09-0'+to);if(g('D.closings.length')!==1){B.add('مااتقفلتش',tag);return;}if(g('!!D.closings[0].ownGot'))own++;
    if(how[0]==='ت'){x.run('app.undoClose()');x.close('2026-09-0'+to);}
    const w=r2(g('oldOwed().reduce((a,o)=>a+o.rem,0)-loanNow()')), left=200-v;if(w!==left)B.add('لسه ليه '+w+' والمفروض '+left,tag);
    rest();if(got()!==200)B.add('وصله '+got()+' والمفروض 200',tag);if(old().length||g('loanNow()')!==0)B.add('لسه فيه حساب بعد ما خد كله '+g('loanNow()'),tag);})));
  t('فلوسه اللي على العهدة بتوصله مرة واحدة بالظبط ('+n+' حالة)', !B.n, B.txt());t('ومنها حالات خد فيها قبل ما يقفل', own>=4, own);}
if(!ONLY)t('والفحص شاف حاجات تتفحص', seenRows>50&&kept>100&&undone>50, [seenRows,kept,undone].join());
done();
