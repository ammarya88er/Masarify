// لون دفتر المكتب البترولي، والأرقام الطويلة في «محتاج انتباهك» والكارت
const {boot,seed,t,done}=require('./harness');
const fs=require('fs');
const H=fs.readFileSync(process.env.MASARIFY_HTML||__dirname+'/../index.html','utf8');
t('دفتر المكتب ليه لون بترولي في الوضعين', /body\.office\{--accent:#2B7383;[^}]*--hero:#143A44;\}/.test(H)&&/\[data-theme="light"\] body\.office\{--accent:#1B4F5C;[^}]*--hero:#1B4F5C;\}/.test(H));
t('الأرقام في «محتاج انتباهك» والحسابات بتصغر لحد ما تدخل', H.indexOf("['.alert .side .vl',15,10]")>-1&&H.indexOf("['.hacc .owe b',14,10]")>-1);
{const x=boot(seed({txns:[{id:'a',book:'me',kind:'expense',amount:50000,cat:'other',account:'card',date:'2026-09-20'}]}));
  x.run("app.go('home');render();");
  t('الكارت فوق الحد: «متاح 0» مش بالسالب', x.V().indexOf('متاح <span class="n">0</span> من')>-1);
  t('واللي عليك ظاهر كله', x.V().indexOf('<b>50,000</b>')>-1);
  x.run("app.go('wallet');render();");
  t('وفي المحفظة كمان «متاح 0»', x.V().indexOf('متاح <span class="n">0</span> من')>-1&&x.V().indexOf('متاح <span class="n">-')<0);
}
done();
