def S(old,new):
    global s
    assert s.count(old)==1,old; s=s.replace(old,new)
# helpers
S('/* ---------------- areas ---------------- */','''/* ---------------- land ---------------- */
const LANDP=D.land.places,SUBP=D.subPrem||{};
function landInfo(slug,place){if(place&&LANDP[place])return Object.assign({src:"published",place:1},LANDP[place]);return D.land.areas[slug]}
const landTxt=o=>!o?"–":o.v>=1?"₦"+o.v.toFixed(2)+"m":"₦"+Math.round(o.v*1000)+"k";
const plotTxt=o=>!o?"–":ng(o.v*1e6*D.land.plot);
const landSrc=o=>!o?"":o.src==="published"?"published"+(o.date?", "+o.date:""):o.src==="zone"?"estimate from zone":"estimate";
/* ---------------- areas ---------------- */''')
# table column
S('<th>Price ₦</th><th>Yield</th><th>Listings</th><th></th></tr></thead><tbody>`+','<th>Price ₦</th><th>Land ₦/sqm</th><th>Yield</th><th>Listings</th><th></th></tr></thead><tbody>`+')
S('<td>${r.sale?ng(r.sale*1e6):"–"}</td><td style="color:var(--patina-deep);font-weight:600">','<td>${r.sale?ng(r.sale*1e6):"–"}</td><td>${landTxt(D.land.areas[r.slug])}${D.land.areas[r.slug].src==="published"?"":\'<span class="small" title="Estimated from house prices"> est.</span>\'}</td><td style="color:var(--patina-deep);font-weight:600">')
S('colspan="7" style="padding:18px 0','colspan="8" style="padding:18px 0')
S('listings:r=>(r.rl||0)+(r.sl||0)}[aO]','listings:r=>(r.rl||0)+(r.sl||0),land:r=>D.land.areas[r.slug].v}[aO]')
# detail
S('<div><span>Gross yield</span><b class="p">${r.yld?pct(r.yld):"–"}</b></div><div><span>Rent / sale listings</span>',
  '<div><span>Gross yield</span><b class="p">${r.yld?pct(r.yld):"–"}</b></div>${(()=>{const L=D.land.areas[r.slug];return `<div><span>Land, per sqm (${landSrc(L)})</span><b>${landTxt(L)}${L.lo?\'<span class="small"> (\'+landTxt({v:L.lo})+"–"+landTxt({v:L.hi})+")</span>":""}</b></div><div><span>Land, ${D.land.plot} sqm plot</span><b>${plotTxt(L)}</b></div>`})()}<div><span>Rent / sale listings</span>')
S('<div class="small">* Not published by NPC for this size','${SUBS.filter(x=>x[1]===aSel&&LANDP[x[0]]).length?`<div><div class="lbl" style="margin-bottom:6px">Published land prices for places</div><div class="facts">${SUBS.filter(x=>x[1]===aSel&&LANDP[x[0]]).map(x=>`<div><span>${x[0]}</span><b>${landTxt(LANDP[x[0]])}/sqm</b></div>`).join("")}</div></div>`:""}<div class="small">* Not published by NPC for this size')
# location page facts
S('<div><span>Enquiries from abroad, Q3 2026</span>','${(()=>{const L=landInfo(r.slug,locSel.name);return `<div><span>Land, per sqm${L.place?" ("+locSel.name+")":""}</span><b>${landTxt(L)}</b></div><div><span>Land, ${D.land.plot} sqm plot · ${landSrc(L)}</span><b>${plotTxt(L)}</b></div>`})()}<div><span>Enquiries from abroad, Q3 2026</span>')
# valuation: default premium + note
S('if(it.sub&&adjEl.dataset.for!==n){adjEl.value=0;adjEl.dataset.for=n}','if(it.sub&&adjEl.dataset.for!==n){adjEl.value=SUBP[n]?SUBP[n].pct:0;adjEl.dataset.for=n}document.getElementById("adjNote").textContent=it.sub?(SUBP[n]?"Default +"+SUBP[n].pct+"%: "+SUBP[n].why:"No published premium for "+n+", so 0% by default. Set your own."):"";')
# report evidence + wording
S('["Rent listings behind the index",(r.rl||0).toLocaleString("en-GB")]];','["Rent listings behind the index",(r.rl||0).toLocaleString("en-GB")]];{const L=landInfo(r.slug,v.isSub?v.place:null);ev.push([`Land price per sqm, ${L.place?v.place:v.hood} (${landSrc(L)})`,landTxt(L)+(L.lo?" (range "+landTxt({v:L.lo})+" to "+landTxt({v:L.hi})+")":"")]);ev.push([`Land, ${D.land.plot} sqm plot`,plotTxt(L)]);if(v.isSub&&SUBP[v.place])ev.push([`${v.place} rent premium over ${v.hood}`,"+"+SUBP[v.place].pct+"% ("+SUBP[v.place].src+")"])}')
S("Any location adjustment for a place within an area is the user's own input.","Any location adjustment for a place within an area is either the user's own input or a default taken from a named published source; land prices outside the named surveys are estimates from house prices.")
