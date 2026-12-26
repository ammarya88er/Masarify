// «كرّر» في السجل: نفس العملية بتاريخ النهارده، ونتيجتها زي ما تكون كتبتها تاني بإيدك بالظبط؛ وفتحها لوحده مابيغيّرش حاجة،
// واللي كنت بتكتبه مابيضيعش
const {X,SH,J,E,DAY,base,diff,bag,t,done}=require('./world');
const TODAY='2026-12-16';
const V=(x,id)=>{x.run(`app.setBook((D.txns.find(z=>z.id==='${id}')||{}).book||'me');app.go('log');openTxn='${id}';render()`);return x.V();}, has=(x,id)=>V(x,id).indexOf(`app.rptTxn(event,'${id}')`)>-1;
const rpt=(x,id)=>x.run(`app.go('log');app.rptTxn(${E},'${id}')`);
{ // ---- كل شكل في الدفترين
  const x=X(), B=bag(), start=x.raw();let n=0;
  ['E','O'].forEach(g=>Object.keys(SH[g]).forEach(k=>{
    const S=SH[g][k];x.put(start);const w=x.add(g,k);if(w){B.add('مااتسجلتش: '+w,k);return;}const id=x.last, one=x.raw(), pay=['pay','loan','oflt','ofltb'].indexOf(k)>-1;
    if(!id){B.add('مفيش سطر أساسي',k);return;}
    if(has(x,id)===pay){B.add(pay?'سداد الكارت أو السلفة أو استلام العهدة فيه «كرّر»':'مفيش «كرّر»',k);return;}if(pay)return;
    rpt(x,id);if(x.raw()!==one)B.add('الفتح لوحده غيّر البيانات',k);
    if(x.run(g==='E'?'draft.date':'draftO.date')!==TODAY||x.run('tab')!=='add')B.add('التاريخ مش النهارده',k);
    if(x.run('editOp?1:0'))B.add('اتفتحت كتعديل',k);
    let left='';if(S.v&&!S.acc)left=x.run("app.setAccount('cash');app.setHasFee(false);''");if(S.fuel)x.run("app.setFuelType('92');app.dset('liters','4');app.dset('odo','1200')");
    const s=x.save(g==='E'?'saveEntry':'oSave');if(s){B.add('الحفظ: '+s,k);return;}
    const got=x.dig(), h=x.sane();h.forEach(z=>B.add(z,k));n++;
    x.put(one);const P=Object.assign({},S,{date:TODAY,v:undefined},S.v&&!S.acc?{acc:'cash'}:{});const w2=x.add(g,P);if(w2){B.add('باليد: '+w2,k);return;}
    const d=diff(got,x.dig());if(d.length)B.add('غير اللي بيتكتب باليد: '+d.slice(0,2).join(' ؛ '),k);
  }));
  t('كل شكل في الدفترين: «كرّر» = كتابتها تاني ('+n+')', !B.n&&n>28, B.txt()+' '+n);
}
{ // ---- مالوش «كرّر»: الفواتير والسطور اللي جوه عملية تانية والمرتجع والتحصيل
  const x=X(), B=[];
  Object.keys(SH.R).forEach(k=>{x.put(J(base()));x.add('R',k);x.J("D.txns.map(z=>[z.id,z.items?1:0,z.kind,z.book||'me',z.cat||''])").filter(z=>['sal0','fl0','fl1'].indexOf(z[0])<0).forEach(z=>{if(has(x,z[0]))B.push(k+' '+z.join());});});
  t('سطور الفواتير: مفيش «كرّر»', !B.length, B.join(' ؛ '));
  x.put(J(base()));x.add('E','part');t('«باقي الدفع»: مفيش', !has(x,x.run("D.txns.find(z=>z.partOf).id"))&&has(x,x.last));
  x.put(J(base()));x.add('E','bankfee');const f=x.J("D.txns.filter(z=>z.cat==='fees').map(z=>z.id)");t('سطر الرسوم: مفيش', f.length===1&&!has(x,f[0]));
  x.put(J(base()));x.add('E','cash');const id=x.last;x.run(`(z=>{app.toggleRefundWait(${E},z)})('${id}')`);
  x.run(`D.txns.unshift({id:'rf',book:'me',kind:'expense',amount:-50,cat:'grocery',account:'cash',date:today(),refundOf:'${id}',note:'مرتجع'});sortTxns();save()`);t('المرتجع: مفيش', !has(x,'rf'));
}
{ // ---- الفاوتشر واللترات والعداد مابيتكرروش
  const x=X();x.add('E','vch');rpt(x,x.last);t('«دفعت بفاوتشر» فاضي', x.J('dVchs().length')===0&&x.run('draft.amount')==='800');
  x.put(J(base()));x.add('E','fuel');rpt(x,x.last);t('البنزين: النوع واللترات والعداد فاضيين، ولازم تختار النوع', !x.run("draft.fuelType||draft.liters||draft.odo||''")&&x.pay('saveEntry')==='-', x.run("JSON.stringify(draft)"));
}
{ // ---- قديمة من غير خانات محفوظة
  const s=base();s.txns.push({id:'old',book:'me',kind:'expense',amount:120,cat:'home',account:'cash',date:'2026-12-10',note:'مفتاح',place:'محل',_q:6},{id:'olo',book:'office',kind:'expense',amount:50,item:'ورق',ocat:'c1',account:'ocash',date:'2026-12-10',_q:7});
  const x=X({s});const b=x.raw();t('قديمة: ليها «كرّر»', has(x,'old'));rpt(x,'old');
  t('فتحتها: البيانات زي ما هي، والخانات مليانة', x.raw()===b&&x.run("draft.amount+draft.note+draft.place+draft.cat")==='120مفتاحمحلhome', x.run("JSON.stringify(draft)"));
  t('والحفظ', x.save('saveEntry')===''&&x.J("D.txns.filter(z=>z.note==='مفتاح').map(z=>z.date)").sort().join()==='2026-12-10,'+TODAY);
}
{ // ---- اللي كنت بتكتبه
  const x=X();x.add('E','cash');const id=x.last;x.add('O','oc');const oid=x.last;
  x.run("app.setBook('me');app.go('add');app.setKind('expense');app.dset('amount','77');app.dset('note','نصها');");rpt(x,id);
  t('عملية نصها مكتوب: «كرّر» بيفتح التانية', x.run('draft.amount')==='300');
  t('حفظتها: النص رجع', x.save('saveEntry')===''&&x.run('draft.amount+draft.note')==='77نصها', x.run('draft.amount+draft.note'));
  rpt(x,id);x.run("app.go('log')");x.run("app.go('add')");t('سبتها من غير ما تغير حاجة: راحت، والنص رجع', x.run('draft.amount+draft.note')==='77نصها', x.run('draft.amount'));
  rpt(x,id);x.run("app.dset('amount','305')");x.run("app.go('log');app.go('add')");t('غيّرت فيها: بتستناك', x.run('draft.amount')==='305');
  x.msg();rpt(x,id);t('ونصين مكتوبين: مابيمسحش حاجة وبيقول', x.run('draft.amount')==='305'&&/كنت بتكتب عملية/.test(x.msg()));
  x.run("app.clearEntry()");t('«إلغاء»: النص الأول رجع', x.run('draft.amount')==='77', x.run('draft.amount'));
  x.run("app.setBook('office');app.go('add');app.oSet('item','حبر');app.oSet('amount','9')");x.msg();rpt(x,oid);
  t('المكتب: نص مكتوب مابيتمسحش', x.run('draftO.amount')==='9'&&/كنت بتكتب عملية/.test(x.msg()));
  x.run("app.clearEntry()");rpt(x,oid);t('ومن غيره بيفتح', x.run('draftO.amount+draftO.item')==='300ورق');x.run("app.setBook('me')");x.run("app.setBook('office');app.go('add')");
  t('وسبته من غير تغيير: الفورم فاضي', !x.run('draftO.amount'));
}
{ // ---- من تعديل مفتوح، وفي فترة متقفلة
  const x=X();x.add('E','cash');const a=x.last;x.add('E','bank');const b=x.last, raw=x.J('D.txns');
  x.edit(a);x.run("app.dset('amount','999')");rpt(x,b);t('تعديل مفتوح: بيتقفل من غير حفظ', !x.run('editOp||""')&&x.run('draft.amount')==='150'&&J(x.J('D.txns'))===J(raw));
  const y=X();y.add('O','oc');const o=y.last;y.run(`app.setBook('office');app.go('close');app.setCloseTo('${TODAY}');app.setCloseMode('carry');app.closePeriod()`);
  t('جوه فترة متقفلة: فيه «كرّر» ومفيش «عدّل»', y.J('D.closings.length')===1&&has(y,o)&&V(y,o).indexOf(`app.startTxnEdit(event,'${o}')`)<0, y.J('D.closings.length'));
  const c=y.J('D.closings');rpt(y,o);const r=y.save('oSave');t('والتقفيل القديم زي ما هو', r===''&&J(y.J('D.closings'))===J(c)&&y.J("D.txns.filter(z=>z.item==='ورق').length")===2, r);
}
{ // ---- عنوان الزراير جنب بعض بنفس الشكل
  const x=X();x.add('E','card');const h=V(x,x.last);t('«عدّل / قسّط / كرّر / امسح»', ['عدّل','قسّط','كرّر','امسح'].every(k=>h.indexOf('>'+k+'<')>-1)&&!/>[^<]*قسّطها</.test(h));
}
{ // «كرّر» مااتغيرش فيه حاجة والموبايل قفل البرنامج: مابيرجعش، واللي كان مستني وراه بيرجع مكانه
  const H=require('./harness'), again=x=>{const o={};Object.keys(x.store).forEach(k=>o[k]=x.store[k]);H.boot.raw=o;return H.boot(null,Date.UTC(2026,11,16,12));};
  const x=X();x.add('E','cash');const id=x.last;rpt(x,id);x.run('render()');let y=again(x);
  t('قفل وفتح: الفورم فاضي ومن غير «رجّعنالك»', y.run('draft.amount')===''&&!/رجّعنالك/.test(y.run("app.go('add');document.getElementById('view').innerHTML")), y.run('draft.amount'));
  x.run("app.dset('amount','305');render()");y=again(x);t('غيّر المبلغ: بيرجع', y.run('draft.amount')==='305', y.run('draft.amount'));
  const z=X();z.add('E','cash');const i2=z.last;z.run("app.setBook('me');app.go('add');app.setKind('expense');app.dset('amount','77');app.dset('note','نصها');render()");rpt(z,i2);z.run('render()');y=again(z);
  t('كان كاتب 77 قبله: هي اللي بترجع', y.run('draft.amount')==='77'&&y.run('draftHold')===null, y.run('draft.amount'));
  /* مكانين مليانين: «حوّل» مابتمسحش التالت */
  z.run("app.dset('amount','305');render()");z.run('app.donGo()');t('عمليتين مكتوب نصهم: «اتبرعت» بترجّعه للي بيكتبها', z.run('draft.amount')==='305'&&z.run('draftHold.amount')==='77'&&z.run('tab')==='add', z.run('draft.amount'));
}
{ // تحويل قديم بين حسابين مابقاش ينفع بينهم: الوجهة بتفضى
  const s=base();s.txns.push({id:'w1',book:'me',kind:'transfer',amount:300,account:'wal',to:'cib',date:'2026-12-10',note:'',_q:6});const x=X({s});
  t('الشكل نفسه موجود: المحفظة للبنك ممنوع', !x.run("xferOk('wal','cib')"));rpt(x,'w1');t('الوجهة فاضية والحفظ مقفول بالسبب', x.run('draft.to')===''&&!x.run('entryOk()')&&/لأنهي حساب/.test(x.why()), x.run('draft.to')+' '+x.why());
}
{ // «زيادة تحصيل» مالهاش «كرّر»
  const s=base();s.txns.push({id:'xa',book:'me',kind:'income',amount:20,icat:'diff',account:'cash',date:'2026-12-10',note:'زيادة تحصيل من زيزو',_q:6},{id:'xb',book:'me',kind:'income',amount:20,icat:'diff',account:'cash',date:'2026-12-10',note:'لقيتها',_q:7});const x=X({s});
  t('الزيادة: مفيش، ودخل عادي من نفس النوع: فيه', !has(x,'xa')&&has(x,'xb'));
}
done();
