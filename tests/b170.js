// الفحص الأعمق، غلطات «فلوسي» والمكتب: خانات بتتنقل غلط لسطر الرسوم، دين بيرجع لمصروف اتمسح، حساب بيفضل بعد تغيير النوع، ومبلغ أو تصنيف بيضيع
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}', D0='2026-09-24', cp=o=>JSON.parse(JSON.stringify(o));
function mk(o){const x=boot(seed(Object.assign({cats:[{id:'gro',label:'بقالة'},{id:'dev',label:'أجهزة'},{id:'other',label:'حاجات تانية'},{id:'fees',label:'عمولات ورسوم'}]},o)),NOW);
  x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.run("D.txns.unshift({id:'m1',book:'me',kind:'settle',dir:'in',amount:5000,account:'cash',date:'2026-09-01',note:'رصيد'},{id:'m2',book:'me',kind:'settle',dir:'in',amount:5000,account:'cib',date:'2026-09-01',note:'رصيد'});save();render();");
  x.save=(js)=>{const was=x.J('D.txns.map(t=>t.id)');x.run(js+";app['saveEntry']()");return x.J('D.txns').filter(t=>!was.includes(t.id));};
  x.exp=o=>x.save(`app.setBook('me');app.go('add');app.setKind('expense');Object.assign(draft,${JSON.stringify(Object.assign({account:'cib',cat:'gro',amount:'300',note:'حاجة',date:D0,hasFee:false,extra:false},o))});draft.catPicked=true;render()`);
  x.edit=id=>x.run(`app.setBook('me');app.go('log');app.startTxnEdit(${E},'${id}')`);
  x.toCash=()=>x.run(`app.setKind('transfer');app.setAccount('cib');app.setTo('cash');app.dset('swap',false);app.dset('amount','500');app.setSvFee(true);app.dset('feeAmt','5');app['saveEntry']()`);
  x.del=id=>x.run(`app.delTxn(${E},'${id}')`);
  return x;}
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,400),false);}};
const main=L=>L.find(q=>q.kind==='expense'&&q.cat!=='fees'), fee=x=>x.J("D.txns.find(t=>t.cat==='fees')");

block('الرسوم والفاوتشرات', ()=>{
  const V=[{id:'v1',code:'111',amount:100,left:100,exp:'2027-01-01'},{id:'v2',code:'222',amount:50,left:50,exp:'2027-01-01'}];
  const x=mk({vouchers:V});const L=x.exp({hasFee:true,feeAmt:'2',vouchers:[]});const m=main(L);
  t('المصروف اتسجل بالرسوم', !!m&&fee(x).amount===2, JSON.stringify(L));
  /* فاوتشرين على السطر، زي ما الحفظ بيكتبهم */
  x.run(`Object.assign(D.txns.find(t=>t.id==='${m.id}'),{vouchers:${JSON.stringify(V)}});save()`);
  x.edit(m.id);x.toCash();const f=fee(x);
  t('مصروف بفاوتشرين بقى سحب: الرسوم 5 من غير فاوتشرات', f&&f.amount===5&&f.vouchers===undefined, JSON.stringify(f));
  t('ومصاريف الفترة 5 بس', x.J(`monthStats(D.txns.filter(t=>t.date==='${D0}')).spent`)===5, x.J(`monthStats(D.txns.filter(t=>t.date==='${D0}')).spent`));
});

block('الرسوم ومصاريف الأصل', ()=>{
  for(const lia of [true,false]){const x=mk({massets:[{id:'a1',name:'محل',value:1000}]});
    const L=x.exp({mas:'a1',masWas:true,masLia:lia,hasFee:true,feeAmt:'2'}), m=main(L), k=lia?'lia':'nolia';
    t('مصروف الأصل متعلّم ('+k+')', m&&m[k]===true, JSON.stringify(m));
    x.edit(m.id);x.run("app['saveEntry']()");t('تعديل من غير تغيير: لسه متعلّم ('+k+')', x.J(`D.txns.find(t=>t.id==='${m.id}')`)[k]===true);
    x.edit(m.id);x.toCash();const f=fee(x);t('بقى سحب: الرسوم مش متعلّمة ('+k+')', f&&f.amount===5&&f[k]===undefined&&(!lia||x.J(`liabOf(D.txns.find(t=>t.id==='${f.id}'))`)===0), JSON.stringify(f));}
});

block('دين لمصروف اتمسح', ()=>{
  const run=(ord,part)=>{const x=mk();const L=x.exp({account:'cash',owed:true,owedKind:'split',owedPeople:[{name:'زيزو',amount:'100'}],extra:true}), m=main(L);
    t('زيزو عليه 100', x.J("peopleLedger().filter(p=>p.who==='زيزو').map(p=>p.net)")[0]===100, JSON.stringify(x.J('D.owed')));
    x.run(`app.go('home');app.startOwedGet('g_زيزو');app.setOwedAcct('cash')`);
    if(part){x.doc.getElementById('owedamt').value=part;}
    x.run("app.confirmOwedGet('g_زيزو')");const g=x.J('D.txns').find(q=>q.cat==='lentcat'&&q.amount<0);
    t('اتحصّل '+(part||100), g&&g.amount===-(Number(part)||100), JSON.stringify(g));
    const pre=x.J('D.owed');x.del(ord?m.id:g.id);x.run('app.undoLast()');t('تراجع بيرجّع زي ما كان', JSON.stringify(x.J('D.owed'))===JSON.stringify(pre));
    (ord?[m.id,g.id]:[g.id,m.id]).forEach(i=>{const n=x.J('D.txns.length');x.del(i);if(x.J('D.txns.length')===n)x.del(i);});return x;};
  for(const ord of [1,0]){const x=run(ord);t((ord?'المصروف ثم التحصيل':'التحصيل ثم المصروف')+': مافضلش عليه حاجة', x.J("peopleLedger().filter(p=>p.who==='زيزو'&&p.net).length")===0&&x.J('D.owed.length')===0, JSON.stringify(x.J('D.owed')));}
});

block('المكتب: تغيير النوع', ()=>{
  const x=mk();x.run(`app.setBook('office');app.go('add');app.oKind('expense');app.oAccount('ocash');app.oSetExtra(true);app.oXtra('tome');app.oTo('cash')`);
  t('مصروف: «جالي أنا» على الكاش', x.run('draftO.to')==='cash');
  x.run("app.oKind('xfer')");t('تحويل: الكاش بتاعه مش متختار', x.run('draftO.to')!=='cash');
  x.run("app.oSwap(false);app.oAccount('ocash');app.oTo('cib');app.oKind('xfer')");t('الدوس على نفس النوع مابيشيلش الاختيار', x.run('draftO.to')==='cib');
});

block('المبلغ بعد «مبلغ تاني»', ()=>{
  const x=mk();x.run("xallX=()=>1200;app.setBook('me');app.go('add');app.setKind('transfer');draft.amount='700';app.setXall('part')");
  t('اللي كتبه بيفضل', x.run('draft.amount')==='700', x.run('draft.amount'));
  x.run("app.setXall('all')");t('«الأصول كلها» بتكتب الرقم', x.run('draft.amount')==='1200');x.run("app.setXall('part')");t('ومنها لـ«مبلغ تاني»: فاضي', x.run('draft.amount')==='');
});

block('تصنيف اتمسح', ()=>{
  const x=mk();const m=main(x.exp({cat:'dev',amount:'450'}));x.run("app.delCat('dev')");
  t('السطر راح «حاجات تانية»', x.J(`D.txns.find(t=>t.id==='${m.id}').cat`)==='other');
  x.edit(m.id);x.run("app.dset('amount','460');app['saveEntry']()");const e=x.J(`D.txns.find(t=>t.id==='${m.id}')`);
  t('وتعديله مابيرجّعش التصنيف اللي اتمسح', e.cat==='other'&&e.amount===460, JSON.stringify(e));
  /* نسخة قديمة: التصنيف اتمسح زمان والعملية المحفوظة لسه عليه */
  const y=mk();const n=main(y.exp({cat:'dev',amount:'450'}));y.run(`D.txns.forEach(t=>{if(t.id==='${n.id}')t.cat='gro';});D.cats=D.cats.filter(c=>c.id!=='dev');save()`);
  y.edit(n.id);t('عملية قديمة بتفتح على تصنيف سطرها', y.run('draft.cat')==='gro', y.run('draft.cat'));
});
done();
