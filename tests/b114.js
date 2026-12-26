// المرحلة 2 — الدفعة 2: الألوان الجديدة فاتح وداكن، الهيدر (الدفترين يمين والإعدادات شمال)،
// الشريط اللي تحت بـ«+» في النص، الكارت الكبير في الرئيسية (فلوسي والمكتب)، وزراير الفاتورة فوق فورم المصروف
const fs=require('fs');
const {boot,seed,t,done}=require('./harness');
/* الكارت الكبير زي ما هو قبل ما تقسيم الدخل يبدأ */
require('./harness').boot.noSplit=1;
const NOW=Date.UTC(2026,11,6,9);
const html=fs.readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
const strip=v=>v.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');

// --- الألوان والخط
t('الفاتح: خلفية كريمي ولون تيل غامق', /:root\[data-theme="light"\]\{[^}]*--bg:#F6F4EF;[^}]*--accent:#1B4F5C;[^}]*--hero:#1B4F5C;/.test(html));
t('الداكن: تيل للزراير والكارت الكبير', /:root\{[^}]*--accent:#2B7383;[^}]*--accTx:#7CC9D8;[^}]*--hero:#143A44;/.test(html));
t('خط واحد (من غير Alexandria)', html.indexOf('Alexandria')<0);

// --- الهيدر والشريط اللي تحت
const hdr=html.slice(html.indexOf('<header>'),html.indexOf('</header>'));
t('الهيدر: الدفترين وبعدين الإعدادات، من غير الرقم الكبير', hdr.indexOf('id="bookseg"')>-1&&hdr.indexOf('id="bookseg"')<hdr.indexOf('class="gear"')&&hdr.indexOf('id="total"')<0&&html.indexOf('id="split"')<0);
const nav=html.slice(html.indexOf('<nav>'),html.indexOf('</nav>'));
const tabs=(nav.match(/data-tab="(\w+)"/g)||[]).map(x=>x.slice(10,-1));
t('الشريط: الرئيسية، المحفظة، +، الأصول، السجل', tabs.join()==='home,wallet,add,assets,log'&&/class="fab" data-tab="add"/.test(nav),tabs);
t('مفيش تبويب «فاتورة» ولا «إضافة» بالكلام', nav.indexOf('فاتورة')<0&&nav.indexOf('إضافة')<0);

// --- الكارت الكبير في فلوسي
{const S=seed({txns:[{id:'s',book:'me',kind:'income',amount:9000,account:'cib',date:'2026-11-25',salary:true},
    {id:'c',book:'me',kind:'expense',amount:300,cat:'eatout',account:'card',date:'2026-12-02'}],
    owed:[{id:'o',who:'علي',amount:50,date:'2026-11-01'}]});
  const x=boot(S,NOW);x.run("app.go('home');");const v=x.V(), s=strip(v);
  const c=JSON.parse(x.run("JSON.stringify(spendCalc())"));
  t('الكارت الكبير أول حاجة في الرئيسية (قبل «محتاج انتباهك»)', v.indexOf('class="hero"')>-1&&v.indexOf('محتاج انتباهك')>-1&&v.indexOf('class="hero"')<v.indexOf('محتاج انتباهك'));
  t('«معاك في حساباتك» بالرقم الكبير', s.indexOf('معاك في حساباتك')>-1&&s.indexOf('معاك دلوقتي')<0&&v.indexOf('<div class="hb">'+x.run("fmt(bookTotal('me'))")+'</div>')>-1);
  t('لحد المرتب وفاضل كام يوم', /لحد المرتب 25 ديسمبر · فاضل 19 يوم/.test(s),s.slice(0,200));
  t('التلات أرقام: تقدر تصرف / على الكارت / ليك عند الناس', /تقدر تصرف/.test(s)&&/على الكارت/.test(s)&&/ليك عند الناس/.test(s)&&v.indexOf('--np:3')>-1);
  t('على الكارت = اللي عليه', /على الكارت<\/div><div class="pv red">300</.test(v));
  t('ليك عند الناس = اللي ليك', new RegExp('ليك عند الناس</div><div class="pv">'+x.run("fmt(spendCalc().rec)")+'<').test(v));
  t('تقدر تصرف = رقم «تقدر تصرف»', new RegExp('تقدر تصرف</div><div class="pv">'+x.run("fmt(spendCalc().x)")+'<').test(v));
  t('التفاصيل مقفولة لحد ما تدوس', s.indexOf('بعد كل اللي عليك')<0);
  x.run("app.go('period');aOpen={x:1,c:1,r:1};render();");
  t('دوسة على الكارت بتفتح صفحة «فلوسك الفترة دي» وفيها التفاصيل', v.indexOf('<div class="hero" onclick="app.go(\'period\')">')>-1&&x.run("tab")==='period'&&strip(x.V()).indexOf('بعد كل اللي عليك')>-1&&strip(x.V()).indexOf('معاك في حساباتك')>-1&&strip(x.V()).indexOf('فلوسك الجاهزة')<0);
  const y=boot(seed({accounts:seed().accounts.filter(a=>!a.credit)}),NOW);y.run("app.go('home');");
  t('من غير كارت: رقمين بس', y.V().indexOf('--np:2')>-1&&strip(y.V()).indexOf('على الكارت')<0);
  t('من غير مرتب: «لحد آخر الشهر»', strip(y.V()).indexOf('لحد آخر الشهر')>-1);
}

// --- الكارت الكبير في المكتب
{const x=boot(seed({floatLoans:[{id:'f1',dir:'give',amount:30,date:'2026-12-01',acct:'ocash',mig:1}]}),NOW);
  x.run("app.setBook('office');app.go('home');");const v=x.V(), s=strip(v);
  t('المكتب: «رصيد العهدة معاك» أبيض على الكارت البني (مش أخضر)', s.indexOf('رصيد العهدة معاك')>-1&&/class="hb"/.test(v)&&!/class="hb grn"/.test(v));
  t('المكتب: نصيبه في الحساب المشترك وكاش المكتب والعهدة عليها ليك', s.indexOf('نصيبه في CIB')>-1&&s.indexOf('كاش العهدة')>-1&&/العهدة عليها ليك<\/bdi><\/div><div class="pv red">30</.test(v));
}

// --- زراير الفاتورة فوق فورم المصروف
{const x=boot(seed(),NOW);x.run("app.go('add');");let v=x.V();
  t('فوق فورم المصروف: صوّر فاتورة / الصق صورة / الصق رسالة البنك', v.indexOf('class="snap"')>-1&&['صوّر فاتورة','الصق صورة','الصق رسالة البنك'].every(w=>v.indexOf(w)>-1)&&v.indexOf('class="snap"')<v.indexOf('دفعت من إيه؟'));
  t('و«اكتب فاتورة بأصنافها بإيدك» موجود', v.indexOf('app.manualBill()')>-1);
  x.run("app.setKind('income');");t('في الدخل مش ظاهرين', x.V().indexOf('class="snap"')<0);
  x.run("app.setKind('expense');app.manualBill();");
  t('«اكتب فاتورة» بيفتح الفاتورة مكان الفورم', x.run("tab")==='scan'&&x.run("scan.stage")==='review'&&x.V().indexOf('class="receipt"')>-1);
  x.run("app.go('home');app.go('add');");
  t('«+» وفيه فاتورة لسه بتتراجع: بيرجعك لها', x.run("tab")==='scan'&&x.V().indexOf('class="receipt"')>-1);
  x.run("app.cancelScan();");
  t('«إلغاء» الفاتورة بيرجعك لفورم الإضافة', x.V().indexOf('class="snap"')>-1&&x.V().indexOf('class="receipt"')<0);
  x.run("app.manualBill();app.go('home');tab='add';render();");
  t('فيه فاتورة بتتراجع والفورم اتفتح من حتة تانية: مفيش «صوّر فاتورة»، فيه «ارجع للفاتورة»', x.V().indexOf('class="snap"')<0&&x.V().indexOf('ارجع للفاتورة')>-1);
  x.run("app.cancelScan();app.go('add');app.pickFile({files:[{name:'a.jpg'}],value:''});");
  t('صورة من فورم المصروف بتفتح شاشة الفاتورة', x.run("tab")==='scan'&&x.run("scan.stage")==='working');
  x.run("app.cancelScan();app.setBook('office');app.go('add');");v=x.V();
  t('المكتب: صوّر فاتورة والصق صورة بس', v.indexOf('class="snap" style="--ns:2"')>-1&&v.indexOf('الصق رسالة البنك')<0);
}
// يوم المرتب: من غير «فاضل 0 يوم»
{const x=boot(seed({txns:[{id:'s',book:'me',kind:'income',amount:9000,account:'cib',date:'2026-11-25',salary:true}]}),Date.UTC(2026,11,25,9));
  x.run("app.go('home');");t('يوم المرتب: مفيش «فاضل 0 يوم»', strip(x.V()).indexOf('فاضل 0')<0&&strip(x.V()).indexOf('لحد المرتب')>-1);}
// اللصق: بس في فورم مصروف جديد
{const x=boot(seed({}),Date.UTC(2026,8,25,9)), paste=()=>x.fire('paste',{preventDefault(){},clipboardData:{items:[{type:'image/png',getAsFile:()=>({name:'a.png'})}]}});
  x.run("app.go('add');app.setKind('income');");paste();const inc=x.run("scan.stage");
  x.run("app.go('home');");paste();const hm=x.run("scan.stage");
  x.run("app.go('add');app.setKind('expense');");paste();
  t('اللصق بيبدأ فاتورة من فورم مصروف جديد بس', inc==='idle'&&hm==='idle'&&x.run("scan.stage")==='working', [inc,hm,x.run("scan.stage")]);
  const n=x.run("scan.rid");paste();t('لصق تاني والأولى بتتقرا: مابيبدأش واحدة تانية', x.run("scan.rid")===n);}
t('السجل آخر الشمال زي التصميم (خمس خانات)', tabs[tabs.length-1]==='log'&&tabs.length===5&&/grid-template-columns:1fr 1fr 84px 1fr 1fr/.test(html));
done();
