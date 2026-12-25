// المرحلة 2 — الدفعة 4: فورم الإضافة في كروت، «فيها حاجة تانية؟»، ومراجعة الفاتورة زي التصميم
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,11,6,9);
const strip=v=>v.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const fs=require('fs');const html=fs.readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
const exp=(run,acc)=>run("app.go('add');app.setKind('expense');app.setAccount('"+acc+"');app.setCat('other');app.dset('amount','100');");

// --- فلوسي: «فيها حاجة تانية؟» لازم تتجاوب، و«لأ» بتفتح الحفظ
{const x=boot(seed(),NOW);const run=x.run;
  exp(run,'cash');let v=x.V();
  t('السؤال ظاهر من غير اختيار، وتحته الاختيارات', v.indexOf('فيها حاجة تانية؟')>-1&&run("draft.extra")===undefined&&/class="moreh">خصم، فلوس ليا عند حد، جزء من العهدة، جزء من حساب تاني</.test(v)&&v.indexOf('ملاحظة (اختياري)')>-1);
  t('مفيش «فيها خصم؟» ولا «دي ليك عند حد؟» ولا «فيه جزء من كاش العهدة؟» لوحدهم', v.indexOf('فيها خصم؟')<0&&v.indexOf('دي ليك عند حد؟')<0&&v.indexOf('فيه جزء من كاش العهدة؟')<0);
  t('الحفظ مقفول لحد ما تجاوب', run("entryOk()")===false);
  run("app.setExtra(false);");
  t('«لأ»: الحفظ اتفتح والأسئلة القديمة بقت لأ', run("entryOk()")===true&&run("draft.hasDisc===false&&draft.owed===false&&draft.fromFloat===false"));
  run("app['saveEntry']();");t('اتحفظ', run("D.txns.length")===1&&run("D.txns[0].amount")===100);
  t('«فيها حاجة تانية؟» وعلامة الملاحظة مش جوه العملية المتسجلة', run("(()=>{const d=D.ops[D.txns[0].op].d;return d.extra===undefined&&!('note' in d);})()"));
}
// --- «أيوه» من غير ما تختار حاجة: الحفظ مقفول؛ والاختيارات بتتقفل وتتفتح
{const x=boot(seed(),NOW);const run=x.run;
  exp(run,'cash');run("app.setExtra(true);");let v=x.V();
  t('«أيوه»: «اختار اللي فيها» والزراير بحدود متقطعة', v.indexOf('اختار اللي فيها:')>-1&&(v.match(/class="chip sm mchip"/g)||[]).length===4);
  t('«أيوه» من غير اختيار: الحفظ مقفول', run("entryOk()")===false);
  run("app.dset('note','غدا');");
  t('الملاحظة لوحدها مش إجابة: الحفظ لسه مقفول', run("entryOk()")===false);
  run("app.xtra('disc');app.dset('discAmt','20');app.dset('note','عشا');app['saveEntry']();");
  t('الخصم والملاحظة اتسجلوا', run("D.txns[0].amount")===80&&run("D.txns[0].note")==='عشا');
}
// --- «فلوس ليا عند حد»: «متقسمة / كلها ليا عند حد» من غير اختيار
{const x=boot(seed(),NOW);const run=x.run;
  exp(run,'cash');run("app.setExtra(true);app.xtra('owed');");
  t('النوع من غير اختيار والحفظ مقفول', run("draft.owedKind")===undefined&&run("entryOk()")===false&&x.V().indexOf('app.setOwedKind')>-1);
  run("app.setOwedKind('share');draft.owedPeople=[{name:'سامي',amount:'40'}];render();app['saveEntry']();");
  t('متقسمة: اتسجل على سامي 40', run("D.owed.length")===1&&run("D.owed[0].amount")===40);
  // تعديل العملية: «أيوه» متعلّمة لوحدها، والحفظ من غير تغيير مابيغيرش حاجة
  const id=run("D.txns[0].id"), pre=run("JSON.stringify(D.txns)");
  run("app.go('log');app.startTxnEdit({stopPropagation(){}},'"+id+"');");
  t('تعديل: «فيها حاجة تانية؟» = أيوه و«فلوس ليا عند حد» متعلّمة', run("draft.extra")===true&&/mchip on" onclick="app\.xtra\('owed'\)/.test(x.V()));
  run("app['saveEntry']();");t('حفظ التعديل من غير تغيير: ولا حركة اتغيرت', run("JSON.stringify(D.txns)")===pre);
}
// --- «لأ» بعد «أيوه» بتشيل كل اللي اتختار
{const x=boot(seed(),NOW);const run=x.run;
  exp(run,'cash');run("app.setExtra(true);app.xtra('disc');app.dset('discAmt','10');app.dset('note','س');app.setExtra(false);");
  t('«لأ» شالت الخصم وسابت الملاحظة', run("draft.hasDisc===false&&draft.discAmt===''&&draft.note==='س'"));
}
// --- ملاحظة جاية من برّه (رسالة البنك): بتبان في خانتها، والسؤال لسه مستني إجابة
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');draft.note='من الرسالة';render();");
  t('الملاحظة اللي اتملت لوحدها باينة والسؤال من غير إجابة', run("draft.extra")===undefined&&x.V().indexOf('value="من الرسالة"')>-1);
}
// --- الدخل والتحويل: الملاحظة لوحدها زي ما هي
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('income');");let v=x.V();
  t('الدخل: «ملاحظة (اختياري)» ومفيش «فيها حاجة تانية؟»', v.indexOf('ملاحظة (اختياري)')>-1&&v.indexOf('فيها حاجة تانية؟')<0);
}
// --- الكروت، الرسوم لوحدها، والمبلغ في الكارت الغامق
{const x=boot(seed(),NOW);const run=x.run;
  exp(run,'cib');run("app.setHasFee(true);");let v=x.V();
  t('كل سؤال في كارت', (v.match(/class="fcard"/g)||[]).length>=6);
  t('الرسوم في كارت لوحدها، قبل «فيها حاجة تانية؟»', v.indexOf('فيها عمولات ورسوم؟')>-1&&v.indexOf('فيها عمولات ورسوم؟')<v.indexOf('فيها حاجة تانية؟'));
  t('المبلغ: «المبلغ» فوقه، وتحته اللي هيتخصم بالرسوم', /class="money amtc"[^>]*data-l="المبلغ"/.test(v)&&/id="amtfeehint">هيتخصم من حساب CIB <span class="n">100\.50<\/span> بالرسوم/.test(v));
  run("app.dset('amount','200');");t('بيتحدّث مع المبلغ', /<span class="n">200\.50<\/span>/.test(x.els['amtfeehint'].innerHTML));
  t('المبلغ آخر حاجة قبل الحفظ (والفاوتشرات بينهم)', v.indexOf('class="money amtc"')>v.indexOf('app.setDate')&&v.indexOf('id="entrysave"')>v.indexOf('class="money amtc"'));
}
// --- التاريخ: «النهارده / إمبارح / يوم تاني»
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');");let v=x.V();
  t('«يوم تاني» بأيقونة النتيجة، وخانة التاريخ جوّاه', /class="chip sm dpick"><svg[^]*?<\/svg>يوم تاني<input type="date"/.test(v)&&v.indexOf('class="drow d3"')>-1);
  run("app.setDate('2026-11-20');");v=x.V();
  t('يوم تاني اتختار: مكتوب عليه ومتعلّم', /class="chip sm dpick on"><svg[^]*?<\/svg>20 نوفمبر<input/.test(v));
  run("app.setDate('2025-11-20');");t('سنة تانية: السنة معاه', /<\/svg>20 نوفمبر 2025<input/.test(x.V()));
}
// --- الاختيار اللي اتلمّ: الاسم بخط عريض و«غيّر»
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.shutRow('acct');app.setAccount('cash');");
  t('«دفعت من إيه؟ كاش [غيّر]»', /<div class="pkd"><b onclick="app\.openRow\('acct'\)">كاش · <span class="n">[\d,.]+<\/span><\/b><button class="chip sm pkch" onclick="app\.openRow\('acct'\)">غيّر<\/button><\/div>/.test(x.V()));
  run("app.openRow('acct');");t('«غيّر» بيفتح الحسابات', x.V().indexOf("app.setAccount('cib')")>-1);
}
// --- المكتب: «المبلغ ده جالي أنا» و«جزء من فلوسي» جوه «فيها حاجة تانية؟»
{const x=boot(seed(),NOW);const run=x.run;
  run("app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('ocash');app.oSet('item','ورق');app.oCat('c1');app.oSet('amount','500');");let v=x.V();
  t('المكتب: السؤال والاختيارات', v.indexOf('فيها حاجة تانية؟')>-1&&/class="moreh">المبلغ ده جالي أنا، جزء من فلوسي، جزء من حساب تاني، خرج من العهدة مبلغ مختلف، المحل أو المكان</.test(v)&&v.indexOf('ملاحظة (اختياري)')>-1&&v.indexOf('المبلغ ده جالي أنا؟')<0&&v.indexOf('فيه جزء من فلوسك؟')<0&&v.indexOf('ملاحظات (اختياري)')<0);
  t('المكتب: الحفظ مقفول لحد ما تجاوب', run("oOk()")===false);
  run("app.oSetExtra(true);app.oXtra('place');app.oSet('place','مكتبة');app.oSet('onote','للطابعة');");
  t('المكتب: «المحل أو المكان» اتفتحت والحفظ اتفتح', /<label class="f">المحل أو المكان<\/label>/.test(x.V())&&run("oOk()")===true);
  run("app.oSave();");t('المكتب: البند اتسجل بالملاحظة والمكان', run("D.txns.some(z=>z.book==='office'&&z.item==='ورق'&&z.amount===500&&z.note==='للطابعة'&&z.place==='مكتبة')"));
}
{const x=boot(seed(),NOW);const run=x.run;
  run("app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('ocash');app.oSet('item','ورق');app.oCat('c1');app.oSet('amount','500');app.oSetExtra(true);app.oXtra('mine');");
  t('«جزء من فلوسي»: «كلها / جزء منها» من غير اختيار', x.V().indexOf("app.oMineAll('all')")>-1&&run("oMineSel()")==='');
  run("app.oSetExtra(false);");t('«لأ» شالت «جزء من فلوسي»', run("draftO.mine===false&&draftO.toMe===false&&draftO.extra===false")&&run("oOk()")===true);
}
// --- الفاتورة: الكارت، الصنف من غير تصنيف، «ضيف صنف / صوّر الباقي»، والتاريخ والمحل في سطر
const rec=(run,o)=>run("app.go('scan');scan=Object.assign({stage:'review',items:[{name:'زيت',amount:300,cat:'grocery'},{name:'صوص',amount:40,cat:''}],merchant:'محل',date:yesterday(),account:'cash',err:'',voucherId:'',voucherAmt:'',oitem:'',ocat:'',disc:'',people:[{name:'',amount:''}]},"+(o||'{}')+");render();");
{const x=boot(seed(),NOW);const run=x.run;
  rec(run);let v=x.V();
  t('الهيدر: اسم المحل و«إمبارح · صنفين»', /<div class="rh"><b[^>]*>محل<\/b><div[^>]*>إمبارح · /.test(v));
  t('الصنف من غير تصنيف متعلّم و«اختار تصنيف»', (v.match(/class="rl r1 rneed"/g)||[]).length===1&&v.indexOf('>اختار تصنيف<')>-1);
  t('«صنف ناقص أو الفاتورة طويلة؟» و«ضيف صنف» و«صوّر الباقي»', /class="fcard radd"><span>صنف ناقص أو الفاتورة طويلة؟<\/span>/.test(v)&&v.indexOf('>ضيف صنف<')>-1&&v.indexOf('صوّر الباقي')>-1);
  t('«التاريخ · المحل»: «إمبارح · محل» و«غيّر»', /التاريخ · المحل<\/label>\s*<div class="pkd"><b onclick="app\.scanDpOpen\(\)">إمبارح · <bdi>محل<\/bdi><\/b>/.test(v)&&v.indexOf('app.scanDate')<0);
  run("app.scanDpOpen();");v=x.V();t('«غيّر»: التاريخ وخانة المحل', v.indexOf('app.scanDate')>-1&&v.indexOf('app.scanMerchant(this.value)')>-1);
  t('«فيها حاجة تانية؟»: قسّمها مع ناس وجزء من العهدة وجزء من حساب تاني', /class="moreh">قسّمها مع ناس، جزء من العهدة، جزء من حساب تاني</.test(v)&&v.indexOf('قسّم المبلغ مع ناس؟')<0);
  run("app.setItemCat(1,'other');");t('الحفظ مقفول لحد ما تجاوب', run("scanSaveOk()")===false);
  run("app.scanExtra(true);app.scanXtra('split');scan.people=[{name:'سامي',amount:'50'}];render();");
  t('«قسّمها مع ناس»: الأسماء ظهرت', x.V().indexOf("app.scanPerson(0,'name'")>-1&&run("scan.split")===true);
  run("app['saveReceipt']();");t('الفاتورة اتسجلت وسامي عليه 50', run("D.txns.some(z=>z.items&&z.items.length===2)")&&run("D.owed.some(o=>o.who==='سامي'&&o.amount===50)"));
}
{const x=boot(seed(),NOW);const run=x.run;
  rec(run,"{manual:true,dateWarn:true}");const v=x.V();
  t('فاتورة بإيدك: من غير «صوّر الباقي»', v.indexOf('>صنف ناقص؟<')>-1&&v.indexOf('صوّر الباقي')<0);
  t('التاريخ مش واضح: الخانة مفتوحة والتحذير ظاهر', v.indexOf('app.scanDate')>-1&&v.indexOf('اتأكد من التاريخ')>-1);
}
{const x=boot(seed(),NOW);const run=x.run;
  rec(run,"{account:'cib'}");run("app.scanExtra(false);");
  t('فاتورة من البنك: الرسوم في كارت لوحدها', /<div class="fcard"><div class="ynq"><span>فيها عمولات ورسوم؟/.test(x.V()));
}
// --- الكلام: «نصيب المكتب» باسم الدفتر في التبديل مع العهدة
{const x=boot(seed({bookName:'الشغل'}),NOW);
  t('«نصيب العهدة» اتشالت من الكلام اللي بيظهر', html.split('\n').filter(l=>l.indexOf('نصيب العهدة')>-1&&!/^\s*\/\*/.test(l)).length===0);
  t('التبديل: «نصيب» + اسم الدفتر', x.run("swapHint('put','cib')").indexOf('نصيب '+x.run("bookName()"))>-1);
}
// --- مراجعة الدفعة: سطر الرسوم بيحسب الجزء من حساب تاني، والمكتب ليه نفس السطر
{const x=boot(seed(),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('cib');app.setCat('other');app.dset('amount','3000');app.setHasFee(true);app.dset('feeAmt','2');app.setExtra(true);app.xtra('part');app.partAcc('entry','cash');app.partSetAmt('entry','1000');");
  t('جزء من الكاش: اللي هيتخصم من البنك 2,002 مش 3,002', /هيتخصم من حساب CIB <span class="n">2,002<\/span> بالرسوم/.test(x.els['amtfeehint'].innerHTML));
}
{const x=boot(seed(),NOW);const run=x.run;
  run("app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('cib');app.oSet('item','ورق');app.oCat('c1');app.oHasFee(true);app.oSet('amount','1000');app.oSet('feeAmt','1');render();");
  t('المكتب: سطر الرسوم تحت المبلغ', /id="oamtfeehint">هيتخصم من حساب CIB <span class="n">1,001<\/span> بالرسوم/.test(x.V()));
}
// --- الحفظ في فترة متقفلة بيرجعك للفورم بإجاباتك
{const x=boot(seed({lastClose:'2026-11-30'}),NOW);const run=x.run;
  run("app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('ocash');app.oSet('item','ورق');app.oCat('c1');app.oSet('amount','50');app.oSetExtra(false);app.oSave();");
  const id=run("D.txns.find(z=>z.item==='ورق').id");
  run("app.go('log');app.startTxnEdit({stopPropagation(){}},'"+id+"');draftO.date='2026-11-20';app.oSave();");
  t('فترة متقفلة: «فيها حاجة تانية؟» لسه متجاوبة', run("draftO.extra")===false&&run("oOk()")===true);
}
// --- السنة بتظهر في الفاتورة لو مش السنة دي، والكلام الموحّد
{const x=boot(seed(),NOW);const run=x.run;
  rec(run,"{date:'2025-11-20'}");const v=x.V();
  t('فاتورة من سنة فاتت: السنة في الهيدر وفي «التاريخ · المحل»', /<div class="rh"><b[^>]*>محل<\/b><div[^>]*>20 نوفمبر 2025 · /.test(v)&&v.indexOf('>20 نوفمبر 2025 · <bdi>محل')>-1);
  t('«صوّر الباقي» في رسالة الرد المقطوع', html.indexOf('دوس «صوّر الباقي» بنفس الصورة')>-1&&html.indexOf('ضيف صورة كمان')<0);
  t('«دفعت من إيه؟» بدل «من أنهي حساب؟» و«سددت من أنهي حساب؟» في الدفع', html.indexOf('سددت من أنهي حساب؟')<0&&html.indexOf("<label class=\"f\">من أنهي حساب؟ <b>*</b></label>${payChips(sel,fn,a.id")<0);
}
done();
