// الدفعة 3 (20 ديسمبر): «الحاجات اللي بتقللها» بالذكاء الاصطناعي —
// القواعد الجديدة (أبطّله / أقلله / لأ)، «اقترح» على دفعات صغيرة وبيعيد لوحده ويكمّل من مكان ما وقف ومايبعتش حاجة مرتين،
// التسجيل بإيدك بيتحسب والاسم بيتبعت لوحده بعد الحفظ (من غير نت بيستنى)، أصناف الفاتورة من القراءة،
// الصنف بيتعرف من غير الحجم، ومراجعة اللي كانت على «أقلله» بالقواعد الجديدة
const {boot,seed,t,done}=require('./harness');
const tick=()=>new Promise(r=>setImmediate(r));
const ticks=async n=>{for(let i=0;i<(n||40);i++)await tick();};
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const ex=(id,date,amount,o)=>Object.assign({id,book:'me',kind:'expense',amount,account:'cash',date,note:'',cat:'other'},o||{});
// أسامي وأرقام من دماغي
const T=[
  ex('a1','2026-09-03',40,{cat:'stimulants',items:[{name:'مشروب طاقة أزرق 250 مل',amount:40,cat:'stimulants'}]}),
  ex('a2','2026-09-10',60,{cat:'stimulants',items:[{name:'مشروب طاقة أزرق 500 مل',amount:60,cat:'stimulants'}]}),
  ex('a3','2026-09-11',90,{cat:'dairy',items:[{name:'جبنة بيضا 500 جرام',amount:70,cat:'dairy'},{name:'رسوم خدمة',amount:20,cat:'fees'}]}),
  ex('a4','2026-09-12',50,{cat:'snacks',items:[{name:'رقائق مملحة',amount:30,cat:'snacks'},{name:'حلاوة لحد تاني',amount:20,cat:'snacks',who:'س'}]}),
  ex('m1','2026-09-13',120,{cat:'eatout',note:'عشا بره'}),
  ex('m2','2026-09-14',5,{cat:'fees',note:'رسوم تحويل'}),
  ex('o1','2026-09-14',30,{book:'office',cat:'',ocat:'c1',note:'قهوة مكتب'})];
const S=o=>seed(Object.assign({txns:T.map(x=>JSON.parse(JSON.stringify(x)))},o||{}));
const K=(run,n)=>run(`lvKey(${JSON.stringify(n)})`);
const J=(run,c)=>JSON.parse(run('JSON.stringify('+c+')'));
/* الذكاء الاصطناعي من دماغنا: بيرد على كل اسم بقاعدة بسيطة، وبيسجّل كل طلب */
const ai=(run,o)=>run(`globalThis.__req=[];globalThis.__fail=${JSON.stringify((o&&o.fail)||[])};globalThis.__skip=${JSON.stringify((o&&o.skip)||'')};
  lvWait=()=>Promise.resolve();
  aiCall=async(content)=>{const tx=content[0].text;__req.push(tx);
    if(__fail.indexOf(__req.length)>-1){const e=new Error('net');e.code='net';throw e;}
    const out={};[...tx.matchAll(/^(\\d+)\\. ([^—\\n]+?)(?: — .*)?$/gm)].forEach(m=>{const n=m[2];if(__skip&&n.indexOf(__skip)>-1)return;
      out[m[1]]=/طاقة|رقائق/.test(n)?'quit':/حلو|بره|مقلي|صنف [0-9]*[05]$/.test(n)?'less':'no';});
    return out;};
  localStorage.setItem(AKEY,'sk-ant-test');`);
const sent=run=>J(run,"__req").flatMap(tx=>[...tx.matchAll(/^\d+\. ([^—\n]+?)(?: — .*)?$/gm)].map(m=>m[1]));

(async()=>{
{ // --- الصنف من غير الحجم
  const {run}=boot(S());
  t('«… 250 مل» و«… 500 مل» نفس الصنف', K(run,'مشروب طاقة أزرق 250 مل')===K(run,'مشروب طاقة أزرق 500 مل')&&K(run,'مشروب طاقة أزرق 500 مل')===K(run,'مشروب طاقة ازرق'));
  t('أحجام تانية: كيلو، جرام، لتر، قطع، بيضات، Oz، نص كيلو', ['تفاح 2 كيلو','أرز 1.5 كيلو','عيش 5 قطع','بيض بلدي 10 بيضات','برجر 6 Oz','لبن 1 لتر','بن نص كيلو'].map(n=>run(`lvName(${JSON.stringify(n)})`)).join('|')==='تفاح|أرز|عيش|بيض بلدي|برجر|لبن|بن');
  t('الرقم اللي مش حجم بيفضل (شوكولاتة 70%)، والاسم اللي كله حجم مابيتشالش', run("lvName('شوكولاتة 70% 40 جرام')")==='شوكولاتة 70%'&&run("lvName('500 جرام')")==='500 جرام');
  const N=J(run,'lvNames()');const k=K(run,'مشروب طاقة أزرق');
  t('قايمة الأسامي: صنف واحد مرتين، والاسم من غير الحجم', N[k]&&N[k].c===2&&N[k].n==='مشروب طاقة أزرق',JSON.stringify(N[k]));
  run("app.lvSetItem('مشروب طاقة أزرق','quit');");
  t('«أبطّله» على الاسم بيتحسب للحجمين: 100', run("lvStats('2026-09-01','2026-09-30').quit.amount")===100);
}
{ // --- اللي متسجل بالحجم قبل كده بيتنقل
  const k250=run0=>run0("pk(cleanNm('مشروب طاقة أزرق 250 مل'))"), base=boot(S());const a=k250(base.run), b=base.run("pk(cleanNm('مشروب طاقة أزرق 500 مل'))"), c=base.run("pk(cleanNm('جبنة بيضا 500 جرام'))");
  const {run}=boot(S({cutPick:{[a]:'less',[b]:'quit'},cutSug:{[c]:{s:'less',old:1}}}));
  const k=K(run,'مشروب طاقة أزرق'), kc=K(run,'جبنة بيضا');
  t('اختيارين لنفس الصنف: الأقوى كسب («أبطّله») والمفاتيح القديمة اتشالت', run(`D.cutPick['${k}']`)==='quit'&&run(`D.cutPick['${a}']`)===undefined&&run(`D.cutPick['${b}']`)===undefined);
  t('الاقتراح القديم اتنقل ولسه مكتوب عليه «كانت على «أقلله»»', JSON.stringify(J(run,`D.cutSug['${kc}']`))==='{"s":"less","old":1}');
  // نسخة قديمة في المزامنة رجّعت المفتاح بالحجم وعليه «أقلله»، والمفتاح من غير حجم عليه «لأ»
  run(`D.cutPick['${k}']='none';D.cutPick['${a}']='less';normalizeData();`);
  t('مفتاح من غير حجم ومفتاح بالحجم لنفس الصنف: الأقوى كسب («أقلله»)', run(`D.cutPick['${k}']`)==='less'&&run(`D.cutPick['${a}']`)===undefined);
  // البرنامج القديم كان بيكتب الأسامي من غير حجم برضو: «أبطّله» على «… 1 لتر» مايضيعش قدام «لأ» على الاسم من غير حجم
  const {run:r2}=boot(S({cutPick:{[base.run("pk(cleanNm('مشروب فوار'))")]:'none',[base.run("pk(cleanNm('مشروب فوار 1 لتر'))")]:'quit'}}));
  t('«لأ» على الاسم و«أبطّله» على الاسم بالحجم: «أبطّله» كسب', JSON.stringify(J(r2,'D.cutPick'))===JSON.stringify({[K(r2,'مشروب فوار')]:'quit'}),JSON.stringify(J(r2,'D.cutPick')));
  t('أحجام بأشكال تانية: بين قوسين، 1/2، 6x330، نقطة في الآخر، 250g/350g', ['جبنة (500 جرام)','لبن 1/2 كيلو','كانز 6x330 مل','مياه 600 مل.','بن 250g/350g'].map(n=>run(`lvName(${JSON.stringify(n)})`)).join('|')==='جبنة|لبن|كانز|مياه|بن');
  t('القديم اتشال: lvSugDone و lvSugSeen', (run("D.lvSugDone=true;D.lvSugSeen={x:1};normalizeData();"),run("D.lvSugDone")===undefined&&run("D.lvSugSeen")===undefined));
}
{ // --- القواعد الجديدة في التعليمات
  const {run}=boot(S());const R=run("LV_RULES"), P=run("lvPrompt([{n:'رقائق مملحة',c:'snacks'}])"), Q=run("promptText()");
  t('«أبطّله»: مشروبات الطاقة والغازية والشيبسي', /quit[^\n]*مشروبات الطاقة[^\n]*المشروبات الغازية[^\n]*الشيبسي/.test(R));
  t('«أقلله»: المقلي والمجهز للقلي (الفراخ البانيه)، الحلويات والسناكس، المشروبات بسكر، الصوصات', /less[^\n]*المقلي[^\n]*فراخ بانيه[^\n]*الحلويات[^\n]*المشروبات اللي فيها سكر[^\n]*الصوصات/.test(R));
  t('«لأ»: العصير واللحمة والفراخ والطحينة والرسوم', /no[^\n]*لحمة وفراخ[^\n]*طحينة[^\n]*العصير[^\n]*رسوم/.test(R));
  t('الطلب: الاسم برقمه وتصنيفه، والرد quit / less / no', P.indexOf('1. رقائق مملحة — سناكس وحلويات')>-1&&P.indexOf('{"1":"no","2":"less"}')>-1);
  t('قراءة الفاتورة بنفس القواعد: cut', Q.indexOf(R)>-1&&Q.indexOf('"cut":"no"')>-1&&Q.indexOf('unhealthy')<0);
}
{ // --- أصناف الفاتورة من القراءة
  const {run}=boot(S());
  const its=J(run,`scanItemsFrom({items:[{name:'بطاطس مقلية',amount:30,cat:'snacks',cut:'less'},{name:'فول',amount:20,cat:'grocery',cut:'no'},{name:'كانز',amount:15,cat:'drinks',cut:'رأي غلط'}]})`);
  t('القراءة: رأيها على كل صنف (والرأي الغلط بيتشال)', its[0].cs==='less'&&its[1].cs==='no'&&its[2].cs===undefined);
  run(`scan={stage:'review',items:[{name:'بطاطس مقلية',amount:30,cat:'snacks',cs:'less'},{name:'فول',amount:20,cat:'grocery',cs:'no'},{name:'ضريبة',amount:5,cat:'fees',cs:'no'},
    {name:'حلاوة سمسم',amount:10,cat:'snacks',cs:'less',who:'س'},{name:'خيار ضفته بإيدي',amount:12,cat:'produce'}],merchant:'م',date:'2026-09-20',account:'cash',err:''};app.saveReceipt();`);
  const kq=K(run,'خيار ضفته بإيدي');
  t('الصنف بتاعك راح القايمة باللي القراءة قالته (ومتعلّم إنه بالقواعد الجديدة)', JSON.stringify(J(run,`D.cutSug['${K(run,'بطاطس مقلية')}']`))==='{"s":"less","rv":1}'&&run(`D.cutSug['${K(run,'فول')}'].s`)==='no');
  t('الرسوم وحاجة حد تاني: مش في القايمة', run(`(D.cutSug||{})['${K(run,'ضريبة')}']`)===undefined&&run(`(D.cutSug||{})['${K(run,'حلاوة سمسم')}']`)===undefined);
  t('الصنف اللي ضفته بإيدك (من غير رأي من القراءة): مستني يتبعت', J(run,`D.cutQ['${kq}']`).n==='خيار ضفته بإيدي');
  t('رأي القراءة مش متسجل في الفاتورة ولا في العملية', run("JSON.stringify(D.txns.filter(t=>t.place==='م'||t.note==='م').map(t=>t.items))").indexOf('"cs"')<0&&run("JSON.stringify(D.ops)").indexOf('"cs"')<0);
  t('مفيش حاجة اتحسبت (اقتراح بس)', !run("lvOn()"));
}
{ // --- التسجيل بإيدك: الاسم بيتبعت لوحده بعد الحفظ، ومن غير نت بيستنى ويروح مع اللي بعده
  const {run}=boot(S());ai(run);
  run("globalThis.__st=[];globalThis.__lr=0;setTimeout=(f,ms)=>{__st.push(f);return 0;};const lr0=lvRun;lvRun=a=>{__lr++;return lr0(a);};navigator.onLine=false;");
  run("app.go('add');app.setKind('expense');app.setCat('eatout');app.dset('note','سندوتش بره');app.dset('amount','45');app.setAccount('cash');app.saveEntry();");
  const k1=K(run,'سندوتش بره');
  t('من غير نت: الاسم مستني ومااتبعتش', J(run,`D.cutQ['${k1}']`).n==='سندوتش بره'&&(run("__st.splice(0).forEach(f=>f());"),run("__lr"))===0&&J(run,'__req').length===0);
  run("navigator.onLine=true;app.go('add');app.setKind('expense');app.setCat('snacks');app.dset('note','بسكوت شاي');app.dset('amount','10');app.setAccount('cash');app.saveEntry();");
  run("__st.splice(0).forEach(f=>f());");
  t('النت رجع والحفظ اللي بعده: الإرسال بيبدأ لوحده', run("__lr")===1);await ticks();
  const s=sent(run);
  t('اتبعتوا الاتنين مع بعض في طلب واحد', J(run,'__req').length===1&&s.indexOf('سندوتش بره')>-1&&s.indexOf('بسكوت شاي')>-1,JSON.stringify(s));
  t('ماتبعتش أصنافك القديمة (دي لـ«اقترح»)', s.indexOf('رقائق مملحة')<0&&s.indexOf('جبنة بيضا')<0);
  t('الرد راح القايمة، ومفيش حاجة مستنية', run(`D.cutSug['${k1}'].s`)==='less'&&run(`D.cutSug['${K(run,'بسكوت شاي')}'].s`)==='no'&&Object.keys(J(run,'D.cutQ||{}')).length===0);
  t('مفيش حاجة اتحسبت ولا اتغيرت في الفلوس', !run("lvOn()"));
  // رسوم، ودفتر المكتب، وتعديل من غير تغيير: مابيستنوش
  run("app.go('add');app.setKind('expense');app.setCat('fees');app.dset('note','رسوم كارت');app.dset('amount','3');app.setAccount('cash');app.saveEntry();");
  t('مصروف تحت «عمولات ورسوم»: مابيتبعتش', !J(run,'D.cutQ||{}')[K(run,'رسوم كارت')]);
  const q0=run("JSON.stringify(D.cutQ||{})"), id=run("D.txns.find(t=>t.note==='سندوتش بره').id");
  run(`app.startTxnEdit({stopPropagation(){}},'${id}');app.saveEntry();`);
  t('تعديل من غير تغيير: مابيضيفش حاجة', run("JSON.stringify(D.cutQ||{})")===q0&&!run("editOp"));
  run(`app.startTxnEdit({stopPropagation(){}},'${id}');app.dset('note','فطار بره');app.saveEntry();`);
  run(`app.startTxnEdit({stopPropagation(){}},'m1');app.dset('amount','130');app.saveEntry();`);
  t('تعديل مصروف قديم (المبلغ بس): اسمه القديم مابيستناش (ده لـ«اقترح»)', run("D.txns.find(t=>t.note==='عشا بره').amount")===130&&!J(run,'D.cutQ||{}')[K(run,'عشا بره')]);
  t('تعديل غيّر الاسم: الاسم الجديد مستني يتبعت', J(run,'D.cutQ||{}')[K(run,'فطار بره')]&&J(run,'D.cutQ')[K(run,'فطار بره')].c==='eatout');
}
{ // --- «اقترح»: دفعات صغيرة، بيعيد لوحده، بيكمّل من مكان ما وقف، ومايبعتش حاجة مرتين
  const items=[];for(let i=0;i<40;i++)items.push({name:'صنف '+i,amount:10,cat:'grocery'});
  const {run,V}=boot(seed({txns:[ex('r1','2026-09-05',400,{cat:'grocery',items})]}));
  // الطلب 1 بيفشل مرة (بيتعاد لوحده)، والدفعة التانية بتفشل 3 مرات ورا بعض (بتقف)
  ai(run,{fail:[1,3,4,5]});run("globalThis.__toast='';app.toast=m=>{__toast=m;};app.goCut();");
  t('الزرار ظاهر وبيقول كام حاجة مستنية', V().indexOf('app.lvSugGo()')>-1&&strip(V()).indexOf('فيه 40 حاجة اشتريتها والبرنامج لسه ماقالش رأيه فيها')>-1);
  run("app.lvSugGo()");
  t('وهو شغال: «بيقترح… 1 من 3»', V().indexOf('بيقترح… <span class="n">1</span> من <span class="n">3</span>')>-1);
  await ticks();
  const r=J(run,'__req');
  t('أول دفعة 15 صنف، واتعادت لوحدها لما النت قطع', (r[0].match(/^\d+\. صنف/gm)||[]).length===15&&r[1]===r[0]);
  t('التانية وقفت بعد 3 مرات: رسالة بتقولك تدوس تاني يكمّل', r.length===5&&run("__toast")==='النت بطيء أو الرد اتقطع — دوس «اقترح» تاني يكمّل من مكان ما وقف',run("__toast"));
  t('اللي خلص اتحفظ (أول 15)', run(`D.cutSug['${K(run,'صنف 10')}'].s`)==='less'&&run(`D.cutSug['${K(run,'صنف 3')}'].s`)==='no'&&run(`(D.cutSug||{})['${K(run,'صنف 15')}']`)===undefined);
  t('ولسه فاضل 25', strip(V()).indexOf('فيه 25 حاجة')>-1);
  run("__fail=[];__req=[];app.lvSugGo()");await ticks();
  const s=sent(run);
  t('«اقترح» تاني: الـ25 الباقيين بس في دفعتين (15 و10)', J(run,'__req').length===2&&s.length===25&&s.indexOf('صنف 0')<0&&s.indexOf('صنف 15')>-1&&s.indexOf('صنف 39')>-1);
  t('كل حاجة اتبعتت مرة واحدة بس', new Set(s).size===s.length);
  t('خلص: كله في القايمة والزرار اختفى', Object.keys(J(run,'D.cutSug')).length===40&&V().indexOf('app.lvSugGo()')<0&&run("__toast")==='اقترحت — راجع القايمة');
  run("__req=[];app.lvSugGo()");await ticks();
  t('مفيش حاجة تاني: مابيبعتش', J(run,'__req').length===0);
}
{ // --- رد نسي صنف: مابيتبعتش تاني، ومابيظهرش كاقتراح
  const {run}=boot(S());ai(run,{skip:'جبنة'});run("app.lvSugGo()");await ticks();
  const kj=K(run,'جبنة بيضا');
  t('الصنف اللي مارجعش عليه رأي: اتعلّم إنه اتبعت', run(`(D.cutSug||{})['${kj}']`)===undefined&&run(`D.cutSent['${kj}']`)===1);
  run("__req=[];app.lvSugGo()");await ticks();
  t('«اقترح» تاني مابيبعتوش', !sent(run).length&&run("lvPending(true).length")===0);
  t('اللي اتبعت: أصنافك وملاحظة «عشا بره»، مش الرسوم ولا حاجة حد تاني ولا المكتب', (()=>{const x=J(run,'Object.keys(D.cutSug)');return x.indexOf(K(run,'عشا بره'))>-1&&x.indexOf(K(run,'رقائق مملحة'))>-1&&x.indexOf(K(run,'رسوم تحويل'))<0&&x.indexOf(K(run,'رسوم خدمة'))<0&&x.indexOf(K(run,'حلاوة لحد تاني'))<0&&x.indexOf(K(run,'قهوة مكتب'))<0;})());
}
{ // --- اللي كانت على «أقلله»: الذكاء الاصطناعي بيراجعها الأول بالقواعد الجديدة، واختيارك مابيتلمسش
  const pre=boot(S()).run;const kr=pre("pk(cleanNm('رقائق مملحة'))"), kj=pre("pk(cleanNm('جبنة بيضا 500 جرام'))"), ka=pre("pk(cleanNm('مشروب طاقة أزرق 250 مل'))");
  const {run,V}=boot(S({cutItem:{[kr]:'less',[kj]:'less',[ka]:'less'}}));ai(run);
  run("app.lvSetItem('مشروب طاقة أزرق','less');");
  t('قبل المراجعة: 2 مستنيين المراجعة والزرار بيقول كده', J(run,'lvPending(false)').filter(x=>x.rv).length===2&&strip((run("app.goCut()"),V())).indexOf('حاجتين كانوا على «أقلله» والبرنامج لسه هيراجعهم')>-1);
  run("lvRun(false)");await ticks();
  const s=sent(run);
  t('اتبعتوا من غير «اقترح» (لوحدهم)، واختيارك ماتبعتش', s.length===2&&s.indexOf('رقائق مملحة')>-1&&s.indexOf('جبنة بيضا')>-1&&s.indexOf('مشروب طاقة أزرق')<0,JSON.stringify(s));
  t('«رقائق مملحة» بقت «أبطّله» و«جبنة بيضا» بقت «لأ»، ولسه مكتوب عليهم «كانت على «أقلله»»', JSON.stringify(J(run,`D.cutSug['${K(run,'رقائق مملحة')}']`))==='{"s":"quit","rv":1,"old":1}'&&JSON.stringify(J(run,`D.cutSug['${K(run,'جبنة بيضا')}']`))==='{"s":"no","rv":1,"old":1}');
  t('اختيارك زي ما هو', run(`D.cutPick['${K(run,'مشروب طاقة أزرق')}']`)==='less');
  run("app.lvSetCat('snacks','none');app.goCut();app.lvMore('no');");const v=strip(V());
  t('بتأكد كل واحدة: «جبنة بيضا» في مجموعة «لأ» ومكتوب عليها «كانت على «أقلله»»', /البرنامج بيقترح «لأ».*جبنة بيضا .*كانت على «أقلله»/.test(v)&&/البرنامج بيقترح «أبطّله».*رقائق مملحة/.test(v));
  t('مفيش حاجة اتحسبت غير اختيارك', run("lvStats('2026-09-01','2026-09-30').less.amount")===100&&run("lvStats('2026-09-01','2026-09-30').quit.amount")===0);
  run("__req=[];lvRun(false)");await ticks();
  t('ماتبعتوش تاني', J(run,'__req').length===0);
}
{ // --- صنف في الفاتورة غيّرت اسمه بإيدك: رأي القراءة اتشال، والاسم الجديد بيتبعت
  const {run}=boot(S());
  run(`scan={stage:'review',items:[{name:'رقائق بالجبنة',amount:30,cat:'snacks',cs:'quit'}],merchant:'م',date:'2026-09-20',account:'cash',err:''};app.iset(0,'name','فول مدمس');app.saveReceipt();`);
  t('«فول مدمس» مااخدش «أبطّله» بتاع الاسم القديم، ومستني يتبعت', run(`(D.cutSug||{})['${K(run,'فول مدمس')}']`)===undefined&&J(run,'D.cutQ')[K(run,'فول مدمس')].n==='فول مدمس');
}
{ // --- سطر «مرتجع»: مش صنف جديد، ومابيتبعتش
  const {run}=boot(S({txns:T.concat([ex('rt1','2026-09-16',-30,{cat:'snacks',note:'مرتجع — رقائق مملحة',retOf:'a4',retIx:0})]).map(x=>JSON.parse(JSON.stringify(x)))}));
  t('مش في الأسامي ولا في اللي هيتبعت', !J(run,'lvNames()')[K(run,'مرتجع — رقائق مملحة')]&&!J(run,'lvPending(true)').some(x=>x.n.indexOf('مرتجع')>-1));
}
{ // --- التعديل الصغير («عدّل» على سطر قديم): الاسم الجديد بيستنى يتبعت
  const {run}=boot(S());
  run("app.startTxnEdit({stopPropagation(){}},'m2');");const f=run("editOp&&D.ops[editOp]?D.ops[editOp].f:''");
  run("app.cancelEditOp&&editOp&&app.cancelEditOp();eTxn={note:'قهوة الصبح',cat:'stimulants'};app.saveTxnEdit('m2');");
  t('اسمه اتغير ومستني يتبعت', run("D.txns.find(t=>t.id==='m2').note")==='قهوة الصبح'&&!!J(run,'D.cutQ||{}')[K(run,'قهوة الصبح')], f+' '+run("D.txns.find(t=>t.id==='m2').note")+' '+run("JSON.stringify(D.cutQ)"));
}
{ // --- اقتراح قديم الرد مارجعش عليه: مابيتبعتش تاني مع كل حفظ أو فتح
  const kb=boot(S()).run("pk(cleanNm('رقائق مملحة'))");
  const {run}=boot(S({cutItem:{[kb]:'less'}}));ai(run,{skip:'رقائق'});
  run("lvRun(false)");await ticks();run("lvRun(false)");await ticks();
  t('اتبعت مرة واحدة بس، وفضل زي ما هو «أقلله» مستني رأيك', J(run,'__req').length===1&&run(`D.cutSug['${K(run,'رقائق مملحة')}'].s`)==='less'&&run(`D.cutSug['${K(run,'رقائق مملحة')}'].old`)===1);
}
{ // --- رد مفهوم بس مافيهوش رأي: بيتعاد، ولو فضل كده مفيش حاجة بتتعلّم إنها اتبعتت
  const {run}=boot(S());ai(run);run("globalThis.__toast='';app.toast=m=>{__toast=m;};const a0=aiCall;aiCall=async c=>{__req.push(c[0].text);return {items:[]};};app.lvSugGo();");await ticks();
  t('3 مرات وبعدين وقف برسالة، ومفيش حاجة في cutSent', J(run,'__req').length===3&&!Object.keys(J(run,'D.cutSent||{}')).length&&run("lvPending(true).length")>0&&run("__toast").length>0, run("__toast"));
  run("aiCall=async()=>{const e=new Error('o');e.code='busy';throw e;};app.lvSugGo();");await ticks();
  t('الخدمة زحمة: «الخدمة زحمة دلوقتي»', run("__toast")==='الخدمة زحمة دلوقتي. جرب كمان دقيقة.', run("__toast"));
}
{ // --- التراجع بعد الحفظ بيشيل اللي مستني معاه
  const {run}=boot(S());
  run("app.go('add');app.setKind('expense');app.setCat('snacks');app.dset('note','كيكة صغيرة');app.dset('amount','15');app.setAccount('cash');app.saveEntry();");
  const k=K(run,'كيكة صغيرة');t('قبل التراجع: مستنية', !!J(run,'D.cutQ||{}')[k]);
  run("app.undoLast();");t('بعد التراجع: الحركة واللي مستني راحوا', !J(run,'D.cutQ||{}')[k]&&!run("D.txns.some(t=>t.note==='كيكة صغيرة')"));
}
done();
})();
