// «تحوّل كام؟ الأصول كلها (X) / مبلغ تاني» لما تحوّل لحساب استثمار أو ادخار، و«تحط كام؟ الرصيد كله» في الصندوق
const {boot,seed,t,done}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,10,16,9);   // 16 نوفمبر — المرتب يوم 14
const sal=(d,id,a)=>({id,book:'me',kind:'income',salary:true,icat:'salary',amount:a||9000,account:'cib',date:d,spl:'n',sr:1,note:''});
const S=(o)=>{const s=seed(Object.assign({monthMode:'',salDay:14,txns:[sal('2026-11-14','s1',10000)]},o||{}));
  s.accounts.push({id:'iv',name:'منصة',atype:'invest',scope:'me',opening:0,openingOffice:0,revEvery:7,invStart:'2026-11-01',revLast:'2026-11-16'},
    {id:'sv',name:'ادخار',atype:'save',scope:'me',opening:0,openingOffice:0});
  s.accounts.find(a=>a.id==='card').insure=false;return s;};
const split=run=>run("stampQ();D.psplit={start:'2026-11-14',q:0,a0:0,l0:0,m0:15000,v:4};save();");
/* المرتب 10,000 بعد بداية التقسيم: الأصول 10,000 − 3,333 − 3,333 = 3,334 */
{ const {run,V}=boot(S(),NOW);split(run);
  t('الأصول اللي لسه ماتحولتش 3,334', run("partsCalc().a")===3334);
  run("app.go('add');app.setKind('transfer');app.shutRow('acct');app.setAccount('cib');app.setTo('iv');");let v=V();
  t('«تحوّل كام؟» قبل كارت المبلغ ومفيش حاجة مختارة', v.indexOf('تحوّل كام؟')>-1&&v.indexOf('id="xallrow"')<v.indexOf('class="money amtc"')&&!run("draft.xall")&&v.indexOf('الأصول كلها (<span class="n">3,334</span>)')>-1, (v.match(/id="xallrow".{0,300}/)||[''])[0]);
  run("app.dset('amount','3334');app.setSvFee(false);app.setPSwap(false);");
  t('مااخترتش: «احفظ» مقفول', run("entryOk()")===false);
  run("app.setXall('all');");
  t('«الأصول كلها»: المبلغ 3,334', run("draft.amount")==='3334'&&run("entryOk()")===true);
  run("app.dset('amount','2000');");
  t('كتبت رقم تاني: بقت «مبلغ تاني» لوحدها', run("draft.xall")==='part'&&run("draft.amount")==='2000');
  run("app.dset('amount','3334');");t('رجعت نفس الرقم: لسه «مبلغ تاني» (اختيارك)', run("draft.xall")==='part');
  run("app.setXall('all');app.saveEntry();");
  t('اتحفظ ولسه ماتحولش بقى 0', run("partsCalc().a")===0&&!run("D.txns.some(x=>'xall' in x)"));
  run("app.go('add');app.setKind('transfer');app.shutRow('acct');app.setAccount('cib');app.setTo('sv');");
  t('مفيش أصول فاضلة: الكارت مش ظاهر', V().indexOf('id="xallrow"')<0&&run("entryOk0()")!==undefined);
}
{ const {run,V}=boot(S(),NOW);split(run);
  run("app.go('add');app.setKind('transfer');app.shutRow('acct');app.setAccount('cib');app.setTo('sv');");
  t('لحساب ادخار برّه الاستثمار كمان', V().indexOf('id="xallrow"')>-1);
  run("app.setTo('cash');");t('لحساب عادي (كاش): مش ظاهر', V().indexOf('id="xallrow"')<0);
  // تذكير «حوّل لأصولك» → الفورم مفتوح على «الأصول كلها»
  run("app.partsMove();");
  t('«حوّل» من التذكير: «الأصول كلها» مختارة والمبلغ 3,334', run("tab")==='add'&&run("draft.xall")==='all'&&run("draft.amount")==='3334'&&run("openRow.xall")==='shut');
  // شاشة الاستثمار: «حوّل للمنصة» فيه نفس السؤال
  run("app.go('assets');app.setAtab('inv');app.invGo('iv','in');app.invPick('acc','cib');");let v=strip(V());
  t('«حوّل» في شاشة الاستثمار: «تحوّل كام؟ الأصول كلها (3,334) / مبلغ تاني»', /تحوّل كام؟ \* الأصول كلها \( 3,334 \) مبلغ تاني/.test(v)&&run("invOk()")===false, v.slice(v.indexOf('تحوّل كام'),v.indexOf('تحوّل كام')+80));
  run("app.invAll('all');");t('«الأصول كلها»: المبلغ 3,334', run("invF.amt")==='3334'&&run("invOk()")===true);
  run("app.invSave();");
  // «حط في صندوق»: «الرصيد كله (3,334)»
  run("app.invGo('iv','fund');app.invSet('name','صندوق');app.invSet('rate','20');app.invSave();");
  const fd=run("D.accounts.find(a=>a.inv==='iv'&&a.atype==='save').id");
  run("app.invGo('iv','tofund');app.invPick('fund','"+fd+"');");v=strip(V());
  t('«تحط كام؟ الرصيد كله (3,334) / مبلغ تاني»، والمبلغ مستخبي لحد «مبلغ تاني»', /تحط كام؟ \* الرصيد كله \( 3,334 \) مبلغ تاني/.test(v)&&V().indexOf("app.invSet('amt'")<0, v.slice(v.indexOf('تحط كام'),v.indexOf('تحط كام')+80));
  run("app.invAll('part');");t('«مبلغ تاني»: خانة المبلغ ظهرت', V().indexOf("app.invSet('amt'")>-1&&run("invOk()")===false);
  run("app.invAll('all');app.invSave();");
  t('«الرصيد كله»: الصندوق 3,334 والكاش 0', run("balances('me')['"+fd+"']")===3334&&run("balances('me').iv")===0);
}
{ // قبل ما التقسيم يبدأ: مفيش السؤال
  const {run,V}=boot(S(),NOW);
  run("app.go('add');app.setKind('transfer');app.shutRow('acct');app.setAccount('cib');app.setTo('iv');");
  t('قبل التقسيم: مش ظاهر', V().indexOf('id="xallrow"')<0&&run("xallNeed()")===false);
}
done();
