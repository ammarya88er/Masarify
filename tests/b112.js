// توحيد الأسامي: مفاتيح التخزين على الموبايل masareef: → masarify: (نسخ، تأكيد، وبعدين مسح القديم)،
// وملف المزامنة data/masareef-data.json → data/masarify-data.json، واسم نسخة البيانات والتقرير وكاش البرنامج
const fs=require('fs'),path=require('path');
const {boot,seed,t,done}=require('./harness');
const tick=async(n)=>{for(let i=0;i<(n||30);i++)await new Promise(r=>setImmediate(r));};
const NOW=Date.UTC(2026,11,4,9);
const TX=[{id:'a1',book:'me',kind:'expense',amount:100,cat:'food',account:'cash',date:'2026-12-01'}];
const html=fs.readFileSync(process.env.MASARIFY_HTML||path.join(__dirname,'../index.html'),'utf8');
const oldKeys=st=>Object.keys(st).filter(k=>k.indexOf('masareef:')===0);
const newKeys=st=>Object.keys(st).filter(k=>k.indexOf('masarify:')===0);

(async()=>{
// --- موبايل عليه المفاتيح القديمة بس
{const S=seed({txns:TX,_sv:7});
  const raw={'masareef:v3':JSON.stringify(S),'masareef:apikey':'sk-x','masareef:theme':'light','masareef:book':'office',
    'masareef:ghtoken':'TOK','masareef:ghrepo':'me/notes','masareef:ghbase':'{"__g":"repo:me/notes","d":{}}',
    'masareef:alertsSeen:me':'["a"]','masareef:alertsSeen:office':'["b"]','masareef:imgq':'{}','masareef:noinstall':'2026-12-01','other:key':'x'};
  /* أول قيمة اتكتبت في كل اسم جديد (قبل ما البرنامج نفسه يحفظ حاجة) */
  const first={};boot.raw=raw;boot.lsHook=(ls)=>{const set=ls.setItem;ls.setItem=function(k,v){if(!(k in first))first[k]=String(v);return set.call(this,k,v);};};
  const x=boot(null,NOW);
  t('المفاتيح القديمة اتمسحت كلها', oldKeys(x.store).length===0,oldKeys(x.store).join(','));
  t('كل مفتاح اتنقل بنفس قيمته بالظبط', Object.keys(raw).filter(k=>k.indexOf('masareef:')===0).every(k=>first['masarify:'+k.slice(9)]===raw[k]));
  t('مفتاح مالوش علاقة مااتلمسش', x.store['other:key']==='x');
  t('البرنامج بيستخدم الأسامي الجديدة', x.run("SKEY")==='masarify:v3'&&x.run("AKEY")==='masarify:apikey'&&x.run("ASEEN")==='masarify:alertsSeen:');
  t('البيانات اتحملت', x.run("D.txns.length")===1&&x.run("D.txns[0].id")==='a1');
  t('المزامنة لسه مربوطة', x.run("ghRepo")==='me/notes'&&x.run("ghToken")==='TOK');
  x.run("D.txns.push({id:'a2',book:'me',kind:'expense',amount:5,cat:'food',account:'cash',date:'2026-12-02'});save();");
  t('الحفظ بيكتب في الاسم الجديد بس', JSON.parse(x.store['masarify:v3']).txns.length===2&&!('masareef:v3' in x.store));}

// --- الموبايل مليان: النسخ فشل → يفضل على القديم ومايمسحش حاجة
{const S=seed({txns:TX});const raw={'masareef:v3':JSON.stringify(S),'masareef:apikey':'sk-x'};
  boot.raw=raw;boot.lsHook=(ls)=>{const set=ls.setItem;ls.setItem=function(k,v){if(k==='masarify:v3')throw new Error('QuotaExceeded');return set.call(this,k,v);};};
  const x=boot(null,NOW);
  t('فشل: القديم كله موجود زي ما هو', JSON.parse(x.store['masareef:v3']).txns[0].id==='a1'&&x.store['masareef:apikey']==='sk-x');
  t('فشل: مفيش نسخ جديدة متسابة', newKeys(x.store).length===0,newKeys(x.store).join(','));
  t('فشل: البرنامج شغال على الأسامي القديمة', x.run("SKEY")==='masareef:v3'&&x.run("D.txns.length")===1);
  x.run("D.txns.push({id:'a2',book:'me',kind:'expense',amount:5,cat:'food',account:'cash',date:'2026-12-02'});save();");
  t('فشل: الحفظ بيكتب في القديم', JSON.parse(x.store['masareef:v3']).txns.length===2);}

// --- النسخة طلعت مش زي الأصل → يرجّع ويفضل على القديم
{const S=seed({txns:TX});const raw={'masareef:v3':JSON.stringify(S),'masareef:theme':'dark'};
  boot.raw=raw;boot.lsHook=(ls)=>{const set=ls.setItem;ls.setItem=function(k,v){return set.call(this,k,k==='masarify:theme'?'xx':v);};};
  const x=boot(null,NOW);
  t('نسخة غلط: رجع للقديم ومامسحش', x.run("SKEY")==='masareef:v3'&&x.store['masareef:theme']==='dark'&&JSON.parse(x.store['masareef:v3']).txns.length===1&&newKeys(x.store).length===0);}

// --- المرة الجاية النقل ينجح
{const S=seed({txns:TX});boot.raw={'masareef:v3':JSON.stringify(S)};const x=boot(null,NOW);
  t('المحاولة التانية: اتنقل', x.run("SKEY")==='masarify:v3'&&oldKeys(x.store).length===0&&x.run("D.txns.length")===1);}

// --- الاسمين موجودين (نسخة قديمة من البرنامج كتبت تاني)
{const A=seed({txns:TX,_sv:9}),B=seed({txns:[],_sv:3});
  boot.raw={'masareef:v3':JSON.stringify(B),'masarify:v3':JSON.stringify(A),'masareef:apikey':'old','masarify:apikey':'new'};
  const x=boot(null,NOW);
  t('الاسمين: الجديد هو اللي بيفضل', x.run("D.txns.length")===1&&x.store['masarify:apikey']==='new'&&oldKeys(x.store).length===0);}
{const A=seed({txns:[],_sv:3}),B=seed({txns:TX,_sv:9});
  boot.raw={'masareef:v3':JSON.stringify(B),'masarify:v3':JSON.stringify(A)};const x=boot(null,NOW);
  t('الاسمين: البيانات القديمة أحدث فبتتاخد', x.run("D.txns.length")===1&&oldKeys(x.store).length===0);}

// --- أول مرة يتفتح على موبايل جديد
{const x=boot(null,NOW);t('موبايل جديد: الأسامي الجديدة', x.run("SKEY")==='masarify:v3'&&oldKeys(x.store).length===0);}

// --- بياناتك الحقيقية: تتنقل زي ما هي بالظبط
{const f=path.join(__dirname,'backup.json');
  if(fs.existsSync(f)){let real=fs.readFileSync(f,'utf8');
    /* الساعة = آخر حفظ للبيانات: ساعة أقدم بترجّع قسط نزل بعدها */
    const RN=JSON.parse(real)._sv||NOW;
    /* تقسيم الدخل بيبدأ أول فتحة بعد التحديث (وبيتحفظ): النسخة اللي فيها البداية بتتنقل زي ما هي */
    {const o=JSON.parse(real);if(!o.psplit){o.psplit={start:'2026-01-01',a0:0,l0:0};}o.psplit.v=4;o._learn1=1;
      /* وملف الحساب برضه: كل فتحة أولى ليها رقم جديد */
      if(!o.ofile)o.ofile={at:1,id:'f1',r:{},off:{}};real=JSON.stringify(o);}
    const a=boot(JSON.parse(real),RN);const ref=a.run("JSON.stringify(D)");
    boot.raw={'masareef:v3':real,'masareef:ghbase':JSON.stringify({__g:'repo:x/y',d:JSON.parse(real)})};
    const b=boot(null,RN);
    t('حقيقي: اتنقلت حرف بحرف', b.store['masarify:v3']===real&&oldKeys(b.store).length===0);
    t('حقيقي: البرنامج حمّلها زي قبل النقل', b.run("JSON.stringify(D)")===ref);
    t('حقيقي: الأرصدة زي ما هي', a.run("JSON.stringify(balances('me'))")===b.run("JSON.stringify(balances('me'))")&&a.run("JSON.stringify(balances('office'))")===b.run("JSON.stringify(balances('office'))"));}
  else console.log('  (مفيش tests/backup.json — اتخطى اختبار البيانات الحقيقية)');}

// --- ملف المزامنة: الريبو فيه الاسم القديم بس
const FAKE=`globalThis.GH={files:{},calls:[],seq:0};
const b64=s=>{const b=new TextEncoder().encode(s);let o='';b.forEach(c=>o+=String.fromCharCode(c));return btoa(o);};
fetch=async(url,o)=>{o=o||{};const m=o.method||'GET',p=url.replace('https://api.github.com','');GH.calls.push(m+' '+p);
  const R=(st,j)=>({ok:st<300,status:st,json:async()=>j,text:async()=>typeof j==='string'?j:JSON.stringify(j)});
  const cm=p.match(/^\\/repos\\/([^/]+\\/[^/]+)\\/contents\\/(.+)$/);
  if(cm){const path=decodeURIComponent(cm[2]),f=GH.files[path];
    if(m==='GET'){if(f)return R(200,{sha:f.sha,size:f.text.length,encoding:'base64',content:b64(f.text)});return R(404,{});}
    const b=JSON.parse(o.body);
    if(m==='PUT'){if(f&&b.sha!==f.sha)return R(409,{});if(!f&&b.sha)return R(422,{});
      const sha='s'+(++GH.seq);GH.files[path]={sha,text:new TextDecoder().decode(Uint8Array.from(atob(b.content),c=>c.charCodeAt(0)))};return R(200,{content:{sha}});}
    if(m==='DELETE'){if(!f||b.sha!==f.sha)return R(409,{});delete GH.files[path];return R(200,{});}}
  return R(404,{});};`;
const OLDF='data/masareef-data.json',NEWF='data/masarify-data.json';
{const S=seed({txns:TX,_sv:5});
  boot.raw={'masareef:v3':JSON.stringify(S),'masareef:ghtoken':'TOK','masareef:ghrepo':'me/notes'};
  const x=boot(null,NOW);x.run(FAKE);
  /* الريبو فيه نفس البيانات بالاسم القديم: حتى من غير أي تغيير الملف بيتكتب بالاسم الجديد */
  x.run("GH.files['"+OLDF+"']={sha:'o1',text:"+JSON.stringify(JSON.stringify(S))+"};ghSync();");await tick();
  const nf=x.run("GH.files['"+NEWF+"']&&GH.files['"+NEWF+"'].text");
  t('الريبو: الملف اتكتب بالاسم الجديد', !!nf&&JSON.parse(nf).txns.length===1);
  t('الريبو: الاسم القديم اتمسح بعد ما الجديد اتكتب', x.run("!GH.files['"+OLDF+"']")===true);
  const calls=x.run("GH.calls.join('|')");
  t('الريبو: الكتابة قبل المسح', calls.indexOf('PUT /repos/me/notes/contents/'+NEWF)>-1&&calls.indexOf('PUT /repos/me/notes/contents/'+NEWF)<calls.indexOf('DELETE /repos/me/notes/contents/'+OLDF));
  x.run("GH.calls=[];D.txns.push({id:'a2',book:'me',kind:'expense',amount:5,cat:'food',account:'cash',date:'2026-12-02'});save();ghSync();");await tick();
  t('الريبو: المزامنة اللي بعدها على الجديد بس', JSON.parse(x.run("GH.files['"+NEWF+"'].text")).txns.length===2&&x.run("GH.calls.join('|')").indexOf('masareef')<0);}
// --- الريبو فيه الاسم القديم وفيه تعديل من جهاز تاني: بيتدمج ويتنقل
{const S=seed({txns:TX,_sv:5});const R=seed({txns:TX.concat([{id:'b1',book:'me',kind:'expense',amount:20,cat:'food',account:'cash',date:'2026-12-03'}]),_sv:6});
  /* الموبايل عنده أساس المزامنة (آخر نسخة اتفق عليها) زي الواقع */
  boot.raw={'masareef:v3':JSON.stringify(S),'masareef:ghtoken':'TOK','masareef:ghrepo':'me/notes','masareef:ghbase':JSON.stringify({__g:'repo:me/notes',d:S})};
  const x=boot(null,NOW);x.run(FAKE);
  x.run("GH.files['"+OLDF+"']={sha:'o1',text:"+JSON.stringify(JSON.stringify(R))+"};ghSync();");await tick();
  t('الريبو: التعديل اللي على الاسم القديم وصل', x.run("D.txns.map(t=>t.id).sort().join(',')")==='a1,b1'&&x.run("!GH.files['"+OLDF+"']")===true&&JSON.parse(x.run("GH.files['"+NEWF+"'].text")).txns.length===2);}
// --- المسح فشل: البيانات محفوظة بالجديد، والمحاولة مش بتتكرر كل مرة
{const S=seed({txns:TX,_sv:5});
  boot.raw={'masareef:v3':JSON.stringify(S),'masareef:ghtoken':'TOK','masareef:ghrepo':'me/notes'};
  const x=boot(null,NOW);x.run(FAKE);
  x.run("GH.files['"+OLDF+"']={sha:'o1',text:"+JSON.stringify(JSON.stringify(S))+"};const f0=fetch;fetch=async(u,o)=>(o&&o.method==='DELETE')?{ok:false,status:500,json:async()=>({}),text:async()=>''}:f0(u,o);ghSync();");await tick();
  t('مسح القديم فشل: الجديد اتكتب والمزامنة ماوقفتش', !!x.run("GH.files['"+NEWF+"']")&&x.run("ghState.msg")==='');}

// --- الاسمين موجودين ومعاهم أساس المزامنة: مفيش حاجة تضيع (البيانات والأساس من نفس الناحية)
{const T=id=>({id,book:'me',kind:'expense',amount:1,cat:'food',account:'cash',date:'2026-12-01'});
  const N=seed({txns:[T('a1'),T('n1')],_sv:3}),O=seed({txns:[T('a1'),T('o1')],_sv:9});
  const base=d=>JSON.stringify({__g:'repo:me/notes',d});
  boot.raw={'masarify:v3':JSON.stringify(N),'masarify:ghbase':base(seed({txns:[T('a1'),T('n1')]})),'masarify:ghtoken':'TOK','masarify:ghrepo':'me/notes',
    'masareef:v3':JSON.stringify(O),'masareef:ghbase':base(seed({txns:[T('a1')]}))};
  const x=boot(null,NOW);x.run(FAKE);
  x.run("GH.files['"+NEWF+"']={sha:'f1',text:"+JSON.stringify(JSON.stringify(seed({txns:[T('a1'),T('n1')],_sv:3})))+"};ghSync();");await tick();
  const ids=x.run("D.txns.map(t=>t.id).sort().join(',')");
  t('الاسمين (القديم أحدث): كله موجود عندك وفي الريبو', ids==='a1,n1,o1'&&JSON.parse(x.run("GH.files['"+NEWF+"'].text")).txns.map(t=>t.id).sort().join(',')===ids,ids);}
{const T=id=>({id,book:'me',kind:'expense',amount:1,cat:'food',account:'cash',date:'2026-12-01'});
  const N=seed({txns:[T('a1'),T('n1')],_sv:9}),O=seed({txns:[T('a1'),T('o1')],_sv:3});
  boot.raw={'masarify:v3':JSON.stringify(N),'masareef:v3':JSON.stringify(O),'masareef:ghbase':JSON.stringify({__g:'repo:me/notes',d:seed({txns:[T('a1')]})}),
    'masarify:imgq':'{"r1":["A"]}','masareef:imgq':'{"r2":["B"]}'};
  const x=boot(null,NOW);
  t('الاسمين (الجديد أحدث): اللي اتسجل في القديم ولسه ماتزامنش اتضاف', x.run("D.txns.map(t=>t.id).sort().join(',')")==='a1,n1,o1');
  t('الاسمين: صور الفواتير المستنية من الناحيتين', JSON.stringify(Object.keys(JSON.parse(x.store['masarify:imgq'])).sort())==='["r1","r2"]'&&oldKeys(x.store).length===0);}

// --- مسح الاسم القديم فشل: المزامنة الجاية بتحاول تاني
{const S=seed({txns:TX,_sv:5});
  boot.raw={'masareef:v3':JSON.stringify(S),'masareef:ghtoken':'TOK','masareef:ghrepo':'me/notes','masareef:ghbase':JSON.stringify({__g:'repo:me/notes',d:S})};
  const x=boot(null,NOW);x.run(FAKE);
  x.run("GH.files['"+OLDF+"']={sha:'o1',text:"+JSON.stringify(JSON.stringify(S))+"};globalThis.__f0=fetch;fetch=async(u,o)=>(o&&o.method==='DELETE')?{ok:false,status:500,json:async()=>({}),text:async()=>''}:__f0(u,o);ghSync();");await tick();
  t('مسح فشل: اتعلّم إنه لسه موجود', !!x.store['masarify:oldfile']&&!!x.run("GH.files['"+OLDF+"']"));
  x.run("fetch=__f0;ghSync();");await tick();
  t('المرة الجاية: اتمسح والعلامة اتشالت', x.run("!GH.files['"+OLDF+"']")===true&&!x.store['masarify:oldfile']);}
{const S=seed({txns:TX,_sv:5});
  boot.raw={'masareef:v3':JSON.stringify(S),'masareef:ghtoken':'TOK','masareef:ghrepo':'me/notes','masareef:ghbase':JSON.stringify({__g:'repo:me/notes',d:S})};
  const x=boot(null,NOW);x.run(FAKE);
  x.run("GH.files['"+OLDF+"']={sha:'o1',text:"+JSON.stringify(JSON.stringify(S))+"};globalThis.__f0=fetch;fetch=async(u,o)=>(o&&o.method==='DELETE')?{ok:false,status:500,json:async()=>({}),text:async()=>''}:__f0(u,o);ghSync();");await tick();
  /* جهاز لسه على البرنامج القديم كتب في الاسم القديم */
  const W=seed({txns:TX.concat([{id:'w1',book:'me',kind:'expense',amount:3,cat:'food',account:'cash',date:'2026-12-03'}])});
  x.run("GH.files['"+OLDF+"']={sha:'o2',text:"+JSON.stringify(JSON.stringify(W))+"};fetch=__f0;ghSync();");await tick();
  t('جهاز قديم كتب في القديم: اللي سجله وصل، والقديم اتمسح', x.run("D.txns.map(t=>t.id).sort().join(',')")==='a1,w1'&&x.run("!GH.files['"+OLDF+"']")===true&&JSON.parse(x.run("GH.files['"+NEWF+"'].text")).txns.length===2);}

// --- الاسمين: الأحدث مالوش أساس مزامنة والتاني له → اللي له أساس يكسب، والأساس مايتشالش
{const T=id=>({id,book:'me',kind:'expense',amount:1,cat:'food',account:'cash',date:'2026-12-01'});
  const nb=JSON.stringify({__g:'repo:me/notes',d:seed({txns:[T('a1'),T('n1')]})});
  boot.raw={'masarify:v3':JSON.stringify(seed({txns:[T('a1'),T('n1')],_sv:3})),'masarify:ghbase':nb,
    'masareef:v3':JSON.stringify(seed({txns:[T('a1'),T('o1')],_sv:9}))};
  const x=boot(null,NOW);
  t('الأحدث من غير أساس: الأساس فضل، واللي اتسجل في القديم اتضاف', x.store['masarify:ghbase']===nb&&x.run("D.txns.map(t=>t.id).sort().join(',')")==='a1,n1,o1');}
{const T=id=>({id,book:'me',kind:'expense',amount:1,cat:'food',account:'cash',date:'2026-12-01'});
  /* مسحت X في الجديد، وتاب قديم لسه فيه X حفظ من غير نت (من غير أساس) */
  boot.raw={'masarify:v3':JSON.stringify(seed({txns:[T('a1')],_sv:9})),'masarify:ghbase':JSON.stringify({__g:'repo:me/notes',d:seed({txns:[T('a1'),T('x1')]})}),
    'masareef:v3':JSON.stringify(seed({txns:[T('a1'),T('x1')],_sv:3}))};
  const x=boot(null,NOW);
  t('حاجة مسحتها مابترجعش من التاب القديم', x.run("D.txns.map(t=>t.id).sort().join(',')")==='a1');}
// --- مسح القديم فشل، مسحت حاجة، وجهاز قديم كتب في القديم: اللي مسحته مابيرجعش، واللي سجله الجهاز القديم بيوصل
{const T=id=>({id,book:'me',kind:'expense',amount:1,cat:'food',account:'cash',date:'2026-12-01'});
  const S=seed({txns:[T('a1'),T('x1')],_sv:5});
  boot.raw={'masareef:v3':JSON.stringify(S),'masareef:ghtoken':'TOK','masareef:ghrepo':'me/notes','masareef:ghbase':JSON.stringify({__g:'repo:me/notes',d:S})};
  const x=boot(null,NOW);x.run(FAKE);
  x.run("GH.files['"+OLDF+"']={sha:'o1',text:"+JSON.stringify(JSON.stringify(S))+"};globalThis.__f0=fetch;fetch=async(u,o)=>(o&&o.method==='DELETE')?{ok:false,status:500,json:async()=>({}),text:async()=>''}:__f0(u,o);ghSync();");await tick();
  x.run("D.txns=D.txns.filter(t=>t.id!=='x1');save();ghSync();");await tick();
  t('مسحت X: الجديد من غيرها', JSON.parse(x.run("GH.files['"+NEWF+"'].text")).txns.map(t=>t.id).join(',')==='a1');
  const W=seed({txns:[T('a1'),T('x1'),T('w1')]});
  x.run("GH.files['"+OLDF+"']={sha:'o9',text:"+JSON.stringify(JSON.stringify(W))+"};fetch=__f0;ghSync();");await tick();
  t('جهاز قديم: w1 وصلت وX مارجعتش، والقديم اتمسح', x.run("D.txns.map(t=>t.id).sort().join(',')")==='a1,w1'&&x.run("!GH.files['"+OLDF+"']")===true&&!x.store['masarify:oldfile']);}

// --- الأسامي في الكود
const plain=html.replace(/\/\*[\s\S]*?\*\//g,'');
const left=(plain.match(/masareef[^'"\s]*/g)||[]);
t('الكود: masareef فاضل بس في النقل والـgist القديم', left.every(s=>/^masareef:$|^masareef:theme$|^masareef-data\.json$|^masareef:v3$/.test(s)),left.join(','));
t('الكود: اسم نسخة البيانات', html.indexOf("const name='masarify-'+today()+'.json';")>-1);
t('الكود: اسم صورة التقرير', html.indexOf("'masarify-report.png'")>-1);
t('الكود: الثيم بيتقري من الجديد الأول', html.indexOf("localStorage.getItem('masarify:theme')||localStorage.getItem('masareef:theme')")>-1);
const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
t('الكاش: اسم جديد', /const CACHE = 'masarify-v\d+';/.test(sw));
const fd=fs.readFileSync(path.join(__dirname,'fetch-data.sh'),'utf8');
t('سكربت البيانات: الجديد الأول والقديم احتياطي', fd.indexOf('data/masarify-data.json"')>-1&&fd.indexOf('[ -f "$F" ] || F="$N/data/masareef-data.json"')>-1);
done();
})();
