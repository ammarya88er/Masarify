// «رجعلي من فلوسي» (سوّها) مش مقفولة، وفلوسك مش جزء من «الرصيد» في التقفيل: اللي المكتب عليه ليك بيبان «مطلوب لصالحي»
const {boot,seed,t,done}=require('./harness');
const S=()=>seed({txns:[{id:'f1',book:'office',kind:'float',amount:1000,account:'ocash',date:'2026-09-20',note:'تحويل من الأهرام'},
  {id:'m1',book:'me',kind:'settle',dir:'out',amount:80,account:'cash',date:'2026-09-21',omine:true,link:'L1',note:'حطيت في المكتب — بن'},
  {id:'o1',book:'office',kind:'float',amount:80,account:'ocash',date:'2026-09-21',link:'L1',note:'من فلوسي — بن'},
  {id:'e1',book:'office',kind:'expense',amount:1080,account:'ocash',date:'2026-09-21',item:'بن',ocat:'c1',link:'L1'}],
  floatLoans:[{id:'fl1',dir:'back',amount:80,date:'2026-09-21',srcTxn:'e1'}]});
{const {run,V}=boot(S());
  {const x=boot(seed({accounts:[{id:'cash',name:'كاش',opening:500,scope:'me',atype:'cash'},{id:'ocash',name:'كاش العهدة',opening:0,openingOffice:0,scope:'office',atype:'cash'}],txns:S().txns,floatLoans:S().floatLoans}));
    t('من غير رصيد قديم: «مطلوب لصالحي 80»', x.run("officeReport(periodFrom(),today()).result")===-80&&x.run("repResLbl(officeReport(periodFrom(),today()),1)")==='مطلوب لصالحي');}
  const r=JSON.parse(run("JSON.stringify(officeReport(periodFrom(),today()))"));
  t('«من فلوسي» مش في الرصيد', r.floats.length===1&&r.floatsTotal===1000);
  t('اللي المكتب عليه ليك (80) مطروح من الباقي، والفعلي في الحسابات زي ما هو', r.actResult-r.result===80);
  run("app.setBook('office');app.go('wallet');app.setWtab('close');");t('شاشة التقفيل مافيهاش «من فلوسي»', V().indexOf('من فلوسي')<0);
  // سوّها: رجعلي من فلوسي
  run("app.setBook('me');app.go('home');alertsOpen=true;app.goLoans();app.flPaySet_bfrom('ocash');app.flPaySet_bto('cash');");
  run("document.getElementById('loanin').value='80';app.settleLoan();");
  const back=JSON.parse(run("JSON.stringify(D.txns.find(t=>t.book==='office'&&t.flBack))"));
  t('«رجعلي من فلوسي» مش مقفولة', back&&run("txnLock(D.txns.find(t=>t.id==='"+back.id+"'))")==='');
  const r2=JSON.parse(run("JSON.stringify(officeReport(periodFrom(),today()))"));
  t('بعد ما خدتها: مش في الرصيد، والنتيجة زي الفعلي', r2.floats.length===1&&r2.result===r2.actResult);
  run("app.setBook('office');app.go('log');openTxn='"+back.id+"';render();app.delTxn({stopPropagation(){}},'"+back.id+"');");
  t('مسحتها: رجعت «العهدة عليها ليك 80»', run("loanBalance()")===-80&&run("D.txns.some(t=>t.flBack)")===false);}
done();
