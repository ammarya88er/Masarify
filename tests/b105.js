// الدفعة ٤ — الاشتراكات: أسبوعي/شهري و«كل قد إيه»، والأرقام على السنة، والباقات بالتاريخ وعنوان «اشتراكات»
// الدفعة ٦ — «تقدر تصرف»: «جايلك لحد المرتب» (فوايد الشهادات)، المرتجعات واللي المكتب عليه في «ولو رجعلك»، و«دلوقتي» فوق
const {boot,seed,t,done,r2}=require('./harness');
const NOW=Date.UTC(2026,10,29,9);
const sub=o=>Object.assign({id:'s1',name:'اشتراك',amount:100,cur:'EGP',cycle:'monthly',next:'2026-12-05',account:'cash',cat:'subs',payments:[],dues:[],people:[]},o||{});
// --- الحسبة
{const {run}=boot(seed({subs:[sub({id:'w',cycle:'weekly',every:2}),sub({id:'q',every:3}),sub({id:'y',cycle:'yearly'}),sub({id:'m'})]}),NOW);
  t('كل أسبوعين: الجاي بعد 14 يوم', run("subNextOf(D.subs[0])")==='2026-12-19');
  t('كل 3 شهور: الجاي بعد 3 شهور ونفس اليوم', run("subNextOf(D.subs[1])")==='2027-03-05');
  t('الأسامي: «كل أسبوعين» و«كل 3 شهور» و«كل سنة» و«كل شهر»', run("D.subs.map(cycleLabel).join('|')")==='كل أسبوعين|كل 3 شهور|كل سنة|كل شهر');
  t('الأسبوعي على 52 أسبوع: كل أسبوعين = 26 دفعة', r2(run("yearly(D.subs[0])"))===2600);
  t('«في الشهر» = السنة ÷ 12', r2(run("subMonthly(D.subs[0])"))===r2(2600/12)&&r2(run("subMonthly(D.subs[1])"))===r2(400/12));
  t('الاشتراك القديم زي ما هو', run("D.subs[3].every")===undefined&&run("subNextOf(D.subs[3])")==='2027-01-05');
}
// --- الشاشة
{const {run,V}=boot(seed({}),NOW);
  run("app.go('wallet');wtab='subs';render();app.toggleSub();");
  t('«النوع»: بالأسابيع · بالشهور · تجربة مجانية · باقة برصيد', ['بالأسابيع','بالشهور','تجربة مجانية','باقة برصيد'].every(x=>V().indexOf('>'+x+'</button>')>-1));
  t('الصف التاني بيبدأ على «كل شهر»', /chip sm on" onclick="[^"]*">كل شهر</.test(V())&&V().indexOf('>كل 6 شهور<')>-1&&V().indexOf('>عدد تاني<')>-1);
  run("app.cycSet('sub','','cycle','weekly');");t('أسبوعي: «كل أسبوع» و«كل أسبوعين» والأول متختار', /chip sm on" onclick="[^"]*">كل أسبوع</.test(V())&&V().indexOf('>كل أسبوعين<')>-1);
  run("app.cycSet('sub','','cycle','monthly');app.cycSet('sub','','every','o');");t('«عدد تاني» بيسأل «كل كام شهر؟»', V().indexOf('كل كام شهر؟')>-1);
  run("app.cycSet('sub','','num','12');app.cycSet('sub','','numDone','12');");t('كتبت 12: اتسجلت على «كل سنة»', run("subDraft.cycle")==='yearly'&&V().indexOf('كل كام شهر؟')<0);
  run("app.cycSet('sub','','every','o');app.cycSet('sub','','num','4');app.cycSet('sub','','numDone','4');");
  run("app.subSet('name','جيم');app.subPick('owner','me');app.subPick('cur','EGP');app.subSet('amount','300');app.subPick_on(true);");
  t('السعر المخفض لأي مدة غير «كل شهر»: «لمدة كام تجديدة؟»', V().indexOf('لمدة كام تجديدة؟')>-1);
  run("app.subPick_on(false);app.subPick('split',false);app.addSub();");
  t('اتسجل كل 4 شهور', run("D.subs[0].cycle")==='monthly'&&run("D.subs[0].every")===4&&V().indexOf('كل 4 شهور')>-1);
  // عدّل
  run("app.startSubEdit(D.subs[0].id);app.cycSet('sd','','cycle','weekly');app.cycSet('sd','','every','2');app.saveSubEdit(D.subs[0].id);");
  t('«عدّل»: بقى كل أسبوعين', run("D.subs[0].cycle")==='weekly'&&run("D.subs[0].every")===2);
}
// بعد التجربة: «هيتجدد إزاي؟»
{const {run}=boot(seed({subs:[sub({id:'t1',cycle:'trial',willRenew:true,amount:50,next:'2026-11-29'})]}),NOW);
  run("app.go('wallet');wtab='subs';app.startConv('t1');app.convSet('amount','50');app.cycSet('conv','after','cycle','weekly');app.savePlan('t1');app.convertNow('t1');");
  t('التجربة اتحولت أسبوعي', run("D.subs[0].cycle")==='weekly'&&run("D.subs[0].afterCycle")===undefined);}
// رجوع التجديد للمتوقف
{const {run,V}=boot(seed({subs:[sub({id:'st',cancelAtEnd:true,next:'2026-11-01'})]}),NOW);
  run("app.go('wallet');wtab='subs';render();app.lvMore('subs');app.resOpen('st');");t('«رجّع التجديد» فيه نفس الصفوف', V().indexOf('>كل 3 شهور<')>-1);
  run("app.cycSet('res','','every','3');app.resDo('st');");t('رجع كل 3 شهور', run("D.subs[0].every")===3&&run("D.subs[0].cancelAtEnd")===false);}
// الباقات بالتاريخ وعنوان «اشتراكات»
{const L=[{id:'a',name:'فليكس',price:115,period:30,next:'2026-12-18',log:[{t:'set',bal:0}]},{id:'b',name:'النت',price:520,period:30,next:'2026-12-04',log:[{t:'set',bal:0}]}];
  const {run,V}=boot(seed({lines:L,subs:[sub()]}),NOW);run("app.go('wallet');wtab='subs';render();");const v=V();
  t('الباقات: الأقرب فوق (النت قبل فليكس)', v.indexOf('id="line-b"')<v.indexOf('id="line-a"'));
  t('عنوان «اشتراكات» فوق الاشتراكات', v.indexOf('<h3 style="font-size:14px">اشتراكات</h3>')>v.indexOf('id="line-a"'));}

// --- «تقدر تصرف»
{const S=seed({txns:[{id:'sal',book:'me',kind:'income',amount:9000,account:'cib',date:'2026-11-25',salary:true},
    {id:'rf',book:'me',kind:'expense',cat:'other',amount:-40,account:'cib',date:'2026-11-26',refWait:true,note:'مرتجع جزمة'}],
  certs:[{id:'c1',name:'شهادة 1',amount:10000,monthly:187.5,start:'2026-08-12',day:12,account:'cib',bank:'cib',end:'2029-08-12',covered:'2026-11',payments:[]}],
  floatLoans:[{id:'f1',dir:'give',amount:30,date:'2026-11-20',acct:'ocash',mig:1}],
  arrPend:[{id:'ap',acct:'cib',amount:12,note:'تدبير',date:'2026-11-28'}],
  subs:[sub({next:'2026-12-02',account:'cib'})]});
  const {run,V}=boot(S,NOW);const c=JSON.parse(run("JSON.stringify(spendCalc())"));
  t('عائد الشهادات الجاي مش داخل (المرحلة 2)', c.I===undefined&&c.ci===0);
  t('والرقم الكبير = الجاهز − اللي بيتخصم', c.x===r2(c.liquid-c.X.reduce((a,i)=>a+i.amt,0)));
  t('المرتجع المحجوز واللي المكتب عليه في «ولو رجعلك» بس', c.R.some(i=>/مرتجع محجوز/.test(i.label)&&i.amt===40)&&c.R.some(i=>i.label==='العهدة عليها ليك'&&i.amt===30)&&c.z===r2(c.y+70));
  run("app.go('home');app.go('period');aOpen={o:1,l:1,r:1};render();");const v=V().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  /* بعد التقسيم: التدبير المستني (مش التزام) تحت «مصاريف جاية» ومكتوب «مستني دلوقتي» */
  const w=v.slice(v.indexOf('مصاريف جاية'));
  t('التدبير المستني في «مصاريف جاية» ومكتوب «مستني دلوقتي»', w.indexOf('تدبير — تدبير مستني دلوقتي')>-1,v.slice(v.indexOf('محجوز منها'),v.indexOf('محجوز منها')+400));
  t('قسم «جايلك لحد المرتب» مش ظاهر', v.indexOf('جايلك لحد المرتب')<0);
}
done();
