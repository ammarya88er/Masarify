// «اقترح» على دفعات بالأرقام، الفاتورة اللي ردها بيتقطع، و«جزء من حساب تاني» (الدفع من حسابين) في الدفترين
const {boot,seed,t,done}=require('./harness');
const tick=()=>new Promise(r=>setImmediate(r));
const ticks=async n=>{for(let i=0;i<(n||30);i++)await tick();};
const NOW=Date.UTC(2026,11,5,9);
const E='{stopPropagation(){}}';
const r2=x=>Math.round(x*100)/100;
(async()=>{
// ---------- الرد المقطوع: الخانات اللي قبل الأصناف وكل صنف كامل
{const x=boot(seed(),NOW);
  const p=JSON.parse(x.run(`JSON.stringify(aiPartial('{"merchant":"محل \\\\"ب\\\\"","date":"01/12/2026","total":330.5,"discount":10,"count":3,"points":0,"items":[{"name":"شاي","qty":1,"amount":100,"cat":"grocery"},{"name":"جبنة } [","qty":1,"amount":200,"cat":"dairy"},{"name":"عيش","am'))`));
  t('الإجمالي والخصم والعدد اتقروا', p.total===330.5&&p.discount===10&&p.count===3&&p.merchant==='محل "ب"'&&p.date==='01/12/2026',JSON.stringify(p));
  t('الصنفين الكاملين بس (والنص اتشال)', p.items.length===2&&p.items[1].name==='جبنة } ['&&p.items[1].amount===200);
  const src=x.run("promptText([])");
  t('الإجمالي والخصم قبل الأصناف في الشكل المطلوب', src.indexOf('"total":0')>-1&&src.indexOf('"total":0')<src.indexOf('"items"')&&src.indexOf('"discount":0')<src.indexOf('"items"'));}

// ---------- فاتورة: الرد اتقطع، ونفس الصور بتتبعت تاني والباقي بيتضاف بالترتيب
const cut=(txt)=>({stop_reason:'max_tokens',content:[{type:'text',text:txt}]});
const full=(o)=>({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(o)}]});
const scanX=(replies)=>{const x=boot(seed(),NOW);
  x.run("localStorage.setItem(AKEY,'sk-test');shrinkAll=async()=>['b64'];shrinkKeep=async()=>'k';globalThis.__reqs=[];globalThis.__R="+JSON.stringify(replies)+";"
   +"fetch=async(u,o)=>{__reqs.push(JSON.parse(o.body));const r=__R[Math.min(__reqs.length-1,__R.length-1)];return {status:200,json:async()=>r};};");return x;};
{const x=scanX([cut('{"merchant":"هايبر","date":"04/12/2026","total":350,"discount":0,"count":3,"items":[{"raw":"TEA","name":"شاي","qty":1,"amount":100,"cat":"grocery"},{"raw":"CHS","name":"جبنة","qty":1,"amount":200,"cat":"dairy"},{"raw":"BR'),
    full({items:[{raw:'BREAD',name:'عيش',qty:1,amount:50,cat:'grocery'}]})]);
  x.run("app.go('scan');app.pickFile({files:[{}],value:''})");await ticks();
  t('اتبعت مرتين بس', x.run("__reqs.length")===2);
  t('الأصناف التلاتة بترتيب الفاتورة', x.run("scan.items.map(i=>i.name).join(',')")==='شاي,جبنة,عيش',x.run("scan.items.map(i=>i.name).join(',')"));
  t('الإجمالي اتقرى من الرد المقطوع', x.run("scan.readTot")===350&&x.run("scan.stage")==='review');
  const p2=x.run("__reqs[1].messages[0].content.slice(-1)[0].text");
  t('الطلب التاني فيه اللي اتقرا وبيقول كمّل', p2.indexOf('كمّل من بعد آخر صنف')>-1&&p2.indexOf('TEA — 100')>-1&&p2.indexOf('CHS — 200')>-1&&x.run("__reqs[1].messages[0].content[0].type")==='image');
  t('مفيش «اتقطع» لما خلص', !x.run("scan.cut")&&x.V().indexOf('الرد اتقطع قبل ما يخلص')<0);
  t('حد الرد 12000', x.run("__reqs[0].max_tokens")===12000);}
{const x=scanX([cut('{"total":500,"items":[{"name":"شاي","qty":1,"amount":100,"cat":"grocery"},{"na')]);
  x.run("app.go('scan');app.pickFile({files:[{}],value:''})");await ticks(60);
  t('بيعيد لحد 3 مرات بس (4 طلبات)', x.run("__reqs.length")===4,x.run("__reqs.length"));
  t('لسه ناقص: «الرد اتقطع قبل ما يخلص» مع سطر الفرق', x.run("scan.cut")===true&&x.V().indexOf('الرد اتقطع قبل ما يخلص')>-1&&x.V().indexOf('فيه صنف ناقص')>-1);
  x.run("scan.account='cash';__yn();");t('الحفظ مش مقفول', x.run("scanSaveOk()")===true);
  t('«اتقطع» مش بيتحفظ في العملية', (x.run("app.saveReceipt()"),x.run("JSON.stringify(Object.values(D.ops||{}).map(o=>o.d))").indexOf('"cut"')<0));}
{const x=scanX([cut('{"total":100,"items":[{"name":"شاي","qty":1,"amount":100,"cat":"grocery"},{"na')]);
  x.run("app.go('scan');globalThis.__fire=0;const r0=render;render=function(){if(scan.more&&scan.stage==='working')__fire=1;return r0.apply(this,arguments);};app.pickFile({files:[{}],value:''})");await ticks(60);
  t("وهو بيكمّل: «بقرا باقي الفاتورة…»", x.run("__fire")===1);}

// ---------- «اقترح»: ٤٠ ٤٠، بالأرقام، والتكملة من مكان ما وقف
{const items=[];for(let i=0;i<90;i++)items.push({name:'صنف '+i,amount:10,cat:'grocery'});
  const x=boot(seed({txns:[{id:'r1',book:'me',kind:'expense',amount:900,cat:'grocery',account:'cash',date:'2026-12-01',items}]}),NOW);
  x.run("localStorage.setItem(AKEY,'sk-test');globalThis.__reqs=[];globalThis.__fail=2;globalThis.__toast='';const t0=app.toast;app.toast=m=>{__toast=m;};"
    +"fetch=async(u,o)=>{const b=JSON.parse(o.body);__reqs.push(b);if(__reqs.length===__fail)throw new TypeError('Failed');"
    +"const tx=b.messages[0].content[0].text, ns=[...tx.matchAll(/^(\\d+)\\. صنف (\\d+)$/gm)].filter(m=>Number(m[2])%10===0).map(m=>Number(m[1]));"
    +"return {status:200,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({unhealthy:ns})}]})};};");
  x.run("app.goCut();");t('الزرار ظاهر', x.V().indexOf('app.lvSuggestOld()')>-1);
  x.run("app.lvSuggestOld()");
  t('وهو شغال: «بيقترح… 1 من 3»', x.V().indexOf('بيقترح… <span class="n">1</span> من <span class="n">3</span>')>-1);
  await ticks();
  const q1=x.run("__reqs[0].messages[0].content[0].text");
  t('أول دفعة 40 صنف متمرقمين والرد أرقام', (q1.match(/^\d+\. صنف/gm)||[]).length===40&&q1.indexOf('{"unhealthy":[1,2]}')>-1&&x.run("__reqs[0].max_tokens")===1000);
  t('الدفعة التانية وقفت: رسالة بتقولك تعمل إيه', x.run("__toast")==='النت بطيء أو الرد اتقطع — دوس اقترح تاني يكمّل',x.run("__toast"));
  t('اللي خلص اتحفظ (أول 40)', x.run("Object.keys(D.lvSugSeen).length")===40&&x.run("D.cutSug[lvKey('صنف 10')].s")==='less'&&x.run("D.cutSug[lvKey('صنف 11')]")===undefined&&!x.run("D.lvSugDone"));
  x.run("__fail=0;__reqs=[];app.lvSuggestOld()");await ticks();
  t('«اقترح» تاني بيكمّل الـ50 الباقيين بس', x.run("__reqs.length")===2&&x.run("__reqs[0].messages[0].content[0].text").indexOf('1. صنف 40')>-1);
  t('خلص: الأرقام اتحولت لأسامي صح', x.run("D.cutSug[lvKey('صنف 80')].s")==='less'&&x.run("D.cutSug[lvKey('صنف 81')]")===undefined&&x.run("Object.values(D.cutSug).filter(v=>v.s==='less').length")===9&&!x.run("lvOn()"));
  t('خلص: الزرار اختفى ومفيش بقايا', x.run("D.lvSugDone")===true&&x.run("D.lvSugSeen")===undefined&&x.V().indexOf('app.lvSuggestOld()')<0);}
{const x=boot(seed(),NOW);
  t('«قسّمه» اتشالت من رسايل الغلط', x.run("aiErrMsg({code:'long'})").indexOf('الرسايل')>-1&&x.run("aiErrMsg({code:'slow'})").length>0);}

// ---------- جزء من حساب تاني: مصروف عادي (فلوسي)
const sumBd=(x,op)=>JSON.parse(x.run("JSON.stringify((()=>{const c={};D.txns.filter(t=>t.op==='"+op+"').forEach(t=>breakdown(t).forEach(p=>{c[p.cat]=Math.round(((c[p.cat]||0)+p.amount)*100)/100;}));return c;})())"));
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('card');draft.cat='food';draft.note='أوردر';draft.amount='300';app.setExtra(true);");
  t('الزرار ظاهر في «فيها حاجة تانية؟»', x.V().indexOf("app.xtra('part')")>-1&&x.V().indexOf('جزء من حساب تاني')>-1);
  run("app.partOn('entry')");
  t('الكاش متختار لوحده، والكارت مش في القايمة', run("draft.partAcc")==='cash'&&x.V().indexOf("app.partAcc('entry','card')")<0);
  run("app.partSetAmt('entry','300');render();");t('الجزء = المبلغ كله: الحفظ مقفول ورسالة', run("partOk('entry')")===false&&x.V().indexOf('لازم يبقى أقل من المبلغ كله')>-1);
  run("app.partSetAmt('entry','80');render();");
  t('الشرح: من الكارت 220 ومن الكاش 80', x.V().indexOf('<span class="n">220</span>')>-1&&x.V().indexOf('<span class="n">80</span>')>-1);
  const c0=x.B('me','cash');run("app.saveEntry()");
  const m=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.account==='card'&&t.kind==='expense'))")), p=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.partOf))"));
  t('الكارت 220 والكاش 80 في عملية واحدة', m.amount===220&&p.amount===80&&p.account==='cash'&&p.partOf===m.id&&p.op===m.op&&p.cat==='food'&&p.note==='أوردر');
  t('رصيد الكاش قل 80 بس', x.B('me','cash')===r2(c0-80));
  t('الصرف 300 في التصنيف', JSON.stringify(sumBd(x,m.op))==='{"food":300}');
  run("app.go('log');openTxn='"+m.id+"';render();");
  t('السجل: صف واحد «الكارت 220 + كاش 80» بـ300، و«باقي الدفع» جواه لما يتفتح', x.V().indexOf('+ <bdi>كاش</bdi> <span class="n">80</span>')>-1&&x.V().indexOf('>−300<')>-1&&x.V().indexOf('باقي الدفع')>-1&&x.V().indexOf('امسح العملية كلها')>-1);
  const pre=run("JSON.stringify(dCmp(JSON.stringify(D)))");
  run("app.startTxnEdit("+E+",'"+m.id+"');");
  t('التعديل بيفتح بالجزء التاني', run("draft.partOn")===true&&run("draft.partAcc")==='cash'&&run("draft.partAmt")==='80');
  run("app.saveEntry();");t('تعديل من غير تغيير: ولا رقم اتغير', run("JSON.stringify(dCmp(JSON.stringify(D)))")===pre);
  run("app.go('log');openTxn='"+m.id+"';render();app.startTxnEdit("+E+",'"+m.id+"');app.partSetAmt('entry','100');app.saveEntry();");
  t('تعديل الجزء: نفس الأرقام (ids) والمبالغ اتظبطت', run("D.txns.find(t=>t.id==='"+m.id+"').amount")===200&&run("D.txns.find(t=>t.id==='"+p.id+"').amount")===100&&run("D.txns.find(t=>t.id==='"+p.id+"').partOf")===m.id);
  const pre2=run("JSON.stringify(dCmp(JSON.stringify(D)))");
  run("app.go('log');openTxn='"+p.id+"';render();app.delTxn("+E+",'"+p.id+"');");
  t('المسح من الجزء بيمسح العملية كلها', run("D.txns.some(t=>t.op==='"+m.op+"')")===false&&x.B('me','cash')===c0);
  run("app.undoLast();");t('والتراجع بيرجّع كل حاجة زي ما كانت', run("JSON.stringify(dCmp(JSON.stringify(D)))")===pre2);
  run("app.go('log');openTxn='"+m.id+"';render();app.startTxnEdit("+E+",'"+m.id+"');app.partOn('entry');app.saveEntry();");
  t('قفل الزرار في التعديل: الجزء اتشال والكارت رجع 300', run("D.txns.some(t=>t.partOf)")===false&&run("D.txns.find(t=>t.id==='"+m.id+"').amount")===300&&x.B('me','cash')===c0);}
// مع خصم وجزء من العهدة: الجزء من الصافي، والعهدة مابتعديش الباقي
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('cib');draft.cat='food';draft.amount='500';draft.hasDisc=true;draft.discAmt='100';app.partOn('entry');app.partSetAmt('entry','150');render();");
  t('مع خصم: الشرح على الصافي (250 + 150)', x.V().indexOf('<span class="n">250</span>')>-1);
  run("app.saveEntry()");
  t('البنك 250 والكاش 150', run("D.txns.find(t=>t.account==='cib'&&t.kind==='expense'&&!t.partOf).amount")===250&&run("D.txns.find(t=>t.partOf).amount")===150);}

// ---------- جزء من حساب تاني: فاتورة (فلوسي) — أصناف الصرف بنسبتها
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('scan');scan={stage:'review',items:[{name:'برجر',amount:200,cat:'food'},{name:'بيبسي',amount:100,cat:'drinks'}],merchant:'توصيل',date:today(),account:'card',err:'',voucherId:'',voucherAmt:'',oitem:'',ocat:'',disc:'',split:false,people:[{name:'',amount:''}],readTot:180};render();");
  t('سطر الفرق ظاهر قبل الجزء', x.V().indexOf('فيه صنف ناقص')>-1);
  run("app.partOn('scan');app.partSetAmt('scan','120');render();");
  t('الفاتورة المطبوعة = الكارت بس: مفيش سطر فرق', x.V().indexOf('فيه صنف ناقص')<0&&x.V().indexOf('parthint-scan')>-1);
  run("app.saveReceipt()");
  const m=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.items))")), p=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.partOf))"));
  t('الكارت 180 بالأصناف، والكاش 120 من غير أصناف', m.amount===180&&m.items.length===2&&p.amount===120&&!p.items&&p.account==='cash'&&p.merchant==='توصيل');
  t('الصرف بالأصناف: أكل 200 ومشروبات 100', JSON.stringify(sumBd(x,m.op))==='{"food":200,"drinks":100}',JSON.stringify(sumBd(x,m.op)));
  t('الأصناف بتاعتك مش متكررة', run("itemParts(D.txns.find(t=>t.partOf)).map(p=>Math.round(p.amount)).join()")==='80,40');
  run("app.go('log');openTxn='"+m.id+"';render();app.startTxnEdit("+E+",'"+m.id+"');");
  t('تعديل الفاتورة بيفتح بالجزء', run("scan.partOn")===true&&run("scan.partAmt")==='120');
  const pre=run("JSON.stringify(dCmp(JSON.stringify(D)))");run("app.saveReceipt()");
  t('حفظ من غير تغيير: ولا رقم اتغير', run("JSON.stringify(dCmp(JSON.stringify(D)))")===pre);
  run("retFor='"+m.id+":0';");
  t('مرتجع صنف من فاتورة متقسمة: بسعره كامل', run("(()=>{const t=D.txns.find(x=>x.id==='"+m.id+"');app.doReturn(t.id,0);const r=D.txns.find(x=>x.retOf==='"+m.id+"');return r?-r.amount:0;})()")===200);}

// ---------- العهدة: مصروف من حسابين في العهدة، ومن الكارت + كاش العهدة
{const x=boot(seed(),NOW);const run=x.run;
  run("app.setBook('office');app.go('add');draftO=newDraftO();draftO.kind='expense';draftO.item='أوردر';draftO.ocat='c1';draftO.amount='500';app.oAccount('ocash');app.oSetExtra(true);");
  t('العهدة: الزرار ظاهر', x.V().indexOf("app.oXtra('part')")>-1);
  run("app.partOn('office');");t('العهدة: القايمة حسابات العهدة بس', run("partList('office','ocash').map(a=>a.id).join()")==='cib');
  t('العهدة: «اللي خرج من العهدة» اتخبى', x.V().indexOf('اللي خرج من العهدة')<0);
  run("app.partSetAmt('office','200');app.oSave();");
  const o=JSON.parse(run("JSON.stringify(D.txns.filter(t=>t.book==='office'&&t.kind==='expense'))"));
  t('بندين بنفس الاسم: الكاش 300 والبنك 200', o.length===2&&o.find(t=>t.account==='ocash').amount===300&&o.find(t=>t.account==='cib').amount===200&&o.every(t=>t.item==='أوردر')&&o.find(t=>t.partOf).partOf===o.find(t=>!t.partOf).id);
  t('التقرير: البند 500 في سطر واحد', run("(()=>{const r=officeReport(periodFrom(),today());return JSON.stringify(r)})()").indexOf('أوردر')>-1&&x.B('office','ocash')===2700&&x.B('office','cib')===19800);}
{const x=boot(seed(),NOW);const run=x.run;
  run("app.setBook('office');app.go('add');draftO=newDraftO();draftO.kind='expense';draftO.item='توصيل';draftO.ocat='c1';draftO.amount='400';app.oAccount('card');app.oCardFrom('later');app.partOn('office');app.partSetAmt('office','50');render();");
  const card0=run("D.txns.filter(t=>t.account==='card').length");run("app.oSave();");
  t('الكارت 350 عليك ليك، والفرق 50 من كاش العهدة', run("D.txns.find(t=>t.ocard===true&&t.kind==='settle').amount")===350&&run("D.txns.find(t=>t.partOf).account")==='ocash'&&run("D.txns.find(t=>t.partOf).amount")===50&&run("D.floatLoans[0].amount")===350);}
// فاتورة في دفتر العهدة
{const x=boot(seed(),NOW);const run=x.run;
  run("app.setBook('office');app.go('scan');scan={stage:'review',items:[{name:'ورق',amount:300,cat:'other'}],merchant:'مكتبة',date:today(),account:'ocash',err:'',voucherId:'',voucherAmt:'',item:'أدوات',ocat:'c1',disc:'',split:false,people:[{name:'',amount:''}]};app.partOn('scan');app.partSetAmt('scan','100');app.saveReceipt();");
  t('فاتورة العهدة: 200 كاش و100 بنك بنفس البند', run("D.txns.find(t=>t.book==='office'&&t.items).amount")===200&&run("D.txns.find(t=>t.partOf).account")==='cib'&&run("D.txns.find(t=>t.partOf).item")==='أدوات');}
// ---------- اللي لقاه المراجع: نصيب الناس، الفاوتشر، المبلغ لي جالك من العهدة، الرسوم، وعدد المرات
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('card');draft.cat='food';draft.amount='300';draft.owed=true;draft.owedKind='share';draft.owedPeople=[{name:'سمير',amount:'150'}];app.partOn('entry');app.partSetAmt('entry','200');app.saveEntry();");
  const op=run("D.txns.find(t=>t.partOf).op");
  t('متقسمة مع حد + من حسابين: أكل 150 وفلوس عند الناس 150', JSON.stringify(sumBd(x,op))==='{"food":150,"lentcat":150}',JSON.stringify(sumBd(x,op)));}
{const V=(id,amt)=>({id,code:'C'+id,amount:amt,expiry:'2027-02-16',used:false,usedOn:'',added:'2026-11-01'});
  const x=boot(seed({vouchers:[V('v1',100)]}),NOW);const run=x.run;
  run("app.go('scan');scan={stage:'review',items:[{name:'شاي',amount:100,cat:'grocery'},{name:'جاكت',amount:100,cat:'other',who:'عادل'}],merchant:'محل',date:today(),account:'card',err:'',voucherId:'',voucherAmt:'',oitem:'',ocat:'',disc:'',split:false,people:[{name:'',amount:''}]};render();app.scanVch('v1');app.partOn('scan');");
  t('الفاوتشر بيتشال قبل التقسيم: الباقي 100', run("partTotal('scan')")===100);
  run("app.partSetAmt('scan','50');app.saveReceipt();");
  const op=run("D.txns.find(t=>t.partOf).op");
  /* الفاوتشر غطى حاجتك الأول، والصرف بالأصناف قبل الفاوتشر (الفاوتشرات مصروف): أكل 100 وفلوس عند الناس 100 */
  t('الفاوتشر غطى حاجتك الأول: أكل 100 (قبل الفاوتشر) وفلوس عند الناس 100', JSON.stringify(sumBd(x,op))==='{"grocery":100,"lentcat":100}',JSON.stringify(sumBd(x,op)));
  t('والالتزامات باللي اتدفع بس: أكل 0', JSON.stringify(run("(function(){const m={};D.txns.filter(t=>t.op==='"+op+"').forEach(t=>breakdown(t,1).forEach(p=>m[p.cat]=Math.round(((m[p.cat]||0)+p.amount)*100)/100));return m;})()"))==='{"grocery":0,"lentcat":100}');}
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('card');draft.cat='food';draft.amount='300';draft.voucherId='v1';");
  t('من غير فاوتشر: المبلغ كله', run("partTotal('entry')")===300);}
{const x=boot(seed(),NOW);const run=x.run;
  run("app.setBook('office');app.go('add');draftO=newDraftO();draftO.kind='expense';draftO.item='كرسي';draftO.ocat='c1';draftO.amount='500';app.oAccount('ocash');app.oToMe(true);draftO.to='cash';app.partOn('office');app.partSetAmt('office','200');app.oSave();");
  const inc=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.fromOffice&&t.kind==='income'))")), main=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.book==='office'&&t.kind==='expense'&&!t.partOf))"));
  t('«أخدته» من حسابين: الدخل 500 والربط على البند الأصلي', inc.amount===500&&main.link===inc.link&&main.amount===300);
  t('التقرير: البند مرة واحدة بـ500', run("JSON.stringify(officeReport(periodFrom(),today()))").indexOf('"n":1,"sum":500')>-1,run("JSON.stringify(officeReport(periodFrom(),today()))").match(/"item":"كرسي"[^}]*/));}
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('cash');draft.cat='food';draft.amount='1000';render();");
  t('كاش لوحده: مفيش سؤال رسوم', x.V().indexOf('فيها عمولات ورسوم؟')<0);
  run("app.partOn('entry');app.partAcc('entry','cib');app.partSetAmt('entry','100');render();");
  t('الجزء من البنك: سؤال الرسوم ظهر', x.V().indexOf('فيها عمولات ورسوم؟')>-1);
  run("app.setHasFee(true);");t('الرسوم على الـ100 بس (0.5)', run("draft.feeAmt")==='0.5',run("draft.feeAmt"));
  run("app.saveEntry();");t('الرسوم اتخصمت من البنك', run("D.txns.find(t=>t.cat==='fees').account")==='cib');}
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('cib');draft.cat='food';draft.amount='1000';app.setHasFee(true);app.partOn('entry');app.partSetAmt('entry','900');");
  t('البنك 100 والكاش 900: الرسوم على الـ100 (0.5)', run("draft.feeAmt")==='0.5',run("draft.feeAmt"));}
// الدولار والحساب «حد دفعهالي»: الزرار مش موجود
{const x=boot(seed(),NOW);x.run("app.go('add');app.setKind('expense');app.setAccount('card');app.setCur('USD');render();");
  t('بالدولار: مفيش جزء من حساب تاني', x.V().indexOf("app.partOn('entry')")<0);}
// ---------- على بياناتك الحقيقية (لو موجودة): الدفع من حسابين مابيضيّعش ولا بيزوّد فلوس
{const fs=require('fs');if(fs.existsSync(__dirname+'/backup.json')){
  const x=boot(JSON.parse(fs.readFileSync(__dirname+'/backup.json','utf8')),NOW);const run=x.run;
  const accs=JSON.parse(run("JSON.stringify(D.accounts.filter(a=>!a.closed&&(a.scope==='me'||a.scope==='both')&&!isFxAcc(a.id)&&!isStash(a)).map(a=>({id:a.id,credit:!!a.credit,k:moneyKind(a)})))"));
  const card=accs.find(a=>a.credit), cash=accs.find(a=>!a.credit&&a.k==='cash');
  if(card&&cash){
    const tot=()=>JSON.parse(run("JSON.stringify(balances('me'))"));
    const b0=tot(), pre0=run("JSON.stringify(dCmp(JSON.stringify(D)))");
    run("app.go('add');app.setKind('expense');app.setAccount('"+card.id+"');draft.cat=D.cats[0].id;draft.amount='123.45';app.partOn('entry');app.partAcc('entry','"+cash.id+"');app.partSetAmt('entry','23.45');app.saveEntry();");
    const b1=tot();
    t('حقيقي: الكاش قل 23.45 بس', r2(b0[cash.id]-b1[cash.id])===23.45);
    const m=run("D.txns.find(t=>t.partOf&&t.amount===23.45).partOf");
    const pre=run("JSON.stringify(dCmp(JSON.stringify(D)))");
    run("app.go('log');openTxn='"+m+"';render();app.startTxnEdit("+E+",'"+m+"');app.saveEntry();");
    t('حقيقي: تعديل من غير تغيير', run("JSON.stringify(dCmp(JSON.stringify(D)))")===pre);
    run("app.go('log');openTxn='"+m+"';render();app.delTxn("+E+",'"+m+"');");
    const noQ=j=>{const o=JSON.parse(j);delete o._qmax;return JSON.stringify(o);};
    t('حقيقي: المسح رجّع الأرصدة والبيانات (غير عدّاد الترتيب)', JSON.stringify(tot())===JSON.stringify(b0)&&noQ(run("JSON.stringify(dCmp(JSON.stringify(D)))"))===noQ(pre0));
    run("app.undoLast();");t('حقيقي: والتراجع رجّعها بالظبط', run("JSON.stringify(dCmp(JSON.stringify(D)))")===pre);}}}
done();
})();
