// الرسوم التلقائية بتتحسب على اللي هيخرج من الحساب فعلًا: بعد الفاوتشرات
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,11,6,9);
const VS=[{id:'v1',code:'TST1',amount:1000,expiry:'2027-06-01',used:false},{id:'v2',code:'TST2',amount:500,expiry:'2027-06-01',used:false}];
// --- فلوسي: مصروف من البنك بفاوتشر
{const x=boot(seed({vouchers:VS}),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('cib');app.setCat('other');app.dset('amount','2000');app.setHasFee(true);");
  t('من غير فاوتشر: رسوم 2,000 = 2', run("draft.feeAmt")==='2');
  run("app.setVch('v1');");t('اخترت فاوتشر 1,000: الرسوم بقت على 1,000 = 1', run("draft.feeAmt")==='1');
  t('سطر «هيتخصم» بنفس الرقم: 1,001', x.V().replace(/<[^>]+>/g,'').indexOf('هيتخصم من حساب CIB 1,001 بالرسوم')>-1);
  run("app.setVch('v1');");t('شلت الفاوتشر: رجعت 2', run("draft.feeAmt")==='2');
  run("app.setVch('v1');app.setAccount('cash');app.setAccount('cib');");t('غيّرت الحساب ورجعت: الرسوم على اللي بعد الفاوتشر', run("draft.feeAmt")==='1');
  run("app.dset('feeAmt','3');app.setVch('v2');");t('لو كتبت الرسوم بإيدك: الفاوتشر مابيغيرهاش', run("draft.feeAmt")==='3');
  run("app.setVch('v2');app.dset('feeAmt','1');app.setExtra(false);app.saveEntry();");
  const B=run("JSON.stringify(D.txns.map(t=>[t.kind,t.amount,t.account]))");
  t('اتسجل مصروف 1,000 من البنك ورسوم 1', /\["expense",1000,"cib"\]/.test(B)&&/,1,"cib"\]/.test(B), B);
}
// --- الفاتورة: نفس الكلام
const rec=(run,o)=>run("app.go('scan');scan=Object.assign({stage:'review',items:[{name:'زيت',amount:3000,cat:'grocery'},{name:'صوص',amount:40,cat:'grocery'}],merchant:'محل',date:yesterday(),account:'cib',err:'',voucherId:'',voucherAmt:'',oitem:'',ocat:'',disc:'',people:[{name:'',amount:''}]},"+(o||'{}')+");render();");
{const x=boot(seed({vouchers:VS}),NOW);const run=x.run;
  rec(run);run("app.scanYn('hasFee',true);");
  t('فاتورة 3,040 من البنك: رسوم 3.04', run("scan.feeAmt")==='3.04');
  run("app.scanVch('v1');");t('فاوتشر 1,000: الرسوم بقت على 2,040 = 2.04', run("scan.feeAmt")==='2.04');
  run("app.scanVch('v2');");t('فاوتشرين 1,500: الرسوم على 1,540 = 1.54', run("scan.feeAmt")==='1.54');
  run("app.scanVch('v2');app.scanVch('v1');");t('شلتهم: رجعت 3.04', run("scan.feeAmt")==='3.04');
}
// --- مع خصم وجزء من حساب تاني: الرسوم وسطر الفاوتشر وسطر «هيتخصم» نفس الرقم، والحفظ بياخد نفس المبلغ
{const x=boot(seed({vouchers:VS}),NOW);const run=x.run;
  run("app.go('add');app.setKind('expense');app.setAccount('cib');app.setCat('other');app.dset('amount','3000');app.setHasFee(true);app.setExtra(true);app.xtra('disc');app.dset('discAmt','500');app.setVch('v1');");
  const s=()=>x.V().replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
  t('خصم 500 وفاوتشر 1,000: الرسوم على 1,500 = 1.5', run("draft.feeAmt")==='1.5');
  t('سطر الفاوتشر وسطر الرسوم نفس المبلغ (1,500)', s().indexOf('هيتخصم من حسابك 1,500 جنيه بس')>-1&&s().indexOf('هيتخصم من حساب CIB 1,501.50 بالرسوم')>-1, s().match(/هيتخصم[^.]*/g));
  run("app.xtra('part');app.partAcc('entry','cash');app.partSetAmt('entry','200');");
  t('جزء 200 كاش: الرسوم على 1,300 = 1.3', run("draft.feeAmt")==='1.3');
  t('سطر الفاوتشر اتحدث: 1,300', run("document.getElementById('vchbox').innerHTML").replace(/<[^>]+>/g,'').indexOf('هيتخصم من حسابك 1,300 جنيه بس')>-1);
  run("app.dset('discAmt','2500');");t('خصم كبير يخلي الفاوتشر أكبر من المبلغ: الحفظ مقفول', run("entryOk()")===false&&run("document.getElementById('vchbox').innerHTML").indexOf('الفاوتشرات أكبر من المبلغ')>-1);
  run("app.dset('discAmt','500');");
  const b0=x.B?x.B('me','cib'):null;
  run("app.saveEntry();");
  const out=run("Math.round(D.txns.filter(t=>t.account==='cib').reduce((a,t)=>a+t.amount,0)*100)/100");
  t('الحفظ: اللي خرج من البنك 1,300 + رسوم 1.3', out===1301.3, out);
}
// --- الفاتورة في دفتر المكتب: الفاوتشرات مش بتتستخدم، فالرسوم على المبلغ كله
{const x=boot(seed({vouchers:VS}),NOW);const run=x.run;
  rec(run);run("app.scanYn('hasFee',true);app.scanVch('v1');");
  t('في فلوسي: 2.04', run("scan.feeAmt")==='2.04');
  run("book='office';");t('في المكتب: الرسوم على 3,040 = 3.04', run("feeBaseS()")===3040);
}
// --- الفاتورة بتتحفظ: الرسوم على اللي خرج فعلًا
{const x=boot(seed({vouchers:VS}),NOW);const run=x.run;
  rec(run);run("app.scanYn('hasFee',true);app.scanVch('v1');app.scanExtra(false);app.saveReceipt();");
  const L=JSON.parse(run("JSON.stringify(D.txns.filter(t=>t.account==='cib').map(t=>t.amount))"));
  t('اتسجل 2,040 من البنك ورسوم 2.04', L.indexOf(2040)>-1&&L.indexOf(2.04)>-1, L);
}
done();
