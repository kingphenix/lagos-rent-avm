
/* ---------------- valuation report (PDF / Word) ---------------- */
const PURP={rent:"Market rent",sale:"Market value (sale or purchase)",mortgage:"Mortgage security: market value and forced-sale value",insurance:"Insurance: reinstatement cost",investment:"Investment appraisal"};
const POWER_N={"24h":"24-hour power","inverter_solar":"Inverter or solar","generator":"Generator","public_only":"Public supply only"};
let MXcur=null;
function loadScript(src){return new Promise((res,rej)=>{if(document.querySelector('script[src="'+src+'"]'))return res();const s=document.createElement("script");s.src=src;s.onload=()=>res();s.onerror=()=>rej(new Error("load "+src));document.head.appendChild(s)})}
const LIB={jspdf:"https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js",autotable:"https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js",docx:"https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js"};
function repRef(){const d=new Date();return "LAVM-"+d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"-"+Math.random().toString(36).slice(2,6).toUpperCase()}
function reportModel(meta){const v=window.lastVal;if(!v)return null;const r=v.area,m=(D.mkt.areas[r.slug]||{}),d=m.demand||{};
  const today=new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  const head=v.purpose==="investment"?v.big:"₦"+v.big;
  const mx=MXcur||MX0,mi=Object.fromEntries((mx.items||[]).map(i=>[i.id,i])),fx=mi.fx_official&&+mi.fx_official.value;
  const S=[];
  const basis=v.basis.replace(/\s*The patina line[^.]*\./g,"");
  S.push({h:"1. Summary",p:[`${v.head.replace(/, ₦.*$/,"")}: ${head}${v.purpose==="rent"?" a year":""}.`,v.desc,basis],t:[["Figure","Value"],...v.facts]});
  const prop=[["Area or place",v.place+(v.isSub?" (in "+v.hood+")":"")],["Zone",r.zone+", "+r.side],["Property type",v.ptype],["Bedrooms",String(v.beds)],["Bathrooms",String(v.baths)],["Floor area",v.size?v.size+" sqm":"Not given (model uses typical size)"],["Power supply",POWER_N[v.power]||v.power],["Amenities",v.am.length?v.am.join(", "):"None selected"]];
  if(v.isSub)prop.push(["Location adjustment vs "+v.hood,(v.adjPct>0?"+":"")+v.adjPct+"%"]);
  S.push({h:"2. The property",p:["Details as given when the report was requested. The property has not been inspected."],t:[["Item","Detail"],...prop]});
  const val=[["Market rent, a year",ng(v.mid)],["80% range of rent",ng(v.lo)+" to "+ng(v.hi)],["Gross yield used ("+v.cls+"s, "+v.beds+" bed)",pct(v.yld,2)],["Market value (rent ÷ yield)",ng(v.mv)],["80% range of value",ng(v.mvLo)+" to "+ng(v.mvHi)]];
  if(fx)val.push(["Market value in US dollars","$"+Math.round(v.mv/fx).toLocaleString("en-GB")+" at ₦"+fx.toLocaleString("en-GB")+"/$ (official, "+(mi.fx_official.asof||"")+")"]);
  S.push({h:"Valuation method",p:["Rent is estimated by a gradient-boosted tree model (LightGBM) trained on listings calibrated to the Nigeria Property Centre Rent Index. The range is the model's 10th to 90th percentile, widened by a conformal correction so that about 80% of true rents fall inside it in cross-validation.","Market value uses the income approach: market rent divided by the gross yield for the same area, property class and bedroom count, taken from the NPC Rent and House Price Indices."],t:[["Measure","Value"],...val]});
  const ev=[[`${v.hood} median rent, ${v.beds}-bed ${v.cls}`,ng(v.cellRent)],[`${v.hood} median price, ${v.beds}-bed ${v.cls}`,v.cellSale?ng(v.cellSale):"Not published"],[`${v.hood} median rent, all homes`,ng(r.rent*1e6)+" (Lagos "+ng(LAG.rent*1e6)+")"],[`${v.hood} median price, all homes`,r.sale?ng(r.sale*1e6):"Not published"],["Rent listings behind the index",(r.rl||0).toLocaleString("en-GB")]];
  if(d.spl_rent)ev.push(["Rent searches per listing",d.spl_rent.v+" (index "+d.spl_rent.index+", national = 100)"]);
  if(d.budget_rent)ev.push(["Renters' typical budget vs asking",d.budget_rent.budget+" vs "+d.budget_rent.asking]);
  if(m.rent_mom!=null)ev.push(["Asking rents, change on last month",(m.rent_mom>0?"+":"")+m.rent_mom+"%"]);
  if(m.sale_mom!=null)ev.push(["Asking prices, change on last month",(m.sale_mom>0?"+":"")+m.sale_mom+"%"]);
  S.push({h:"3b. Market evidence",p:[`${v.hood} is a ${tierOf(r).toLowerCase()} area, ranked ${RANKED.indexOf(r)+1} of ${RANKED.length} Lagos areas by median rent.`+(r.rsrc!=="index"?` NPC publishes no rent figure for ${v.hood}, so its rent is ${r.rsrc}.`:"")],t:[["Evidence","Figure"],...ev]});
  const n=(x,d=0)=>Number(x).toLocaleString("en-GB",{minimumFractionDigits:d,maximumFractionDigits:d});
  /* ---- valuation calculation ---- */
  const C=[["Step","Working","Result"]],A=window.AVM,base={place:v.place,ptype:v.ptype,beds:v.beds,baths:v.baths,size:0,power:"generator",am:[]};
  const e0=A&&A.estimate(base),e1=A&&A.estimate({...base,power:v.power}),e2=A&&A.estimate({...base,power:v.power,am:v.amKeys}),e3=A&&A.estimate({...base,power:v.power,am:v.amKeys,size:v.size||0});
  const ch=(a,b)=>(b/a-1)*100,sg=x=>(x>=0?"+":"−")+n(Math.abs(x),1)+"%";let k=1;
  C.push([String(k++),`NPC median rent for ${v.beds}-bed ${v.cls}s in ${v.hood} (October 2026 index${v.cellYsrc&&r.rsrc!=="index"?", "+r.rsrc:""})`,ng(v.cellRent)]);
  if(e0&&e3){C.push([String(k++),`Model rent for this ${v.beds}-bed ${v.ptype.toLowerCase()} with ${v.baths} bathrooms, generator power and no amenities`,ng(e0.mid)]);
    if(v.power!=="generator")C.push([String(k++),`Power: ${POWER_N[v.power]} instead of generator (${sg(ch(e0.mid,e1.mid))})`,ng(e1.mid)]);
    if(v.amKeys.length)C.push([String(k++),`Amenities: ${v.am.join(", ")} (${sg(ch(e1.mid,e2.mid))})`,ng(e2.mid)]);
    if(v.size)C.push([String(k++),`Floor area: ${v.size} sqm (${sg(ch(e2.mid,e3.mid))})`,ng(e3.mid)])}
  C.push([String(k++),"Model market rent for this property",ng(v.mid0)]);
  if(v.isSub)C.push([String(k++),`Location adjustment for ${v.place} vs ${v.hood}: ${ng(v.mid0)} × ${n(v.af,2)}`,ng(v.mid)]);
  C.push([String(k++),"Market rent, a year"+(v.purpose==="rent"?" (adopted)":""),ng(v.mid)]);
  const I=v.inp;
  if(v.purpose==="rent")C.push([String(k++),`Per month: ${ng(v.mid)} ÷ 12`,"₦"+n(v.mid/12/1000)+"k"]);
  if(v.purpose!=="rent"&&v.purpose!=="insurance"||v.purpose==="insurance"){C.push([String(k++),`Gross yield for ${v.hood} ${v.cls}s, ${v.beds} bed: ${v.cellSale&&v.cellYsrc==="index"?ng(v.cellRent)+" ÷ "+ng(v.cellSale):"taken from the "+v.cellYsrc+" level"}`,pct(v.yld,2)]);
    C.push([String(k++),`Market value: ${ng(v.mid)} ÷ ${pct(v.yld,2)}`+(v.purpose==="sale"?" (adopted)":v.purpose==="insurance"?" (for reference only)":""),ng(v.mv)])}
  if(v.purpose==="mortgage"){C.push([String(k++),`Forced-sale value: ${ng(v.mv)} × ${n(I.f*100)}% (adopted)`,ng(v.mv*I.f)]);C.push([String(k++),`Indicative loan: ${ng(v.mv*I.f)} × ${n(I.l*100)}% loan to value`,ng(v.mv*I.f*I.l)])}
  if(v.purpose==="insurance"){const b=I.gfa*I.rate;C.push([String(k++),`Build cost: ${n(I.gfa)} sqm${I.gfaGiven?"":" (typical for this home)"} × ₦${n(I.rate)} per sqm`,ng(b)]);C.push([String(k++),`Professional fees: ${ng(b)} × 12.5%`,ng(b*.125)]);C.push([String(k++),`Debris removal and site clearance: ${ng(b*1.125)} × 5%`,ng(b*1.125*.05)]);C.push([String(k++),"Reinstatement cost, excluding land (adopted)",ng(b*1.125*1.05)])}
  if(v.purpose==="investment"){const own=isFinite(I.pr)&&I.pr>0,P=own?I.pr:v.mv,net=v.mid*(1-I.o);C.push([String(k++),"Price used: "+(own?"your asking price":"market value"),ng(P)]);C.push([String(k++),`Gross yield: ${ng(v.mid)} ÷ ${ng(P)}`,pct(v.mid/P,2)]);C.push([String(k++),`Net income: ${ng(v.mid)} × (1 − ${n(I.o*100)}% outgoings and voids)`,ng(net)]);C.push([String(k++),`Net yield: ${ng(net)} ÷ ${ng(P)} (adopted)`,pct(net/P,2)])}
  const rngT=v.purpose==="rent"?[ng(v.lo),ng(v.hi)]:v.purpose==="insurance"?null:[ng(v.mvLo*(v.purpose==="mortgage"?I.f:1)),ng(v.mvHi*(v.purpose==="mortgage"?I.f:1))];
  S.push({h:"4. Valuation calculation",p:["How the figure was reached, step by step. Steps 2 onward come from the model: each line changes one feature of the property and shows its effect on rent. Effects interact, so the percentages are for this property only."+(rngT?` The 80% range around the adopted figure is ${rngT[0]} to ${rngT[1]}.`:"")],t:C,w:[.08,.67,.25]});
  /* ---- market conditions on the day ---- */
  const upd=Date.parse(mx.updated),updS=isFinite(upd)?new Date(upd).toLocaleString("en-GB",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit",timeZone:"Africa/Lagos"})+" Lagos time":"unknown";
  const mc=(mx.items||[]).filter(i=>i&&isFinite(i.value)).map(i=>[i.label,(i.prefix||"")+n(i.value,Number.isInteger(i.dp)?i.dp:1)+(i.unit?" "+i.unit.replace(/^\//,"per "):"")+(isFinite(i.chg)&&i.chg!==null?" ("+(i.chg>0?"+":"−")+n(Math.abs(i.chg),2)+(i.chgUnit||"")+")":""),(i.asof||"")+(i.source?" · "+i.source:"")]);
  if(fx&&v.purpose!=="investment")mc.push(["This valuation in US dollars","$"+n(((v.purpose==="rent"?v.mid:v.purpose==="mortgage"?v.mv*I.f:v.purpose==="insurance"?I.gfa*I.rate*1.18125:v.mv)/fx)),"at the official rate"]);
  S.push({h:"5. Market conditions on "+today,p:[`Economic figures as last refreshed on ${updS}. Each is the latest published figure on that date; monthly statistics such as inflation and oil output refer to the month shown.`],t:[["Indicator","Value","As of · source"],...mc],w:[.36,.3,.34]});
  const ld=LAG.demand;S.push({h:"6. Lagos housing market",p:[],t:[["Measure","Lagos","Source"],["Median asking rent, all homes",ng(LAG.rent*1e6)+" ("+(LAG.rent_mom>0?"+":"")+LAG.rent_mom+"% on month)","NPC Rent Index, Oct 2026"],["Median asking price, all homes",ng(LAG.sale*1e6)+" ("+(LAG.sale_mom>0?"+":"")+LAG.sale_mom+"% on month)","NPC House Price Index, Oct 2026"],["Rent searches per live listing",ld.spl_rent.v+" (index "+ld.spl_rent.index+")","NPC Demand vs Supply"],["Renters' budget vs asking",ld.budget_rent.budget+" vs "+ld.budget_rent.asking,"NPC Demand vs Supply"],["Days to let / to sell (Nigeria)",LAG.let_days+" / "+LAG.sell_days,"NPC Time to Let and Sell, Q3 2026"]],w:[.38,.32,.3]});
  const rd=macroRead(mx);if(rd.length)S.push({h:"7. What the market means for this valuation",p:rd});
  S.push({h:(rd.length?"8":"7")+". Assumptions and limitations",p:["This is an automated estimate produced by a statistical model. It is not a valuation by a registered valuer (NIESV / ESVARBON) and should not be relied on for lending, litigation or statutory purposes without one.","The model was trained on synthetic listings calibrated to published index figures, because individual Lagos listings could not be licensed. Its accuracy is indicative: in cross-validation the average error was about 16% of rent.","The property has not been inspected. Title, planning, condition, service charges and legal matters have not been checked. Any location adjustment for a place within an area is the user's own input.","Forced-sale value defaults to 70% of market value and build costs per sqm are assumptions; replace them with your lender's and quantity surveyor's figures.","Sources: Nigeria Property Centre Rent Index and House Price Index (October 2026), Demand vs Supply (28 Oct to 26 Nov 2026), CC BY 4.0. Economic figures from the sources named on the Market page."]});
  S.forEach((s,i)=>s.h=(i+1)+". "+s.h.replace(/^\d+b?\.\s*/,""));
  return {title:"Valuation report",sub:PURP[v.purpose],head,headLabel:v.head,meta:[["Property",meta.addr||v.place+", Lagos"],["Prepared for",meta.who||"Not stated"],["Date",today],["Reference",meta.ref],["Basis",PURP[v.purpose]]],S,file:"Valuation report - "+(meta.addr||v.place).replace(/[\\/:*?"<>|]/g,"").slice(0,60)+" - "+meta.ref}}
const pdfTxt=s=>String(s).replace(/₦\s?/g,"NGN ").replace(/[−–]/g,"-").replace(/÷/g,"/").replace(/[^\x20-\x7E -ÿ]/g,"");
async function makePDF(M){await loadScript(LIB.jspdf);await loadScript(LIB.autotable);const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:"mm",format:"a4"});
  const W=210,mL=18,mR=18,cw=W-mL-mR;let y=20;const ink=[24,24,23],mute=[110,108,100],gold=[201,151,0],pat=[0,128,112];
  const need=h=>{if(y+h>280){doc.addPage();y=20}};
  doc.setFillColor(...gold);doc.rect(mL,y,3,3,"F");doc.setFont("helvetica","bold");doc.setFontSize(8.5);doc.setTextColor(...mute);doc.text("LAGOS RENT AVM",mL+6,y+2.6);y+=12;
  doc.setFont("helvetica","normal");doc.setFontSize(24);doc.setTextColor(...ink);doc.text(pdfTxt(M.title),mL,y);y+=8;doc.setFontSize(11);doc.setTextColor(...mute);doc.text(pdfTxt(M.sub),mL,y);y+=10;
  doc.autoTable({startY:y,margin:{left:mL,right:mR},body:M.meta.map(r=>r.map(pdfTxt)),theme:"plain",styles:{fontSize:9.5,cellPadding:{top:1.6,bottom:1.6,left:0,right:2},textColor:ink},columnStyles:{0:{textColor:mute,cellWidth:38}}});y=doc.lastAutoTable.finalY+8;
  doc.setDrawColor(220,218,210);doc.line(mL,y,W-mR,y);y+=10;doc.setFontSize(9);doc.setTextColor(...mute);doc.text(pdfTxt(M.headLabel).toUpperCase(),mL,y);y+=11;doc.setFontSize(30);doc.setTextColor(...ink);doc.text(pdfTxt(M.head),mL,y);y+=10;
  M.S.forEach(s=>{need(40);doc.setFont("helvetica","bold");doc.setFontSize(12.5);doc.setTextColor(...ink);doc.text(pdfTxt(s.h),mL,y);y+=6.5;doc.setFont("helvetica","normal");doc.setFontSize(9.8);doc.setTextColor(50,50,48);
    (s.p||[]).forEach(p=>{const L=doc.splitTextToSize(pdfTxt(p),cw);need(L.length*4.6+2);doc.text(L,mL,y);y+=L.length*4.6+2.4});
    if(s.t){need(26);doc.autoTable({startY:y+1,margin:{left:mL,right:mR},head:[s.t[0].map(pdfTxt)],body:s.t.slice(1).map(r=>r.map(pdfTxt)),theme:"grid",styles:{fontSize:9,cellPadding:2,textColor:ink,lineColor:[225,223,216],lineWidth:.2},headStyles:{fillColor:[244,243,238],textColor:mute,fontStyle:"bold"},columnStyles:s.w?Object.fromEntries(s.w.map((f,i)=>[i,{cellWidth:cw*f}])):{0:{cellWidth:cw*.45}}});y=doc.lastAutoTable.finalY+9}else y+=4});
  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(7.5);doc.setTextColor(...mute);doc.text(pdfTxt("Automated estimate, not a registered valuer's report. "+M.meta[3][1]),mL,290);doc.text("Page "+i+" of "+n,W-mR,290,{align:"right"})}
  return doc.output("blob")}
async function makeDOCX(M){await loadScript(LIB.docx);const X=window.docx;const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,BorderStyle,HeadingLevel,ShadingType}=X;
  const font="Calibri",ink="181817",mute="6E6C64";const P=(t,o={})=>new Paragraph({spacing:{after:o.after??120},children:[new TextRun({text:String(t),font,size:o.size||21,bold:!!o.bold,color:o.color||ink})]});
  const bd={style:BorderStyle.SINGLE,size:4,color:"E1DFD8"},none={style:BorderStyle.NONE,size:0,color:"FFFFFF"};
  const tbl=(rows,hdr,plain,w)=>new Table({width:{size:100,type:WidthType.PERCENTAGE},columnWidths:(w||[.45,.55]).map(f=>Math.round(f*9700)),layout:X.TableLayoutType?X.TableLayoutType.FIXED:undefined,rows:rows.map((r,i)=>new TableRow({children:r.map((c,j)=>new TableCell({width:{size:w?Math.round(w[j]*100):(j?55:45),type:WidthType.PERCENTAGE},shading:hdr&&i===0?{type:ShadingType.CLEAR,fill:"F4F3EE",color:"auto"}:undefined,borders:plain?{top:none,bottom:none,left:none,right:none}:{top:bd,bottom:bd,left:bd,right:bd},margins:{top:60,bottom:60,left:plain?0:100,right:100},children:[new Paragraph({children:[new TextRun({text:String(c),font,size:19,bold:hdr&&i===0,color:(hdr&&i===0)||(plain&&j===0)?mute:ink})]})]}))}))});
  const ch=[P("LAGOS RENT AVM",{size:16,bold:true,color:mute,after:200}),P(M.title,{size:48,after:60}),P(M.sub,{size:22,color:mute,after:240}),tbl(M.meta,false,true),P("",{after:200}),P(M.headLabel.toUpperCase(),{size:17,color:mute,after:40}),P(M.head,{size:56,after:280})];
  M.S.forEach(s=>{ch.push(new Paragraph({heading:HeadingLevel.HEADING_2,spacing:{before:240,after:120},children:[new TextRun({text:s.h,font,size:26,bold:true,color:ink})]}));(s.p||[]).forEach(p=>ch.push(P(p)));if(s.t){ch.push(tbl(s.t,true,false,s.w));ch.push(P("",{after:80}))}});
  ch.push(P("Automated estimate, not a registered valuer's report. Reference "+M.meta[3][1]+".",{size:16,color:mute}));
  const doc=new Document({creator:"Lagos Rent AVM",title:M.title+" "+M.meta[3][1],sections:[{properties:{page:{margin:{top:1100,bottom:1100,left:1100,right:1100}}},children:ch}]});return Packer.toBlob(doc)}
async function saveFile(name,blob){let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null}catch(e){}
  if(dl){await dl.save({filename:name,data:blob});return}
  const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
(function(){const msg=document.getElementById("repMsg");const run=async(kind,btn)=>{if(!window.lastVal){msg.textContent="Wait for the model to finish loading, then try again.";return}
  const M=reportModel({who:document.getElementById("repFor").value.trim(),addr:document.getElementById("repAddr").value.trim(),ref:repRef()});const old=btn.textContent;btn.disabled=true;btn.textContent="Preparing…";msg.textContent="";
  try{const blob=kind==="pdf"?await makePDF(M):await makeDOCX(M);await saveFile(M.file+(kind==="pdf"?".pdf":".docx"),blob);msg.textContent="Report "+M.meta[3][1]+" is ready."}
  catch(e){const c=e&&e.code;msg.textContent=c==="declined"?"Download cancelled.":c==="rate_limited"?"Another download is waiting. Try again in a moment.":/^load /.test(e&&e.message||"")?"The report tools couldn't load. Check your connection and try again.":"The report couldn't be saved here. Open the site in a browser and try again."}
  finally{btn.disabled=false;btn.textContent=old}};
  document.getElementById("repPdf").addEventListener("click",e=>run("pdf",e.currentTarget));document.getElementById("repDoc").addEventListener("click",e=>run("docx",e.currentTarget))})();
