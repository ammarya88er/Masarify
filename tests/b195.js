// الفلوس المحجوزة: نصيب الناس في اشتراك جاي (بتاع صاحبك كله، أو نصيبهم في اشتراكك) — على الكارت مش محجوز،
// ومن البنك أو الكاش محجوز في «مصاريف جاية»؛ والتدبير ونصيبك التزامات زي ما هم
const {boot,seed,t,done,r2}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const NOW=Date.UTC(2026,10,16,9);   // 16 نوفمبر — المرتب الجاي 14 ديسمبر
const sal={id:'s1',book:'me',kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:'2026-11-14',spl:'n',sr:1};
const sub=o=>Object.assign({cur:'EGP',cycle:'monthly',account:'card',cat:'subs',payments:[],dues:[]},o);
const go=(subs,x)=>{const s=seed(Object.assign({monthMode:'',salDay:14,txns:[sal],subs,lastBackup:'2026-11-16'},x||{}));
  s.accounts.find(a=>a.id==='card').insure=false;const b=boot(s,NOW);
  b.P=()=>JSON.parse(b.run("JSON.stringify((v=>({e:v.e,oth:v.oth,liab:v.C.liab,over:v.over,l:v.P.l,a:v.P.a,st:v.stmtE,liq:v.P.liquid}))(partsView()))"));
  b.per=()=>{b.run("app.go('period');aOpen={l:1,o:1,cd:1,r:1};render();");return strip(b.V());};return b;};
const base=go([]).P();

{ // صاحبك على الكارت: التدبير بس (3% من 80 = 2.4) محجوز
  const F=a=>[sub({id:'f',name:'موسيقى',amount:80,next:'2026-11-20',account:a,arr:a==='card',owner:'other',ownerName:'وليد'})];
  const b=go(F('card')), p=b.P(), v=b.per();
  t('على الكارت: مفيش «مصاريف جاية»', p.oth===0&&!/مصاريف جاية/.test(v)&&!/نصيب وليد/.test(v), JSON.stringify(p));
  t('التدبير (2.4) لسه في «التزامات قبل المرتب»', p.liab===2.4&&/موسيقى \(بتاع وليد\) — تدبير/.test(v), JSON.stringify(p));
  t('«المصاريف» أقل بالتدبير بس (2.4) من غير الاشتراك', r2(base.e-p.e)===2.4, base.e+' / '+p.e);
  const q=go(F('cib')), r=q.P(), w=q.per();
  t('من البنك: الـ80 محجوزين في «مصاريف جاية»', r.oth===80&&/مصاريف جاية 80 /.test(w)&&/موسيقى — نصيب وليد جاي يوم 20 نوفمبر 80/.test(w), w.slice(w.indexOf('المحجوز لحد'),w.indexOf('المحجوز لحد')+300));
  t('والفرق بين الاتنين في «المصاريف» = 77.6 (80 محجوزين − 2.4 تدبير الكارت)', r2(p.e-r.e)===77.6, p.e+' / '+r.e);
  t('من الكاش زي البنك', go(F('cash')).P().oth===80);
}
{ // لما يتخصم على الكارت ويدفعلك: «المصاريف» ماتتحركش غير بالتدبير
  const b=go([sub({id:'f',name:'موسيقى',amount:80,next:'2026-11-16',arr:false,owner:'other',ownerName:'وليد'})]), p0=b.P();
  t('قبل ما يتخصم: زي ما لو مش موجود', p0.e===base.e, p0.e+' / '+base.e);
  b.run("app.subCharged('f')");
  const p1=b.P();t('بعد ما اتخصم على الكارت: نفس الرقم', b.run("D.txns.some(t=>t.account==='card'&&Math.abs(t.amount-80)<0.01)")&&p1.e===p0.e, JSON.stringify([p0,p1]));
  t('و«ليك عند الناس» 80', b.run("spendCalc().rec")===80, b.run("spendCalc().rec"));
}
{ // اشتراكك متقسم مع ناس (300، منهم 100 على ياسر)
  const F=a=>[sub({id:'m',name:'نت',amount:300,next:'2026-11-22',account:a,arr:false,people:[{name:'ياسر',amount:100}]})];
  const c=go(F('card')).P(), k=go(F('cib')).P();
  t('على الكارت: نصيبك (200) التزام، ونصيب ياسر مش محجوز', c.liab===200&&c.oth===0, JSON.stringify(c));
  t('من البنك: نصيبك (200) التزام، والـ100 محجوزين', k.liab===200&&k.oth===100, JSON.stringify(k));
}
{ // بالدولار على الكارت: نفس القاعدة
  const c=go([sub({id:'d',name:'لعبة',amount:4,cur:'USD',next:'2026-11-25',owner:'other',ownerName:'وليد'})]).P();
  t('بالدولار على الكارت: مش محجوز', c.oth===0&&c.liab===0, JSON.stringify(c));
}
{ // حاجتين مالهمش دعوة بالقاعدة: اشتراك المكتب، وتدبير شرا عادي مستني على الكارت
  const c=go([sub({id:'o',name:'برنامج',amount:500,next:'2026-11-25',arr:false,owner:'office'})]).P();
  t('اشتراك المكتب زي ما كان: محجوز كله', c.liab===500&&c.oth===0, JSON.stringify(c));
  const b=go([sub({id:'f',name:'موسيقى',amount:80,next:'2026-11-20',owner:'other',ownerName:'وليد'})],{arrPend:[{id:'ap',acct:'card',amount:12,note:'شرا',date:'2026-11-15'}]}), p=b.P();
  t('تدبير الشرا المستني لسه محجوز لوحده (12)', p.oth===12&&/مصاريف جاية 12 /.test(b.per()), JSON.stringify(p));
}
{ // المحجوز كله + المصاريف = اللي معاك، والرئيسية نفس الرقم، ومن غير التقسيم نفس القاعدة
  const S=[sub({id:'f',name:'موسيقى',amount:80,next:'2026-11-20',arr:true,owner:'other',ownerName:'وليد'}),sub({id:'g',name:'تخزين',amount:50,next:'2026-11-21',account:'cib',owner:'other',ownerName:'طارق'})];
  const b=go(S), p=b.P(), v=b.per(), tot=52.4;
  /* 2.4 تدبير وليد (التزام) + 50 نصيب طارق من البنك */
  t('المحجوز كله (52.4) + المصاريف = اللي معاك', r2(tot+p.e)===p.liq&&v.indexOf('المحجوز كله '+b.run(`fmt(${tot})`))>-1, JSON.stringify([tot,p]));
  b.run("app.go('home')");t('الرئيسية: «بعد 50 محجوزين»', /بعد 50 محجوزين/.test(strip(b.V())), strip(b.V()).slice(0,400));
  boot.noSplit=1;const n=go(S);boot.noSplit=0;const y=JSON.parse(n.run("D.psplit=null;JSON.stringify(spendCalc())"));
  t('من غير التقسيم: نفس القاعدة', !y.C.some(i=>/نصيب وليد/.test(i.label))&&y.X.some(i=>/نصيب طارق/.test(i.label)&&i.amt===50), JSON.stringify([y.C,y.X]));
}
done();
