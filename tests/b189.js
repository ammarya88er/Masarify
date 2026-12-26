// اللي بيوفّر كتابة ودوسات: بنود المكتب بالأكتر استخدامًا وباللي بتكتبه، «المحل» و«الملاحظة» من اللي كتبته قبل كده،
// التصنيفات الأولى من اللي بتسجله بإيدك، عائد الشهادة بيبدأ «النهارده»، اسم المحل اللي صلّحته بيتعلّم، وأسامي اللي ليك عندهم
const {boot,seed,t,done}=require('./harness');
const EV='{stopPropagation(){}}', NOW=Date.UTC(2026,8,16,12), D1=864e5, tick=()=>new Promise(r=>setImmediate(r));
const mk=(o,now)=>{const x=boot(seed(Object.assign({monthMode:'cal'},o||{})),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');return x;};
const O=(id,item,date,o)=>Object.assign({id,book:'office',kind:'expense',amount:50,item,ocat:'c1',account:'ocash',date,note:item,_q:1},o);
const M=(id,o)=>Object.assign({id,book:'me',kind:'expense',amount:50,cat:'grocery',account:'cash',date:'2026-09-10',note:'',_q:1},o);
const chips=h=>(h.match(/<button[^>]*>([^<]*)</g)||[]).map(z=>z.replace(/^.*>([^<]*)<$/,'$1'));

(async()=>{
{ // ---- بنود المكتب: الأكتر استخدامًا في 90 يوم، والقديم وراهم
  const L=[O('a','حبر طابعة','2026-09-15'),O('n1','نقل عفش','2026-09-01'),O('n2','نقل عفش','2026-08-20'),O('n3','نقل عفش','2026-08-10'),O('v1','ورق تصوير','2026-09-02'),O('v2','ورق تصوير','2026-09-03')].concat([1,2,3,4,5].map(i=>O('o'+i,'النقل القديم','2026-03-0'+i)));
  const x=mk({txns:L});t('بالأكتر استخدامًا في آخر 90 يوم', x.J('itemNames()').join()==='نقل عفش,ورق تصوير,حبر طابعة,النقل القديم', x.J('itemNames()').join());
  t('كتبت «نق»: اللي فيه كلمة بتبدأ كده بس، ولو من غير «ال»', chips(x.run("itemChips('f','نق',1)")).join()==='نقل عفش,النقل القديم', chips(x.run("itemChips('f','نق',1)")).join());
  t('كلمة من النص، ومن غير همزات', chips(x.run("itemChips('f','تصو',1)")).join()==='ورق تصوير');
  t('مفيش حاجة شبهه: مفيش اقتراح', x.run("itemChips('f','زز',1)")===''&&x.run("itemChips('f','بر',1)")==='');
  t('الاسم كامل: مايظهرش هو نفسه', chips(x.run("itemChips('f','نقل عفش',1)")).join()==='');
  t('8 بالكتير', (()=>{const y=mk({txns:Array.from({length:14},(v,i)=>O('z'+i,'بند '+String.fromCharCode(0x628+i),'2026-09-0'+(1+i%9)))});return chips(y.run("itemChips('f','')")).length===8&&chips(y.run("itemChips('f','بن',1)")).length===8;})());
}
{ // ---- المحل والملاحظة
  const x=mk({txns:[M('a',{place:'بندة',cat:'home'}),M('b',{place:'بندة',cat:'home'}),M('c',{place:'بقالة سيد',cat:'grocery'}),M('d',{place:'بن العميد',cat:'coffee'}),M('d2',{place:'بن العميد',cat:'coffee'}),M('d3',{place:'بن العميد',cat:'coffee'}),M('e',{place:'بيت الجبنة',cat:'home'}),
    M('of',{book:'office',place:'بيتزا المكتب',item:'أكل',ocat:'c1',account:'ocash'}),M('in',{kind:'income',place:'بنك',cat:undefined,icat:'other_in'}),
    M('n1',{note:'تيشيرت'}),M('n2',{note:'تيشيرت'}),M('n3',{note:'تيل',cat:'home'}),M('n4',{note:'تفاح من الفاتورة',items:[{name:'تفاح',amount:50,cat:'grocery'}]}),M('n5',{note:'ت'.repeat(41)}),M('n6',{note:'تصليح',feeOf:'n1',cat:'fees'}),M('n7',{note:'تحصيل',amount:-20})]});
  const S=(f,v,c,b,k)=>x.J(`sgVals('${f}','${b||'me'}','${k||'expense'}','${c||''}','${v}')`).join();
  t('من غير ولا حرف: مفيش', S('place','')===''&&S('place',' ')==='');
  t('نفس التصنيف الأول، وبعده الأكتر، و3 بالكتير', S('place','ب','grocery')==='بقالة سيد,بن العميد,بندة', S('place','ب','grocery'));
  t('حرف زيادة بيقلل', S('place','بن','home')==='بندة,بن العميد', S('place','بن','home'));
  t('المكتب والدخل كل واحد من عنده', S('place','بي','','office')==='بيتزا المكتب'&&S('place','بن','','me','income')==='بنك', S('place','بي','','office')+'|'+S('place','بن','','me','income'));
  t('الملاحظة: مش من الفواتير ولا الرسوم ولا التحصيل ولا الكلام الطويل', S('note','ت','home')==='تيل,تيشيرت', S('note','ت','home'));
  x.run("app.setBook('me');app.go('add')");t('الخانتين في فورم المصروف وراهم صندوق الاقتراحات', /oninput="app\.dset\('note',this\.value\)"><div class="sgb" data-sg="note" data-b="me" data-k="expense"/.test(x.V()));
}
{ // ---- التصنيفات الأولى: من اللي بتسجله بإيدك، والفواتير مابتتعدش
  const T=[];['home','home','home','health','health','repair'].forEach((c,i)=>T.push(M('h'+i,{cat:c})));for(let i=0;i<9;i++)T.push(M('r'+i,{cat:'dairy',items:[{name:'لبن',amount:50,cat:'dairy'}]}));
  const x=mk({txns:T});t('الفواتير مش داخلة في الترتيب', x.J('catsByUse().map(c=>c.id)').join()==='home,health,repair', x.J('catsByUse().map(c=>c.id)').join());
  t('وفلوس الأكل لسه بتعدّها', x.J('catsByUse(1).map(c=>c.id)')[0]==='dairy');
}
{ // ---- عائد الشهادة: بيبدأ «النهارده» في الفورم والحفظ، ومفيش شهادة تانية بتفتح لوحدها
  const C=i=>({id:'c'+i,name:'شهادة '+i,amount:10000,rate:18,start:'2026-01-10',months:36,account:'cib',payments:[],_p:1});
  const x=mk({certs:[C(1),C(2)]});x.run("app.go('assets');app.setAtab('certs');app.certPayOpen('c1')");const h=x.V();
  t('التاريخ النهارده', /value="2026-09-16"/.test(h), (h.match(/value="20[^"]*"/g)||[]).join());
}
{ // ---- اسم المحل
  const x=mk({});x.run("localStorage.setItem(AKEY,'sk-ant-1');shrinkAll=async()=>['b64'];shrinkKeep=async()=>'small';");
  const rd=(y,m)=>async(items)=>{y.run("fetch=async()=>({status:200,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:"+JSON.stringify(JSON.stringify({merchant:m,date:'16/09/2026',items:items||[{raw:'ABC '+m,name:'لبن',qty:1,amount:40,cat:'dairy'}]}))+"}]})});app.go('scan');app.pickFile({files:[{}],value:''})");for(let i=0;i<12;i++)await tick();};
  const sv="Object.assign(scan,{extra:false,split:false,fromFloat:false,hasFee:false});app.scanAccount('cash');app.saveReceipt();", P=(y,k)=>(y||x).J(`((D.placeLearn||{})[rawKey('${k}')]||{})`), last=y=>(y||x).run("D.txns.find(z=>z.items).id");
  await rd(x,'HYPER ONE 12')();t('أول مرة: زي ما اتقرا', x.run('scan.merchant')==='HYPER ONE 12');
  x.run("app.scanMerchant('هايبر');"+sv);t('غيّرته وقت الحفظ: اتعلّم', P(0,'HYPER ONE 12').n==='هايبر'&&x.run("D.txns[0].merchant||D.txns[0].place")==='هايبر', JSON.stringify(P(0,'HYPER ONE 12')));
  await rd(x,'hyper  one 12')();t('الفاتورة الجاية (بحروف صغيرة ومسافات): باسمه', x.run('scan.merchant')==='هايبر', x.run('scan.merchant'));x.run(sv);
  x.run('app.undoLast()');t('التراجع عن التانية: لسه متعلّم من الأولى', P(0,'HYPER ONE 12').n==='هايبر');
  await rd(x,'سوق الخضار')();x.run(sv);await rd(x,'سوق الخضار')();t('محل سبته زي ما هو: بيفضل زي ما هو', x.run('scan.merchant')==='سوق الخضار');x.run(sv);
  /* تعديل بعد الحفظ: آخر فاتورة اتقرا فيها الاسم بس */
  await rd(x,'KIOSK 9')();x.run(sv);const old=last();await rd(x,'KIOSK 9')();x.run(sv);const nw=last();t('فاتورتين', old!==nw);
  x.run(`app.startTxnEdit(${EV},'${old}');app.scanMerchant('كشك قديم');app.saveReceipt()`);t('تعديل القديمة مابيغيرش اللي اتعلمه', P(0,'KIOSK 9').n==='KIOSK 9', P(0,'KIOSK 9').n);
  x.run(`app.startTxnEdit(${EV},'${nw}');app.scanMerchant('كشك');app.saveReceipt()`);t('وتعديل الأحدث بيمشي معاه', P(0,'KIOSK 9').n==='كشك', P(0,'KIOSK 9').n);
  x.run('app.undoLast()');t('والتراجع بيرجّعه', P(0,'KIOSK 9').n==='KIOSK 9');
  /* توحيد الأماكن */
  {const y=mk({txns:['Hyber Store','Hyper Store','Hyper Store'].map((p,i)=>M('p'+i,{place:p,merchant:p})),placeLearn:{'mkt 3':{n:'Hyber Store'},'mkt 4':{n:'محل تاني'}}});const g=y.J('placeGroups()')[0];
    y.run(`app.placeGroupMerge(${JSON.stringify(g&&g.key||'')})`);t('وحّدت المحلات: اللي اتعلمه بقى بالاسم الموحّد', !!g&&P(y,'MKT 3').n==='Hyper Store'&&P(y,'MKT 4').n==='محل تاني', JSON.stringify(y.J('D.placeLearn')));}
  /* المكتب بيستعمل نفس اللي اتعلمه، ونسخة قديمة من غير القايمة */
  x.run("app.setBook('office')");await rd(x,'HYPER ONE 12')();t('المكتب: نفس الاسم', x.run('scan.merchant')==='هايبر');
  const y=mk({});t('نسخة قديمة من غير القايمة: بتفتح', y.run("D.placeLearn===undefined?1:0")===1&&y.run("placeLearned('أي حاجة')")==='أي حاجة');
  /* جهازين: كل واحد اتعلّم محل */
  const b=x.run('JSON.stringify(D)'), dev=(k,n)=>{const z=boot(JSON.parse(b),NOW+D1);z.run(`placeLearnSave('${k}','${n}');save()`);return z.run('JSON.stringify(D)');};
  const m=JSON.parse(x.run(`JSON.stringify(syncMerge(${b},${dev('SHOP A','محل ألف')},${dev('SHOP B','محل باء')}).placeLearn)`)), V=Object.values(m).map(z=>z.n);
  t('جهازين: الاتنين فضلوا، واللي قبلهم', V.indexOf('محل ألف')>-1&&V.indexOf('محل باء')>-1&&V.indexOf('هايبر')>-1, V.join());
}
{ // ---- أسامي «فلوس ليا عند حد»
  const x=mk({owed:[{id:'1',who:'زيزو',amount:0,got:true,date:'2026-05-01',note:''},{id:'2',who:'ميمي',amount:20,date:'2026-09-01',note:''},{id:'3',who:'حد',amount:5,date:'2026-09-02',note:''}],
    txns:[M('i',{kind:'income',from:'جهة تحويل',icat:'other_in',cat:undefined})],subs:[{id:'s',name:'موسيقى',amount:100,cur:'EGP',cycle:'monthly',next:'2026-10-01',account:'cash',payments:[],dues:[],people:[{name:'توتو',amount:50}]}]});
  t('اللي كان ليك عندهم بس، الأحدث الأول', x.J('owerNames()').join()==='ميمي,زيزو,توتو', x.J('owerNames()').join());
  x.run("app.setBook('me');app.go('add');app.setKind('expense');app.setAccount('cash');app.setCat('home');app.dset('amount','100');app.setExtra(true);app.xtra('owed');app.setOwedKind('share')");
  const C=()=>(x.V().match(/app\.whoPick\('owed','([^']+)'\)/g)||[]).map(z=>z.slice(20,-2)).join();t('ظاهرين في الفورم', C()==='ميمي,زيزو,توتو', C());
  x.run("app.whoPick('owed','ميمي')");t('دوسة: الاسم اتكتب ومابقاش في الاختيارات', x.J('draft.owedPeople.map(p=>p.name)').join()==='ميمي'&&C()==='زيزو,توتو', JSON.stringify(x.J('draft.owedPeople')));
  x.run("app.owedPerson(0,'amount','40');app.whoPick('owed','زيزو')");t('التانية: صف جديد، والأول زي ما هو', JSON.stringify(x.J('draft.owedPeople'))==='[{"name":"ميمي","amount":"40"},{"name":"زيزو","amount":""}]', JSON.stringify(x.J('draft.owedPeople')));
  x.run("draft.owedPeople=[{name:'ز',amount:''}];render();app.whoPick('owed','زيزو')");t('كاتب أول حرف: بيكمّله في مكانه', JSON.stringify(x.J('draft.owedPeople'))==='[{"name":"زيزو","amount":""}]', JSON.stringify(x.J('draft.owedPeople')));
}
{ // الاسم الجاهز مابيمسحش حد تاني كتبه بمبلغه
  const x=boot(seed({owed:[{id:'o1',who:'سامي بدر',amount:50,date:'2026-09-01',note:'غدا'}]}));x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')'));
  x.run("app.setBook('me');app.go('add');app.setKind('expense');app.setExtra&&0;app.setOwed(true);draft.owedPeople=[{name:'سامي',amount:'100'}];render();app.whoPick('owed','سامي بدر')");
  t('«سامي» بـ100 فضل، والتاني صف جديد', JSON.stringify(x.J('draft.owedPeople.map(p=>[p.name,p.amount])'))==='[["سامي","100"],["سامي بدر",""]]', JSON.stringify(x.J('draft.owedPeople')));
  /* ملاحظات كتبها البرنامج مش بتتعرض */
  const T=(id,q,o)=>Object.assign({id,book:'me',kind:'income',amount:20,icat:'diff',account:'cash',date:'2026-09-10',_q:q},o);
  const y=boot(seed({subs:[{id:'s1',name:'Musicly',amount:200,cur:'EGP',cycle:'monthly',next:'2026-10-14',account:'card',cat:'subs',payments:[{t:'p1',d:'2026-09-14'}],dues:[]}],
    txns:[T('a',1,{note:'زيادة تحصيل من زيزو'}),T('b',2,{note:'باقي تقريب — نور'}),T('c',3,{note:'زيارة'}),{id:'p1',book:'me',kind:'expense',amount:200,account:'card',cat:'subs',date:'2026-09-14',note:'Musicly',_q:4},
      {id:'d',book:'me',kind:'expense',amount:9,account:'card',cat:'fees',date:'2026-09-14',note:'تدبير عملة — سحابة',_q:5}]}));
  const S=(k,v)=>y.run(`sgVals('note','me','${k}','','${v}').join()`);
  t('الزيادة: لأ، وملاحظته هو: أيوه', S('income','ز')==='زيارة', S('income','ز'));t('«باقي تقريب» والاشتراك والتدبير: لأ', S('income','ب')+S('expense','M')+S('expense','ت')==='', S('income','ب')+S('expense','M')+S('expense','ت'));
}
done();
})();
