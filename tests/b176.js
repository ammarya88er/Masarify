// المزامنة: فتحت البرنامج قبل ما الدقيقة تخلص بيشوف الجديد لما تخلص، «المزامنة واقفة» لو مانجحتش من أكتر من يوم والمشكلة مش النت، والنسخة الاحتياطية مابتتطلبش والمزامنة شغالة
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), M=60000, D=864e5, KEY='masarify:v3';
const txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
/* GitHub مقلّد: fail = 'drop' (النت مقطوع) أو رقم الرفض */
class Srv{constructor(){this.f={};this.n=0;this.fail=null;}
  async fetch(u,o){o=o||{};const m=o.method||'GET',p=decodeURIComponent(String(u).replace('https://api.github.com',''));
    const R=(st,b)=>({ok:st>=200&&st<300,status:st,json:async()=>b,text:async()=>typeof b==='string'?b:JSON.stringify(b)});
    if(this.fail==='drop')throw new TypeError('Failed to fetch');if(this.fail)return R(this.fail,{});
    const mm=p.match(/contents\/(.+)$/);if(!mm)return R(404,{});const x=this.f[mm[1]];
    if(m==='PUT'){const b=JSON.parse(o.body);if(x?b.sha!==x.sha:b.sha)return R(409,{});const sha='s'+(++this.n);this.f[mm[1]]={sha,text:Buffer.from(b.content,'base64').toString()};return R(200,{content:{sha}});}
    if(!x)return R(404,{});if(o.headers&&/raw/.test(o.headers.Accept||''))return R(200,x.text);
    return R(200,{sha:x.sha,size:x.text.length,encoding:'base64',content:Buffer.from(x.text).toString('base64')});}}
function mk(srv,o,raw,now){if(raw)boot.raw=raw;const x=boot(raw?null:seed(o),now||NOW);x.doc.__f=(u,o)=>srv.fetch(u,o);
  x.run("globalThis.fetch=(u,o)=>document.__f(u,o);ghToken='t';ghRepo='u/r';autoHold=false;");
  /* لحد ما كل المزامنات اللي ورا بعض تخلص */
  x.sync=async()=>{await x.run('ghSync()');for(let k=0;k<50&&x.run('!!ghBusyP');k++)await x.run('ghBusyP');};x.al=b=>{x.run(`app.setBook('${b||'me'}');app.go('home');alertsOpen=true;render()`);return x.V().split('<div class="alert').slice(1).map(h=>txt('<i '+h));};
  x.stuck=b=>x.al(b).filter(a=>/المزامنة واقفة/.test(a));x.bk=b=>x.al(b).filter(a=>/^نسخة احتياطية|نسخة احتياطية (آخر|لسه)/.test(a));
  x.close=()=>{const s={};Object.keys(x.store).forEach(k=>s[k]=x.store[k]);return s;};return x;}
const block=async(n,f)=>{try{await f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,500),false);}};
(async()=>{
await block('الفتح قبل الدقيقة', ()=>{
  const x=boot(seed(),NOW);x.run("globalThis.__T={};globalThis.__i=0;setTimeout=(f,ms)=>{__T[++__i]={f,ms};return __i;};clearTimeout=i=>{delete __T[i];};globalThis.__n=0;ghSync=()=>{__n++;return Promise.resolve();};ghToken='t';ghRepo='o/r';ghLastPull=Date.now()");
  const T=x.run('__T'), n=()=>x.run('__n'), L=()=>Object.keys(T).filter(k=>T[k].ms>1000&&T[k].ms<=57000);
  x.setNow(NOW+2000);x.fire('focus',{},1);t('أول 3 ثواني (نفس الفتحة): ولا حاجة', n()===0&&!L().length, n()+' '+L().length);
  x.setNow(NOW+20000);x.fire('focus',{},1);t('بعد 20 ثانية: مستني الـ40 الباقيين', n()===0&&L().length===1&&T[L()[0]].ms===40000, L().map(k=>T[k].ms).join());
  x.setNow(NOW+30000);x.fire('focus',{},1);x.fire('visibilitychange');t('ورجعت تاني قبلها: لسه انتظار واحد', L().length===1, L().length);
  const k=L()[0], f=T[k].f;delete T[k];x.setNow(NOW+M);f();t('الدقيقة خلصت: شاف الجديد مرة', n()===1, n());
  x.setNow(NOW+M+20000);x.fire('focus',{},1);const j=L()[0], g=T[j].f;delete T[j];x.setNow(NOW+2*M);x.doc.hidden=true;g();t('والبرنامج في الخلفية: مابيحاولش', n()===1, n());x.doc.hidden=false;
  x.fire('focus',{},1);t('ولما يرجع: على طول', n()===2, n());
  x.setNow(NOW+2*M+10000);x.fire('focus',{},1);const q=L().length;x.setNow(NOW+4*M);x.fire('focus',{},1);t('لو شاف الجديد بحاجة تانية، الانتظار بيتلغي', q===1&&n()===3&&!L().length, q+' '+n()+' '+L().length);
});
await block('المزامنة واقفة', async()=>{
  const s=new Srv(), x=mk(s);await x.sync();t('شغالة: مفيش تنبيه', !x.stuck().length&&x.run('D.ghLastSync')===new Date(NOW).toISOString());
  x.setNow(NOW+2*D);s.fail='drop';await x.sync();t('النت مقطوع يومين: مفيش «واقفة»', !x.stuck().length&&/نت/.test(x.run('ghState.msg')), x.run('ghState.msg'));
  x.setNow(NOW+D-M);s.fail=401;await x.sync();t('المفتاح اترفض ولسه ماعدّاش يوم: مفيش تنبيه', !x.stuck().length&&!!x.run('ghState.msg'));
  x.setNow(NOW+D+M);const a=x.stuck();t('عدّى يوم: «المزامنة واقفة» بآخر مرة نجحت', a.length===1&&/آخر مزامنة إمبارح — اللي بتسجله متخزن على الجهاز ده بس ظبّط(?!ها)/.test(a[0]), a.join());
  t('وفي المكتب كمان', x.stuck('office').length===1);
  s.fail='drop';await x.sync();t('والنت قطع بعد الرفض: لسه ظاهر', x.stuck().length===1);
  const y=mk(s,null,x.close(),NOW+3*D);t('قفلت البرنامج وفتحته: لسه ظاهر من غير ما يستنى محاولة', y.stuck().length===1&&/آخر مزامنة/.test(y.stuck()[0]), y.stuck().join());
  y.run('app.goSync()');t('«ظبّط» بتفتح صفحة المزامنة', y.run("setPg")==='data'&&/المزامنة التلقائية/.test(y.V()), y.run('setPg'));
  y.run("app.openSet('')");t('والقايمة مكتوب فيها «المزامنة واقفة»', /المزامنة والنسخة الاحتياطية<[\s\S]{0,300}المزامنة واقفة/.test(y.V()));
  s.fail=null;await y.sync();t('نجحت: راح', !y.stuck().length&&!y.run('lsGet(BADKEY)'));
  y.setNow(NOW+6*D);t('وبعد 3 أيام من غير ما يفتحه: مش واقفة', !y.stuck().length);
  await y.sync();y.setNow(NOW+9*D);s.fail=500;await y.sync();await y.sync();t('عطل عند GitHub وآخر نجاح من 3 أيام: ظاهر', y.stuck().length===1);
  y.run("ghToken='';ghRepo='';");t('المزامنة اتفصلت: مفيش تنبيه', !y.stuck().length);
  y.run("ghToken='t';ghRepo='u/other';");t('ربطت مكان تاني: رفض القديم مش محسوب عليه', !y.stuck().length);
});
await block('عمرها ما نجحت', async()=>{
  const s=new Srv(), x=mk(s);s.fail=403;await x.sync();const a=x.stuck();t('من غير تاريخ', a.length===1&&!/آخر مزامنة/.test(a[0])&&/اللي بتسجله متخزن على الجهاز ده بس/.test(a[0]), a.join());
  const y=mk(s);s.fail=null;s.f['data/masarify-data.json']={sha:'z',text:'مش بيانات'};await y.sync();t('الملف اللي على GitHub بايظ: محسوب مشكلة', y.stuck().length===1, y.run('ghState.msg'));
});
await block('النسخة الاحتياطية', async()=>{
  const s=new Srv(), x=mk(s,{lastBackup:'2026-07-01'});x.run("ghToken='';ghRepo=''");t('من غير مزامنة وآخر نسخة من شهرين: بيفكّره', x.bk().length===1);
  x.run("ghToken='t';ghRepo='u/r'");t('مربوطة ولسه مانجحتش: بيفكّره', x.bk().length===1);
  await x.sync();t('المزامنة نجحت: مابيفكّرش', !x.bk().length);
  x.setNow(NOW+7*D-M);t('لحد قبل الأسبوع: لأ', !x.bk().length);x.setNow(NOW+7*D+M);t('عدّى أسبوع من غير مزامنة: بيفكّره', x.bk().length===1);
  const z=mk(s,{lastBackup:'2026-09-20'});z.run("ghToken='';ghRepo=''");t('آخر نسخة من 5 أيام: لأ زي الأول', !z.bk().length);
});
await block('نفس التدبير اتأكد على جهازين من غير نت', ()=>{
  const J=JSON.stringify, sub={id:'s',name:'موقع',amount:200,cur:'EGP',cycle:'monthly',next:'2026-09-24',account:'card',cat:'subs',arr:true,payments:[],dues:[]};
  const x=boot(seed({subs:[sub]}),NOW);x.run("app.setBook('me');app.subCharged('s');app.setPaySubDate('2026-09-24');app.confirmPaySub('s');app.go('add');app.setKind('expense');app.setAccount('card');app.setCat('other');app.dset('amount','1000');app.dset('note','كرسي');app.setExtra(true);draft.arr=true;app.saveEntry()");
  const base=x.run('JSON.stringify(D)'), two=[1,2].map(()=>{const z=boot(JSON.parse(base),NOW), e=JSON.parse(z.run('JSON.stringify((D.arrPend||[]).find(x=>!x.fee)||null)'));
    z.run("app.startFeeFix('s|'+D.subs[0].payments[0].t)");z.doc.getElementById('feein').value='6';z.run("app.confirmFee('s|'+D.subs[0].payments[0].t)");
    if(e){z.run(`app.startFeeFix('arr|${e.id}')`);z.doc.getElementById('feein').value='30';z.run(`app.confirmArr('${e.id}')`);}return z.run('JSON.stringify(D)');});
  const m=x.run(`JSON.stringify(syncMerge(${base},${two[0]},${two[1]}).txns.filter(t=>t.arrFee).map(t=>t.amount).sort())`);
  t('تدبير الاشتراك 6 مرة وتدبير المصروف 30 مرة', m===J([30,6]), m);
});
done();})();
