// تذكير «حوّل لأصولك» (مالوش تأجيل)، وعائد الشهادات بعد آخر عائد في الشهر بـ«أجّلها»، وقبض الجمعية «كلها للادخار / هصرفها»
const {boot,seed,t,done,r2}=require('./harness');
const inv={id:'inv',name:'استثمار',atype:'invest',scope:'me',opening:0,openingOffice:0};
const S=o=>{const s=seed(o);s.accounts.push(Object.assign({},inv));return s;};
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',date:'2026-09-25',note:''},o);
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();`);
const home=(run,V)=>{run("app.go('home');alertsOpen=true;render();");return strip(V());};
{ // من الدخل: تذكير من غير تأجيل، و«حوّل» بيفتح تحويل بالمبلغ
  const {run,V}=boot(S());
  add(run,tx({id:'s1',kind:'income',salary:true,amount:3000,account:'cib',spl:'n'}));
  const h=home(run,V);
  t('«حوّل لأصولك» بالمبلغ', /حوّل لأصولك 1,000 لسه ماتحولش/.test(h), h.slice(0,600));
  t('مالوش «أجّلها»', !/أجّلها/.test(h));
  run("app.partsMove();");
  t('فورم تحويل للاستثمار بالمبلغ', run("tab")==='add'&&run("draft.kind")==='transfer'&&run("draft.to")==='inv'&&run("draft.amount")==='1000'&&run("draft.account")==='cib');
  run("app.saveEntry();");
  t('اتحول: التذكير راح', run("partsCalc().a")===0&&!/حوّل لأصولك/.test(home(run,V)));
}
{ // عائد الشهادات لوحده: بعد آخر عائد في الشهر، وليه «أجّلها» لحد المرتب الجاي
  const s=S({certs:[{id:'c1',name:'شهادة',amount:10000,monthly:100,day:10,start:'2026-08-10',account:'cib',covered:'2026-08'},
                    {id:'c2',name:'شهادة 2',amount:10000,monthly:50,day:28,start:'2026-08-28',account:'cib',covered:'2026-08'}]});
  const {run,V}=boot(s);
  add(run,tx({id:'i1',kind:'income',icat:'certint',amount:100,account:'cib',date:'2026-09-25'}));
  run("D.certs[0].covered='2026-09';");
  let h=home(run,V);
  t('لسه فيه عائد في الشهر: مفيش تذكير', !/حوّل عائد الشهادات/.test(h));
  run("D.certs[1].covered='2026-09';");
  h=home(run,V);
  t('آخر عائد نزل: «حوّل عائد الشهادات» و«أجّلها»', /حوّل عائد الشهادات 100/.test(h)&&/أجّلها/.test(h), h.slice(0,500));
  run("app.ciPost();");
  t('اتأجل', !/حوّل عائد الشهادات/.test(home(run,V)));
  add(run,tx({id:'s2',kind:'income',salary:true,amount:900,account:'cib',spl:'n',date:'2026-09-26'}));
  h=home(run,V);
  t('بعد المرتب: رجع مع أصول المرتب من غير تأجيل', /حوّل لأصولك 400/.test(h)&&!/أجّلها/.test(h), h.slice(0,500));
}
{ // الجمعية: القبض بيسأل
  const s=S({gams:[{id:'g1',name:'جمعية',amount:500,months:4,turn:1,start:'2026-09',account:'cash',col:{}}]});
  const {run,V}=boot(s);
  run("app.gamStart('g1','get');");
  t('بيسأل «هتعمل بيها إيه؟»', /هتعمل بيها إيه/.test(V())&&run("gamActOk()")===false);
  run("app.gamActAcc('cash');app.gamUse('save');app.gamDo();");
  t('«كلها للادخار»: أصول', run("D.txns[0].gamSave")===true&&run("partsCalc().a")===r2(run("D.txns[0].amount")));
  run("app.gamStart('g1','pay');");
  t('القسط مابيسألش', !/هتعمل بيها إيه/.test(V()));
}
done();
