// عائد الاستثمار والشهادات: المراجعة بتظبط قيمة الصندوق اليومي نفسها (مش سطر «فرق» ولا سطر شهر)،
// وعائد الشهادات برّه «دخلك» و«جه منين»، و«عائد» بدل «عايد»
const {boot,seed,t,done,r2}=require('./harness');
const NOW=Date.UTC(2026,11,6,9);
const strip=v=>v.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const inv={id:'iv',name:'منصة',atype:'invest',scope:'me',opening:0,revEvery:30,invStart:'2026-10-01'};
const fund={id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'iv',opening:0,saveFreq:'day',saveStart:'2026-10-01',saveRates:[{from:'2026-10-01',rate:20}],saveBooked:'2026-11'};
const base=()=>[{id:'in1',book:'me',kind:'transfer',amount:10000,account:'cib',to:'iv',date:'2026-10-01'},
  {id:'in2',book:'me',kind:'transfer',amount:10000,account:'iv',to:'fd',date:'2026-10-01'},
  {id:'auto:sv:fd:2026-10-31',book:'me',kind:'yield',amount:170,account:'fd',date:'2026-10-31',saveInt:true,note:'عايد صندوق — أكتوبر 2026'},
  {id:'auto:sv:fd:2026-11-30',book:'me',kind:'yield',amount:160,account:'fd',date:'2026-11-30',saveInt:true,note:'عايد صندوق — نوفمبر 2026'}];
const mk=(tx)=>boot(seed({accounts:seed().accounts.concat([inv,fund]),txns:base().concat(tx||[])}),NOW);
// --- المراجعة (صندوق يومي): مفيش سطور بتتعدل، القيمة بقت اللي كتبته، والتراجع بيرجّع كل حاجة
{const x=mk();const B0=x.run("JSON.stringify(balances('me'))");
  const v=x.run("invParts(D.accounts.find(a=>a.id==='iv')).funds[0].v");
  x.run("app.go('assets');app.setAtab('inv');app.invGo('iv','rev');");
  x.run("app.invSet('v_fd','"+Math.round(v-40)+"');app.invSave();");
  const nov=JSON.parse(x.run("JSON.stringify(D.txns.find(t=>t.id==='auto:sv:fd:2026-11-30'))"));
  t('المراجعة: سطر نوفمبر ماتغيرش', nov.amount===160&&!nov.revFix,JSON.stringify(nov));
  t('مفيش سطر «فرق المراجعة» ولا سطر عائد جديد', !x.run("D.txns.some(t=>/فرق المراجعة/.test(t.note||''))")&&x.run("D.txns.filter(t=>t.kind==='yield').length")===2);
  t('قيمة الصندوق بقت الرقم اللي كتبته', x.run("invParts(D.accounts.find(a=>a.id==='iv')).funds[0].v")===Math.round(v-40));
  t('النقطة اتسجلت بيوم المراجعة', x.run("JSON.stringify(D.accounts.find(a=>a.id==='fd').revPts.map(p=>[p.d,p.v]))")===JSON.stringify([['2026-12-06',Math.round(v-40)]]));
  x.run("app.undoLast();");t('التراجع بيرجّع زي ما كان', !(x.run("D.accounts.find(a=>a.id==='fd').revPts")||[]).length&&x.run("JSON.stringify(balances('me'))")===B0
    &&Math.abs(x.run("invParts(D.accounts.find(a=>a.id==='iv')).funds[0].v")-v)<0.005);
}
{// رصيد حساب الاستثمار نفسه: «توزيعات أو فوايد» أو «تظبيط رصيد»
  const x=mk();x.run("app.go('assets');app.setAtab('inv');app.invGo('iv','rev');app.invSet('cash','15');app.invSave();");
  t('فلوس زيادة في الرصيد: «توزيعات أو فوايد»', x.run("D.txns.some(t=>t.kind==='yield'&&t.account==='iv'&&t.amount===15&&t.note==='توزيعات أو فوايد')"));
}
{// صندوق لسه مالوش سطر عائد: المراجعة مابتعملش سطر، والقيمة اللي كتبتها
  const f2=Object.assign({},fund,{saveBooked:undefined,saveStart:'2026-12-01',saveRates:[{from:'2026-12-01',rate:20}]});
  const x=boot(seed({accounts:seed().accounts.concat([inv,f2]),txns:base().slice(0,2)}),NOW);
  x.run("app.go('assets');app.setAtab('inv');app.invGo('iv','rev');app.invSet('v_fd','10030');app.invSave();");
  t('من غير سطر قبله: مفيش سطر «لحد المراجعة»، والقيمة 10,030', !x.run("D.txns.some(t=>t.kind==='yield'&&t.account==='fd')")&&x.run("invParts(D.accounts.find(a=>a.id==='iv')).funds[0].v")===10030);
}
// --- السطور القديمة بتتحول لوحدها، ومرة واحدة بس
{const old=[{id:'rv1',book:'me',kind:'yield',amount:-27,account:'fd',date:'2026-12-05',note:'فرق المراجعة — صندوق'},
    {id:'rv2',book:'me',kind:'yield',amount:9,account:'iv',date:'2026-12-05',note:'فرق المراجعة — توزيعات أو فوايد'}];
  const x=mk(old);
  const B=JSON.parse(x.run("JSON.stringify(balances('me'))"));
  /* قيمة الصندوق النهارده لو السطر القديم فضل زي ما هو (من غير التحويل) */
  const ref=mk([]);ref.run("D.txns.unshift("+JSON.stringify(old[0]).replace('فرق المراجعة — صندوق','x')+");");
  const vRef=ref.run("invParts(D.accounts.find(a=>a.id==='iv')).funds[0].v"), nov=x.run("D.txns.find(t=>t.id==='auto:sv:fd:2026-11-30').amount");
  t('القديم: السطر اتشال ونوفمبر زي ما هو (القيمة جاية من المراجعات)', nov===160&&!x.run("D.txns.some(t=>t.id==='rv1')"),nov);
  t('القديم: قيمة الصندوق النهارده زي ما هي بالظبط', x.run("invParts(D.accounts.find(a=>a.id==='iv')).funds[0].v")===vRef);
  t('القديم: «توزيعات أو فوايد» من غير «فرق المراجعة»', x.run("D.txns.find(t=>t.id==='rv2').note")==='توزيعات أو فوايد');
  t('القديم: «عايد» بقت «عائد»', x.run("D.txns.find(t=>t.id==='auto:sv:fd:2026-10-31').note")==='عائد صندوق — أكتوبر 2026');
  t('رصيد حساب الاستثمار ماتغيرش', B.iv===9,B);
  // نسخة فيها السطر القديم لسه (مزامنة من جهاز تاني) مع نوفمبر المتظبط: مايتضافش تاني
  const st=JSON.parse(x.run("JSON.stringify(D)"));st.txns.push(old[0]);
  const y=boot(st,NOW);
  t('نفس الفرق مايتضافش مرتين', y.run("D.txns.find(t=>t.id==='auto:sv:fd:2026-11-30').amount")===nov&&!y.run("D.txns.some(t=>t.id==='rv1')"));
}
// --- «دخلك» و«جه منين» من غير عائد الشهادات
{const tx=[{id:'s',book:'me',kind:'income',amount:9000,account:'cib',date:'2026-12-01',salary:true,icat:'salary'},
    {id:'c',book:'me',kind:'income',amount:800,account:'cib',date:'2026-12-03',icat:'certint',note:'شهادة — عائد'}];
  const x=boot(seed({txns:tx}),NOW);
  const m=JSON.parse(x.run("JSON.stringify((({earned,byInc})=>({earned,byInc}))(monthStats()))"));
  t('«دخلك» الشهر ده من غير عائد الشهادات', m.earned===9000&&!m.byInc.some(b=>b[0]==='certint'),m);
  t('ملخص الشهر كمان', x.run("periodSummary('2026-12-01','2026-12-31').earned")===9000);
  x.run("app.go('log');");t('عائد الشهادة لسه ظاهر في السجل', x.V().indexOf('شهادة — عائد')>-1);
}
// --- على بياناتك
{let d=null;try{d=require('./backup.json');}catch(e){}
  if(d){
    const x=boot(JSON.parse(JSON.stringify(d)),NOW);
    t('بياناتك: مفيش «فرق المراجعة» على صندوق', !x.run("D.txns.some(t=>t.kind==='yield'&&/^فرق المراجعة/.test(t.note||'')&&isSave(D.accounts.find(a=>a.id===t.account)))"));
    t('بياناتك: مفيش «عايد» في أي سطر', !x.run("D.txns.some(t=>/عايد/.test(t.note||''))"));
    /* المرجع: نفس البيانات والسطر القديم متسمّي بحاجة تانية عشان التحويل مايلمسوش */
    const R=JSON.parse(JSON.stringify(d));R.txns.forEach(t=>{if(t.kind==='yield'&&/^فرق المراجعة — /.test(t.note||'')&&(R.accounts.find(a=>a.id===t.account)||{}).atype==='save')t.note='x';});
    const ref=boot(R,NOW), V=o=>o.run("JSON.stringify(D.accounts.filter(a=>a.atype==='invest').map(a=>invParts(a).total))");
    t('بياناتك: قيمة الاستثمار النهارده زي ما هي بالظبط', V(x)===V(ref),V(x)+' '+V(ref));
    t('بياناتك: باقي الأرصدة زي ما هي', x.run("JSON.stringify(Object.entries(balances('me')).filter(e=>!isStash(D.accounts.find(a=>a.id===e[0]))))")===ref.run("JSON.stringify(Object.entries(balances('me')).filter(e=>!isStash(D.accounts.find(a=>a.id===e[0]))))"));
  }
}
// --- المزامنة: نسخة قديمة رجّعت سطر «فرق المراجعة» على الصندوق اليومي: بيتشال تاني والقيمة زي ما هي
{const old=[{id:'rv1',book:'me',kind:'yield',amount:-27,account:'fd',date:'2026-12-05',note:'فرق المراجعة — صندوق'}];
  const x=mk(old);const vNew=x.run("invParts(D.accounts.find(a=>a.id==='iv')).funds[0].v");
  const st=JSON.parse(x.run("JSON.stringify(D)"));st.txns.find(t=>t.id==='auto:sv:fd:2026-11-30').amount=150;st.txns.push(old[0]);
  const y=boot(st,NOW);
  t('المزامنة: السطر القديم اتشال تاني والقيمة زي ما هي', !y.run("D.txns.some(t=>t.id==='rv1')")&&y.run("invParts(D.accounts.find(a=>a.id==='iv')).funds[0].v")===vNew);
}
// --- السجل: العائد تحت «داخل» برقم لوحده، وعائد الشهادات برّه «دخل»
{const tx=[{id:'s',book:'me',kind:'income',amount:9000,account:'cib',date:'2026-12-01',salary:true,icat:'salary'},
    {id:'c',book:'me',kind:'income',amount:800,account:'cib',date:'2026-12-01',icat:'certint',note:'شهادة — عائد'}];
  const x=mk(tx);x.run("app.go('log');fDir='in';fMonth='';render();");const v=strip(x.V());
  t('«داخل»: دخل 9,000 من غير عائد الشهادات', /دخل 9,000(?!\.)/.test(v)&&v.indexOf('دخل 9,800')<0,v.slice(0,400));
  /* العائد بالحساب: 10,000 بتكسب من 3 أكتوبر (بعد يومين) لحد 5 ديسمبر = 64 يوم بـ20% في السنة:
     10,000 × 0.2 ÷ 365 × 64 = 350.68 → 351؛ والسطور المتخزنة (170 و160) مستخبية جواه */
  t('«داخل»: سطر واحد للصندوق ورقمه لوحده', v.indexOf('عائد صندوق — نوفمبر')<0&&/عائد صندوق من 1 أكتوبر لحد النهارده · بيزيد كل يوم \+351/.test(v)&&/وعائد أصولك 1,151/.test(v),v.slice(0,500));
  t('رأس اليوم: «عائد» جنب «دخل»', /دخل 9,000 · عائد 800/.test(v));
  x.run("fDir='out';render();");t('«خارج»: العائد الموجب مش ظاهر', strip(x.V()).indexOf('عائد صندوق')<0);
}
done();
