// دفعة الفواتير: القراءة (أسامي بسيطة، أصنافك بتصنيفاتها، التعلّم من تعديلاتك، الإجمالي والعدد والنقط، صورة كمان)،
// صور الفاتورة على GitHub 3 شهور، تنبيهات الاسم والتصنيف وانت بتكتب، «صنف بتصنيفين»، «أرخص في مكان تاني»،
// و«أقلله» / «أبطّله» مكان الدرجات القديمة
const {boot,seed,t,done}=require('./harness');
const tick=()=>new Promise(r=>setImmediate(r));
const NOW=Date.UTC(2026,10,29,9);
const txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const OLD=[{id:'o1',book:'me',kind:'expense',amount:100,cat:'stimulants',account:'cash',date:'2026-11-01',place:'كارفور',items:[{name:'ريد بول',amount:50,cat:'stimulants',qty:2}]},
  {id:'o2',book:'me',kind:'expense',amount:60,cat:'drinks',account:'cash',date:'2026-11-05',place:'بقالة',items:[{name:'ريد بول',amount:60,cat:'drinks',qty:2}]},
  {id:'o3',book:'me',kind:'expense',amount:30,cat:'snacks',account:'cash',date:'2026-10-03',place:'كارفور',items:[{name:'شيبسي',amount:30,cat:'snacks'}]}];
const reply=j=>"fetch=async()=>({status:200,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:"+JSON.stringify(JSON.stringify(j))+"}]})});";
const mk=(o)=>{const x=boot(seed(Object.assign({txns:OLD.slice()},o||{})),NOW);x.run("localStorage.setItem(AKEY,'sk-ant-1');shrinkAll=async()=>['b64'];shrinkKeep=async()=>'small';");return x;};
const read=async(x,j)=>{x.run(reply(j)+"app.go('scan');app.pickFile({files:[{}],value:''})");for(let i=0;i<12;i++)await tick();};
(async()=>{
// --- القراءة
{const x=mk();const P=x.run("promptText()");
  t('التعليمات: الاسم البسيط والماركة والحجم بس لو فارقين', P.indexOf('الأصل الاسم البسيط')>-1&&P.indexOf('شيبسي، بسكويت، كفتة، طماطم')>-1);
  t('التعليمات: أصنافك القديمة بتصنيفاتها', P.indexOf('شيبسي = snacks')>-1);
  t('التعليمات: raw و unhealthy و total و count و points', ['raw','unhealthy','"total"','"count"','"points"'].every(k=>P.indexOf(k)>-1));
  t('التعليمات للصورة الزيادة: الأصناف اللي اتقرت قبل كده', x.run("promptText(['ريد بول — 50'])").indexOf('ريد بول — 50')>-1);
}
{const x=mk();
  await read(x,{merchant:'كارفور',date:'29/11/2026',items:[{raw:'RB ZERO 250',name:'ريدبول زيرو 250 مل',qty:1,amount:55,cat:'drinks',unhealthy:true},{raw:'KOFTA',name:'كفتة بقري',qty:1,amount:200,cat:'meat',unhealthy:false}],total:300,count:3,points:100});
  t('اتقرت بالكلام المطبوع', x.run("scan.items[0].raw")==='RB ZERO 250'&&x.run("scan.readTot")===300);
  const c=txt(x.run("scanCheckHtml()"));
  t('مراجعة الإجمالي: فيه صنف ناقص والفرق', c.indexOf('الفرق 45')>-1,c);
  t('مراجعة العدد: كاتبة 3 واتقرى 2', c.indexOf('كاتبة 3 صنف')>-1&&c.indexOf('اتقرى 2')>-1);
  t('النقط: «اتدفع 100 نقط — اختار الفاوتشر» من غير ما يختار', c.indexOf('اتدفع 100 نقط')>-1&&x.run("scanVchs().length")===0);
  x.run("app.iset(0,'name','ريد بول');app.setItemCat(0,'stimulants');app.iset(1,'name','كفتة');app.scanAccount('cash');app.saveReceipt();");
  t('اتعلّم: الكلام المطبوع ← الاسم والتصنيف بتوعك', x.run("JSON.stringify(D.scanLearn['rb zero 250'])")==='{"n":"ريد بول","c":"stimulants"}',x.run("JSON.stringify(D.scanLearn)"));
  t('الكلام المطبوع مش متسجل في الفاتورة ولا في العملية', x.run("JSON.stringify(D.txns[0].items)").indexOf('raw')<0&&x.run("JSON.stringify(D.ops)").indexOf('RB ZERO')<0);
  t('اقتراح «أقلله» للصنف اللي مش صحي: مستني رأيك ومش متحسب', x.run("D.cutSug[lvKey('ريد بول')].s")==='less'&&x.run("(D.cutPick||{})[lvKey('ريد بول')]")===undefined&&x.run("D.cutSug[lvKey('كفتة')]")===undefined&&!x.run("lvOn()"));
  await read(x,{merchant:'بقالة',items:[{raw:'RB ZERO 250',name:'ريدبول زيرو',qty:1,amount:50,cat:'drinks'}]});
  t('المرة الجاية: بييجي بالاسم والتصنيف بتوعك على طول', x.run("scan.items[0].name")==='ريد بول'&&x.run("scan.items[0].cat")==='stimulants');
  // ضيف صورة كمان: الأصناف الجديدة بس
  x.run(reply({items:[{raw:'CHIPS',name:'شيبسي',qty:1,amount:25,cat:'snacks'}],total:75})+"app.addPhoto({files:[{}],value:''})");for(let i=0;i<12;i++)await tick();
  t('«ضيف صورة كمان»: الصنف الجديد اتضاف للي قبله', x.run("scan.items.length")===2&&x.run("scan.items[1].name")==='شيبسي'&&x.run("scan.imgs.length")===2);
  t('الزرار ظاهر في المراجعة', x.V().indexOf('صوّر الباقي')>-1);
}
// --- تعديل من غير تغيير لفاتورة قديمة: ولا حاجة اتغيرت (ومفيش scanLearn فاضي)
{const x=mk();x.run("app.go('scan');scan={stage:'review',items:[{name:'عصير',amount:10,cat:'drinks'}],merchant:'م',date:'2026-11-20',account:'cash',err:''};app.saveReceipt();");
  const id=x.run("D.txns.find(t=>t.merchant==='م').id"), a=x.run("JSON.stringify(D.txns)");
  x.run("app.startTxnEdit({stopPropagation(){}},'"+id+"');app.saveReceipt();");
  t('تعديل فاتورة من غير تغيير: الحركات زي ما هي', x.run("JSON.stringify(D.txns)")===a&&x.run("D.scanLearn")===undefined);}

// --- الصور
{const x=mk();x.run("ghToken='tok';ghGist='g1';globalThis.__api=[];ghApi=async(p,o)=>{__api.push([p,(o&&o.method)||'GET']);return {id:'img1',files:{'receipt-1.txt':{content:'small'}}};};");
  await read(x,{merchant:'كارفور',items:[{name:'عصير',qty:1,amount:20,cat:'drinks'}]});
  x.run("app.scanAccount('cash');app.saveReceipt();imgUpload();");for(let i=0;i<6;i++)await tick();
  const e=JSON.parse(x.run("JSON.stringify(D.rcImgs[0])"));
  t('الصورة اترفعت في gist لوحده والفاتورة شايلة رقمه بس', e&&e.g==='img1'&&x.run("JSON.stringify(D.txns)").indexOf('small')<0&&x.run("Object.keys(imgQ()).length")===0);
  t('بتتمسح بعد 3 شهور', e.until==='2027-02-28');
  const tid=x.run("D.txns.find(t=>t.merchant==='كارفور'&&t.date>='2026-11-29').id");
  x.run("app.go('log');openTxn='"+tid+"';render();");t('زرار «صورة الفاتورة» في السجل', x.V().indexOf('صورة الفاتورة')>-1);
  x.run("app.imgOpen('"+tid+"')");for(let i=0;i<6;i++)await tick();t('بتتفتح', x.run("imgView&&imgView.imgs&&imgView.imgs[0]")==='small');
  x.run("app.imgClose();D.rcImgs[0].until='2026-11-01';");x.run("imgSweep()");for(let i=0;i<6;i++)await tick();
  t('عدّت المدة: اتمسحت من GitHub ومن البيانات', x.run("JSON.stringify(__api)").indexOf('"/gists/img1","DELETE"')>-1&&x.run("D.rcImgs.length")===0);}
{const x=mk();await read(x,{merchant:'م',items:[{name:'عصير',qty:1,amount:20,cat:'drinks'}]});x.run("app.scanAccount('cash');app.saveReceipt();");
  t('من غير مزامنة: الصورة مابتتحفظش', !x.run("(D.rcImgs||[]).length"));}

// --- التنبيهات وانت بتكتب
{const x=mk();x.run("app.go('scan');scan={stage:'review',items:[{name:'',amount:40,cat:''}],merchant:'بقالة',date:'2026-11-29',account:'cash',err:''};render();");
  x.run("app.iset(0,'name','شيبسي')");
  t('وانت بتكتب الاسم: التصنيف من آخر مرة اتحط على طول', x.run("scan.items[0].cat")==='snacks'&&x.els['rsub0'].innerHTML.indexOf('سناكس')>-1);
  t('ومكان كان أرخص فيه بيظهر', x.els['rsim0'].innerHTML.indexOf('كان أرخص في')>-1&&x.els['rsim0'].innerHTML.indexOf('كارفور')>-1);
  x.run("app.setItemCat(0,'grocery')");t('تصنيف غير آخر مرة: «اخترت له قبل كده»', x.V().indexOf('اخترت له قبل كده')>-1);}
// --- صنف بتصنيفين
{const x=mk();const c0=x.B('me','cash');x.run("app.go('home');alertsOpen=true;render();");
  t('تنبيه «صنف بتصنيفين»', x.V().indexOf('صنف بتصنيفين')>-1);
  x.run("app.goCatDup();");t('الإعدادات بتوري التصنيفين بعددهم', x.V().indexOf('أصناف بأكتر من تصنيف')>-1);
  x.run("app.catDupSet('ريد بول','stimulants')");
  t('اختار «منبهات»: كل المرات اتظبطت والفلوس زي ما هي', x.run("D.txns.filter(t=>(t.items||[]).some(i=>i.name==='ريد بول')).every(t=>t.items[0].cat==='stimulants')")&&x.run("catDupes().length")===0&&x.B('me','cash')===c0);}
// --- أرخص في مكان تاني
{const x=mk();
  t('سعر الوحدة: 25 في كارفور قصاد 30 في البقالة', JSON.stringify(x.run("JSON.stringify(itemCheaper('ريد بول',60,2,'بقالة'))"))&&x.run("itemCheaper('ريد بول',60,2,'بقالة').price")===25);
  t('نفس المكان: مفيش', x.run("itemCheaper('ريد بول',60,2,'كارفور')")===null);
  t('الرسوم والحاجة اللي بتتوزن مالهاش مقارنة', x.run("itemCheaper('رسوم خدمة',60,1,'م')")===null&&x.run("itemCheaper('طماطم',60,1,'م',null,'produce')")===null);
  const h=txt(x.run("cheapSumHtml({from:'2026-11-01',to:'2026-11-30'})"));t('الملخص: «كان ممكن توفر 10»', h.indexOf('كان ممكن توفر 10')>-1,h);}
// --- أقلله / أبطّله
{const x=mk({cutCat:{snacks:'harm'},cutLv:[{id:'harm',label:'مضر'}],cutItem:{x:'harm'}});
  t('الدرجات القديمة اتشالت', x.run("D.cutCat")===undefined&&x.run("D.cutLv")===undefined&&x.run("D.cutItem")===undefined&&x.run("JSON.stringify(D.cutPick||{})")==='{}'&&x.run("JSON.stringify(D.cutSug||{})")==='{}');
  x.run("app.lvSetItem('ريد بول','less');app.lvSetItem('شيبسي','quit');app.go('home');render();");const v=txt(x.V());
  t('الرئيسية: «أقلله» بالمرات والأعمدة', v.indexOf('الحاجات اللي بتقللها')>-1&&v.indexOf('أقلله')>-1&&/aria-label="آخر /.test(x.V()));
  t('«أبطّله»: بقالك كام يوم من غيره وأطول مدة', v.indexOf('شيبسي')>-1&&v.indexOf('بقالك 57 يوم من غيره')>-1,v.slice(v.indexOf('شيبسي'),v.indexOf('شيبسي')+80));
  x.run("app.lvSetItem('ريد بول','')");t('«لأ»: مابيتقترحش تاني', x.run("D.cutPick[lvKey('ريد بول')]")==='none'&&(x.run("lvSuggest('ريد بول')"),x.run("D.cutPick[lvKey('ريد بول')]"))==='none'&&!x.run("(D.cutSug||{})[lvKey('ريد بول')]"));
  x.run("app.goCut();");t('الإعدادات: القايمة بـ«أقلله / أبطّله / لأ»', x.V().indexOf('الحاجات اللي بتقللها')>-1&&x.V().indexOf('>لأ<')>-1&&x.V().indexOf('ولا حاجة')<0);
  x.run("fetch=async(u,o)=>{const tx=JSON.parse(o.body).messages[0].content[0].text, m=/(\\d+)\\. شيبسي/.exec(tx);return {status:200,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({unhealthy:m?[Number(m[1])]:[]})}]})};};D.cutPick={};D.cutSug={};app.lvSuggestOld()");for(let i=0;i<10;i++)await tick();
  t('«اقترح» من الأصناف القديمة: اقتراح مستني رأيك', x.run("D.cutSug[lvKey('شيبسي')].s")==='less'&&x.run("D.cutPick[lvKey('شيبسي')]")===undefined&&x.run("D.lvSugDone")===true);}
done();
})();
