/* كل الشاشات في الدفترين، بالبيانات التجريبية وبيانات حقيقية، من غير أخطاء ولا NaN */
const {boot,seed,t,done}=require('./harness');
const fs0=require('fs');
/* بيانات حقيقية اختيارية: لو فيه backup.json جنب الاختبارات بيتفحص هو كمان */
const U=fs0.existsSync(__dirname+'/backup.json')?JSON.parse(fs0.readFileSync(__dirname+'/backup.json','utf8')):null;
/* فلوس الأكل شغالة عشان صفها يتفحص هو كمان */
if(U&&!(Number((U.data||U).foodAmt)>0))(U.data||U).foodAmt=4000;
let n=0;
for(const [nm,data] of [['تجريبي',seed()]].concat(U?[['حقيقي',U]]:[])){
  const {run,V}=boot(data);const err=[];
  /* كل زرار أو خانة في الشاشة بينادي حاجة موجودة في app (فيه أسامي بتتركّب وقت الرسم) */
  const seen={};
  const chk=l=>{n++;const v=V().replace(/="undefined"/g,'');
    for(const m of v.matchAll(/\bapp\.([\w$]+)/g)){if(seen[m[1]])continue;seen[m[1]]=1;if(run(`typeof app['${m[1]}']`)==='undefined')err.push(l+': app.'+m[1]+' مش موجودة');}if(/NaN|undefined</.test(v))err.push(l+': '+(v.match(/.{40}(NaN|undefined<).{20}/)||[''])[0]);};
  for(const bk of ['me','office']){
    for(const tb of ['home','add','scan','log','settings']){try{run(`app.setBook('${bk}');app.go('${tb}');alertsOpen=true;render();`);chk(bk+tb);}catch(e){err.push(bk+tb+' '+e.message);}}
    const w=bk==='me'?['accounts','vouchers','subs','ins','gam','certs','veh']:['accounts','close'];
    for(const x of w){try{run(`app.setBook('${bk}');app.go('wallet');app.setWtab('${x}');`);chk(bk+x);}catch(e){err.push(bk+x+' '+e.message);}}
  }
  /* كل صفحات الإعدادات، من القايمة اللي في الكود نفسه */
  run('D.fx.on=true;D.fx.curs=["USD"];');
  for(const s of JSON.parse(run('JSON.stringify(Object.keys(SETPGS).filter(setHas))'))){try{run(`app.setBook('me');app.go('settings');app.openSet('${s}');`);chk('set-'+s);if(run('setPg')!==s)err.push('set-'+s+' مافتحتش');}catch(e){err.push(s+' '+e.message);}}
  try{run("app.openSet('accs')");for(const id of JSON.parse(run('JSON.stringify(setAccs().map(a=>a.id))'))){run(`app.openAccCfg('${id}')`);chk('acc-'+id);}}catch(e){err.push('acc '+e.message);}
  /* فورمات بتتفتح جوه الشاشات */
  for(const [l,c] of [['sub-new',"app.setBook('me');app.go('wallet');app.setWtab('subs');showSub=true;subDraft.name='س';subDraft.owner='me';render();"],
    ['sub-edit',"if(D.subs.length){app.startSubEdit(D.subs[0].id);}"]]){try{run(c);chk(l);}catch(e){err.push(l+' '+e.message);}}
  for(const k of ['expense','income','transfer']){try{run(`app.go('add');app.setKind('${k}');`);chk('add-'+k);}catch(e){err.push(k+e.message);}}
  t('كل الشاشات ('+nm+')', err.length===0, err.join(' | '));
}
console.log('  شاشات: '+n);
done();
