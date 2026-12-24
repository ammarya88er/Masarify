// وقت المزامنة: بترفع أول ما البرنامج يروح ورا أو يتقفل، وبتشوف الجديد وهو مفتوح قدامك ولما النت يرجع
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12);
function mk(on){const x=boot(seed(),NOW);
  x.run("globalThis.__T={};globalThis.__i=0;setTimeout=(f,ms)=>{__T[++__i]={f,ms};return __i;};clearTimeout=i=>{delete __T[i];};");const T=x.T=x.run('__T');
  x.run("ghSync=()=>{globalThis.__n=(globalThis.__n||0)+1;return Promise.resolve();};globalThis.__n=0;"+(on?"ghToken='t';ghRepo='o/r';":''));
  x.n=()=>x.run('globalThis.__n');x.hide=h=>{x.doc.hidden=h;x.fire('visibilitychange');};
  x.exp=()=>x.run("D.txns.unshift({id:uid(),book:'me',kind:'expense',amount:50,cat:'food',account:'cash',date:today(),note:'حاجة'});save();");
  x.push=()=>Object.keys(T).filter(k=>T[k].ms===1000);return x;}
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,400),false);}};
block('الرفع', ()=>{
  const x=mk(1);x.exp();t('بعد الحفظ: بيستنى ثانية', x.n()===0&&x.push().length===1, x.n()+' '+x.push().length);
  x.hide(true);t('البرنامج راح ورا: بيرفع على طول', x.n()===1&&x.push().length===0, x.n());
  x.fire('pagehide',{},1);t('والقفل بعدها مابيرفعش تاني', x.n()===1, x.n());
  const y=mk(1);y.exp();y.fire('pagehide',{},1);t('القفل على طول: بيرفع', y.n()===1, y.n());
  const z=mk(1);z.hide(true);t('مفيش حاجة مستنية: مابيرفعش', z.n()===0, z.n());
  const w=mk(1);w.exp();const k=w.push()[0];w.T[k].f();delete w.T[k];t('العدّاد خلص: رفع مرة', w.n()===1);w.hide(true);t('والخروج بعدها مابيكررش', w.n()===1, w.n());
  const v=mk(0);v.exp();v.hide(true);t('المزامنة مش متربطة: ولا حاجة', v.n()===0, v.n());
});
block('الجديد من جهاز تاني', ()=>{
  const x=mk(1);x.run('ghLastPull=Date.now()');x.fire('focus',{},1);t('لسه شايف من أقل من دقيقة: مابيكررش', x.n()===0, x.n());
  x.setNow(NOW+GH(5));x.run('ghTick()');t('كل 5 دقايق وهو مفتوح: بيشوف الجديد', x.n()===1, x.n());
  x.setNow(NOW+GH(10));x.doc.hidden=true;x.run('ghTick()');t('وهو في الخلفية: لأ', x.n()===1, x.n());x.doc.hidden=false;
  x.fire('focus',{},1);t('رجعت للشباك: بيشوف الجديد', x.n()===2, x.n());
  x.fire('online',{},1);t('النت رجع: بيحاول على طول', x.n()===3, x.n());
  x.setNow(NOW+GH(20));x.run('navigator.onLine=false;ghTick()');t('مفيش نت: مابيحاولش', x.n()===3, x.n());
});
function GH(m){return m*60000;}
done();
