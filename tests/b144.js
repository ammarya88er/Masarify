// الدفعة 1 (19 ديسمبر): صف الكارت «متاح» الأول وبعده «عليك» الأصغر وبعدهم الشريط،
// وتنبيهين «المصاريف خلصت» و«الالتزامات خلصت»: أول التنبيهات، الصف بخلفية حمرا فاتحة، العنوان أحمر، من غير «شوف»
const {boot,seed,t,done}=require('./harness');
const fs=require('fs');
const H=fs.readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const tx=o=>Object.assign({book:'me',kind:'expense',account:'cash',date:'2026-09-21',note:'',cat:'other'},o);
const add=(run,o)=>run(`D.txns.unshift(${JSON.stringify(o)});stampQ();`);

// --- «عليك» أصغر: 11.5 والرقم 12.5
t('«عليك» 11.5px والرقم 12.5px', /\.owe2\{[^}]*font-size:11\.5px;/.test(H)&&/\.owe2 b\{[^}]*font-size:12\.5px;/.test(H));
t('الخلفية الحمرا الفاتحة على الصف كله والعنوان أحمر', /\.alert\.neg\{[^}]*background:color-mix\(in srgb,var\(--clay\) 10%,transparent\);\}/.test(H)&&/\.alert\.neg \.t\{color:var\(--clay\);\}/.test(H));

{ /* 2,500.75 على الكارت، الحد 42,000 → متاح 39,499.25 */
  const {run,V}=boot(seed({txns:[tx({id:'e',amount:2500.75,account:'card',date:'2026-09-20'})]}));
  run("app.go('home');");let v=V();
  const row=(v.match(/<div class="hacc"><div class="hr"><span>[^]*?<\/span><\/div>\s*<\/div>/g)||[]).find(r=>r.indexOf('owe2')>-1)||'';
  const iA=row.indexOf('متاح'), iO=row.indexOf('عليك'), iS=row.indexOf('سدد'), iB=row.indexOf('cbar');
  t('الرئيسية: الاسم ← متاح ← عليك', iA>-1&&iA<iO&&/متاح <span class="n">39,499\.25<\/span> من <span class="n">42,000<\/span><\/span><span class="owe2">عليك <b>2,500\.75<\/b><\/span><\/span>/.test(row), row.slice(0,500));
  t('الرئيسية: «سدد» على الشمال والشريط تحت الكل', iS>iO&&iB>iS, row);
  run("app.go('wallet');app.setWtab('accounts');");v=V();
  const w=(v.match(/<div class="arow"[^]*?<\/div>/g)||[]).find(r=>r.indexOf('owe2')>-1)||'';
  const wA=w.indexOf('متاح'), wO=w.indexOf('عليك <b>'), wT=w.indexOf('class="track"');
  t('المحفظة: الاسم ← متاح ← عليك ← الشريط', wA>-1&&wA<wO&&wO<wT, w.slice(0,600));
  t('المحفظة: «متاح» مرة واحدة بس', w.split('متاح').length===2&&/متاح <span class="n">39,499\.25<\/span> من <span class="n">42,000<\/span>/.test(w));
  t('المحفظة: «سدد» على الشمال', w.indexOf("app.startPayCard('card')\">سدد")>wT);
}
{ // مفيش حاجة على الكارت: «متاح» والشريط و«0»، من غير «عليك»
  const {run,V}=boot(seed({txns:[]}));
  run("app.go('home');");let v=V();
  t('الرئيسية: متاح 42,000 من 42,000 من غير عليك', /متاح <span class="n">42,000<\/span> من <span class="n">42,000<\/span>/.test(v)&&v.indexOf('owe2')<0);
  run("app.go('wallet');app.setWtab('accounts');");v=V();
  const w=(v.match(/<div class="arow"[^]*?<\/div>/g)||[]).find(r=>r.indexOf('متاح')>-1)||'';
  t('المحفظة: متاح مرة واحدة والشريط، من غير عليك', w.split('متاح').length===2&&w.indexOf('class="track"')>w.indexOf('متاح')&&w.indexOf('owe2')<0, w.slice(0,400));
}

// --- «المصاريف خلصت»: أول التنبيهات حتى قبل حاجة مطلوبة النهارده
{ const s=seed({subs:[{id:'u1',name:'اشتراك',amount:150,cur:'EGP',cycle:'monthly',next:'2026-09-25',account:'cib',cat:'subs',payments:[],dues:[]}],txns:[]});
  const {run,V}=boot(s);
  add(run,tx({id:'x1',amount:18300,account:'cib'}));
  const p=JSON.parse(run("JSON.stringify(partsView())"));
  t('المصاريف بالسالب', p.e<-0.004, JSON.stringify(p.P));
  run("app.go('home');alertsOpen=true;render();");const v=V();
  const rows=v.match(/<div class="alert[ "][^]*?(?=<div class="alert[ "]|<\/div><\/div>\s*$|$)/g)||[];
  const first=(v.match(/<div class="alert[^"]*">/)||[''])[0];
  t('أول تنبيه هو «المصاريف خلصت» بخلفية حمرا', first==='<div class="alert neg">'&&strip(v.slice(v.indexOf(first))).trim().indexOf('المصاريف خلصت')===0, strip(v.slice(v.indexOf('محتاج انتباهك'),v.indexOf('محتاج انتباهك')+300)));
  t('فيه تنبيه مطلوب النهارده تحته', /المصاريف خلصت[^]*اشتراك/.test(strip(v.slice(v.indexOf('محتاج انتباهك')))));
  const neg=v.slice(v.indexOf('<div class="alert neg">'));const one=neg.slice(0,neg.indexOf('</div>')+6);
  t('من غير زرار «شوف»', one.indexOf('<button')<0&&v.indexOf('partsGo')<0&&!/شوف/.test(strip(one)), one);
  t('النقطة حمرا والرقم بالسالب', /<span class="rail" data-g="0" data-d="" style="background:var\(--clay\)"><\/span>/.test(one)&&/بالسالب <span class="n">[\d,.]+<\/span> لحد المرتب/.test(one));
  t('«المصاريف خلصت» مش مكررة', v.split('المصاريف خلصت').length===2);
}
// --- «الالتزامات خلصت»: نفس الشكل
{ const s=seed({subs:[{id:'u1',name:'اشتراك',amount:300,cur:'EGP',cycle:'monthly',next:'2026-09-28',account:'cib',cat:'subs',payments:[],dues:[]}],
    txns:[tx({id:'s0',kind:'income',salary:true,amount:2000,account:'cib',date:'2026-09-01'})]});
  const {run,V}=boot(s);
  add(run,tx({id:'b1',cat:'bills',amount:300,account:'cib',date:'2026-09-23'}));
  t('الالتزامات خلصت', run("partsOut()").indexOf('l')>-1);
  run("app.go('home');alertsOpen=true;render();");const v=V();
  const i=v.indexOf('الالتزامات خلصت'), st=v.lastIndexOf('<div class="alert',i);
  t('صفها بخلفية حمرا ومن غير زرار', v.slice(st,st+23)==='<div class="alert neg">'&&v.slice(st,v.indexOf('</div>',i)).indexOf('<button')<0, v.slice(st,st+300));
  const firstAlert=v.indexOf('<div class="alert');
  t('في أول التنبيهات', firstAlert===st||v.slice(firstAlert,st).indexOf('<div class="alert neg">')===0, strip(v.slice(firstAlert,firstAlert+300)));
}
// --- المكتب: مفيش التنبيهين
{ const {run,V}=boot(seed({txns:[]}));
  add(run,tx({id:'x1',amount:18300,account:'cib'}));
  run("app.setBook('office');app.go('home');alertsOpen=true;render();");
  t('المكتب: مفيش «المصاريف خلصت»', V().indexOf('المصاريف خلصت')<0&&V().indexOf('alert neg')<0);
}
// --- كارت من غير حد: «عليك» و«سدد» في المحفظة زي الرئيسية، ومفيش تنبيه «بالسالب»
{ const s=seed({txns:[tx({id:'e2',amount:1234.5,account:'c2',date:'2026-09-20'})]});
  s.accounts.push({id:'c2',name:'كارت تاني',opening:0,credit:true,atype:'credit',scope:'me',secured:[]});
  const {run,V}=boot(s);
  t('عليه 1,234.50', run("cardDebt(D.accounts.find(a=>a.id==='c2'))")===1234.5);
  run("app.go('home');alertsOpen=true;render();");let v=V();
  t('الرئيسية: عليك 1,234.50 و«سدد»', v.indexOf('عليك <b>1,234.50</b>')>-1&&v.indexOf("payCardGo('c2')")>-1);
  t('مفيش تنبيه «كارت تاني بالسالب»', strip(v).indexOf('كارت تاني بالسالب')<0);
  run("app.go('wallet');app.setWtab('accounts');");v=V();
  const w=(v.match(/<div class="arow"[^]*?<\/div>/g)||[]).find(r=>r.indexOf('كارت تاني')>-1)||'';
  t('المحفظة: عليك 1,234.50 و«سدد»، من غير الرقم بالسالب ولا «متاح»', w.indexOf('عليك <b>1,234.50</b>')>-1&&w.indexOf("startPayCard('c2')")>-1&&w.indexOf('-1,234.50')<0&&w.indexOf('متاح')<0, w.slice(0,500));
}
{ // حساب عادي بالسالب: التنبيه لسه موجود
  const {run,V}=boot(seed({txns:[tx({id:'e3',amount:999999,account:'cash'})]}));
  run("app.go('home');alertsOpen=true;render();");
  t('الكاش بالسالب: التنبيه موجود', /بالسالب غالبًا فيه عملية ناقصة/.test(strip(V())));
}
done();
