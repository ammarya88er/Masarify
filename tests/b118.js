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
done();
