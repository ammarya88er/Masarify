// 24 ديسمبر، الدفعة 1: كلام مصري بدل المترجم حرفي، و«عملية» بدل «حركة»، وكارت الرئيسية (الأرقام يمين، والأصول المتحولة)
const {boot,seed,t,done}=require('./harness');
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(process.env.MASARIFY_HTML||path.join(__dirname,'../index.html'),'utf8');
/* النص الظاهر بس: من غير التعليقات */
const ui=src.replace(/\/\*[\s\S]*?\*\//g,'').replace(/<!--[\s\S]*?-->/g,'').replace(/(^|\s)\/\/ .*$/gm,'');
const old=['أجّل دورة','نفس الدورة','>الدورة<','كام خطوة سريعة','تقارير الشهر بس','علّمت إنك مستني','حركات','حركته','حركاته','الحركة','حركة واحدة','ورّي أقدم','علّمه إنه','الحافظة','للحافظة','رقّيته','ترقية','الترقية','أجّل دورة','فوّت<','تخطى دلوقتي','استخدمه كحد','بيغطي التصنيفات','متاح تصرفه','فاوتشر شغال','تقديري','في التقدير','سويتش','تركيبه على','تجاوز لحد الطلبات','يوم الاستحقاق','سوّها','فورم المصروف','عدّل الخطة','الحاجات اللي بتقللها'];
old.forEach(w=>t('مافيش «'+w+'» قدامك', ui.indexOf(w)<0, ui.slice(Math.max(0,ui.indexOf(w)-60),ui.indexOf(w)+60)));
t('مافيش زرار بيقول «كمان» وعدد', !/'كمان '\s*\+/.test(ui));
t('زرار التأجيل راح هو والكود بتاعه', src.indexOf('skipSub')<0);
const day=(d,h)=>Date.UTC(2026,9,d,h||12);
const mk=o=>{const x=boot(seed(Object.assign({psplit:null,txns:[
  {id:'sal',book:'me',kind:'income',amount:9000,salary:true,icat:'salary',account:'cib',date:'2026-10-01',note:'مرتب',spl:'n',sr:1}]},o)),day(5));
  x.run("app.go('home')");return x;};
const box=(x,n)=>{const v=x.V(), i=v.indexOf('<div class="pn">'+n+'</div>');return i<0?'':v.slice(i,v.indexOf('</div></div>',i)+12);};
{ // الأصول: لسه ماتحولتش ← رقم، واتحولت كلها ← الكلام وعلامة الصح
  const x=mk({psplit:{d:'2026-10-01',q:0,l0:0,a0:0,v:4},icats:undefined});
  x.run("render()");
  const a=x.run("(partsView(spendCalc())||{P:{}}).P.a");
  t('التقسيم شغال وفيه أصول لسه ماتحولتش', a>0, a);
  t('الأصول رقم و«لسه ماحولتهاش»', /class="pv">[0-9,.]+</.test(box(x,'الأصول'))&&/لسه ماحولتهاش/.test(box(x,'الأصول'))&&!/ock/.test(box(x,'الأصول')), box(x,'الأصول'));
  x.run("D.accounts.push({id:'sv',name:'ادخار',opening:0,openingOffice:0,scope:'me',atype:'save'});D.txns.unshift({id:'tr',book:'me',kind:'transfer',amount:"+a+",account:'cib',to:'sv',date:today()});save();render()");
  t('بعد التحويل: مفيش باقي', Math.abs(x.run("partsView(spendCalc()).P.a"))<0.005, x.run("partsView(spendCalc()).P.a"));
  t('المربع بيقول «حولتها كلها» وعلامة الصح من غير 0', /okt">حولتها كلها</.test(x.V())&&/class="ock"><svg/.test(x.V())&&!/class="pv">/.test(box(x,'الأصول')), box(x,'الأصول'));
  t('المربعين التانيين برقمهم', /class="pv/.test(box(x,'المصاريف'))&&/class="pv/.test(box(x,'الالتزامات')));
}
{ // قبل التقسيم: مفيش علامة صح
  const x=mk({});x.run("D.psplit=null;render()");t('قبل التقسيم مفيش مربع أصول', x.V().indexOf('class="pt okb"')<0);
}
t('أرقام الكارت الكبير على اليمين', /\.hero \.hb\{[^}]*text-align:right/.test(src)&&/\.hero \.pt \.pv\{[^}]*text-align:right/.test(src));
{ // التبرع: «شفتها» بتخفي التنبيه لحد المرتب الجاي
  const x=mk({});const has=()=>x.V().indexOf('>التبرع<')>-1;
  t('التبرع ظاهر وفيه «شفتها» و«اتبرعت»', has()&&x.V().indexOf('>شفتها</button>')>-1&&x.V().indexOf('>اتبرعت<')>-1);
  x.run("app.donSkip()");t('راح بعد «شفتها»', !has());
}
{ // تغيير باقة اشتراك: الملاحظات بالكلام الجديد، والفلوس زي ما هي
  const x=mk({subs:[{id:'s',name:'اشتراك',amount:100,cur:'EGP',cycle:'monthly',next:'2026-10-20',day:20,account:'cib',cat:'subs',arr:false,people:[],dues:[],payments:[{d:'2026-09-20',t:'p0',paid:100}]}]});
  const b=x.B('me','cib');
  x.run("app.go('wallet');app.setWtab('subs');app.toggleSubMore('s')");
  t('الزرار «غيّرت الباقة»', x.V().indexOf('>غيّرت الباقة<')>-1&&x.V().indexOf('>وقّف التجديد<')>-1);
  x.run("app.startUpgrade('s');app.upSet('amount','150');app.upSet('refund','40');app.doUpgrade('s')");
  const N=JSON.parse(x.run("JSON.stringify(D.txns.filter(t=>t.id!=='sal').map(t=>[t.note,t.amount]))"));
  t('السطرين بالاسم الجديد', N.some(n=>n[0]==='اشتراك — الباقة الجديدة'&&n[1]===150)&&N.some(n=>n[0]==='مرتجع الباقة القديمة — اشتراك'&&n[1]===-40), JSON.stringify(N));
  {const R=JSON.parse(x.run("JSON.stringify(spendCalc().R.map(r=>r.label))"));
    t('«مرتجع» مرة واحدة في «اللي ليك»', R.indexOf('مرتجع محجوز — الباقة القديمة — اشتراك')>-1, R.join('|'));}
  t('الرصيد نزل 150 والمرتجع محجوز لحد ما يوصل', x.B('me','cib')===b-150, x.B('me','cib')+' / '+b);
}
done();
