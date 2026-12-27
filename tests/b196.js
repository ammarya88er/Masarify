// الدفعة التانية من مراجعة الشكل: التنبيهات بزرارين، «اقفل»، ترتيب الفاوتشرات، البهتان على الكلام بس، قفل دفتر المكتب، وزراير الحفظ
const {boot,seed,t,done}=require('./harness');
const TX=h=>h.replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(), NOW=Date.UTC(2026,8,16,12);
const EX=(id,d,a,o)=>Object.assign({id,book:'me',kind:'expense',amount:a,account:'cib',cat:'home',date:d},o);
const mk=o=>{const x=boot(seed(Object.assign({monthMode:'cal'},o||{})),NOW);x.al=()=>{x.run("if(tab!=='home')app.go('home');alertsOpen=true;render()");return rows(x.V());};return x;};
/* صفوف التنبيهات: العنوان، السطر اللي تحته، اللي على الجنب، والزراير */
const rows=v=>v.split('<div class="alert"').slice(1).map(h=>{const i=h.indexOf('<div class="side">');if(i<0)return null;
  const side=h.slice(i,h.indexOf('</div>',i)), top=h.slice(0,i);
  return {t:TX((top.match(/<span class="t">[\s\S]*?(?=<span class="s"|$)/)||[''])[0]),s:TX((top.match(/<span class="s"[^>]*>[\s\S]*$/)||[''])[0]),side:TX(side.replace(/<button[\s\S]*?<\/button>/g,'')),b:(side.match(/<button[\s\S]*?<\/button>/g)||[]).map(z=>TX(z)),on:/class="chip sm on"/.test(side)};}).filter(Boolean);
const R=(L,re)=>L.find(r=>re.test(r.t)&&!/العائد/.test(r.s))||{t:'',s:'',side:'?',b:[]};
const sub=o=>Object.assign({cur:'EGP',cycle:'monthly',account:'cib',cat:'subs',payments:[],dues:[]},o);

{ // ---- كل تنبيه فيه مبلغ: زرارين = المبلغ أول السطر، زرار = المبلغ فوقه
  const s=seed({monthMode:'cal',subs:[sub({id:'s1',name:'نادي',amount:70,next:'2026-09-16'}),sub({id:'s2',name:'مجلة',amount:90,next:'2026-09-18'}),sub({id:'s3',name:'خزنة',amount:60,next:'2026-09-15',held:'2026-09-15'}),
      sub({id:'s4',name:'راديو',amount:40,next:'2026-10-10',account:'card',payments:[{t:'d1',d:'2026-09-10',paid:40},{t:'d2',d:'2026-09-11',paid:40,dup:true}]})],
    txns:[EX('u1','2026-09-14',500,{usd:10,account:'card',note:'لعبة',pending:true}),EX('u2','2026-09-14',600,{usd:12,hold:true,account:'card',note:'كتاب',pending:true}),
      EX('d1','2026-09-10',40,{account:'card',cat:'subs'}),EX('d2','2026-09-11',40,{account:'card',cat:'subs'})],
    installments:[{id:'i1',name:'تلاجة',monthly:300,months:10,paid:1,account:'cib',src:'office',start:'2026-08-16',day:16,when:'day',payments:[]}],
    certs:[{id:'c1',name:'شهادة أ',type:'cert',amount:5000,monthly:50,start:'2025-09-10',end:'2026-09-10',account:'cib',bank:'cib',payments:[]}]});
  s.accounts.push({id:'sv',name:'توفير',opening:2000,scope:'me',atype:'save',rate:10,every:'month',balOn:'2026-09-01',saveStart:'2026-09-01',saveWithdraw:'2026-09-16'});
  const x=boot(s,NOW);x.al=()=>{x.run("if(tab!=='home')app.go('home');alertsOpen=true;render()");return rows(x.V());};
  const L=x.al(), A=/^[\d,.]+ (جنيه|دولار) · /;
  const two=[['اشتراك بـ«اتخصم / لسه»',/نادي/,2,'70 جنيه'],['شهادة ميعادها جه',/شهادة أ/,2,'5,000 جنيه'],['ميعاد سحب التوفير',/توفير/,2,'2,'],['قسط بـ«سدد / أجّل»',/تلاجة/,2,'300 جنيه'],['سحب متكرر',/سحب متكرر/,2,'40 جنيه'],['مبلغ بالدولار',/لعبة/,2,'500 جنيه']];
  two.forEach(([n,re,k,a])=>{const r=R(L,re);t(n+': المبلغ أول السطر ومش فوق الزراير', r.b.length===k&&r.s.indexOf(a)===0&&A.test(r.s)&&r.side==='', JSON.stringify(r));});
  const one=[['اشتراك لسه ميعاده ماجاش',/مجلة/,'90 جنيه'],['مبلغ محجوز بزرار واحد',/كتاب/,'600 جنيه'],['اشتراك دوست عليه «لسه»',/خزنة/,'60 جنيه']];
  one.forEach(([n,re,a])=>{const r=R(L,re);t(n+': المبلغ على الجنب زي ما كان', r.b.length<=1&&r.side.indexOf(a)===0&&!A.test(r.s), JSON.stringify(r));});
  t('مفيش صف فيه زرارين والمبلغ فوقهم', L.length>8&&L.every(r=>r.b.length<2||!/\d/.test(r.side)), JSON.stringify(L.filter(r=>r.b.length>1&&/\d/.test(r.side))));
  t('قسط ميعاده النهارده: «النهارده» مرة واحدة', (R(L,/تلاجة/).s.match(/النهارده/g)||[]).length===1, R(L,/تلاجة/).s);
  t('مفيش زرار مليان لون', L.every(r=>!r.on), JSON.stringify(L.filter(r=>r.on)));
  /* الزرار اللي فتح الفورم بيتقلب «اقفل»، ودوسة عليه بتقفل الفورم */
  const op=(n,re,b,act)=>{x.run(act);let r=R(x.al(),re);const c=r.b.filter(z=>z==='اقفل').length,had=r.b.indexOf(b)<0;const m=/class="inline"|هتعمل بيها إيه/.test(x.V());x.run(act);r=R(x.al(),re);
    t(`«${b}» في ${n}: بيتقلب «اقفل» والفورم بيفتح ويقفل`, c===1&&had&&m&&r.b.indexOf(b)>-1&&r.b.indexOf('اقفل')<0&&!r.on, JSON.stringify([c,had,m,r]));};
  op('المبلغ بالدولار',/لعبة/,'محجوز',"app.startFix('u1','hold')");op('المبلغ بالدولار',/لعبة/,'أكّد المبلغ',"app.startFix('u1','final')");op('المحجوز',/كتاب/,'أكّد المبلغ',"app.startFix('u2','final')");
  op('السحب المتكرر',/سحب متكرر/,'أكّد المبلغ',"app.startFeeFix('s4|d2','final')");
  x.run("D.psplit={on:'2026-09-01',v:4,l0:0,q:0,a0:0,e0:0}");op('الشهادة',/شهادة أ/,'صرفتها',"app.cashCert('c1')");
}
{ // ---- اللي خلص: الكلام باهت والزراير لأ
  const css=require('fs').readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
  t('البهتان على اللي قبل الزراير بس', css.indexOf('.fd>:has(~.chips){opacity:.5;}')>-1);
  const v=(id,code,expiry,o)=>Object.assign({id,code,amount:100,expiry,card:'1',used:false,usedOn:''},o||{});
  const x=mk({vouchers:[v('a','111','2026-12-20'),v('b','222','2026-10-05'),v('c','333','2027-01-05'),v('e','555','2026-09-25',{given:true,givenTo:'رامز'}),v('d','444','2026-08-01',{used:true,usedOn:'2026-07-20'}),v('f','666','2026-07-01',{used:true,usedOn:'2026-06-20'})],
    subs:[sub({id:'s9',name:'قديم',amount:50,next:'2026-10-01',cancelAtEnd:true})],
    certs:[{id:'r',name:'اتصرفت',type:'cert',amount:1000,monthly:10,start:'2026-03-01',account:'cib',bank:'cib',redeemed:true,redeemedOn:'2026-09-01',payments:[]}]});
  x.run("app.goVouchers();app.lvMore('vch')");let h=x.V();const p=c=>h.indexOf('>'+c+'<');
  t('المحفظة: اللي بينتهي الأول فوق، والمبعوت بعدهم، والمستخدم في الآخر الأحدث فوق', ['222','111','333','555','444','666'].every((c,i,a)=>p(c)>-1&&(!i||p(a[i-1])<p(c))), ['222','111','333','555','444','666'].map(p).join());
  t('المستخدم باهت والشغال لأ', (h.match(/class="panel fd"/g)||[]).length===3&&!/opacity:\.5/.test(h.slice(p('222')-300)), (h.match(/class="panel fd"/g)||[]).length);
  x.run("app.setBook('me');app.go('add');app.setKind('expense');draft.amount='300';render()");h=x.V();
  t('الفورم: نفس الترتيب', p('222')>-1||h.indexOf('222')>-1?h.indexOf('222')<h.indexOf('111')&&h.indexOf('111')<h.indexOf('333'):false, [h.indexOf('222'),h.indexOf('111'),h.indexOf('333')].join());
  x.run('scan.voucherId=""');h=x.run('vchPickerScan(300)');t('والفاتورة: نفس الترتيب', h.indexOf('222')>-1&&h.indexOf('222')<h.indexOf('111')&&h.indexOf('111')<h.indexOf('333'), h.slice(0,200));
  x.run("app.go('wallet');app.setWtab('subs');render()");t('اشتراك واقف', /class="panel fd" id="sub-s9"/.test(x.V())&&!/id="sub-s9" style="[^"]*opacity/.test(x.V()));
  x.run("app.go('assets');app.setAtab('certs');render()");h=x.V();t('الشهادة اللي اتصرفت: الزراير مش باهتة', !/class="chips" style="[^"]*opacity:\.5/.test(h)&&h.indexOf('اتصرفت')>-1);
}
{ // ---- «النوع»
  const x=mk({});x.run("app.go('wallet');app.setWtab('subs');showSub=true;render()");const h=TX(x.V());
  t('«بالأسابيع / بالشهور»', />بالأسابيع<\/button>[\s\S]*?>بالشهور<\/button>/.test(x.V())&&!/>(أسبوعي|شهري)</.test(x.V()), h.slice(0,500));
}
{ // ---- قفل دفتر المكتب
  const S=o=>{const s=seed(Object.assign({monthMode:'cal'},o));s.accounts.forEach(a=>a.openingOffice=0);const x=boot(s,NOW);x.run("app.openSet('daftar')");return x;};
  const FL=(id,a,ac)=>({id,book:'office',kind:'float',amount:a,account:ac||'ocash',date:'2026-09-02',note:'عهدة'}), OE=(id,a)=>({id,book:'office',kind:'expense',amount:a,account:'ocash',date:'2026-09-03',item:'ورق',ocat:'c2'});
  const DIS=/<button class="chip sm" disabled>مقفول<\/button>/;
  let x=S({officeOn:true,txns:[]});t('من غير بيانات: «مقفول» بيشتغل', !DIS.test(x.V())&&x.V().indexOf('note warn')<0);x.run('app.setOfficeOn(false)');t('واتقفل', x.run('officeOn()')===false);
  x=S({officeOn:true,txns:[FL('f1',500),OE('e1',200)]});let v=TX(x.V());
  t('فيه رصيد: «مقفول» مقفول، والسبب مكتوب، والرصيد فين', DIS.test(x.V())&&/مش هينفع تقفل الدفتر غير لما تقفل الفترة وتصفّي الرصيد .* 300/.test(v)&&v.indexOf('امسح بيانات الدفتر')<0, v.slice(-300));
  t('صندوق أصفر واحد', (x.V().match(/note warn/g)||[]).length===1);
  x.run('app.setOfficeOn(false)');t('والدوسة نفسها مابتقفلوش', x.run('officeOn()')===true);
  x=S({officeOn:true,txns:[FL('f1',200),OE('e1',200)]});v=TX(x.V());
  t('الرصيد خلص: السبب إن فيه عمليات، ومعاه «امسح بيانات الدفتر»', DIS.test(x.V())&&v.indexOf('مش هينفع تقفل الدفتر غير لما تمسح العمليات المتسجلة فيه')>-1&&v.indexOf('امسح بيانات الدفتر')>-1&&(x.V().match(/note warn/g)||[]).length===1, v.slice(-300));
  x=S({officeOn:true,txns:[],floatLoans:[{id:'l1',dir:'back',amount:80,date:'2026-09-02',note:'بن'}]});v=TX(x.V());t('ليك فلوس على العهدة', /العهدة عليها ليك 80/.test(v), v.slice(-300));
  x=S({officeOn:true,txns:[],floatLoans:[{id:'l1',dir:'take',amount:60,date:'2026-09-02',note:'خدت'}]});v=TX(x.V());t('عليك للعهدة', /عليك للعهدة 60/.test(v), v.slice(-300));
}
{ // ---- زراير الحفظ والإلغاء
  const x=mk({vehicles:[{id:'v1',name:'سكوتر',maint:{oil:800,gear:3000,filter:'oil',warn:100},logs:[]}],certs:[{id:'c1',name:'شهادة أ',type:'cert',amount:5000,monthly:50,start:'2026-03-10',end:'2027-03-10',account:'cib',bank:'cib',payments:[]}]});
  const nx=(h,re)=>{const m=h.match(re);if(!m)return '';return TX((h.slice(m.index+m[0].length).match(/^[\s\S]*?<button[\s\S]*?<\/button>/)||[''])[0]);};
  x.run("app.go('wallet');app.setWtab('acc');showAddAcc=true;render()");
  t('«ضيف حساب»: «إلغاء» تحت «احفظ»', nx(x.V(),/id="accadd"[\s\S]*?<\/button>/)==='إلغاء'&&(x.V().match(/toggleAddAcc\(\)/g)||[]).length===1);
  x.run('app.toggleAddAcc()');t('و«إلغاء» بتقفل', x.run('showAddAcc')===false);
  x.run("app.setWtab('veh');vehRename='v1';render()");t('اسم المركبة', nx(x.V(),/onclick="app\.saveVehName\('v1'\)">[\s\S]*?<\/button>/)==='إلغاء');
  x.run('vehRename=null;mCfgOpen=true;render()');t('«كل كام كيلو»', nx(x.V(),/onclick="app\.mCfgSave\('v1'\)">[\s\S]*?<\/button>/)==='إلغاء', nx(x.V(),/onclick="app\.mCfgSave\('v1'\)">[\s\S]*?<\/button>/));
  x.run("app.go('assets');app.setAtab('certs');app.startCertEdit('c1')");let h=x.V();t('تعديل الشهادة: «إلغاء» مرة واحدة وتحت «احفظ»', (h.match(/cancelCertEdit\(\)/g)||[]).length===1&&nx(h,/onclick="app\.saveCertEdit[^>]*>[\s\S]*?<\/button>/)==='إلغاء', nx(h,/onclick="app\.saveCertEdit[^>]*>[\s\S]*?<\/button>/));
  x.run("app.openSet('accs');app.openAccCfg('cib')");t('إعدادات الحساب: «احفظ» موجود', x.V().indexOf('id="accsavecib"')>-1);
  x.run("feeEd={acc:'cib',id:'',name:'',amount:'',every:'1',next:'2026-10-01'};render()");h=x.V();
  t('فورم الرسوم مفتوح: «احفظ» واحد بس', h.indexOf('id="accsavecib"')<0&&(h.match(/class="btn"[^>]*>احفظ</g)||[]).length===1, (h.match(/class="btn"[^>]*>احفظ</g)||[]).length);
  x.run("feeEd=null;render()");t('ولما يتقفل يرجع', x.V().indexOf('id="accsavecib"')>-1);
}
{ // ---- «اقفل» في باقي الصفوف، والمبلغ بالدولار في السحب المتكرر
  const s=seed({monthMode:'cal',txns:[EX('w1','2026-09-10',150,{refundSince:'2026-09-12',note:'جزمة'}),EX('d2','2026-09-11',500,{account:'card',cat:'subs',usd:9})],
    subs:[sub({id:'s4',name:'راديو',amount:9,cur:'USD',next:'2026-10-10',account:'card',payments:[{t:'d1',d:'2026-09-10',paid:500},{t:'d2',d:'2026-09-11',paid:500,dup:true}]})],
    closings:[{id:'cl1',from:'2026-08-01',to:'2026-08-31',on:'2026-08-31',own:80,result:-80,mode:'carry'}],lastClose:'2026-08-31',officeOn:true});
  s.accounts.find(a=>a.id==='cib').fees=[{id:'fe1',name:'رسوم الحساب',amount:0,cycle:'m',next:'2026-09-14'}];
  const x=boot(s,NOW), al=bk=>{x.run(`if(book!=='${bk}')app.setBook('${bk}');if(tab!=='home')app.go('home');alertsOpen=true;render()`);return rows(x.V());};
  const op=(n,bk,re,b,act)=>{x.run(act);let r=R(al(bk),re);const c=r.b.filter(z=>z==='اقفل').length;x.run(act);r=R(al(bk),re);t(`«${b}» في ${n}: «اقفل» وهو مفتوح بس`, c===1&&r.b.indexOf(b)>-1&&r.b.indexOf('اقفل')<0, JSON.stringify([c,r]));};
  al('me');op('المرتجع المستني','me',/جزمة/,'رجع',"app.startRefundBack('w1')");op('مصروف الحساب','me',/رسوم الحساب/,'سجّل',"app.feeAskOpen('cib|fe1')");
  const d=R(al('me'),/سحب متكرر/);t('السحب المتكرر بالدولار: المبلغ أول السطر', /^\$9 · /.test(d.s)&&d.side==='', JSON.stringify(d));
  const o=R(al('office'),/العهدة عليها ليك/);t('التقفيل القديم: المبلغ أول السطر وزرارين', /^80 جنيه · من التقفيل/.test(o.s)&&o.side===''&&o.b.join()==='وصل,خدتها', JSON.stringify(o));
  op('التقفيل القديم','office',/العهدة عليها ليك/,'وصل',"app.clOpen('got','cl1')");op('التقفيل القديم','office',/العهدة عليها ليك/,'خدتها',"app.clOpen('cl','cl1')");
}
{ // ---- «حطيتهم» بصندوقين
  const s=seed({monthMode:'cal'});s.accounts.push({id:'inv',name:'محفظة أسهم',opening:0,scope:'me',atype:'invest',balOn:'2026-09-01'},...['f1','f2'].map(i=>({id:i,name:'صندوق '+i,opening:1000,scope:'me',atype:'save',inv:'inv',rate:20,every:'day',balOn:'2026-09-01'})));
  const x=boot(s,NOW);x.run("D.txns.unshift({id:uid(),book:'me',date:today(),kind:'transfer',amount:700,account:'cib',to:'inv',note:''});sortTxns();save();app.go('home');alertsOpen=true;render()");
  const g=()=>R(rows(x.V()),/لسه برا الصندوق/).b.join();const a=g();x.run("app.invPut('inv')");const b=g();x.run("app.invPut('inv')");t('«حطيتهم»: «اقفل» والسؤال مفتوح', a==='حطيتهم,سيبهم'&&b==='اقفل,سيبهم'&&g()===a, [a,b,g()].join(' | '));
}
{ // ---- دفتر المكتب: عهدة مع حد (وعليه)، والرسوم
  const go=(sp,o)=>{const s=seed(Object.assign({monthMode:'cal',officeOn:true,holders:[{id:'hd1',who:'سامر'}],txns:[{id:'h1',book:'office',kind:'transfer',amount:100,account:'ocash',to:'hd1',date:'2026-09-02'},{id:'e1',book:'office',kind:'expense',amount:sp,account:'hd1',date:'2026-09-03',item:'ورق',ocat:'c2'}]},o));
    s.accounts.forEach(a=>a.openingOffice=0);const x=boot(s,NOW);x.run("app.openSet('daftar')");return TX(x.V());};
  let v=go(40);t('العهدة اللي مع حد', /تصفّي الرصيد .*مع سامر 60/.test(v), v.slice(-260));
  v=go(150);t('صرف أكتر من اللي معاه: «المكتب عليه لسامر 50»', /المكتب عليه لسامر 50/.test(v)&&!/مع سامر/.test(v), v.slice(-260));
  v=go(100,{ofees:[{id:'of1',type:'fee',amount:12,date:'2026-09-03'}]});t('الرسوم', /رسوم المكتب ليك 12/.test(v), v.slice(-260));
}
{ // ---- مصروف الحساب اتمسح (تراجع، أو جهاز تاني) وفورمه مفتوح: الحساب مايفضلش من غير «احفظ»
  const x=mk({});x.run("app.openSet('accs');app.openAccCfg('cib');app.feeEdOpen('cib');Object.assign(feeEd,{name:'رسوم',next:'2026-10-01'});app.feeEdSave()");
  const id=x.run("D.accounts.find(a=>a.id==='cib').fees[0].id");x.run(`app.feeEdOpen('cib','${id}')`);t('بتعدّل المصروف: «احفظ» بتاع الحساب مستخبي', x.V().indexOf('id="accsavecib"')<0&&x.V().indexOf('id="feeedsave"')>-1);
  x.run("D.accounts.find(a=>a.id==='cib').fees=[];render()");t('اتمسح: «احفظ» رجع', x.V().indexOf('id="accsavecib"')>-1&&x.run('feeEd===null')===true);x.run('app.feeEdSave()');t('والحفظ مابيعملش حاجة', x.run("D.accounts.find(a=>a.id==='cib').fees.length")===0);
}
done();
