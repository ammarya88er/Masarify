// كارت «التقفيل»: السطور اللي تحت الرقم الكبير مجموعها هو الرقم — كل حساب، واللي مع حد، وفلوسك اللي جواها. وتاريخ الفترة مايبدأش من بكرة
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), J=JSON.stringify;
const num=s=>Number(s.replace(/,/g,'')), txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
function mk(o){const s=seed(o);s.accounts.forEach(a=>{a.openingOffice=0;});const x=boot(s,NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.off=o=>x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),${J(Object.assign({kind:'expense',account:'ocash',date:'2026-09-25',ocat:'c1',hasFee:false},o))});draftO.ocatPicked=true;app.oSave()`);
  x.flt=(a,acc,d)=>x.off({kind:'float',amount:String(a),account:acc||'ocash',date:d||'2026-09-20'});
  x.give=(w,a)=>x.run(`app.setBook('office');app.go('home');app.hdOpen('new');app.hdSet('who','${w}');app.hdSet('amt','${a}');app.hdAcc('ocash');app.hdGiveSave()`);
  x.spent=(it,a)=>x.run(`app.setBook('office');app.go('home');app.hdOpen(holders()[0].id,'settle');app.hdLine(0,'item','${it}');app.hdLine(0,'amount','${a}');app.hdLine(0,'ocat','c1');app.hdPayNow(false);app.hdSettleSave(holders()[0].id)`);
  /* الرقم الكبير، والسطور اللي تحته: [الاسم، الرقم] */
  x.card=to=>{x.run("app.setBook('office');app.goClose()");if(to)x.run(`app.setCloseTo('${to}')`);const h=x.V(), H=h.slice(h.indexOf('<div class="hero"'),h.indexOf('app.closeDt()'));
    const big=(H.match(/class="hb( red)?">([^<]*)</)||[]);return {lbl:txt(H.match(/class="hl">([^<]*)</)[1]),big:num(big[2])*(big[1]?-1:1),sub:txt(H.match(/class="hs">([^<]*)</)[1]),
      rows:(H.match(/<div class="hx">[\s\S]*?<\/div>/g)||[]).map(r=>{const m=r.match(/<span>([\s\S]*?)<\/span><b class="?([^">]*)"?>([^<]*)</)||r.match(/<span>([\s\S]*?)<\/span>(<b><\/b>)()/);return [txt(m[1]),m[3]?num(m[3]):null,/red/.test(m[2])];})};};
  x.is=c=>c.rows.map(r=>r[0]+(r[1]===null?'':' '+r[1])).join(' | ');
  x.sum=c=>Math.round(c.rows.reduce((a,r)=>a+r[1],0)*100)/100;return x;}
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,400),false);}};

block('حساب واحد وحسابين', ()=>{
  const x=mk();x.flt(3000);let c=x.card();t('كله في حساب واحد', x.is(c)==='كله في كاش العهدة'&&c.big===3000, x.is(c));
  x.flt(500,'cib');c=x.card();t('حسابين: 3000 + 500 = 3500', x.is(c)==='نصيبه في CIB 500 | كاش العهدة 3000'||x.is(c)==='كاش العهدة 3000 | نصيبه في CIB 500', x.is(c));t('والمجموع هو الكبير', x.sum(c)===3500&&c.big===3500);
});
block('اللي مع حد', ()=>{
  const x=mk();x.flt(3000);x.give('أحمد',1000);let c=x.card();
  t('1000 مع أحمد و2000 في الكاش (ماكانش بيقول غير الكاش)', x.is(c)==='كاش العهدة 2000 | مع أحمد 1000'&&c.big===3000, x.is(c)+' = '+c.big);
  x.spent('كراتين',1300);c=x.card();t('صرف 1300: المكتب عليه 300 لأحمد، بالأحمر', /^كاش العهدة 2000 \| المكتب عليه لأحمد -300$/.test(x.is(c))&&c.rows[1][2]&&c.big===1700&&x.sum(c)===1700, x.is(c)+' = '+c.big);
  const y=mk();y.flt(1000);y.give('أحمد',1000);c=y.card();t('كله مع أحمد', y.is(c)==='كله مع أحمد'&&c.big===1000, y.is(c));
  const z=mk({bookName:'الورشة'});z.flt(300);z.give('أحمد',100);z.spent('حبر',150);c=z.card();t('الاسم اللي هو مسمّيه للدفتر', z.is(c)==='كاش العهدة 200 | الورشة عليه لأحمد -50', z.is(c));
});
block('فلوسك اللي جوه العهدة', ()=>{
  const sub={id:'s',name:'موقع',amount:300,cur:'EGP',cycle:'monthly',next:'2026-09-24',account:'card',cat:'subs',arr:false,owner:'office',ocat:'c1',payments:[],dues:[]};
  const pay=x=>x.run("app.setBook('me');app.subCharged('s');app.setPaySubTake(false);app.confirmPaySub('s')");
  const x=mk({subs:[JSON.parse(J(sub))]});x.flt(1000);pay(x);let c=x.card();
  t('1000 في الكاش منها 300 ليك: الكبير 700', x.is(c)==='كاش العهدة 1000 | منها فلوسك -300'&&c.big===700&&x.sum(c)===700, x.is(c)+' = '+c.big);
  t('زي الرئيسية', (()=>{x.run("app.setBook('office');app.go('home')");return num(x.V().match(/class="hb[^"]*">([^<]*)</)[1])===1000&&/منها 300|فلوسك/.test(txt(x.V()));})());
  const y=mk({subs:[JSON.parse(J(sub))]});y.flt(100);pay(y);c=y.card();t('ليك 300 وفي الكاش 100 بس: «حطيت من فلوسك»، والكبير −200 بالأحمر', y.is(c)==='كاش العهدة 100 | حطيت من فلوسك -300'&&c.big===-200&&c.lbl==='العهدة عليها ليك'&&y.sum(c)===-200, y.is(c)+' = '+c.big);
  const z=mk({subs:[JSON.parse(J(sub))]});pay(z);c=z.card();t('مفيش فلوس في الحسابات خالص: من غير سطور', c.rows.length===0&&c.big===-300, z.is(c)+' = '+c.big);
  /* طلع من العهدة فلوس «رجعلي» أكتر من اللي ليك (بيانات قديمة) */
  const w=mk({txns:[{id:'b1',book:'office',kind:'settle',dir:'out',flBack:true,amount:400,account:'ocash',date:'2026-09-21',note:'رجعلي'}]});w.flt(1000);c=w.card();
  t('600 في الكاش و400 عليك: الكبير 1000', w.is(c)==='كاش العهدة 600 | عليك للعهدة 400'&&c.big===1000, w.is(c)+' = '+c.big);
  const v=mk({subs:[JSON.parse(J(sub))]});v.flt(300);pay(v);c=v.card();t('العهدة خلصت بالظبط والـ300 اللي في الكاش بتوعك', c.lbl==='العهدة خلصت بالظبط'&&c.big===0&&v.is(c)==='كاش العهدة 300 | منها فلوسك -300', v.is(c)+' = '+c.big);
});
block('تاريخ الفترة', ()=>{
  const x=mk();x.flt(1000);x.run("app.goClose();app.closeTog();app.closePeriod()");const c=x.card();
  t('قفلت النهارده: الفترة الجديدة بتبدأ النهارده مش بكرة', c.sub==='النهارده بس', c.sub);
  x.run("app.go('home')");t('والرئيسية كمان مفيهاش 26 سبتمبر', !/26 سبتمبر/.test(txt(x.V())));
  x.off({item:'ورق',amount:'100'});const d=x.card();t('وبعد ما تسجل حاجة في نفس اليوم: زي ما هي', d.sub==='النهارده بس'&&d.big===900, d.sub);
  x.flt(3000,'cib','2026-09-25');const g=x.card();t('والسطور بتتحسب معاه: 900 في الكاش و3000 في CIB', g.big===3900&&x.sum(g)===3900&&/كاش العهدة 900/.test(x.is(g)), x.is(g)+' = '+g.big);
  x.setNow(NOW+86400000);const y=mk();y.flt(1000);y.run("app.goClose();app.closeTog();app.closePeriod()");y.setNow(NOW+86400000);const e=y.card();t('تاني يوم: من 26 سبتمبر (النهارده)', e.sub==='النهارده بس', e.sub);
  y.off({item:'ورق',amount:'100',date:'2026-09-26'});y.setNow(NOW+3*86400000);t('وبعدها: من 26 سبتمبر لحد النهارده', y.card().sub==='من 26 سبتمبر لحد النهارده', y.card().sub);
  t('وقفل نفس اليوم: «يوم 26 سبتمبر بس»', y.card('2026-09-26').sub==='يوم 26 سبتمبر بس', y.card('2026-09-26').sub);
});
block('يوم واحد كان إمبارح', ()=>{
  const x=mk();x.flt(500,'ocash','2026-09-24');t('«إمبارح بس» مش «يوم إمبارح بس»', x.card('2026-09-24').sub==='إمبارح بس', x.card('2026-09-24').sub);
});
done();
