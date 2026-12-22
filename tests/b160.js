// الجولة التانية من المراجعة: دفع بسطرين على نفس الحساب، مصروف بقى تحويل بعد ما تدبيره اتأكد، ومرتجعات اتغيرت على جهازين من غير نت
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
const inv=x=>{const r=x.J(`(()=>{const h={},o=[];D.txns.forEach(t=>{if(h[t.id])o.push('dup');h[t.id]=1;});D.txns.forEach(t=>['refundOf','retOf','arrOf','refFee','feeOf','partOf'].forEach(k=>{if(t[k]&&!h[t[k]])o.push(k);}));return o;})()`);return r.join();};
const refs=x=>x.J("D.txns.filter(t=>t.refundOf||t.retOf).map(t=>t.amount).sort((a,b)=>a-b)").join();
const flag=x=>x.J(`!!(${kursi.replace('.id','')}).refundDone`);
const both=async(A,B,f)=>fin(...(f?[B,A]:[A,B]));
{ // دفع من حساب المكتب فيه جزء من فلوسك (سطر داخل وسطر خارج): تقليل جزئك زيادة في اللي المكتب بيدفعه
  const mine=()=>{const x=mk();x.flt(100);x.off({kind:'expense',item:'حبر',ocat:'c1',amount:'500',account:'ocash',mine:true,mineAll:false,mineAmt:'400',mineFrom:'cash',hasFee:false,extra:true,date:'2026-09-24'});x.msg();return [x,x.J("D.txns.find(t=>t.book==='office'&&t.kind==='expense').id")];};
  for(const [w,js] of [['جزئك 50',"draftO.mineAmt='50'"],['من غير جزء منك',"draftO.mine=false;draftO.mineAmt='';draftO.extra=false"]]){const [x,id]=mine();t('البداية', x.B('office','ocash')===0);const d0=x.raw();x.edit(id,js);t(w+': اترفض', x.msg().includes('مااتحفظتش')&&x.raw()===d0, x.B('office','ocash'));}
  {const [x,id]=mine();x.edit(id,"draftO.mineAmt='450'");t('وزيادة جزئك بتتحفظ', x.B('office','ocash')===50, x.msg());}
  const x=mk();x.flt(100);x.off({kind:'expense',item:'حبر',ocat:'c1',amount:'500',account:'card',cardFrom:'later',date:'2026-09-24'});x.msg();const d0=x.raw();x.edit(x.J("D.txns.find(t=>t.book==='office'&&t.kind==='expense').id"),"draftO.account='ocash';draftO.hasFee=false;draftO.extra=false");
  t('من الكارت لكاش المكتب وهو مافيهوش: اترفض', x.msg().includes('مااتحفظتش')&&x.raw()===d0, x.B('office','ocash')); }
{ // مصروف اتأكد تدبيره وبعدين طلع تحويل أو دخل: التدبير بيفضل مربوط بيه، والمزامنة مابتشيلوش
  for(const [w,js] of [['تحويل',"app.setKind('transfer');app.setAccount('cib');app.setTo('cash');app.dset('amount','300');app.dset('hasFee',false);"],['دخل',"app.setKind('income');app.setIcat('other_in');app.setAccount('cash');app.dset('amount','300');"]]){
    const [A,B]=await pair();A.exp('card',300,'draft.arr=true;');A.tick();A.run("D.arrPend.slice().forEach(e=>{feeFor='arr'+e.id;document.getElementById('feein').value='9';app.confirmArr(e.id);})");await fin(A,B);t('التدبير اتسجل', A.B('me','card')===41691, A.B('me','card'));
    A.edit(A.J(kursi.replace("t.kind==='expense'","t.amount===300")),js);t('بقى '+w, A.B('me','card')===41991&&inv(A)==='', inv(A)+' '+A.B('me','card'));await fin(A,B);t('وبعد المزامنة التدبير زي ما هو ('+w+')', A.B('me','card')===41991&&B.B('me','card')===41991, A.B('me','card')); } }
{ // فاتورة: رجعت كلها على جهاز، وصنف منها على التاني — أو صنفين مختلفين — أو نفس الصنف ومكانه اتغيّر
  const rec=async()=>{const [A,B]=await pair();A.scan([I('شاي',20),I('ورق',100),I('سكر',30)],{account:'cib'});await fin(A,B);return [A,B,A.J("D.txns.find(t=>t.items).id")];};
  const ret=(x,id,k)=>{x.tick();x.run(`app.setBook('me');app.startReturn('${id}',${k});app.doReturn('${id}',${k})`);};
  for(const f of [0,1]){
    let [A,B,id]=await rec();A.back(id);ret(B,id,1);await both(A,B,f);const s=x=>-x.J("D.txns.filter(t=>t.refundOf||t.retOf).reduce((a,t)=>a+t.amount,0)");
    t('رجعت كلها وصنف منها: 150 مش 250 ('+f+')', s(A)===150&&s(B)===150&&inv(A)===''&&A.J(`refundLeft(D.txns.find(t=>t.id==='${id}'),1)`)<0.01, refs(A));
    [A,B,id]=await rec();ret(A,id,0);ret(B,id,1);await both(A,B,f);const mk2=x=>x.J(`D.txns.find(t=>t.id==='${id}').items.map(i=>i.returned?1:0)`).join();
    t('صنفين على جهازين: الاتنين متعلّمين ('+f+')', refs(A)==='-100,-20'&&mk2(A)==='1,1,0'&&mk2(B)==='1,1,0', mk2(A));ret(A,id,0);ret(A,id,1);t('ومايرجعوش تاني', refs(A)==='-100,-20', refs(A));
    [A,B,id]=await rec();A.edit(id,"scan.items.splice(0,1)");ret(A,id,0);ret(B,id,1);await both(A,B,f);
    t('نفس الصنف ومكانه اتغيّر: مرة واحدة ('+f+')', refs(A)==='-100'&&refs(B)==='-100', refs(A)); } }
{ // حد دفع نصيبه والحاجة رجعت: مسح المرتجع على جهاز وتأكيده على التاني، ومسح المصروف قصاد سداد نصيبه
  const F=async()=>{const [A,B]=await pair();A.exp('cib',400,"draft.owed=true;draft.owedKind='split';draft.owedPeople=[{name:'سمير',amount:'150'}];");A.tick();A.run("app.go('home');app.startOwedGet('g_سمير');app.setOwedAcct('cash');app.setOwedGot('150',0);app.confirmOwedGet('g_سمير')");
    const id=A.J("D.txns.find(t=>t.amount===400).id");A.back(id);await fin(A,B);return [A,B,id];};
  const fl=x=>x.J("!!D.txns.find(t=>t.amount===400).refundDone");
  for(const f of [0,1]){let [A,B,id]=await F();A.del(A.J("D.txns.find(t=>t.refundOf).id"));B.arr();await both(A,B,f);
    t('المرتجع وصل على التاني: فضل، ونصيب سمير عليك ('+f+')', refs(A)==='-400'&&A.net()==='سمير-150'&&B.net()==='سمير-150'&&A.spend()===0&&fl(A), A.net()+' '+A.spend());
    [A,B,id]=await F();A.arr();await fin(A,B);A.del(id);B.tick();B.run("app.go('home');app.startDebtPay('d_سمير');app.setDebtAcct('cash');app.confirmDebtPay('d_سمير')");await both(A,B,f);
    t('اتمسح على جهاز واتسدد لسمير على التاني: كله رجع ('+f+')', A.J('peopleLedger().every(p=>Math.abs(p.net)<0.01)')&&A.spend()===0&&inv(A)===''&&A.B('me','cash')===5000&&A.B('me','cib')===10000&&B.B('me','cash')===5000, A.net()+' '+A.spend()); }
  // نفس الجهاز: مسح تحصيل حاجة رجعت ونصيبها اتسدد
  const [A,,id]=await F();A.arr();A.tick();A.run("app.go('home');app.startDebtPay('d_سمير');app.setDebtAcct('cash');app.confirmDebtPay('d_سمير')");A.del(A.J("D.txns.find(t=>t.kind==='expense'&&t.amount===-150).id"));
  t('التحصيل اتمسح: ليك 150 بس (اللي سددتهاله)', A.net()==='سمير150', A.net()); }
{ // مصروف رجع: اتمسح على جهاز واتعدلت ملاحظته على التاني = بيرجع بمرتجعه. ومرتجع اتأكد بس = كله بيتمسح
  for(const f of [0,1]){let [A,B]=await pair();A.exp('cib',300);let id=A.J(kursi);A.back(id);await fin(A,B);A.del(id);B.edit(id,"app.dset('note','جديد')");await both(A,B,f);
    t('رجع بمرتجعه ('+f+')', A.J("D.txns.map(t=>t.amount).sort((a,b)=>a-b)").join()==='-300,300'&&A.J("!!D.txns.find(t=>t.amount===300).refundDone")&&inv(A)==='', refs(A));
    [A,B]=await pair();A.exp('cib',300);id=A.J(kursi);A.back(id);await fin(A,B);A.del(id);B.arr();await both(A,B,f);t('اتأكد بس: كله اتمسح ('+f+')', A.J('D.txns.length')===0&&B.J('D.txns.length')===0); } }
{ // رسوم قديمة رجعت لوحدها: اتمسحت على جهاز واتعدلت على التاني، ومصروفها موجود على الاتنين
  for(const f of [0,1]){const [A,B]=await pair(S({txns:[{id:'m1',book:'me',kind:'expense',amount:70,cat:'other',account:'cib',date:'2026-09-20',note:'كرسي'},{id:'fo',book:'me',kind:'expense',amount:4,cat:'fees',feeOf:'m1',account:'cib',date:'2026-09-20',note:'رسوم'}]}));
    A.back('fo');A.arr();await fin(A,B);A.del('fo');t('اتمسحت هي ومرتجعها', A.J('D.txns.length')===1);B.edit('fo',"app.dset('note','عمولة')");await both(A,B,f);t('رجعت بمرتجعها ('+f+')', A.B('me','cib')===9930&&B.B('me','cib')===9930&&refs(A)==='-4'&&inv(A)==='', A.B('me','cib')+' '+refs(A)); } }
{ // مصروف تصنيفه «عمولات ورسوم» رجع: تعديل ملاحظته بيتحفظ، ومبلغه لو قلّ مرتجعه بيمشي وراه
  const x=mk(S({txns:[{id:'lo',book:'me',kind:'expense',amount:6,cat:'fees',account:'cib',date:'2026-09-20',note:'رسوم'}]}));x.back('lo');x.edit('lo',"app.dset('note','عمولة')");t('الملاحظة اتحفظت', x.J("D.txns.find(t=>t.id==='lo').note")==='عمولة', x.msg());
  x.edit('lo',"app.dset('amount','3')");t('والمبلغ ومرتجعه', x.J("D.txns.find(t=>t.id==='lo').amount")===3&&refs(x)==='-3', refs(x)); }
{ // الصنف الشخصي الوحيد في الفاتورة: رجع على جهاز واتنقل للمكتب على التاني — العملية كلها من جهاز واحد
  for(const f of [0,1]){const [A,B]=await pair();A.flt(1000);A.scan([I('ورق',165,1),I('شاي',90)],{account:'card'});await fin(A,B);const id=A.J("D.txns.find(t=>t.items&&(t.book||'me')==='me'&&t.kind==='expense').id");
    A.edit(id,'scan.items[1].off=true');B.back(id);await both(A,B,f);const g=x=>[x.J("D.txns.filter(t=>t.book==='office'&&t.kind==='expense').reduce((a,t)=>a+t.amount,0)"),x.J('loanBalance()'),refs(x)].join();
    t('مصروف المكتب = اللي عليه ليك ('+f+')', g(A)==='165,-165,-90'&&g(B)===g(A)&&inv(A)==='', g(A)); } }
{ // «وصل» على جهاز و«خدتها» على التاني لنفس التقفيل
  for(const f of [0,1]){const [A,B]=await pair();A.flt(5000);A.off({kind:'expense',item:'ورق',ocat:'c1',amount:'999',account:'card',cardFrom:'later',date:'2026-09-22'});A.close('2026-09-23','carry');await fin(A,B);
    const go=(x,how)=>{x.tick();x.run(`app.setBook('office');app.go('home');app.clOpen('${how}',D.closings[0].id);${how==='got'?"app.clHow('cash');app.clGot(D.closings[0].id)":"app.clTake(D.closings[0].id)"}`);};go(A,'got');go(B,'cl');await both(A,B,f);
    const g=x=>[x.B('me','cash'),x.B('office','ocash'),x.J('loanBalance()')].join();t('مرة واحدة ('+f+')', g(A)==='6000,4000,0'&&g(B)===g(A), g(A));
    A.run("app.setBook('office');app.go('home');render()");t('ومعاها تنبيه بيقول تعمل إيه', /اتسجلت على جهازين/.test(txt(A.run('alertsOpen=true;alertsPanel()')))); } }
{ // حركة اتسجلت في يوم التقفيل بعد ما اتقفل محسوبة في الفترة الجديدة: تعديلها على التاني بيلغي تقفيل الفترة دي
  for(const f of [0,1]){const [A,B]=await pair();A.flt(5000);A.close('2026-09-22','carry');A.off({kind:'expense',item:'حبر',ocat:'c1',amount:'266',account:'ocash',date:'2026-09-22',hasFee:false});await fin(A,B);const id=A.J("D.txns.find(t=>t.amount===266).id");
    A.close('2026-09-25','carry');t('اتقفلت', A.J('D.closings.length')===2);B.edit(id,"draftO.amount='60'");await both(A,B,f);t('التقفيل اتلغى ('+f+')', A.J('D.closings.length')===1&&B.J('D.closings.length')===1&&A.B('office','ocash')===4940, A.J('D.closings.length')); } }
{ // تراجع بعد ما المرتجع وصل على جهاز تاني: السطر والعلامة مع بعض
  const [A,B]=await pair();A.exp('cib',300);A.back(A.J(kursi));await fin(A,B);B.arr();await fin(A,B);A.tick();A.run('app.undoLast()');await fin(A,B);t('المرتجع فضل ومتعلّم', refs(A)==='-300'&&flag(A)&&flag(B), refs(A)); }
done('b160');
})();
