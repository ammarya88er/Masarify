// لون دفتر المكتب البني، والأرقام الطويلة في «محتاج انتباهك» والكارت
const {boot,seed,t,done}=require('./harness');
const fs=require('fs');
const H=fs.readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
t('دفتر المكتب ليه لون بني في الوضعين', /body\.office\{--accent:#8A5A32;[^}]*--hero:#3D2410;/.test(H)&&/\[data-theme="light"\] body\.office\{--accent:#5C3A1E;[^}]*--hero:#5C3A1E;/.test(H));
/* «.hacc .owe» اتشال (مفيش عنصر بالاسم ده من ساعة «عليك» تحت اسم الكارت) */
t('الأرقام في «محتاج انتباهك» بتصغر لحد ما تدخل', H.indexOf("['.alert .side .vl',15,10]")>-1&&H.indexOf("'.hacc .owe b'")<0&&H.indexOf('class="owe"')<0);
{const x=boot(seed({txns:[{id:'a',book:'me',kind:'expense',amount:50000,cat:'other',account:'card',date:'2026-09-20'}]}));
  x.run("app.go('home');render();");
  t('الكارت فوق الحد: «متاح 0» مش بالسالب', x.V().indexOf('متاح <span class="n">0</span> من')>-1);
  t('واللي عليك ظاهر كله', x.V().indexOf('<b>50,000</b>')>-1);
  x.run("app.go('wallet');render();");
  t('وفي المحفظة كمان «متاح 0»', x.V().indexOf('متاح <span class="n">0</span> من')>-1&&x.V().indexOf('متاح <span class="n">-')<0);
}
done();
