// عملية، وبعدها أي حاجتين ورا بعض (تعديل، مرتجع، صنف رجع، صنف للمكتب، تحصيل، سداد كارت، تقفيل، «خدتها»، وقفل البرنامج وفتحه):
//   بعد كل خطوة: الأجزاء التلاتة = الفلوس، وطابور الكارت = اللي عليه، ومفيش سطر يتيم. والرفض مايغيّرش حاجة.
//   وفي الآخر بنمسح كل اللي اتسجل: كل الأرصدة والديون والأجزاء بترجع زي البداية.
//   وتعديل ثم مرتجع = مرتجع ثم تعديل.
//   node b183.js rmix   عملية واحدة بس · node b183.js full   كل الخطوات (أبطأ)
const {X,SH,FORM,BASE,E,J,diff,bag,t,done}=require('./world');
const ARG=process.argv[2]||'', FULL=ARG==='full', ONLY=ARG&&!FULL?ARG:'';
const OPS=[['E','cardarr'],['E','part'],['E','disc'],['E','vch'],['E','mix'],['E','flt'],['E','share'],['E','loan'],['E','wcash'],['R','rcard'],['R','rwho'],['R','roff'],['R','rpart'],['R','rvch'],['R','rmix'],['O','op'],['O','omineall'],['O','ocard'],['O','otome']];
const has=(x,id)=>x.J(`D.txns.some(t=>t.id==='${id}')`);
const row=(x,id)=>x.run(`app.setBook((D.txns.find(t=>t.id==='${id}')||{}).book||'me');app.go('log');openTxn='${id}';render();`);
/* كل حاجة بتتعمل لو زرارها ظاهر بس: false = مالهاش معنى هنا، ونص = اترفضت */
const edit=h=>(x,c)=>{const f=x.edit(c.id), k=f==='entry'?'E':f==='office'?'O':f==='receipt'?'R':'';if(!k)return 'اترفض: '+x.msg();
  const D={E:'draft',O:'draftO'}[k], set={E:'app.dset',O:'app.oSet'}[k], it='(scan.items.find(i=>!i.ret)||scan.items[0])';
  const js=h==='up'||h==='dn'?(k==='R'?`${it}.amount=Number(${it}.amount)+(${h==='up'?37:-23});`:`${set}('amount',String(Number(${D}.amount)+(${h==='up'?37:-23})));`)
    :h==='acc'?{E:"if(draft.to!=='cash')app.setAccount(draft.account==='cash'?'cib':'cash');if(draft.partOn&&!draft.partAcc)app.partAcc('entry','wal');if(draft.hasFee===undefined)app.setHasFee(false);if(draft.kind==='expense'&&draft.extra===undefined)app.setExtra(false);",O:"app.oAccount(draftO.account==='ocash'?'cib':'ocash');if(draftO.partOn&&!draftO.partAcc)app.partAcc('office',draftO.account==='cib'?'ocash':'cib');if(draftO.hasFee===undefined)app.oHasFee(false);",R:"app.scanAccount(scan.account==='cash'?'cib':'cash');if(scan.partOn&&!scan.partAcc)app.partAcc('scan','wal');if(scan.hasFee===undefined)app.scanYn('hasFee',false);"}[k]
    :{E:"app.setDate('2026-12-14');",O:"app.oDate('2026-12-14');",R:"app.scanDate('2026-12-14');"}[k];
  x.fill(js);const w=x.save(FORM[k][1]);if(!w)return;x.run('app.cancelEditOp()');return w;};
const refund=how=>(x,c)=>{row(x,c.id);const m=x.V().match(/app\.toggleRefundWait\(event,'([^']+)'\)/);if(!m)return false;
  x.run(`app.toggleRefundWait(${E},'${m[1]}');app.setBook('me');app.go('home');alertsOpen=true;render();`);const b=x.V().match(/app\.startRefundBack\('([^']+)'\)/);if(!b)return 'مفيش «رجع»';
  x.run(`app.startRefundBack('${b[1]}')`);if(how==='cib')x.J(`refundLeft(opMain(D.txns.find(t=>t.id==='${b[1]}'))).map(e=>e.x.id)`).forEach(i=>x.run(`app.setRbackAcc('${i}','cib')`));
  x.run(`app.confirmRefundBack('${b[1]}')`);if(how!=='hold')arrive(x);};
const arrive=x=>x.J("D.txns.filter(t=>t.refWait&&!t.refFee).map(t=>t.id)").forEach(i=>x.run(`app.refArrived('${i}')`));
const ret=i=>(x,c)=>{if(!x.J(`!!((D.txns.find(t=>t.id==='${c.id}')||{}).items||[])[${i}]`))return false;row(x,c.id);const k=`app.startReturn('${c.id}',${i})`;
  if(x.V().indexOf(k)<0){const g=(x.V().match(/app\.lvItemFor\([^)]*\)/g)||[]).find(z=>z.indexOf("'"+c.id+':'+i+"'")>0||new RegExp("'"+c.id+"',\\s*"+i+'\\)').test(z));if(g)x.run(g.replace(/event/,E));}
  if(x.V().indexOf(k)<0)return false;x.run(k+`;app.doReturn('${c.id}',${i})`);arrive(x);};
const EV={up:edit('up'),dn:edit('dn'),acc:edit('acc'),date:edit('date'),refund:refund(''),hold:refund('hold'),refOther:refund('cib'),ret0:ret(0),ret1:ret(1),
  toOffice:(x,c)=>{if(!x.J(`(t=>(t.book||'me')==='me'&&(t.items||[]).length>1&&!t.items[1].off)(D.txns.find(t=>t.id==='${c.id}')||{})`))return false;x.run(`app.eItemOffice('${c.id}',1)`);},
  got:x=>{const w=(x.J("peopleLedger().filter(p=>p.net>0.01).map(p=>p.who)")||[])[0];if(!w)return false;x.run(`app.setBook('me');app.go('home');app.startOwedGet('g_${w}');app.setOwedAcct('cash');app.confirmOwedGet('g_${w}')`);},
  payCard:x=>{if(!(x.J("cardDebt(D.accounts.find(a=>a.id==='card'))")>50))return false;return x.add('E',{k:'transfer',acc:'cib',to:'card',amt:50})||undefined;},
  close:x=>{if(x.J('D.closings.length'))return false;x.run("app.setBook('office');app.goClose();app.closeTog();app.setCloseTo('2026-12-15');app.closePeriod();app.setBook('me')");if(!x.J('D.closings.length'))return 'مااتقفلتش: '+x.msg();},
  take:x=>{const v=x.J('loanNow()');if(!(v<-0.01))return false;x.run("app.setBook('office');app.go('home');app.goLoans();app.flPaySet_bfrom('ocash');");x.doc.getElementById('loanin').value=String(-v);x.run("app.settleLoan();app.setBook('me')");},
  reopen:x=>{x.put(x.raw());}};
const EN=Object.keys(EV), SW={up:1,dn:1,acc:1,date:1};
const x=X(), zero=x.raw(), z0=x.dig(), core=d=>{const o=Object.assign({},d);delete o.lines;return o;};
const B=bag(), DEL=bag(), CM=bag(), ran={}, ref={}, why={};let n=0,cm=0;
/* خطوة من نسخة: بترجّع null لو مالهاش معنى */
const step=(from,e,tag)=>{x.put(from.s);const c={id:from.id};if(!has(x,c.id)){c.id=x.main(x.ids().filter(i=>BASE.indexOf(i)<0));if(!c.id)return null;}
  const before=x.dig();x.msg();const r=EV[e](x,c);if(r===false)return null;
  if(typeof r==='string'){ref[e]=(ref[e]||0)+1;const d=diff(x.dig(),before);if(d.length)B.add('اترفضت وغيّرت: '+d.join(' ؛ '),tag);if(/: $/.test(r))B.add('اترفضت من غير سبب',tag);(why[r]=why[r]||[]).push(tag);}
  else ran[e]=(ran[e]||0)+1;
  x.sane().forEach(k=>B.add(k,tag));return {s:x.raw(),id:c.id,d:x.dig(),r:r};};
/* مرة الأحدث الأول ومرة الأقدم الأول */
const wipe=tag=>{const dir=n%2?1:-1;if(x.J('D.closings.length'))x.run('app.undoClose()');
  for(let g=0;g<25;g++){const L=x.J(`D.txns.filter(t=>${J(BASE)}.indexOf(t.id)<0).sort((a,b)=>((b._q||0)-(a._q||0))*${dir}).map(t=>t.id)`);if(!L.length)break;
    const k=L.length;let ok=false;for(const i of L){x.del(i);if(x.J('D.txns.length')<k+3){ok=true;break;}}if(!ok){DEL.add('مااتمسحش: '+x.msg(),tag);return;}
    /* بعد كل مسحة، مش في الآخر بس: السطر اليتيم كان بيتمسح لوحده في الدوسة اللي بعدها */
    const h=x.orph();if(h.length){DEL.add('فضل بعد المسح: '+h.join(),tag);return;}}
  const d=diff(core(x.dig()),core(z0)), o=x.orph();if(d.length||o.length)DEL.add(d.join(' ؛ ')+o.join(),tag);};
const money=d=>{const o=core(d);delete o.spent;delete o.cat;return o;};
OPS.forEach(([g,k],oi)=>{if(ONLY&&ONLY!==k)return;
  x.put(zero);const w=x.add(g,k), A={s:x.raw(),id:x.last}, one={}, two={};if(w)B.add('مااتسجلتش '+w,k);
  EN.forEach(a=>{one[a]=step(A,a,k+' > '+a);});
  EN.forEach((a,i)=>{if(!one[a])return;EN.forEach((b,j)=>{const both=(SW[a]&&b==='hold')||(a==='hold'&&SW[b]);if(!FULL&&!ONLY&&!both&&(i+j+oi)%3)return;
    const tag=k+' > '+a+' > '+b, r=step(one[a],b,tag);if(!r)return;two[a+b]=typeof one[a].r==='string'||typeof r.r==='string'?null:r.d;n++;wipe(tag);});});
  Object.keys(SW).forEach(e=>{const p=two[e+'hold'], q=two['hold'+e];if(!p||!q)return;cm++;const d=diff(q,p);if(d.length)CM.add(d.join(' ؛ '),k+' '+e);});});
t('كل حاجتين ورا بعض ('+n+'): الأجزاء = الفلوس، وطابور الكارت = اللي عليه، ومفيش سطر يتيم', !B.n, B.txt());
t('وبعد مسح كل حاجة (الأحدث الأول أو الأقدم الأول): كله رجع زي البداية', !DEL.n, DEL.txt());
t('تعديل ثم مرتجع = مرتجع ثم تعديل ('+cm+')', !CM.n, CM.txt());
if(process.env.WHY)console.log(J(ran),J(ref),Object.keys(why).map(k=>'\n'+k+' ['+why[k].length+'] '+why[k].slice(0,3)).join(''));
if(!ONLY){const z=EN.filter(e=>!(ran[e]>=10));t('كل حاجة اتجربت فعلًا', n>500&&cm>=20&&!z.length, n+' '+cm+' '+z.map(e=>e+' '+(ran[e]||0)).join());}
done();
