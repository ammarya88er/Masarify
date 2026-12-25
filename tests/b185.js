// جهازين (المزامنة): كل واحد فيهم يعمل حاجة وهما مقطوعين عن بعض، وبعدين يتقابلوا.
// ops: كل واحد في عملية غير التانية، والناتج = نفس الحاجتين على جهاز واحد، من أي ناحية اتدمج. sub: اشتراك للمكتب بخطوات عشوائية ثابتة على الجهازين.
//   node b185.js ops 9999   كل الأزواج · node b185.js sub 200   خطوات أكتر
const {H,X,fast,bag,rnd,iso,r2,diff,SH,J,E,t,done}=require('./world');
const PART=process.argv[2]||'', N=+process.argv[3]||0, ONLY=+process.argv[4]||0;

/* ===== كل جهاز في عملية ===== */
const OPS=[['E','bankfee'],['E','card'],['E','cardarr'],['E','part'],['E','share'],['E','vch'],['E','flt'],['E','mix'],['E','inc'],['E','wcash'],['E','inv'],['E','pay'],['O','oc'],['O','op'],['O','omine'],['O','otome'],['O','ocard'],['O','oflt'],['O','oxf'],['R','rwho'],['R','roff'],['R','rvch'],['R','rpart'],['R','rmix']];
/* تعديل لشكل تاني من نفس الفورم */
const TO={E:'disc',O:'ob',R:'rdisc'}, NEW={E:'bank',O:'oxf',R:'rsplit'};
const ACT={edit:(x,g,k,id)=>{x.edit(id);return x.to(g,k===TO[g]?'cash':TO[g]);},del:(x,g,k,id)=>{x.del(id);return '';},add:(x,g)=>x.add(g,NEW[g])};
const PAIRS=[['edit','edit'],['edit','del'],['del','edit'],['del','del'],['add','edit'],['add','del'],['add','add']];
if(!PART||PART==='ops'){
  const x=X(), B=bag(), n={}, lim=N||130, all=[];let bad=0;const start=x.raw();
  OPS.forEach(([g1,k1],i)=>OPS.forEach(([g2,k2],j)=>{if(i!==j)PAIRS.forEach((p,q)=>all.push([i,j,q]));}));
  /* عيّنة موزّعة: كل عملية وكل نوع بيظهروا */
  const step=N?1:Math.max(1,Math.floor(all.length/lim)|1);
  for(let c=0,z=0;z<all.length&&c<lim;z+=step,c++){const [i,j,q]=all[z], [g1,k1]=OPS[i], [g2,k2]=OPS[j], [a,b]=PAIRS[q], nm=k1+' '+a+' + '+k2+' '+b;
    x.put(start);const w1=x.add(g1,k1), id1=x.last, w2=x.add(g2,k2), id2=x.last;if(w1||w2){B.add('مااتسجلتش: '+(w1||w2),nm);continue;}
    const base=x.raw(), r=[];
    r.push(ACT[a](x,g1,k1,id1));const A=x.raw(), one=x.dig();r.push(ACT[b](x,g2,k2,id2));const both=x.dig();x.put(base);const none=x.dig();r.push(ACT[b](x,g2,k2,id2));const Z=x.raw();
    if(r.some(w=>w)){B.add('اترفضت: '+r.filter(w=>w)[0],nm);continue;}
    if(J(one)===J(none))B.add('الخطوة ماعملتش حاجة',nm);
    n[a]=(n[a]||0)+1;n[b]=(n[b]||0)+1;n[k1]=(n[k1]||0)+1;n[k2]=(n[k2]||0)+1;
    [[A,Z],[Z,A]].forEach(([l,o],s)=>{x.put(x.run(`JSON.stringify(syncMerge(${base},${l},${o}))`));const d=diff(x.dig(),both);if(d.length)B.add('الدمج غير جهاز واحد: '+d.slice(0,2).join(' ؛ '),nm+(s?' (بالعكس)':''));x.sane().forEach(w=>B.add(w,nm));});}
  t('جهازين، كل واحد في عملية = جهاز واحد ('+Object.keys(n).filter(k=>ACT[k]).reduce((a,k)=>a+n[k],0)/2+' مرة، من الناحيتين)', !B.n, B.txt());
  if(process.env.WHY)console.log(J(n));
  if(!N){const z=Object.keys(ACT).concat(OPS.map(o=>o[1])).filter(k=>!(n[k]>=3));t('وكل عملية وكل نوع دخلوا فعلًا', !z.length, z.map(k=>k+' '+(n[k]||0)).join());}
}

/* ===== اشتراك للمكتب على جهازين ===== */
const D1=864e5;
const LINES=`(()=>{const o=[], up=v=>Math.ceil((v-1e-6)/5)*5, sum=(L,f)=>L.filter(f).reduce((a,z)=>a+z.amount,0);offPays().forEach(e=>{const p=e.p;if(!p.off||!p.t)return;const k=p.off.k, T=D.txns.find(z=>z.id===p.t);if(!T){o.push('دفعة من غير سطرها');return;}
  const F=(D.txns.find(z=>z.id===p.feeTxn)||{}).amount||0, rf=sum(D.txns,z=>z.sofP===k&&z.sofRef&&!z.refWait), want=rf>0?up(T.amount+F-rf):up(T.amount)+up(F), got=sum(D.txns,z=>z.sof===k&&z.kind==='expense');if(Math.abs(want-got)>0.005)o.push('المكتب '+got+' والمفروض '+want);
  if(D.txns.filter(z=>z.sofP===k&&!z.sofRef&&z.id!==p.t).length>1)o.push('تدبير اتكرر');});
  const ids={};D.txns.forEach(z=>{if(ids[z.id])o.push('سطر متكرر');ids[z.id]=1;});return o;})()`;
const SUMS="JSON.stringify([balances('me'),balances('office'),loanBalance(),loanRndAll(),officeReport('2000-01-01','2099-01-01').spent])";
function act(x,a,day,usd,R){const g=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null'), P=g('offPays().map(e=>e.p)').filter(p=>p.t), has=g('D.subs.length')>0, was=x.run('JSON.stringify([D.txns,D.closings,D.subs])');x.setNow(day);
  if(a==='pay'){if(!has)return '';x.run(`app.setBook('me');app.subCharged('s');app.setPaySubDate('${iso(day)}');app.setPaySubTake(false);app.confirmPaySub('s')`);}
  else if(a==='fee'){const p=has&&P.find(p=>usd?!p.settled:p.feePending);if(!p)return '';x.run(`app.startFeeFix('s|${p.t}');app.setFeeDate('${iso(day)}')`);x.doc.getElementById('feein').value=usd?'533':'6.03';x.run(`app.confirmFee('s|${p.t}')`);}
  else if(a==='up'){if(!has||!P.length)return '';x.run(`app.startUpgrade('s');upDraft={amount:'${usd?12:301}',refund:'50',acct:'card',date:'${iso(day)}'};app.doUpgrade('s')`);}
  else if(a==='got'){const q=g("D.txns.filter(t=>t.sofRef&&!t.refFee&&t.refWait).map(t=>[t.id,t.amount])")[0];if(!q)return '';x.doc.getElementById('rain').value=String(q[1]);x.run(`app.refArrived('${q[0]}')`);}
  else if(a==='close'||a==='closeY')x.run(`app.setBook('office');app.goClose();app.closeTog();app.setCloseTo('${iso(a==='close'?day:day-D1)}');app.closePeriod()`);
  else if(a==='uclose')x.run('app.undoClose()');
  else if(a==='exp')x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),{kind:'expense',account:'ocash',date:'${iso(day)}',item:'ورق',amount:'100',ocat:'c1',hasFee:false});draftO.ocatPicked=true;app.oSave()`);
  else if(a==='delSub'){if(!has||!P.length)return '';x.run("app.setBook('me');app.delSub('s')");}
  else if(a==='delFee'){const p=P.find(p=>p.feeTxn);if(!p)return '';x.run(`app.delTxn(${E},'${p.feeTxn}')`);}
  else if(a==='editPay'){const p=P[0];if(!p)return '';x.run(`app.setBook('me');app.go('log');app.startTxnEdit(${E},'${p.t}');if(eTxn){eTxn.amount='${R.pick([205.5,190,202])}';app.saveTxnEdit('${p.t}')}if(eTxn)app.cancelTxnEdit();`);}
  return x.run('JSON.stringify([D.txns,D.closings,D.subs])')===was?'':a;}
/* سلاسل بتعدّي على syncFixSub (واحد قفل أو مسح والتاني أكّد التدبير): من غيرها العدد الصغير مابيوصلهاش */
const HARD=[[110,141],[66,97,149,175]];
if(!PART||PART==='sub'){[false,true].forEach(usd=>{const B=bag(), ran={}, L=ONLY?[ONLY]:Array.from({length:N||18},(v,i)=>i+1).concat(N?[]:HARD[usd?1:0]);let ok=0;
  for(const S of L){const R=rnd(S), s=H.seed({subs:[{id:'s',name:'موقع',amount:usd?10:201,cur:usd?'USD':'EGP',cycle:'monthly',next:'2026-09-03',account:'card',cat:'subs',arr:!usd,owner:'office',ocat:'c1',payments:[],dues:[]}],txns:[{id:'f1',book:'office',kind:'float',amount:20000,account:'ocash',date:'2026-09-01',note:'عهدة'}]});s.accounts.forEach(a=>{a.openingOffice=0;});
    const pool=['delSub','delFee','editPay','fee','fee','up','got','close','close','closeY','uclose','exp','pay'];let day=Date.UTC(2026,8,3,12);
    const mk=(q,d)=>{const y=H.boot(JSON.parse(q),d);fast(y);return y;}, x=mk(J(s),day), h=[act(x,'pay',day,usd,R)];
    for(let i=R.pick([0,1,3]);i>0;i--){day+=D1*R.pick([0,1]);h.push(act(x,R.pick(pool),day,usd,R));}
    const base=x.run('JSON.stringify(D)'), dev=(d,k)=>{const y=mk(base,d), l=[];for(;k>0;k--){d+=R.pick([120000,D1]);l.push(act(y,R.pick(pool),d,usd,R));}return {q:y.run('JSON.stringify(D)'),l:l.filter(v=>v),d};}, a=dev(day,R.pick([1,2,3])), b=dev(day+60000,R.pick([1,2]));
    if(!a.l.length||!b.l.length)continue;ok++;a.l.concat(b.l).forEach(k=>ran[k]=(ran[k]||0)+1);
    const nm='بذرة '+S+': '+h.filter(v=>v).join(' > ')+' | الأول '+a.l.join(' > ')+' | التاني '+b.l.join(' > '), M=mk(x.run(`JSON.stringify(syncMerge(${base},${a.q},${b.q}))`),Math.max(a.d,b.d));
    JSON.parse(M.run('JSON.stringify('+LINES+')')).forEach(w=>B.add(w,nm));const s0=M.run(SUMS);M.run('subOffAll()');const s1=M.run(SUMS);if(s0!==s1)B.add('بناء السطور من جديد غيّر الأرقام',nm+' '+s0+' ← '+s1);}
  if(process.env.WHY)console.log(ok,J(ran));
  t('اشتراك المكتب على جهازين '+(usd?'بالدولار':'بالجنيه')+' ('+ok+' مرة)', !B.n, B.txt());if(!N&&!ONLY)t('وحصل فعلًا', ok>=12&&Object.keys(ran).length>=7, ok+' '+J(ran));});}
done();
