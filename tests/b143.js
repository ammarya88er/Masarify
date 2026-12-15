// بعد المراجعة: ادخار البنك اليومي (برّه حساب الاستثمار) بيفضل سطر آخر كل شهر وبيتراكم، الالتزام اللي فيه كذا تصنيف
// بيتقسم في الرسم، و«آخر حاجات» في الرئيسية من غير سطر عائد الصندوق
const {boot,seed,t,done,chOpen,r2}=require('./harness');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
{ /* 10,000 من أول يناير بـ20% في السنة، كل يوم تراكمي، والسطر آخر كل شهر بالقروش:
     يناير 10,000 × ((1 + 0.2/365)^31 − 1) = 171.27 … ديسمبر 205.65، والرصيد في أول يناير اللي بعده 12,213.35 */
  const s=seed();s.accounts.push({id:'sb',name:'ادخار البنك',atype:'save',scope:'me',opening:10000,openingOffice:0,saveFreq:'day',saveStart:'2026-01-01',saveRates:[{from:'2026-01-01',rate:20}]});
  const {run,V}=boot(s,Date.UTC(2027,0,1,9));
  const L=JSON.parse(run("JSON.stringify(D.txns.filter(x=>x.account==='sb'&&x.kind==='yield').map(x=>[x.date,x.amount]).sort())"));
  t('مش صندوق يومي من بتوع حساب الاستثمار', run("isDayFund(D.accounts.find(a=>a.id==='sb'))")===false);
  t('12 سطر، يناير 171.27 وديسمبر 205.65', L.length===12&&L[0][0]==='2026-01-31'&&L[0][1]===171.27&&L[11][0]==='2026-12-31'&&L[11][1]===205.65, JSON.stringify(L));
  t('الرصيد 12,213.35 (العائد بيكسب هو كمان)', r2(run("balances('me').sb"))===12213.35);
  run("app.go('log');fMonth='2026-12';render();");const v=strip(V());
  t('السجل: سطر ديسمبر بالقروش زي ما كان', /عائد ادخار البنك — ديسمبر 2026/.test(v)&&v.indexOf('205.65')>-1&&v.indexOf('بيزيد كل يوم')<0, v.slice(0,500));
}
{ // فاتورة فيها صنفين التزام من تصنيفين (فواتير 100 واشتراكات 50) وبقالة 200: الالتزام بيتقسم على تصنيفاته
  const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',note:''},o);
  const s=seed({monthMode:'',salDay:14,txns:[tx({id:'s0',kind:'income',salary:true,icat:'salary',amount:9000,account:'cib',date:'2026-10-14',spl:'n',sr:1}),
    tx({id:'r1',cat:'bills',note:'محل',amount:350,date:'2026-10-20',items:[{name:'كارت شحن',amount:100,cat:'bills'},{name:'باقة',amount:50,cat:'subs'},{name:'رز',amount:200,cat:'grocery'}]})]});
  const {run,V}=boot(s,Date.UTC(2026,9,30,9));
  const P=JSON.parse(run("JSON.stringify(astChart().find(p=>p.k==='2026-10-14'))"));
  const cats={};Object.values(P.L).forEach(g=>{cats[g.cat]=(cats[g.cat]||0)+g.v;});
  t('الالتزام 150: فواتير 100 واشتراكات 50، والبقالة 200 برّه الالتزامات', P.lv===150&&r2(cats.bills)===100&&r2(cats.subs)===50&&P.C.grocery===200&&P.s===350, JSON.stringify([P.lv,cats,P.C]));
  run("app.go('assets');");chOpen(run,V);const sv=strip(V());
  t('في الشاشة: كل تصنيف فيه نصيبه', /مصاريفك 350 بقالة وسلع أساسية 200 فواتير حاجة واحدة 100 محل دفعت 20 أكتوبر 100 اشتراكات حاجة واحدة 50 محل دفعت 20 أكتوبر 50 *$/.test(sv), sv.slice(sv.indexOf('مصاريفك')));
}
{ // «آخر حاجات» في الرئيسية: سطر عائد الصندوق (البرنامج بيحسبه) مش فيها، وهو في السجل
  const s=seed({txns:[{id:'a1',book:'me',kind:'transfer',amount:10000,account:'cib',to:'iv',date:'2026-10-05',note:'',_q:1},
    {id:'a2',book:'me',kind:'transfer',amount:10000,account:'iv',to:'fd',date:'2026-10-05',note:'',_q:2}]});
  s.accounts.find(a=>a.id==='cib').opening=20000;
  s.accounts.push({id:'iv',name:'منصة',atype:'invest',scope:'me',opening:0,openingOffice:0,revEvery:7,invStart:'2026-10-05',revLast:'2026-10-05'},
    {id:'fd',name:'صندوق',atype:'save',scope:'inv',inv:'iv',opening:0,openingOffice:0,saveFreq:'day',saveStart:'2026-10-05',saveRates:[{from:'2026-10-05',rate:20}]});
  const {run,V}=boot(s,Date.UTC(2026,10,12,9));
  run("app.go('home');");t('الرئيسية: مفيش «عائد صندوق» في آخر حاجات', strip(V()).indexOf('عائد صندوق')<0);
  run("app.go('log');fMonth='';render();");t('السجل: موجود', strip(V()).indexOf('عائد صندوق')>-1);
}
done();
