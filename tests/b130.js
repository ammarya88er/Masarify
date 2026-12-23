// رقم الشهادة (اختياري): في الإضافة و«عدّل»، تحت الاسم، وجنب سطور العائد في السجل وتفاصيل الشهر في الرسم
const {boot,seed,t,done,chOpen}=require('./harness');
const NOW=Date.UTC(2026,10,10,9);   // 10 نوفمبر
const per=(run,d)=>{const M=JSON.parse(run("JSON.stringify(astChart())"));return M&&M.find(p=>d>=p.from&&d<=p.to);};
const grpOf=G=>Object.values(G||{}).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v));
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
{
  const {run,V}=boot(seed({salDay:27,txns:[{id:'sl',book:'me',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-10-20'}]}),NOW);
  t('بيلم الحروف والأرقام بس، والأرقام إنجليزي', run("certNoFix(' ٤٥٦-ab/7 ')")==='456ab7');
  run("app.go('assets');app.setAtab('certs');app.toggleCert();");
  t('الحقل في فورم الإضافة', strip(V()).indexOf('رقم الشهادة (اختياري)')>-1);
  run("app.certSet('type','deposit');");
  t('الوديعة: «رقم الوديعة»', strip(V()).indexOf('رقم الوديعة (اختياري)')>-1);
  run("app.certSet('type','cert');app.certSet('no',certNoFix('٧٨٩XY'));app.certBank('cib');app.certDed(false);app.certSet('amount','10000');app.certSet('monthly','120');app.certSet('start','2026-10-03');app.addCert();");
  const c=JSON.parse(run("JSON.stringify(D.certs[0])"));
  t('اتحفظ الرقم والاسم زي ما هو', c.no==='789XY'&&/^شهادة \d/.test(c.name), JSON.stringify(c));
  t('الفورم اتفضى', run("certDraft.no")==='');
  run("app.setAtab('certs');");
  t('تحت الاسم في «الشهادات»', strip(V()).indexOf('رقم 789XY')>-1);
  // عائد بيتسجل بـ«نزل»
  run(`certPayEarly(D.certs[0],'2026-11-03',120);sortTxns();save();app.go('log');`);
  t('جنب سطر العائد في السجل', strip(V()).indexOf('رقم 789XY')>-1);
  const g=grpOf(per(run,'2026-11-03').A);
  t('في تفاصيل الفترة', g.length===1&&g[0].no==='789XY', JSON.stringify(g));
  run("achM='2026-10-20';app.go('assets');");
  t('في الرسم: مستخبي لحد ما تفتح «دخلك من أصولك»', strip(V()).indexOf('رقم 789XY')<0);
  chOpen(run,V);t('ظاهر في الرسم لما تفتحه', strip(V()).indexOf('رقم 789XY')>-1);
  // «عدّل»: تغيير ومسح
  run(`app.setAtab('certs');app.startCertEdit(D.certs[0].id);`);
  t('الحقل في «عدّل»', strip(V()).indexOf('رقم الشهادة (اختياري)')>-1);
  run(`document.getElementById('cno').value='١٢A';document.getElementById('camt').value='10000';document.getElementById('cmo').value='120';app.saveCertEdit(D.certs[0].id);`);
  t('«عدّل» غيّر الرقم وما غيرش الباقي', run("D.certs[0].no")==='12A'&&run("D.certs[0].amount")===10000&&run("D.certs[0].monthly")===120);
  run(`app.startCertEdit(D.certs[0].id);document.getElementById('cno').value='';app.saveCertEdit(D.certs[0].id);`);
  t('فضّيته: الرقم اتشال', run("'no' in D.certs[0]")===false);
  run("app.go('log');");
  t('من غير رقم: مفيش «رقم» في السجل', strip(V()).indexOf(' رقم ')<0);
}
{ // سطر عائد من غير ربط (شهادة اتمسحت وجت مكانها واحدة بنفس الاسم): مالوش رقم، في السجل والرسم
  const s=seed({salDay:27,txns:[{id:'sl',book:'me',kind:'income',salary:true,amount:9000,account:'cib',date:'2026-09-20'},{id:'o1',book:'me',kind:'income',icat:'certint',amount:50,account:'cib',date:'2026-10-07',note:'شهادة 1 — عائد'}]});
  s.certs=[{id:'k1',name:'شهادة 1',type:'cert',amount:5000,monthly:50,start:'2026-01-07',account:'cib',bank:'cib',end:'',covered:'2026-10',payments:[],no:'A1'}];
  const {run,V}=boot(s,NOW);
  t('مش بيتربط بالاسم', run("certOfTxn(D.txns.find(x=>x.id==='o1'))")===null);
  run("app.go('log');");
  t('مفيش رقم في السجل', strip(V()).indexOf('رقم A1')<0);
  t('ولا في تفاصيل الفترة', !grpOf(per(run,'2026-10-07').A).some(g=>g.no));
  t('الرقم أقصاه 25 حرف', run("certNoFix('A'.repeat(40)).length")===25);
}
done();
