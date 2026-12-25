// إعدادات بتستنى «احفظ»: مجموعات التقرير، واختيار فلتر الهوا. و«كان اسمه» في تنبيه ملف الحساب
const {boot,seed,t,done}=require('./harness');
const NOW=Date.UTC(2026,8,25,12), J=JSON.stringify, E='{stopPropagation(){}}';
const txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const GR=()=>[{id:'g1',name:'مطبوعات',items:['ورق','حبر']},{id:'g2',name:'ضيافة',items:['شاي']}];
const EX=[{id:'e1',book:'office',kind:'expense',amount:100,account:'ocash',date:'2026-09-20',item:'ورق',ocat:'c1',note:'ورق'},
  {id:'e2',book:'office',kind:'expense',amount:50,account:'ocash',date:'2026-09-21',item:'ورق A4',ocat:'c1',note:'ورق A4'}];
function mk(o){const x=boot(JSON.parse(J(seed(Object.assign({groups:GR(),txns:EX},o)))),NOW);x.J=c=>JSON.parse(x.run('JSON.stringify('+c+')')||'null');
  x.g=()=>x.J('D.groups.map(g=>g.name+":"+g.items.join("+"))').join(' | ');x.dis=()=>x.doc.getElementById('grpsave').disabled||/id="grpsave" disabled/.test(x.V());
  x.open=()=>x.run("app.setBook('office');app.openSet('groups');app.editGroup('g1')");x.lines=()=>x.J("officeReport('2000-01-01','2099-01-01').items.map(i=>i.item+' '+i.sum)").join(' | ');return x;}
const block=(n,f)=>{try{f();}catch(e){t(n+': وقع — '+String(e&&e.stack||e).slice(0,400),false);}};
const G0='مطبوعات:ورق+حبر | ضيافة:شاي';

block('المجموعة وهي بتتعدل', ()=>{
  const x=mk(), d=x.run('localStorage.getItem("masarify:v3")');x.open();x.run("app.grpSet('طباعة');app.grpItem(0,'ورق A4');app.grpAddItem();app.grpItem(2,'دباسة');app.grpDelItem(1)");
  t('كتب ومسح وضاف من غير «احفظ»: ولا حاجة اتغيرت', x.g()===G0&&x.lines()==='مطبوعات 100 | ورق A4 50', x.g()+' / '+x.lines());
  t('ولا اتخزنت على الموبايل', x.run('localStorage.getItem("masarify:v3")')===d);
  t('والشاشة فيها اللي بيكتبه', ['طباعة','ورق A4','دباسة'].every(v=>x.V().indexOf('value="'+v+'"')>0)&&x.V().indexOf('value="حبر"')<0);
  x.run("app.setBook('office');app.go('home');app.openSet('groups')");t('خرج من الصفحة: اللي كتبه راح والمجموعة زي ما هي', x.g()===G0&&x.J('grpD')===null);
  x.open();x.run("app.grpSet('طباعة');app.editGroup('g1')");t('«إلغاء»: زي ما هي', x.g()===G0);x.open();t('وفتحها تاني بالاسم المتسجل', x.V().indexOf('value="مطبوعات"')>0);
  x.run("app.grpSet('طباعة');app.grpItem(0,'ورق A4');app.saveGroup()");t('«احفظ»: اتحفظت، والتقرير اتجمع بالجديد', x.g()==='طباعة:ورق A4+حبر | ضيافة:شاي'&&x.lines()==='ورق 100 | طباعة 50', x.g()+' / '+x.lines());
});
block('بند مكرر', ()=>{
  const x=mk();x.open();t('«احفظ» مفتوح', !x.dis());x.run("app.grpItem(1,'شاي')");t('وهو بيكتب بند موجود في مجموعة تانية: «احفظ» مقفول', x.dis());
  x.run('render()');t('وسطر بيقول ليه', x.dis()&&/«شاي» موجود في مجموعة «ضيافة»/.test(txt(x.V())));x.run('app.saveGroup()');t('والحفظ بيرفض', x.g()===G0, x.g());
  x.run("app.grpItem(1,'شاي أخضر')");t('كمّل الكتابة: اتفتح', !x.doc.getElementById('grpsave').disabled);
  x.run("app.grpAddItem();app.grpItem(2,'ورق');app.grpAddItem();app.saveGroup()");t('نفس البند مرتين وبند فاضي: مرة واحدة', x.g()==='مطبوعات:ورق+شاي أخضر | ضيافة:شاي', x.g());
  x.open();x.run("app.grpAddNamed('ورق A4');app.grpAddNamed('ورق A4')");t('اختار من بنوده مرتين: مرة', x.J('grpD.items').join()==='ورق,شاي أخضر,ورق A4');
});
block('اتغيرت من برا وهي مفتوحة', ()=>{
  const x=mk();x.open();x.run("app.grpSet('طباعة');D.groups[0].items=['ورق','حبر','ملفات'];save();render()");
  t('البنود الجديدة ظهرت والاسم اللي كتبه فضل', x.V().indexOf('value="ملفات"')>0&&x.V().indexOf('value="طباعة"')>0);
  x.run('app.saveGroup()');t('والحفظ مارجّعش القديم', x.g()==='طباعة:ورق+حبر+ملفات | ضيافة:شاي', x.g());
  x.open();x.run("app.grpSet('حاجة');D.groups=D.groups.filter(g=>g.id!=='g1');save();render();app.saveGroup()");t('اتمسحت من برا: مابترجعش', x.g()==='ضيافة:شاي', x.g());
});
block('فلتر الهوا', ()=>{
  const x=mk({vehicles:[{id:'v1',name:'العربية',maint:{oil:5000,gear:10000,filter:'oil',warn:200}}]});const c=()=>x.J('D.vehicles[0].maint');
  x.run("app.setBook('me');app.go('wallet');app.goVeh&&app.goVeh('v1');app.mCfgToggle();app.mCfgFil('v1','km')");
  t('اختار «كل كام كيلو» من غير «احفظ»: ماتغيرش', c().filter==='oil', c().filter);t('والخانة ظهرت', /id="mc_filterKm"/.test(x.V()));
  x.run("app.go('home');app.goVeh('v1')");t('خرج ورجع: على المتسجل', x.J('mCfgF')===null&&(!/id="mc_oil"/.test(x.V())||!/id="mc_filterKm"/.test(x.V())));
  x.run("mCfgOpen=true;app.mCfgFil('v1','km')");x.doc.getElementById('mc_filterKm').value='';x.run("app.mCfgSave('v1')");t('من غير كام كيلو: مابيتحفظش', c().filter==='oil');
  x.doc.getElementById('mc_filterKm').value='3000';x.run("app.mCfgSave('v1')");t('«احفظ»: اتحفظ', c().filter==='km'&&Number(c().filterKm)===3000, J(c()));
});
block('«كان اسمه» في ملف الحساب', ()=>{
  const x=mk({groups:[],txns:[]});const al=()=>{x.run("app.setBook('office');app.go('home');alertsOpen=true;render()");return x.V().split('<div class="alert').filter(h=>/في ملف الحساب/.test(h)).map(h=>txt('<i '+h).split(/(سجلته|عدّلته)/)[0]);};
  const add=(n,a)=>{x.run(`app.setBook('office');app.go('add');Object.assign(draftO,newDraftO(),{kind:'expense',account:'ocash',date:'2026-09-24',item:'${n}',amount:'${a}',ocat:'c1',hasFee:false});draftO.ocatPicked=true;app.oSave()`);return x.J("D.txns.find(t=>t.item==='"+n+"').id");};
  const ed=(id,js)=>x.run(`app.setBook('office');app.go('log');app.startTxnEdit(${E},'${id}');${js};app.oSave()`);
  const id=add('طابعة',700);t('أول مرة: من غير «كان اسمه»', al().length===1&&!/كان اسمه/.test(al()[0]), al().join());x.run(`app.fileOk('${id}')`);
  ed(id,"draftO.item='طابعة ألوان'");t('الاسم بس اتغير: مفيش تنبيه', !al().length, al().join());
  ed(id,"draftO.amount='750'");t('وبعدها المبلغ: التنبيه فيه الاسم القديم والمبلغ القديم', al().length===1&&/كان اسمه « ?طابعة ?»/.test(al()[0])&&/طابعة ألوان/.test(al()[0])&&/700/.test(al()[0])&&/750/.test(al()[0]), al().join());
  ed(id,"draftO.item='طابعة'");t('رجع لاسمه: «كان اسمه» راحت والمبلغ لسه', al().length===1&&!/كان اسمه/.test(al()[0])&&/750/.test(al()[0]), al().join());
});
done();
