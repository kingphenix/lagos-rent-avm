const D = __DATA__;
const NS="http://www.w3.org/2000/svg";
const R=D.results, M=["Area index (desk)","Comparables","Hedonic","AVM (LightGBM)"];
const NAME={"Area index (desk)":"Area index (desk)","Comparables":"Comparables (valuer-style)","Hedonic":"Hedonic regression","AVM (LightGBM)":"AVM (LightGBM)"};
const SHORT=m=>m.replace(" (desk)","").replace(" (LightGBM)","");
const fmtM=v=>v==null||!isFinite(v)?"–":v>=1000?(v/1000).toFixed(2)+"bn":v>=100?v.toFixed(0)+"m":v>=10?v.toFixed(1)+"m":v>=1?v.toFixed(2)+"m":(v*1000).toFixed(0)+"k";
const ng=v=>v==null||!isFinite(v)?"–":"₦"+fmtM(v/1e6);
const pct=(v,d=1)=>v==null||!isFinite(v)?"–":(v*100).toFixed(d)+"%";
function el(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e}
function clear(s){while(s.firstChild)s.removeChild(s.firstChild)}
function seg(id,cb){const g=document.getElementById(id);g.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  if(g.children.length===1){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true")}else{[...g.children].forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"))}cb(b)})}
const W=()=>Math.max(320,Math.min(1048,document.querySelector(".wrap").clientWidth-32));
const byName=Object.fromEntries(D.locs.map(r=>[r.name,r])), bySlug=Object.fromEntries(D.locs.map(r=>[r.slug,r]));
const SUBS=[["Banana Island", "ikoyi"], ["Parkview Estate", "ikoyi"], ["Old Ikoyi", "ikoyi"], ["Dolphin Estate", "ikoyi"], ["Osborne Foreshore", "ikoyi"], ["Bourdillon", "ikoyi"], ["Oniru", "victoria-island"], ["Victoria Island Extension", "victoria-island"], ["Adeola Odeku", "victoria-island"], ["Ahmadu Bello Way", "victoria-island"], ["Lekki Phase 1", "lekki"], ["Lekki Phase 2", "lekki"], ["Chevron", "lekki"], ["Ikate", "lekki"], ["Osapa London", "lekki"], ["Agungi", "lekki"], ["Igbo Efon", "lekki"], ["Jakande", "lekki"], ["Victoria Garden City (VGC)", "lekki"], ["Ikota", "lekki"], ["Orchid Road", "lekki"], ["Idado", "lekki"], ["Lekki County Homes", "lekki"], ["Nicon Town", "lekki"], ["Sangotedo", "ajah"], ["Abraham Adesanya", "ajah"], ["Badore", "ajah"], ["Thomas Estate", "ajah"], ["Addo", "ajah"], ["Ado", "ajah"], ["Awoyaya", "lekki-ibeju"], ["Lakowe", "lekki-ibeju"], ["Eleko", "lekki-ibeju"], ["Bogije", "lekki-ibeju"], ["Marina", "lagos-island"], ["Onikan", "lagos-island"], ["Obalende", "lagos-island"], ["Ikeja GRA", "ikeja"], ["Opebi", "ikeja"], ["Allen Avenue", "ikeja"], ["Alausa", "ikeja"], ["Oregun", "ikeja"], ["Adeniyi Jones", "ikeja"], ["Agidingbi", "ikeja"], ["Anthony Village", "maryland"], ["Mende", "maryland"], ["Berger", "ojodu"], ["Omole Phase 1", "ojodu"], ["Omole Phase 2", "ojodu"], ["Magodo Phase 1", "magodo"], ["Magodo GRA Phase 2", "magodo"], ["Gbagada Phase 1", "gbagada"], ["Gbagada Phase 2", "gbagada"], ["Ifako-Gbagada", "gbagada"], ["Ogudu GRA", "ogudu"], ["Sabo", "yaba"], ["Akoka", "yaba"], ["Alagomeji", "yaba"], ["Onike", "yaba"], ["Jibowu", "yaba"], ["Adelabu", "surulere"], ["Bode Thomas", "surulere"], ["Aguda", "surulere"], ["Ogunlana Drive", "surulere"], ["Masha", "surulere"], ["Bariga", "shomolu"], ["Palmgrove", "shomolu"], ["Okota", "isolo"], ["Ago Palace Way", "isolo"], ["Ajao Estate", "isolo"], ["Festac Town", "amuwo-odofin"], ["Mile 2", "amuwo-odofin"], ["Satellite Town", "amuwo-odofin"], ["Egbeda", "alimosho"], ["Akowonjo", "alimosho"], ["Iyana Ipaja", "alimosho"], ["Dopemu", "agege"], ["Orile Agege", "agege"], ["Oko Oba", "agege"], ["Igando", "ikotun"], ["Ebute", "ikorodu"], ["Igbogbo", "ikorodu"], ["Agric", "ikorodu"], ["Mile 12", "kosofe"], ["Ikosi", "kosofe"], ["Idi-Araba", "mushin"], ["Papa Ajao", "mushin"], ["Apapa GRA", "apapa"], ["Ogba", "ifako-ijaiye"], ["Alaba", "ojo"], ["LASU Road", "ojo"]];
const HOUSE=["Bungalow","Terraced Duplex","Semi-detached Duplex","Detached Duplex"];

/* ---------------- router ---------------- */
const PAGES=["value","location","market","areas","accuracy","drivers","method"];
let drawn={};
function route(){const h=(location.hash||"#value").slice(1);const p=PAGES.includes(h)?h:"value";
  PAGES.forEach(x=>{document.getElementById("p-"+x).hidden=x!==p});
  document.querySelectorAll(".nav a").forEach(a=>a.toggleAttribute("aria-current",a.dataset.p===p)||a.dataset.p===p&&a.setAttribute("aria-current","page"));
  document.querySelectorAll(".nav a").forEach(a=>{if(a.dataset.p===p)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  drawPage(p);if(h!==p||!location.hash){}window.scrollTo(0,0)}
function drawPage(p){if(p==="accuracy"){drawSpread();drawSide();drawSc()}if(p==="drivers"){hbars("prem",premItems,40,"%",true);hbars("imp",impItems,Math.max(40,Math.ceil(impItems[0].v/10)*10),"%",false);drawBeds()}if(p==="areas"){drawAreas()}if(p==="location"){drawLocation()}if(p==="market"){drawMkScatter();drawMkRest()}}
addEventListener("hashchange",route);

/* ---------------- accuracy ---------------- */
(function(){document.getElementById("heroBig").innerHTML=R.overall["AVM (LightGBM)"].MAPE_pct.toFixed(1)+"<small>%</small>";
  const L=document.getElementById("ladder");[...M].reverse().forEach(m=>{const d=document.createElement("div");if(m.startsWith("AVM"))d.className="me";
  d.innerHTML=`<b>${NAME[m]}</b><span class="v">${R.overall[m].MAPE_pct.toFixed(1)}% · ${R.overall[m].within_20pct.toFixed(0)}% within 20%</span>`;L.appendChild(d)});
  const t=document.getElementById("tblModels");
  t.innerHTML=`<thead><tr><th>Method</th><th>Avg error</th><th>Median error</th><th>MAE (₦)</th><th>R²</th><th>Within 10%</th><th>Within 20%</th></tr></thead><tbody>`+
  M.map(m=>{const x=R.overall[m];return `<tr class="${m.startsWith("AVM")?"me":""}"><td class="l">${NAME[m]}</td><td>${x.MAPE_pct.toFixed(1)}%</td><td>${x.MdAPE_pct.toFixed(1)}%</td><td>${(x.MAE_NGN/1e6).toFixed(2)}m</td><td>${x.R2.toFixed(2)}</td><td>${x.within_10pct.toFixed(1)}%</td><td>${x.within_20pct.toFixed(1)}%</td></tr>`}).join("")+"</tbody>";
  const c=R.avm_80pct_interval_coverage;document.getElementById("cov").textContent=c.toFixed(1)+"%";document.getElementById("covFill").style.width=`calc(${c}% - 6px)`;document.getElementById("wid").textContent="±"+(D.width/2).toFixed(0)+"%"})();
function drawSpread(){const s=document.getElementById("spread");clear(s);const w=W(),lw=w<560?110:190,h=M.length*44+40;s.setAttribute("viewBox",`0 0 ${w} ${h}`);
  const x0=lw,x1=w-50,lo=0,hi=Math.log10(200),X=v=>x0+(Math.log10(Math.max(1,v))-lo)/(hi-lo)*(x1-x0);
  [1,2,5,10,20,50,100,200].forEach(v=>{el("line",{x1:X(v),x2:X(v),y1:10,y2:h-26,stroke:"var(--rule)"},s);el("text",{x:X(v),y:h-10,"text-anchor":"middle"},s,v+"%")});
  el("line",{x1:X(20),x2:X(20),y1:10,y2:h-26,stroke:"var(--kinpaku-deep)","stroke-dasharray":"2 3"},s);
  M.forEach((m,i)=>{const y=30+i*44,q=D.errs[m],me=m.startsWith("AVM");
    el("text",{x:0,y:y+4,class:me?"labb":"lab"},s,w<560?SHORT(m):NAME[m]);
    el("line",{x1:X(q[0]),x2:X(q[4]),y1:y,y2:y,stroke:me?"var(--ink)":"var(--mute-deep)","stroke-width":1.5},s);
    el("rect",{x:X(q[1]),y:y-6,width:Math.max(1,X(q[3])-X(q[1])),height:12,rx:2,fill:me?"var(--ink)":"var(--gray-2)"},s);
    el("line",{x1:X(q[2]),x2:X(q[2]),y1:y-10,y2:y+10,stroke:me?"var(--kinpaku)":"var(--ink)","stroke-width":2},s);
    el("text",{x:Math.min(X(q[4])+8,x1+6),y:y+4,class:me?"valp":"val"},s,q[2].toFixed(1)+"%")})}
let sideM="MAPE_pct";
function drawSide(){const s=document.getElementById("sideChart");clear(s);const w=W(),lw=w<560?100:190,h=M.length*58+30;s.setAttribute("viewBox",`0 0 ${w} ${h}`);
  const vals=M.flatMap(m=>["Island","Mainland"].map(sd=>R.by_side[sd][m][sideM]));const max=Math.max(100,Math.ceil(Math.max(...vals)/25)*25);
  const x0=lw,x1=w-56,X=v=>x0+v/max*(x1-x0);
  for(let v=0;v<=max;v+=max/4){el("line",{x1:X(v),x2:X(v),y1:4,y2:h-22,stroke:"var(--rule)"},s);el("text",{x:X(v),y:h-6,"text-anchor":"middle"},s,Math.round(v)+"%")}
  M.forEach((m,i)=>{const y=14+i*58,me=m.startsWith("AVM");el("text",{x:0,y:y+15,class:me?"labb":"lab"},s,w<560?SHORT(m):NAME[m]);
    ["Island","Mainland"].forEach((sd,j)=>{const v=R.by_side[sd][m][sideM];const yy=y+j*17;
      el("rect",{x:x0,y:yy,width:Math.max(1,X(v)-x0),height:13,rx:1.5,fill:j?"var(--patina)":"var(--ink)"},s);
      el("text",{x:X(v)+6,y:yy+10,class:"val"},s,v.toFixed(1)+"%")})})}
seg("sideMetric",b=>{sideM=b.dataset.m;drawSide()});
let scK=3,scR=false;
function drawSc(){const s=document.getElementById("sc");clear(s);const w=W(),h=Math.min(560,Math.max(340,w*.6)),p={l:46,r:12,t:10,b:34};s.setAttribute("viewBox",`0 0 ${w} ${h}`);
  const lo=Math.log10(.3),hi=Math.log10(300),X=v=>p.l+(Math.log10(v)-lo)/(hi-lo)*(w-p.l-p.r),Y=v=>h-p.b-(Math.log10(v)-lo)/(hi-lo)*(h-p.t-p.b),cl=v=>Math.min(300,Math.max(.3,v));
  [0.3,1,3,10,30,100,300].forEach(v=>{el("line",{x1:X(v),x2:X(v),y1:p.t,y2:h-p.b,stroke:"var(--rule)"},s);el("line",{x1:p.l,x2:w-p.r,y1:Y(v),y2:Y(v),stroke:"var(--rule)"},s);
    el("text",{x:X(v),y:h-p.b+14,"text-anchor":"middle"},s,v);el("text",{x:p.l-6,y:Y(v)+3,"text-anchor":"end"},s,v)});
  const band=[[.3,.36],[250,300],[300,240],[.3,.24]];
  el("polygon",{points:band.map(([a,b])=>X(a)+","+Y(cl(b))).join(" "),fill:"var(--paper-deep)"},s);
  el("line",{x1:X(.3),y1:Y(.3),x2:X(300),y2:Y(300),stroke:"var(--kinpaku-deep)","stroke-width":1},s);
  el("text",{x:w-p.r,y:h-4,"text-anchor":"end"},s,"ASKING RENT ₦M / YEAR →");el("text",{x:p.l+4,y:p.t+10},s,"↑ ESTIMATE");
  let inside=0;const k=scK+1;
  D.pts.forEach(q=>{const a=q[0],e=cl(q[k]);const ok=Math.abs(q[k]-a)/a<=.2;if(ok)inside++;
    if(scR&&scK===3)el("line",{x1:X(a),x2:X(a),y1:Y(cl(q[5])),y2:Y(cl(q[6])),stroke:"var(--patina-pale)","stroke-width":1},s);
    const c=el("circle",{cx:X(cl(a)),cy:Y(e),r:2.5,fill:ok?"var(--patina-deep)":"var(--mute-deep)","fill-opacity":ok?.75:.55},s);
    el("title",{},c,`${q[8]} · ${q[10]}-bed ${q[9]}\nAsking ${ng(a*1e6)} · estimate ${ng(q[k]*1e6)}`)});
  const nm=["Area index","Comparables","Hedonic regression","AVM"][scK];
  document.getElementById("scNote").textContent=`${nm}: ${inside} of ${D.pts.length} sampled listings (${(inside/D.pts.length*100).toFixed(0)}%) within 20% of asking rent.`+(scR&&scK===3?" Vertical lines show each listing's 80% range.":"")+" Hover a dot for the listing."}
seg("scModel",b=>{scK=+b.dataset.k;drawSc()});seg("scRange",b=>{scR=b.getAttribute("aria-pressed")==="true";drawSc()});

/* ---------------- drivers ---------------- */
function hbars(id,items,max,unit,tick){const s=document.getElementById(id);clear(s);const w=Math.min(W(),520),lw=130,rh=26,h=items.length*rh+26;s.setAttribute("viewBox",`0 0 ${w} ${h}`);
  const x0=lw,x1=w-50,X=v=>x0+Math.max(0,v)/max*(x1-x0);
  for(let v=0;v<=max;v+=max/4){el("line",{x1:X(v),x2:X(v),y1:0,y2:h-20,stroke:"var(--rule)"},s);el("text",{x:X(v),y:h-6,"text-anchor":"middle"},s,Math.round(v)+unit)}
  items.forEach((it,i)=>{const y=6+i*rh;el("text",{x:0,y:y+11,class:"lab"},s,it.n);
    el("rect",{x:x0,y:y+1,width:Math.max(1,X(it.v)-x0),height:12,rx:1.5,fill:it.power?"var(--patina)":"var(--ink)"},s);
    if(tick&&it.t!=null)el("line",{x1:X(it.t),x2:X(it.t),y1:y-2,y2:y+16,stroke:"var(--kinpaku-deep)","stroke-width":2},s);
    el("text",{x:Math.max(X(it.v),tick&&it.t!=null?X(it.t):0)+6,y:y+11,class:"val"},s,(it.v>0&&tick?"+":"")+it.v.toFixed(1)+unit)})}
const P=R.hedonic_premiums_pct;
const premItems=[{n:"24h power",k:"power_24h_vs_public",t:18,power:1},{n:"Inverter / solar",k:"power_inverter_solar_vs_public",t:9,power:1},{n:"Generator",k:"power_generator_vs_public",t:6,power:1},
 {n:"Furnished",k:"furnished",t:35},{n:"Serviced",k:"serviced",t:22},{n:"New build",k:"new_build",t:12},{n:"Pool",k:"pool",t:10},{n:"Gated estate",k:"estate",t:8},{n:"BQ",k:"bq",t:6},{n:"Prepaid meter",k:"prepaid_meter",t:6},{n:"Fitted kitchen",k:"fitted_kitchen",t:5},{n:"Gym",k:"gym",t:4}].filter(x=>P[x.k]!=null).map(x=>({...x,v:P[x.k]}));
const IMPN={hood:"Area",bedrooms:"Bedrooms",ptype:"Property type",district:"Zone",bathrooms:"Bathrooms",serviced:"Serviced",furnished:"Furnished",size_sqm:"Floor area",power:"Power supply",estate:"Gated estate",new_build:"New build",bq:"BQ",pool:"Pool",fitted_kitchen:"Fitted kitchen",prepaid_meter:"Prepaid meter",toilets:"Toilets",gym:"Gym",security:"Security",parking:"Parking"};
const impItems=Object.entries(R.lgb_feature_importance_gain_pct).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>({n:IMPN[k]||k,v:v,power:k==="power"}));
let bedC="flat";
function drawBeds(){const s=document.getElementById("beds");clear(s);const w=Math.min(W(),520),h=230,p={l:40,b:28,t:16};s.setAttribute("viewBox",`0 0 ${w} ${h}`);
  const npc=D.lagosBeds[bedC],syn=D.synBeds[bedC];const max=Math.ceil(Math.max(...Object.values(npc),...Object.values(syn))/10)*10;const Y=v=>h-p.b-v/max*(h-p.b-p.t),bw=(w-p.l)/5;
  for(let v=0;v<=max;v+=max/3){el("line",{x1:p.l,x2:w,y1:Y(v),y2:Y(v),stroke:"var(--rule)"},s);el("text",{x:p.l-6,y:Y(v)+3,"text-anchor":"end"},s,Math.round(v)+"m")}
  [1,2,3,4,5].forEach((b,i)=>{const x=p.l+i*bw+bw*.18,cw=bw*.3,nv=npc[b],sv=syn[b];
    if(nv){el("rect",{x:x,y:Y(nv),width:cw,height:Y(0)-Y(nv),rx:1.5,fill:"var(--ink)"},s);el("text",{x:x+cw/2,y:Y(nv)-5,"text-anchor":"middle",class:"val"},s,nv.toFixed(1))}
    if(sv){el("rect",{x:x+cw+3,y:Y(sv),width:cw,height:Y(0)-Y(sv),rx:1.5,fill:"var(--gray-2)"},s);el("text",{x:x+cw*1.5+3,y:Y(sv)-5,"text-anchor":"middle",class:"val"},s,sv.toFixed(1))}
    el("text",{x:x+cw,y:h-8,"text-anchor":"middle"},s,b+" BED")})}
seg("bedCls",b=>{bedC=b.dataset.c;drawBeds()});
(function(){const t=document.getElementById("tblTypes");const rows=[...D.types].sort((a,b)=>b[2]-a[2]);
  t.innerHTML=`<thead><tr><th>Type</th><th>Listings</th><th>Share</th><th>Median ₦/yr</th></tr></thead><tbody>`+rows.map(r=>`<tr><td class="l">${r[0]}</td><td>${r[1].toLocaleString()}</td><td>${(r[1]/R.n_listings*100).toFixed(0)}%</td><td>${ng(r[2]*1e6)}</td></tr>`).join("")+"</tbody>"})();

/* ---------------- areas ---------------- */
let aS="all",aO="rent",aQ="",aSel="lekki";
(function(){const ix=D.locs.filter(l=>l.rsrc==="index").length,tot=D.locs.reduce((a,l)=>a+(l.rl||0),0),sl=D.locs.reduce((a,l)=>a+(l.sl||0),0);
  document.getElementById("areaKpis").innerHTML=[["Areas",D.locs.length,"all NPC tracks"],["With rent index",ix,"the rest imputed"],["Rent listings",tot.toLocaleString(),"behind the index"],["Sale listings",sl.toLocaleString(),"behind the index"]].map(([a,b,c])=>`<div><span class="lbl">${a}</span><span class="big2 num">${b}</span><span class="small">${c}</span></div>`).join("")})();
function drawAreas(){const t=document.getElementById("tblAreas");const q=aQ.trim().toLowerCase();
  let rows=D.locs.filter(r=>(aS==="all"||r.side===aS)&&(!q||r.name.toLowerCase().includes(q)||r.zone.toLowerCase().includes(q)||SUBS.some(x=>x[1]===r.slug&&x[0].toLowerCase().includes(q))));
  const key={rent:r=>r.rent,sale:r=>r.sale||0,yield:r=>r.yld||0,listings:r=>(r.rl||0)+(r.sl||0)}[aO];rows.sort((a,b)=>key(b)-key(a));
  const lo=Math.log10(.5),hi=Math.log10(150),rw=130,X=v=>((Math.log10(Math.max(.5,Math.min(150,v)))-lo)/(hi-lo))*rw;
  t.innerHTML=`<thead><tr><th>Area</th><th>Rent ₦/yr</th><th class="rg" style="text-align:left;min-width:${rw}px"><svg width="${rw}" height="12" viewBox="0 0 ${rw} 12">${[1,10,100].map(v=>`<text x="${X(v)}" y="9" text-anchor="middle">${v}m</text>`).join("")}</svg></th><th>Price ₦</th><th>Yield</th><th>Listings</th><th></th></tr></thead><tbody>`+
  (rows.length?rows.map(r=>{const bar=`<svg width="${rw}" height="18" viewBox="0 0 ${rw} 18" aria-hidden="true">${[1,3,10,30,100].map(v=>`<line x1="${X(v)}" x2="${X(v)}" y1="0" y2="18" stroke="var(--rule)"/>`).join("")}${r.rp25?`<rect x="${X(r.rp25)}" y="5" width="${Math.max(2,X(r.rp75)-X(r.rp25))}" height="8" rx="1.5" fill="var(--ink)"/>`:""}<line x1="${X(r.rent)}" x2="${X(r.rent)}" y1="2" y2="16" stroke="${r.rsrc==="index"?"var(--kinpaku)":"var(--mute-deep)"}" stroke-width="2"/></svg>`;
    return `<tr data-s="${r.slug}" class="${r.slug===aSel?"sel":""}" tabindex="0"><td class="l" style="color:var(--ink);font-weight:500">${r.name}<div class="small" style="font-weight:400">${r.zone}</div></td><td>${ng(r.rent*1e6)}</td><td class="rg">${bar}</td><td>${r.sale?ng(r.sale*1e6):"–"}</td><td style="color:var(--patina-deep);font-weight:600">${r.yld?pct(r.yld):"–"}</td><td>${((r.rl||0)+(r.sl||0)).toLocaleString()}</td><td class="l">${r.rsrc!=="index"?'<span class="tag q">imputed</span>':""}</td></tr>`}).join(""):`<tr><td class="l" colspan="7" style="padding:18px 0;color:var(--muted)">No area matches “${aQ}”. Try a zone such as Kosofe or Ikeja.</td></tr>`)+"</tbody>";
  drawDetail()}
function drawDetail(){const r=bySlug[aSel],c=D.cells[aSel],d=document.getElementById("areaDetail");
  const row=(cls,b)=>{const x=c[cls][b-1];return `<tr><td class="l">${b} bed</td><td>${ng(x[0]*1e6)}${x[1]!=="index"?'<span class="small">*</span>':""}</td><td>${x[2]?ng(x[2]*1e6):"–"}</td><td>${pct(x[3])}</td></tr>`};
  d.innerHTML=`<div class="lbl">${r.zone} · ${r.side}</div><h2>${r.name}</h2>
   <div class="facts"><div><span>Median rent, all homes</span><b>${ng(r.rent*1e6)}</b></div><div><span>Middle half of rents</span><b>${r.rp25?ng(r.rp25*1e6)+" – "+ng(r.rp75*1e6):"–"}</b></div><div><span>Median price, all homes</span><b>${r.sale?ng(r.sale*1e6):"–"}</b></div><div><span>Gross yield</span><b class="p">${r.yld?pct(r.yld):"–"}</b></div><div><span>Rent / sale listings</span><b>${(r.rl||0).toLocaleString()} / ${(r.sl||0).toLocaleString()}</b></div><div><span>Rent figure</span><b>${r.rsrc}</b></div></div>
   <div><div class="lbl" style="margin-bottom:6px">Flats</div><table><thead><tr><th>Size</th><th>Rent</th><th>Price</th><th>Yield</th></tr></thead><tbody>${[1,2,3,4,5].map(b=>row("flat",b)).join("")}</tbody></table></div>
   <div><div class="lbl" style="margin-bottom:6px">Houses</div><table><thead><tr><th>Size</th><th>Rent</th><th>Price</th><th>Yield</th></tr></thead><tbody>${[1,2,3,4,5].map(b=>row("house",b)).join("")}</tbody></table></div>
   ${SUBS.filter(x=>x[1]===aSel).length?`<div><div class="lbl" style="margin-bottom:6px">Places within ${r.name}</div><div class="chips">${SUBS.filter(x=>x[1]===aSel).map(x=>`<a class="chip" href="#value" data-sub="${x[0]}"><i></i>${x[0]}</a>`).join("")}</div></div>`:""}
   <div class="small">* Not published by NPC for this size, so derived from the area figure and Lagos-wide bedroom ratios.</div>
   <a class="go" href="#value" id="valHere">Value a home in ${r.name}</a>`;
  document.getElementById("valHere").addEventListener("click",()=>{window.pickArea&&window.pickArea(r.name)});
  d.querySelectorAll("[data-sub]").forEach(a=>a.addEventListener("click",()=>{window.pickArea&&window.pickArea(a.dataset.sub)}))}
document.getElementById("tblAreas").addEventListener("click",e=>{const tr=e.target.closest("tr[data-s]");if(!tr)return;aSel=tr.dataset.s;drawAreas()});
document.getElementById("tblAreas").addEventListener("keydown",e=>{if(e.key==="Enter"){const tr=e.target.closest("tr[data-s]");if(tr){aSel=tr.dataset.s;drawAreas();document.querySelector(`tr[data-s="${aSel}"]`)?.focus()}}});
seg("aSide",b=>{aS=b.dataset.s;drawAreas()});seg("aSort",b=>{aO=b.dataset.o;drawAreas()});
document.getElementById("aq").addEventListener("input",e=>{aQ=e.target.value;drawAreas()});

/* ---------------- model ---------------- */
function treeVal(t,x){let i=t.r;while(i>=0){const [f,thr,l,r,dl,mt]=t.n[i];let v=x[f];
  if(Array.isArray(thr)){i=(v==null||v<0||Number.isNaN(v))?r:(thr.includes(v)?l:r)}
  else{if(v==null||Number.isNaN(v)){if(mt==="NaN"){i=dl?l:r;continue}v=0}if(mt==="Zero"&&v===0){i=dl?l:r;continue}i=v<=thr?l:r}}return t.l[~i]}
function predictLog(trees,x){let s=0;for(const t of trees)s+=treeVal(t,x);return s}
function encode(Mo,row){return Mo.features.map(f=>{const v=row[f];if(Mo.cats[f]){const k=Mo.cats[f].indexOf(v);return k<0?null:k}return v==null?NaN:+v})}

/* ---------------- valuation ---------------- */
(function(){
  const AM=[["serviced","Serviced"],["estate","Gated estate"],["furnished","Furnished"],["new_build","New build"],["pool","Pool"],["gym","Gym"],["bq","BQ"],["fitted_kitchen","Fitted kitchen"],["prepaid_meter","Prepaid meter"],["security","Security"],["parking","Parking"]];
  const ON=new Set(["serviced","estate","prepaid_meter","fitted_kitchen"]);
  const chips=document.getElementById("amen");
  AM.forEach(([k,n])=>{const b=document.createElement("button");b.type="button";b.className="chip";b.dataset.k=k;b.setAttribute("aria-pressed",ON.has(k)?"true":"false");b.innerHTML="<i></i>"+n;chips.appendChild(b)});
  chips.addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true");run()});
  const LOC=D.locs.map(r=>r.name);
  const q=document.getElementById("q"),sg=document.getElementById("sugg"),qz=document.getElementById("qz");
  const ITEMS=[...D.locs.map(r=>({name:r.name,area:r.name})),...SUBS.map(([n,p])=>({name:n,area:bySlug[p].name,sub:1}))];
  const byItem=Object.fromEntries(ITEMS.map(i=>[i.name,i]));
  const adjEl=document.getElementById("adj"),adjF=document.getElementById("adjF"),adjL=document.getElementById("adjL");
  let place="Lekki",hood="Lekki",act=0,Mo=null,power="24h",beds=3,baths=4,purpose="rent";
  q.value=hood;qz.textContent=byName[hood].zone;
  function matches(){const t=q.value.trim().toLowerCase();return ITEMS.filter(i=>!t||i.name.toLowerCase().includes(t)||(!i.sub&&byName[i.area].zone.toLowerCase().includes(t))||(i.sub&&t.length>2&&i.area.toLowerCase().includes(t))).sort((a,b)=>(a.name.toLowerCase().startsWith(t)?0:1)-(b.name.toLowerCase().startsWith(t)?0:1)||(a.sub||0)-(b.sub||0)||(byName[b.area].rl||0)-(byName[a.area].rl||0)).slice(0,40)}
  function showS(){const m=matches();sg.innerHTML="";if(!m.length){sg.innerHTML='<div class="small" style="padding:8px 10px">No Lagos area matches. Try Lekki, Yaba or Ikorodu.</div>'}
    m.forEach((it,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","option");if(i===act)b.className="on";const r=byName[it.area];b.innerHTML=it.name+"<span>"+(it.sub?"in "+it.area:r.zone+" · "+ng(r.rent*1e6)+(r.rsrc!=="index"?" · imputed":""))+"</span>";b.addEventListener("mousedown",e=>{e.preventDefault();pick(it.name)});sg.appendChild(b)});
    sg.hidden=false;q.setAttribute("aria-expanded","true")}
  function hideS(){sg.hidden=true;q.setAttribute("aria-expanded","false")}
  function pick(n){const it=byItem[n];if(!it)return;place=n;hood=it.area;q.value=n;qz.textContent=it.sub?"in "+it.area:byName[hood].zone;
    adjF.hidden=!it.sub;adjL.textContent="Location adjustment vs "+hood+", %";if(it.sub&&adjEl.dataset.for!==n){adjEl.value=0;adjEl.dataset.for=n}hideS();window.setLoc&&window.setLoc(n);run()}
  window.pickArea=pick;
  q.addEventListener("focus",()=>{q.select();act=0;showS()});
  q.addEventListener("input",()=>{act=0;showS()});
  q.addEventListener("blur",()=>{setTimeout(()=>{hideS();if(!byItem[q.value])q.value=place},100)});
  q.addEventListener("keydown",e=>{const m=matches();if(e.key==="ArrowDown"){act=Math.min(act+1,m.length-1);showS();e.preventDefault()}else if(e.key==="ArrowUp"){act=Math.max(act-1,0);showS();e.preventDefault()}else if(e.key==="Enter"){e.preventDefault();if(m[act])pick(m[act].name)}else if(e.key==="Escape"){hideS();q.blur()}});
  const pt=document.getElementById("ptype");
  function steppers(){const one=pt.value==="Mini Flat"||pt.value==="Self Contain";if(one)beds=1;
    baths=Math.max(1,Math.min(baths,beds+2));
    document.getElementById("bedV").textContent=beds;document.getElementById("bathV").textContent=baths;
    document.getElementById("bedM").disabled=one||beds<=1;document.getElementById("bedP").disabled=one||beds>=5;
    document.getElementById("bathM").disabled=baths<=1;document.getElementById("bathP").disabled=baths>=beds+2}
  pt.addEventListener("change",()=>{baths=pt.value==="Self Contain"?1:beds+1;steppers();run()});
  [["bedM",-1,0],["bedP",1,0],["bathM",0,-1],["bathP",0,1]].forEach(([id,db,dt])=>document.getElementById(id).addEventListener("click",()=>{beds+=db;if(db)baths=Math.max(1,baths+db);baths+=dt;steppers();run()}));
  seg("power",b=>{power=b.dataset.v;run()});
  const pg=document.getElementById("purpose");
  pg.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;[...pg.children].forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));purpose=b.dataset.v;showPF();run()});
  function showPF(){document.querySelectorAll(".pf").forEach(f=>f.hidden=f.dataset.for!==purpose)}
  showPF();
  document.getElementById("spec").addEventListener("change",e=>{document.getElementById("rate").value=e.target.value;run()});
  ["size","fsv","ltv","rate","outg","price","adj"].forEach(id=>document.getElementById(id).addEventListener("input",run));
  document.getElementById("estForm").addEventListener("submit",e=>{e.preventDefault();run()});
  steppers();
  const num=(id,d)=>{const v=parseFloat(document.getElementById(id).value);return Number.isFinite(v)?v:d};
  function defaultArea(){const base=28+38*beds;return Math.round(base*(HOUSE.includes(pt.value)?1.25:1)*(pt.value==="Self Contain"?.6:1))}
  function bar(lo,mid,hi,ref){const L=Math.log,a=Math.min(lo,ref||lo)/1.25,b=Math.max(hi,ref||hi)*1.25,P=v=>((L(v)-L(a))/(L(b)-L(a))*100)+"%";
    const band=document.getElementById("rBand");band.style.left=P(lo);band.style.width=`calc(${P(hi)} - ${P(lo)})`;
    document.getElementById("rMid").style.left=`calc(${P(mid)} - 1px)`;const n=document.getElementById("rNpc");n.hidden=!ref;if(ref)n.style.left=P(ref);
    document.getElementById("rLo").textContent=ng(a);document.getElementById("rHi").textContent=ng(b)}
  function big(v){const m=v/1e6;document.getElementById("rBig").innerHTML=(m>=1000?(m/1000).toFixed(2)+"<small>bn</small>":(m>=100?m.toFixed(0):m>=10?m.toFixed(1):m.toFixed(2))+"<small>m</small>")}
  function facts(list){document.getElementById("facts").innerHTML=list.map(([k,v,p])=>`<div><span>${k}</span><b${p?' class="p"':""}>${v}</b></div>`).join("")}
  function run(){if(!Mo)return;const sz=parseFloat(document.getElementById("size").value);const hasSz=Number.isFinite(sz)&&sz>0;
    const r=byName[hood];
    const row={bedrooms:beds,bathrooms:baths,toilets:baths+1,size_sqm:hasSz?sz:NaN,hood:hood,district:r.zone,ptype:pt.value,power:power};
    AM.forEach(([k])=>row[k]=chips.querySelector('[data-k="'+k+'"]').getAttribute("aria-pressed")==="true"?1:0);
    const x=encode(Mo,row),m=predictLog(Mo.models.p50,x),w=Mo.conformal_width;
    let mid=Math.exp(m),lo=Math.min(mid,Math.exp(predictLog(Mo.models.p10,x)-w)),hi=Math.max(mid,Math.exp(predictLog(Mo.models.p90,x)+w));
    const isSub=!!byItem[place].sub,af=isSub?1+num("adj",0)/100:1;mid*=af;lo*=af;hi*=af;
    const cls=HOUSE.includes(pt.value)?"house":"flat",cell=D.cells[r.slug][cls][Math.min(5,beds)-1];
    const cellRent=cell[0]*1e6,cellSale=cell[2]?cell[2]*1e6:null,yld=cell[3];
    const am=AM.filter(([k])=>row[k]).map(([,n])=>n.toLowerCase());
    const desc=beds+"-bed "+pt.value.toLowerCase()+" in "+place+(isSub?" ("+hood+(af!==1?", "+(af>1?"+":"")+Math.round((af-1)*100)+"% location adjustment":", no location adjustment")+")":"")+", "+baths+" bath"+(baths>1?"s":"")+(hasSz?", "+sz+" sqm":"")+", "+({"24h":"24h power","inverter_solar":"inverter / solar","generator":"generator","public_only":"public supply only"})[power]+(am.length?", "+am.join(", "):"")+".";
    document.getElementById("rSub").textContent=desc;
    const H=document.getElementById("rHead"),B=document.getElementById("basis"),rng=document.getElementById("rRng");rng.hidden=false;
    const mv=mid/yld,mvLo=lo/yld,mvHi=hi/yld;
    if(purpose==="rent"){H.textContent="Market rent, ₦ per year";big(mid);bar(lo,mid,hi,cellRent);
      facts([["80% range",ng(lo)+" – "+ng(hi)],["Per month","₦"+Math.round(mid/12/1000).toLocaleString()+"k"],[`${hood} median, ${beds}-bed ${cls}`,ng(cellRent),1],[`Versus ${hood} median`,((mid/cellRent-1)*100>=0?"+":"")+((mid/cellRent-1)*100).toFixed(0)+"%"]]);
      B.innerHTML="<b>Basis: market rent.</b> The patina line marks the NPC median for the same area, class and bedrooms."}
    else if(purpose==="sale"){H.textContent="Market value, ₦";big(mv);bar(mvLo,mv,mvHi,cellSale);
      facts([["80% range",ng(mvLo)+" – "+ng(mvHi)],["Market rent used",ng(mid)+" a year"],["Gross yield used",pct(yld),1],[`${hood} median price, ${beds}-bed ${cls}`,cellSale?ng(cellSale):"not published"]]);
      B.innerHTML=`<b>Basis: market value, income approach.</b> Rent ÷ gross yield for ${hood} ${cls}s with ${beds} beds (${cell[4]==="index"?"NPC rent ÷ NPC price":"yield from the "+cell[4]+" level"}). The patina line marks the NPC median price.`}
    else if(purpose==="mortgage"){const f=num("fsv",70)/100,l=num("ltv",60)/100,fsv=mv*f;H.textContent="Forced-sale value, ₦";big(fsv);bar(mvLo*f,fsv,mvHi*f,mv);
      facts([["Market value",ng(mv)],["Forced-sale value ("+Math.round(f*100)+"%)",ng(fsv),1],["Indicative loan at "+Math.round(l*100)+"% of FSV",ng(fsv*l)],["Rent cover, a year",ng(mid)]]);
      B.innerHTML="<b>Basis: market value and forced-sale value.</b> Lenders usually secure loans on forced-sale value. The patina line marks market value. The 70% default is an assumption, so use your lender's figure."}
    else if(purpose==="insurance"){const gfa=hasSz?sz:defaultArea(),rate=num("rate",650000),build=gfa*rate,rc=build*1.125*1.05;H.textContent="Reinstatement cost, ₦";big(rc);rng.hidden=true;
      facts([["Floor area"+(hasSz?"":" (typical for this home)"),gfa+" sqm"],["Build cost",ng(build)+" at ₦"+Math.round(rate/1000)+"k/sqm"],["Fees 12.5%, debris 5%",ng(rc-build)],["Market value, for reference",ng(mv),1]]);
      B.innerHTML="<b>Basis: reinstatement cost.</b> What it would cost to rebuild today, excluding land. Insure for this, not market value. Build costs are assumptions, so use a current quantity surveyor's rate."}
    else{const o=num("outg",15)/100,pr=num("price",NaN)*1e6,base=Number.isFinite(pr)&&pr>0?pr:mv,net=mid*(1-o);H.textContent="Net yield";document.getElementById("rBig").innerHTML=(net/base*100).toFixed(1)+"<small>%</small>";bar(lo/base,mid/base,hi/base,yld);
      document.getElementById("rLo").textContent=pct(Math.min(lo/base,yld)/1.25);document.getElementById("rHi").textContent=pct(Math.max(hi/base,yld)*1.25);
      facts([["Price used",ng(base)+(Number.isFinite(pr)&&pr>0?" (yours)":" (market value)")],["Gross yield",pct(mid/base)],["Net income, a year",ng(net)],["Area gross yield",pct(yld),1]]);
      B.innerHTML="<b>Basis: investment value.</b> Market rent against the price, after the outgoings and voids you set. The patina line marks the area's gross yield."}
  }
  const go=document.getElementById("go");
  fetch("avm_model.json").then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>{Mo=j;go.disabled=false;go.textContent="Value this home";run()})
   .catch(()=>{go.textContent="Model unavailable";document.getElementById("rSub").textContent="The model file didn't load. Reload the page to try again."});
})();


/* ---------------- location analysis ---------------- */
const LAG=D.mkt.lagos;
const RANKED=[...D.locs].sort((a,b)=>b.rent-a.rent);
const tierOf=r=>{const i=RANKED.indexOf(r),q=i/RANKED.length;return q<.25?"Prime":q<.5?"Upper":q<.75?"Mid-market":"Value"};
let locSel={name:"Lekki",slug:"lekki"};
const signed=(v,d=1,u="%")=>v==null||!isFinite(v)?"–":(v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(d)+u;
function strip(r){const w=Math.min(W(),1048),h=64,p=14,lo=Math.log10(.5),hi=Math.log10(80),X=v=>p+(Math.log10(Math.max(.5,Math.min(80,v)))-lo)/(hi-lo)*(w-2*p);
  let s=`<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Where ${r.name} sits among Lagos areas by median rent">`;
  [1,3,10,30].forEach(v=>{s+=`<line x1="${X(v)}" x2="${X(v)}" y1="8" y2="${h-18}" stroke="var(--rule)"/><text x="${X(v)}" y="${h-4}" text-anchor="middle">₦${v}m</text>`});
  s+=`<line x1="${X(LAG.rent)}" x2="${X(LAG.rent)}" y1="4" y2="${h-18}" stroke="var(--patina-deep)" stroke-width="1.5"/><text x="${X(LAG.rent)+5}" y="12" style="fill:var(--patina-deep)">LAGOS ₦${LAG.rent}m</text>`;
  D.locs.forEach(o=>{if(o!==r)s+=`<circle cx="${X(o.rent)}" cy="28" r="4" fill="var(--mute-deep)" fill-opacity=".45"><title>${o.name} · ${ng(o.rent*1e6)}</title></circle>`});
  s+=`<circle cx="${X(r.rent)}" cy="28" r="7" fill="var(--kinpaku)" stroke="var(--ink)" stroke-width="1"/><text x="${X(r.rent)}" y="50" text-anchor="middle" class="labb" style="font-size:11.5px">${r.name}</text></svg>`;return s}
function mismatch(beds,w0){const w=Math.min(w0||W(),W(),520),rows=[1,2,3,4,5].filter(b=>beds&&beds[b]!=null);if(!rows.length)return '<p class="small">Not enough searches to publish.</p>';
  const h=rows.length*26+20,lw=96,mid=lw+(w-lw)/2,half=(w-lw)/2-62,max=Math.max(25,...rows.map(b=>Math.abs(beds[b]))),X=v=>mid+v/max*half;
  let s=`<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Bedroom mismatch">`;s+=`<line x1="${mid}" x2="${mid}" y1="0" y2="${h-16}" stroke="var(--edge)"/>`;
  rows.forEach((b,i)=>{const v=beds[b],y=4+i*26;s+=`<text x="0" y="${y+11}" class="lab">${b}${b===5?"+":""} bedroom${b>1?"s":""}</text><rect x="${Math.min(X(v),mid)}" y="${y+1}" width="${Math.max(1,Math.abs(X(v)-mid))}" height="12" rx="1.5" fill="${v>0?"var(--patina)":"var(--gray-2)"}"/><text x="${v>0?X(v)+6:X(v)-6}" y="${y+11}" text-anchor="${v>0?"start":"end"}" class="val">${signed(v,1," pts")}</text>`});
  s+=`<text x="${mid+6}" y="${h-3}">MORE WANTED →</text><text x="${mid-6}" y="${h-3}" text-anchor="end">← MORE LISTED</text></svg>`;return s}
function verdicts(r,m){const v=[],d=m&&m.demand;
  const rr=(r.rent/LAG.rent-1)*100;v.push(`${tierOf(r)} area: median rent ${ng(r.rent*1e6)} is ${Math.abs(rr).toFixed(0)}% ${rr>=0?"above":"below"} the Lagos median, ranking ${RANKED.indexOf(r)+1} of ${RANKED.length}.`);
  if(d&&d.spl_rent){const i=d.spl_rent.index;v.push(i>=150?`Tight rental market: ${(i/100).toFixed(1)}× the national search pressure per listing. Expect quick lets and firm rents.`:i>=90?`Balanced rental market: search pressure is close to the national rate (index ${i}).`:`Plenty of rental stock for the searches it gets (index ${i}, national 100). Tenants have room to negotiate.`)}
  if(d&&d.budget_rent)v.push(`Renters searching here budget ${Math.abs(d.budget_rent.gap)}% ${d.budget_rent.gap<0?"below":"above"} asking, and only ${d.budget_rent.within}% of rent listings fall within the typical budget.`);
  if(d&&d.nothing_rent&&d.nothing_rent.mostly)v.push(`Unmet demand: ${d.nothing_rent.pct}% of rent searches found nothing, ${d.nothing_rent.mostly.replace("Mostly","mostly")}.`);
  if(d&&d.serviced&&d.serviced[1]>d.serviced[0]*5)v.push(`Serviced homes make up ${d.serviced[1]}% of rent listings, but only ${d.serviced[0]}% of searches ask for one.`);
  if(m&&m.rent_mom!=null)v.push(`Asking rents moved ${signed(m.rent_mom)} on the previous month${m.sale_mom!=null?`, and asking prices moved ${signed(m.sale_mom)}`:""}.`);
  if(r.yld)v.push(`Gross yield is about ${pct(r.yld)}, against roughly ${pct(LAG.yld)} across Lagos.`);
  return v}
function drawLocation(){const r=bySlug[locSel.slug],m=D.mkt.areas[r.slug]||{},d=m.demand,isSub=locSel.name!==r.name;
  document.getElementById("locTitle").textContent=locSel.name;const lq=document.getElementById("lq");if(document.activeElement!==lq)lq.value=locSel.name;document.getElementById("lqz").textContent=isSub?"in "+r.name:r.zone;
  const peers=D.locs.filter(o=>o!==r&&o.zone===r.zone).sort((a,b)=>Math.abs(Math.log(a.rent/r.rent))-Math.abs(Math.log(b.rent/r.rent))).slice(0,4);
  const near=D.locs.filter(o=>o!==r&&o.zone!==r.zone).sort((a,b)=>Math.abs(Math.log(a.rent/r.rent))-Math.abs(Math.log(b.rent/r.rent))).slice(0,4);
  const places=SUBS.filter(x=>x[1]===r.slug).map(x=>x[0]);
  const kv=(l,v,s)=>`<div><span class="lbl">${l}</span><span class="big2 num">${v}</span><span class="small">${s}</span></div>`;
  const MAPQ={"Ado":"Ado Road, Ajah","Addo":"Addo Road, Ajah","Agric":"Agric, Ikorodu","Sabo":"Sabo, Yaba","Chevron":"Chevron Drive, Lekki","Ebute":"Ebute, Ikorodu","Alaba":"Alaba International Market, Ojo","Marina":"Marina, Lagos Island","Jakande":"Jakande Estate, Lekki","Masha":"Masha, Surulere","Mende":"Mende, Maryland","Isheri":"Isheri Olofin","Agbara-Igbesa":"Agbara"};const mapQ=(MAPQ[locSel.name]||locSel.name)+", Lagos, Nigeria";const yr=[...D.locs].filter(o=>o.yld).sort((a,b)=>b.yld-a.yld);
  let h=`${isSub?`<div class="notice" style="margin:0 0 22px"><span class="tag q">Place</span><span>${locSel.name} is in ${r.name}. NPC publishes no separate figures for it, so the analysis below is for ${r.name}. Use the location adjustment on the Valuation page to price ${locSel.name} itself.</span></div>`:""}
  ${r.rsrc!=="index"?`<div class="notice" style="margin:0 0 22px"><span class="tag q">Imputed</span><span>NPC doesn't publish a rent figure for ${r.name}, so its rent is ${r.rsrc}. Read the price figures with care.</span></div>`:""}
  <div class="lbl">${r.zone} · ${r.side}</div>
  <div class="kv kv4" style="margin-top:6px">${kv("Price tier",tierOf(r),"#"+(RANKED.indexOf(r)+1)+" of "+RANKED.length+" by rent")}${kv("Median rent",ng(r.rent*1e6),signed((r.rent/LAG.rent-1)*100,0)+" vs Lagos")}${kv("Median price",r.sale?ng(r.sale*1e6):"–",r.sale?signed((r.sale/LAG.sale-1)*100,0)+" vs Lagos":"not published")}${kv("Gross yield",r.yld?pct(r.yld):"–",r.yld&&yr.indexOf(r)>=0?"#"+(yr.indexOf(r)+1)+" of "+yr.length+" areas":"area cells")}</div>
  <section><h2>Where it sits in Lagos</h2><p class="small" style="margin-top:4px">All 48 areas by median yearly rent. ${r.name} is the gold dot.</p>${strip(r)}</section>
  <section><h2>On the map</h2><p class="small" style="margin-top:4px">The pin is where Google Maps places ${locSel.name}. For a district or estate that is roughly its centre, not a street address.</p>
  <div class="mapbox"><iframe title="Map of ${locSel.name}, Lagos" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="https://www.google.com/maps?q=${encodeURIComponent(mapQ)}&z=${isSub?15:13}&output=embed"></iframe></div>
  <p class="small" style="margin-top:8px"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQ)}" target="_blank" rel="noopener">Open ${locSel.name} in Google Maps</a></p></section>
  <section><h2>Reading the location</h2><ul class="plain" style="margin-top:12px">${verdicts(r,m).map(x=>`<li>${x}</li>`).join("")}</ul></section>`;
  if(d){const sp=(k)=>d["spl_"+k];h+=`<section><h2>Demand and supply</h2><p class="small" style="margin-top:4px">NPC searches against live listings, 28 Oct to 26 Nov 2026. ${r.name} had ${d.searches?d.searches.toLocaleString():"–"} searches.</p>
    <div class="tw" style="margin-top:14px"><table><thead><tr><th>Measure</th><th>Rent</th><th>Sale</th><th>Lagos rent</th></tr></thead><tbody>
    <tr><td class="l">Searches per live listing</td><td>${sp("rent")?sp("rent").v:"–"}</td><td>${sp("sale")?sp("sale").v:"–"}</td><td>${LAG.demand.spl_rent.v}</td></tr>
    <tr><td class="l">Pressure index (national = 100)</td><td style="color:var(--patina-deep);font-weight:600">${sp("rent")?sp("rent").index:"–"}</td><td>${sp("sale")?sp("sale").index:"–"}</td><td>${LAG.demand.spl_rent.index}</td></tr>
    <tr><td class="l">Searches that found nothing</td><td>${d.nothing_rent?d.nothing_rent.pct+"%":"–"}</td><td>${d.nothing_sale?d.nothing_sale.pct+"%":"–"}</td><td>${LAG.demand.nothing_rent.pct}%</td></tr>
    <tr><td class="l">Typical budget vs asking</td><td>${d.budget_rent?d.budget_rent.budget+" vs "+d.budget_rent.asking:"–"}</td><td>${d.budget_sale?d.budget_sale.budget+" vs "+d.budget_sale.asking:"–"}</td><td>${LAG.demand.budget_rent.budget} vs ${LAG.demand.budget_rent.asking}</td></tr>
    <tr><td class="l">Listings within typical budget</td><td>${d.budget_rent?d.budget_rent.within+"%":"–"}</td><td>${d.budget_sale?d.budget_sale.within+"%":"–"}</td><td>${LAG.demand.budget_rent.within}%</td></tr>
    <tr><td class="l">Enquiries per 100 listings</td><td>${d.enq_rent??"–"}</td><td>${d.enq_sale??"–"}</td><td>${LAG.demand.enq_rent}</td></tr>
    <tr><td class="l">Serviced: searched / listed</td><td>${d.serviced?d.serviced[0]+"% / "+d.serviced[1]+"%":"–"}</td><td>–</td><td>${LAG.demand.serviced[0]}% / ${LAG.demand.serviced[1]}%</td></tr>
    <tr><td class="l">Furnished: searched / listed</td><td>${d.furnished?d.furnished[0]+"% / "+d.furnished[1]+"%":"–"}</td><td>–</td><td>${LAG.demand.furnished[0]}% / ${LAG.demand.furnished[1]}%</td></tr>
    </tbody></table></div>
    <h3 style="margin-top:24px">Bedrooms: what people search for vs what's listed</h3><div style="max-width:560px">${mismatch(d.beds,560)}</div></section>`}
  else h+=`<section><h2>Demand and supply</h2><p class="small" style="margin-top:6px">NPC doesn't publish demand figures for ${r.name} yet because it gets too few searches.</p></section>`;
  h+=`<div class="grid2"><section class="cell"><h2>Momentum and depth</h2><div class="facts" style="margin-top:12px">
    <div><span>Rent, change on last month</span><b class="p">${signed(m.rent_mom)}</b></div><div><span>Price, change on last month</span><b>${signed(m.sale_mom)}</b></div>
    <div><span>Rent listings in the index</span><b>${(r.rl||0).toLocaleString()}</b></div><div><span>Sale listings in the index</span><b>${(r.sl||0).toLocaleString()}</b></div>
    <div><span>Houses among rent listings</span><b>${r.rl&&r.hl?Math.round(r.hl/r.rl*100)+"%":"–"}</b></div>
    <div><span>Enquiries from abroad, Q3 2026</span><b>${D.mkt.diaspora[r.slug]!=null?D.mkt.diaspora[r.slug]+"%":"–"}</b></div></div></section>
    <section class="cell"><h2>Similar areas</h2><p class="small" style="margin-top:6px">Same zone, then other zones at a similar rent level.</p><div class="chips" style="margin-top:12px">${[...peers,...near].map(o=>`<button type="button" class="chip" data-loc="${o.name}"><i></i>${o.name} · ${ng(o.rent*1e6)}</button>`).join("")}</div>
    ${places.length?`<h3 style="margin-top:20px">Places within ${r.name}</h3><div class="chips" style="margin-top:10px">${places.map(p=>`<button type="button" class="chip" data-loc="${p}"><i></i>${p}</button>`).join("")}</div>`:""}
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="go" href="#value" id="locVal">Value a home in ${locSel.name}</a></div>
    <p class="small" style="margin-top:12px">More on ${r.name}: <a href="https://nigeriapropertycentre.com/market-trends/demand-trends/lagos/${r.slug}" target="_blank" rel="noopener">NPC demand report</a></p></section></div>`;
  const B=document.getElementById("locBody");B.innerHTML=h;
  B.querySelectorAll("[data-loc]").forEach(b=>b.addEventListener("click",()=>{setLoc(b.dataset.loc);window.scrollTo(0,0)}));
  document.getElementById("locVal").addEventListener("click",()=>{window.pickArea&&window.pickArea(locSel.name)})}
function setLoc(n){const it=ITEMS_ALL.find(i=>i.name===n);if(!it)return;locSel={name:n,slug:byName[it.area].slug};if(!document.getElementById("p-location").hidden)drawLocation()}
window.setLoc=setLoc;
const ITEMS_ALL=[...D.locs.map(r=>({name:r.name,area:r.name})),...SUBS.map(([n,p])=>({name:n,area:bySlug[p].name,sub:1}))];
(function(){const q=document.getElementById("lq"),sg=document.getElementById("lsugg");let act=0;
  const matches=()=>{const t=q.value.trim().toLowerCase();return ITEMS_ALL.filter(i=>!t||i.name.toLowerCase().includes(t)||(i.sub&&t.length>2&&i.area.toLowerCase().includes(t))).sort((a,b)=>(a.name.toLowerCase().startsWith(t)?0:1)-(b.name.toLowerCase().startsWith(t)?0:1)||(a.sub||0)-(b.sub||0)).slice(0,40)};
  const show=()=>{const m=matches();sg.innerHTML=m.length?"":'<div class="small" style="padding:8px 10px">No Lagos area or place matches.</div>';m.forEach((it,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","option");if(i===act)b.className="on";b.innerHTML=it.name+"<span>"+(it.sub?"in "+it.area:byName[it.area].zone)+"</span>";b.addEventListener("mousedown",e=>{e.preventDefault();pick(it.name)});sg.appendChild(b)});sg.hidden=false;q.setAttribute("aria-expanded","true")};
  const hide=()=>{sg.hidden=true;q.setAttribute("aria-expanded","false")};
  const pick=n=>{hide();q.blur();setLoc(n)};
  q.addEventListener("focus",()=>{q.select();act=0;show()});q.addEventListener("input",()=>{act=0;show()});
  q.addEventListener("blur",()=>setTimeout(()=>{hide();q.value=locSel.name},100));
  q.addEventListener("keydown",e=>{const m=matches();if(e.key==="ArrowDown"){act=Math.min(act+1,m.length-1);show();e.preventDefault()}else if(e.key==="ArrowUp"){act=Math.max(act-1,0);show();e.preventDefault()}else if(e.key==="Enter"){e.preventDefault();if(m[act])pick(m[act].name)}else if(e.key==="Escape"){hide();q.blur()}})})();

/* ---------------- market analysis ---------------- */
let mkM="rent";
(function(){const L=LAG,k=(l,v,s)=>`<div><span class="lbl">${l}</span><span class="big2 num">${v}</span><span class="small">${s}</span></div>`;
  document.getElementById("mkKpis").innerHTML=k("Median rent","₦"+L.rent+"m",signed(L.rent_mom)+" on last month · "+L.rl.toLocaleString()+" listings")+k("Median price","₦"+L.sale+"m",signed(L.sale_mom)+" on last month · "+L.sl.toLocaleString()+" listings")+k("Searches per rent listing",L.demand.spl_rent.v,"index "+L.demand.spl_rent.index+" · national 100")+k("Renter budgets",Math.abs(L.demand.budget_rent.gap)+"% below","asking: "+L.demand.budget_rent.budget+" vs "+L.demand.budget_rent.asking)+k("Days to let / sell",L.let_days+" / "+L.sell_days,"Nigeria median, Q3 2026")+k("Enquiries from abroad",L.diaspora+"%","of Lagos enquiries, Q3 2026")+k("Gross yield",pct(L.yld),"median across areas")+k("Rent searches with no result",L.demand.nothing_rent.pct+"%",L.demand.nothing_rent.mostly.replace("Mostly","mostly"))})();
function drawMkScatter(){const s=document.getElementById("mkScatter");clear(s);const w=W(),h=Math.min(480,Math.max(320,w*.5)),p={l:46,r:16,t:14,b:34};s.setAttribute("viewBox",`0 0 ${w} ${h}`);
  const pts=D.locs.map(r=>({r,d:(D.mkt.areas[r.slug]||{}).demand})).filter(o=>o.d&&o.d["spl_"+mkM]&&(mkM==="rent"?o.r.rsrc==="index":o.r.sale));
  const xv=o=>mkM==="rent"?o.r.rent:o.r.sale,yv=o=>o.d["spl_"+mkM].index;
  const xs=pts.map(xv),lo=Math.log10(Math.min(...xs)*.8),hi=Math.log10(Math.max(...xs)*1.2),ymax=Math.ceil(Math.max(...pts.map(yv),150)/100)*100;
  const X=v=>p.l+(Math.log10(v)-lo)/(hi-lo)*(w-p.l-p.r),Y=v=>h-p.b-v/ymax*(h-p.t-p.b);
  const ticks=mkM==="rent"?[1,2,5,10,20,50]:[50,100,200,500,1000,2000];
  ticks.filter(v=>Math.log10(v)>=lo&&Math.log10(v)<=hi).forEach(v=>{el("line",{x1:X(v),x2:X(v),y1:p.t,y2:h-p.b,stroke:"var(--rule)"},s);el("text",{x:X(v),y:h-p.b+14,"text-anchor":"middle"},s,"₦"+v+"m")});
  for(let v=0;v<=ymax;v+=ymax/4){el("line",{x1:p.l,x2:w-p.r,y1:Y(v),y2:Y(v),stroke:"var(--rule)"},s);el("text",{x:p.l-6,y:Y(v)+3,"text-anchor":"end"},s,Math.round(v))}
  el("line",{x1:p.l,x2:w-p.r,y1:Y(100),y2:Y(100),stroke:"var(--kinpaku-deep)","stroke-dasharray":"3 3"},s);el("text",{x:w-p.r,y:Y(100)-5,"text-anchor":"end"},s,"NATIONAL = 100");
  el("text",{x:w-p.r,y:h-4,"text-anchor":"end"},s,(mkM==="rent"?"MEDIAN RENT":"MEDIAN PRICE")+" →");el("text",{x:p.l+4,y:p.t+10},s,"↑ SEARCH PRESSURE INDEX");
  const maxL=Math.max(...pts.map(o=>o.d["spl_"+mkM].listings));
  const lab=new Set([...pts].sort((a,b)=>b.d["spl_"+mkM].listings-a.d["spl_"+mkM].listings).slice(0,6).concat([...pts].sort((a,b)=>yv(b)-yv(a)).slice(0,5)));
  pts.forEach(o=>{const c=el("circle",{cx:X(xv(o)),cy:Y(yv(o)),r:3+9*Math.sqrt(o.d["spl_"+mkM].listings/maxL),fill:yv(o)>=100?"var(--patina)":"var(--mute-deep)","fill-opacity":.55,stroke:yv(o)>=100?"var(--patina-deep)":"var(--faint)","stroke-width":1,style:"cursor:pointer"},s);
    el("title",{},c,`${o.r.name}\n${o.d["spl_"+mkM].v} searches per listing · index ${yv(o)}\n${o.d["spl_"+mkM].listings.toLocaleString()} listings`);c.addEventListener("click",()=>{setLoc(o.r.name);location.hash="location"});
    if(lab.has(o))el("text",{x:X(xv(o))+8,y:Y(yv(o))+3,class:"lab",style:"font-size:11px"},s,o.r.name)})}
seg("mkMode",b=>{mkM=b.dataset.m;drawMkScatter()});
function drawMkRest(){const rows=D.locs.map(r=>({r,d:(D.mkt.areas[r.slug]||{}).demand})).filter(o=>o.d&&o.d.spl_rent).sort((a,b)=>b.d.spl_rent.v-a.d.spl_rent.v).slice(0,12);
  document.getElementById("mkComp").innerHTML=`<thead><tr><th>Area</th><th>Per listing</th><th>Index</th><th>Found nothing</th><th>Budget gap</th></tr></thead><tbody>`+rows.map((o,i)=>`<tr data-loc="${o.r.name}" style="cursor:pointer"><td class="l"><span class="mono small">${String(i+1).padStart(2,"0")}</span> ${o.r.name}</td><td>${o.d.spl_rent.v}</td><td style="color:var(--patina-deep);font-weight:600">${o.d.spl_rent.index}</td><td>${o.d.nothing_rent?o.d.nothing_rent.pct+"%":"–"}</td><td>${o.d.budget_rent?signed(o.d.budget_rent.gap,0):"–"}</td></tr>`).join("")+"</tbody>";
  document.querySelectorAll("#mkComp [data-loc]").forEach(tr=>tr.addEventListener("click",()=>{setLoc(tr.dataset.loc);location.hash="location"}));
  // momentum
  const mm=D.locs.filter(r=>r.rl>=100&&(D.mkt.areas[r.slug]||{}).rent_mom!=null).map(r=>({n:r.name,v:D.mkt.areas[r.slug].rent_mom})).sort((a,b)=>b.v-a.v);
  const s=document.getElementById("mkMom");clear(s);const w=Math.min(W(),520),lw=120,rh=22,h=mm.length*rh+24;s.setAttribute("viewBox",`0 0 ${w} ${h}`);const max=Math.max(5,...mm.map(o=>Math.abs(o.v))),mid=lw+(w-lw)/2,X=v=>mid+v/max*((w-lw)/2-48);
  el("line",{x1:mid,x2:mid,y1:0,y2:h-18,stroke:"var(--edge)"},s);[-max,0,max].forEach(v=>el("text",{x:X(v),y:h-4,"text-anchor":"middle"},s,signed(v,0)));
  mm.forEach((o,i)=>{const y=4+i*rh;el("text",{x:0,y:y+11,class:"lab"},s,o.n);el("rect",{x:Math.min(X(o.v),mid),y:y+2,width:Math.max(1,Math.abs(X(o.v)-mid)),height:11,rx:1.5,fill:o.v>=0?"var(--patina)":"var(--gray-2)"},s);el("text",{x:o.v>=0?X(o.v)+5:X(o.v)-5,y:y+11,"text-anchor":o.v>=0?"start":"end",class:"val"},s,signed(o.v))});
  // affordability
  document.getElementById("mkAfford").innerHTML=`<thead><tr><th>Area</th><th>Home</th><th>Asking</th><th>Searchers' budget</th><th>Gap</th><th>Agent requests</th><th>Gap</th></tr></thead><tbody>`+D.mkt.afford.map(a=>`<tr><td class="l">${a[0]}</td><td class="l">${a[2]}-bed ${a[1].toLowerCase()}</td><td>₦${a[3]}m</td><td>${a[4]!=null?"₦"+a[4]+"m":"–"}</td><td style="color:var(--patina-deep);font-weight:600">${a[5]!=null?signed(a[5],0):"–"}</td><td>${a[6]!=null?"₦"+a[6]+"m":"–"}</td><td>${a[7]!=null?signed(a[7],0):"–"}</td></tr>`).join("")+"</tbody>";
  document.getElementById("mkBeds").outerHTML=mismatch(LAG.demand.beds).replace('<svg class="chart"','<svg class="chart" id="mkBeds"');
  // sides
  const side=sd=>{const a=D.locs.filter(r=>r.side===sd),ix=a.filter(r=>r.rsrc==="index"),med=arr=>{const s=[...arr].sort((x,y)=>x-y);return s.length?s[Math.floor(s.length/2)]:null};
    const dm=a.map(r=>(D.mkt.areas[r.slug]||{}).demand).filter(d=>d&&d.spl_rent);const wi=dm.reduce((t,d)=>t+d.spl_rent.index*d.spl_rent.listings,0)/dm.reduce((t,d)=>t+d.spl_rent.listings,0);
    return [a.length,ix.reduce((t,r)=>t+r.rl,0),a.reduce((t,r)=>t+(r.sl||0),0),med(ix.map(r=>r.rent)),med(a.filter(r=>r.sale).map(r=>r.sale)),med(a.filter(r=>r.yld).map(r=>r.yld)),wi]};
  const I=side("Island"),Mn=side("Mainland");
  document.getElementById("mkSides").innerHTML=`<thead><tr><th>Measure</th><th>Island</th><th>Mainland</th></tr></thead><tbody>`+[["Areas",I[0],Mn[0]],["Rent listings",I[1].toLocaleString(),Mn[1].toLocaleString()],["Sale listings",I[2].toLocaleString(),Mn[2].toLocaleString()],["Typical area rent",ng(I[3]*1e6),ng(Mn[3]*1e6)],["Typical area price",ng(I[4]*1e6),ng(Mn[4]*1e6)],["Typical gross yield",pct(I[5]),pct(Mn[5])],["Rent search pressure",Math.round(I[6]),Math.round(Mn[6])]].map(r=>`<tr><td class="l">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")+"</tbody>";
  const zones={};D.locs.filter(r=>r.yld&&r.rsrc==="index").forEach(r=>(zones[r.zone]=zones[r.zone]||[]).push(r.yld));
  const zi=Object.entries(zones).map(([z,a])=>{a.sort((x,y)=>x-y);return {n:z,v:a[Math.floor(a.length/2)]*100}}).sort((a,b)=>b.v-a.v);
  hbars("mkYield",zi,Math.ceil(Math.max(...zi.map(z=>z.v))),"%",false)}

route();let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>drawPage((location.hash||"#value").slice(1)),120)});
