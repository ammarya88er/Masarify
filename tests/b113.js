// المرحلة 2 — الدفعة 1: «تقدر تصرف» من غير عائد الشهادات، ألوان وإشارات المبالغ، «الأكتر استخدامًا»،
// اسم المحل مايتكررش في السطر، الخانات من غير أمثلة، ونفس الكلام في كل الفورمات
const {boot,seed,t,done,r2}=require('./harness');
/* الكارت الكبير زي ما هو قبل ما تقسيم الدخل يبدأ */
require('./harness').boot.noSplit=1;
const NOW=Date.UTC(2026,11,6,9);
const strip=v=>v.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');

// --- عائد الشهادات: اللي نزل ولسه ماتحولش بيتشال، والتحويل للاستثمار بيقلله
{const inv={id:'inv',name:'استثمار',atype:'invest',opening:0,scope:'me'};
  const base=[{id:'sal',book:'me',kind:'income',amount:9000,account:'cib',date:'2026-11-25',salary:true}];
  const ci=(id,d,a)=>({id,book:'me',kind:'income',amount:a,account:'cib',date:d,icat:'certint',note:'شهادة — عائد'});
  const mk=tx=>boot(seed({accounts:seed().accounts.concat([inv]),txns:base.concat(tx)}),NOW);
  let x=mk([ci('c1','2026-11-12',100),ci('c2','2026-11-13',50)]);
  let c=JSON.parse(x.run("JSON.stringify(spendCalc())"));
  t('عائد نزل ومااتحولش: 150 بيتشال من الرقم', c.ci===150&&c.x===r2(c.liquid-150-c.X.reduce((a,i)=>a+i.amt,0)),c.ci);
  x=mk([ci('c1','2026-11-12',100),ci('c2','2026-11-13',50),{id:'tr',book:'me',kind:'transfer',amount:120,account:'cib',to:'inv',date:'2026-11-17'}]);
  t('تحويل 120 للاستثمار: فاضل 30', x.run("certIntUnmoved()")===30);
  x=mk([{id:'tr',book:'me',kind:'transfer',amount:500,account:'cib',to:'inv',date:'2026-11-10'},ci('c1','2026-11-12',100)]);
  t('تحويل قبل العائد مابيمسحوش', x.run("certIntUnmoved()")===100);
  x=mk([ci('c1','2026-11-12',100),{id:'tr',book:'me',kind:'transfer',amount:500,account:'cib',to:'inv',date:'2026-11-20'},ci('c2','2026-11-21',40)]);
  t('تحويل أكبر من العائد مابيخليهوش بالسالب', x.run("certIntUnmoved()")===40);
  x.run("app.go('home');app.go('assets');aOpen={x:1,c:1,r:1};render();");
  t('سطر «عائد شهادات لسه ماتحولش» ظاهر في التفاصيل', strip(x.V()).indexOf('عائد شهادات لسه ماتحولش')>-1);
  x=mk([ci('c1','2026-11-12',100),{id:'cb',book:'me',kind:'settle',dir:'out',amount:5000,account:'cib',date:'2026-11-20',certBuy:'k1',note:'شراء شهادة'}]);
  t('شراء شهادة من البنك بيتحسب نقل للعائد', x.run("certIntUnmoved()")===0);
  x=mk([{id:'o1',book:'office',kind:'float',amount:100,account:'cib',date:'2026-11-12',icat:'certint'}]);
  t('دخل الدفتر التاني مالوش دعوة', x.run("certIntUnmoved()")===0);
}

// --- الألوان والإشارات
{const tx=[
  {id:'col',book:'me',kind:'expense',amount:-200,cat:'lentcat',account:'cib',date:'2026-12-01',note:'تحصيل من حد'},
  {id:'loss',book:'me',kind:'yield',amount:-27.02,account:'cib',date:'2026-12-02',note:'فرق المراجعة'},
  {id:'zero',book:'me',kind:'expense',amount:0,cat:'food',account:'card',date:'2026-12-03',note:'محل'},
  {id:'exp',book:'me',kind:'expense',amount:45,cat:'food',account:'cash',date:'2026-12-04',note:'أكل'},
  {id:'inc',book:'me',kind:'income',amount:300,account:'cib',date:'2026-12-04',icat:'other_in',note:'دخل'}];
  const x=boot(seed({txns:tx}),NOW);
  const row=id=>x.run("txnRow(D.txns.find(t=>t.id==='"+id+"'))");
  const amt=id=>{const m=row(id).match(/<span class="a" style="color:([^"]+)">([\s\S]*?)<\/span>\s*<\/div>/);return m?[m[1],strip(m[2]).trim()]:null;};
  t('التحصيل أخضر وبـ«+»', amt('col')[0]==='var(--mint)'&&amt('col')[1]==='+200'&&row('col').indexOf('↑')>-1,amt('col'));
  t('الخسارة حمرا وبـ«−» (مش «+-»)', amt('loss')[0]==='var(--clay)'&&amt('loss')[1]==='−27.02',amt('loss'));
  t('الصفر من غير إشارة (مش «-0»)', amt('zero')[0]==='var(--muted)'&&amt('zero')[1]==='0',amt('zero'));
  t('المصروف أحمر بـ«−» والدخل أخضر بـ«+»', amt('exp')[1]==='−45'&&amt('exp')[0]==='var(--clay)'&&amt('inc')[1]==='+300'&&amt('inc')[0]==='var(--mint)');
  t('مفيش «+-» ولا «-0» ولا «−0» في أي سطر', !/\+-|[-−]0(?![.\d])/.test(tx.map(t=>strip(row(t.id))).join(' ')));
}

// --- «الأكتر استخدامًا»: الرسوم والاشتراكات والتحصيلات واللي البرنامج سجله لوحده مش داخلين
{const tx=[];let k=0;const add=(o,n)=>{for(let i=0;i<n;i++)tx.push(Object.assign({id:'t'+(k++),book:'me',kind:'expense',amount:10,account:'cash',date:'2026-12-01'},o));};
  add({cat:'fees',note:'رسوم'},9);add({cat:'subs',note:'اشتراك'},9);add({cat:'lentcat',amount:-5},9);
  add({cat:'snacks',insFee:true},9);
  add({cat:'grocery'},3);add({cat:'transport'},2);add({cat:'bills'},1);
  const x=boot(seed({txns:tx}),NOW);const top=JSON.parse(x.run("JSON.stringify(catsByUse().map(c=>c.id))"));
  t('الرسوم والاشتراكات والتحصيلات برّه الأكتر استخدامًا', top.indexOf('fees')<0&&top.indexOf('subs')<0&&top.indexOf('lentcat')<0,top);
  t('اللي اخترته بنفسك بالترتيب', top.slice(0,3).join()==='grocery,transport,bills'&&top.indexOf('snacks')<0,top);
}

// --- اسم المحل مايتكررش في السطر
{const x=boot(seed({txns:[{id:'a',book:'me',kind:'expense',amount:50,cat:'food',account:'card',date:'2026-12-01',note:'سوبر ماركت',merchant:'سوبر ماركت',place:'سوبر ماركت'},
    {id:'b',book:'me',kind:'expense',amount:50,cat:'repair',account:'cib',date:'2026-12-01',note:'تصليح',place:'ورشة'}]}),NOW);
  const s=strip(x.run("txnRow(D.txns[0])"));
  t('المحل اللي هو العنوان مش مكرر', s.split('سوبر ماركت').length===2,s);
  t('المحل المختلف عن العنوان ظاهر', strip(x.run("txnRow(D.txns[1])")).indexOf('ورشة')>-1);
}

// --- الخانات والكلام
{const src=require('fs').readFileSync(__dirname+'/s0.js','utf8');
  t('مفيش خانة فيها مثال محدد', !/placeholder="[^"]*(مثلًا|زي |فلان|ثاندر|اسم المحل أو المكان)/.test(src)&&!/inp\('\w+','زي /.test(src));
  t('مفيش زرار حفظ «سجّل …»', !/<button class="btn"[^>]*>(\$\{[^}]*\})?سجّل/.test(src)&&src.indexOf("'سجّل القسط'")<0);
  t('«دفعت من إيه؟» بدل «دافع» و«اتدفعت»', src.indexOf('دافع من إيه')<0&&src.indexOf('اتدفعت من إيه')<0);
  t('مفيش زرار حفظ مكتوب عليه «سجّل»', !/<button class="btn"[^>]*>سجّل</.test(src));
  t('«المكان (اختياري)» و«اسم المحل (اختياري)» اتوحدوا', src.indexOf('>المكان (اختياري)<')<0&&src.indexOf('اسم المحل (اختياري)')<0);
  const x=boot(seed(),NOW);x.run("app.go('add');");let v=x.V();
  t('فورم الإضافة: «دفعت من إيه؟» و«المحل أو المكان (اختياري)»', v.indexOf('دفعت من إيه؟')>-1&&v.indexOf('المحل أو المكان (اختياري)')>-1);
  x.run("app.setBook('office');app.go('add');");v=x.V();
  t('فورم المكتب: «دفعت من إيه؟»', v.indexOf('دفعت من إيه؟')>-1,strip(v).slice(0,300));
}

// --- رأس اليوم في السجل: لو اللي رجعلك أكتر من المصروف يبقى «راجع» أخضر
{const x=boot(seed({txns:[{id:'c',book:'me',kind:'expense',amount:-200,cat:'lentcat',account:'cib',date:'2026-12-01',note:'تحصيل'},
    {id:'e',book:'me',kind:'expense',amount:20,cat:'grocery',account:'cash',date:'2026-12-01',note:'عيش'}]}),NOW);
  x.run("app.go('log');");const v=x.V();
  t('مفيش «مصروف -» في رأس اليوم', !/مصروف <span class="n">-/.test(v)&&/color:var\(--mint\)">راجع <span class="n">180/.test(v));
  x.run("app.startTxnEdit({stopPropagation(){}},'e');");const w=x.V();
  t('فورم التعديل: «دفعت من إيه؟» و«المحل أو المكان (اختياري)»', w.indexOf('دفعت من إيه؟')>-1&&w.indexOf('المحل أو المكان (اختياري)')>-1);
}
// --- على بياناتك: الأرقام
{let d=null;try{d=require('./backup.json');}catch(e){}
  if(d){const x=boot(d,NOW);const c=JSON.parse(x.run("JSON.stringify(spendCalc())"));
    t('بياناتك: «تقدر تصرف» اتحسب من غير عائد الشهادات', typeof c.x==='number'&&c.I===undefined&&c.ci>=0,c.ci);
    const rows=strip(x.run("D.txns.slice(0,300).map(t=>txnRow(t)).join('')"));
    t('بياناتك: مفيش «+-» ولا «-0» في أول 300 حركة', !/\+-|[-−]0(?![.\d,])/.test(rows));}
}
done();
