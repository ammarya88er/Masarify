// ملاحظات المراجع على قايمة الرأي: رسوم إلغاء التقسيط على جهازين، فاتورة رجعت واتنقلت للمكتب، مرتجع على جهازين، باقي التقريب في فترته، رفض الدفع في كل الفورمات
const {boot,seed,t,done,IDB}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}';let clock=0;
class Srv{constructor(){this.f={};this.n=0;this.fail=null;this.after=null;}
  async fetch(u,o){o=o||{};const m=o.method||'GET',p=decodeURIComponent(String(u).replace('https://api.github.com',''));
    const R=(st,b)=>({ok:st>=200&&st<300,status:st,json:async()=>b,text:async()=>typeof b==='string'?b:JSON.stringify(b)});
    const r=this.fail&&this.fail(m,p);if(r==='drop')throw new Error('net');if(r)return R(r,{});
    const mm=p.match(/^\/repos\/[^/]+\/[^/]+\/contents\/(.+)$/);if(!mm)return R(404,{});const x=this.f[mm[1]];
    if(m==='GET'){if(!x)return R(404,{});if(o.headers&&/raw/.test(o.headers.Accept||''))return R(200,x.text);return R(200,{sha:x.sha,size:x.text.length,encoding:'base64',content:Buffer.from(x.text).toString('base64')});}
    if(m==='PUT'){const b=JSON.parse(o.body);if(x?b.sha!==x.sha:b.sha)return R(409,{});const sha='s'+(++this.n);this.f[mm[1]]={sha,text:Buffer.from(b.content,'base64').toString()};if(this.after&&this.after()==='drop')throw new Error('net');return R(200,{content:{sha}});}
    return R(200,{});}
  D(){return JSON.parse(this.f['data/masarify-data.json'].text);}}
const txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const S=o=>{const s=seed(o);s.accounts.forEach(a=>{a.openingOffice=0;});s.officeOn=true;s._sv=1;return s;};
function mk(s,srv){const x=boot(JSON.parse(JSON.stringify(s||S())),NOW);if(srv)x.doc.__fetch=(u,o)=>srv.fetch(u,o);
  x.run(`globalThis.__a='';globalThis.alert=m=>{__a+=m;};globalThis.__q='';(f=>{app.toast=m=>{__q+=m+'|';return f(m);}})(app.toast);globalThis.fetch=(u,o)=>document.__fetch(u,o);globalThis.__t=${NOW};Date.now=()=>globalThis.__t;${srv?"ghToken='t';ghRepo='u/r';":''}autoHold=false;`);
  x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.tick=()=>{clock+=1000;x.run('globalThis.__t='+(NOW+clock));};
  x.msg=()=>{const m=x.run("__a+'#'+__q");x.run("__a='';__q=''");return m;};x.sync=async()=>{x.tick();await x.run('ghSync()');};
  x.exp=(acc,amt,more)=>{x.tick();x.run(`app.setBook('me');app.go('add');app.setKind('expense');app.setAccount('${acc}');app.setCat('other');app.dset('amount','${amt}');app.dset('note','كرسي');${more||''}app.saveEntry();`);};
  x.off=o=>{x.tick();x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),${JSON.stringify(o)});draftO.ocatPicked=true;app.oSave()`);};
  x.flt=a=>x.off({kind:'float',amount:String(a),account:'ocash',date:'2026-09-20'});
  x.scan=(items,o)=>{x.tick();x.run(`app.setBook('me');app.go('scan');app.manualBill();scan.items=${JSON.stringify(items)};Object.assign(scan,${JSON.stringify(Object.assign({account:'cash',merchant:'محل',date:'2026-09-25',ocat:'c1',oitem:'ورق',hasFee:false,extra:false},o))});app.saveReceipt()`);};
  x.edit=(id,js)=>{x.tick();x.run(`app.go('log');app.startTxnEdit(${E},'${id}');${js||''}`);const f=x.run("editOp&&D.ops[editOp]?D.ops[editOp].f:''");x.run(f==='entry'?'app.saveEntry()':f==='office'?'app.oSave()':f==='receipt'?'app.saveReceipt()':`app.saveTxnEdit('${id}')`);};
  x.del=id=>{x.tick();x.run(`app.delTxn(${E},'${id}')`);};
  x.back=(id,acc)=>{x.tick();x.run(`app.setBook('me');app.toggleRefundWait(${E},'${id}');app.startRefundBack('${id}');${acc?`app.setRbackAcc('${id}','${acc}');`:''}app.confirmRefundBack('${id}')`);};
  x.arr=()=>{x.tick();x.J("D.txns.filter(t=>t.refWait&&(t.refundOf||t.retOf)).map(t=>t.id)").forEach(i=>x.run(`app.refArrived('${i}')`));};
  x.close=(d,m)=>{x.tick();x.run(`app.setBook('office');app.goClose();closeOpen=true;app.setCloseTo('${d}');app.setCloseMode('${m}');${m==='settle'?"app.setCloseCash('cash');app.setCloseFee(false);":''}app.closePeriod()`);};
  x.raw=()=>JSON.stringify(x.J('Object.assign({},D,{_sv:0})'));
  x.spend=()=>x.J("Math.round(spendTxns().filter(t=>t.kind==='expense').reduce((a,t)=>a+mySpend(t),0)*100)/100");
  x.net=()=>x.J("peopleLedger().map(p=>p.who+p.net)").join();x.T=()=>txt(x.V());return x;}
const pair=async s=>{const srv=new Srv();s=s||S();const A=mk(s,srv);await A.sync();const B=mk(s,srv);await B.sync();await A.sync();return [A,B,srv];};
const fin=async(...L)=>{for(let k=0;k<3;k++)for(const x of L)await x.sync();};
const kursi="D.txns.find(t=>t.note==='كرسي'&&t.kind==='expense'&&!t.refundOf).id";
const I=(name,amount,off)=>({name,amount,cat:'other',off:off||undefined});
(async()=>{
{ // البنك لغى التقسيط: على جهازين، ورجّعته على واحد والتاني عدّل الرسوم
  const ins=()=>S({installments:[{id:'i1',name:'كنبة',mode:'bank',src:'card',account:'card',principal:6000,rate:0,monthly:1000,months:6,paid:0,intPosted:0,buyDate:'2026-07-25',firstKey:'2026-08',firstMonth:'2026-08',day:20,total:6000,tail:0,payments:[]}],
    txns:[{id:'b1',book:'me',kind:'expense',amount:6000,cat:'home',account:'card',date:'2026-07-25',note:'كنبة',insBuy:'i1'}]});
  const stop=(x,f)=>{x.tick();x.run(`app.setBook('me');app.go('wallet');app.insStopGo('i1');app.insStopFee('${f}');app.insStopSave('i1')`);};
  const debt=x=>x.J("cardDebt(D.accounts.find(a=>a.id==='card'))"), fee=x=>x.J("D.txns.filter(t=>t.insStop).map(t=>t.amount)").join();
  for(const flip of [0,1]){const [A,B]=await pair(ins());A.run('cardInsAll();sortTxns();save()');await fin(A,B);stop(A,75);stop(B,75);await fin(...(flip?[B,A]:[A,B]));
    t('لغيته على جهازين: رسوم واحدة ('+flip+')', fee(A)==='75'&&fee(B)==='75'&&debt(A)===6075&&debt(B)===6075, fee(A)+' '+debt(A));
    A.tick();A.run("app.insStopBack('i1')");await fin(A,B);t('ورجّعته: من غير رسوم', fee(A)===''&&fee(B)===''&&debt(B)===6000);
    stop(A,75);await fin(A,B);A.tick();A.run("app.insStopBack('i1')");B.edit('ist:i1',"eTxn.amount='80'");await fin(...(flip?[B,A]:[A,B]));
    t('رجّعته على جهاز والتاني عدّل الرسوم: الرسوم اتشالت ('+flip+')', fee(A)===''&&fee(B)===''&&debt(A)===6000&&debt(B)===6000&&!A.J('D.installments[0].stop||null'), fee(A)+' '+debt(A)); } }
{ // فاتورة رجعت، والتعديل بينقل حاجة منها للمكتب
  for(const all of [1,0])for(const ar of [0,1]){const x=mk();x.flt(3000);x.scan([I('شاي',20),I('ورق',100)]);const id=x.J("D.txns.find(t=>t.items).id");x.back(id);if(ar)x.arr();const w=all+'/'+ar, d0=x.raw();x.msg();
    x.edit(id,`scan.items.forEach((i,k)=>{if(${all}||k)i.off=true;});scan.oitem='ورق';scan.ocat='c1'`);
    t('مااتحفظتش وقالت ليه ('+w+')', x.msg().includes('العملية دي رجعت — امسح مرتجعها الأول')&&x.raw()===d0&&x.spend()===0&&x.J('loanBalance()')===0);
    t('والتعديل لسه مفتوح ('+w+')', x.J('!!editOp&&scan.items[1].off===true'));x.run('app.cancelEditOp()');
    x.msg();x.run(`app.eItemOffice('${id}',1)`);t('ونقل الصنف من التعديل الصغير كمان ('+w+')', x.msg().includes('امسح مرتجعها الأول')&&x.raw()===d0);
    x.edit(id,"scan.items[0].name='قهوة'");t('وتعديل اسم عادي ('+w+')', x.J("D.txns.find(t=>t.items).items[0].name")==='قهوة'&&x.spend()===0); } 
  const x=mk();x.flt(3000);x.scan([I('شاي',20),I('ورق',100)]);const id=x.J("D.txns.find(t=>t.items).id");x.edit(id,"scan.items[1].off=true;scan.oitem='ورق';scan.ocat='c1'");t('ومن غير مرتجع بتتنقل', x.J('loanBalance()')===-100&&x.B('me','cash')===4880); }
{ // رجعت، ورجّعت لصاحبك نصيبه: مسح العملية بيسيب السداد من غير أصل
  const x=mk();x.exp('cib',400,"draft.owed=true;draft.owedKind='split';draft.owedPeople=[{name:'سمير',amount:'150'}];");const id=x.J(kursi);
  x.run("app.go('home');app.startOwedGet('g_سمير');app.setOwedAcct('cash');app.setOwedGot('150',0);app.confirmOwedGet('g_سمير')");x.back(id);x.arr();
  t('عليك لسمير 150', x.net()==='سمير-150');x.run("app.go('home');app.startDebtPay('d_سمير');app.setDebtAcct('cash');app.confirmDebtPay('d_سمير')");t('رجّعتهاله', x.net()===''&&x.B('me','cash')===5000);
  const d0=x.raw();x.msg();x.del(id);t('المسح اترفض، ومفيش حاجة اتغيرت', x.msg().includes('رجّعت لسمير نصيبه من الحاجة دي — امسح السداد ده الأول')&&x.raw()===d0&&x.net()==='');
  x.del(x.J("D.txns.find(t=>t.debtPay).id"));x.del(id);t('بعد مسح السداد بتتمسح', !x.J("D.txns.some(t=>t.refundOf||t.obk||t.note==='كرسي')")&&x.net()===''&&x.B('me','cib')===10000, x.net()+x.msg()); }
{ // المرتجع على جهازين
  for(const flip of [0,1]){const o=(A,B)=>flip?[B,A]:[A,B];
    {const [A,B]=await pair();A.exp('cib',300);await fin(A,B);const id=A.J(kursi);A.back(id);await fin(A,B);A.arr();B.del(id);await fin(...o(A,B));
      t('جهاز أكّد المرتجع والتاني مسح المصروف: مفيش فلوس زيادة ('+flip+')', A.B('me','cib')===10000&&B.B('me','cib')===10000&&A.J('D.txns.length')===0&&B.J('D.txns.length')===0, A.B('me','cib')+' '+A.J('D.txns.length')); }
    {const [A,B]=await pair();A.exp('card',300);const id=A.J(kursi);A.run(`D.txns.unshift({id:'ar',book:'me',kind:'expense',cat:'fees',arrFee:true,arrOf:'${id}',amount:9,account:'card',date:today(),note:'تدبير'});sortTxns();save()`);await fin(A,B);A.back(id);B.back(id);await fin(...o(A,B));
      t('رجّعتها على الجهازين: مرتجع واحد وتدبيره مرة ('+flip+')', A.J("D.txns.map(t=>t.amount).sort((a,b)=>a-b)").join()==='-300,-9,9,300'&&B.J('D.txns.length')===4, A.J('D.txns.map(t=>t.amount)').join());
      A.arr();await fin(A,B);t('ولما وصل: الكارت زي ما كان ('+flip+')', A.J("cardDebt(D.accounts.find(a=>a.id==='card'))")===0&&B.spend()===0&&B.J("cardDebt(D.accounts.find(a=>a.id==='card'))")===0, A.spend()); }
    {const [A,B]=await pair();A.scan([I('شاي',20),I('ورق',100)]);await fin(A,B);const id=A.J("D.txns.find(t=>t.items).id");
      const ret=(x,k)=>{x.tick();x.run(`app.setBook('me');app.startReturn('${id}',${k});app.doReturn('${id}',${k})`);};ret(A,1);ret(B,1);await fin(...o(A,B));t('صنف رجّعته على الجهازين: مرة ('+flip+')', A.J("D.txns.filter(t=>t.retOf).map(t=>t.amount)").join()==='-100'&&B.J('D.txns.length')===2, JSON.stringify(A.J('D.txns.map(t=>t.amount)')));
      ret(A,0);await fin(A,B);t('وصنف تاني عادي ('+flip+')', B.J("D.txns.filter(t=>t.retOf).map(t=>t.amount).sort()").join()==='-100,-20'); } }
  const x=mk();x.exp('cib',300);const id=x.J(kursi);x.back(id);x.del(x.J("D.txns.find(t=>t.refundOf).id"));x.back(id,'cash');x.arr();t('مرتجع اتمسح واتسجل تاني', x.B('me','cash')===5300&&x.B('me','cib')===9700); }
{ // باقي التقريب بتاع التقفيل مابياخدش اللي بعده
  for(const how of ['got','cl'])for(const first of [1,0]){const x=mk();x.flt(5000);const card=(a,n)=>x.off({kind:'expense',item:n,ocat:'c1',amount:a,account:'card',cardFrom:'later',date:'2026-09-25'});
    const old=()=>x.run(`app.setBook('office');app.go('home');app.clOpen('${how}',D.closings[0].id);${how==='got'?"app.clHow('cash');app.clGot(D.closings[0].id)":"app.clTake(D.closings[0].id)"}`), now=()=>x.run("app.goLoans();document.getElementById('loanin').value='105';app.settleLoan()");
    const df=()=>x.J("D.txns.filter(t=>t.icat==='diff').map(t=>t.amount)").join(), w=how+first;
    card('999','ورق');x.close('2026-09-25','carry');card('101','حبر');t('على التقفيل 1، وعلى الفترة الجديدة 4 ('+w+')', x.J('oldOwed().map(o=>clRnd(o))').join()==='1'&&x.J('loanRnd()')===4, x.J('loanRnd()'));
    if(first){old();t('خدت التقفيل: الباقي 1 ('+w+')', df()==='1'&&x.J('loanRnd()')===4, df());}
    else{now();t('خدت الفترة الجديدة الأول: الباقي 4 ('+w+')', df()==='4'&&x.J('oldOwed().map(o=>clRnd(o))').join()==='1', df());old();t('وبعدها التقفيل: 1 ('+w+')', df()==='1,4'||df()==='4,1', df());} } }
{ // «وصل / خدتها» على نفس التقفيل من الجهازين: مرة واحدة
  for(const how of ['got','cl'])for(const flip of [0,1]){const [A,B]=await pair();A.flt(5000);A.off({kind:'expense',item:'ورق',ocat:'c1',amount:'999',account:'card',cardFrom:'later',date:'2026-09-22'});A.close('2026-09-23','carry');await fin(A,B);const w=how+flip;
    const old=x=>{x.tick();x.run(`app.setBook('office');app.go('home');app.clOpen('${how}',D.closings[0].id);${how==='got'?"app.clHow('cash');app.clGot(D.closings[0].id)":"app.clTake(D.closings[0].id)"}`);};
    old(A);old(B);await fin(...(flip?[B,A]:[A,B]));const g=x=>[x.B('me','cash'),x.B('office','ocash'),x.J('loanBalance()'),x.J("D.txns.filter(t=>t.icat==='diff').length")].join();
    t('مرة واحدة ('+w+')', g(A)==='6000,'+(how==='got'?5000:4000)+',0,1'&&g(B)===g(A), g(A));
    A.del(A.J("D.txns.find(t=>t.book==='me'&&t.kind==='settle'&&t.dir==='in').id"));await fin(A,B);t('والمسح بيرجّعها مستنية ('+w+')', g(B)==='5000,5000,-1000,0'&&B.J('oldOwed().length')===1, g(B));old(B);t('وبتتسجل تاني ('+w+')', B.B('me','cash')===6000&&B.J('oldOwed().length')===0); } }
{ // دفع أكتر من اللي في الحساب: التصفية، التقفيل، قسط على الكارت، وفلوس رايحة للاستثمار
  let x=mk();x.flt(100);x.run(`D.holders=[{id:'hd1',who:'سمير'}];D.txns.unshift({id:'h1',book:'office',kind:'transfer',amount:50,account:'ocash',to:'hd1',date:'2026-09-24'});sortTxns();save();app.setBook('office');app.go('home');app.hdOpen('hd1','settle');Object.assign(hdD,{lines:[{item:'ورق',amount:'850',ocat:'c1'}],payNow:true,acc:'ocash',hasFee:false,date:'2026-09-25'});render()`);
  t('التصفية: الرصيد جنب الحساب', /كاش العهدة · 50/.test(x.T()));let d0=x.raw();x.run("app.hdSettleSave('hd1')");let m=x.msg();
  t('التصفية: اترفضت، والفورم زي ما هو', m.includes('«كاش العهدة» فيه 50 بس')&&m.includes('اختار «لأ»')&&!m.includes('جزء من فلوسي')&&x.raw()===d0&&x.J("hdFor==='hd1'&&hdD.lines[0].amount==='850'"), m);
  x.run("app.hdPayNow(false);app.hdSettleSave('hd1')");t('ومن غير دفع دلوقتي بتتسجل', x.J("holderBal('hd1')")===-800&&x.B('office','ocash')===50);
  t('«ادفع له»: الرصيد جنب الحساب', /كاش العهدة · 50/.test(txt(x.run("hdPayForm(holderOf('hd1'),800)"))));
  x=mk();x.run("D.accounts.find(a=>a.id==='cib').opening=100;save()");x.flt(1000);x.off({kind:'expense',item:'ورق',ocat:'c1',amount:'200',account:'ocash',date:'2026-09-24',hasFee:false});d0=x.raw();x.msg();x.close('2026-09-25','settle');m=x.msg();
  t('سداد التقفيل أكتر من نصيبك في البنك: اترفض', m.includes('فيه 100 بس')&&m.includes('الباقي ينتقل')&&x.raw()===d0&&x.J("closeMode==='settle'&&closeTo==='2026-09-25'&&closeOpen"), m);
  x.close('2026-09-25','carry');t('و«الباقي ينتقل» بيقفل', x.J('D.closings.length')===1);
  x=mk();const ins=a=>x.run(`app.setBook('me');app.go('wallet');Object.assign(insDraft,{name:'كنبة',total:'${a}',monthly:'${a/10}',months:'10',src:'card',cat:'home',buyDate:'2026-09-25'});app.addIns()`);ins(50000);m=x.msg();
  t('قسط أكبر من المتاح: اترفض واللي كتبته زي ما هو', m.includes('المتاح فيه 42,000، ومسموح تعدّي الحد بـ4,200 بس')&&x.J('D.txns.length+D.installments.length')===0&&x.J('insDraft.total')==='50000', m);ins(42000);t('وعلى قد المتاح بيتسجل', x.J('D.installments.length')===1&&!x.msg().includes('مااتحفظتش'));
  x=mk();x.run("invF={k:'new',name:'محفظة'};app.invSave();globalThis.__i=D.accounts.find(a=>a.atype==='invest').id;invF={k:'in',id:__i,acc:'cash',amt:'6000',date:today()};");d0=x.raw();x.run('app.invSave()');m=x.msg();t('تحويل للاستثمار أكتر من اللي معاك: اترفض', m.includes('«كاش» فيه 5,000 بس')&&x.raw()===d0&&x.J("invF.amt")==='6000', m);
  x.run("invF.amt='5000';app.invSave()");t('وعلى قد اللي معاك', x.B('me','cash')===0); }
{ // دخل أو تحويل قلّ بعد ما الفلوس اتصرفت: مش دفع، فبيتحفظ
  let x=mk();x.run("app.setBook('me');app.go('add');app.setKind('income');app.setIcat('other_in');app.setAccount('cash');app.dset('amount','1000');app.saveEntry()");x.exp('cash',5900);x.msg();x.edit(x.J("D.txns.find(t=>t.kind==='income').id"),"app.dset('amount','500')");t('الدخل بقى 500', x.B('me','cash')===-400&&!x.msg().includes('مااتحفظتش'));
  x.exp('cash',10);t('والمصروف بعدها بيترفض', x.msg().includes('مااتحفظتش')&&x.B('me','cash')===-400);x.edit(x.J("D.txns.find(t=>t.kind==='expense').id"),"app.dset('amount','5950')");t('وزيادة المصروف بتترفض', x.msg().includes('مااتحفظتش')&&x.B('me','cash')===-400);x.run('if(editOp)app.cancelEditOp()');
  x=mk();x.run("app.setBook('me');app.go('add');app.setKind('transfer');app.setAccount('cib');app.setTo('cash');app.dset('amount','1000');app.dset('hasFee',false);app.saveEntry()");t('التحويل اتسجل', x.B('me','cash')===6000, x.msg());x.exp('cash',5900);x.msg();x.edit(x.J("D.txns.find(t=>t.kind==='transfer').id"),"app.dset('amount','500')");t('تحويل قلّ', x.B('me','cash')===-400&&x.B('me','cib')===9500, x.msg()); }
{ // الرصيد جنب الحساب في باقي الفورمات
  const x=mk();x.flt(100);x.run("app.setBook('me');app.go('add');app.setKind('transfer');app.setPSwap(true);openRow={};render()");t('تبديل مع العهدة: اللي بيدفع بس برصيده', /كاش العهدة · 100/.test(x.T())&&/حسابي \* كاش (?!·)/.test(x.T()), x.T().slice(x.T().indexOf('حساب العهدة'),x.T().indexOf('حساب العهدة')+90));
  x.run("app.setPSdir('put');openRow={};render()");t('وبالعكس', /كاش العهدة (?!·)/.test(x.T())&&/حسابي \* كاش · 5,000/.test(x.T()));
  x.run("masF={name:'ارض',value:'100',monthly:'',paid:true,acc:'',amt:'',date:today()}");t('شرا أصل', /كاش · 5,000/.test(txt(x.run('masFormHtml()')))); }
{ // فاتورة قديمة فيها حاجة للمكتب (متسجلة من نصيبه في الحساب نفسه): تعديل حاجة تانية فيها مابيحركش فلوس
  const x=mk();x.flt(3000);x.scan([I('شاي',20),I('ورق',97,1)]);
  x.run("(()=>{const o=D.txns.find(t=>t.book==='office'&&t.kind==='expense'),L=o.link;D.txns=D.txns.filter(t=>!(t.link===L&&t!==o));delete o.link;delete o.real;delete o.ocard;o.amount=97;o.account='cash';D.floatLoans=[];delete D.ops[o.op].r5;save();})()");
  const b=()=>JSON.stringify([x.B('me','cash'),x.B('office','cash'),x.B('office','ocash'),x.J('loanBalance()')]), b0=b();t('الشكل القديم', b0==='[4980,-97,3000,0]', b0);
  x.edit(x.J("D.txns.find(t=>t.items&&t.book==='me').id"),"scan.items[0].name='قهوة'");t('غيّرت اسم صنفك: مفيش رقم اتغير', b()===b0&&x.J("D.txns.find(t=>t.items&&t.book==='me').items[0].name")==='قهوة', b()); }
{ // شاشة السداد مابتوعدش بصفر لو فيه حركة برّه الفترة
  const x=mk();x.flt(1000);x.off({kind:'expense',item:'ورق',ocat:'c1',amount:'200',account:'ocash',date:'2026-09-22',hasFee:false});const f=d=>{x.run(`app.setBook('office');app.goClose();closeOpen=true;app.setCloseTo('${d}');app.setCloseMode('settle');render()`);return x.T().includes('كلها هترجع صفر');};
  t('كله جوه الفترة: صفر', f('2026-09-25'));x.off({kind:'expense',item:'حبر',ocat:'c1',amount:'30',account:'ocash',date:'2026-09-24',hasFee:false});t('وفيه حركة بعدها: مابيقولش', !f('2026-09-23')); }
{ // نسخة قديمة رجعت والمزامنة شغالة، وآخر نسخة متزامنة ضاعت من الموبايل
  boot.idb=true;const [A,B,srv]=await pair();A.exp('cash',10);A.exp('cash',20);await fin(A,B);const old=JSON.stringify(Object.assign(A.J('D'),{txns:A.J('D.txns').filter(t=>t.amount===10)}));
  const imp=()=>{A.tick();Object.keys(A.store[IDB]||{}).forEach(k=>delete A.store[IDB][k]);A.run('baseMem=null');A.doc.__txt=old;A.run("globalThis.confirm=()=>true;globalThis.FileReader=function(){this.readAsText=f=>{this.result=f.t;this.onload();};};app.importData({files:[{t:document.__txt}],value:''})");};
  imp();await fin(A,B);const am=x=>x.J('D.txns.map(t=>t.amount).sort()').join();t('النسخة جت مكان كله', am(A)==='10'&&am(B)==='10'&&srv.D().txns.length===1, am(A)+'|'+am(B));
  A.exp('cash',30);await fin(A,B);t('والمزامنة بعدها عادية', am(B)==='10,30'&&!A.store['masarify:ghrepl'], am(B));boot.idb=false; }
done('b159');
})();
