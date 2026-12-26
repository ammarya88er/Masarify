// «احفظ» المقفول بيقول أنهي سؤال لسه مفتوح في كل فورم وكل خطوة، و«كان ممكن توفر» مابيقارنش أحجام مختلفة بنفس الاسم،
// و«زيادة تحصيل» جوه صف تحصيلها في السجل
const W=require('./world'), {X,SH,FORM,J,E,base,bag,t,done}=W, {boot,seed}=W.H;
{ // ---- بعد كل دوسة في كل شكل: أي سؤال مفتوح له اسم، والقفل بيقول ناقص إيه
  const x=X(), B=bag(), start=x.raw(), FN={E:['entry','entryOk()'],O:['office','oOk()'],R:['scan','scanSaveOk()']};let n=0,open=0;
  ['E','O','R'].forEach(g=>Object.keys(SH[g]).forEach(k=>{x.put(start);x.run(FORM[g][3]);const [f,ok]=FN[g], P=FORM[g][0](SH[g][k]).split(/;(?=app\.|scan)/);
    /* مرة من الأول، ومرة والمبلغ مكتوب من بدري، ومرة من غير ما نجاوب على أسئلة «لأ / أيوه» */
    [0,1,2].forEach(m=>{if(g!=='R'&&m)x.run(FORM[g][3]);
      P.forEach((s,i)=>{if(m===2&&/setHasFee|setExtra\(false|oHasFee|oSetExtra\(false|setSvFee|scanExtra\(false|scanYn/.test(s))return;
        x.run(s);if(m&&!i)x.run(g==='E'?"app.dset('amount','55')":g==='O'?"app.oSet('amount','55')":'');x.run('render()');n++;
        const r=x.J(`[ynLast,ynQ.length,ynQ.join('،'),${ok},saveWhy('${f}')]`);
        if(r[0]!==r[1])B.add('سؤال مفتوح من غير اسم ('+r[2]+')',k+' '+s.slice(0,40));if(r[0])open++;
        const amt=g==='R'||+x.run(g==='E'?'draft.amount||0':'draftO.amount||0')>0;
        if(r[0]&&amt&&g!=='R'&&!r[4])B.add('مقفول من غير سبب ('+r[2]+')',k+' '+s.slice(0,40));
        if(r[0]&&r[4]&&r[4].indexOf('فاضل: ')===0)r[2].split('،').forEach(q=>{if(r[4].indexOf(q.trim())<0)B.add('السؤال مش في السطر: '+q,k+' '+r[4]);});
        if(/جاوب على كل/.test(x.V()))B.add('الجملة القديمة لسه موجودة',k);});});}));
  t('كل شكل وكل خطوة ('+n+' خطوة، '+open+' فيها سؤال مفتوح)', !B.n&&n>900&&open>200, B.txt());
}
{ // والسطر بيتغيّر وانت بتكتب من غير رسم
  const x=X();x.run(FORM.E[3]+"app.setKind('expense');app.setAccount('cib');app.setCat('home');render()");
  t('قبل المبلغ: مفيش سطر', /id="xmiss-entry"><\/div>/.test(x.V()));x.run("app.dset('amount','70')");const w=x.doc.getElementById('xmiss-entry');
  t('كتبت المبلغ: بيقول السؤالين', /فاضل: .*رسوم.*فيها حاجة تانية؟/.test(w.innerHTML||w.textContent), (w.innerHTML||w.textContent)+'|');
  x.run("app.setHasFee(false)");t('جاوبت واحد: التاني بس', !/رسوم/.test(x.why())&&/فيها حاجة تانية؟/.test(x.why()), x.why());x.run("app.setExtra(false)");t('جاوبت الاتنين: مفتوح ومفيش سطر', x.pay('saveEntry')===''&&!x.why(), x.why());
}
{ // ---- «كان ممكن توفر»: نفس الاسم بأحجام مختلفة
  const T=(id,place,amount,name,o)=>Object.assign({id,book:'me',kind:'expense',amount,cat:'grocery',account:'cash',date:'2026-09-0'+id,place,merchant:place,items:[{name:name||'جبنة',amount,cat:'grocery'}]},o);
  const C=(txns,p,name)=>{const x=boot(seed({txns}));return JSON.parse(x.run(`JSON.stringify(itemCheaper('${name||'جبنة'}',${p||60},1,'ألف',null,'grocery'))`));};
  t('محلين وسعر واحد في كل محل: بيقارن', (C([T(1,'ألف',60),T(2,'باء',50)])||{}).price===50);
  t('نفس المحل باع بنفس الاسم بـ50 وبـ90: أحجام، مابيقارنش', C([T(1,'ألف',60),T(2,'باء',50),T(3,'باء',90)])===null);
  t('والفرق ده في المحل اللي بتشتري منه دلوقتي', C([T(1,'ألف',30),T(2,'باء',50)])===null);
  t('لحد التلت: زيادة سعر عادية وبيقارن', (C([T(2,'باء',45),T(3,'باء',60)])||{}).price===45);
  t('أكتر من التلت بشوية: لأ', C([T(2,'باء',45),T(3,'باء',61)])===null);
  t('الحجم مكتوب في الاسم: بيقارن عادي', (C([T(1,'ألف',60,'جبنة 500 جرام'),T(2,'باء',50,'جبنة 500 جرام'),T(3,'باء',90,'جبنة 500 جرام')],60,'جبنة 500 جرام')||{}).price===50);
}
{ // ---- «زيادة تحصيل»
  const EV=E, TX=h=>h.replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  const mk=o=>{const x=boot(seed(Object.assign({owed:[{id:'o1',who:'زيزو',amount:100,date:'2026-09-20',note:'غدا'},{id:'o2',who:'زيزو',amount:50,date:'2026-09-21',note:'تاكسي'}]},o||{})));x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
    x.log=()=>{x.run("app.setBook('me');app.go('log')");return TX(x.run('logList()'));};x.R=()=>x.J("opRows(D.txns).map(r=>[r.t.id,r.coll?r.coll.length:0,(r.ex||[]).length])");return x;};
  const G=(x,v)=>x.run(`app.go('home');alertsOpen=true;app.startOwedGet('g_زيزو');owedAcct='cash';owedGot='${v}';app.confirmOwedGet('g_زيزو')`);
  const x=mk(), b0=x.B('me','cash');G(x,170);
  t('خد 170 وليه 150', x.B('me','cash')===b0+170&&x.J("D.txns.filter(z=>z.icat==='diff').map(z=>[z.amount,z.exOf.length])").join()==='20,2', x.B('me','cash'));
  t('صف واحد: حاجتين، ومنهم 20 زيادة، بالـ170', x.R().length===1&&x.R()[0].slice(1).join()==='2,1'&&/تحصيل من زيزو حاجتين .*منهم 20 زيادة \+?170/.test(x.log()), x.log().slice(0,300));
  t('مجموع «دخل» في السجل زي ما هو: الزيادة بس', /دخل 20 /.test(x.log())||/دخل \+?20\b/.test(x.log()), x.log().slice(0,120));
  x.run("app.toggleColl(opRows(D.txns)[0].key)");t('لما يتفتح: التلات سطور', (x.run('logList()').match(/id="tx-/g)||[]).length===3);
  const L=x.J("D.txns.map(z=>[z.id,z.icat||'',z.amount])"), ex=L.find(z=>z[1]==='diff')[0], cs=L.filter(z=>z[1]!=='diff').map(z=>z[0]), raw=x.run('JSON.stringify(D.txns)');
  x.run(`app.delTxn(${EV},'${ex}')`);t('مسحت الزيادة: التحصيل زي ما هو', x.B('me','cash')===b0+150&&x.R().length===1&&x.R()[0].slice(1).join()==='2,0');
  x.run('app.undoLast()');t('التراجع بيرجّعها جوه الصف', x.run('JSON.stringify(D.txns)')===raw&&x.R()[0].slice(1).join()==='2,1');
  x.run(`app.delTxn(${EV},'${cs[0]}')`);t('مسحت واحد: الزيادة مع اللي فاضل', x.R().length===1&&x.R()[0].slice(1).join()==='1,1'&&/منهم 20 زيادة/.test(x.log()), JSON.stringify(x.R()));
  x.run(`app.delTxn(${EV},'${cs[1]}')`);t('مسحتهم كلهم: الزيادة لوحدها في صفها', JSON.stringify(x.R())===JSON.stringify([[ex,0,0]])&&/زيادة/.test(x.log()), JSON.stringify(x.R())+x.log().slice(0,200));
  /* الفلاتر: السطر الأساسي مش ظاهر = الزيادة لوحدها */
  const y=mk();G(y,170);y.run("app.go('log');app.setF('dir','in')");const h=TX(y.run('logList()'));t('فلتر «داخل»: الزيادة ظاهرة وماضاعتش', /زيادة/.test(h)&&/20/.test(h), h.slice(0,200));
  y.run("app.setF('dir','');app.setF('acct','cib')");t('فلتر حساب تاني: مفيش', !/زيادة/.test(TX(y.run('logList()'))));y.run("app.setF('acct','cash')");t('فلتر حسابها: جوه الصف', /منهم 20 زيادة/.test(TX(y.run('logList()'))));
  y.run("app.setF('acct','');app.setF('month','2026-08')");t('شهر تاني: مفيش', !/زيادة/.test(TX(y.run('logList()'))));
  /* القديمة من غير ربط: العملية اللي قبلها على طول من نفس الشخص، والترتيب محفوظ */
  const T=(id,q,o)=>Object.assign({id,book:'me',kind:'expense',amount:-100,cat:'lentcat',account:'cash',date:'2026-09-24',note:'تحصيل من زيزو — غدا',_q:q},o), X2=(q,o)=>T('ex',q,Object.assign({kind:'income',amount:20,icat:'diff',cat:undefined,note:'زيادة تحصيل من زيزو'},o));
  const old=(L)=>{const z=mk({owed:[{id:'o1',who:'زيزو',amount:100,got:true,gotAmount:100,gotTxns:['c'],date:'2026-09-20'}],txns:L});return z.R();};
  t('قديمة: دخلت صف التحصيل اللي قبلها', JSON.stringify(old([X2(6),T('c',5)]))==='[["c",1,1]]', JSON.stringify(old([X2(6),T('c',5)])));
  t('اتسجلت بعدها بيوم: لوحدها', old([X2(6,{date:'2026-09-25'}),T('c',5)]).length===2);
  t('بينهم عملية تانية: لوحدها، وفي مكانها', old([X2(7),T('m',6,{amount:10,note:'x',cat:'home'}),T('c',5)]).map(r=>r[0]).join()==='ex,m,c', JSON.stringify(old([X2(7),T('m',6,{amount:10,note:'x',cat:'home'}),T('c',5)])));
  t('شخص تاني: لوحدها', old([X2(6,{note:'زيادة من ميمي'}),T('c',5)]).length===2);
}
{ // الزيادة نزلت على حساب تاني: الصف بيقول الحسابين
  const x=boot(seed({owed:[{id:'o1',who:'زيزو',amount:100,date:'2026-09-20',note:'غدا'}]}));x.run("app.setBook('me');app.go('home');alertsOpen=true;app.startOwedGet('g_زيزو');owedAcct='cash';owedGot='120';app.confirmOwedGet('g_زيزو');D.txns.find(z=>z.exOf).account='cib';save();app.go('log')");
  const n=x.run("D.accounts.find(a=>a.id==='cib').name"), h=x.run('logList()').replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]+>/g,'');t('اسم الحساب التاني في الصف', h.split('منهم')[0].indexOf(n)>-1, n+' | '+h.slice(0,200));
}
done();
