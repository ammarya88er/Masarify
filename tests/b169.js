// «سجله في ملف الحساب»: تنبيه لكل مصروف في المكتب لحد «سجلته»، و«عدّله» لو اتغير أو اتمسح بعدها، وإعداد لكل تصنيف، وتحذير وقت التقفيل
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), E='{stopPropagation(){}}', cp=o=>JSON.parse(JSON.stringify(o));let clock=0;
const OC=[{id:'c1',label:'شركات'},{id:'c3',label:'صيانة'},{id:'shared',label:'مشترك'}];
function mk(o,raw){const x=boot(raw?cp(raw):seed(Object.assign({ocats:cp(OC)},o)),NOW);
  x.run(`globalThis.__t=${NOW};Date.now=()=>globalThis.__t;`);x.tick=()=>{clock+=1000;x.run('globalThis.__t='+(NOW+clock));};
  x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');x.D=()=>x.J('D');
  x.f=o=>{x.tick();const id=x.J('D.txns.map(t=>t.id)');x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),${JSON.stringify(Object.assign({kind:'expense',account:'ocash',date:'2026-09-24'},o))});draftO.ocatPicked=true;app.oSave()`);
    return x.J("D.txns.filter(t=>t.book==='office'&&t.kind==='expense'&&!t.partOf).map(t=>t.id)").find(i=>id.indexOf(i)<0);};
  x.exp=(n,a,c,m)=>x.f(Object.assign({item:n,amount:String(a),ocat:c||'c1'},m));
  x.edit=(id,js)=>{x.tick();x.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'${id}');${js};app.oSave()`);};
  x.del=id=>{x.tick();x.run(`app.delTxn(${E},'${id}')`);};
  x.ok=id=>{x.tick();x.run(`app.setBook('office');app.go('home');app.fileOk('${id}')`);};
  x.w=()=>x.J('fileWait()').map(e=>e.k+':'+e.n+':'+e.a).sort().join(' | ');
  x.al=b=>{x.run(`app.setBook('${b||'office'}');app.go('home');alertsOpen=true;render()`);return x.V().split('<div class="alert').filter(h=>/ملف الحساب/.test(h)).map(h=>h.slice(h.indexOf('<span class="t">')).split('</div>')[0].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());};
  return x;}
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,400),false);}};
const old=(id,o)=>Object.assign({id,book:'office',kind:'expense',amount:100,account:'ocash',date:'2026-09-20',item:'قديم '+id,ocat:'c1',note:'قديم '+id},o);

block('البداية', ()=>{
  const x=mk({txns:[old('a'),old('b',{ocat:'shared'}),old('p',{account:'cib',amount:40,partOf:'a'})]});
  t('اللي متسجل قبل كده محسوب إنه في الملف', x.w()===''&&x.al().length===0, x.w());
  t('المشترك بس مقفول', x.J('D.ocats.filter(c=>!fileCatOn(c.id)).map(c=>c.id)').join()==='shared');
  x.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'a');eTxn.amount='120';app.saveTxnEdit('a')`);
  t('واللي قديم لو اتعدل: «عدّله»، والمبلغ بالجزءين كان 140', /^edit:قديم a:/.test(x.w())&&x.J('fileWait()[0].w[0]')===140, x.w());
  const d=x.D(), y=mk(null,d);t('الفتح تاني مابيعيدش البداية', y.w()===x.w()&&y.w()!=='');
  const z=mk({ocats:[]});z.f({item:'ورق',amount:'50',ocat:''});t('من غير تصنيفات: مابنسألش', z.w()==='');
  z.doc.getElementById('newocat').value='شركات';z.run('app.ocatAdd()');t('ضفت أول تصنيف: القديم مابنسألش عليه', z.w()==='', z.w());
  z.f({item:'حبر',amount:'60',ocat:z.J('D.ocats[0].id')});t('والجديد بنسأل عليه (التصنيف الجديد بيبدأ شغّال)', z.w()==='new:حبر:60', z.w());
});
block('«سجله» و«سجلته»', ()=>{
  const x=mk(), id=x.exp('طابعة',600,'c1',{onote:'شركة تجربة',date:'2026-09-22'});x.exp('شاي',30,'shared');x.f({kind:'float',amount:'500'});
  const a=x.al();t('صف واحد: الاسم والملاحظة والمبلغ والتصنيف واليوم والزرار', a.length===1&&/طابعة — شركة تجربة/.test(a[0])&&/سجله في ملف الحساب/.test(a[0])&&/شركات/.test(a[0])&&/22 سبتمبر/.test(a[0])&&/600 جنيه سجلته$/.test(a[0]), a.join(' / '));
  t('في «فلوسي» مفيش حاجة', x.al('me').length===0);
  const m0=x.J("[balances('me'),balances('office')]");x.ok(id);
  t('«سجلته»: اختفى والأرصدة زي ما هي', x.al().length===0&&JSON.stringify(x.J("[balances('me'),balances('office')]"))===JSON.stringify(m0));
  t('اسم التراجع', x.J('lastUndo.label')==='سجلت طابعة — شركة تجربة في ملف الحساب', x.J('lastUndo.label'));
  x.run('app.undoLast()');t('«تراجع» بيرجّعه', x.al().length===1);x.ok(id);
  x.edit(id,"draftO.onote='شركة تانية'");t('الملاحظة أو اليوم اتغيروا: مفيش تنبيه', x.w()==='', x.w());
  x.edit(id,'');t('تعديل من غير تغيير: مفيش تنبيه', x.w()==='');
  x.edit(id,"draftO.amount='650'");const b=x.al();t('المبلغ اتغير: «عدّله» بالقديم والجديد', b.length===1&&/عدّله في ملف الحساب/.test(b[0])&&/كان 600 وبقى 650/.test(b[0])&&/650 جنيه عدّلته$/.test(b[0]), b.join());
  x.edit(id,"draftO.amount='600'");t('رجع زي الأول: التنبيه راح', x.w()==='');
  x.edit(id,"draftO.amount='650'");x.ok(id);t('«عدّلته»: اختفى', x.w()==='');
  x.edit(id,"draftO.ocat='c3'");const c=x.al();t('التصنيف اتغير: «عدّله» وكان في إيه', c.length===1&&/كان في « ?شركات ?»/.test(c[0])&&/صيانة/.test(c[0]), c.join());x.ok(id);
  x.edit(id,"draftO.ocat='shared'");t('اتنقل للمشترك: لازم يتشال من الملف', /^edit/.test(x.w()));x.ok(id);t('وبعدها خلاص', x.w()==='');
  x.edit(id,"draftO.amount='700'");t('وهو في المشترك: مابنسألش', x.w()==='', x.w());
  x.edit(id,"draftO.ocat='c1'");x.ok(id);
  x.del(id);const e=x.al();t('اتمسح: «عدّله» واسمه ومبلغه', e.length===1&&/طابعة — شركة تانية/.test(e[0])&&/عدّله في ملف الحساب/.test(e[0])&&/مسحته من هنا/.test(e[0])&&/700 جنيه عدّلته$/.test(e[0]), e.join());
  x.run('app.undoLast()');t('رجّعت المسح: التنبيه راح', x.w()==='', x.w());
  x.del(id);x.ok(id);t('«عدّلته» على الممسوح: خلاص', x.w()===''&&!x.J('D.ofile.r')[id]);
  const n=x.exp('حبر',20);x.del(n);t('اتمسح قبل ما يتكتب في الملف: مفيش تنبيه', x.w()==='', x.w());
  x.run("app.fileOk('مش موجود')");t('زرار على حاجة راحت: مفيش حاجة بتحصل', x.w()==='');
});
block('كل أنواع المصاريف', ()=>{
  const x=mk({subs:[{id:'s',name:'موقع',amount:99,cur:'EGP',cycle:'monthly',next:'2026-09-25',account:'cib',owner:'office',ocat:'c1',payments:[]}]});
  const p=x.exp('ورق',500,'c1',{partOn:true,partAcc:'cib',partAmt:'200',extra:true});
  t('من حسابين: صف واحد بالمبلغ كله', x.w()==='new:ورق:500'&&x.J('D.txns.filter(t=>t.partOf).length')===1, x.w());x.ok(p);
  x.edit(p,"draftO.partAmt='300'");t('الجزء اتغير والمجموع زي ما هو: مفيش تنبيه', x.w()===''&&x.J('D.txns.find(t=>t.partOf).amount')===300, x.w());
  const c=x.exp('حبر',999,'c1',{account:'card',cardFrom:'later'});t('بالكارت: المبلغ اللي على المكتب (1000)', x.w()==='new:حبر:1000', x.w());x.ok(c);
  x.run("app.setBook('me');paySubFor='s';paySubDate='2026-09-25';paySubTake=false;app.confirmPaySub('s')");
  t('اشتراك المكتب', x.w()==='new:اشتراك موقع:100', x.w()+' '+x.J('_lastToast'));const so=x.J('fileWait()[0].id');x.ok(so);x.run('subOffAll();save()');t('سطوره اتبنت من تاني: مفيش تنبيه', x.w()==='');
  /* تظبيط الرصيد مش مصروف */
  x.run("D.txns.unshift({id:'adj',book:'office',kind:'expense',amount:15,account:'ocash',date:'2026-09-24',adj:true,item:'فرق رصيد',ocat:'c1',note:'فرق رصيد'});sortTxns();save()");t('«فرق رصيد» مابنسألش عليه', x.w()==='');
  /* مرتجع صنف */
  x.run("D.txns.unshift({id:'rc',book:'office',kind:'expense',amount:300,account:'ocash',date:'2026-09-24',item:'فاتورة',note:'فاتورة',ocat:'c1',items:[{name:'كرسي',amount:200},{name:'لمبة',amount:100}]});sortTxns();save()");x.ok('rc');
  x.run("retDate='2026-09-25';retAcct='ocash';app.doReturn('rc',0)");t('مرتجع صنف: سطر لوحده بالسالب', x.w()==='new:مرتجع — كرسي:-200'&&/−200 جنيه سجلته$/.test(x.al()[0]), x.w()+x.al());
  x.ok(x.J('fileWait()[0].id'));
  /* صنف من فاتورتي بيتنقل للمكتب (التصنيف الأول أو المشترك) */
  x.run("D.txns.unshift({id:'mr',book:'me',kind:'expense',amount:50,account:'cash',date:'2026-09-24',cat:'grocery',items:[{name:'صابون',amount:20,cat:'grocery'},{name:'شنطة',amount:30,cat:'grocery'}]});sortTxns();save();app.setBook('me');app.eItemOffice('mr',0)");
  t('صنف اتنقل للمكتب على المشترك: مابنسألش، ولما يتغير تصنيفه بنسأل', x.w()===''&&(x.run("D.txns.find(t=>t.itemOf==='mr').ocat='c1'"),x.w()==='new:صابون:20'), x.w());
});
block('الإعداد', ()=>{
  const x=mk(), a=x.exp('ورق',100), s=x.exp('شاي',30,'shared');
  x.run("app.go('settings')");t('صف «ملف الحساب» بعدد التصنيفات', /ملف الحساب/.test(x.V())&&/أنهي مصاريف بتسجلها فيه<\/span><\/span><span class="mini vl">تصنيفين/.test(x.V()), (x.V().match(/ملف الحساب[\s\S]{0,300}/)||[''])[0]);
  x.run("app.openSet('ofile')");t('تصنيفين مختارين والمشترك لأ', (x.V().match(/class="chip sm on" onclick="app\.fileCatTog/g)||[]).length===2&&/class="chip sm" onclick="app\.fileCatTog\('shared'\)/.test(x.V()));
  x.run("app.fileCatTog('shared')");t('فتحت المشترك: القديم مابنسألش عليه', x.w()==='new:ورق:100', x.w());
  x.exp('سكر',25,'shared');t('والجديد بنسأل عليه', x.w()==='new:سكر:25 | new:ورق:100', x.w());
  x.edit(s,"draftO.amount='35'");t('القديم اتعدل: برضه مابنسألش', x.w()==='new:سكر:25 | new:ورق:100');
  x.run("app.fileCatTog('c1')");t('قفلت شركات: اللي مستني منها اختفى', x.w()==='new:سكر:25');
  x.exp('دباسة',40);x.run("app.fileCatTog('c1')");t('فتحتها تاني: اللي كان مستني رجع، واللي اتسجل وهي مقفولة لأ', x.w()==='new:سكر:25 | new:ورق:100', x.w());
  x.run("['c1','c3','shared'].forEach(c=>app.fileCatTog(c));app.go('settings')");t('كله مقفول', x.w()===''&&/>مقفول</.test(x.V()));
  const y=mk(), k=y.exp('ورق',100);y.ok(k);const p=y.exp('حبر',50);y.run("app.fileCatTog('c1');app.fileCatTog('c1');app.ocatDel('c1')");
  t('مسحت التصنيف: اللي في الملف مايبقاش «عدّله»، والمستني فضل مستني', y.w()==='new:حبر:50'&&y.J('D.txns').find(t=>t.id===k).ocat==='oother', y.w());
  const z=mk();z.exp('شاي',30,'shared');z.run("app.ocatDel('shared')");t('مسحت تصنيف مقفول: مصاريفه مابنسألش عليها', z.w()===''&&!('shared' in z.J('D.ofile.off')), z.w());
  const o=mk({officeOn:false});o.run("app.go('settings')");t('الدفتر مقفول: الصف مش باين', o.V().indexOf('ملف الحساب')<0);
});
block('التقفيل', ()=>{
  const x=mk();x.f({kind:'float',amount:'1000',date:'2026-09-20'});const a=x.exp('ورق',100,'c1',{date:'2026-09-21'}), b=x.exp('حبر',50,'c3',{date:'2026-09-22'});x.exp('كرسي',70,'c1',{date:'2026-09-25'});
  const open=d=>{x.run(`app.setBook('office');app.goClose();app.closeTog();app.setCloseTo('${d}');app.setCloseMode('carry')`);return x.V().replace(/<[^>]+>/g,'').replace(/\s+/g,' ');};
  t('بيحذّر باللي في الفترة بس، والزرار مفتوح', open('2026-09-23').includes('فيه مصروفين لسه ماسجلتهمش في ملف الحساب')&&x.doc.getElementById('closebtn').disabled!==true&&/id="closebtn"  onclick/.test(x.V()), open('2026-09-23').slice(-500));
  x.ok(b);x.edit(b,"draftO.amount='60'");t('واحد جديد وواحد اتعدل', open('2026-09-23').includes('فيه مصروف واحد لسه ماسجلتهوش، ومصروف واحد لسه ماعدّلتهوش في ملف الحساب'), open('2026-09-23').slice(-400));
  x.run('app.closePeriod()');t('اتقفلت والتنبيهات لسه موجودة', x.J('D.closings.length')===1&&x.w()==='edit:حبر:60 | new:كرسي:70 | new:ورق:100', x.w());
  x.ok(a);t('وبتخلص بعد التقفيل عادي', x.w()==='edit:حبر:60 | new:كرسي:70');x.ok(b);
  t('كله متسجل: مفيش تحذير', (x.ok(x.J('fileWait()[0].id')),!open('2026-09-25').includes('ملف الحساب')));
});
block('جهازين ونسخة قديمة', ()=>{
  const x=mk(), a=x.exp('ورق',100), b=x.exp('حبر',50), c=x.exp('كرسي',70);x.ok(c);const base=x.D();
  const A=mk(null,base), B=mk(null,base);
  A.ok(a);A.ok(b);A.exp('لمبة',10);B.edit(a,"draftO.amount='130'");B.del(c);B.exp('سلك',15);
  const mg=(l,r)=>{const m=mk(null,base);m.run(`globalThis.__m=syncMerge(${JSON.stringify(base)},${JSON.stringify(l)},${JSON.stringify(r)});D=__m;normalizeData();sortTxns()`);return m;};
  const want='del:كرسي:70 | edit:ورق:130 | new:سلك:15 | new:لمبة:10';
  t('سجل هنا وعدّل ومسح هناك', mg(A.D(),B.D()).w()===want&&mg(B.D(),A.D()).w()===want, mg(A.D(),B.D()).w());
  /* الجهاز التاني على النسخة القديمة (من غير ofile): اللي هنا بيفضل */
  const o0=cp(base);delete o0.ofile;t('أول مزامنة بعد التحديث: المستني بيفضل', mg(A.D(),o0).J('Object.keys(D.ofile.r).length')>0&&(()=>{const m=mk(null,base);m.run(`D=syncMerge(${JSON.stringify(o0)},${JSON.stringify(base)},${JSON.stringify(o0)});normalizeData()`);return m.w()==='new:حبر:50 | new:ورق:100';})());
  const r=mk(null,o0);t('رجّعت نسخة من قبل الميزة: كله محسوب في الملف', r.w()===''&&r.J('Object.keys(D.ofile.r).length')===3, r.w());
});
/* المصروف خد رقم جديد بعد التعديل: نفس المصروف في الملف */
block('الحساب اتغيّر', ()=>{
  const x=mk(), a=x.exp('ورق',500);x.ok(a);
  x.edit(a,"draftO.account='card';draftO.cardFrom='later'");const a2=x.J("D.txns.find(t=>t.book==='office'&&t.kind==='expense').id");
  t('من كاش العهدة للكارت: السطر رقمه اتغيّر ومفيش تنبيه', a2!==a&&x.w()==='', x.w());
  x.edit(a2,"draftO.amount='600'");t('والمبلغ بعدها اتغيّر: «عدّله» مرة واحدة', x.w()==='edit:ورق:600', x.w());x.ok(x.J('fileWait()[0].id'));t('و«عدّلته» بتخلّصه', x.w()==='');
  x.del(x.J("D.txns.find(t=>t.book==='office'&&t.kind==='expense').id"));t('واتمسح: «مسحته من هنا» مرة واحدة', x.w()==='del:ورق:600', x.w());x.ok(x.J('fileWait()[0].id'));t('وبيخلص', x.w()===''&&Object.keys(x.J('D.ofile.r')).length===0);
  const b=x.exp('حبر',300,'c1',{account:'card',cardFrom:'later'});x.edit(b,"draftO.account='ocash';draftO.cardFrom=undefined");t('لسه مااتسجلش واتغيّر حسابه: مستني مرة واحدة', x.w()==='new:حبر:300', x.w());
  const y=mk(), c=y.exp('ورق',500);y.ok(c);y.edit(c,"app.oKind('float')");t('المصروف بقى عهدة: بيتشال من الملف', y.w()==='del:ورق:500', y.w());
  y.edit(y.J("D.txns.find(t=>t.book==='office'&&t.kind==='float').id"),"app.oKind('expense');draftO.item='ورق';draftO.ocat='c1'");t('ورجع مصروف زي ما كان: مفيش تنبيه', y.w()==='', y.w());
  const z=mk();z.run("app.setBook('me');app.go('add');scan=Object.assign(scan0(),{stage:'review',merchant:'سوق',date:'2026-09-24',account:'cash',oitem:'أدوات',ocat:'c1',items:[{name:'عيش',amount:'50',cat:'grocery'},{name:'ورق',amount:'80',cat:'grocery',off:true}]});tab='scan';render();app.saveReceipt()");
  const w=z.w();z.ok(z.J('fileWait()[0].id'));const m=z.J("D.txns.find(t=>t.book==='me'&&t.kind==='expense').id");
  z.tick();z.run(`app.setBook('me');app.go('log');app.startTxnEdit(${E},'${m}');scan.account='card';app.saveReceipt()`);
  t('فاتورتي وفيها صنف للمكتب اتنقلت للكارت: مفيش تنبيه', w==='new:أدوات:80'&&z.J(`D.txns.some(t=>t.book==='me'&&t.kind==='expense'&&t.account==='card')`)&&z.w()==='', w+' / '+z.w());
  /* قديم من غير رقم عملية: رقم السطر مابيتغيرش */
  const o=mk({txns:[old('a')]});o.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'a');eTxn.account='cib';app.saveTxnEdit('a')`);t('القديم اتنقل لحساب تاني: مفيش تنبيه', o.J("D.txns[0].account")==='cib'&&o.w()==='', o.w());
});
block('مسح تصنيف', ()=>{
  const S=()=>mk({subs:[{id:'s',name:'موقع',amount:99,cur:'EGP',cycle:'monthly',next:'2026-09-25',account:'cib',owner:'office',ocat:'c1',payments:[]}]});
  const x=S();x.run("app.setBook('me');paySubFor='s';paySubDate='2026-09-25';paySubTake=false;app.confirmPaySub('s')");x.ok(x.J('fileWait()[0].id'));
  x.run("app.ocatDel('c1');subOffAll();save()");t('اشتراك المكتب راح «أخرى» وفضل عليها', x.w()===''&&x.J('D.subs[0].ocat')==='oother'&&x.J("D.txns.find(t=>t.sof&&t.kind==='expense'&&t.book==='office').ocat")==='oother', x.w());
  const e=S();e.run("app.ocatDel('c1')");t('اشتراك لسه مااتدفعش: تصنيفه برضه «أخرى»', e.J('D.subs[0].ocat')==='oother'&&e.J("D.ocats.some(c=>c.id==='oother')"));
  const y=mk(), a=y.exp('ورق',100);y.ok(a);y.run("app.ocatDel('c1')");y.edit(a,"draftO.onote='ملاحظة'");
  t('تعديل المصروف بعدها: بيفضل في «أخرى»', y.J("D.txns.find(t=>t.book==='office').ocat")==='oother'&&y.w()==='', y.w());
  y.run("Object.keys(D.ops).forEach(k=>{D.ops[k].d.ocat='c1';})");y.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'${a}')`);t('العملية لسه عليها التصنيف القديم: بناخده من السطر', y.J('draftO.ocat')==='oother');
  /* «أخرى» نفسها: مفيش تصنيف تاني تروحله، فمابتتمسحش وعليها مصاريف */
  const n0=JSON.stringify(x.J('[D.txns,D.subs,D.ocats,D.ofile,D.ops]'));x.run("app.ocatDel('oother')");t('«أخرى» عليها مصاريف: مابتتمسحش، ومفيش حاجة اتغيرت', JSON.stringify(x.J('[D.txns,D.subs,D.ocats,D.ofile,D.ops]'))===n0&&/مفيش تصنيف تاني/.test(x.J('_lastToast')), x.J('_lastToast'));
  const q=mk({ocats:[{id:'c1',label:'شركات'},{id:'oother',label:'أخرى'}]});q.run("app.ocatDel('oother')");t('و«أخرى» الفاضية بتتمسح', q.J('D.ocats.length')===1);
  /* تصنيف الاشتراك اتغيّر: اللي فات بيفضل على تصنيفه، والجاي على الجديد */
  const k=S();k.run("app.setBook('me');paySubFor='s';paySubDate='2026-09-25';paySubTake=false;app.confirmPaySub('s')");k.ok(k.J('fileWait()[0].id'));k.run("D.subs[0].ocat='c3';subOffAll();save()");t('تصنيف الاشتراك اتغيّر: اللي اتدفع بيفضل زي ما هو', k.w()===''&&k.J("D.txns.find(t=>t.sof&&t.kind==='expense').ocat")==='c1', k.w());
  const z=mk(), b=z.exp('حبر',100,'c3'), c=z.exp('ورق',50,'c3'), d=z.exp('كرسي',70,'c3');[b,c,d].forEach(i=>z.ok(i));z.run("app.fileCatTog('c3')");z.del(b);z.edit(c,"draftO.amount='60'");
  const w=z.w();z.run("app.ocatDel('c3')");t('تصنيف مقفول اتمسح: اللي كان مستخبي مابيظهرش', w===''&&z.w()==='', w+' / '+z.w());
  z.edit(d,"draftO.amount='75'");t('واللي في الملف زي ما هو لو اتعدل بعدها: «عدّله»', z.w()==='edit:كرسي:75', z.w());
});
block('أول فتح على جهازين', ()=>{
  const s=mk({txns:[old('a'),old('b'),old('d'),old('sh',{ocat:'shared'})]}).D();delete s.ofile;const base=cp(s);
  const mg=(l,r)=>{const m=mk(null,base);m.run(`D=syncMerge(${JSON.stringify(base)},${JSON.stringify(l)},${JSON.stringify(r)});normalizeData();sortTxns()`);return m;};
  const go=(n,fa,fb,want,more)=>{const A=mk(null,base);A.tick();fa(A);A.tick();
    /* B اتفتح بعد A */
    const raw=cp(base), B=mk(null,raw);B.run('D.ofile.at+=5000');if(fb)fb(B);const p=mg(A.D(),B.D()), q=mg(B.D(),A.D());
    t(n+' (الناحيتين زي بعض)', p.w()===want&&q.w()===want&&JSON.stringify(p.J('D.ofile.off'))===JSON.stringify(q.J('D.ofile.off'))&&JSON.stringify(Object.entries(p.J('D.ofile.r')).sort())===JSON.stringify(Object.entries(q.J('D.ofile.r')).sort())&&(!more||more(p)), p.w()+' // '+q.w());};
  const ed=(x,id,a)=>{x.tick();x.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'${id}');eTxn.amount='${a}';app.saveTxnEdit('${id}')`);};
  go('مسح وخلّص هنا، والتاني لسه بيتفتح', A=>{A.del('a');A.ok('a');},null,'');
  go('عدّل وخلّص هنا', A=>{ed(A,'b',150);A.ok('b');},null,'');
  go('فتح المشترك هنا', A=>A.run("app.fileCatTog('shared')"),null,'',m=>m.J('D.ofile.off').shared===undefined);
  go('عدّل هنا ولسه', A=>ed(A,'b',150),null,'edit:قديم b:150');
  go('عدّل وخلّص على التاني', A=>A.exp('ورق',10),B=>{ed(B,'d',120);B.ok('d');},'new:ورق:10');
  go('مسح وخلّص على التاني', A=>{},B=>{B.del('d');B.ok('d');},'');
  go('سجّل على التاني', A=>{},B=>{const i=B.exp('سلك',15);B.ok(i);B.exp('لمبة',20);},'new:لمبة:20');
  /* مصروف اتسجل على التاني قبل التحديث ولسه ماوصلش */
  {const A=mk(null,base), b2=cp(base);b2.txns.unshift(old('z'));const B=mk(null,b2);B.run('D.ofile.at+=5000');t('اللي اتسجل على التاني قبل التحديث: محسوب في الملف', mg(A.D(),B.D()).w()===''&&mg(B.D(),A.D()).w()==='');}
});
block('جهاز مسح التصنيف والتاني سجّل', ()=>{
  const x=mk(), a=x.exp('ورق',70), b=x.exp('حبر',40);const base=x.D(), A=mk(null,base), B=mk(null,base);
  A.tick();A.run("app.ocatDel('c1')");B.ok(a);
  const mg=(l,r)=>{const m=mk(null,base);m.run(`D=syncMerge(${JSON.stringify(base)},${JSON.stringify(l)},${JSON.stringify(r)});normalizeData();sortTxns()`);return m;}, p=mg(A.D(),B.D()), q=mg(B.D(),A.D());
  t('اللي اتسجل خلاص، والتاني لسه مستني', p.w()==='new:حبر:40'&&q.w()==='new:حبر:40'&&p.J('D.ofile.r')[a][1]==='oother', p.w()+' // '+q.w());
  B.edit(a,"draftO.ocat='c3'");const u=mg(A.D(),B.D()), v=mg(B.D(),A.D());t('والتاني غيّر تصنيفه بعد ما سجله: «عدّله» بتفضل', u.w()==='edit:ورق:70 | new:حبر:40'&&v.w()===u.w(), u.w()+' // '+v.w());
});
done();
