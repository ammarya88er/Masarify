// «نزل» في تنبيه التدبير بيسجل من دوسة واحدة، والدوسة على الكلام بتفتح المبلغ والتاريخ. وتنبيه الفلوس اللي وصلت حساب
// الاستثمار ولسه برا الصندوق: «حطيتهم» من رصيد الحساب للصندوق بس، و«سيبهم»
const {boot,seed,t,done}=require('./harness');
const EV='{stopPropagation(){}}', TX=h=>h.replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,8,16,12);
const mk=(o,now)=>{const x=boot(seed(Object.assign({monthMode:'cal'},o||{})),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.tx=()=>TX(x.V());x.home=bk=>x.run(`app.setBook('${bk||'me'}');app.go('home');alertsOpen=true;render()`);return x;};
const clean=x=>{const o=x.J('D');delete o._sv;return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));};
const SUB=(id,o)=>Object.assign({id,name:'Musicly',amount:200,cur:'EGP',cycle:'monthly',next:'2026-10-14',account:'card',cat:'subs',payments:[{t:'t'+id,d:'2026-09-14',fee:6,feePending:true}],dues:[]},o||{});
const STX=id=>({id:'t'+id,book:'me',kind:'expense',amount:200,account:'card',cat:'subs',date:'2026-09-14',note:'Musicly',_q:1});

{ // ---- اشتراك
  const x=mk({subs:[SUB('s1'),SUB('s2',{name:'سحابة'})],txns:[STX('s1'),STX('s2')]});x.home();const b0=x.B('me','card'), raw=clean(x);
  t('قبل ما تدوس: «نزل» و«عدّل» باينين', (x.V().match(/app\.confirmFee\('s[12]\|ts[12]',1\)/g)||[]).length===2&&(x.V().match(/class="edl">عدّل/g)||[]).length===2);
  x.run("app.confirmFee('s1|ts1',1)");const f=x.J("D.txns.find(z=>z.arrFee)");
  t('دوسة واحدة: 6 النهارده', f&&f.amount===6&&f.date==='2026-09-16'&&f.cat==='fees', JSON.stringify(f));
  t('الكارت نقص 6 بس', x.B('me','card')===b0-6, x.B('me','card'));
  t('والتنبيه بتاعه راح والتاني لسه', !/confirmFee\('s1/.test(x.V())&&/confirmFee\('s2/.test(x.V()));
  x.run("app.confirmFee('s1|ts1',1)");t('دوسة تانية (أو جهاز تاني سبقك): مابتتسجلش مرتين', x.J("D.txns.filter(z=>z.arrFee).length")===1);
  x.run('app.undoLast()');t('التراجع بيرجّع كل حاجة', clean(x)===raw);
}
{ // الدوسة على الكلام: المبلغ والتاريخ و«مفيش تدبير»، و«اقفل» مكان «نزل»
  const x=mk({subs:[SUB('s1'),SUB('s2',{name:'سحابة'})],txns:[STX('s1'),STX('s2')]});x.home();
  t('الكلام نفسه بيفتح', /<span class="g" style="cursor:pointer" onclick="app\.startFeeFix\('s1\|ts1'\)"/.test(x.V()));
  x.run("app.startFeeFix('s1|ts1')");
  t('اتفتحت: التاريخ و«مفيش تدبير» و«اقفل»', /اتخصم إمتى؟/.test(x.V())&&/>مفيش تدبير</.test(x.V())&&/startFeeFix\('s1\|ts1'\)">اقفل</.test(x.V())&&!/confirmFee\('s1\|ts1',1\)/.test(x.V()));
  t('والصف التاني لسه بدوسة واحدة', /confirmFee\('s2\|ts2',1\)/.test(x.V()));
  x.doc.getElementById('feein').value='6.4';x.run("app.setFeeDate('2026-09-15')");x.doc.getElementById('feein').value='6.4';
  x.run("app.confirmFee('s2|ts2',1)");const g=x.J("D.txns.find(z=>z.arrFee)");
  t('«نزل» في صف وانت فاتح التاني: بمبلغه هو والنهارده', g.amount===6&&g.date==='2026-09-16', JSON.stringify(g));
  t('واللي مفتوح فضل مفتوح', x.run('feeFor')==='s1|ts1');
  x.doc.getElementById('feein').value='6.4';x.run("app.confirmFee('s1|ts1')");const f=x.J("D.txns.filter(z=>z.arrFee)").find(z=>z.amount!==6);
  t('الحفظ من الفورم: المبلغ والتاريخ اللي كتبتهم', f&&f.amount===6.4&&f.date==='2026-09-15', JSON.stringify(f));
}
{ // ---- مصروف عادي على الكارت
  const x=mk({});x.run("app.go('add');draft.kind='expense';app.setAccount('card');app.setCat('grocery');app.dset('amount','1000');draft.note='شنطة';app.setArr(true);app.saveEntry();");
  const e=x.J('D.arrPend[0]');x.home();const b0=x.B('me','card'), raw=clean(x);t('مستني 30', e.amount===30&&x.run('D.arrPend.length')==='1'||x.J('D.arrPend.length')===1);
  x.run(`app.confirmArr('${e.id}',1)`);const f=x.J("D.txns.find(z=>z.arrFee)");
  t('دوسة واحدة: 30 النهارده، ومربوطة بمصروفها', f&&f.amount===30&&f.date==='2026-09-16'&&f.arrOf===x.run("D.txns.find(z=>z.note==='شنطة').id"), JSON.stringify(f));
  t('والكارت نقص 30', x.B('me','card')===b0-30&&x.J('D.arrPend.length')===0);
  x.run('app.undoLast()');t('التراجع', clean(x)===raw);
}
{ // ---- اشتراك للمكتب: التدبير بيوصل المكتب متقرب
  const x=mk({subs:[],txns:[]});x.run(`app.setBook('me');app.go('wallet')`);
  const y=mk({subs:[SUB('o1',{owner:'office',ocat:'c1',payments:[],next:'2026-09-16',arr:true,amount:200})]});y.home();
  y.run("app.subCharged('o1');app.setPaySubDate('2026-09-16');app.setPaySubTake(false);app.confirmPaySub('o1')");y.home();
  const k=(y.V().match(/app\.confirmFee\('([^']+)',1\)/)||[])[1];t('تنبيه تدبير اشتراك المكتب ظاهر', !!k, y.tx().slice(0,300));const l0=y.J('loanBalance()');
  y.run(`app.confirmFee('${k}',1)`);t('6 من كارتك، و10 على المكتب', y.J("D.txns.find(z=>z.id.indexOf('pf:')===0).amount")===6&&Math.abs(y.J('loanBalance()')-l0)===10, l0+' '+y.J('loanBalance()'));
}
{ // ---- تأمين الكارت والدمغة: مبلغهم مش معروف قبلها، فلسه بيفتحوا الفورم
  const x=mk({arrPend:[{id:'i1',fee:'ins',amount:12,account:'card',date:'2026-09-01'}]});x.home();
  t('التأمين: «نزل» بيفتح المبلغ والتاريخ', /startFeeFix\('arr\|i1'\)">نزل</.test(x.V())&&!/confirmArr\('i1',1\)/.test(x.V()), x.tx().slice(0,300));
}

/* ===== فلوس وصلت حساب الاستثمار ولسه برا الصندوق ===== */
const INV=n=>{const s=seed({monthMode:'cal'});s.accounts.push({id:'inv',name:'محفظة أسهم',opening:0,scope:'me',atype:'invest',balOn:'2026-09-01'},{id:'f1',name:'صندوق يومي',opening:1000,scope:'me',atype:'save',inv:'inv',rate:20,every:'day',balOn:'2026-09-01'});
  if(n>1)s.accounts.push({id:'f2',name:'صندوق تاني',opening:500,scope:'me',atype:'save',inv:'inv',rate:10,every:'day',balOn:'2026-09-01'});return s;};
const W=(n,now)=>{const x=boot(INV(n),now||NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.tx=()=>TX(x.V());
  x.home=()=>x.run("app.setBook('me');app.go('home');alertsOpen=true;render()");x.al=()=>{x.home();return (x.tx().match(/[^·]{0,30}لسه برا الصندوق.{0,90}/)||[''])[0];};
  x.tr=(a,b,m)=>{x.run(`app.setBook('me');app.go('add');app.setKind('transfer');app.setPSwap(false);app.setAccount('${a}');app.setTo('${b}');if(xallX()!==null)app.setXall('part');app.dset('amount','${m}');app.setHasFee(false);if(draft.kind==='transfer'&&wsvAsk&&typeof wsvAsk==='function'&&wsvAsk())app.setWsv&&app.setWsv('spend');app.saveEntry();`);};
  x.kid=(a,b,m)=>x.run(`D.txns.unshift({id:uid(),book:'me',date:today(),kind:'transfer',amount:${m},account:'${a}',to:'${b}',note:''});sortTxns();save();render()`);return x;};
{
  const x=W(1);t('مفيش فلوس برا: مفيش تنبيه', x.al()==='');
  x.tr('cib','inv',700);t('حوّلت 700 من البنك ولسه', x.B('me','inv')===700&&/محفظة أسهم : 700 لسه برا الصندوق حوّلتهم النهارده، ولسه ماحطيتهمش في صندوق يومي/.test(x.al()), x.al()||x.tx().slice(0,300));
  const bank=x.B('me','cib'), f0=x.B('me','f1'), raw=clean(x);x.run("app.invPut('inv')");
  t('«حطيتهم»: من رصيد الحساب للصندوق، والبنك زي ما هو', x.B('me','inv')===0&&Math.abs(x.B('me','f1')-f0-700)<0.01&&x.B('me','cib')===bank, [x.B('me','inv'),x.B('me','f1')-f0,x.B('me','cib')-bank].join());
  t('والتنبيه راح', x.al()==='');x.run('app.undoLast()');t('التراجع بيرجّعه', clean(x)===raw&&x.al()!=='');
}
{ // الاتنين ورا بعض من شاشة «الأصول» بنفس الزراير: مايفضلش قدامك تنبيه
  const x=W(1), go=(k,q)=>x.run(`app.go('assets');app.setAtab('inv');app.invGo('inv','${k}');${q}app.invSave()`);x.run("app.setBook('me')");
  go('in',"app.invSet('acc','cib');if(invAll(D.accounts.find(z=>z.id==='inv'),invF))app.invAll('part');app.invSet('amt','700.55');");t('حوّلت من شاشة الأصول', x.B('me','inv')===700.55, x.B('me','inv'));
  t('لو وقفت هنا: التنبيه بيفكرك', /لسه برا الصندوق/.test(x.al()));
  go('tofund',"app.invAll('all');");t('«الرصيد كله» بعدها: مفيش تنبيه', x.B('me','inv')===0&&x.al()==='', x.B('me','inv')+x.al());
  go('in',"app.invSet('acc','cib');if(invAll(D.accounts.find(z=>z.id==='inv'),invF))app.invAll('part');app.invSet('amt','500.4');");go('tofund',"app.invAll('part');app.invSet('amt','500');");
  t('كتبت الرقم من غير القروش: برضو مفيش تنبيه', Math.abs(x.B('me','inv')-0.4)<0.001&&x.al()==='', x.B('me','inv')+x.al());
  x.tr('cib','inv',300);t('تحويل تاني بعدها: 300 بس', /: 300 لسه/.test(x.al()), x.al());
}
{ // جزء منهم، والسحب من الصندوق
  const x=W(1);x.tr('cib','inv',700);x.kid('inv','f1',400);t('حطيت 400: فاضل 300', /: 300 لسه/.test(x.al()), x.al());
  x.kid('inv','f1',300);x.kid('f1','inv',250);t('سحبت من الصندوق للحساب: مش بيسألك عليها', x.B('me','inv')===250&&x.al()==='', x.al());
}
{ // «سيبهم»
  const x=W(1);x.tr('cib','inv',700);x.home();const raw=clean(x);x.run("app.invLeave('inv')");t('«سيبهم»: التنبيه راح والفلوس مكانها', x.al()===''&&x.B('me','inv')===700);
  x.run('app.undoLast()');t('والتراجع بيرجّعه', clean(x)===raw&&/700/.test(x.al()));x.run("app.invLeave('inv')");
  x.tr('cib','inv',200);t('تحويل جديد بعدها: الجديد بس', /: 200 لسه/.test(x.al()), x.al());
}
{ // صندوقين: بيسأل
  const x=W(2);x.tr('cib','inv',700);x.home();const n=x.J('D.txns.length');x.run("app.invPut('inv')");
  t('صندوقين: بيسأل الأول ومايسجلش', x.J('D.txns.length')===n&&/في أنهي صندوق؟/.test(x.V())&&/صندوق تاني/.test(x.V()));
  x.run("app.invPut('inv')");t('«إلغاء» بيقفل السؤال', !/في أنهي صندوق؟/.test(x.V()));x.run("app.invPut('inv')");
  const b=x.B('me','f2');x.run("app.invPut('inv','f2')");t('في اللي اخترته', Math.abs(x.B('me','f2')-b-700)<0.01&&x.B('me','inv')===0&&x.al()==='');
}
{ // تعديل التحويل بعدها، ومسحه
  const x=W(1);x.tr('cib','inv',700);const id=x.run("D.txns.find(z=>z.kind==='transfer'&&z.to==='inv').id");x.run("app.invPut('inv')");
  x.run(`(z=>{z.amount=900;})(D.txns.find(z=>z.id==='${id}'));save();render()`);t('زوّدت التحويل لـ900: الفرق 200', /: 200 لسه/.test(x.al()), x.al());
  x.run("app.invPut('inv')");const L=x.J("D.txns.map(z=>z.id)");t('و«حطيتهم» تاني: سطر جديد برقمه', new Set(L).size===L.length&&x.B('me','inv')===0, L.join());
  const y=W(1);y.tr('cib','inv',700);y.home();y.run(`app.delTxn(${EV},D.txns.find(z=>z.kind==='transfer'&&z.to==='inv').id)`);t('مسحت التحويل: التنبيه راح', y.al()==='');
}
{ // جهازين من غير نت: «حطيتهم» على الاتنين = مرة واحدة
  const x=W(1);x.tr('cib','inv',700);const b=x.run('JSON.stringify(D)');const dev=()=>{const y=boot(JSON.parse(b),NOW+60000);y.run("app.invPut('inv')");return y.run('JSON.stringify(D)');};
  const M=boot(JSON.parse(x.run(`JSON.stringify(syncMerge(${b},${dev()},${dev()}))`)),NOW+120000);
  t('جهازين: الصندوق خد 700 مرة واحدة', M.B('me','inv')===0&&JSON.parse(M.run("JSON.stringify(D.txns.filter(z=>z.to==='f1').length)"))===1, M.B('me','inv'));
  const y=boot(JSON.parse(b),NOW+60000);y.run("app.invLeave('inv')");const Q=boot(JSON.parse(x.run(`JSON.stringify(syncMerge(${b},${y.run('JSON.stringify(D)')},${b}))`)),NOW+120000);Q.run("app.go('home');alertsOpen=true;render()");
  t('و«سيبهم» بتوصل الجهاز التاني', !/لسه برا الصندوق/.test(TX(Q.V())));
}
{ // حساب من غير صندوق: مالوش تنبيه، وفي المكتب مايظهرش
  const s=INV(1);s.accounts=s.accounts.filter(a=>a.id!=='f1');const x=boot(s,NOW);x.run("D.txns.unshift({id:'q',book:'me',date:today(),kind:'transfer',amount:500,account:'cib',to:'inv',note:''});sortTxns();save();app.go('home');alertsOpen=true;render()");
  t('من غير صندوق: مفيش تنبيه', !/لسه برا الصندوق/.test(TX(x.V())));
  const y=W(1);y.tr('cib','inv',700);y.run("app.setBook('office');app.go('home');alertsOpen=true;render()");t('المكتب: مايظهرش', !/لسه برا الصندوق/.test(y.tx()));
}
{ // اللي رجع من الصندوق وخرج للبنك مابينقصش من اللي لسه ماتحطش
  const s=seed({monthMode:'cal'});s.accounts.push({id:'inv',name:'محفظة أسهم',opening:0,scope:'me',atype:'invest',balOn:'2026-09-01'},{id:'f1',name:'صندوق يومي',opening:1000,scope:'me',atype:'save',inv:'inv',rate:20,every:'day',balOn:'2026-09-01'});
  const x=boot(s,NOW),k=(a,b,m)=>x.run(`D.txns.unshift({id:uid(),book:'me',date:today(),kind:'transfer',amount:${m},account:'${a}',to:'${b}',note:''});sortTxns();save()`),v=()=>x.run("(o=>o?o.v:0)(invOutX(D.accounts.find(a=>a.id==='inv')))");
  k('cib','inv',700);k('f1','inv',500);t('رجع 500 من الصندوق: لسه 700 برا', v()===700, v());
  k('inv','cib',500);t('وخرجوا للبنك: لسه 700', v()===700, v());k('inv','cib',300);t('خرج 300 تاني: 400', v()===400, v());
  k('inv','f1',400);t('اتحطوا: مفيش', v()===0, v());
}
done();
