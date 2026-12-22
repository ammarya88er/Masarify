// «الحاجات اللي بتقللها»: كل قايمة ليها «افتح / اقفل»، اللحوم المصنّعة في القواعد، والاختيار بينتقل مع توحيد الأسامي
const {boot,seed,t,done}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
// أسامي وأرقام من دماغي
const rc=(id,date,items)=>({id,book:'me',kind:'expense',amount:items.reduce((a,i)=>a+i.amount,0),cat:items[0].cat,account:'cash',date,note:'',items});
const J=(run,c)=>JSON.parse(run('JSON.stringify('+c+')'));
const n=v=>(v.match(/<span class="lvb">/g)||[]).length;
{ // --- القوايم
  const it=[];for(let i=1;i<=10;i++)it.push({name:'صنف رقم '+i,amount:10,cat:'drinks'});
  const {run,V}=boot(seed({txns:[rc('a','2026-09-03',it.concat([{name:'مشروب تجربة',amount:7,cat:'drinks'},{name:'خبز تجربة',amount:5,cat:'grocery'},{name:'شاي تجربة',amount:5,cat:'grocery'}]))]}));
  for(let i=1;i<=10;i++)run(`lvSuggest('صنف رقم ${i}','less')`);
  run("lvSuggest('مشروب تجربة','quit');app.lvSetItem('خبز تجربة','less');app.lvSetItem('شاي تجربة','none');app.goCut();");
  let s=strip(V());
  t('أول ما تفتح: «أبطّله» و«أقلله» مفتوحين (1 + 8 صفوف) وعليهم «اقفل»', n(V())===9&&/«أبطّله» · 1 وافق على الكل اقفل/.test(s)&&/«أقلله» · 10 وافق على الكل اقفل/.test(s), s.slice(s.indexOf('فيه'),s.indexOf('فيه')+200));
  t('«اخترتها» مقفولة وعليها «افتح»', /اخترتها · 1 افتح قلت عليها «لأ» · 1 افتح/.test(s)&&s.indexOf('خبز تجربة')<0&&s.indexOf('شاي تجربة')<0, s.slice(s.indexOf('اخترتها'),s.indexOf('اخترتها')+80));
  run("app.lvMore('on');");s=strip(V());
  t('«افتح» في «اخترتها»: ظهرت لوحدها، والتانية لسه مقفولة', s.indexOf('خبز تجربة')>-1&&s.indexOf('شاي تجربة')<0&&/اخترتها · 1 اقفل/.test(s));
  run("app.lvMore('on');");t('«اقفل»: اختفت', strip(V()).indexOf('خبز تجربة')<0);
  run("app.lvMore('less');");t('«كمان 2»: الـ10 كلهم، والزرار بقى «أول 8 بس»', n(V())===11&&strip(V()).indexOf('أول 8 بس')>-1);
  run("app.lvMore('xless');");s=strip(V());
  t('«اقفل» في «أقلله»: صفوفها اختفت والعدد و«وافق على الكل» باقيين، و«أبطّله» زي ما هي', n(V())===1&&/«أقلله» · 10 وافق على الكل افتح/.test(s)&&s.indexOf('أول 8 بس')<0);
  run("app.lvMore('xquit');");t('و«أبطّله» بتتقفل كمان', n(V())===0);
  run("app.go('home');app.go('settings');setsOpen={cutlv:1};render();");t('خرجت ورجعت: زي أول مرة', n(V())===9&&strip(V()).indexOf('خبز تجربة')<0);
}
{ // --- القواعد
  const {run}=boot(seed({}));const R=run('LV_RULES').split('\n');
  t('اللحوم المصنّعة «أبطّله»، والبسطرمة «أقلله»', /^- quit.*لانشون.*سوسيس.*تركي مدخن/.test(R[0])&&/^- less.*البسطرمة/.test(R[1])&&!/بسطرمة/.test(R[0])&&!/لانشون/.test(R[1]));
  t('نفس القواعد في قراءة الفاتورة', run('promptText()').indexOf(run('LV_RULES').trim().split('\n')[0])>-1);
}
{ // --- توحيد الأسامي
  const T=()=>[rc('a','2026-09-01',[{name:'مقرمش الوادي',amount:10,cat:'grocery'}]),rc('b','2026-09-02',[{name:'مقرمش الوادي',amount:10,cat:'grocery'}]),
    rc('c','2026-09-03',[{name:'مقرمش الوادي حار',amount:30,cat:'grocery'}])];
  const go=(o,to,tx)=>{const b=boot(seed({txns:tx||T()}));b.run(o+`;{const k=simGroups().findIndex(g=>g.list.some(x=>x.name==='مقرمش الوادي حار'));app.nameGroupPick(k,'${to}');${to==='__new__'?"app.nameGroupCustom(k,'اسم جديد خالص');":''}app.nameGroupMerge(k);}`);return b;};
  const less=run=>run("lvStats('2026-09-01','2026-09-30').less.amount"), quit=run=>run("lvStats('2026-09-01','2026-09-30').quit.amount");
  let {run}=go("app.lvSetItem('مقرمش الوادي حار','less')",'مقرمش الوادي');
  t('«أقلله» على القديم انتقل للجديد: 10 + 10 + 30 = 50، ومفيش مفتاح قديم', less(run)===50&&JSON.stringify(J(run,'D.cutPick'))===JSON.stringify({[run("lvKey('مقرمش الوادي')")]:'less'}), JSON.stringify(J(run,'D.cutPick')));
  run('app.undoLast();');t('«تراجع»: الاسم والاختيار رجعوا زي ما كانوا (30)', less(run)===30&&run("D.cutPick[lvKey('مقرمش الوادي حار')]")==='less'&&run("D.cutPick[lvKey('مقرمش الوادي')]")===undefined);
  ({run}=go("app.lvSetItem('مقرمش الوادي حار','quit');app.lvSetItem('مقرمش الوادي','none')",'مقرمش الوادي'));
  t('اختيارين مختلفين: الأقوى («أبطّله») كسب، 50', quit(run)===50);
  ({run}=go("app.lvSetItem('مقرمش الوادي','quit')",'__new__'));
  t('«اسم تاني» من عندك: الاختيار انتقل ليه', run("D.cutPick[lvKey('اسم جديد خالص')]")==='quit'&&quit(run)===50);
  ({run}=go("lvSuggest('مقرمش الوادي حار','less');lvSuggest('مقرمش الوادي','no');app.lvSetItem('مقرمش الوادي حار','quit')",'مقرمش الوادي'));
  t('اختيار على القديم واقتراح على الجديد: الاختيار كسب والاقتراح اتشال', quit(run)===50&&!J(run,'lvSugList()').length&&!Object.keys(J(run,'D.cutSug||{}')).length);
  ({run}=go("lvSuggest('مقرمش الوادي حار','less')",'مقرمش الوادي'));
  {const L=J(run,'lvSugList()');t('اقتراح على القديم: بقى على الجديد بـ3 مرات، ومفيش حاجة اتحسبت', L.length===1&&L[0].n==='مقرمش الوادي'&&L[0].s==='less'&&L[0].c===3&&less(run)===0&&!J(run,'lvPending(true)').length);}
  ({run}=go("lvSuggest('مقرمش الوادي حار','quit');lvSuggest('مقرمش الوادي','no');D.cutSug[lvKey('مقرمش الوادي حار')].old=1",'مقرمش الوادي'));
  t('اقتراحين: الأقوى («أبطّله») كسب ولسه «كانت على «أقلله»»', JSON.stringify(J(run,'D.cutSug'))===JSON.stringify({[run("lvKey('مقرمش الوادي')")]:{s:'quit',rv:1,old:1}}), JSON.stringify(J(run,'D.cutSug')));
  ({run}=go("D.cutSent={};D.cutSent[lvKey('مقرمش الوادي حار')]=1",'مقرمش الوادي'));
  t('القديم اتبعت والجديد لأ: الجديد لسه هيتبعت', J(run,'lvPending(true)').map(x=>x.n).join()==='مقرمش الوادي'&&!Object.keys(J(run,'D.cutSent')).length);
  ({run}=go("D.scanLearn={'مقرمش و حار':{n:'مقرمش الوادي حار',c:'grocery'},'تاني':{n:'مقرمش الوادي حار',c:'other'}};app.lvSetItem('مقرمش الوادي حار','less')",'مقرمش الوادي'));
  t('الفاتورة الجاية بنفس الكلام المطبوع بتاخد الاسم الجديد (والتصنيف التاني زي ما هو)', run("(()=>{const i=[{raw:'مقرمش و حار',name:'x',cat:'grocery'}];scanApplyLearn(i);return i[0].name;})()")==='مقرمش الوادي'&&run("D.scanLearn['تاني'].n")==='مقرمش الوادي حار');
  { // نسخة قديمة من جهاز تاني بعد التوحيد: الاسم القديم واختياره مايرجعوش
    const {run}=boot(seed({txns:T()}));
    const r=JSON.parse(run(`(()=>{app.lvSetItem('مقرمش الوادي حار','less');const base=JSON.parse(JSON.stringify(D)),remote=JSON.parse(JSON.stringify(D));
      const k=simGroups().findIndex(g=>g.list.some(x=>x.name==='مقرمش الوادي حار'));app.nameGroupPick(k,'مقرمش الوادي');app.nameGroupMerge(k);
      D=syncMerge(base,JSON.parse(JSON.stringify(D)),remote);normalizeData();return JSON.stringify([D.cutPick,lvStats('2026-09-01','2026-09-30').less.amount]);})()`));
    t('مزامنة مع نسخة قديمة: الاختيار على الاسم الجديد بس، 50', Object.keys(r[0]).length===1&&r[1]===50, JSON.stringify(r));
  }
  ({run}=go("D.cutQ={};D.cutQ[lvKey('مقرمش الوادي حار')]={n:'مقرمش الوادي حار',c:'grocery'}",'مقرمش الوادي'));
  t('القديم كان مستني يتبعت: الجديد بقى مكانه', JSON.stringify(J(run,'D.cutQ'))===JSON.stringify({[run("lvKey('مقرمش الوادي')")]:{n:'مقرمش الوادي',c:'grocery'}}), JSON.stringify(J(run,'D.cutQ')));
  ({run}=go("app.lvSetItem('مقرمش الوادي حار','less')",'مقرمش الوادي',T().concat([rc('c2','2026-09-03',[{name:'مقرمش الوادي حار',amount:6,cat:'grocery'}]),rc('d','2026-09-04',[{name:'مقرمش الوادي حار',amount:4,cat:'other'}])])));
  t('الاسم القديم لسه في تصنيف تاني: اختياره فضل عليه وعلى الجديد (56 + 4)', less(run)===60);
  ({run}=go("",'مقرمش الوادي'));t('من غير اختيارات: مفيش حاجة اتضافت', run("JSON.stringify([D.cutPick||{},D.cutSug||{},D.cutQ||{},D.cutSent||{}])")==='[{},{},{},{}]');
}
done();
