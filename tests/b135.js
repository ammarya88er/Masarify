// الدفعة D: شاشة «التقفيل» — الكارت البني بكلام كارت الرئيسية، «بتقفل لحد … غيّر»، «ابعته كـ صورة / PDF»،
// «اقفل الفترة» بيفتح الاختيار، «تقفيلات قبل كده»، ومفيش طباعة
const {boot,seed,t,done}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,8,22,9);   // 22 سبتمبر
const fl=(id,amt,date,acc)=>({id,book:'office',kind:'float',amount:amt,account:acc||'ocash',date});
const ex=(id,amt,date,acc)=>({id,book:'office',kind:'expense',amount:amt,account:acc||'ocash',date,item:'ورق',ocat:'c1'});
const S=(txns,o)=>{const s=seed(Object.assign({txns},o||{}));s.accounts.forEach(a=>a.openingOffice=0);return s;};
const open=run=>run("app.setBook('office');app.goClose();");
{ // معاك رصيد: أخضر، «كله في …» لما الفلوس في حساب واحد، ومفيش «رصيد مرحّل» وهو صفر
  const {run,V}=boot(S([fl('f',1000,'2026-09-05'),ex('e',300,'2026-09-06')]),NOW);
  open(run);const v=V(), sv=strip(v);
  t('«رصيد العهدة معاك» والرقم أبيض', /<div class="hl">رصيد العهدة معاك<\/div>\s*<div class="hb">700<\/div>/.test(v));
  t('«من … لحد …»', /من 5 سبتمبر لحد النهارده/.test(sv), (sv.match(/من [^ ]+ [^ ]+ لحد [^ ]+/)||[''])[0]);
  t('«استلمت» و«صرفت»، ومن غير «رصيد مرحّل» وهو صفر', /استلمت 1,000 صرفت 300/.test(sv)&&v.indexOf('<div class="pn">رصيد مرحّل</div>')<0);
  t('«كله في كاش العهدة»', sv.indexOf('كله في كاش العهدة')>-1);
  t('«بتقفل لحد النهارده» و«غيّر»، والتاريخ مقفول', /بتقفل لحد النهارده غيّر/.test(sv)&&v.indexOf('app.setCloseTo')<0);
  run("app.closeDt();");
  t('«غيّر» بيفتح النهارده / إمبارح', V().indexOf("app.setCloseTo('2026-09-21')")>-1);
  run("app.setCloseTo('2026-09-21');");
  t('اختار إمبارح: «بتقفل لحد إمبارح»', /بتقفل لحد إمبارح/.test(strip(V())));
  t('التقرير زي ما هو تحت الكارت', /الرصيد/.test(sv)&&/1,000 إجمالي الرصيد/.test(sv)&&/المنصرف/.test(sv)&&/300 إجمالي المنصرف/.test(sv));
  /* ابعته كـ صورة / PDF، والاختيار بيتفتكر */
  t('«ابعته كـ» صورة متختارة من الأول، والزرارين', /ابعته كـ صورة PDF ابعت المفصّل ابعت المختصر/.test(sv)&&/chip sm on" onclick="app.setRepFmt\('img'\)/.test(v));
  run("app.setRepFmt('pdf');");
  t('PDF اتختار واتحفظ على الجهاز', run("repFmt")==='pdf'&&/chip sm on" onclick="app.setRepFmt\('pdf'\)/.test(V())&&run("localStorage.getItem(KP+'repfmt')")==='pdf');
  /* اقفل الفترة: بيفتح الاختيار، «الباقي ينتقل» الأول، «أكّد — اقفل لحد …» و«إلغاء» */
  t('قبل ما تدوس: زرار «اقفل الفترة» بس', V().indexOf('app.closeTog()">اقفل الفترة<')>-1&&V().indexOf('id="closebtn"')<0);
  run("app.closeTog();");let w=V();
  t('بعد ما تدوس: الاختيار و«الباقي ينتقل» متختار', w.indexOf('id="closebtn"')>-1&&run("closeMode")==='carry'&&/أكّد — اقفل لحد إمبارح/.test(strip(w))&&w.indexOf('app.closeTog()">إلغاء<')>-1);
  run("app.setCloseMode('settle');app.closeTog();");
  t('«إلغاء» بيقفله ويرجّع الاختيار', run("closeOpen")===false&&run("closeMode")==='carry'&&V().indexOf('id="closebtn"')<0);
  run("app.closeTog();app.closeDt();app.go('home');app.goClose();");
  t('لما تخرج وترجع: كله مقفول', run("closeOpen")===false&&run("closeDtOpen")===false);
}
{ // عليها ليك: أحمر؛ والفلوس في أكتر من حساب: سطر لكل حساب
  const {run,V}=boot(S([fl('f',200,'2026-09-05'),fl('g',100,'2026-09-05','cib'),ex('e',500,'2026-09-06','cash'),ex('x',50,'2026-09-07')]),NOW);
  open(run);const v=V(), sv=strip(v);
  t('«العهدة عليها ليك» والرقم أحمر', /<div class="hl">العهدة عليها ليك<\/div>\s*<div class="hb red">/.test(v), (v.match(/<div class="hl">[^]*?<div class="hb[^>]*>[^<]*/)||[''])[0]);
  t('سطر لكل حساب فيه فلوس', (v.match(/class="hx"/g)||[]).length>=2&&sv.indexOf('كله في')<0, sv.slice(0,300));
}
{ // خلصت بالظبط، و«رصيد مرحّل» لما مش صفر، و«تقفيلات قبل كده»
  const C=[{id:'c1',from:'2026-08-01',to:'2026-08-15',opening:0,floats:500,spent:500,result:0,settled:false,closedAt:'2026-08-15'},
    {id:'c2',from:'2026-08-16',to:'2026-08-31',opening:0,floats:600,spent:400,result:200,settled:false,closedAt:'2026-08-31'}];
  const {run,V}=boot(S([fl('a',500,'2026-08-02'),ex('b',500,'2026-08-03'),fl('c',600,'2026-08-20'),ex('d',400,'2026-08-21'),ex('e',200,'2026-09-03')],
    {closings:C,lastClose:'2026-08-31'}),NOW);
  open(run);let v=V(), sv=strip(v);
  t('«العهدة خلصت بالظبط»', /<div class="hl">العهدة خلصت بالظبط<\/div>/.test(v));
  t('«رصيد مرحّل» 200 لما مش صفر', v.indexOf('<div class="pn">رصيد مرحّل</div><div class="pv grn">200</div>')>-1);
  t('«تقفيلات قبل كده» (مش «سابقة») من غير الخط البنفسجي', sv.indexOf('تقفيلات قبل كده')>-1&&sv.indexOf('سابقة')<0&&v.indexOf('#8C7BF0"></span>')<0);
  t('سطر التقفيل: «من … لحد …»', sv.indexOf('من 16 أغسطس لحد 31 أغسطس')>-1);
  t('كل سطر بيقول صرفت كام وإيه اللي حصل', sv.indexOf('صرفت 400 · فضل معاك 200 · اتنقل')>-1&&sv.indexOf('صرفت 500 · خلصت بالظبط')>-1, sv.slice(sv.indexOf('تقفيلات قبل كده'),sv.indexOf('تقفيلات قبل كده')+200));
  run("app.viewClose('c2');");v=V();
  t('التقفيل المفتوح بنفس الكلمات: «رصيد العهدة معاك» مش «باقي معاك»', strip(V()).indexOf('رصيد العهدة معاك')>-1&&strip(V()).indexOf('باقي معاك')<0&&strip(V()).indexOf('مطلوب ليك')<0);
  t('آخر تقفيل: تقريره وزرارين البعت و«تراجع» جواه', v.indexOf("app.sendRep('full','2026-08-16','2026-08-31')")>-1&&v.indexOf("app.askDel('undoclose')")>-1);
  run("app.viewClose('c1');");v=V();
  t('تقفيل أقدم: من غير «تراجع»', v.indexOf("app.sendRep('short','2026-08-01','2026-08-15')")>-1&&v.indexOf("app.askDel('undoclose')")<0);
  /* اقفل الفترة من الشاشة الجديدة: الفورم بيتقفل بعدها */
  run("app.closeTog();closeTo='2026-09-21';app.closePeriod();");
  t('اتقفلت، والفورم اتقفل', run("D.closings.length")===3&&run("closeOpen")===false&&run("D.lastClose")==='2026-09-21');
}
{ // تقفيل فضل فيه فلوسك على المكتب (own): «كانت عليها ليك» مش «خلصت بالظبط»
  const C=[{id:'c1',from:'2026-08-01',to:'2026-08-31',opening:0,floats:500,spent:560,result:0,settled:false,closedAt:'2026-08-31',own:60}];
  const T=[fl('a',500,'2026-08-02'),ex('b',560,'2026-08-03'),ex('e',100,'2026-09-03')];
  let b=boot(S(T,{closings:C,lastClose:'2026-08-31'}),NOW);open(b.run);
  t('لسه ماوصلتش: «كانت عليها ليك 60 · لسه ماوصلتكش»', strip(b.V()).indexOf('صرفت 560 · كانت عليها ليك 60 · لسه ماوصلتكش')>-1, strip(b.V()).slice(strip(b.V()).indexOf('تقفيلات قبل كده')));
  b=boot(S(T,{closings:C,lastClose:'2026-08-31',floatLoans:[{id:'l1',oldCl:'c1',dir:'take',amount:60,date:'2026-09-05'}]}),NOW);open(b.run);
  t('وصلت: «· اتسدد»', strip(b.V()).indexOf('صرفت 560 · كانت عليها ليك 60 · اتسدد')>-1);
}
{ // فلوسك (own) والسداد: «اتسدد» بس لما فلوسك توصلك؛ والرقم هو رقم التقرير
  const mk=(c,fls)=>{const b=boot(S([fl('a',500,'2026-08-02'),ex('b',560,'2026-08-03'),ex('e',100,'2026-09-03')],{closings:[Object.assign({id:'c1',from:'2026-08-01',to:'2026-08-31',opening:0,floats:500,spent:560,closedAt:'2026-08-31'},c)],lastClose:'2026-08-31',floatLoans:fls||[]}),NOW);open(b.run);const v=strip(b.V());return v.slice(v.indexOf('تقفيلات قبل كده'));};
  t('سداد التقفيل مابيسددش فلوسك', mk({result:0,own:300,settled:true}).indexOf('كانت عليها ليك 300 · لسه ماوصلتكش')>-1);
  t('فضل في الحسابات وليك فلوس: رقم التقرير وفلوسك', mk({result:300,own:100,settled:false}).indexOf('فضل معاك 200 · اتنقل · وفلوسك 100 لسه ماوصلتكش')>-1, mk({result:300,own:100}));
  t('الحسابات بالسالب وفلوسك: الاتنين في رقم واحد زي التقرير', mk({result:-100,own:300,settled:false},[{id:'l',oldCl:'c1',dir:'take',amount:300,date:'2026-09-05'}]).indexOf('كانت عليها ليك 400 · اتنقل')>-1);
}
{ // اقفل الفترة: كل اختياراتها بترجع لأولها من أي طريق (مش «إلغاء» بس)
  const {run,V}=boot(S([fl('f',1000,'2026-09-05'),ex('e',300,'2026-09-06')]),NOW);
  open(run);run("app.closeTog();app.setCloseMode('settle');closeFee=true;closeFeeAmt='5';closeTo='2026-09-21';render();app.go('home');app.go4();");
  t('رجعت من الشريط: «الباقي ينتقل» والنهارده ومفيش رسوم', run("closeMode")==='carry'&&run("closeTo")==='2026-09-22'&&run("closeFee")===undefined&&run("closeFeeAmt")===''&&run("closeOpen")===false);
}
{ // «رصيد مرحّل» بالسالب أحمر
  const C=[{id:'c1',from:'2026-08-01',to:'2026-08-31',opening:0,floats:500,spent:600,result:-100,settled:false,closedAt:'2026-08-31'}];
  const {run,V}=boot(S([fl('a',500,'2026-08-02'),ex('b',600,'2026-08-03'),fl('c',300,'2026-09-03')],{closings:C,lastClose:'2026-08-31'}),NOW);
  open(run);t('رصيد مرحّل بالسالب أحمر', /<div class="pn">رصيد مرحّل<\/div><div class="pv red">-?100<\/div>/.test(V()), (V().match(/رصيد مرحّل<\/div><div[^<]*/)||[''])[0]);
}
{ // سنة تانية: التاريخ بسنته
  const {run,V}=boot(S([fl('a',500,'2025-12-20'),ex('b',100,'2025-12-21')]),NOW);
  open(run);t('الفترة من سنة فاتت: «من 20 ديسمبر 2025»', strip(V()).indexOf('من 20 ديسمبر 2025 لحد النهارده')>-1, (strip(V()).match(/من [^ ]+ [^ ]+ [^ ]+ لحد/)||[''])[0]);
}
{ // ملف الـ PDF: صفحة واحدة مكتوبة صح
  const {run}=boot(S([]),NOW);
  const r=JSON.parse(run(`(()=>{const b=pdfBytes(new Uint8Array([255,216,255,217]),100,200);let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);
    const x=s.indexOf('xref'), off=[...s.slice(x).matchAll(/(\\d{10}) 00000 n/g)].map(m=>Number(m[1])), ok=off.every((o,k)=>s.slice(o).indexOf((k+1)+' 0 obj')===0);
    return JSON.stringify({h:s.slice(0,8),e:s.trim().slice(-5),ok,sx:Number(s.slice(s.indexOf('startxref')+10).split('\\n')[0])===x,n:off.length});})()`));
  t('PDF: الأول والآخر والفهرس صح', r.h==='%PDF-1.4'&&r.e==='%%EOF'&&r.ok&&r.sx&&r.n===5, JSON.stringify(r));
}
{ // الرئيسية والإعدادات: نفس الكلمة «اقفل الفترة»
  const src=require('fs').readFileSync(__dirname+'/s0.js','utf8');
  t('مفيش «قفّل الفترة»', src.indexOf('قفّل الفترة')<0);
}
done();
