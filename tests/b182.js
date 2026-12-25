// أي عملية تتعدّل لأي شكل تاني = كأنها اتسجلت كده من الأول، و«تراجع» بيرجّعها، والفتح والحفظ من غير تغيير مايغيّرش حاجة.
// وكمان: ملا الفورم بشكل، وقبل ما يحفظ غيّر رأيه وملاه بشكل تاني = كأنه ملاه بالتاني من الأول.
// 26 شكل في «فلوسي»، و12 في المكتب، و9 فواتير (الأشكال في world.js)، كل شكل لكل شكل.
const {X,SH,FORM,diff,bag,J,t,done}=require('./world');
const NM={E:'«فلوسي»',O:'المكتب',R:'الفواتير'};
for(const g of ['E','O','R']){
  const K=Object.keys(SH[g]), F=FORM[g], x=X(), zero=x.raw(), fresh={}, made={}, no=[], N=K.length*(K.length-1);
  K.forEach(k=>{x.put(zero);const w=x.add(g,k);if(w||!x.last)no.push(k+' '+w);fresh[k]=x.dig();made[k]=[x.raw(),x.last];});
  t(NM[g]+': كل الأشكال اتسجلت ('+K.length+')', !no.length, no.join(' ، '));
  /* كل شكل ليه أرقام مختلفة، وإلا المقارنة مابتقيسش حاجة */
  t(NM[g]+': كل شكل أرقامه غير التاني', new Set(K.map(k=>J(fresh[k]))).size===K.length);
  const S=bag(), B=bag(), M=bag();let n=0,m=0;
  K.forEach(a=>K.forEach(b=>{const tag=b+' بعد '+a;
    x.put(made[a][0]);const f=x.edit(made[a][1]);if(f!==F[2]){S.add('الفورم مافتحش: '+f,a);return;}
    if(a===b){const w=x.save(F[1]), d=diff(x.dig(),fresh[a]);if(w||d.length)S.add(w+d.join(' ؛ '),a);return;}
    const w=x.to(g,b);n++;if(w)B.add(w,tag);
    else{const d=diff(x.dig(),fresh[b]).concat(x.sane());if(d.length)B.add(d.join(' ؛ '),tag);
      x.run('app.undoLast()');const u=diff(x.dig(),fresh[a]);if(u.length)B.add('تراجع: '+u.join(' ؛ '),tag);}
    x.put(zero);x.run(F[3]);x.fill(F[0](SH[g][a]));const v=x.to(g,b), d=v?[v]:diff(x.dig(),fresh[b]);m++;if(d.length)M.add(d.join(' ؛ '),tag);}));
  t(NM[g]+': فتح وحفظ من غير تغيير', !S.n, S.txt());
  t(NM[g]+': التعديل من شكل لشكل، و«تراجع» ('+n+')', !B.n&&n===N, n+' '+B.txt());
  t(NM[g]+': غيّر رأيه قبل الحفظ ('+m+')', !M.n&&m===N, m+' '+M.txt());
}
/* اختار حاجة تحت «فيها حاجة تانية؟» (فاضية أو مليانة) وبعدين غيّر الحساب، والباقي كله مليان: «احفظ» يفتح، أو يقول ليه. مايبقاش مقفول وساكت */
{const x=X(), zero=x.raw(), B=bag();let n=0, ok=0, why=0;
  const W={E:{acc:['','cash','cib','wal','card'],set:a=>`app.setAccount('${a}');`,rest:"app.setCat('grocery');app.dset('amount','500');if(draft.hasFee===undefined)app.setHasFee(false);",
      k:{disc:"app.dset('discAmt','50');",owed:"app.setOwedKind('share');app.owedPerson(0,'name','زيزو');app.owedPerson(0,'amount','100');",part:"app.partAcc('entry','wal');app.partSetAmt('entry','80');",float:"app.dset('floatAmt','60');app.setFloatAcct('ocash');",arr:''},yes:'app.setExtra(true);',tog:'app.xtra',two:'disc'},
    O:{acc:['','ocash','cib','card'],set:a=>`app.oAccount('${a}');`,rest:"app.oSet('item','ورق');app.oCat('c1');app.oSet('amount','500');if(isCreditAcc(draftO.account))app.oCardFrom('later');if(draftO.hasFee===undefined)app.oHasFee(false);",
      k:{tome:"app.oTo('cash');",mine:"app.oMineFrom('cash');app.oMineAll('part');app.oSet('mineAmt','70');",part:"app.partAcc('office','cib');app.partSetAmt('office','80');",paid:"app.oSet('paid','480');app.oDiffTo('cash');",place:"app.oSet('place','محل');"},yes:'app.oSetExtra(true);',tog:'app.oXtra',two:'place'}};
  Object.keys(W).forEach(g=>{const w=W[g], opt={E:'extraOpts()',O:'oExtraOpts()'}[g];
    w.acc.forEach(a=>Object.keys(w.k).forEach(k=>[0,1].forEach(full=>[0,1].forEach(two=>{if(two&&k===w.two)return;w.acc.forEach(b=>{if(!b||b===a)return;
      x.put(zero);x.run(FORM[g][3]);if(a)x.run(w.set(a));x.run(w.yes);if(!x.J(opt+`.some(o=>o[0]==='${k}')`))return;
      x.run(`${w.tog}('${k}');`);if(full)x.run(w.k[k]);if(two&&x.J(opt+`.some(o=>o[0]==='${w.two}')`))x.run(`${w.tog}('${w.two}');`+w.k[w.two]);
      x.run(w.set(b)+w.rest);const r=x.save(FORM[g][1]);n++;if(!r){ok++;x.sane().forEach(z=>B.add(z,g+' '+k));}else if(/^مقفول: *$/.test(r))B.add('مقفول ومابيقولش ليه',[g,k,full?'مليان':'فاضي',two?'ومعاه '+w.two:'',(a||'من غير حساب')+' ← '+b].join(' '));else why++;});}))));});
  if(process.env.WHY)console.log(n,ok,why);
  t('غيّر الحساب بعد «فيها حاجة تانية؟»: يحفظ أو يقول ليه ('+n+')', !B.n, B.txt());t('ومنها اللي حفظ واللي قال', ok>=60&&why>=20, ok+' '+why);}
/* الجزء من الحساب التاني بقى أكبر من المبلغ (قلّل المبلغ بعد ما كتبه): السبب فوق الزرار */
{const x=X(), zero=x.raw(), r={};[['E','part'],['O','op'],['R','rpart']].forEach(([g,k])=>{x.put(zero);x.run(FORM[g][3]);x.fill(FORM[g][0](SH[g][k])+{E:"app.dset('amount','90');",O:"app.oSet('amount','90');",R:"scan.items=[scan.items[0]];scan.items[0].amount=70;"}[g]);r[g]=x.save(FORM[g][1]);});
  const bad=Object.keys(r).filter(g=>r[g]!=='مقفول: «جزء من حساب تاني» لازم يبقى أقل من المبلغ — قلّله');t('الجزء أكبر من المبلغ: بيقول ليه', !bad.length, J(r));}
done();
