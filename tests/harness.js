// بيشغّل البرنامج من غير متصفح، بساعة ثابتة وبيانات تجريبية
if(process.argv[2]==='idb')process.env.MASARIFY_IDB='1';
const fs=require('fs'), vm=require('vm'), path=require('path');
/* الكود بيتقري من index.html نفسه كل مرة، فمفيش اختبار يشتغل على نسخة قديمة */
const HTML=process.env.MASARIFY_HTML||path.join(__dirname,'../index.html');
const srcOf=h=>h.slice(h.lastIndexOf('<script>')+8,h.lastIndexOf('</script>'));
function mkEl(){return {style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},value:'',textContent:'',innerHTML:'',disabled:false,files:[],appendChild(){},remove(){},focus(){},select(){},setAttribute(){},getAttribute(){return null;},addEventListener(){},scrollIntoView(){},querySelector(){return mkEl();},querySelectorAll(){return [];}};}
/* المساحة الكبيرة (IndexedDB) مقلّدة: بتشتغل مع MASARIFY_IDB=1 أو boot.idb، ومخزنها ماشي مع store، فبيفضل بعد القفل والفتح.
   boot.idbFail(mode) بترجّع true لو العملية المفروض تفشل */
const IDB=Symbol('idb');
function mkIdb(store){
  if(!store[IDB])store[IDB]={};const S=store[IDB], C=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v)), soon=f=>Promise.resolve().then(f);
  return {open(){const r={readyState:'pending'};soon(()=>{const db={createObjectStore(){},close(){},transaction(n,mode){
      const tx={}, ops=[], q=f=>{const o={};ops.push(()=>{o.result=f();});return o;};
      tx.objectStore=()=>({get:k=>q(()=>C(S[k])),put:(v,k)=>q(()=>{S[k]=C(v);}),delete:k=>q(()=>{delete S[k];}),clear:()=>q(()=>{Object.keys(S).forEach(k=>delete S[k]);}),getAllKeys:()=>q(()=>Object.keys(S))});
      soon(()=>soon(()=>{if(boot.idbFail&&boot.idbFail(mode)){tx.error=new Error('idb');return tx.onabort&&tx.onabort();}ops.forEach(f=>f());tx.oncomplete&&tx.oncomplete();}));return tx;}};
    r.readyState='done';r.result=db;r.onupgradeneeded&&r.onupgradeneeded();r.onsuccess&&r.onsuccess();});return r;}};}
function boot(seed,nowUtc){
  const src=srcOf(fs.readFileSync(HTML,'utf8'));
  let NOW=nowUtc||Date.UTC(2026,8,25,12,0,0);
  class FakeDate extends Date{constructor(...a){if(a.length===0)super(NOW);else super(...a);} static now(){return NOW;}}
  const els={}, LS={};
  const doc={body:mkEl(),documentElement:mkEl(),getElementById(id){if(!els[id])els[id]=mkEl();return els[id];},querySelector(){return mkEl();},querySelectorAll(q){return q==='#view button.btn[onclick]'?viewBtns():q.indexOf('#view input[id]')===0?vIns:[];},createElement(){return mkEl();},addEventListener(t,f){(LS['d:'+t]=LS['d:'+t]||[]).push(f);},hidden:false};
  /* زراير الشاشة (قفل الدفع payLock بيشتغل عليها): بتتبني من الـhtml من جديد مع كل رسم، والزرار اللي له id هو نفس getElementById */
  let vHtml='', vBtns=null;els.view=mkEl();Object.defineProperty(els.view,'innerHTML',{get:()=>vHtml,set(v){vHtml=String(v);vBtns=null;mkIns();}});
  /* خانات الشاشة اللي ليها id: كل رسم بيرجّعها لقيمتها في الـhtml زي المتصفح، واللي اتكتب فيها بيضيع لو البرنامج مارجّعهوش */
  let vIns=[];
  const mkIns=()=>{vIns=(vHtml.match(/<(?:input|textarea)\b[^>]*>/g)||[]).filter(h=>/ id="/.test(h)).map(h=>{const at=k=>{const m=h.match(new RegExp(' '+k+'="([^"]*)"'));return m?unesc(m[1]):null;}, e=doc.getElementById(at('id'));
    e.id=at('id');e.type=at('type')||'text';e.defaultValue=e.value=at('value')||'';e.getAttribute=at;return e;});};
  const unesc=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
  const viewBtns=()=>vBtns||(vBtns=(vHtml.match(/<button[^>]*class="btn(?: [a-z ]+)?"[^>]*>/g)||[]).filter(h=>/onclick="/.test(h)).map(h=>{
    const id=(h.match(/ id="([^"]+)"/)||[])[1], b=id?doc.getElementById(id):mkEl(), oc=unesc(h.match(/onclick="([^"]*)"/)[1]);
    b.id=id||'';b.disabled=/ disabled[\s>]/.test(h);b.dataset={};(h.match(/ data-[a-z]+="[^"]*"/g)||[]).forEach(m=>{const p=m.match(/ data-([a-z]+)="([^"]*)"/);b.dataset[p[1]]=unesc(p[2]);});b.previousElementSibling=null;b.getAttribute=k=>k==='onclick'?oc:null;
    b.insertAdjacentHTML=(w,t)=>{b.previousElementSibling={innerHTML:t.replace(/^<div[^>]*>|<\/div>$/g,''),classList:{contains:c=>new RegExp('^<div class="[^"]*\\b'+c+'\\b').test(t)},remove(){b.previousElementSibling=null;}};};
    return b;}));
  const store={};
  const ls={getItem(k){return k in store?store[k]:null;},setItem(k,v){store[k]=String(v);},removeItem(k){delete store[k];},get length(){return Object.keys(store).length;},key(i){const k=Object.keys(store);return i<k.length?k[i]:null;}};
  const G={Date:FakeDate,document:doc,localStorage:ls,navigator:{storage:null},window:{addEventListener(t,f){(LS['w:'+t]=LS['w:'+t]||[]).push(f);},scrollTo(){}},alert(){},confirm(){return true;},prompt(){return '';},fetch(){return Promise.reject(new Error('x'));},FileReader:function(){},TextEncoder,TextDecoder,btoa,atob,Image:function(){},setTimeout(){return 0;},clearTimeout(){},setInterval(){return 0;},clearInterval(){},requestAnimationFrame(){return 0;}};
  if(seed)store['masarify:v3']=JSON.stringify(seed);
  if(boot.raw){Object.assign(store,boot.raw);boot.raw=null;}
  if(process.env.MASARIFY_IDB||boot.idb)G.indexedDB=mkIdb(store);
  if(boot.lsHook){boot.lsHook(ls,store);boot.lsHook=null;}
  const ctx=vm.createContext(G); G.globalThis=ctx;
  vm.runInContext(src,ctx,{filename:'app.js'});
  /* اختبارات الكارت الكبير قبل ما التقسيم يبدأ (boot.noSplit) */
  if(boot.noSplit)vm.runInContext('D.psplit=null;',ctx);
  /* الاختبارات القديمة كانت معتمدة إن أسئلة «أيوه ولا لأ» بتبدأ «لأ» والدخل «مرتب»:
     قبل الحفظ بنجاوب اللي ماتجاوبش بنفس القيم دي (الاختبارات الجديدة بتنادي app['saveEntry']() عشان تتخطى ده) */
  vm.runInContext(`globalThis.__yn=function(){
    if(typeof YN_ENTRY!=='undefined'){YN_ENTRY.forEach(k=>{if(draft[k]===undefined)draft[k]=false;});if(draft.salary===undefined&&!draft.icat&&!draft.icatPicked)draft.salary=true;
      if(typeof splNeed==='function'&&splNeed()&&!draft.spl)draft.spl='n';
      /* نوع البنزين كان بيبدأ 92 (في التسجيل الجديد بس: التعديل بيفتح على النوع المتسجل، ومن غير نوع الحفظ بيستنى) */
      if(typeof fuelNeed==='function'&&fuelNeed()&&!draft.fuelType&&!editOp)draft.fuelType='92';}
    if(typeof YN_OFFICE!=='undefined')YN_OFFICE.forEach(k=>{if(draftO[k]===undefined)draftO[k]=false;});
    /* «فيها حاجة تانية؟»: «أيوه» لو الاختبار فتح حاجة منها، وإلا «لأ» */
    if(draft.extra===undefined)draft.extra=typeof extraAny==='function'?extraAny():!!(draft.hasDisc||draft.owed||draft.fromFloat||draft.partOn||String(draft.note||'').trim());
    if(draftO.extra===undefined)draftO.extra=typeof oExtraAny==='function'?oExtraAny():!!(draftO.toMe||draftO.mine||draftO.partOn||String(draftO.onote||'').trim());
    if(typeof scan!=='undefined'&&scan&&scan.split===undefined)scan.split=false;
    if(typeof scan!=='undefined'&&scan&&scan.hasFee===undefined)scan.hasFee=false;
    if(typeof scan!=='undefined'&&scan&&scan.fromFloat===undefined)scan.fromFloat=false;
    if(typeof scan!=='undefined'&&scan&&scan.extra===undefined)scan.extra=!!(scan.split||scan.fromFloat||scan.partOn);
    if(typeof scan!=='undefined'&&scan&&scan.matchYes===undefined&&scan.match)scan.matchYes=false;
    if(typeof render==='function')render();}`,ctx);
  const run=c=>vm.runInContext(String(c).replace(/app\.(saveEntry|oSave|saveReceipt)\(\)/g,'(__yn(),app.$1())'),ctx);
  /* حالة زرار دفع: '' لو مفتوح، أو السطر اللي فوقه لو مقفول عشان الرصيد، أو '-' لو ناقص حاجة، أو null لو مش على الشاشة */
  const pay=k=>{const b=viewBtns().find(b=>b.getAttribute('onclick').indexOf('app.'+k+'(')===0);return !b?null:!b.disabled?'':b.previousElementSibling?b.previousElementSibling.innerHTML.replace(/<span class="do">.*/,'').replace(/<[^>]+>/g,''):'-';};
  /* حدث على الصفحة أو الشباك (زي اللصق، والدوسة، وتغيير الذاكرة من شباك تاني) */
  const fire=(t,e,w)=>(LS[(w?'w:':'d:')+t]||[]).forEach(f=>f(e));
  return {store,run,els,doc,pay,fire,setNow(n){NOW=n;},V:()=>els['view'].innerHTML,B:(bk,id)=>Math.round(run("balances('"+bk+"')."+id)*100)/100};
}
function seed(o){
  return Object.assign({_sv:1,rate:50,p92:15.25,p95:17,officeOn:true,vehOn:true,ofeeLimit:200,monthMode:'cal',
   accounts:[{id:'cash',name:'كاش',opening:5000,openingOffice:0,scope:'me',atype:'cash'},
     {id:'cib',name:'حساب CIB',opening:10000,openingOffice:20000,scope:'both',atype:'bank'},
     {id:'card',name:'كارت المشتريات',opening:42000,limit:42000,credit:true,atype:'credit',stmtDay:20,graceDay:15,insure:true,insureRate:0.9,scope:'me',secured:[],insLast:'2026-09'},
     {id:'ocash',name:'كاش العهدة',opening:0,openingOffice:3000,scope:'office',atype:'cash'}],
   ocats:[{id:'c1',label:'شركات'},{id:'c2',label:'مشترك'}],groups:[],vehicles:[{id:'v1',name:'العربية'}],
   txns:[],owed:[],subs:[],installments:[],certs:[],vouchers:[],closings:[],stmts:[],floatLoans:[],ofees:[],lastBackup:'2026-09-25'},o||{});
}
let fails=0;
const t=(l,c,x)=>{if(c)console.log('  ok   '+l);else{fails++;console.log(' FAIL  '+l+(x!==undefined?' :: '+x:''));}};
const done=()=>{console.log(fails?('\n>>> '+fails+' فشل'):'\n>>> كله تمام');process.exitCode=fails?1:0;};
/* الرسم: بيفتح كل الصفوف اللي بتتفتح تحته (المجموعين، والتصنيفات، واللي حصل أكتر من مرة) */
const chOpen=(run,V)=>{for(let k=0;k<4;k++){const K=(V().match(/app\.aTog\('(ac:[^']+)'\)/g)||[]).map(x=>x.slice(10,-2)).filter(x=>!run("aOpen['"+x+"']?1:0"));
  if(!K.length)break;run(K.map(x=>"aOpen['"+x+"']=true;").join('')+"render();");}};
module.exports={IDB,boot,seed,t,done,chOpen,r2:x=>Math.round(x*100)/100};
