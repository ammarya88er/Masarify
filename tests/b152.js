// المراجعة الشاملة، المرحلة 1 — البيانات: المزامنة بين جهازين لما حاجة تتغير على الاتنين، والرد اللي بيضيع، وعملية قديمة اتفتحت بس، ونسخة قديمة رجعت
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}';let clock=0;
class Srv{constructor(){this.f={};this.n=0;this.fail=null;this.after=null;}
  async fetch(u,o){o=o||{};const m=o.method||'GET',p=decodeURIComponent(String(u).replace('https://api.github.com',''));
    const R=(st,b)=>({ok:st>=200&&st<300,status:st,json:async()=>b,text:async()=>typeof b==='string'?b:JSON.stringify(b)});
    const r=this.fail&&this.fail(m,p);if(r==='drop')throw new Error('net');if(r)return R(r,{});
    const mm=p.match(/^\/repos\/[^/]+\/[^/]+\/contents\/(.+)$/);if(!mm)return R(404,{});const x=this.f[mm[1]];
    if(m==='GET'){if(!x)return R(404,{});if(o.headers&&/raw/.test(o.headers.Accept||''))return R(200,x.text);return R(200,{sha:x.sha,size:x.text.length,encoding:'base64',content:Buffer.from(x.text).toString('base64')});}
    if(m==='PUT'){const b=JSON.parse(o.body);if(x?b.sha!==x.sha:b.sha)return R(409,{});const sha='s'+(++this.n);this.f[mm[1]]={sha,text:Buffer.from(b.content,'base64').toString()};if(this.after&&this.after()==='drop')throw new Error('net');return R(200,{content:{sha}});}
    return R(200,{});}
  D(){return JSON.parse(this.f['data/masarify-data.json'].text);}}
function dev(s,srv){const x=boot(JSON.parse(JSON.stringify(s)),NOW);x.doc.__fetch=(u,o)=>srv.fetch(u,o);
  x.run(`globalThis.fetch=(u,o)=>document.__fetch(u,o);globalThis.__t=${NOW};Date.now=()=>globalThis.__t;ghToken='t';ghRepo='u/r';autoHold=false;`);
  x.tick=()=>{clock+=1000;x.run('globalThis.__t='+(NOW+clock));};x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.sync=async()=>{await x.run('ghSync()');return x.run('ghState.msg');};
  x.add=a=>{x.tick();x.run(`app.setBook('me');app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('repair');app.dset('amount','${a}');app.saveEntry();`);};
  x.amts=()=>x.J('D.txns.map(t=>t.amount).sort((a,b)=>a-b)').join();return x;}
const pair=async s=>{const srv=new Srv();s._sv=1;const A=dev(s,srv);A.tick();await A.sync();const B=dev(s,srv);B.tick();await B.sync();await A.sync();return [A,B,srv];};
const fin=async(...L)=>{for(const x of L)await x.sync();for(const x of L)await x.sync();};
const canon=v=>Array.isArray(v)?v.map(canon):(v&&typeof v==='object')?Object.keys(v).filter(k=>v[k]!==undefined&&v[k]!==null&&k!=='_sv'&&k!=='ghLastSync').sort().reduce((o,k)=>{o[k]=canon(v[k]);return o;},{}):v;
const same=(A,B)=>JSON.stringify(canon(A.J('D')))===JSON.stringify(canon(B.J('D')));
(async()=>{
{ // 1: كل جهاز سجّل تحصيل من نفس الشخص
  const col=(x,v)=>{x.tick();x.run(`owedAcct='cash';owedGot='${v}';app.confirmOwedGet('g_عادل')`);}, S=()=>seed({owed:[{id:'o',amount:100,who:'عادل',date:'2026-09-01',cat:'lentcat',got:false,lent:true}]});
  { const [A,B]=await pair(S());col(A,'50');col(B,'30');await fin(A,B);t('50 و30: لسه عليه 20 على الجهازين', A.J("peopleLedger().map(p=>p.net)").join()==='20'&&same(A,B), A.run('JSON.stringify(D.owed)'));t('والكاش زاد 80', A.J("balances('me').cash")===5080);
    B.tick();B.run('app.undoLast()');await fin(B,A);t('تراجع عن الـ30: عليه 50', A.J("peopleLedger().map(p=>p.net)").join()==='50'&&A.J("balances('me').cash")===5050&&same(A,B), A.run('JSON.stringify(D.owed)')); }
  { const [A,B]=await pair(S());col(A,'60');col(B,'40');await fin(A,B);t('60 و40: خلصوا', A.J('openOwed().length')===0&&A.J('D.owed[0].got')===true&&same(A,B), A.run('JSON.stringify(D.owed)')); } }
{ // 2: جهاز أكّد تدبير دفعة الشهر اللي فات، والتاني دفع الشهر ده
  for(const ord of [0,1]){const [A,B]=await pair(seed({subs:[{id:'s1',name:'خدمة',amount:100,cur:'EGP',next:'2026-09-24',account:'card',cycle:'monthly',arr:true,owner:'me',dues:[],payments:[{d:'2026-08-24',t:'p8',paid:100,fee:3,feePending:true}]}],txns:[{id:'p8',book:'me',kind:'expense',amount:100,cat:'subs',account:'card',date:'2026-08-24',note:'خدمة'}]}));
    const fee=()=>{A.tick();A.run("app.go('home')");A.doc.getElementById('feein').value='3';A.run("feeDate='2026-08-26';app.confirmFee('s1|p8')");}, pay=()=>{B.tick();B.run("paySubFor='s1';paySubDate='2026-09-24';app.confirmPaySub('s1')");};
    if(ord){fee();pay();}else{pay();fee();}await fin(A,B);
    t('الاتنين موجودين: التدبير متأكد والدفعة الجديدة مستنية تدبيرها', A.J('D.subs[0].payments.map(p=>[p.t==="p8",!!p.feeTxn,!!p.feePending])').join('|')==='true,true,false|false,false,true'&&A.J('D.subs[0].next')==='2026-10-24'&&A.J('D.txns.length')===3&&same(A,B), A.run('JSON.stringify(D.subs[0])')); } }
{ // 3: الرد ضاع بعد ما اترفعت، وبعدها مسحت اللي ضفته
  const [A,B,srv]=await pair(seed());A.add(70);let n=0;srv.after=()=>n++?'':'drop';const m=await A.sync();srv.after=null;t('المزامنة قالت إنها ماتمتش واللي على GitHub وصله', !!m&&srv.D().txns.length===1);
  A.tick();A.run(`app.delTxn(${E},D.txns[0].id)`);await A.sync();t('اللي اتمسح مابيرجعش', A.J('D.txns.length')===0&&srv.D().txns.length===0, A.amts());await fin(B,A);t('ولا على الجهاز التاني', B.J('D.txns.length')===0); }
{ // والأساس مااتحفظش (المساحة خلصت)
  const [A]=await pair(seed());A.add(70);A.run("globalThis.__set=localStorage.setItem;localStorage.setItem=(k,v)=>{if(/ghbase/.test(k))throw new Error('quota');return __set(k,v);}");await A.sync();
  A.tick();A.run(`app.delTxn(${E},D.txns[0].id)`);await A.sync();t('الأساس مااتحفظش: اللي اتمسح مابيرجعش برضه', A.J('D.txns.length')===0); }
{ // ورفض واضح: اللي عندك زي ما هو، وبيتجمع بعدها
  const [A,B,srv]=await pair(seed());B.add(30);await B.sync();A.add(70);srv.fail=m=>m==='PUT'?401:0;const m=await A.sync();srv.fail=null;t('رفض: بياناتك زي ما هي', !!m&&A.amts()==='70', m+' '+A.amts());await fin(A,B);t('وبعدها الاتنين اتجمعوا', A.amts()==='30,70'&&same(A,B)); }
{ // حاجة اتسجلت وإحنا بنرفع
  const [A,B,srv]=await pair(seed());A.add(70);let n=0;srv.after=()=>{if(!n++)A.add(15);return '';};await A.sync();srv.after=null;await fin(A,B);t('اللي اتسجل وقت الرفع اترفع هو كمان', srv.D().txns.map(t=>t.amount).sort().join()==='15,70'&&A.amts()==='15,70'&&same(A,B), A.amts()); }
{ // 4: عملية قديمة اتفتحت من غير حفظ واتمسحت من الجهاز التاني
  const S=()=>seed({ops:{},txns:[{id:'x1',book:'me',kind:'expense',amount:50,cat:'repair',account:'cib',date:'2026-09-20',note:'شاي'},{id:'f1',book:'me',kind:'expense',amount:2,cat:'fees',account:'cib',date:'2026-09-20',note:'رسوم',feeOf:'x1'}]});
  for(const how of ['cancel','save','open']){const [A,B]=await pair(S());const b=JSON.stringify(canon(B.J('D')));B.tick();B.run(`app.go('log');app.startTxnEdit(${E},'x1')`);
    if(how==='cancel')B.run('app.cancelEditOp()');if(how==='save')B.run('app.saveEntry()');
    if(how!=='open')t('اتفتحت وماتغيرتش ('+how+'): البيانات بالحرف', JSON.stringify(canon(B.J('D')))===b, (()=>{const p=JSON.parse(b),q=canon(B.J('D'));return Object.keys(Object.assign({},p,q)).filter(k=>JSON.stringify(p[k])!==JSON.stringify(q[k])).map(k=>k+JSON.stringify(p[k])+'→'+JSON.stringify(q[k])).join(' ');})());
    B.run('D.ofeeLimit=300;save()');A.tick();A.run(`app.delTxn(${E},'x1')`);
    if(how==='open'){await B.sync();t('مزامنة والتعديل مفتوح: لسه مفتوح', !!B.run('editOp')&&B.J("D.txns.every(t=>t.op===editOp)"));await A.sync();await B.sync();t('اتمسحت عند التاني: مابترجعش', A.J('D.txns.length')===0&&B.J('D.txns.length')===0, A.amts()+'|'+B.amts());}
    else{await fin(A,B);t('اتمسحت: مابترجعش ('+how+')', A.J('D.txns.length')===0&&B.J('D.txns.length')===0&&same(A,B), A.amts()+'|'+B.amts());} }
  const [A,B]=await pair(S());B.tick();B.run(`app.startTxnEdit(${E},'x1');app.dset('amount','60')`);await B.sync();B.run('app.saveEntry()');await fin(B,A);t('التعديل بيتحفظ عادي بعد مزامنة والفورم مفتوح', A.J('D.txns.map(t=>[t.amount,!!t.op])').sort().join('|')==='2,true|60,true'&&same(A,B), A.run('JSON.stringify(D.txns)')); }
{ // 5: رجّعت نسخة قديمة
  const imp=(x,txt,yes)=>{x.tick();x.doc.__txt=txt;x.run(`globalThis.__q='';globalThis.confirm=m=>{__q=m;return ${yes!==false};};globalThis.alert=()=>{};globalThis.FileReader=function(){this.readAsText=f=>{this.result=f.t;this.onload();};};app.importData({files:[{t:document.__txt}],value:''})`);};
  { const [A,B,srv]=await pair(seed());A.add(11);await A.sync();const old=A.run('JSON.stringify(D)');A.add(22);await A.sync();await B.sync();B.add(33);await B.sync();await A.sync();
    imp(A,old,false);t('بيسأل الأول، و«لأ» مابتغيرش حاجة', !!A.run('__q')&&A.amts()==='11,22,33', A.run('__q'));
    imp(A,old);t('وافقت: رجعت', A.amts()==='11', A.amts());await A.sync();t('المزامنة مابتمسحش اللي على GitHub', srv.D().txns.map(t=>t.amount).sort().join()==='11,22,33', srv.D().txns.map(t=>t.amount).join());await fin(B,A);t('والجهازين زي بعض', same(A,B)&&A.amts()==='11,22,33'); }
  { const [A,B,srv]=await pair(seed());A.add(11);const old=A.run('JSON.stringify(D)');A.add(22);await A.sync();const b=JSON.stringify(canon(A.J('D')));imp(A,old);A.run('app.undoLast()');t('تراجع عن الرجوع: كل حاجة زي ما كانت', JSON.stringify(canon(A.J('D')))===b, A.amts());
    A.tick();A.run(`app.delTxn(${E},D.txns.find(t=>t.amount===22).id)`);await fin(A,B);t('والمسح بعده بيتزامن عادي', srv.D().txns.map(t=>t.amount).join()==='11'&&same(A,B), A.amts()); } }
done();
})();
