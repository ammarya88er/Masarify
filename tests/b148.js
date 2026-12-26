// المراجعة الشاملة: على المدى الطويل — النت الضعيف، والمساحة لما تخلص، وتنضيف الأسامي المحفوظ
const fs=require('fs'),path=require('path'),vm=require('vm');
const {boot,seed,t,done}=require('./harness');
const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
/* sw بشبكة وكاش وهميين. net: دالة بترجّع وعد */
function mkSw(net,has){
  const H={},cache={'./index.html':has?{ok:true,body:'قديم'}:undefined};let fire=null;
  const ctx=vm.createContext({URL,Promise,self:{addEventListener:(k,f)=>{H[k]=f;},location:{origin:'https://x.test'},skipWaiting(){},clients:{claim(){}}},
    caches:{open:()=>Promise.resolve({put:(k,v)=>{cache[k]=v;return Promise.resolve();},addAll:()=>Promise.resolve()}),match:k=>Promise.resolve(cache[k]),keys:()=>Promise.resolve([]),delete(){}},
    fetch:net,setTimeout:(f,ms)=>{fire=f;ctx.ms=ms;return 1;}});
  vm.runInContext(sw,ctx);
  let resp=null,wait=null;
  H.fetch({request:{method:'GET',url:'https://x.test/',mode:'navigate'},respondWith:p=>{resp=p;},waitUntil:p=>{wait=p;}});
  return {resp,wait,cache,slow:()=>fire(),ctx};
}
const page=b=>({ok:true,body:b,clone(){return {ok:true,body:b};}});
(async()=>{
  { const x=mkSw(()=>Promise.resolve(page('جديد')),true);
    t('نت كويس: الجديدة بتفتح', (await x.resp).body==='جديد');await x.wait;t('وبتتحفظ', x.cache['./index.html'].body==='جديد'); }
  { let ok;const x=mkSw(()=>new Promise(r=>{ok=r;}),true);x.slow();
    t('النت مابيردش: المحفوظة بتفتح بعد 4 ثواني', (await x.resp).body==='قديم'&&x.ctx.ms===4000);
    ok(page('جديد'));await x.wait;t('والجديدة بتتحفظ لما توصل', x.cache['./index.html'].body==='جديد'); }
  { const x=mkSw(()=>Promise.reject(new Error('off')),true);t('مفيش نت: المحفوظة', (await x.resp).body==='قديم'); }
  { let ok;const x=mkSw(()=>new Promise(r=>{ok=r;}),false);x.slow();setImmediate(()=>ok(page('جديد')));
    t('نت ضعيف ومفيش محفوظة: بيستنى النت', (await x.resp).body==='جديد'); }
  { const x=mkSw(()=>Promise.resolve({ok:false,body:'500'}),true);await x.resp;await x.wait;t('صفحة غلط مابتتحفظش', x.cache['./index.html'].body==='قديم'); }

  { // المساحة خلصت: رسالة تقول إيه اللي حصل، والحركة لسه موجودة قدامه
    let msg='';boot.lsHook=(ls)=>{const s=ls.setItem;ls.setItem=(k,v)=>{if(ls.full){const e=new Error('x');e.name='QuotaExceededError';throw e;}s(k,v);};globalThis.__ls=ls;};
    const {run}=boot(seed());run("globalThis.alert=m=>{globalThis.__m=m;};");__ls.full=true;
    run("app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('other');app.dset('amount','40');app.saveEntry();");
    msg=run('globalThis.__m||""');
    t('المساحة خلصت: الرسالة بتقول كده ومن غير مزامنة بتقول نزّل نسخة', /المساحة/.test(msg)&&/نزّل نسخة/.test(msg)&&!/تصفح خاص/.test(msg), msg);
    t('والحركة لسه قدامه', run("D.txns.some(t=>t.amount===40)")===true);
    t('غلطة تانية: رسالة التصفح الخاص زي ما هي', /تصفح خاص/.test(run("saveErrTxt(new Error('x'))")));
  }
  { // النتيجة المحفوظة للأسامي = المحسوبة من الأول، وبتتغير لما الاسم يتغير
    const {run}=boot(seed());
    t('الأسامي: نفس النتيجة كل مرة', run("cleanNm(' لبن   ٢ لتر ')+'|'+cleanNm(' لبن   ٢ لتر ')+'|'+lvName('جبنة 500 جرام')+'|'+lvName('جبنة 1 كيلو')+'|'+normTxt('أحمد')+'|'+normTxt(null)+'|'+cleanNm(undefined)")==='لبن 2 لتر|لبن 2 لتر|جبنة|جبنة|احمد||');
    run("for(let i=0;i<12000;i++)normTxt('ص'+i);");
    t('وبعد أسامي كتير لسه مظبوطة', run("normTxt('أحمد')+normTxt('ص11999')")==='احمدص11999');
  }
  { // الأماكن اللي شبه بعض: القايمة المحفوظة بتتحدث بعد أي تسجيل وبعد «سيبهم مختلفين»
    const S=seed();const x=(id,p)=>({id,book:'me',kind:'expense',amount:10,date:'2026-09-10',account:'cash',cat:'other',place:p});
    S.txns=[x('p1','سوق النور'),x('p2','سوق النور')];const {run}=boot(S);
    t('مكان واحد: مفيش اقتراح', run('placeGroups().length')===0);
    run("app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('other');app.dset('place','النور');app.dset('amount','5');app.saveEntry();");
    t('مكان شبهه اتسجل: الاقتراح ظهر', run('placeGroups().length')===1, run('JSON.stringify(D.txns.map(t=>t.place))'));
    t('ونفس القايمة من غير حساب تاني', run('placeGroups()===placeGroups()')===true);
    run("app.placeGroupNo(placeGroups()[0].key)");
    t('«سيبهم مختلفين»: الاقتراح راح', run('placeGroups().length')===0);
  }
  const html=fs.readFileSync(process.env.MASARIFY_HTML||path.join(__dirname,'../index.html'),'utf8');
  t('مفيش اسم شركة محمول ثابت في كلام الباقات', !/أنا فودافون|رسالة فودافون/.test(html));
  done();
})();
