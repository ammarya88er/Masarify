// الدفعة 2 (20 ديسمبر): «اللي بتقلله وتبطّله» من غير الذكاء الاصطناعي —
// البرنامج مابيختارش لوحده: الاقتراحات بتستنى في قايمة لحد ما تختار، «أقلله» القديم رجع اقتراحات (ومايرجعش اختيار من المزامنة)،
// «لأ» مكان «ولا حاجة»، تلات مجموعات بـ«وافق على الكل»، صفين للتصنيف كله، تنبيه «اقتراحات مستنية رأيك»، وصف الرئيسية بعد أول اختيار
const {boot,seed,t,done}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const ex=(id,date,amount,o)=>Object.assign({id,book:'me',kind:'expense',amount,account:'cash',date,note:'',cat:'other'},o||{});
// أسامي من دماغي
const T=[
  ex('a1','2026-09-03',40,{cat:'drinks',items:[{name:'مشروب أزرق',amount:40,cat:'drinks'}]}),
  ex('a2','2026-09-10',40,{cat:'drinks',items:[{name:'مشروب أزرق',amount:40,cat:'drinks'}]}),
  ex('a3','2026-09-12',30,{cat:'drinks',items:[{name:'مشروب أحمر',amount:30,cat:'drinks'}]}),
  ex('s1','2026-09-05',25,{cat:'snacks',items:[{name:'مقرمشات',amount:25,cat:'snacks'}]}),
  ex('s2','2026-09-15',35,{cat:'snacks',items:[{name:'كيكة صغيرة',amount:35,cat:'snacks'}]}),
  ex('e1','2026-09-08',120,{cat:'eatout',note:'عشا بره'}),
  ex('g1','2026-09-09',80,{cat:'grocery',items:[{name:'رز',amount:80,cat:'grocery'}]})];
const S=o=>seed(Object.assign({txns:T.map(x=>JSON.parse(JSON.stringify(x)))},o||{}));
const K=(run,n)=>run(`lvKey(${JSON.stringify(n)})`);

{ // --- «أقلله» القديم بيرجع اقتراح، و«أبطّله / لأ» بيفضلوا اختيارك
  const {run}=boot(S({cutItem:{'مشروب أزرق':'less','مقرمشات':'quit','رز':'none'}}));
  t('«أقلله» القديم: اقتراح مستني رأيك ومكتوب عليه إنه كان على «أقلله»', run("JSON.stringify(D.cutSug[lvKey('مشروب أزرق')])")==='{"s":"less","old":1}'&&run("(D.cutPick||{})[lvKey('مشروب أزرق')]")===undefined);
  t('«أبطّله» و«لأ» فضلوا اختيارك', run("D.cutPick[lvKey('مقرمشات')]")==='quit'&&run("D.cutPick[lvKey('رز')]")==='none');
  t('D.cutItem اتشال', run("D.cutItem")===undefined);
  t('«أقلله» مابقاش بيتحسب', run("lvStats('2026-09-01','2026-09-30').less.amount")===0&&run("lvHasLess()")===false);
  t('«أبطّله» لسه بيتحسب: 25', run("lvStats('2026-09-01','2026-09-30').quit.amount")===25);
  // اخترت «أقلله» بنفسك، وبعدين نسخة قديمة رجّعت D.cutItem في المزامنة
  run("app.lvSetItem('مشروب أزرق','less');");
  t('اختيارك شال الاقتراح', run("D.cutPick[lvKey('مشروب أزرق')]")==='less'&&run("D.cutSug[lvKey('مشروب أزرق')]")===undefined);
  t('وبقى بيتحسب: 80', run("lvStats('2026-09-01','2026-09-30').less.amount")===80);
  run("D.cutItem={'مشروب أزرق':'less','مشروب أحمر':'less','رز':'quit'};normalizeData();");
  t('نسخة قديمة رجعت: اختياراتك زي ما هي', run("D.cutPick[lvKey('مشروب أزرق')]")==='less'&&run("D.cutPick[lvKey('رز')]")==='none'&&run("D.cutSug[lvKey('مشروب أزرق')]")===undefined);
  t('والجديد فيها رجع اقتراح بس', run("D.cutSug[lvKey('مشروب أحمر')].s")==='less'&&run("(D.cutPick||{})[lvKey('مشروب أحمر')]")===undefined&&run("D.cutItem")===undefined);
}
{ // --- المزامنة بثلاث نسخ: الجهاز اللي عليه البرنامج القديم ضاف «أقلله» جديد (لوحده) و«أبطّله» (بإيده) بعد الأساس
  const {run}=boot(S());
  const r=JSON.parse(run(`(function(){const kx=lvKey('مشروب أزرق'),ky=lvKey('مشروب أحمر'),kz=lvKey('رز');
    const base=JSON.parse(JSON.stringify(D));base.cutItem={[kx]:'less'};delete base.cutPick;delete base.cutSug;
    const remote=JSON.parse(JSON.stringify(base));remote.cutItem={[kx]:'less',[ky]:'less',[kz]:'quit'};remote._sv=3;
    const local=JSON.parse(JSON.stringify(base));delete local.cutItem;local.cutSug={[kx]:{s:'less',old:1}};local.cutPick={};local._sv=2;
    D=syncMerge(base,local,remote);normalizeData();
    return JSON.stringify({ci:D.cutItem===undefined,x:D.cutSug[kx],y:D.cutSug[ky],z:D.cutPick[kz],px:D.cutPick[kx],py:D.cutPick[ky]});})()`));
  t('الدمج ثم الفتح: cutItem اتشال، والجديد «أقلله» بقى اقتراح مش اختيار', r.ci&&r.x&&r.x.s==='less'&&r.y&&r.y.s==='less'&&r.px===undefined&&r.py===undefined, JSON.stringify(r));
  t('و«أبطّله» اللي اختاره بإيده على الجهاز التاني فضل اختياره', r.z==='quit', JSON.stringify(r));
}
{ // --- مسح تصنيف عليه اختيار: الاختيار بيتشال معاه
  const {run,V}=boot(S());
  run("app.lvSetCat('snacks','quit');app.go('home');render();");t('قبل المسح: الصف في الرئيسية', /كل «سناكس وحلويات» بقالك/.test(strip(V())));
  run("app.delCat('snacks');app.go('home');render();");const s=strip(V());
  t('بعد المسح: الاختيار اتشال ومفيش «كل «حاجات تانية»»', run("(D.cutPickCat||{}).snacks")===undefined&&s.indexOf('كل «حاجات تانية»')<0&&!run("lvOn()"));
  run("D.cutPickCat={snacks:'quit'};app.goCut();");t('ولو نسخة قديمة رجّعته: مابيظهرش', strip(V()).indexOf('كل «حاجات تانية»')<0&&!run("lvOn()"));
}
{ // --- القايمة في الإعدادات
  const {run,V}=boot(S({cutSug:{}}));
  ['مشروب أزرق','مشروب أحمر','مقرمشات','رز'].forEach(n=>run(`lvSuggest(${JSON.stringify(n)},'less')`));
  run("D.cutSug[lvKey('رز')].s='no';D.cutSug[lvKey('مشروب أحمر')].s='quit';");
  const L=JSON.parse(run("JSON.stringify(lvSugList())"));
  t('صفوف التصنيف كله الأول: «كل «أكل من بره»» أقلله و«كل «سناكس وحلويات»» أبطّله', L[0].cat&&L[1].cat&&L.some(r=>r.n==='كل «سناكس وحلويات»'&&r.s==='quit'&&r.c===2)&&L.some(r=>r.n==='كل «أكل من بره»'&&r.s==='less'&&r.c===1), JSON.stringify(L));
  t('صنف تصنيفه ليه صف مابيظهرش لوحده (مقرمشات)', !L.some(r=>r.n==='مقرمشات'));
  t('الأصناف: مشروب أزرق مرتين', L.some(r=>r.n==='مشروب أزرق'&&r.c===2&&r.s==='less'));
  run("app.go('settings');");let s=strip(V());
  t('عنوان القسم: 5 مستنية رأيك', /اللي بتقلله وتبطّله 5 مستنية رأيك/.test(s), s.slice(s.indexOf('اللي بتقلله وتبطّله'),s.indexOf('اللي بتقلله وتبطّله')+60));
  run("app.goCut();");const v=V();s=strip(v);
  const iQ=s.indexOf('البرنامج بيقترح «أبطّله»'), iL=s.indexOf('البرنامج بيقترح «أقلله»'), iN=s.indexOf('البرنامج بيقترح «لأ»'), iP=s.indexOf('اخترتها');
  t('المجموعات: أبطّله ثم أقلله ثم لأ ثم اخترتها', iQ>-1&&iQ<iL&&iL<iN&&iN<iP, [iQ,iL,iN,iP].join());
  t('كل صف بـ«أقلله / أبطّله / لأ» ومفيش حاجة مختارة', (v.match(/<span class="lvb">/g)||[]).length===4&&v.indexOf('<span class="lvb"><button class="chip sm on"')<0);
  t('«لأ» مقفولة: رز مش ظاهر لحد «افتح»', s.indexOf(' رز ')<0&&/البرنامج بيقترح «لأ» · 1 وافق على الكل افتح/.test(s));
  run("app.lvMore('no');");t('«افتح»: رز ظاهر', strip(V()).indexOf(' رز ')>-1);
  t('مفيش «ولا حاجة» في أي حتة', V().indexOf('ولا حاجة')<0);
  // اختار
  run("app.lvSetCat('snacks','quit');");
  t('«كل «سناكس وحلويات»» أبطّله: الكيكة والمقرمشات بقوا بيتحسبوا', run("lvStats('2026-09-01','2026-09-30').quit.amount")===60);
  run("app.lvSetItem('كيكة صغيرة','none');");
  t('اختيار الصنف بيكسب على تصنيفه: الكيكة «لأ»', run("lvStats('2026-09-01','2026-09-30').quit.amount")===25);
  run("app.lvSetCat('snacks','none');");
  t('التصنيف «لأ»: المقرمشات (اقتراحها) رجعت تظهر لوحدها', JSON.parse(run("JSON.stringify(lvSugList())")).some(r=>r.n==='مقرمشات'&&r.item));
  // وافق على الكل
  const n0=JSON.parse(run("JSON.stringify(lvSugList().filter(r=>r.s==='less'))")).length;
  run("app.lvAcceptAll('less');");
  t('«وافق على الكل» في «أقلله»: كلهم بقوا «أقلله»', n0===3&&run("D.cutPickCat.eatout")==='less'&&run("D.cutPick[lvKey('مشروب أزرق')]")==='less'&&run("D.cutPick[lvKey('مقرمشات')]")==='less'&&!JSON.parse(run("JSON.stringify(lvSugList())")).some(r=>r.s==='less'), n0);
  t('أقلله دلوقتي: مشروب أزرق 80 + مقرمشات 25 + عشا بره 120 = 225', run("lvStats('2026-09-01','2026-09-30').less.amount")===225);
  run("app.undoLast();");
  t('«تراجع» رجّعهم اقتراحات', run("(D.cutPickCat||{}).eatout")===undefined&&run("(D.cutPick||{})[lvKey('مشروب أزرق')]")===undefined&&JSON.parse(run("JSON.stringify(lvSugList())")).filter(r=>r.s==='less').length===3);
  run("app.lvAcceptAll('no');");t('«وافق على الكل» في «لأ»: رز «لأ»', run("D.cutPick[lvKey('رز')]")==='none');
  run("app.goCut();");s=strip(V());
  t('«اخترتها · 0»: مشروب أحمر لسه اقتراح «أبطّله»', /اخترتها · 0 لسه ماختارتش حاجة/.test(s)&&/البرنامج بيقترح «أبطّله» · 1/.test(s), s.slice(s.indexOf('فيه')));
  t('«قلت عليها «لأ»» مقفولة بعددها', /قلت عليها «لأ» · 3/.test(s), s.slice(s.indexOf('اخترتها')));
}
{ // --- أكتر من 8: «كمان N»
  const tx=[];for(let i=1;i<=11;i++)tx.push(ex('m'+i,'2026-09-0'+(1+i%8),10,{cat:'drinks',items:[{name:'صنف رقم '+i,amount:10,cat:'drinks'}]}));
  const {run,V}=boot(seed({txns:tx}));for(let i=1;i<=11;i++)run(`lvSuggest('صنف رقم ${i}','less')`);
  run("app.goCut();");let v=V();
  t('8 صفوف و«شوف الباقي (3)»', (v.match(/<span class="lvb">/g)||[]).length===8&&strip(v).indexOf('شوف الباقي (3)')>-1);
  run("app.lvMore('less');");t('«كمان»: الـ11 كلهم', (V().match(/<span class="lvb">/g)||[]).length===11);
  run("app.go('home');app.goCut();");t('رجعت للقايمة: مقفولة تاني على 8', (V().match(/<span class="lvb">/g)||[]).length===8);
  run("app.lvMore('less');app.go('home');render();app.go('settings');app.openSet('cutlv');");t('رجعت من الترس (مش «راجعها»): مقفولة برضو على 8', (V().match(/<span class="lvb">/g)||[]).length===8);
}
{ // --- التنبيه وصف الرئيسية
  const {run,V}=boot(S({cutSug:{}}));run("lvSuggest('مشروب أزرق','less');");
  run("app.go('home');alertsOpen=true;render();");let s=strip(V());
  t('تنبيه «اقتراحات مستنية رأيك» بالعدد: 3 حاجات', /اقتراحات مستنية رأيك 3 حاجات — أقلله، أبطّله، ولا لأ؟ راجعها/.test(s), s.slice(s.indexOf('محتاج انتباهك'),s.indexOf('محتاج انتباهك')+400));
  t('صف «اللي بتقلله وتبطّله» مستخبي لحد أول اختيار', V().indexOf('class="crow" onclick="app.goCut()"')<0&&s.indexOf('أقلله · ')<0);
  run("app.goCut();");t('«راجعها» بتفتح القايمة في الإعدادات', run("tab")==='settings'&&run("setPg")==='cutlv'&&V().indexOf('class="lvs"')>-1);
  run("app.lvSetCat('snacks','quit');app.go('home');render();");s=strip(V());
  t('بعد أول اختيار: «كل «سناكس وحلويات»» ظهر في «الشهر ده» بأيامه (آخر مرة 15 سبتمبر)', /كل «سناكس وحلويات» بقالك 10 أيام من غيره/.test(s)&&V().indexOf('class="crow" onclick="app.goCut()"')>-1, s.slice(s.indexOf('آخر حاجات')-300,s.indexOf('آخر حاجات')));
  run("app.lvAcceptAll('less');app.go('home');alertsOpen=true;render();");
  t('مفيش اقتراحات: التنبيه اختفى', strip(V()).indexOf('اقتراحات مستنية رأيك')<0);
  run("app.setBook('office');app.go('home');alertsOpen=true;render();");t('المكتب: مفيش التنبيه ولا القايمة', V().indexOf('اقتراحات مستنية رأيك')<0);
}
{ // --- السجل والتسجيل: «لأ» مكان «ولا حاجة»، والاقتراح بييجي من قراءة الفاتورة مش اختيار
  const {run,V}=boot(S());
  run("app.go('log');lvItem='a1:0';openTxn='a1';render();");let v=V();
  t('السجل: «أقلله / أبطّله / لأ» على الصنف', />لأ<\/button>/.test(v)&&v.indexOf('ولا حاجة')<0);
  run("app.lvSetItem('مشروب أزرق','none');app.go('log');lvItem='a1:0';openTxn='a1';render();");
  t('«لأ» مختارة', V().indexOf(`<button class="chip sm on" onclick="app.shutRow('');((v)=>app.lvSetItem('مشروب أزرق',v))('none')">لأ</button>`)>-1);
  run("app.go('add');app.setKind('expense');app.setCat('snacks');app.dset('note','بسكوت');app.lvEntryToggle();render();");
  t('التسجيل: «لأ» في الاختيارات', /app\.lvEntrySet\('none'\)">لأ</.test(V()));
  run("app.lvSetCat('snacks','quit');render();");t('التسجيل: التصنيف كله على «أبطّله» بيتقال جنب الاختيارات', strip(V()).indexOf('«كل «سناكس وحلويات»» على «أبطّله». اختار للصنف ده لوحده لو عايز')>-1);
  run("scan={stage:'review',items:[{name:'شيبس جديد',amount:15,cat:'snacks',cs:'less'}],merchant:'م',date:'2026-09-20',account:'cash',err:''};app.saveReceipt();");
  t('قراءة الفاتورة: «مش صحي» بقى اقتراح، مش اختيار', run("D.cutSug[lvKey('شيبس جديد')].s")==='less'&&run("(D.cutPick||{})[lvKey('شيبس جديد')]")===undefined);
}
done();
