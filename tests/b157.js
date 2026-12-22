// قايمة الرأي (رقم 10): آخر نسخة اتزامنت في المساحة الكبيرة (IndexedDB)، ولو ضاعت أو البرنامج اتقفل في النص مفيش حاجة بتتمسح، وسطر المساحة وتنبيهها
const {boot,seed,t,done,IDB}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}', BK='masarify:ghbase';let clock=0;
class Srv{constructor(){this.f={};this.n=0;this.fail=null;this.after=null;}
  async fetch(u,o){o=o||{};const m=o.method||'GET',p=decodeURIComponent(String(u).replace('https://api.github.com',''));
    const R=(st,b)=>({ok:st>=200&&st<300,status:st,json:async()=>b,text:async()=>typeof b==='string'?b:JSON.stringify(b)});
    const r=this.fail&&this.fail(m,p);if(r==='drop')throw new Error('net');if(r)return R(r,{});
    const mm=p.match(/^\/repos\/[^/]+\/[^/]+\/contents\/(.+)$/);if(!mm)return R(404,{});const x=this.f[mm[1]];
    if(m==='GET'){if(!x)return R(404,{});if(o.headers&&/raw/.test(o.headers.Accept||''))return R(200,x.text);return R(200,{sha:x.sha,size:x.text.length,encoding:'base64',content:Buffer.from(x.text).toString('base64')});}
    if(m==='PUT'){const b=JSON.parse(o.body);if(x?b.sha!==x.sha:b.sha)return R(409,{});const sha='s'+(++this.n);this.f[mm[1]]={sha,text:Buffer.from(b.content,'base64').toString()};if(this.after&&this.after()==='drop')throw new Error('net');return R(200,{content:{sha}});}
    return R(200,{});}
  D(){return JSON.parse(this.f['data/masarify-data.json'].text);}}
boot.idb=true;
const copy=st=>{const o=Object.assign({},st);o[IDB]=Object.assign({},st[IDB]);return o;};
// raw: الموبايل نفسه بعد ما البرنامج اتقفل واتفتح (نفس المساحتين)
function dev(s,srv,raw){if(raw)boot.raw=raw;const x=boot(raw?null:JSON.parse(JSON.stringify(s)),NOW);x.doc.__fetch=(u,o)=>srv.fetch(u,o);
  x.run(`globalThis.fetch=(u,o)=>document.__fetch(u,o);globalThis.__t=${NOW};Date.now=()=>globalThis.__t;ghToken='t';ghRepo='u/r';autoHold=false;`);
  x.tick=()=>{clock+=1000;x.run('globalThis.__t='+(NOW+clock));};x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.sync=async()=>{await x.run('ghSync()');return x.run('ghState.msg');};x.re=()=>dev(null,srv,copy(x.store));
  x.add=a=>{x.tick();x.run(`app.setBook('me');app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('repair');app.dset('amount','${a}');app.saveEntry();`);};
  x.del=a=>{x.tick();x.run(`app.delTxn(${E},D.txns.find(t=>t.amount===${a}).id)`);};
  x.amts=()=>x.J('D.txns.map(t=>t.amount).sort((a,b)=>a-b)').join();x.idb=()=>x.store[IDB]||{};return x;}
const pair=async(s,raw)=>{const srv=new Srv();s=s||seed();s._sv=1;const A=dev(s,srv,raw);A.tick();await A.sync();const B=dev(s,srv);B.tick();await B.sync();await A.sync();return [A,B,srv];};
const fin=async(...L)=>{for(const x of L)await x.sync();for(const x of L)await x.sync();};
const both=(A,B,v)=>A.amts()===v&&B.amts()===v;
(async()=>{
{ // التخزين نفسه
  const [A]=await pair();A.add(10);await A.sync();const p=JSON.parse(A.store[BK]);
  t('هنا مؤشر صغير بس، والنسخة في المساحة الكبيرة', !!p.__i&&A.store[BK].length<100&&JSON.parse(A.idb()[p.__i]).txns[0].amount===10, A.store[BK].slice(0,120));
  t('نسخة واحدة بس، من غير بواقي', Object.keys(A.idb()).length===1, Object.keys(A.idb()).length);
  const sz=Object.keys(A.store).reduce((n,k)=>n+A.store[k].length,0);t('المساحة الصغيرة فيها نسخة واحدة من بياناتك', sz<A.store['masarify:v3'].length+600, sz+' '+A.store['masarify:v3'].length); }
{ // من النسخة اللي على موبايله دلوقتي: الأساس كامل في المساحة الصغيرة
  const s=seed({_sv:5}), old={...s,txns:[{id:'d1',book:'me',kind:'expense',amount:40,cat:'repair',account:'cash',date:'2026-09-20'}]};
  const srv=new Srv();srv.f['data/masarify-data.json']={sha:'s0',text:JSON.stringify(old)};
  const A=dev(null,srv,{'masarify:v3':JSON.stringify(s),[BK]:JSON.stringify({__g:'repo:u/r',d:old})});A.tick();A.run('save()');await A.sync();
  t('بيقرا الأساس القديم: اللي مسحته قبل التحديث مابيرجعش', A.amts()===''&&srv.D().txns.length===0, A.amts());t('وبعدها اتنقل', !!JSON.parse(A.store[BK]).__i&&Object.keys(A.idb()).length===1); }
{ // قفل وفتح بين كل خطوة والتانية
  let [A,B]=await pair();A.add(10);A.add(20);A=A.re();await fin(A,B);A=A.re();B=B.re();A.del(10);B.add(30);await fin(A,B);t('مسح وإضافة على جهازين بعد قفل وفتح', both(A,B,'20,30'), A.amts()+'|'+B.amts()); }
{ // النسخة ضاعت من المساحة الكبيرة
  for(const how of ['النسخة ضاعت','المساحة الكبيرة مش شغالة']){let [A,B,srv]=await pair();A.add(10);A.add(20);await fin(A,B);A.add(11);B.add(22);await B.sync();
    if(how==='النسخة ضاعت')Object.keys(A.idb()).forEach(k=>delete A.idb()[k]);else boot.idb=false;
    A=A.re();A.tick();const m=await A.sync();t(how+': الناحيتين اتجمعوا ومفيش حاجة ضاعت', !m&&A.amts()==='10,11,20,22'&&srv.D().txns.length===4, m+A.amts());
    await fin(B,A);t(how+': والجهازين زي بعض', both(A,B,'10,11,20,22'));
    A.del(10);await fin(A,B);t(how+': والمسح بعدها شغال عادي', both(A,B,'11,20,22'), A.amts()+'|'+B.amts());boot.idb=true;
    if(how!=='النسخة ضاعت'){A=A.re();A.del(11);await fin(A,B);t(how+': ولما اشتغلت النسخة اتنقلت ليها', both(A,B,'20,22')&&!!JSON.parse(A.store[BK]).__i);} } }
{ // الأساس ضاع ونفس الحركة اتعدلت على الجهازين: الأحدث
  let [A,B]=await pair();A.add(10);await fin(A,B);B.tick();B.run("D.txns[0].amount=15;save()");await B.sync();A.tick();A.run("D.txns[0].amount=16;save()");Object.keys(A.idb()).forEach(k=>delete A.idb()[k]);A=A.re();await fin(A,B);t('الأحدث كسب، ومن غير تكرار', both(A,B,'16'), A.amts()+'|'+B.amts()); }
{ // البرنامج اتقفل في نص المزامنة: عند كل كتابة في أي مساحة من الاتنين
  let n=0,bad=[];
  for(let stop=0;stop<14;stop++)for(const late of [0,1]){let [A,B,srv]=await pair();A.add(10);A.add(20);await fin(A,B);B.add(30);B.del(20);await B.sync();A.add(40);A.del(10);
    // لقطة من المساحتين (ومن GitHub ساعتها، ومرة تانية واللي اترفع وصله) عند الخطوة رقم stop، زي ما البرنامج اتقفل ساعتها
    let k=0,snap=null,f='';const cut=()=>{if(k++===stop){snap=copy(A.store);f=JSON.stringify(srv.f);}};
    A.run('globalThis.__s=localStorage.setItem;globalThis.__r=localStorage.removeItem;');A.doc.__cut=cut;
    A.run(late?'localStorage.setItem=(k,v)=>{__s(k,v);document.__cut();};localStorage.removeItem=k=>{__r(k);document.__cut();};':'localStorage.setItem=(k,v)=>{document.__cut();__s(k,v);};localStorage.removeItem=k=>{document.__cut();__r(k);};');
    boot.idbFail=()=>{cut();return false;};
    await A.sync();boot.idbFail=null;if(!snap)continue;n++;
    for(const up of [0,1]){const x=JSON.parse(JSON.stringify(srv.f));if(!up)srv.f=JSON.parse(f);
      const A2=dev(null,srv,copy(snap));A2.tick();const B2=B.re();await fin(A2,B2);
      if(!both(A2,B2,'30,40'))bad.push(stop+'/'+late+'/'+up+':'+A2.amts()+'|'+B2.amts());srv.f=x;}}
  t('اتقفل في أي خطوة (وصل GitHub أو لأ): النتيجة صح', n>=16&&!bad.length, n+' '+bad.join(' ')); }
{ // المساحة الصغيرة خلصت: بياناتك مااتحفظتش، فالأساس مايسبقهاش
  let [A,B,srv]=await pair();A.add(10);await fin(A,B);B.add(30);await B.sync();
  A.run("globalThis.__s=localStorage.setItem;globalThis.alert=()=>{};localStorage.setItem=(k,v)=>{if(/:v3$/.test(k))throw Object.assign(new Error('q'),{name:'QuotaExceededError'});__s(k,v);}");
  A.add(50);await A.sync();t('المساحة خلصت: اتبعتت لـGitHub', srv.D().txns.length===3, srv.D().txns.length);
  A.del(50);await A.sync();t('والمسح في نفس الجلسة شغال', srv.D().txns.length===2);A.add(60);await A.sync();
  A=A.re();t('بعد ما اتفتح: نسخة أقدم', A.amts()==='10', A.amts());await fin(A,B);t('والمزامنة رجّعت كله ومامسحتش حاجة من GitHub', both(A,B,'10,30,60'), A.amts()+'|'+B.amts()); }
{ // مسح بيانات الموبايل ونسخة قديمة والمزامنة مفصولة
  let [A,B,srv]=await pair();A.add(10);await fin(A,B);A.run('app.wipe()');await new Promise(r=>setTimeout(r,20));t('المسح بيشيل النسخة من المساحتين', !(BK in A.store)&&!Object.keys(A.idb()).length);await B.sync();t('وGitHub زي ما هو', srv.D().txns.length===1); }
{ // سطر المساحة والتنبيه
  const x=boot(seed(),NOW), S=()=>{x.run("app.setBook('me');app.go('settings');setSecs=typeof setSecs==='undefined'?{}:setSecs;render()");return x.V();}, H=b=>{x.run(`app.setBook('${b}');app.go('home');alertsOpen=true;render()`);return x.V();};
  t('أول ما يبدأ: مفيش تنبيه', !H('me').includes('المساحة على الموبايل قربت تخلص')&&x.run('lsPct()').replace(/<[^>]*>/g,'')==='أقل من 1%', x.run('lsPct()'));
  x.run("localStorage.setItem('zz','x'.repeat(1250000-2))");t('مليون وربع حرف = نص المساحة', x.run('lsPct()').replace(/<[^>]*>/g,'')==='50%', x.run('lsPct()'));
  x.run("localStorage.setItem('zz','x'.repeat(2100000))");t('84%: التنبيه في الدفترين', H('me').includes('المساحة على الموبايل قربت تخلص')&&H('office').includes('المساحة على الموبايل قربت تخلص')&&H('me').includes('84%')); }
done('b157');
})();
