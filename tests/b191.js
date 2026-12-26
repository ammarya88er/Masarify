// كلام الزراير: مفيش زرار أمر آخره «ها / ه / هم» (اللي عمله خلاص بيفضل: «شفتها»، «خدتها»)
const fs=require('fs'),path=require('path');const {t,done}=require('./harness');
const src=fs.readFileSync(process.env.MASARIFY_HTML||path.join(__dirname,'..','index.html'),'utf8');
/* عمل حاجة خلاص، أو مش أمر، أو جملة ماتمشيش من غيرها */
const OK=['شفتها','خدتها','جددتها','صرفتها','كسرتها','حطيتهم','سجلته','عدّلته','رجّعته','رجّعتها','بعته','استخدمه','فكّره','سيبهم','سيبها','خليه','أقلله','أبطّله',
  'لوحده','تفاصيله','كده','النهارده','لسه','مش','فيه','بأصنافها','هو','عليه','عليها','جنيه','زيهم','أيوه','كله'];
const words=s=>(s.match(/[\u0621-\u0652]+/g)||[]).filter(w=>/(ها|ه|هم)$/.test(w)&&w.length>2&&OK.indexOf(w)<0);
/* كلام كل زرار: اللي بين الوسمين (والكلام اللي جوه الشروط)، والـaria-label */
/* والكلام اللي بيوصل للزرار من قايمة: label:'…' و['مفتاح','…'] وB('مفتاح','…') */
const LISTS=[/label:\s*(?:[^,{}`']*\?)?'([^']+)'/g,/[\[(]'\w+',\s*'([^']+)'/g];
const first=s=>{const w=(s.match(/[\u0621-\u0652]+/)||[''])[0];return words(w).filter(x=>!NOT.includes(x));};
/* مش أوامر: سؤال أو وصف أو حاجة حصلت */
const NOT=['كلها','هحطها','هصرفها','اشتريتها','دفعته','بالجنيه','درهم'];
const badL=s=>[].concat(...LISTS.map(r=>[].concat(...[...s.matchAll(r)].map(m=>first(m[1])))));
const bad=h=>{const o=[];(h.match(/<button[\s\S]*?<\/button>/g)||[]).forEach(b=>{
  const a=(b.match(/aria-label="([^"]*)"/)||[])[1]||'', x=b.slice(b.lastIndexOf('">')+2,-9);
  words(a+' '+x).forEach(w=>o.push(w));});return o;};
t('الفحص بيمسك «ظبّطها» و«اكتبه» جوه شرط', bad('<button class="chip" onclick="f()">ظبّطها</button><button onclick="f()">${a?\'اقفل\':\'اكتبه\'}</button>').join()==='ظبّطها,اكتبه');
const n=(src.match(/<button[\s\S]*?<\/button>/g)||[]).length;
t('الزراير اتقرت كلها', n>300, n);
t('مفيش زرار أمر آخره «ها / ه / هم»', bad(src).length===0, bad(src).join('، '));
t('الفحص بيمسك الكلام اللي جاي من قايمة', badL("L.push(['split','قسّمها مع ناس',1]);B('del','امسحه');{id:'a',label:'ظبّطها'}").sort().join()==='ظبّطها,امسحه,قسّمها'.split(',').sort().join());
t('ولا في القوايم اللي بتبني الزراير', badL(src).length===0, badL(src).join('، '));
done();
