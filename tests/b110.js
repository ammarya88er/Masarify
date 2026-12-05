// المزامنة على ريبو private بدل الـgist: الربط بمفتاح على الريبو، القراية والكتابة في data/masarify-data.json،
// نقل المزامنة من الـgist (البيانات + صور الفواتير)، والأخطاء
const {boot,seed,t,done}=require('./harness');
const tick=async(n)=>{for(let i=0;i<(n||30);i++)await new Promise(r=>setImmediate(r));};
const NOW=Date.UTC(2026,11,4,9);
// GitHub مزيف جوه البرنامج: ريبو واحد private، وgists بالمفتاح القديم
const FAKE=`globalThis.GH={files:{},gists:{},calls:[],seq:0,repo:'me/notes',newTok:'NEW',oldTok:'OLD',fail:null};
const b64=s=>{const b=new TextEncoder().encode(s);let o='';b.forEach(c=>o+=String.fromCharCode(c));return btoa(o);};
fetch=async(url,o)=>{o=o||{};const m=o.method||'GET',auth=(o.headers&&o.headers.Authorization||'').replace('token ',''),
  p=url.replace('https://api.github.com','');GH.calls.push(m+' '+p+' '+auth);
  const R=(st,j)=>({ok:st<300,status:st,json:async()=>j,text:async()=>typeof j==='string'?j:JSON.stringify(j)});
  if(GH.fail&&GH.fail(m,p,auth))return R(GH.fail(m,p,auth),{});
  if(p.startsWith('/user/repos'))return R(200,auth===GH.newTok?[{full_name:GH.repo,private:true,permissions:{push:true}}]:[]);
  const cm=p.match(/^\\/repos\\/([^/]+\\/[^/]+)\\/contents\\/(.+)$/);
  if(cm){if(auth!==GH.newTok)return R(404,{});const path=decodeURIComponent(cm[2]),f=GH.files[path];
    if(m==='GET'){if(f)return R(200,(o.headers.Accept||'').indexOf('raw')>-1?f.text:{sha:f.sha,size:f.text.length,encoding:f.big?'none':'base64',content:f.big?'':b64(f.text)});
      const L=Object.keys(GH.files).filter(k=>k.startsWith(path+'/')).map(k=>({name:k.split('/').pop(),path:k,sha:GH.files[k].sha}));
      return L.length?R(200,L):R(404,{});}
    const b=JSON.parse(o.body);
    if(m==='PUT'){if(f&&b.sha!==f.sha)return R(409,{});if(!f&&b.sha)return R(422,{});
      const sha='s'+(++GH.seq);GH.files[path]={sha,text:new TextDecoder().decode(Uint8Array.from(atob(b.content),c=>c.charCodeAt(0)))};return R(200,{content:{sha}});}
    if(m==='DELETE'){delete GH.files[path];return R(200,{});}}
  if(p.startsWith('/gists')){if(auth!==GH.oldTok)return R(401,{});
    if(p.startsWith('/gists?'))return R(200,Object.keys(GH.gists).map(id=>({id,description:GH.gists[id].d})));
    const id=p.split('/')[2],g=GH.gists[id];
    if(m==='DELETE'){if(!g)return R(404,{});delete GH.gists[id];return R(204,null);}
    if(m==='GET'){if(!g)return R(404,{});return R(200,{id,files:g.f});}
    if(m==='PATCH'){const b=JSON.parse(o.body);Object.keys(b.files).forEach(k=>{g.f[k]={content:b.files[k].content};});return R(200,{id});}
    if(m==='POST'){const b=JSON.parse(o.body),nid='g'+(++GH.seq);GH.gists[nid]={d:b.description,f:b.files};return R(201,{id:nid});}}
  return R(404,{});};`;
const TX=[{id:'a1',book:'me',kind:'expense',amount:100,cat:'food',account:'cash',date:'2026-12-01'}];
const mk=(o)=>{const x=boot(seed(Object.assign({txns:TX.slice()},o||{})),NOW);x.run(FAKE);return x;};
const repoData=x=>{const f=x.run("GH.files['data/masarify-data.json']&&GH.files['data/masarify-data.json'].text");return f?JSON.parse(f):null;};
(async()=>{
// --- ربط جهاز بمفتاح على الريبو (ريبو فاضي)
{const x=mk();x.run("document.getElementById('ghtokin').value='NEW';app.ghConnect();");await tick();
  t('اتربط بالريبو مش gist', x.run("ghRepo")==='me/notes'&&x.run("ghGist")===''&&x.run("localStorage.getItem(GREPOKEY)")==='me/notes');
  const d=repoData(x);
  t('البيانات اتكتبت في data/masarify-data.json', d&&d.txns.length===1&&d.txns[0].id==='a1');
  t('مفيش gist اتعمل', x.run("Object.keys(GH.gists).length")===0&&x.run("GH.calls.join('|')").indexOf('/gists')<0);
  // تعديل ومزامنة: الملف بيتحدث بالـsha
  x.run("D.txns.push({id:'a2',book:'me',kind:'expense',amount:50,cat:'food',account:'cash',date:'2026-12-02'});save();ghSync();");await tick();
  t('التعديل اترفع للريبو', repoData(x).txns.length===2);
  // جهاز تاني غيّر الملف: بيتدمج
  {const d2=repoData(x);d2.txns.push({id:'b1',book:'me',kind:'expense',amount:20,cat:'food',account:'cash',date:'2026-12-03'});
   x.run("GH.files['data/masarify-data.json']={sha:'other',text:"+JSON.stringify(JSON.stringify(d2))+"}");}
  x.run("D.txns.push({id:'a3',book:'me',kind:'expense',amount:30,cat:'food',account:'cash',date:'2026-12-03'});save();ghSync();");await tick();
  const ids=repoData(x).txns.map(t=>t.id).sort().join(',');
  t('تعديل من جهاز تاني + تعديلك: الاتنين موجودين', ids==='a1,a2,a3,b1'&&x.run("D.txns.map(t=>t.id).sort().join(',')")===ids,ids);
  t('الإعدادات: «مربوط بـ notes»', x.run("app.go('settings');setsOpen.data=true;render();document.getElementById('view').innerHTML").indexOf('مربوط بـ notes')>-1);
}
// --- جهاز تاني فاضي يتربط: ياخد اللي على الريبو زي ما هو
{const x=mk({txns:[]});x.run("GH.files['data/masarify-data.json']={sha:'s0',text:"+JSON.stringify(JSON.stringify(seed({txns:TX})))+"}");
  x.run("document.getElementById('ghtokin').value='NEW';app.ghConnect();");await tick();
  t('جهاز فاضي: خد البيانات من الريبو', x.run("D.txns.length")===1);}
// --- ملف أكبر من ١ ميجا: بيتجاب خام
{const x=mk({txns:[]});x.run("GH.files['data/masarify-data.json']={sha:'s0',big:true,text:"+JSON.stringify(JSON.stringify(seed({txns:TX})))+"}");
  x.run("document.getElementById('ghtokin').value='NEW';app.ghConnect();");await tick();
  t('ملف كبير: اتقرى كامل', x.run("D.txns.length")===1&&x.run("GH.calls.join('|')").indexOf('GET /repos/me/notes/contents/data/masarify-data.json NEW')>-1);}
// --- مفتاح وقف (401)
{const x=mk();x.run("document.getElementById('ghtokin').value='NEW';app.ghConnect();");await tick();
  x.run("GH.fail=(m,p)=>p.indexOf('/contents/')>-1?401:0;ghSync();");await tick();
  t('مفتاح وقف: رسالة واضحة', x.run("ghState.msg").indexOf('مفتاح المزامنة وقف')>-1,x.run("ghState.msg"));}
// --- صور الفواتير على الريبو: رفع وفتح ومسح
{const x=mk();x.run("document.getElementById('ghtokin').value='NEW';app.ghConnect();");await tick();
  x.run("D.rcImgs=[{id:'r1',t:'a1',until:'2027-03-01',n:2}];localStorage.setItem(IMGQ,JSON.stringify({r1:['IMG1','IMG2']}));imgUpload();");await tick();
  t('الصور اترفعت في receipts/r1', x.run("GH.files['receipts/r1/receipt-1.txt'].text")==='IMG1'&&x.run("GH.files['receipts/r1/receipt-2.txt'].text")==='IMG2'&&x.run("D.rcImgs[0].p")==='receipts/r1');
  x.run("app.imgOpen('a1')");await tick();
  t('الصورة بتتفتح من الريبو', x.run("JSON.stringify(imgView.imgs)")==='["IMG1","IMG2"]');
  x.run("imgView=null;D.rcImgs[0].until='2026-11-01';imgSweep();");await tick();
  t('عدّت المدة: اتمسحت من الريبو ومن البيانات', x.run("Object.keys(GH.files).filter(k=>k.startsWith('receipts/')).length")===0&&x.run("D.rcImgs.length")===0);}
// --- النقل من الـgist للريبو
const old=()=>{const x=mk();x.run("GH.gists.gd={d:GIST_DESC,f:{}};GH.gists.gi={d:RC_DESC,f:{'receipt-1.txt':{content:'OLDIMG'}}};");
  x.run("document.getElementById('ghtokin').value='OLD';app.ghConnect();");return x;};
{const x=old();await tick();
  t('القديم: لسه شغال على الـgist', x.run("ghGist")==='gd'&&x.run("ghRepo")===''&&JSON.parse(x.run("GH.gists.gd.f[GIST_FILE].content")).txns.length===1);
  x.run("D.rcImgs=[{id:'r9',t:'a1',until:'2027-03-01',n:1,g:'gi'}];save();");
  const v=x.run("app.go('settings');setsOpen.data=true;render();document.getElementById('view').innerHTML");
  t('الإعدادات في الطريقة القديمة: خانة وزرار «انقل المزامنة»', v.indexOf('ghnewtok')>-1&&v.indexOf('انقل المزامنة')>-1);
  const before=x.run("JSON.stringify(D.txns)");
  x.run("document.getElementById('ghnewtok').value='NEW';app.ghMove();");await tick(60);
  t('اتنقل: بيزامن على الريبو', x.run("ghRepo")==='me/notes'&&x.run("ghGist")===''&&x.run("ghToken")==='NEW'&&x.run("localStorage.getItem(GIDKEY)")===null);
  t('البيانات نفسها في الريبو', JSON.stringify(repoData(x).txns)===before);
  t('الصورة القديمة اتنقلت للريبو واتمسحت من الـgists', x.run("GH.files['receipts/r9/receipt-1.txt'].text")==='OLDIMG'&&!x.run("GH.gists.gi")&&x.run("D.rcImgs[0].p")==='receipts/r9'&&!x.run("D.rcImgs[0].g"));
  t('الـgist بتاع البيانات فضل نسخة احتياطي', !!x.run("GH.gists.gd"));
  t('المفتاح القديم اتشال من البرنامج', x.run("localStorage.getItem(GOLDKEY)")===null);
  t('مفيش حركات زادت ولا نقصت', x.run("JSON.stringify(D.txns)")===before);
  const nG=x.run("GH.calls.filter(c=>c.indexOf('PATCH /gists')===0).length");
  x.run("D.txns.push({id:'a5',book:'me',kind:'expense',amount:5,cat:'food',account:'cash',date:'2026-12-04'});save();ghSync();");await tick();
  t('بعد النقل: مابيكتبش في الـgist تاني', x.run("GH.calls.filter(c=>c.indexOf('PATCH /gists')===0).length")===nG&&repoData(x).txns.length===2);}
// النقل بمفتاح مالوش ريبو: يفضل زي ما هو
{const x=old();await tick();
  x.run("document.getElementById('ghnewtok').value='BAD';app.ghMove();");await tick(60);
  t('مفتاح غلط: فضل على الـgist ومفيش حاجة اتغيرت', x.run("ghGist")==='gd'&&x.run("ghRepo")===''&&x.run("ghToken")==='OLD'&&x.run("localStorage.getItem(GKEY)")==='OLD'&&x.run("ghState.msg").indexOf('ريبو private')>-1,x.run("ghState.msg"));}
// صورة قديمة مانتقلتش (الـgist واقع): المفتاح القديم بيفضل عشانها لحد ما تتمسح
{const x=old();await tick();x.run("D.rcImgs=[{id:'r9',t:'a1',until:'2027-03-01',n:1,g:'gi'}];save();GH.fail=(m,p)=>p==='/gists/gi'&&m==='GET'?500:0;");
  x.run("document.getElementById('ghnewtok').value='NEW';app.ghMove();");await tick(60);
  t('صورة مانتقلتش: المفتاح القديم فضل عشانها', x.run("ghRepo")==='me/notes'&&x.run("localStorage.getItem(GOLDKEY)")==='OLD'&&x.run("D.rcImgs[0].g")==='gi');
  x.run("GH.fail=null;D.rcImgs[0].until='2026-11-01';imgSweep();");await tick();
  t('اتمسحت بعد مدتها بالمفتاح القديم، والمفتاح اتشال', !x.run("GH.gists.gi")&&x.run("D.rcImgs.length")===0&&x.run("localStorage.getItem(GOLDKEY)")===null);}
// فصل المزامنة: كل المفاتيح اتشالت
{const x=mk();x.run("document.getElementById('ghtokin').value='NEW';app.ghConnect();");await tick();
  x.run("app.ghDisconnect&&app.ghDisconnect()");
  t('الفصل: مفيش ريبو ولا مفتاح', x.run("ghOn()")===false&&x.run("localStorage.getItem(GREPOKEY)")===null);}
// --- النقل من الـgist والريبو فيه ملف البيانات باسمه القديم (masareef-data.json): بيتقري ويتنقل للجديد
{const x=old();await tick();
  const R=JSON.parse(x.run("GH.gists.gd.f[GIST_FILE].content"));R.txns.push({id:'p1',book:'me',kind:'expense',amount:7,cat:'food',account:'cash',date:'2026-12-02'});
  x.run("GH.files['data/masareef-data.json']={sha:'o1',text:"+JSON.stringify(JSON.stringify(R))+"};");
  x.run("document.getElementById('ghnewtok').value='NEW';app.ghMove();");await tick(60);
  x.run("ghSync();");await tick(60);
  t('نقل + اسم قديم: ماعملش نسخة جديدة من الموبايل لوحده', x.run("D.txns.map(t=>t.id).sort().join(',')")==='a1,p1'&&repoData(x).txns.length===2,x.run("D.txns.map(t=>t.id).join(',')"));
  t('نقل + اسم قديم: القديم اتمسح', x.run("!GH.files['data/masareef-data.json']")===true);}
done();})();
