/* المرحلة 3 من المراجعة الشاملة (كل الشاشات): السطر اللي بيقول ناقص إيه، زرار مين في فاتورة المكتب، عائد الشهادة بأزرار التاريخ،
   فورم الباقة بيتقفل لما تسيب الشاشة، تقريب التصنيفات، تدبير اشتراك حد تاني في «اشتراكات»، والكلام الموحد */
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), J=JSON.stringify;
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const mk=(o,now)=>{const x=boot(seed(o),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.txt=()=>strip(x.V());
  x.run("globalThis.__a='';globalThis.alert=m=>{__a+=m;};");
  x.miss=id=>{const m=x.V().match(new RegExp('id="'+id+'"[^>]*>([^<]*)<'));return m?m[1]:null;};
  x.off=id=>{const m=x.V().match(new RegExp('id="'+id+'"([^>]*)>'));return !!m&&/ disabled/.test(m[1]);};return x;};
const YN="draft.hasDisc=draft.owed=draft.fromFloat=draft.hasFee=draft.arr=false;draft.extra=false;";
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,300),false);}};

block('ناقص إيه', ()=>{
  let x=mk();x.run(`app.go('add');app.setKind('expense');${YN}render()`);
  t('من غير مبلغ: مفيش لوم', x.miss('xmiss-entry')==='');
  x.run("app.dset('amount','100');render()");t('المبلغ اتكتب: بيقول الحساب والتصنيف', x.miss('xmiss-entry')==='فاضل: دفعت من إيه، التصنيف'&&x.off('entrysave'), x.miss('xmiss-entry'));
  x.run("app.setAccount('cash');"+YN+"render()");t('وبعد الحساب: التصنيف بس', x.miss('xmiss-entry')==='فاضل: التصنيف', x.miss('xmiss-entry'));
  x.run("app.setCat('eatout');"+YN+"render()");t('وبعد ما كملت: مفيش سطر والحفظ مفتوح', x.miss('xmiss-entry')===''&&!x.off('entrysave'), x.miss('xmiss-entry'));
  x=mk();x.run(`app.go('add');app.setKind('income');app.dset('amount','100');render()`);
  t('الدخل بكلامه', x.miss('xmiss-entry')==='فاضل: دخلت على أنهي حساب، نوع الدخل', x.miss('xmiss-entry'));
  x=mk({office:true});x.run("app.setBook('office');app.go('add');app.oSet('amount','50');draftO.extra=draftO.hasFee=false;render()");
  t('المكتب', /^فاضل: .*اسم البند، التصنيف$/.test(x.miss('xmiss-office')||''), x.miss('xmiss-office'));
});
block('فاتورة المكتب', ()=>{
  const S="scan=Object.assign(scan0(),{stage:'review',merchant:'محل',date:today(),items:[{name:'ورق',qty:1,amount:50,cat:D.cats[0].id}]});tab='scan';render();";
  const x=mk({office:true});x.run("book='me';"+S);t('فاتورتي: زرار «ليا» موجود', /class="who/.test(x.V()));
  x.run("app.setBook('office');"+S);t('فاتورة المكتب: مفيش زرار مين', !/class="who/.test(x.V())&&/ورق/.test(x.V()));
});
block('عائد الشهادة', ()=>{
  const C={id:'c',name:'شهادة',amount:10000,rate:18,start:'2026-01-10',end:'2029-01-10',monthly:150,day:10,account:'cib',payments:[],covered:'2026-08'};
  let x=mk({certs:[C]});x.run("app.certPayOpen('c',1)");
  t('أزرار التاريخ العادية مش خانة تاريخ', /setCertEarlyD/.test(x.V())&&/setCertEarlyBk/.test(x.V())&&!/id="cerd"/.test(x.V()));
  x.run("app.setCertEarlyD(yesterday());app.setCertEarlyBk(today());");t('اخترت الاتنين', x.J('certEarlyD.d')==='2026-09-24'&&x.J('certEarlyD.bk')==='2026-09-25');
  x.run("app.setCertEarlyBk(today())");t('نفس الزرار تاني بيشيل تاريخ الكشف', x.J('certEarlyD.bk')==='');
  x.run("app.certPayOpen('c',1)");t('وكل فتحة بتبدأ من جديد', x.J('certEarlyD.d')==='');
});
block('الباقة', ()=>{
  const x=mk({lines:[{id:'l',name:'خط',bal:50,price:100,next:'2026-10-10',day:10,log:[]}]});
  x.run("app.go('wallet');app.setWtab('subs');app.lineOpen('l','charge')");t('فورم الشحن اتفتح', x.run('lineFor')==='l'&&x.run('lineMode')==='charge');
  x.run("app.go('home');app.go('wallet');app.setWtab('subs')");t('سيبت الشاشة ورجعت: مقفول', !x.run('lineFor')&&!x.run('lineMode'));
});
block('التقريب', ()=>{
  t('المجموع زي الإجمالي بالظبط', (()=>{const o=mk().J("centFit({a:10.004,b:20.004,c:30.004},60.012)");return Math.abs(o.a+o.b+o.c-60.01)<1e-9;})());
  t('الفرق بيروح للي تقريبه بعد أكتر', J(mk().J("centFit({a:10.004,b:20.0049,c:30.001},60.0099)"))===J({a:10,b:20.01,c:30}), J(mk().J("centFit({a:10.004,b:20.0049,c:30.001},60.0099)")));
  t('والناقص كمان', J(mk().J("centFit({a:10.006,b:20.0051,c:30.006},60.0171)"))===J({a:10.01,b:20,c:30.01}), J(mk().J("centFit({a:10.006,b:20.0051,c:30.006},60.0171)")));
});
block('نفس الأرقام في الرئيسية والملخص والرسم', ()=>{
  const F=(id,L)=>({id,book:'me',kind:'expense',amount:L.reduce((a,z)=>a+z[1],0)-0.01,cat:L[0][0],account:'cash',date:'2026-09-10',items:L.map((z,i)=>({name:'صنف '+id+i,qty:1,amount:z[1],cat:z[0]})),disc:0.01});
  const x=mk({monthMode:'salary',txns:[F('a',[['eatout',33.33],['grocery',33.34],['produce',33.34]]),F('b',[['eatout',11.11],['grocery',22.23],['produce',7.77]]),
    {id:'sl',book:'me',kind:'income',amount:9000,salary:true,account:'cib',date:'2026-09-01'}]});
  const H=x.J("(function(){const o={};monthStats().byCat.forEach(z=>o[z[0]]=z[1]);return o;})()"), S=x.J("(function(){const o={};const P=salaryPeriods()[0];periodSummary(P.from,P.to).byCat.forEach(z=>o[z[0]]=z[1]);return o;})()"),
    A=x.J("astChart().slice(-1)[0].C");
  t('التلاتة زي بعض', J(H)===J(S)&&Object.keys(H).length===3&&Object.keys(H).every(k=>Math.abs(H[k]-A[k])<1e-9), J([H,S,A]));
  t('ومجموعهم = مصاريفك (141.10)', Math.abs(Object.values(H).reduce((a,v)=>a+v,0)-141.10)<1e-9, J(H));
});
block('قسط على 3 تصنيفات: القرش مابيعملش صف لوحده', ()=>{
  const x=mk({monthMode:'salary',installments:[{id:'q',name:'جهاز',mode:'bank',src:'card',account:'card',principal:1200,rate:0,monthly:100,months:12,paid:0,firstKey:'2026-09',buyDate:'2026-08-25',payments:[]}],
    txns:[{id:'sl',book:'me',kind:'income',amount:9000,salary:true,account:'cib',date:'2026-08-20'},
      {id:'ib',book:'me',kind:'expense',amount:1200,cat:'eatout',account:'card',date:'2026-08-25',insBuy:'q',note:'جهاز',items:['eatout','grocery','produce'].map((c,i)=>({name:'حاجة '+i,qty:1,amount:400,cat:c}))}]},Date.UTC(2026,9,1,12));
  const p=x.J("astChart().find(z=>Object.keys(z.L).length)");
  t('القسط اتقسم على التلاتة ومجموعهم 100', Object.values(p.L).length===3&&Math.abs(Object.values(p.L).reduce((a,g)=>a+g.v,0)-100)<1e-9&&p.s===100, J(p));
  t('مفيش «باقي» بقرش', Object.values(p.C).every(v=>!v)&&Object.values(p.L).every(g=>Math.abs(g.L.reduce((a,z)=>a+z.v,0)-g.v)<1e-9), J(p.C));
});
block('مرتجع أكتر من المصروف في تصنيف', ()=>{
  const x=mk({monthMode:'salary',txns:[{id:'sl',book:'me',kind:'income',amount:9000,salary:true,account:'cib',date:'2026-09-01'},{id:'a',book:'me',kind:'expense',amount:500,cat:'grocery',account:'cash',date:'2026-09-10'},{id:'b',book:'me',kind:'expense',amount:-120,cat:'eatout',account:'cash',date:'2026-09-11'}]});
  x.run("app.go('month')");t('في ملخص الشهر بعلامة ناقص، والمجموع 380', />−120<\/span>/.test(x.V())&&/380/.test(x.V())&&!/>-120</.test(x.V()));
});
block('رسالة «تراجع»', ()=>{
  const x=mk();const R=w=>x.run("TOASTSAME.test('"+w+"')");
  t('الكلمة الواحدة بس اللي بتختفي', R('اتسجل')&&R('اتعدلت')&&!R('اتسجل — المصاريف خلصت')&&!R('مااتحفظش على الموبايل'));
});
block('تقرير تقفيل قديم', ()=>{
  const x=mk({office:true});const L=(v,o)=>strip(x.run("(function(){const r=officeReport('2026-09-01','2026-09-20');r.result="+v+";return repLines(r,"+o+");})()"));
  t('اللي فات بصيغة الماضي، والشغال لأ', /كان معاك من العهدة وقت التقفيل/.test(L(100,1))&&!/كان معاك/.test(L(100,0))&&/كان ليك في العهدة/.test(L(-100,1))&&!/كان ليك/.test(L(-100,0)));
});
block('تعديل الاشتراك', ()=>{
  const x=mk({subs:[{id:'s',name:'اشتراك',amount:100,cur:'EGP',cycle:'monthly',next:'2026-10-10',day:10,account:'cash',cat:'subs',owner:'me',payments:[],people:[],dues:[]}]});const b=x.J('D.subs[0]');
  x.run("app.go('wallet');app.setWtab('subs');app.startSubEdit('s')");const v=x.V(), i=['اسم الاشتراك','الاشتراك ده بتاع مين؟','القيمة','بيتخصم من','الخصم الجاي إمتى؟'].map(k=>v.lastIndexOf(k));
  t('نفس ترتيب فورم الإضافة', i.every((z,k)=>z>-1&&(!k||z>i[k-1])), J(i));
});
block('تدبير اشتراك حد تاني', ()=>{
  const x=mk({subs:[{id:'s',name:'اشتراك',amount:100,cur:'EGP',cycle:'monthly',next:'2026-09-25',day:25,account:'visa',cat:'subs',owner:'other',ownerName:'سامي',arr:true,payments:[],people:[],dues:[]}],
    txns:[{id:'sl',book:'me',kind:'income',amount:9000,salary:true,account:'cib',date:'2026-09-01'}]});
  const cr=x.run("(D.accounts.find(a=>a.credit)||{}).id");
  x.run(`D.subs[0].account='${cr}';app.go('wallet');app.setWtab('subs');paySubFor='s';paySubDate='2026-09-25';render();app.confirmPaySub('s');app.go('home');app.startFeeFix('s|'+D.txns[0].id);app.confirmFee('s|'+D.txns[0].id);save();render()`);
  const L=x.J("(astChart()||[]).map(p=>Object.values(p.L).map(g=>[g.nm,g.cat,g.v]))");
  t('تحت «اشتراكات» مش «فلوس عند الناس»', L.some(p=>p.some(g=>g[1]==='subs'))&&!L.some(p=>p.some(g=>g[1]==='lentcat')));
});
block('الكلام', ()=>{
  const x=mk({office:true});
  t('جمعية جمعية', x.run("gamNm('جمعية الشغل')")==='جمعية الشغل'&&x.run("gamNm('الجمعيه')")==='الجمعيه'&&x.run("gamNm('الشغل')")==='جمعية الشغل');
  t('السنة لو مش السنة دي بس', !/2026/.test(x.run("shortY('2026-03-02')"))&&/2025$/.test(x.run("shortY('2025-03-02')")));
  t('الحساب جوه جملة بيقول فيه كام', strip(x.run("srcSay(D.accounts.find(a=>a.id==='cash'))")).replace(/\s+/g,' ').trim()==='كاش (فيه 5,000 )', strip(x.run("srcSay(D.accounts.find(a=>a.id==='cash'))")));
  const src=require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
  t('«إخفاء» مابقتش موجودة', !/>إخفاء<|'إخفاء'/.test(src));
});
block('شاشة البداية', ()=>{
  const x=mk();t('من غير حسابات', x.run('welWhy()')==='فاضل تضيف حساب واحد على الأقل');
  x.run("wel.accs=[{kind:'cash',name:'كاش',opening:'0'}]");t('جاهز', x.run('welWhy()')==='');
  x.run("app.welSet(0,'name',' ')");t('مسحت الاسم: بيقول', x.run('welWhy()')==='فاضل: اسم الحساب.');
  x.run("app.welSet(0,'name','كاش');app.welSet(0,'opening','')");t('من غير رصيد: بيقول', x.run('welWhy()')==='فاضل: الرصيد دلوقتي.');
});
block('تصفية عهدة حد', ()=>{
  const x=mk({office:true});x.run("hdD={date:today(),lines:[{item:'',ocat:'',amount:''}]}");
  t('قبل ما يكتب: ساكت', x.run('hdSettleWhy(100)')==='');
  x.run("hdD.lines=[{item:'ورق',ocat:'',amount:'40'}]");t('التصنيف ناقص', x.run('hdSettleWhy(100)')==='فاضل: التصنيف');
  x.run("hdD.lines[0].ocat='x';hdD.back='70'");t('رجّع أكتر من اللي معاه', /أكتر من اللي فاضل معاه/.test(x.run('hdSettleWhy(100)')));
  x.run("hdD.back='60'");t('الحساب ناقص', x.run('hdSettleWhy(100)')==='فاضل: على أنهي حساب');
  x.run("hdD.acc='ocash'");t('كامل: ساكت والحفظ مفتوح', x.run('hdSettleWhy(100)')===''&&x.run('hdSettleOk(100)')===true);
  x.run("hdD={date:today(),lines:[{item:'ورق',ocat:'x',amount:'140'}]}");t('صرف أكتر: السؤال', x.run('hdSettleWhy(100)')==='فاضل: اديتهوله دلوقتي؟');
});
done();
