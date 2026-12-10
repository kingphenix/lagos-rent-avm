
/* ---------------- Nigeria macro (live from db, embedded fallback) ---------------- */
const MX0=__MACRO__;
const ESC={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
const escH=v=>String(v).replace(/[&<>"']/g,c=>ESC[c]);
const safeUrl=u=>typeof u==="string"&&u.startsWith("https://")?u:null;
function ago(iso){const t=Date.parse(iso);if(!isFinite(t))return "";const m=(Date.now()-t)/6e4;return m<90?Math.max(1,Math.round(m))+" min ago":m<2880?Math.round(m/60)+" hours ago":Math.round(m/1440)+" days ago"}
function fmtNum(v,dp){return Number(v).toLocaleString("en-GB",{minimumFractionDigits:dp,maximumFractionDigits:dp})}
function macroRead(mx){const it=Object.fromEntries((mx.items||[]).filter(i=>i&&i.id).map(i=>[i.id,i]));
  const R=[],g=k=>it[k]&&isFinite(it[k].value)?+it[k].value:null,fx=g("fx_official"),par=g("fx_parallel"),inf=g("inflation"),mpr=g("mpr"),br=g("brent");
  if(fx)R.push(`At ₦${fmtNum(fx,0)} to the dollar, the typical Lagos rent of ₦${LAG.rent}m a year is about $${fmtNum(LAG.rent*1e6/fx,0)}, and the typical asking price of ₦${LAG.sale}m is about $${fmtNum(LAG.sale*1e6/fx/1000,0)}k. A weaker naira makes Lagos homes cheaper for buyers abroad, who sent ${LAG.diaspora}% of Lagos enquiries in Q3.`);
  if(fx&&par)R.push(`The parallel market rate is ${fmtNum((par/fx-1)*100,1)}% above the official rate. Landlords who price prime homes in dollars usually convert at the parallel rate, so naira asking rents there move with it.`);
  if(inf)R.push(`With inflation at ${fmtNum(inf,2)}%, a ${pct(LAG.yld)} gross rental yield sits about ${fmtNum(inf-LAG.yld*100,1)} points below inflation. Most of a Lagos landlord's return has to come from capital growth, not rent.`);
  if(mpr)R.push(`The CBN policy rate of ${fmtNum(mpr,1)}% sets the floor for borrowing costs, about ${fmtNum(mpr/(LAG.yld*100),0)} times the typical gross yield. Buying with a loan rarely pays from rent alone, which keeps most Lagos purchases in cash.`);
  if(br)R.push(`Brent at $${fmtNum(br,2)} a barrel supports oil revenue, dollar inflows and the naira. Demand in Lekki, Ikoyi and Victoria Island leans on oil-sector and expatriate tenants, so it tends to follow the oil price.`);
  return R}
function drawMacro(mx,live){if(!mx||!Array.isArray(mx.items))return;const it=Object.fromEntries(mx.items.filter(i=>i&&i.id).map(i=>[i.id,i]));
  const t=Date.parse(mx.updated),stale=!isFinite(t)||Date.now()-t>36*3600e3;
  document.getElementById("mxStamp").textContent=(isFinite(t)?"Updated "+new Date(t).toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})+" ("+ago(mx.updated)+")":"Update time unknown")+(stale?". These figures may be out of date.":". Refreshed twice a day from the sources linked under each figure.");
  document.getElementById("mxGrid").innerHTML=mx.items.filter(i=>i&&isFinite(i.value)).map(i=>{const u=safeUrl(i.url);const dp=Number.isInteger(i.dp)?i.dp:1;
    const ch=isFinite(i.chg)&&i.chg!==null?`<span class="mxch ${i.chg>0?"up":i.chg<0?"dn":""}">${i.chg>0?"▲":i.chg<0?"▼":""} ${escH(fmtNum(Math.abs(i.chg),2))}${escH(i.chgUnit||"")}</span>`:"";
    return `<div class="mxc"><span class="lbl">${escH(i.label||"")}</span><span class="big2 num">${escH(i.prefix||"")}${escH(fmtNum(i.value,dp))}<small>${escH(i.unit||"")}</small></span>${ch}<span class="small">${escH(i.note||"")}</span><span class="mxsrc">${escH(i.asof||"")} · ${u?`<a href="${escH(u)}" target="_blank" rel="noopener">${escH(i.source||"source")}</a>`:escH(i.source||"")}</span></div>`}).join("");
  const R=macroRead(mx);
  document.getElementById("mxRead").innerHTML=R.map(x=>`<li>${escH(x)}</li>`).join("")}
drawMacro(MX0,false);
(async()=>{try{if(!window.claude||!window.claude.use)return;const db=await window.claude.use("db");if(!db)return;
  db.doc("macro/latest").onSnapshot(s=>{if(s.exists){const d=s.data();if(d&&Date.parse(d.updated)>=Date.parse(MX0.updated)-864e5)drawMacro(d,true)}},()=>{})}catch(e){}})();
