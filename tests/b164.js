/* قايمة الرأي (23 ديسمبر): اللي كان بيتكتب بيرجع بعد القفل، تاريخ لسه ماجاش، حساب مافيهوش فلوس باهت، الفاوتشر اللي غطّى الكل
   من غير حساب، الكارت 10% فوق حده، عملة الاشتراك، والكارت مش مكان لفلوس جاية من حد */
const {boot,seed,t,done,IDB}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), J=JSON.stringify;
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const ACC=o=>{const a=seed().accounts;Object.keys(o||{}).forEach(id=>Object.assign(a.find(x=>x.id===id),o[id]));return a;};
const wrap=x=>{x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.run("globalThis.__a='';globalThis.alert=m=>{__a+=m;};");
  x.btn=k=>{const b=x.doc.querySelectorAll('#view button.btn[onclick]').find(b=>b.getAttribute('onclick').indexOf('app.'+k+'(')===0);return b?{off:!!b.disabled,line:b.previousElementSibling?strip(b.previousElementSibling.innerHTML).trim():''}:null;};
  x.off=k=>{const b=x.btn(k);return !!b&&b.off;};x.on=k=>{const b=x.btn(k);return !!b&&!b.off;};
  /* زراير صف الحسابات: [الاسم، باهت؟، مختار؟] بالترتيب اللي على الشاشة */
  x.chips=fn=>(x.V().match(/<button class="chip[^"]*"[^>]*onclick="[^"]*"[^>]*>[\s\S]*?<\/button>/g)||[]).filter(h=>h.indexOf(fn)>-1||/deadTap/.test(h)).map(h=>[strip(h.replace(/<button[^>]*>/,'')).trim(),/ dead"/.test(h),/chip[^"]* on"/.test(h)]);
  x.txt=()=>strip(x.V());x.toast=()=>x.run('_lastToast');return x;};
const mk=(o,now)=>wrap(boot(seed(o),now||NOW));
/* البرنامج اتقفل واتفتح تاني على نفس الموبايل */
const again=(x,now)=>{const raw=Object.assign({},x.store);raw[IDB]=x.store[IDB];boot.raw=raw;return wrap(boot(null,now||NOW));};
const tick=async n=>{for(let i=0;i<(n||30);i++)await new Promise(r=>setImmediate(r));};
const YN="draft.hasDisc=draft.owed=draft.fromFloat=draft.hasFee=draft.arr=false;draft.extra=false;";
const entry=(k,acc,kind)=>`app.go('add');app.setKind('${kind||'expense'}');app.setAccount('${acc||'cash'}');app.setCat('eatout');${YN}app.dset('amount','${k}');render();`;
const V=(id,a)=>({id,code:id,amount:a,expiry:'2027-01-01',used:false,added:'2026-09-01'});
const sub=o=>Object.assign({id:'s',name:'اشتراك',amount:300,cur:'EGP',cycle:'monthly',next:'2026-10-10',day:10,account:'cash',cat:'subs',payments:[],people:[],dues:[]},o||{});
const B=[];const block=(n,f)=>B.push([n,f]);

block('حساب مافيهوش فلوس', ()=>{
  let x=mk({accounts:ACC({cash:{opening:0},cib:{opening:-50}})});x.run("app.go('add');app.setKind('expense');openRow={};render();");
  let c=x.chips('app.setAccount');
  t('الكارت الأول، والفاضيين في الآخر وباهتين', J(c.filter(z=>z[1]).map(z=>z[0].split(' ·')[0]))===J(['كاش','حساب CIB'])&&c.findIndex(z=>z[1])>c.findIndex(z=>/كارت/.test(z[0])), J(c));
  t('رقم اللي بالسالب أحمر، والصفر لأ', /حساب CIB · <span class="n neg">/.test(x.V())&&/كاش · <span class="n">0</.test(x.V()));
  x.run("app.deadTap('cash','me')");t('الدوسة على حساب فاضي بتقول السبب وماتختارش', /«كاش» مافيهوش فلوس/.test(x.toast())&&/سجّلها الأول/.test(x.toast())&&x.run('draft.account')!=='cash', x.toast());
  x.run("app.deadTap('cib','me')");t('وبالسالب بيقول كام', /بالسالب 50/.test(x.toast()), x.toast());
  x.run("app.setKind('income');openRow={};render()");t('الدخل: مفيش حاجة باهتة', !/ dead"/.test(x.V()));
  x.run("app.setKind('transfer');openRow={};render()");t('التحويل: اللي بيطلع منه باهت لو فاضي', x.chips('app.setAccount').filter(z=>z[1]).length===2);
  x=mk({accounts:ACC({cash:{opening:0}})});x.run("app.go('add');app.setKind('transfer');render()");
  t('تحويل وحساب واحد بس فيه فلوس: بيتختار لوحده', x.run('draft.account')==='cib', x.run('draft.account'));
  t('والمكان اللي بيروحله الفاضي بيتختار عادي', x.run("xferToIds('cib')").indexOf('cash')>-1&&/setTo\('cash'/.test(x.V()));
  x.run("app.setKind('income')");t('غيّرت لـ«دخل»: الحساب اللي اتختار لوحده بيتشال', x.run('draft.account')==='', x.run('draft.account'));
  x.run("app.setKind('transfer');app.setAccount('cib');app.setKind('income')");t('حساب اخترته بإيدك بيفضل', x.run('draft.account')==='cib');
  /* المكتب: رصيد المكتب بس */
  x=mk({accounts:ACC({ocash:{openingOffice:0},cash:{opening:0}})});x.run("app.setBook('office');app.go('add');app.oKind('expense');openRow={};render()");
  c=x.chips('app.oAccount');t('المكتب: كاش العهدة فاضي وباهت، والبنك بنصيب المكتب', c.some(z=>/كاش العهدة/.test(z[0])&&z[1])&&c.some(z=>/نصيب المكتب/.test(z[0])&&!z[1]), J(c));
  x.run("app.oKind('float');openRow={};render()");t('استلام عهدة: مفيش باهت', !/ dead"/.test(x.V()));
  /* عملية قديمة على حساب بقى فاضي */
  x=mk({accounts:ACC({cash:{opening:100}})});x.run(entry(100));x.run("app['saveEntry']()");t('اتسجلت بكل اللي في الكاش', x.B('me','cash')===0);
  const id=x.J("D.txns[0].op");const d0=x.run("JSON.stringify(D.txns)");x.run(`openOp('${id}');openRow={};render()`);
  c=x.chips('app.setAccount');t('التعديل: حساب العملية نفسها مش باهت', c.some(z=>/^كاش/.test(z[0])&&!z[1]&&z[2]), J(c));
  t('و«احفظ» مفتوح من غير تغيير', x.on('saveEntry'), J(x.btn('saveEntry')));x.run("app['saveEntry']()");t('وماتغيرش حاجة', x.run("JSON.stringify(D.txns)")===d0);
  x.run(`openOp('${id}');app.setAccount('cib');openRow={};render()`);t('اخترت حساب تاني وانت بتعدّل: تقدر ترجع لحسابها', x.chips('app.setAccount').some(z=>/^كاش/.test(z[0])&&!z[1]), J(x.chips('app.setAccount')));
  /* الاشتراك بيتدفع بعدين: مايتقفلش */
  x=mk({accounts:ACC({cash:{opening:0}})});x.run("app.go('wallet');wtab='subs';app.toggleSub();openRow={};render()");t('اشتراك جديد: الحساب الفاضي يتختار (الدفع لسه جاي)', !/ dead"/.test(x.V())&&/كاش · /.test(x.V()));
});
block('الكارت 10% فوق حده', ()=>{
  let x=mk({accounts:ACC({card:{opening:0,limit:10000}})});
  t('كارت متاحه صفر: لسه بيتختار', x.run("accDry(D.accounts.find(a=>a.id==='card'),'me')")===false);
  x.run(entry(1000,'card'));t('1,000 (10% من 10,000): مفتوح', x.on('saveEntry'), J(x.btn('saveEntry')));
  x.run("app.dset('amount','1000.5');payLock()");t('1,000.5: مقفول والسطر بيقول المسموح', x.off('saveEntry')&&/تعدّي الحد بـ ?1,000 بس/.test(x.btn('saveEntry').line), J(x.btn('saveEntry')));
  x.run("app.dset('amount','1000');render();app['saveEntry']()");t('اتسجل والمتاح بقى بالسالب', x.B('me','card')===-1000&&x.run("availOf('card')")===-1000);
  x.run("app.go('add');app.setKind('expense');openRow={};render()");t('وصل لآخره: بقى باهت', x.chips('app.setAccount').some(z=>/كارت/.test(z[0])&&z[1]));
  x.run("app.deadTap('card','me')");t('والسبب', /وصل لآخر اللي مسموح بيه/.test(x.toast())&&/سدد منه/.test(x.toast()), x.toast());
  x=mk({accounts:ACC({card:{opening:0,limit:10000,overPct:0}})});t('النسبة صفر في إعداد الكارت: بيبهت عند الصفر', x.run("accDry(D.accounts.find(a=>a.id==='card'),'me')")===true);
  x=mk({accounts:ACC({card:{opening:0,limit:10000,overPct:5}})});x.run(entry(501,'card'));t('5%: 501 مقفول و500 مفتوح', x.off('saveEntry')&&(x.run("app.dset('amount','500');payLock()"),x.on('saveEntry')), J(x.btn('saveEntry')));
  /* الإعداد نفسه */
  x=mk();x.run("app.go('settings');accCfgInit();accOpen='card'");const c0=x.run("JSON.stringify(D.accounts)");
  t('الإعداد بيبدأ على 10', x.J("accCfg.card.overPct")==='10');x.run("app.accCfgSet('card','overPct','')");t('فاضي: مقفول', x.run("accCfgOk('card')")===false);
  x.run("app.accCfgSet('card','overPct','0');app.saveAccount('card')");t('0 بيتحفظ', x.J("D.accounts.find(a=>a.id==='card').overPct")===0);
  x=mk();t('كاش مابيعدّيش الصفر', x.run("accFloor(D.accounts.find(a=>a.id==='cash'))")===0);
});
block('الفاوتشر غطّى الكل', ()=>{
  let x=mk({vouchers:[V('v1',300),V('v2',200)]});
  x.run(`app.go('add');app.setKind('expense');app.setCat('grocery');${YN}app.dset('amount','500');render();`);
  t('من غير حساب ولا فاوتشر: مقفول', x.off('saveEntry'));
  x.run("app.setVch('v1')");t('غطّى جزء: لسه لازم حساب', x.off('saveEntry')&&/دفعت من إيه/.test(x.txt())&&/app\.setAccount/.test(x.V()));
  x.run("app.setVch('v2')");t('غطّى الكل: مفيش صف حسابات، والحفظ مفتوح', !/app\.setAccount\(/.test(x.V())&&/غطّت المبلغ كله/.test(x.txt())&&x.on('saveEntry'), J(x.btn('saveEntry')));
  const b0=x.run("JSON.stringify([balances('me'),balances('office')])");x.run("app['saveEntry']()");
  const m=x.J("D.txns[0]");t('اتسجل من غير حساب والأرصدة ماتغيرتش', m.account===''&&m.amount===0&&x.run("JSON.stringify([balances('me'),balances('office')])")===b0, J(m));
  t('ومحسوب في مصاريفك بالمبلغ كله', x.run("mySpend(D.txns[0])")===500, x.run("mySpend(D.txns[0])"));
  x.run("app.go('log')");t('السجل: «فاوتشر» مكان الحساب', /فاوتشر/.test(x.txt())&&!/undefined|—\s*<\/bdi>/.test(x.V()));
  const d0=x.run("JSON.stringify([D.txns,D.vouchers,D.ops])"), op=m.op;x.run(`openOp('${op}')`);t('التعديل: مفتوح من غير حساب', x.on('saveEntry'), J(x.btn('saveEntry')));
  x.run("app['saveEntry']()");t('من غير تغيير: زي ما هي', x.run("JSON.stringify([D.txns,D.vouchers,D.ops])")===d0);
  x.run(`openOp('${op}');app.dset('amount','600');render()`);t('زوّدت المبلغ في التعديل: الحساب بقى مطلوب', x.off('saveEntry')&&/app\.setAccount/.test(x.V()));
  x.run("app.setAccount('cash');app.setHasFee&&0;app['saveEntry']()");t('والفرق طلع من الكاش', x.B('me','cash')===4900, x.B('me','cash'));
  /* قديمة متسجلة على الكارت */
  x=mk({vouchers:[Object.assign(V('v1',300),{used:true,usedOn:'2026-09-10'})]});
  x.run("D.txns.unshift({id:'o1',op:'op1',book:'me',kind:'expense',amount:0,cat:'grocery',account:'card',date:'2026-09-10',note:'',voucher:{id:'v1',code:'v1',amount:300}});D.ops={op1:{f:'entry',b:'me',v:2,d:{kind:'expense',amount:'300',account:'card',cat:'grocery',date:'2026-09-10',vchIds:['v1'],arr:false,hasFee:false,extra:false}}};sortTxns();save()");
  const Q="JSON.stringify([D.txns.map(t=>[t.id,t.account,t.amount,t.voucher.amount]),D.vouchers.length,balances('me')])", o0=x.run(Q);x.run("openOp('op1')");t('عملية قديمة متغطية على الكارت: الحساب باين', /app\.setAccount/.test(x.V()));x.run("app['saveEntry']()");
  t('وتتحفظ من غير تغيير زي ما هي', x.run(Q)===o0);
  /* الفاتورة، ومعاها صنف للمكتب */
  x=mk({vouchers:[V('v1',300)]});const rc=off=>`tab='scan';book='me';scan=Object.assign(scan0(),{stage:'review',merchant:'محل',items:[{name:'صنف',amount:200,cat:'grocery',qty:1},{name:'تاني',amount:100,cat:'grocery',qty:1${off?',off:true':''}}],split:false,hasFee:false,fromFloat:false,extra:false,oitem:'بند',ocat:'c1'});render();`;
  x.run(rc());t('فاتورة من غير حساب: مقفولة', x.off('saveReceipt'));x.run("app.scanVch('v1')");t('الفاوتشر غطّاها: مفتوحة من غير حساب', x.on('saveReceipt')&&!/app\.scanAccount/.test(x.V()));
  let z0=x.run("JSON.stringify(balances('me'))");x.run("app['saveReceipt']()");t('اتسجلت من غير حساب', x.J("D.txns[0].account")===''&&x.run("JSON.stringify(balances('me'))")===z0);
  x=mk({vouchers:[V('v1',300)]});x.run(rc(1)+"app.scanVch('v1')");z0=x.J("balances('me')");x.run("app['saveReceipt']()");
  const z=x.J("balances('me')");t('ومعاها صنف للمكتب: حساباتك ماتغيرتش والمكتب عليه 100 ليك', ['cash','cib','card'].every(k=>z[k]===z0[k])&&!(Math.abs(z['']||0)>0.004)&&x.run('loanBalance()')===-100, J([z,x.run('loanBalance()')]));
});
block('تاريخ لسه ماجاش', ()=>{
  let x=mk();x.run(entry(100)+"app.setDate('2026-09-27')");t('مصروف بعد بكره: مقفول والسطر بيقول ليه', x.off('saveEntry')&&/لسه ماجاش/.test(x.btn('saveEntry').line), J(x.btn('saveEntry')));
  x.run("app['saveEntry']()");t('والحفظ نفسه بيترفض', x.J('D.txns.length')===0&&/لسه ماجاش/.test(x.toast()));
  x.run("app.setDate('2026-09-25')");t('النهارده: فتح', x.on('saveEntry')&&!/لسه ماجاش/.test(x.btn('saveEntry').line));x.run("app['saveEntry']()");t('واتسجل', x.J('D.txns.length')===1);
  x.run("app.setBook('office');app.go('add');app.oKind('float');app.oDate('2026-10-01')");t('المكتب كمان', /لسه ماجاش/.test((x.btn('oSave')||{}).line||''), J(x.btn('oSave')));
  x=mk({txns:[{id:'f',op:'opf',book:'me',kind:'expense',amount:50,account:'cash',cat:'eatout',date:'2026-10-02'}],ops:{opf:{f:'entry',b:'me',v:2,d:{kind:'expense',amount:'50',account:'cash',cat:'eatout',date:'2026-10-02',hasFee:false,extra:false}}}});
  x.run("openOp('opf')");t('عملية قديمة بتاريخ جاي: تتعدل عادي', x.on('saveEntry'), J(x.btn('saveEntry')));x.run("app.setDate('2026-10-05')");t('لو غيّرته لتاريخ جاي تاني: مقفول', x.off('saveEntry'));
  x=mk({subs:[sub()]});x.run("app.go('wallet');wtab='subs';app.toggleSub();app.subPick('next','2026-11-01');");t('ميعاد التجديد الجاي عادي', !/لسه ماجاش/.test(x.txt()));
});
block('عملة الاشتراك', ()=>{
  const x=mk();x.run("app.go('wallet');wtab='subs';app.toggleSub();app.subSet('name','خدمة');app.subPick('owner','me');app.subPick_on(false);app.subPick('split',false);app.subSet('amount','90');render()");
  t('من غير عملة: مقفول ومفيش اختيار', x.off('addSub')&&x.run('subDraft.cur')===''&&/^فاضل: العملة$/.test(x.btn('addSub').line), x.btn('addSub').line);
  x.run("app.subPick('cur','USD')");t('بعد العملة: فتح', x.on('addSub'), J(x.btn('addSub')));x.run('app.addSub()');t('واتحفظت', x.J('D.subs[0].cur')==='USD');
  x.run("D.subs=[{id:'tr',name:'تجربة',amount:0,cycle:'trial',next:'2026-10-02',payments:[],people:[],dues:[],willRenew:false}];app.startConv('tr');app.convPick('willRenew',true);app.convSet('amount','12');render()");
  t('بعد التجربة: العملة لازم تتختار', x.off('savePlan'));x.run("app.convPick('cur','USD')");t('وبعدها فتح', x.on('savePlan'));
});
block('الكارت مش مكان لفلوس جاية من حد', ()=>{
  let x=mk({owed:[{id:'o',amount:100,who:'سمير',date:'2026-09-10',note:'غدا',cat:'eatout',got:false}]});
  t('«دخلت على أنهي حساب؟» من غير كارت', J(x.J("payList('','me',0,{nc:1}).map(a=>a.id)"))===J(['cash','cib']));
  x.run("app.go('add');app.setKind('income');app.setAccount('card')");t('الدخل: الكارت موجود (كاش باك)', x.run('draft.account')==='card');
  x.run("app.setLoan('loan')");t('سلفة: الكارت اتشال', x.run('draft.account')===''&&!/كارت المشتريات/.test(x.txt()), x.run('draft.account'));
  x.run("app.setLoan('in');openRow={};render()");t('رجعت دخل: رجع في الصف', /كارت المشتريات/.test(x.txt()));
  x=mk();x.run(`app.go('add');app.setKind('expense');app.setExtra(true);openRow={};render()`);t('«حد دفعهالي» موجودة الأول', /حد دفعهالي/.test(x.txt()));
  x.run("app.xtra('owed');openRow={};render()");t('مع «فلوس ليا عند حد»: اختفت', !/حد دفعهالي/.test(x.txt()));x.run("app.xtra('owed');openRow={};render()");t('شلتها: رجعت', /حد دفعهالي/.test(x.txt()));
});
block('حسابات ثابتة', ()=>{ const x=mk({officeOn:false,_cats2:undefined,accounts:[{id:'bank',name:'حساب البنك',opening:10,scope:'me',atype:'bank'}],_vcash1:undefined});
  t('مفيش محفظة بتتضاف ولا اسم بنك بيتغير', J(x.J('D.accounts.map(a=>a.name)'))===J(['حساب البنك','كاش العهدة']), J(x.J('D.accounts.map(a=>a.name)'))); });
block('اللي كان بيتكتب بيرجع', async()=>{
  boot.idb=true;
  let x=mk();x.run("app.go('add');app.setKind('expense');app.setAccount('cash')");t('نوع وحساب بس: مفيش حاجة تتخزن', !x.store['masarify:draft']);
  x.run("app.setCat('eatout');app.dset('place','مطعم');app.dset('amount','75');");x.fire('input',{target:x.doc.getElementById('x')});
  t('بيتخزن مع الكتابة وبعيد عن البيانات', /مطعم/.test(x.store['masarify:draft']||'')&&!/مطعم/.test(x.store['masarify:v3']));
  let y=again(x);t('رجع في نفس الفورم بالسطر', y.run('tab')==='add'&&y.J('[draft.place,draft.amount,draft.account,draft.cat]').join()==='مطعم,75,cash,eatout'&&/رجّعنالك اللي كنت بتكتبه/.test(y.txt()));
  y.run(YN+"render();app['saveEntry']()");t('اتسجل مرة، والمخزن اتمسح', y.J('D.txns.length')===1&&!y.store['masarify:draft']&&!/رجّعنالك/.test((y.run("app.go('add')"),y.txt())));
  y=again(y);t('وفتحه تاني مايرجعش حاجة', y.run('tab')==='home'&&y.run('draft.amount')==='');
  y=again(x);y.run('app.draftDrop()');t('«امسحه»', y.run('draft.amount')===''&&!y.store['masarify:draft']&&!/رجّعنالك/.test(y.txt()));
  x.run("app.go('home')");y=again(x);t('كان على شاشة تانية: بيفتح على الرئيسية واللي كتبه مستني في «+»', y.run('tab')==='home'&&(y.run("app.go('add')"),/رجّعنالك/.test(y.txt())));
  /* تاريخه يوم ما اتكتب */
  y=again(x,NOW+864e5);t('تاني يوم: التاريخ زي ما كتبه', y.run('draft.date')==='2026-09-25'&&y.run('today()')==='2026-09-26');
  y=mk();y.run("app.go('add');app.dset('amount','5')");y.setNow(NOW+864e5);y.run('render()');t('ولو اليوم قلب وهو مفتوح كمان', y.run('draft.date')==='2026-09-25');
  y=mk();y.run("app.go('add')");y.setNow(NOW+864e5);y.run('render()');t('فاضي: بيمشي مع اليوم', y.run('draft.date')==='2026-09-26');
  /* حساب اتشال */
  {const s=JSON.parse(x.store['masarify:v3']);s.accounts=s.accounts.filter(a=>a.id!=='cash');const raw=Object.assign({},x.store,{'masarify:v3':J(s)});boot.raw=raw;const z=wrap(boot(null,NOW));t('الحساب اتشال من وقتها: الخانة فاضية والباقي راجع', z.run('draft.account')===''&&z.run('draft.amount')==='75');}
  {const raw=Object.assign({},x.store,{'masarify:draft':'{بايظ'});boot.raw=raw;const z=wrap(boot(null,NOW));t('مخزن بايظ: البرنامج بيفتح عادي', z.run('tab')==='home'&&!z.store['masarify:draft']);}
  /* المكتب */
  x=mk();x.run("app.setBook('office');app.go('add');app.oKind('expense');app.oset&&0;draftO.item='ورق';draftO.amount='30';render()");y=again(x);t('المكتب كمان', y.run('book')==='office'&&y.run('draftO.item')==='ورق'&&/رجّعنالك/.test(y.txt()));
  /* تعديل عملية قديمة: مابيرجعش، والعملية زي ما هي */
  x=mk();x.run(entry(100)+"app['saveEntry']();openOp(D.txns[0].op);app.dset('amount','999');render()");t('وهو بيعدّل: مفيش حاجة تتخزن', !x.store['masarify:draft']);
  y=again(x);t('والعملية زي ما كانت', y.J('D.txns[0].amount')===100&&y.J('D.txns.length')===1);
  x=mk();x.run(entry(100)+"app['saveEntry']();"+entry(33)+"openOp(D.txns[0].op);render()");y=again(x);t('اللي كان مركون ورا التعديل بيرجع', y.run('draft.amount')==='33');
  /* فاتورة بصورها */
  const rc=x=>x.run("tab='scan';book='me';scan=Object.assign(scan0(),{stage:'review',merchant:'محل',account:'cash',imgs:['aaa','bbb'],items:[{name:'صنف',amount:20,cat:'grocery',qty:1}],split:false,hasFee:false,fromFloat:false,extra:false});render();");
  x=mk();rc(x);await tick();t('الصور برا المساحة الصغيرة', !/aaa/.test(x.store['masarify:draft'])&&/صنف/.test(x.store['masarify:draft']));
  y=again(x);t('الفاتورة رجعت، والحفظ مستني الصور', y.run('scan.stage')==='review'&&y.off('saveReceipt')&&/رجّعنالك/.test(y.txt()));
  await tick();y.run('render()');t('الصور جات والحفظ فتح', J(y.J('scan.imgs'))===J(['aaa','bbb'])&&y.on('saveReceipt'), J([y.J('scan.imgs'),y.btn('saveReceipt')]));
  y.run('baseDrop()');await tick();{const z=again(y);await tick();t('فصل المزامنة مايمسحش الصور', J(z.J('scan.imgs'))===J(['aaa','bbb']));}
  y.run("app['saveReceipt']()");await tick();t('اتسجلت، والصور المؤقتة اتمسحت', y.J('D.txns.length')===1&&!Object.keys(y.store[IDB]||{}).some(k=>k.indexOf('draft:')===0)&&!y.store['masarify:draft'], J(Object.keys(y.store[IDB]||{})));
  t('ولا رقم مؤقت دخل العملية', !/"sid"|imgWait/.test(y.store['masarify:v3']));
  /* وقفت وهي بتتقرا */
  x=mk();x.run("globalThis.__n=0;globalThis.__go=null;shrinkAll=async()=>['t1','t2'];shrinkKeep=async()=>'k1';readReceiptAll=()=>{__n++;return new Promise(ok=>{__go=ok;});};app.go('add');app.pickFile({files:[{}],value:''});0");await tick();
  t('بدأت تتقرا', x.run('scan.stage')==='working'&&x.run('__n')===1);
  y=again(x);y.run("globalThis.__n=0;globalThis.__p=null;readReceiptAll=async p=>{__n++;__p=p;return {merchant:'محل',total:20,items:[{name:'لبن',price:20,qty:1,category:'dairy'}]};};");await tick();y.run('render()');
  t('رجعت بزرار ومابتتقراش لوحدها', y.run('scan.stage')==='held'&&y.on('scanResume')&&y.run('__n')===0, J([y.run('scan.stage'),y.btn('scanResume')]));
  y.run('app.scanResume();0');await tick();t('دوست: اتقرت من نفس الصور', J(y.J('__p'))===J(['t1','t2'])&&y.run('scan.stage')==='review'&&J(y.J('scan.imgs'))===J(['k1']), J([y.J('__p'),y.run('scan.stage'),y.run('scan.err')]));
  {const raw=Object.assign({},x.store);boot.raw=raw;const z=wrap(boot(null,NOW));await tick();z.run('render()');t('الصورة ضاعت: رسالة وفورم عادي', z.run('scan.stage')==='idle'&&/صوّر الفاتورة تاني/.test(z.txt()), z.run('scan.stage'));}
  {const w=mk();w.store['masarify:draft']='x';w.run("app.go('home')");t('شباك مش بيكتب مابيمسحش بتاع التاني', w.store['masarify:draft']==='x');}
  boot.idb=false;
});
block('مراجعة: فلوس جاية وحسابات بتتختار لوحدها', ()=>{
  let x=mk({accounts:ACC({cash:{opening:0}})});
  x.run("app.go('add');app.setKind('income');app.setSaleOn&&0;draft.icat='';draft.saleGot=true;draft.saleWhat='حاجة';openRow={};");
  let h=x.run('saleEntryHtml()');t('بعت حاجة: الكاش الفاضي بيتختار، ومن غير أرصدة ولا كارت', /setAccount\('cash'/.test(h)&&!/deadTap/.test(h)&&!/كارت المشتريات/.test(h)&&!/كاش · /.test(h));
  /* عهدة مع حد: رجّع الكاش وكاش العهدة فاضي */
  x=mk({accounts:ACC({ocash:{openingOffice:0}})});
  x.run("hdD={acc:'',lines:[]};hdOnly()");t('بتدفع من العهدة: الحساب الوحيد اللي فيه فلوس بيتختار', x.run('hdD.acc')==='cib');
  x.run("hdOnly(1)");t('بترجع للعهدة: مابيتختارش مكانه', x.run('hdD.acc')==='', x.run('hdD.acc'));
  x.run("app.hdAcc('cib');hdOnly(1)");t('واللي اخترته بإيدك بيفضل', x.run('hdD.acc')==='cib');
  /* تعديل تحصيل: الكارت مش مكان ليه */
  x=mk({owed:[{id:'o',amount:100,who:'سمير',date:'2026-09-10',note:'غدا',cat:'eatout',got:false}]});
  x.run("collectOwed([{src:'owed',ref:D.owed[0]}],100,'cash','سمير')");
  if(x.J('D.txns.length')){x.run("eTxn={id:D.txns[0].id,amount:'100',date:D.txns[0].date,account:'cash',place:'',note:'',cat:''}");h=x.run('txnEditForm(D.txns[0])');t('تعديل «تحصيل»: من غير كارت', !/كارت المشتريات/.test(h)&&/كاش/.test(h));}else t('التحصيل اتسجل',false);
});
block('مراجعة: جزء من العهدة', ()=>{
  const x=mk({accounts:ACC({ocash:{openingOffice:0}})});x.run(entry(100)+"draft.extra=true;app.xtra('fromFloat');draft.fromFloat=true;app.dset('floatAmt','50');render();app['saveEntry']()");
  t('طلع من نصيب المكتب في البنك', x.J('D.floatLoans.map(l=>[l.amount,l.acct])').join()==='50,cib', J(x.J('D.floatLoans')));
  x.run("openOp(D.txns.find(t=>t.kind==='expense').op);app.dset('amount','120');app['saveEntry']()");t('عدّلت المبلغ: الحساب زي ما هو', x.J('D.floatLoans.map(l=>[l.amount,l.acct])').join()==='50,cib'&&x.J("D.txns.find(t=>t.kind==='expense').amount")===120, J(x.J('D.floatLoans')));
});
block('مراجعة: صنف غطّاه فاوتشر واتحول للمكتب', ()=>{
  const tot=x=>{const b=x.J("balances('me')");return [b.cash+b.cib+b.card,Math.round((b['']||0)*100)/100,x.run('loanBalance()')].join();}, Z=5000+10000+42000;
  const go=(vs,acc)=>{const x=mk({vouchers:vs.map((a,i)=>V('v'+i,a))});
    x.run(`tab='scan';book='me';scan=Object.assign(scan0(),{stage:'review',merchant:'محل',account:'${acc||''}',items:[{name:'صنف',amount:200,cat:'grocery',qty:1},{name:'تاني',amount:100,cat:'grocery',qty:1}],split:false,hasFee:false,fromFloat:false,extra:false,oitem:'بند',ocat:'c1'});render();`);
    vs.forEach((a,i)=>x.run(`app.scanVch('v${i}')`));x.run("app['saveReceipt']()");x.id=x.run("D.txns.find(t=>t.items).id");
    x.run(`eTxn={id:'${x.id}'};app.eItemOffice('${x.id}',1)`);
    x.open=()=>x.run("openOp(D.txns.find(t=>t.items&&t.book==='me').op)");x.save=()=>x.run("app['saveReceipt']()");
    x.del=()=>x.run("app.delTxn({stopPropagation(){}},D.txns.find(t=>t.itemOf).id)");return x;};
  let x=go([300]);t('اتحول: حساباتك زي ما هي والمكتب عليه 100', tot(x)===[Z,0,-100].join(), tot(x));
  const st=x.J("D.txns.find(t=>t.omine).id");x.run(`eTxn={id:'${st}',amount:'100',date:D.txns[0].date,account:'',place:'',note:'',cat:''}`);
  const h=x.run(`txnEditForm(D.txns.find(t=>t.id==='${st}'))`);t('تعديل السطر: مفيش حساب يتختار ولا مبلغ يتغير', !/eTxnAcct/.test(h)&&!/id="etamt"/.test(h));x.run('eTxn=null');
  x.open();x.run("app.scanMerchant('محل تاني');render()");t('تعديل الاسم: الحفظ مفتوح من غير حساب', x.on('saveReceipt')&&!/app\.scanAccount/.test(x.V()));x.save();t('والأرقام زي ما هي', tot(x)===[Z,0,-100].join(), tot(x));
  x.del();t('ومسحت الصنف المتحول: رجع للفاتورة ومفيش فلوس طارت', tot(x)===[Z,0,0].join()&&x.J("D.txns.map(t=>[t.amount,t.account])").join()==='0,', tot(x));
  x=go([300]);x.open();x.run("app.scanVch('v0');render()");t('شلت الفاوتشر: لازم حساب', x.off('saveReceipt'));x.run("app.scanAccount('cash')");x.save();
  t('الـ300 كلها طلعت من الكاش (200 ليك و100 للمكتب)', tot(x)===[Z-300,0,-100].join()&&x.B('me','cash')===4700, tot(x));
  x.open();x.run("app.scanVch('v0');render()");x.save();t('رجّعت الفاوتشر: الفلوس رجعت', tot(x)===[Z,0,-100].join(), tot(x));
  x=go([200],'cash');t('فاوتشر على 200 بس: المتحول مدفوع كاش', tot(x)===[Z-100,0,-100].join(), tot(x));x.open();x.run("app.scanMerchant('محل تاني');render()");x.save();t('والتعديل مابيغيّرش', tot(x)===[Z-100,0,-100].join()&&x.B('me','cash')===4900, tot(x));
  x=go([300]);x.open();x.run("app.iset(0,'amount','250')");t('زوّدت صنف 50: بقى محتاج حساب', x.off('saveReceipt')&&/app\.scanAccount/.test(x.V()));x.run("app.scanAccount('cash')");x.save();t('والـ50 بس اللي طلعت', tot(x)===[Z-50,0,-100].join(), tot(x));
});
block('مراجعة: تواريخ وتنبيهات', ()=>{
  const rc=o=>`tab='scan';book='me';scan=Object.assign(scan0(),{stage:'review',merchant:'محل',account:'cash',date:'2026-09-25',items:[{name:'صنف',amount:20,cat:'grocery',qty:1}],split:false,hasFee:false,fromFloat:false,extra:false},${o||'{}'});render();`;
  let x=mk();x.run(rc('{dateWarn:true}')+"app.scanDate('2026-10-20')");t('فاتورة بتاريخ جاي: مقفولة وخانة التاريخ لسه باينة', x.off('saveReceipt')&&/لسه ماجاش/.test(x.btn('saveReceipt').line)&&/app\.scanDate/.test(x.V()));
  x.run("app['saveReceipt']()");t('ومابتتسجلش', x.J('D.txns.length')===0);x.run("app.scanDate('2026-09-24')");t('تاريخ صح: فتح', x.on('saveReceipt'));
  x.run("mLogFor='v1:oil';mLogDraft={odo:'1000',date:'2026-10-20'};app.mLogSave()");t('صيانة بتاريخ جاي: مابتتسجلش', !(x.J("D.vehicles[0].maintLog")||[]).length);
  x.run("mLogDraft.date='2026-09-20';app.mLogSave()");t('وبتاريخ فات: اتسجلت', x.J("D.vehicles[0].maintLog.length")===1);
  x.run(rc('{noPic:1}'));t('صورة ضاعت: مكتوب فوق الحفظ والحفظ مفتوح', /مالحقتش تتحفظ/.test(x.txt())&&x.on('saveReceipt'));x.run(rc('{imgWait:1}'));t('الصورة لسه بتيجي: سطر بيقول', /بجيب صورة الفاتورة/.test(x.txt())&&x.off('saveReceipt'));
  x=mk({vouchers:[V('v1',300)]});x.run(rc("{account:'',items:[{name:'صنف',amount:300,cat:'grocery',qty:1}]}")+"app.scanVch('v1');app.iset(0,'amount','350')");t('سعر الصنف زاد بعد ما الفاوتشر غطّى: صف الحساب رجع على طول', /app\.scanAccount/.test(x.V())&&!/غطّت المبلغ كله/.test(x.txt()));
  x=mk({accounts:ACC({card:{opening:-3000,limit:42000}})});x.run("alertsOpen=true;render()");t('الكارت فوق حده في المسموح: مفيش تنبيه «بالسالب»', !/كارت المشتريات بالسالب/.test(x.txt())&&/متاح <span class="n neg">-3,000/.test(x.V()), x.txt().match(/متاح.{0,30}/));
  x=mk({accounts:ACC({card:{opening:-5000,limit:42000}})});x.run("alertsOpen=true;render()");t('وفوق المسموح: التنبيه موجود', /كارت المشتريات بالسالب/.test(x.txt()));
});
block('مراجعة: اللي بيتكتب في شباكين', ()=>{
  /* الشباكين على نفس الذاكرة: كل كتابة في واحد بتوصل للتاني زي المتصفح */
  const K=['masarify:draft','masarify:v3'], pass=(from,to)=>{K.slice().reverse().forEach(k=>{const n=from.store[k], o=to.store[k];if(n===o)return;if(n===undefined)delete to.store[k];else to.store[k]=n;
    to.fire('storage',{key:k,newValue:n===undefined?null:n,oldValue:o===undefined?null:o},1);});};
  const say=(x,o)=>x.run("app.go('add');app.setKind('expense');"+Object.keys(o).map(k=>`app.dset('${k}','${o[k]}');`).join('')+'render();');
  const save=x=>x.run(YN+"app.setAccount('cash');app.setCat('eatout');render();app['saveEntry']()");
  let a=mk();say(a,{place:'مطعم',amount:'75'});let b=again(a);t('الشباك التاني فتح عليها', b.run('draft.amount')==='75');
  b.run(YN+"app.setAccount('cash')");pass(b,a);b.run("app.setCat('eatout');render()");pass(b,a);save(b);pass(b,a);
  t('اتحفظت في التاني: الأصلي مابقاش فاتح عليها', a.run('draft.amount')===''&&a.J('D.txns.length')===1, a.run('draft.amount'));
  /* كل شباك فيه حاجة غير التاني */
  a=mk();b=again(a);say(a,{amount:'75'});pass(a,b);say(b,{amount:'200'});pass(b,a);save(b);pass(b,a);
  t('كل شباك بيكتب حاجة: اللي في الأول بيفضل', a.run('draft.amount')==='75'&&a.J('D.txns[0].amount')===200, a.run('draft.amount'));
  a.run("app.dset('amount','76');render()");t('وبيتخزن تاني مع أول كتابة', /"76"/.test(a.store['masarify:draft']||''));
  /* نفس الحاجة واتغيرت في الشباكين */
  a=mk();say(a,{amount:'75'});b=again(a);b.run("app.dset('amount','80');render()");pass(b,a);a.run("app.dset('amount','90');render()");pass(a,b);b.run("app.dset('amount','85');render()");pass(b,a);save(b);pass(b,a);
  t('غيّرت فيها في الشباكين: بتفضل في اللي ماتحفظش', a.run('draft.amount')==='90'&&a.J('D.txns[0].amount')===85, a.run('draft.amount'));
  /* فاتورة بتتراجع */
  a=mk();b=again(a);a.run("tab='scan';scan=Object.assign(scan0(),{stage:'review',merchant:'محل',items:[{name:'صنف',amount:20,cat:'grocery',qty:1}]});render()");pass(a,b);say(b,{amount:'200'});pass(b,a);save(b);pass(b,a);
  t('فاتورة بتتراجع في شباك: مابتروحش', a.run('scan.stage')==='review'&&a.J('scan.items.length')===1);
});
block('مراجعة: وانت بتكتب والفاوتشر بيتشال أو بيبطّل يغطي', ()=>{
  const rc=(acc,p,fee)=>`tab='scan';book='me';scan=Object.assign(scan0(),{stage:'review',merchant:'محل',account:'${acc}',date:'2026-09-25',items:[{name:'صنف',amount:${p},cat:'grocery',qty:1}],split:false,hasFee:${fee},fromFloat:false,extra:false});render();app.scanVch('v1');`;
  let x=mk({vouchers:[V('v1',500)]});x.run(rc('',1200,'undefined')+"app.iset(0,'amount','120')");
  t('الفاوتشر بقى أكبر من الفاتورة واتشال: «احفظ» مقفول من غير حساب', x.J('scan.vchIds.length')===0&&x.doc.getElementById('saveRec').disabled===true);
  x=mk({vouchers:[V('v1',500)]});x.run(rc('cib',5000,'false')+"app.scanYn('hasFee',true);app.iset(0,'amount','300')");
  t('والرسوم على المبلغ بعد ما اتشال', x.J('scan.vchIds.length')===0&&x.run('scan.feeAmt')==='0.5'&&!x.doc.getElementById('saveRec').disabled, x.run('scan.feeAmt'));
  x=mk({vouchers:[V('v1',500)]});x.run(entry(700,'cib')+"app.setVch('v1');app.setHasFee(true);app.dset('amount','500');app.dset('amount','5000')");
  t('المصروف: الرسوم بتتملى لما الفاوتشر يبطّل يغطي الكل', x.run('draft.feeAmt')==='4.5'&&x.on('saveEntry'), J([x.run('draft.feeAmt'),x.btn('saveEntry')]));
});
(async()=>{for(const [n,f] of B){try{await f();}catch(e){t(n+': وقف '+(e&&e.stack||e).toString().slice(0,400),false);}}done();})();
