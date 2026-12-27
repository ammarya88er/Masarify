// الدفعة التالتة من مراجعة الشكل: صنف مش ليك من غير تصنيف، ترتيب «أبطّله / أقلله / لأ»، الأسامي حسب المكان، النسب بكسرها، والرسوم في التقفيل
const {boot,seed,t,done}=require('./harness');
const TX=h=>h.replace(/<svg.*?<\/svg>/g,'').replace(/<option[\s\S]*?<\/option>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(), NOW=Date.UTC(2026,8,16,12);
const EX=(id,d,a,o)=>Object.assign({id,book:'me',kind:'expense',amount:a,account:'cib',cat:'home',date:d},o);
const mk=o=>{const x=boot(seed(Object.assign({monthMode:'cal'},o||{})),NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');return x;};
const SC=items=>`app.setBook('me');app.go('scan');scan=Object.assign(${JSON.stringify({stage:'review',merchant:'محل',date:'2026-09-15',account:'cash',err:'',voucherId:'',voucherAmt:'',oitem:'',ocat:'c1',disc:'',split:false,people:[{name:'',amount:''}],extra:false,hasFee:false,items})});render();`;

{ // ---- المراجعة: صنف حد تاني أو المكتب مالوش تصنيف
  const x=mk({officeOn:true}), sub=k=>TX(x.run(`itemSubHtml(scan.items[${k}],${k})`));
  x.run(SC([{name:'عيش',amount:20,cat:'grocery'},{name:'قلم',amount:30,cat:''},{name:'كيس',amount:50,cat:''}]));
  t('صنفين من غير تصنيف: الحفظ مقفول', x.run('scanCatMissing()')===true&&x.run('scanSaveOk()')===false&&/اختار تصنيف/.test(sub(1)));
  x.run("app.setOwner(1,'رامز');app.setOwner(2,'__office__')");
  t('بتاع حد وبتاع المكتب: مفيش تصنيف ولا طلب تصنيف، والحفظ مفتوح', sub(1)===''&&sub(2)===''&&x.run('scanCatMissing()')===false&&x.run('scanSaveOk()')===true&&(x.V().match(/ rneed"/g)||[]).length===0, [sub(1),sub(2),x.run('scanSaveOk()')].join('|'));
  x.run("app.setOwner(1,'')");t('رجع «ليا»: التصنيف رجع مطلوب', /اختار تصنيف/.test(sub(1))&&x.run('scanCatMissing()')===true);
  x.run("app.setItemCat(1,'home');app.setOwner(1,'رامز')");t('كان له تصنيف: اختفى', sub(1)==='');x.run("app.setOwner(1,'')");t('و«ليا» رجّعته هو', x.run("scan.items[1].cat")==='home');
  x.run("app.setOwner(1,'رامز');scan.items[1].cat='';app.saveReceipt()");
  const m=x.J("D.txns.find(z=>z.book==='me'&&z.items)");t('اتحفظت: 50 من حسابك، و30 على رامز، و50 على المكتب', !!m&&x.J("D.owed.filter(o=>o.who==='رامز').map(o=>o.amount)").join()==='30'&&x.J("D.floatLoans.map(l=>l.amount)").join()==='50', JSON.stringify([m,x.J('D.owed'),x.J('D.floatLoans')]));
  t('مصاريفك منها 20 بس، كلها «بقالة»', x.J(`breakdown(D.txns.find(z=>z.id==='${m.id}')).filter(p=>p.cat==='grocery').map(p=>p.amount)`).join()==='20');
  x.run(`app.go('log');openTxn='${m.id}'`);const r=TX(x.run(`txnRow(D.txns.find(z=>z.id==='${m.id}'),1)`));
  t('الفاتورة المفتوحة: «بتاع رامز» من غير تصنيف', /قلم · بتاع رامز 30/.test(r)&&/عيش · بقالة/.test(r), r.slice(0,300));
  x.run(`fCat='other';fDir='';render()`);
  t('فلتر «حاجات تانية»: الفاتورة مابتظهرش عشان صنف رامز', x.run("logList()").indexOf('قلم')<0);
}
{ // ---- فلتر التصنيف مابيحسبش صنف حد تاني كان ليه تصنيف
  const x=mk({txns:[EX('r1','2026-09-10',90,{cat:'grocery',items:[{name:'عيش',amount:40,cat:'grocery'},{name:'لمبة',amount:50,cat:'home',who:'رامز'}]})],owed:[{id:'o1',amount:50,who:'رامز',date:'2026-09-10',cat:'lentcat',srcTxn:'r1',got:false,lent:true}]});
  x.run("app.go('log');fDir='out';fCat='home';render()");t('«حاجات البيت»: مفيش', !/عيش|لمبة/.test(x.run('logList()')), TX(x.run('logList()')).slice(0,200));
  x.run("fCat='grocery';render()");t('«بقالة»: عيش', /عيش/.test(x.run('logList()')));
}
{ // ---- الاسم من غير محل من أول صنف ليك
  const x=mk({txns:[EX('r1','2026-09-10',90,{cat:'grocery',items:[{name:'لمبة',amount:50,who:'رامز'},{name:'عيش',amount:40,cat:'grocery'}]})]});
  const tl=h=>TX((h.match(/<span class="t">[\s\S]*?<\/span>/)||[''])[0]);t('اسم الصف: تصنيف صنفك', /^بقالة/.test(tl(x.run("txnRow(D.txns[0],1)"))), tl(x.run("txnRow(D.txns[0],1)")));
}
{ // ---- تعديل فاتورة قديمة (الفورم الصغير): الاسم بعرض السطر، وصنف رامز من غير تصنيف ولا زراير
  const x=mk({officeOn:true,txns:[EX('r1','2026-09-10',90,{needs:true,cat:'grocery',items:[{name:'عيش',amount:40,cat:'grocery'},{name:'لمبة',amount:50,cat:'home',who:'رامز'}]})],owed:[{id:'o1',amount:50,who:'رامز',date:'2026-09-10',cat:'lentcat',srcTxn:'r1',got:false,lent:true}]});
  x.run("eTxn={id:'r1',amount:'90',note:'',date:'2026-09-10'}");const h=x.run("txnEditForm(D.txns.find(z=>z.id==='r1'))");
  t('تصنيف واحد بس (بتاع عيش)، و«بتاع رامز» مكان التاني', (h.match(/aria-label="تصنيف الصنف"/g)||[]).length===1&&/بتاع <bdi>رامز<\/bdi>/.test(h));
  t('«ليا» و«رجّعته» مرة واحدة: لعيش', (h.match(/app\.eItemOffice/g)||[]).length===1&&(h.match(/app\.startReturn/g)||[]).length===1);
  x.run("app.eItemOffice('r1',1)");t('صنف رامز مابيتحولش للمكتب', x.J("D.txns.find(z=>z.id==='r1').items").length===2&&!x.J('D.floatLoans||[]').length);
  x.run("app.eItemOffice('r1',0)");t('وعيش بيتحول', x.J("D.txns.find(z=>z.id==='r1').items").length===1&&x.J('D.floatLoans')[0].amount===40, JSON.stringify(x.J('D.floatLoans')));
}
{ // ---- تصنيف صنف حد تاني مابيوصلش لصنفك
  const x=mk({txns:[EX('r1','2026-09-10',90,{cat:'grocery',items:[{name:'لمبة',amount:50,cat:'lentcat',who:'رامز'},{name:'عيش',amount:40,cat:'grocery'}]}),EX('r2','2026-09-01',30,{cat:'home',items:[{name:'شمع',amount:30,cat:'home',who:'رامز'}]})]});
  t('«لمبة» و«شمع» بتوع رامز: مفيش اقتراح', x.run("itemCatSuggest('لمبة')")===''&&x.run("itemCatSuggest('شمع')")===''&&x.run("itemCatSuggest('عيش')")==='grocery');
  t('ولا بيتبعتوا مع القراءة', x.J('scanKnownPairs()').join()==='عيش = grocery', x.J('scanKnownPairs()').join());
  x.run(SC([{name:'لمبة',amount:50,cat:'lentcat',who:'رامز'}]));x.run("app.setOwner(0,'')");t('«ليا» على صنف قديم: بيطلب تصنيف', x.run('scan.items[0].cat')===''&&x.run('scanCatMissing()')===true);
  x.run("D.scanLearn={lamp:{n:'لمبة',c:'home'}};scanLearnSave([{raw:'lamp',name:'لمبة ليد',cat:'snacks',who:'رامز'},{raw:'tea',name:'شاي',cat:'grocery'}])");
  t('اللي اتعلمه: الاسم بيتغير، وتصنيف صنف رامز بيفضل القديم', JSON.stringify(x.J("[D.scanLearn.lamp.n,D.scanLearn.lamp.c,D.scanLearn.tea.c]"))==='["لمبة ليد","home","grocery"]', JSON.stringify(x.J('D.scanLearn')));
  x.run("D.scanLearn.old={n:'قديم',c:'lentcat'};__i=[{raw:'old',name:'س',cat:'home'}];scanApplyLearn(__i)");t('و«فلوس عند الناس» اللي اتعلم قبل كده مابيتحطش', x.run('__i[0].cat')==='home'&&x.run('__i[0].name')==='قديم');
}
{ // ---- توحيد الأسامي بيمشي على صنف حد تاني من غير تصنيف
  const x=mk({txns:[EX('r1','2026-09-10',60,{cat:'dairy',items:[{name:'لبن المراعي',amount:20,cat:'dairy'},{name:'لبن المراعي',amount:20,who:'رامز'},{name:'لبن المراعي كامل الدسم',amount:20,cat:'dairy'}]})]});
  const k=x.run("(simGroups()[0]||{}).key||''");t('فيه مجموعة تتوحّد', !!k);
  x.run(`nameSel[${JSON.stringify(k)}]='لبن المراعي كامل الدسم';app.nameGroupMerge(${JSON.stringify(k)})`);t('التلاتة بقوا اسم واحد', new Set(x.J("D.txns[0].items").map(i=>i.name)).size===1, JSON.stringify(x.J("D.txns[0].items")));
}
{ // ---- «الأكتر استخدامًا» مابيحسبش صنف حد تاني، والفاتورة القديمة اللي فيها صنف من غير تصنيف بتتفتح تتعدّل
  const I=(n,c,w)=>Object.assign({name:n,amount:10,cat:c},w?{who:w}:{});
  const x=mk({txns:[EX('r1','2026-09-10',60,{merchant:'محل',place:'محل',cat:'grocery',items:[I('عيش','grocery'),I('شيبسي','snacks'),I('لبن','dairy'),I('لمبة','home','رامز')]}),EX('r2','2026-09-11',20,{merchant:'محل',place:'محل',note:'محل',cat:'grocery',items:[I('عيش','grocery'),{name:'كيس',amount:10,who:'رامز'}]})],
    owed:[{id:'o1',amount:10,who:'رامز',date:'2026-09-11',cat:'lentcat',srcTxn:'r2',got:false,lent:true}]});
  t('التصنيفات: من غير بتاع رامز', x.J("catsByUse(1).map(c=>c.id)").sort().join()==='dairy,grocery,snacks', x.J("catsByUse(1).map(c=>c.id)").join());
  t('الفاتورة بتتعدّل في فورم الفواتير', x.run("legacyReceiptOk(D.txns.find(z=>z.id==='r2'))")===true);
  x.run("app.lvSetItem('لمبة','quit');app.go('log');openTxn='r1'");const h=x.run("txnRow(D.txns.find(z=>z.id==='r1'),1)").match(/<div class="d[^]*?<\/div>/g)||[], r=h.find(z=>/لمبة/.test(z))||'';
  x.run("app.lvSetItem('عيش','quit')");const h2=(x.run("txnRow(D.txns.find(z=>z.id==='r1'),1)").match(/<div class="d[^]*?<\/div>/g)||[]).find(z=>/عيش/.test(z))||'';
  t('علامة «أبطّله» على صنفك بس', /بتاع/.test(r)&&r.indexOf(x.run("lvDot(lvById('quit'))"))<0&&h2.indexOf(x.run("lvDot(lvById('quit'))"))>-1, r+' || '+h2);
}
{ // ---- الرئيسية: لون «أقلله» و«أبطّله»
  const x=mk({txns:[EX('r1','2026-09-10',40,{cat:'snacks',items:[{name:'شيبسي',amount:20,cat:'snacks'},{name:'كحك',amount:20,cat:'snacks'}]})]});
  x.run("app.lvSetItem('شيبسي','quit');app.lvSetItem('كحك','less')");const h=x.run('lvRowsHtml()'), a=h.split('class="crow"');
  t('«أقلله» برتقالي و«أبطّله» أحمر', /#E8A03C[^]*أقلله/.test(a[1]||'')&&!/#E5484D/.test(a[1]||'')&&/شيبسي[^]*#E5484D/.test(a[2]||''), h.slice(0,400));
}
{ // ---- «أبطّله / أقلله / لأ» بنفس الترتيب
  const ord=h=>{const T=TX(h);return [T.indexOf('أبطّله'),T.indexOf('أقلله'),T.lastIndexOf('لأ')];}, ok=a=>a[0]>-1&&a[0]<a[1]&&a[1]<a[2];
  const x=mk({txns:[EX('r1','2026-09-10',40,{op:'p1',cat:'snacks',items:[{name:'شيبسي',amount:40,cat:'snacks'}]})]});
  const a=x.run("lvSugRow({n:'شيبسي',cat:'snacks',item:1,c:2,s:'quit'})"), b=x.run("lvChips('','x','')"), c=(x.run("lvItem='r1:0'"),x.run("lvItemPick(D.txns[0],D.txns[0].items[0],0)"));
  t('صف الإعدادات', ok(ord(a.slice(a.indexOf('class="lvb"')))), ord(a).join());t('فورم التسجيل', ok(ord(b)), ord(b).join());t('صنف في السجل', ok(ord(c)), ord(c).join());
  x.run("app.lvSetItem('شيبسي','less')");t('والاختيار نفسه لسه صح', x.run("lvOf('snacks','شيبسي').id")==='less');
}
{ // ---- الأسامي: اللي كتبتها في المكان ده الأول
  const old='2026-08-01', IN=(id,d,f,o)=>Object.assign({id,book:'me',kind:'income',amount:10,account:'cib',icat:'gift',from:f,date:d},o);
  const x=mk({officeOn:true,txns:[EX('e1','2026-09-01',50,{note:'غدا'}),EX('e2','2026-09-02',50,{cat:'grocery',items:[{name:'عيش',amount:50,cat:'grocery'}]}),EX('e3','2026-09-03',90,{cat:'grocery',items:[{name:'عيش',amount:40,cat:'grocery'},{name:'لمبة',amount:50,cat:'home',who:'صنفي'}]}),
      IN('i1',old,'دخلي'),IN('i2',old,'سلفي',{debt:true,icat:undefined}),EX('p1',old,30,{debt:true,kind:'income',from:'دافعي',paidBy:'دافعي'})],
    owed:[{id:'o1',amount:20,who:'مصروفي',date:old,srcTxn:'e1',got:true},{id:'o2',amount:20,who:'تقسيمي',date:old,srcTxn:'e2',got:true},{id:'o3',amount:50,who:'صنفي',date:old,srcTxn:'e3',got:true,lent:true}],
    sales:[{id:'sl',what:'كرسي',who:'مشتري',amount:100,date:old}],
    subs:[{id:'s1',name:'أ',owner:'me',cur:'EGP',cycle:'monthly',amount:60,next:'2026-10-01',account:'cib',payments:[],dues:[],people:[{name:'مشترك',amount:20}]},{id:'s2',name:'ب',owner:'other',ownerName:'صاحبي',cur:'EGP',cycle:'monthly',amount:60,next:'2026-10-01',account:'cib',payments:[],dues:[]}]});
  const first=h=>TX((h.match(/<div class="chips"[\s\S]*?<\/button>/)||[''])[0]);
  const F=(l,p)=>first(x.run(`fromField('${l}',1,'${p}')`));
  x.run('draft.owedPeople=[];scan.people=[];subDraft.people=[]');
  const G={inc:F('من مين؟','inc'),loan:F('من مين؟','loan'),paid:F('مين دفع؟','paid'),sale:F('لمين؟','sale'),owed:first(x.run("whoChips('owed')")),scan:first(x.run("whoChips('scan')")),sub:first(x.run("whoChips('sub')"))};
  const W={inc:'دخلي',loan:'سلفي',paid:'دافعي',sale:'مشتري',owed:'مصروفي',scan:'تقسيمي',sub:'مشترك'};
  Object.keys(W).forEach(k=>t('أول اسم في '+({inc:'الدخل',loan:'السلفة',paid:'«مين دفع؟»',sale:'البيعة',owed:'«فلوس ليا عند حد»',scan:'«قسّم مع ناس»',sub:'ناس الاشتراك'})[k], G[k]===W[k], G[k]));
  t('صاحب الاشتراك', first(x.run("subOwnerFields({owner:'other'},'p','s','k')").split('بتاع مين؟ <b>*</b></label>').pop())==='صاحبي', x.run("nmFirst('subown',peopleNames())").toString());
  x.run(SC([{name:'عيش',amount:20,cat:'grocery'}]));x.run('app.pickOwner(0)');const o=TX(x.V().slice(x.V().indexOf("app.setOwner(0,'')")));t('صاحب الصنف في الفاتورة', /ليا المكتب صنفي/.test(o), o.slice(0,120));
  x.run("sDraft.people=[]");t('وتعديل الاشتراك', first(x.run("whoChips('sd')"))==='مشترك');
  x.run("saleEd={id:'sl',what:'كرسي',who:'',amount:'100'}");t('وتعديل البيعة', first(x.run('saleEditForm()'))==='مشتري', first(x.run('saleEditForm()')));
  x.run("D.owed.push({id:'o8',amount:5,who:'أول',date:'2026-09-15',srcTxn:'e1',got:true},{id:'o9',amount:5,who:'تاني',date:'2026-09-15',srcTxn:'e1',got:true})");
  t('اتنين في نفس اليوم: الأحدث الأول', x.J("nmFirst('owed',owerNames())").slice(0,3).join()==='تاني,أول,مصروفي', x.J("nmFirst('owed',owerNames())").join());
  x.run("D.txns.unshift({id:'sp',book:'me',kind:'expense',amount:60,account:'cib',cat:'subs',date:'2026-09-15'});D.subs[0].payments=[{t:'sp',d:'2026-09-15',paid:60}];D.subs[0].dues=[{id:'du1',who:'مشترك',amount:20,date:'2026-09-15',srcTxn:'sp'}];app.delSub('s1')");
  t('اشتراك اتمسح: ناسه لسه بتوع الاشتراك، مش «فلوس ليا»', x.J("nmFirst('sub',owerNames())")[0]==='مشترك'&&x.J("nmFirst('owed',owerNames())")[0]==='تاني'&&x.J("D.owed.find(o=>o.who==='مشترك').amount")===20, x.J("nmFirst('owed',owerNames())").join());
  t('والباقي بعدهم، من غير تكرار ولا أكتر من 8', (()=>{const n=x.J("nmFirst('inc',personNames())");return new Set(n).size===n.length&&n.indexOf('سلفي')>0&&(x.run("fromField('من مين؟',0,'inc')").match(/<button/g)||[]).length<=8;})());
}
{ // ---- النسب
  const x=mk({}), P=v=>x.run(`pcTxt(${v})`);
  t('بكسرها، ومفيش «0%» جنب مبلغ', [P(0.4431),P(0.0015),P(0.5),P(0.000001),P(1),P(0),P(-0.03)].join()==='44.31%,0.15%,50%,0.01%,100%,0%,−3%', [P(0.4431),P(0.0015),P(0.5),P(0.000001),P(1),P(0),P(-0.03)].join());
  const y=mk({txns:[EX('a','2026-09-10',2000),EX('b','2026-09-11',3,{cat:'snacks'})]});y.run("app.go('home');cOpen=true;render()");
  const h=y.run("catBars([['home',2000],['snacks',3]],2003,2000,catOf,'')");t('«راح فين»: 99.85% و0.15%', /99\.85%/.test(h)&&/>0\.15%</.test(h));
  y.run("app.sumNewToggle&&app.sumNewToggle()");t('ملخص الشهر زيها', /99\.85%/.test(y.run("sumBody({from:'2026-09-01',to:'2026-09-30'})")));
}
{ // ---- رسوم سداد الباقي بتتملى لوحدها وبتمشي مع الحساب المشترك
  const x=mk({officeOn:true,txns:[{id:'a',book:'office',kind:'expense',amount:200,account:'ocash',date:'2026-09-10',item:'ورق',ocat:'c2'}]});
  x.run("app.setBook('office');app.goClose();app.closeTog();app.setCloseMode('settle');app.setCloseFee(true)");
  const a=x.run('closeFeeAmt');t('«أيوه»: 20 (أقصى رسوم)', a==='20', a);
  x.run("D.accounts.forEach(z=>{z.openingOffice=z.id==='cib'?1000:0;});D.txns=[];save();render()");t('المبلغ اتغير وهي مفتوحة: الرسوم مشيت معاه (1,000 ← 1)', x.run('closeFeeAmt')==='1', x.run('closeFeeAmt'));
  x.run("D.accounts.push({id:'sh2',name:'بنك تاني',opening:90000,openingOffice:0,scope:'both',atype:'wallet'});app.setCloseShared('sh2')");t('حساب تاني: رسومه هو', x.run('closeFeeAmt')===x.run('closeFeeAuto()')&&x.run('closeFeeAmt')!=='', x.run('closeFeeAmt')+' / '+x.run('closeFeeAuto()'));
  x.run("app.setCloseFeeAmt('7');app.setCloseFee(true)");t('«أيوه» تاني مابتمسحش اللي كتبته', x.run('closeFeeAmt')==='7');
  x.run("app.setCloseFeeAmt('7');app.setCloseShared('cib')");t('رقم كتبته بإيدك بيفضل', x.run('closeFeeAmt')==='7');
}
{const css=require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
  t('خلفية صورة الفاتورة غامقة', /background:#000;overflow:auto/.test(css));
  t('الأخضر الأغمق في الفاتح بس', /--accTx:#1B4F5C; --mint:#18783F/.test(css)&&/--accTx:#7CC9D8; --mint:#6FD69A/.test(css));
  t('صورة التقفيل بنفس الأخضر', /mint:'#18783F'/.test(css)&&!/1E8A4C|rgba\(30,138,76/i.test(css));
  t('الخط فوق كل صنف', /\.receipt \.rl\.r1,\.receipt \.rl\.dib\{border-top:1px dashed/.test(css));}
done();
