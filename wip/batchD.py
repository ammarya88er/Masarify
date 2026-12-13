import sys
p=sys.argv[1] if len(sys.argv)>1 else '/home/user/Masarify/index.html'
s=open(p,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(a[:90],c)
    s=s.replace(a,b)
def cut(start,end_marker):
    """remove from start (inclusive) up to end_marker (exclusive)"""
    global s
    i=s.index(start);j=s.index(end_marker,i)
    s=s[:i]+s[j:]

# ---------- 1) printing is gone (doesn't work on his phone): PDF is made from the report image ----------
R("#printarea{display:none;}\n","")
cut("@media print{","</style>")
R('<div id="printarea"></div>\n','')
cut("function printHTML(r){","function wAccounts(){")
cut("  printReport(){","  undoClose(){")
cut("  printOld(from,to){","  ocatAdd(){")
R("  setRepShort(v){repShort=v==='short';render();},\n","")

# ---------- 2) the report image: white with the office brown, no dates per item, short = a parameter ----------
R("""const CV={bg:'#101318',surf:'#191D23',surf2:'#212630',line:'#2B313A',text:'#F2F5F9',muted:'#8D96A2',mint:'#4FD08D',clay:'#FF6F60',""",
"""/* صورة التقرير (وملف الـ PDF): خلفية بيضا ولون المكتب البني، والفلوس أخضر وأحمر زي الشاشة */
const CV={bg:'#FFFFFF',surf:'#FBF8F5',surf2:'#F3ECE5',line:'#E6DCD2',text:'#1F1A15',muted:'#857A70',mint:'#1E8A4C',clay:'#C0392B',brown:'#5C3A1E',
  tint:'rgba(92,58,30,.07)',tintL:'#D9C6B3',sumTx:'#3A3029',catTx:'#4A3B2E',""")
R("""/* «مختصر»: الرصيد زي ما هو، والمنصرف سطر واحد بإجماليه، وبعدهم النتيجة */
let repShort=false;
async function reportCanvas(r){""","""/* «مختصر»: الرصيد زي ما هو، والمنصرف سطر واحد بإجماليه، وبعدهم النتيجة */
async function reportCanvas(r,short){""")
R("""  const G=repShort?[]:groupedItems(r);
  if(!G.length&&!repShort)rows.push({t:'l',a:'مفيش مصاريف في الفترة دي'});""","""  const G=short?[]:groupedItems(r);
  if(!G.length&&!short)rows.push({t:'l',a:'مفيش مصاريف في الفترة دي'});""")
R("""    g.items.forEach(i=>rows.push({t:'l',a:i.item+(i.n>1?' \\u200E×'+i.n:''),v:i.sum,s:repNotes(i).join(' · ')||undefined}));""",
"""    g.items.forEach(i=>rows.push({t:'l',a:i.item+(i.n>1?' \\u200E×'+i.n:''),v:i.sum,s:repNotes(i,1).join(' · ')||undefined}));""")
R("""  const BLUE='rgba(91,155,240,.14)', BLUEL='#2F4F7A', z=Math.abs(r.result)<0.005, rc=z?CV.text:r.result<0?CV.clay:CV.mint;""",
"""  const BLUE=CV.tint, BLUEL=CV.tintL, z=Math.abs(r.result)<0.005, rc=z?CV.text:r.result<0?CV.clay:CV.mint;""")
R("""  txt('تقرير عهدة '+bookName(),R,178,'700 58px '+CV.DS,CV.text);""","""  txt('تقرير عهدة '+bookName(),R,178,'700 58px '+CV.DS,CV.brown);""")
R("""  K.forEach((k,i)=>{const bx=R-(i+1)*kw-i*20;rr(bx,280,kw,130,22,k[3],k[4]);""","""  K.forEach((k,i)=>{const bx=R-(i+1)*kw-i*20;rr(bx,280,kw,130,22,k[3],k[4]);""")
R("""  const K=[['إجمالي الرصيد',r.opening+r.floatsTotal,CV.mint,'rgba(79,208,141,.10)','#23452F'],
    ['إجمالي المنصرف',r.spent,CV.clay,'rgba(255,111,96,.10)','#4A2A26'],""","""  const K=[['إجمالي الرصيد',r.opening+r.floatsTotal,CV.mint,'rgba(30,138,76,.07)','#BFDCCB'],
    ['إجمالي المنصرف',r.spent,CV.clay,'rgba(192,57,43,.06)','#EBC3BD'],""")
R("""rr(R-w,y+14,w,46,23,CV.surf2);txt(o.a,R-20,y+46,'600 26px '+CV.AR,'#C9D1DA');}""","""rr(R-w,y+14,w,46,23,CV.surf2);txt(o.a,R-20,y+46,'600 26px '+CV.AR,CV.catTx);}""")
R("""      (o.lines||[o.a]).forEach((ln,i)=>txt(ln,LX,y+38+i*38,(bold?'700 ':'500 ')+'30px '+CV.AR,o.t==='sum'?'#D6DCE4':CV.text));""",
"""      (o.lines||[o.a]).forEach((ln,i)=>txt(ln,LX,y+38+i*38,(bold?'700 ':'500 ')+'30px '+CV.AR,o.t==='sum'?CV.sumTx:CV.text));""")
R("""      if(o.v!==undefined)txt(num(o.v),o.t==='sum'?R-14:R,y+38,'600 30px '+CV.NM,o.t==='sum'?'#D6DCE4':CV.text,'right',1);""",
"""      if(o.v!==undefined)txt(num(o.v),o.t==='sum'?R-14:R,y+38,'600 30px '+CV.NM,o.t==='sum'?CV.sumTx:CV.text,'right',1);""")
R("""  if(z)txt('العهدة خلصت بالظبط',R-30,y+68,'700 36px '+CV.AR,CV.text);""","""  if(z)txt('العهدة خلصت بالظبط',R-30,y+68,'700 36px '+CV.AR,CV.brown);""")
R("""    txt(repResLbl(r,1)+repSetLbl(r),LX,y+68,'700 36px '+CV.AR,CV.text);""","""    txt(repResLbl(r,1)+repSetLbl(r),LX,y+68,'700 36px '+CV.AR,CV.brown);""")
# notes under an item: in the image no dates (only what each one was, with its amount)
R("""function repNotes(i){
  const e=i.ents||[];
  if(e.length<2)return e.length&&e[0].lbl?[e[0].lbl]:[];
  return e.map(x=>(x.lbl||shortDay(x.d))+' '+fmt(x.a));
}""","""function repNotes(i,noDate){
  const e=i.ents||[];
  if(e.length<2)return e.length&&e[0].lbl?[e[0].lbl]:[];
  /* في الصورة والـ PDF من غير تواريخ: اللي ليه اسم بس، بمبلغه */
  if(noDate)return e.filter(x=>x.lbl).map(x=>x.lbl+' '+fmt(x.a));
  return e.map(x=>(x.lbl||shortDay(x.d))+' '+fmt(x.a));
}""")

# share: image or PDF (one page made from the image)
R("""function shareCanvas(cv,name,title){
  if(!cv||!cv.toBlob){app.toast('الجهاز ده مش بيعمل صور');return;}
  cv.toBlob(async b=>{
    if(!b)return;
    const f=new File([b],name,{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:title});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    const u=URL.createObjectURL(b), a=document.createElement('a');
    a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),4000);app.toast('الصورة اتنزلت');
  },'image/png');
}""","""function shareCanvas(cv,name,title){
  if(!cv||!cv.toBlob){app.toast('الجهاز ده مش بيعمل صور');return;}
  cv.toBlob(b=>{if(b)shareBlob(b,name,'image/png',title,'الصورة اتنزلت');},'image/png');
}
async function shareBlob(b,name,type,title,done){
  const f=new File([b],name,{type:type});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:title});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  const u=URL.createObjectURL(b), a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),4000);app.toast(done);
}
/* ملف PDF صفحة واحدة فيها صورة التقرير (الطباعة مابتشتغلش على الموبايل) */
function pdfBytes(jpg,w,h){
  const enc=s=>{const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u;};
  const PW=595.28, PH=Math.round(h*PW/w*100)/100, parts=[], off=[];let len=0;
  const push=b=>{parts.push(b);len+=b.length;};
  const obj=(n,L)=>{off[n]=len;push(enc(n+' 0 obj\\n'));L.forEach(push);push(enc('\\nendobj\\n'));};
  const cs='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';
  push(enc('%PDF-1.4\\n'));
  obj(1,[enc('<< /Type /Catalog /Pages 2 0 R >>')]);
  obj(2,[enc('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')]);
  obj(3,[enc('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>')]);
  obj(4,[enc('<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\\nstream\\n'),jpg,enc('\\nendstream')]);
  obj(5,[enc('<< /Length '+cs.length+' >>\\nstream\\n'+cs+'\\nendstream')]);
  const xr=len;let x='xref\\n0 6\\n0000000000 65535 f \\n';
  for(let n=1;n<=5;n++)x+=String(off[n]).padStart(10,'0')+' 00000 n \\n';
  push(enc(x+'trailer\\n<< /Size 6 /Root 1 0 R >>\\nstartxref\\n'+xr+'\\n%%EOF\\n'));
  const out=new Uint8Array(len);let k=0;parts.forEach(b=>{out.set(b,k);k+=b.length;});return out;
}
function canvasPdf(cv){
  const d=cv.toDataURL('image/jpeg',0.92), bin=atob(d.slice(d.indexOf(',')+1)), jpg=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)jpg[i]=bin.charCodeAt(i);
  return new Blob([pdfBytes(jpg,cv.width,cv.height)],{type:'application/pdf'});
}""")
R("""  async shareReport(from,to){shareCanvas(await reportCanvas(officeReport(from||periodFrom(),to||closeTo)),'masarify-report.png','تقرير عهدة '+bookName());},""",
"""  /* «ابعت المفصّل / ابعت المختصر» بالشكل اللي اخترته (صورة أو PDF) */
  async sendRep(kind,from,to){
    const r=officeReport(from||periodFrom(),to||closeTo), cv=await reportCanvas(r,kind==='short'), t='تقرير عهدة '+bookName();
    if(!cv){app.toast('الجهاز ده مش بيعمل صور');return;}
    if(repFmt==='pdf'){try{shareBlob(canvasPdf(cv),'masarify-report.pdf','application/pdf',t,'الملف اتنزل');}catch(e){app.toast('مقدرتش أعمل الملف');}return;}
    shareCanvas(cv,'masarify-report.png',t);},
  setRepFmt(v){repFmt=v==='pdf'?'pdf':'img';try{localStorage.setItem(KP+'repfmt',repFmt);}catch(e){}render();},
  closeDt(){closeDtOpen=!closeDtOpen;render();},
  closeTog(){closeOpen=!closeOpen;if(!closeOpen){closeMode='carry';closeFee=undefined;closeFeeAmt='';}render();},""")

# ---------- 3) the closing screen ----------
i=s.index("function wClose(){");j=s.index("/* سداد التقفيل: الفلوس بتتحول من الحساب المشترك",i)
s=s[:i]+r"""/* شكل التقرير اللي بتبعته (صورة أو PDF) بيتفتكر على الجهاز */
let closeDtOpen=false, closeOpen=false, repFmt=(()=>{try{return localStorage.getItem(KP+'repfmt')==='pdf'?'pdf':'img';}catch(e){return 'img';}})(), _clPg='';
/* الرصيد والمنصرف (المربعات والنتيجة في الكارت البني فوقهم) */
function repBody(r){
  return `<div class="rep">
    <h4 class="bal">الرصيد</h4>
    <div class="l"><span class="n">${fmt(r.opening)}</span><span>${openLbl(r)}</span></div>
    ${r.floats.map(f=>`<div class="l"><span class="n">${fmt(f.kind==='settle'?-f.amount:f.amount)}</span><span>${f.kind==='settle'?setLbl(f):'عهدة'}<small style="display:block">${esc(f.note||'')}${f.note?' · ':''}${esc(accName(f.account))}${RLM} · ${dayLabel(f.date)}</small></span></div>`).join('')}
    <div class="tot"><span class="n">${fmt(r.opening+r.floatsTotal)}</span><span>إجمالي الرصيد</span></div>
  </div>
  <div class="rep">
    <h4 class="out">المنصرف</h4>
    ${r.items.length?groupedItems(r).map(g=>`
      <div class="catline">${esc(ocatOf(g.ocat).label)}</div>
      ${g.items.map(i=>`<div class="l"><span class="n">${fmt(i.sum)}</span><span>${esc(i.item)}${i.n>1?` <small dir="ltr">×${i.n}</small>`:''}${
        repNotes(i).length?`<small style="display:block;color:var(--muted)">${repNotes(i).map(esc).join(' · ')}</small>`:''}</span></div>`).join('')}
      <div class="l catsum"><span class="n">${fmt(g.sum)}</span><span>مجموع ${esc(ocatOf(g.ocat).label)}</span></div>
    `).join(''):'<div class="l"><span></span><span>مفيش مصاريف في الفترة دي</span></div>'}
    <div class="tot"><span class="n">${fmt(r.spent)}</span><span>إجمالي المنصرف</span></div>
  </div>`;
}
/* «ابعته كـ صورة / PDF» وزرارين «ابعت المفصّل / ابعت المختصر» (الفترة دي، أو تقفيل قديم) */
function sendHtml(from,to){
  const a=from?`,'${from}','${to}'`:'';
  return `<div class="card pad" style="margin-top:14px;padding-bottom:16px">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span style="font-size:14px">ابعته كـ</span>
      <span style="display:flex;gap:8px">${[['img','صورة'],['pdf','PDF']].map(o=>`<button class="chip sm${repFmt===o[0]?' on':''}" onclick="app.setRepFmt('${o[0]}')">${o[1]}</button>`).join('')}</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
      <button class="btn" style="margin:0" onclick="app.sendRep('full'${a})">ابعت المفصّل</button>
      <button class="btn" style="margin:0" onclick="app.sendRep('short'${a})">ابعت المختصر</button>
    </div></div>`;
}
/* سطر التقفيل القديم: صرفت كام، وفضل إيه وراح فين */
function closeLine(c){
  const z=Math.abs(c.result)<0.005, v='<span class="n">'+fmt(Math.abs(c.result))+'</span>';
  let st='';
  if(!z){if(c.result>0)st='فضل معاك '+v+' · '+(c.settled?'اتسدد':'اتنقل');
    else{const own=Number(c.own)>0, P=own?clOwnPaid(c):null;
      st='كانت عليها ليك '+v+' · '+((c.settled||(own&&P.paid>=Number(c.own)-0.005))?'اتسدد':own?'لسه ماوصلتكش':'اتنقل');}}
  return 'صرفت <span class="n">'+fmt(c.spent)+'</span> · '+(z?'خلصت بالظبط':st);
}
function wClose(){
  const from=periodFrom(), r=officeReport(from,closeTo), z=Math.abs(r.result)<0.005;
  const ob=balances('office',closeTo);
  const nm=a=>a.scope!=='office'?'نصيبه في '+a.name.replace(/^حساب /,''):a.name;
  const A=accountsShow('office').filter(a=>!a.credit&&!isStash(a)&&Math.abs(ob[a.id]||0)>=0.005);
  /* نفس كلام كارت الرئيسية: «رصيد العهدة معاك» / «العهدة عليها ليك»، و«استلمت» و«صرفت» */
  const lbl=z?'العهدة خلصت بالظبط':r.result<0?'العهدة عليها ليك':'رصيد العهدة معاك';
  const B=(Math.abs(r.opening)>=0.005?[['رصيد مرحّل',r.opening,'grn']]:[]).concat([['استلمت',r.floatsTotal,'grn'],['صرفت',r.spent,'red']]);
  return `<div class="hero" style="cursor:default">
      <div class="hl">${lbl}</div>
      <div class="hb${r.result<0?' red':''}">${fmt(Math.abs(r.result))}</div>
      <div class="hs">من ${dLabel(periodStart(from))} لحد ${dLabel(closeTo)}</div>
      <div class="parts" style="--np:${B.length}">${B.map(p=>`<div class="pt"><div class="pn">${p[0]}</div><div class="pv ${p[2]}">${fmt(p[1])}</div></div>`).join('')}</div>
      ${A.length===1&&r.result>0.004?`<div class="hx"><span>كله في <bdi>${esc(nm(A[0]))}</bdi></span><b></b></div>`
        :A.length>1?A.map(a=>`<div class="hx"><span><bdi>${esc(nm(a))}</bdi></span><b class="${(ob[a.id]||0)<0?'red':''}">${fmt(ob[a.id])}</b></div>`).join(''):''}
    </div>
    <div class="crow" onclick="app.closeDt()" style="margin-top:6px"><span>بتقفل لحد ${dLabel(closeTo)}</span><span class="hlk">${closeDtOpen?'اقفل'+chev('up'):'غيّر'+chev('down')}</span></div>
    ${closeDtOpen?`<div style="padding-top:10px">${dateField(closeTo,'app.setCloseTo','','',D.lastClose?dayShift(D.lastClose,1):'')}</div>`:''}
    <div style="margin-top:14px">${repBody(r)}</div>
    ${sendHtml()}
    <div class="sec">
      ${closeOpen?`<div class="sec-h"><h3>اقفل الفترة</h3></div>
        ${pickRow('closemode',[{id:'carry',label:'الباقي ينتقل'},{id:'settle',label:r.actResult<0?'استلمت الفرق':'سدّدت الباقي'}],closeMode,'app.setCloseMode',1)}
        ${closeMode==='carry'?'<div class="hint">الباقي هيفضل في حسابات الدفتر ويبقى رصيد مرحّل للفترة الجاية.</div>':closeSettleForm(r)}
        ${closeWhy()?`<div class="note warn" style="margin-top:12px">${closeWhy()}</div>`
          :`<button class="btn" id="closebtn" ${closeOk(r)?'':'disabled'} onclick="app.closePeriod()">أكّد — اقفل لحد ${dLabel(closeTo)}</button>`}
        <button class="btn ghost" onclick="app.closeTog()">إلغاء</button>`
      :`<button class="btn ghost" onclick="app.closeTog()">اقفل الفترة</button>`}
    </div>
    ${(D.closings||[]).length?`<div class="sec"><div class="sec-h"><h3>تقفيلات قبل كده</h3></div>
      <div class="panel">${D.closings.slice().reverse().map((c,idx)=>`
        <div class="arow tap" onclick="app.viewClose('${c.id}')">
          <span class="nm">${dLabel(periodStart(c.from))} ← ${dLabel(c.to)}<span style="display:block;font-size:11px;color:var(--muted);margin-top:3px">${closeLine(c)}</span></span>
          <span class="hlk">${chev(viewClose===c.id?'up':'down')}</span>
        </div>
        ${viewClose===c.id?`<div style="padding:4px 14px 14px;border-bottom:1px solid var(--line)">
          ${repLines(officeReport(c.from,c.to))}
          ${c.settled&&c.out?`<div class="hint">${closeOutLine(c)}</div>`:''}
          ${sendHtml(c.from,c.to)}
          ${idx===0?`<div class="arow" style="padding:14px 0 0;border:0">
            <span class="nm" style="font-size:12px;color:var(--muted)">تلغي التقفيل ده وترجّع الفترة زي ما كانت</span>
            ${confirmKey==='undoclose'
              ?`<button class="chip sm on" onclick="app.undoClose()">أكّد التراجع</button><button class="chip sm" onclick="app.cancelDel()">إلغاء</button>`
              :`<button class="chip sm" onclick="app.askDel('undoclose')">تراجع</button>`}</div>`:''}
        </div>`:''}`).join('')}</div></div>`:''}`;
}
"""+s[j:]

# the screen's open/closed state resets when you leave it (every way back)
R("""  if(_acPg!==pageKey())achM='';""","""  if(_acPg!==pageKey())achM='';
  if(_clPg!==pageKey()){closeOpen=false;closeDtOpen=false;_clPg=pageKey();}""")
# after closing: the form closes
R("""    closeMode='carry';closeAcct='';closeTo=today();closeFee=undefined;closeFeeAmt='';
    save();render();window.scrollTo(0,0);""","""    closeMode='carry';closeAcct='';closeTo=today();closeFee=undefined;closeFeeAmt='';closeOpen=false;closeDtOpen=false;
    save();render();window.scrollTo(0,0);""")
# same word on the office home
R("""<div class="crow" onclick="app.goClose()"><span>قفّل الفترة</span>""","""<div class="crow" onclick="app.goClose()"><span>اقفل الفترة</span>""")
open(p,'w',encoding='utf-8').write(s)
print('okD')
