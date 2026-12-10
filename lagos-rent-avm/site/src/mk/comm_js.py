M('/* ---------------- areas ---------------- */','''/* ---------------- commercial rents ---------------- */
const CM=D.comm;
const cmTxt=o=>o?"₦"+o.v+"k":"–";
function cmWhy(o){return o.src==="published"?`published: ${o.note}, ${o.d}`:"estimated from the area's residential rents"}
/* ---------------- areas ---------------- */''')
# purpose switch: hide residential fields
M('function showPF(){document.querySelectorAll(".pf").forEach(f=>f.hidden=f.dataset.for!==purpose)}',
  'function showPF(){document.querySelectorAll(".pf").forEach(f=>f.hidden=f.dataset.for!==purpose);const c=purpose==="commercial";[pt.closest(".frow"),document.getElementById("power").closest(".f"),document.getElementById("amen").closest(".f")].forEach(e=>{if(e)e.hidden=c});document.getElementById("rep").hidden=c;document.getElementById("go").textContent=c?"Value this property":"Value this home";document.getElementById("sizeL")&&(document.getElementById("sizeL").textContent=c?"Floor area, sqm":"Floor area, sqm")}')
M('["size","fsv","ltv","rate","outg","price","adj"].forEach(id=>document.getElementById(id).addEventListener("input",run));',
  '["size","fsv","ltv","rate","outg","price","adj"].forEach(id=>document.getElementById(id).addEventListener("input",run));["ctype","cfront"].forEach(id=>document.getElementById(id).addEventListener("change",run));')
M('function run(){if(!Mo)return;const sz=parseFloat(document.getElementById("size").value);const hasSz=Number.isFinite(sz)&&sz>0;',
  '''function run(){if(!Mo)return;const sz=parseFloat(document.getElementById("size").value);const hasSz=Number.isFinite(sz)&&sz>0;
    if(purpose==="commercial"){const r=byName[hood],t=document.getElementById("ctype").value,fr=parseFloat(document.getElementById("cfront").value),c=CM.areas[r.slug][t];
      const isSub=!!byItem[place].sub,af=isSub?1+num("adj",0)/100:1,area=hasSz?sz:(t==="shop"?25:120),rate=c.v*1000*fr*af;
      const lo=(c.src==="published"?rate*.8:c.lo*1000*fr*af),hi=(c.src==="published"?rate*1.2:c.hi*1000*fr*af),mid=rate*area;
      const fn={"0.7":"side street","1":"inside a plaza or mall","1.3":"main road frontage"}[String(fr)];
      document.getElementById("rHead").textContent=(t==="shop"?"Shop":"Office")+" rent, ₦ per year";document.getElementById("rRng").hidden=false;big(mid);bar(lo*area,mid,hi*area,c.v*1000*area);
      document.getElementById("rSub").textContent=`${area} sqm ${t} in ${place}${isSub?" ("+hood+")":""}, ${fn}${hasSz?"":" (typical size assumed; enter the floor area for your unit)"}.`;
      facts([["Rent per sqm, a year","₦"+Math.round(rate/1000).toLocaleString()+"k"],["Range",ng(lo*area)+" – "+ng(hi*area)],["Per month",ng(mid/12)],[`${hood} ${t} rate`,cmTxt(c)+"/sqm ("+(c.src==="published"?"published":"estimate")+")",1]]);
      document.getElementById("basis").innerHTML=`<b>Basis: commercial market rent.</b> ${hood}'s ${t} rent per sqm is ${cmWhy(c)}${c.src==="published"?` (<a href="${c.u}" target="_blank" rel="noopener">source</a>)`:""}. Side street is 30% below and main road frontage 30% above a plaza unit, the spread published sources give for prime Lagos districts. Dollar rates converted at ₦${CM.fx.toLocaleString()} per dollar. The thin red line marks the area rate for this size.`;
      window.lastVal=null;return}''')
# areas detail + location fact
M('<div><span>Rent / sale listings</span>','${(()=>{const c=CM.areas[r.slug];return `<div><span>Shop rent, per sqm a year (${c.shop.src==="published"?"published":"estimate"})</span><b>${cmTxt(c.shop)}</b></div><div><span>Office rent, per sqm a year (${c.office.src==="published"?"published":"estimate"})</span><b>${cmTxt(c.office)}</b></div>`})()}<div><span>Rent / sale listings</span>')
M('<div><span>Enquiries from abroad, Q3 2026</span>','${(()=>{const c=CM.areas[r.slug];return `<div><span>Shop rent per sqm a year · ${c.shop.src==="published"?"published":"estimate"}</span><b>${cmTxt(c.shop)}</b></div>`})()}<div><span>Enquiries from abroad, Q3 2026</span>')
