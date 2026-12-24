// قايمة الرأي: التقفيل — حاجة اتسجلت بعد تقفيل اتلغى، وتقفيل على جهازين من غير نت، والتنبيه قبل السداد لو فيه عهدة مع حد
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}';let clock=0;
class Srv{constructor(){this.f={};this.n=0;}
  async fetch(u,o){o=o||{};const m=o.method||'GET',p=decodeURIComponent(String(u).replace('https://api.github.com',''));
    const R=(st,b)=>({ok:st>=200&&st<300,status:st,json:async()=>b,text:async()=>typeof b==='string'?b:JSON.stringify(b)});
    const mm=p.match(/^\/repos\/[^/]+\/[^/]+\/contents\/(.+)$/);if(!mm)return R(404,{});const x=this.f[mm[1]];
    if(m==='GET'){if(!x)return R(404,{});if(o.headers&&/raw/.test(o.headers.Accept||''))return R(200,x.text);return R(200,{sha:x.sha,size:x.text.length,encoding:'base64',content:Buffer.from(x.text).toString('base64')});}
    if(m==='PUT'){const b=JSON.parse(o.body);if(x?b.sha!==x.sha:b.sha)return R(409,{});const sha='s'+(++this.n);this.f[mm[1]]={sha,text:Buffer.from(b.content,'base64').toString()};return R(200,{content:{sha}});}
    return R(200,{});}}
function mk(s,srv,now){now=now||NOW;const x=boot(JSON.parse(JSON.stringify(s)),now);
  if(srv)x.doc.__fetch=(u,o)=>srv.fetch(u,o);
  x.run(`globalThis.fetch=(u,o)=>document.__fetch(u,o);globalThis.__t=${now};Date.now=()=>globalThis.__t;${srv?"ghToken='t';ghRepo='u/r';":''}autoHold=false;`);
  x.tick=()=>{clock+=1000;x.run('globalThis.__t='+(now+clock));};x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.sync=async()=>{await x.run('ghSync()');return x.run('ghState.msg');};
  x.f=o=>{x.tick();x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),${JSON.stringify(o)});draftO.ocatPicked=true;app.oSave()`);};
  x.exp=(a,d,n)=>x.f({kind:'expense',item:n||'ورق',ocat:'c1',amount:String(a),account:'ocash',date:d});
  x.close=(d,m)=>{x.tick();x.run(`app.setBook('office');app.goClose();closeOpen=true;app.setCloseTo('${d}');app.setCloseMode('${m}');${m==='settle'?"app.setCloseCash('cash');app.setCloseFee(false);":''}app.closePeriod()`);};
  x.undo=()=>{x.tick();x.run('app.undoClose()');};
  x.rep=(a,b)=>x.J(`(r=>[r.opening,r.floatsTotal,r.spent,r.result])(officeReport(${a||'periodFrom()'},${b||'today()'}))`).join();
  x.cls=()=>x.J('D.closings.map(c=>c.to+(c.settled?"س":""))').join();
  x.old=i=>x.rep(`D.closings[${i||0}].from`,`D.closings[${i||0}].to`);
  x.of=()=>x.J("balances('office').ocash");x.me=()=>x.J("(b=>[b.cash,b.cib])(balances('me'))").join();
  x.al=()=>{x.run("app.setBook('office');app.go('home');alertsOpen=true;render()");return x.V().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');};return x;}
const S=()=>{const s=seed();s.accounts.forEach(a=>{a.openingOffice=0;});s.officeOn=true;s._sv=1;return s;};
const pair=async s=>{const srv=new Srv();const A=mk(s,srv);A.tick();await A.sync();const B=mk(s,srv);B.tick();await B.sync();await A.sync();return [A,B];};
const fin=async(...L)=>{for(let k=0;k<3;k++)for(const x of L)await x.sync();};
const canon=v=>Array.isArray(v)?v.map(canon):(v&&typeof v==='object')?Object.keys(v).filter(k=>v[k]!==undefined&&v[k]!==null&&k!=='_sv'&&k!=='ghLastSync').sort().reduce((o,k)=>{o[k]=canon(v[k]);return o;},{}):v;
const same=(A,B)=>JSON.stringify(canon(A.J('D')))===JSON.stringify(canon(B.J('D')));
(async()=>{
{ // 7: قفلت النهارده، سجلت بعده، لغيت التقفيل، وقفلت تاني لنفس اليوم
  const x=mk(S()), T='2026-09-25';
  x.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});x.exp(200,'2026-09-24');x.exp(50,T);
  x.close(T,'carry');t('التقفيل: 250', x.old()==='0,1000,250,750', x.old());
  x.exp(30,T,'حبر');t('اللي بعده في الفترة الجديدة', x.rep()==='750,0,30,720'&&x.old()==='0,1000,250,750', x.rep());
  x.undo();t('اتلغى: الفترة المفتوحة فيها كله', x.al().includes('720')&&x.of()===720, x.al().slice(0,300));
  x.run('app.goClose()');t('شاشة التقفيل بتقول إن فيه حركة محسوبة بعده', x.V().includes('عملية واحدة اتسجلت'));
  x.close(T,'carry');t('اتقفلت تاني لنفس اليوم: نفس الرقم، والحبر برّه', x.old()==='0,1000,250,750'&&x.rep()==='750,0,30,720', x.old()+' | '+x.rep());
  x.undo();const id=x.J("D.txns.find(t=>t.item==='حبر').id");
  x.tick();x.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'${id}');draftO.amount='40';app.oSave()`);
  t('اتعدلت وهي برّه التقفيل: لسه برّه', x.J("D.txns.find(t=>t.item==='حبر')").po===T&&x.of()===710, x.run("JSON.stringify(D.txns.find(t=>t.item==='حبر'))"));
  x.close(T,'settle');t('سداد: اللي اتسدد رصيد التقفيل بس', x.old()==='0,1000,250,750'&&x.of()===-40&&x.J("D.closings[0].out")===750, x.of()+' '+x.run('JSON.stringify(D.closings)'));
  t('وتتعدل بعد ما اتقفلت (مش جوه التقفيل)', x.J(`txnLock(D.txns.find(t=>t.item==='حبر'))`)==='');
  // وقفل بعدها ليوم أبعد: بتدخل
  const y=mk(S(),null,NOW);y.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});y.exp(200,'2026-09-23');y.close('2026-09-23','carry');y.exp(30,'2026-09-23','حبر');y.undo();
  y.close('2026-09-24','carry');t('قفلت ليوم بعده: بتدخل عادي', y.old()==='0,1000,230,770', y.old()); }
{ // 8: تقفيل على جهاز وحركة على التاني
  for(const m of ['carry','settle'])for(const flip of [0,1]){
    const [A,B]=await pair(S());A.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});A.exp(200,'2026-09-23');await fin(A,B);
    const w=m+flip;A.close('2026-09-23',m);B.exp(150,'2026-09-22','حبر');await fin(...(flip?[B,A]:[A,B]));
    t('التقفيل زي ما اتقفل ('+w+')', A.old()==='0,1000,200,800'&&same(A,B), A.old());
    t('والحركة بتاريخها في الفترة الجديدة ('+w+')', A.rep()===(m==='carry'?'800,0,150,650':'0,0,150,-150')&&A.J("D.txns.find(t=>t.item==='حبر').date")==='2026-09-22', A.rep());
    const al=B.al();t('والتنبيه بيقول إيه هي ('+w+')', al.includes('عملية اتحسبت في الفترة الجديدة')&&/حبر\s+150/.test(al), al.slice(0,400));
    if(!flip){const id=B.J("D.txns.find(t=>t.item==='حبر').id");B.tick();B.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'${id}');draftO.amount='100';app.oSave()`);
      t('وبتتعدل عادي بنفس تاريخها ('+w+')', B.J("D.txns.find(t=>t.item==='حبر').amount")===100&&B.old()==='0,1000,200,800', B.rep());
      B.tick();B.run(`app.clNoteOk(D.clNotes[0].id)`);await fin(B,A);t('«شفتها» بتختفي على الجهازين ('+w+')', !A.J('D.clNotes||null')&&!A.al().includes('اتحسبت في الفترة الجديدة')&&same(A,B)); }
    A.close('2026-09-25','carry');t('التقفيل اللي بعده بياخدها ('+w+')', A.rep('D.closings[1].from','D.closings[1].to').split(',')[2]===(flip?'150':'100'), A.rep('D.closings[1].from','D.closings[1].to')); } }
{ // تقفيلين بتاريخين مختلفين: الأول بيفضل
  for(const [ma,mb] of [['settle','settle'],['carry','carry'],['carry','settle'],['settle','carry']])for(const flip of [0,1]){
    const [A,B]=await pair(S());A.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});A.exp(200,'2026-09-23');A.exp(100,'2026-09-24');await fin(A,B);const me0=A.me();
    A.close('2026-09-23',ma);B.close('2026-09-24',mb);await fin(...(flip?[B,A]:[A,B]));const w=ma+mb+flip;
    t('الأول بس ('+w+')', A.cls()==='2026-09-23'+(ma==='settle'?'س':'')&&A.J('D.lastClose')==='2026-09-23'&&A.old()==='0,1000,200,800'&&same(A,B), A.cls()+A.old());
    t('والفلوس مظبوطة ('+w+')', A.of()===(ma==='settle'?-100:700)&&A.rep()===(ma==='settle'?'0,0,100,-100':'800,0,100,700')&&(ma==='settle'||A.me()===me0), A.of()+' '+A.rep()+' '+A.me());
    t('والتنبيه ('+w+')', A.al().includes('الفترة اتقفلت على جهازين')); }
  const [A,B]=await pair(S());A.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});A.exp(200,'2026-09-23');await fin(A,B);
  A.close('2026-09-23','settle');B.close('2026-09-23','settle');await fin(A,B);t('نفس اليوم ونفس الطريقة: واحد، ومن غير تنبيه', A.cls()==='2026-09-23س'&&A.of()===0&&!A.J('D.clNotes||null')&&same(A,B), A.of()); }
{ // تقفيلين ورا بعض على جهاز، والتاني قفل قبلهم أو بينهم
  for(const first of ['A','B']){const [A,B]=await pair(S());A.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});A.exp(200,'2026-09-22');A.exp(100,'2026-09-24');await fin(A,B);
    if(first==='B')B.close('2026-09-23','carry');A.close('2026-09-22','carry');if(first==='A')B.close('2026-09-23','carry');A.close('2026-09-24','carry');await fin(A,B);
    t('سلسلة التقفيلات من غير فجوة ('+first+')', A.cls()===(first==='A'?'2026-09-22,2026-09-24':'2026-09-23')&&same(A,B)&&A.of()===700&&A.old()==='0,1000,200,800', A.cls()); } }
{ // حركة جوه التقفيل اتمسحت أو اتعدلت على التاني: التقفيل بيتلغى
  for(const how of ['del','edit'])for(const flip of [0,1]){const [A,B]=await pair(S());A.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});A.exp(200,'2026-09-23');await fin(A,B);const me0=A.me();
    A.close('2026-09-23','settle');B.tick();const id=B.J("D.txns.find(t=>t.amount===200).id");
    if(how==='del')B.run(`app.delTxn(${E},'${id}')`);else B.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'${id}');draftO.amount='300';app.oSave()`);
    await fin(...(flip?[B,A]:[A,B]));const w=how+flip;
    t('اتلغى هو وسداده ('+w+')', A.cls()===''&&A.J('D.lastClose')===''&&A.of()===(how==='del'?1000:700)&&A.me()===me0&&same(A,B)&&!A.J('D.txns.some(t=>t.clIn||t.closeSet)'), A.cls()+' '+A.of()+' '+A.me());
    t('والتنبيه ('+w+')', A.al().includes('لغيت التقفيل لحد')&&A.al().includes('وسداده')); } }
{ // تراجع على جهاز، والتاني سجّل بعد التقفيل في نفس يومه
  const [A,B]=await pair(S());A.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});A.exp(200,'2026-09-25');A.close('2026-09-25','carry');await fin(A,B);
  B.exp(30,'2026-09-25','حبر');A.undo();await fin(A,B);A.close('2026-09-25','carry');t('اللي اتسجل بعد التقفيل على الجهاز التاني بيفضل برّه', A.old()==='0,1000,200,800'&&A.of()===770, A.old());
  await fin(A,B);t('والجهازين زي بعض', same(A,B)); }
{ // تراجع عن تقفيل على جهاز، والتاني قفل اللي بعده
  const [A,B]=await pair(S());A.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});A.exp(200,'2026-09-22');A.exp(100,'2026-09-24');A.close('2026-09-22','carry');await fin(A,B);
  A.undo();B.close('2026-09-24','settle');await fin(A,B);t('اللي بعده بيتلغى معاه (مفيش فترة ضايعة)', A.cls()===''&&A.of()===700&&A.rep()==='0,1000,300,700'&&same(A,B), A.cls()+A.rep()); }
{ // خدتها على تقفيل اتلغى لصالح التاني: بتروح للي فضل
  const [A,B]=await pair(S());A.f({kind:'float',amount:'100',account:'ocash',date:'2026-09-20'});A.f({kind:'expense',item:'ورق',ocat:'c1',amount:'300',account:'ocash',date:'2026-09-23',mine:'all',mineAcc:'cash',omine:'all'});await fin(A,B);
  A.close('2026-09-23','carry');B.close('2026-09-23','settle');await fin(A,B);t('كاري وسداد لنفس اليوم: الأول', A.cls()==='2026-09-23'&&same(A,B)); }
{ // 9: عهدة مع حد وقت السداد
  const x=mk(S());x.f({kind:'float',amount:'1000',account:'ocash',date:'2026-09-20'});x.exp(200,'2026-09-23');
  x.run("app.setBook('office');app.goClose();closeOpen=true;app.setCloseMode('settle')");t('مفيش عهدة مع حد: مفيش تحذير، وكله هيرجع صفر', !x.V().includes('الأحسن تصفّي الأول')&&x.V().includes('كلها هترجع صفر'));
  x.run(`D.holders=[{id:'hd1',who:'سمير'}];D.txns.unshift({id:'h1',book:'office',kind:'transfer',amount:300,account:'ocash',to:'hd1',date:'2026-09-24'});sortTxns();save();render()`);
  const v=x.V().replace(/<[^>]+>/g,'');t('بيحذّر قبل ما يقفل', v.includes('لسه 300 من العهدة مع سمير')&&!v.includes('كلها هترجع صفر'), v.slice(v.indexOf('اقفل الفترة'),v.indexOf('اقفل الفترة')+500));
  x.run("app.setCloseMode('carry')");t('«الباقي ينتقل»: مفيش تحذير', !x.V().includes('الأحسن تصفّي الأول'));
  x.close('2026-09-25','settle');t('ومابيمنعش', x.cls()==='2026-09-25س'&&x.of()===0&&x.J("balances('office').hd1")===300, x.cls()); }
done('b155');
})();
