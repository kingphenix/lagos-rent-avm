M('/* ---------------- areas ---------------- */','''/* ---------------- flood risk ---------------- */
const FL=D.flood;
function floodInfo(slug,place){return (place&&FL.places[place])||FL.areas[slug]||null}
function floodByName(n){if(FL.places[n])return FL.places[n];const l=D.locs.find(x=>x.name===n);return l?FL.areas[l.slug]:null}
const fchip=f=>f?`<span class="fchip f-${f.lvl.toLowerCase()}"><i></i>${f.lvl}</span>`:"–";
function floodWhy(f){if(!f)return [];const w=[`Ground about ${f.e} m above sea level${f.e<=5?" (very low)":f.e<=10?" (low)":f.e<=20?"":" (well above the lagoon)"}`,`${f.d<1?"Under 1 km":f.d+" km"} from the lagoon or sea`];
  if(f.crit.length)w.push(`In ${f.crit.join(" / ")}, on Lagos State's June 2026 list of critical flood-risk areas`);if(f.hot)w.push(`Named as a 2026 flood hotspot: ${f.hot}`);return w}
/* ---------------- areas ---------------- */''')
M('<th>Land ₦/sqm</th>','<th>Land ₦/sqm</th><th>Flood</th>')
M('''<td style="color:var(--patina-deep);font-weight:600">${r.yld?pct(r.yld):"–"}</td>''','''<td>${fchip(FL.areas[r.slug])}</td><td style="color:var(--patina-deep);font-weight:600">${r.yld?pct(r.yld):"–"}</td>''')
M('colspan="8" style="padding:18px 0','colspan="9" style="padding:18px 0')
M('<div><span>Rent / sale listings</span>','${(()=>{const f=FL.areas[r.slug];return f?`<div><span>Flood risk</span><b>${fchip(f)}</b></div><div class="small fwhy">${floodWhy(f).join(". ")}.</div>`:""})()}<div><span>Rent / sale listings</span>')
# location page section
M('<section><h2>Reading the location</h2>','''${(()=>{const f=floodInfo(r.slug,isSub?locSel.name:null);if(!f)return "";return `<section><h2>Flood risk</h2><div class="fhead">${fchip(f)}<span class="small">${locSel.name}: ${f.lvl.toLowerCase()} flood risk, scored from ground height, distance to water and the 2026 official and reported flood lists.</span></div>
  <ul class="plain" style="margin-top:12px">${floodWhy(f).map(x=>`<li>${x}.</li>`).join("")}</ul>
  <p class="small" style="margin-top:10px">How it is scored: ground height (up to 3 points), distance to the lagoon or sea (up to 2), on the state's critical list (1), named hotspot (2). High is 5 or more, medium 3 to 4. This is a guide for comparing locations, not a flood survey; check drainage, the plot's own level and its flood history before buying or lending. Sources: ${FL.src.map(s=>`<a href="${s.u}" target="_blank" rel="noopener">${s.n}</a>`).join("; ")}.</p></section>`})()}<section><h2>Reading the location</h2>''')
# valuation result facts
M('function facts(list){document.getElementById("facts").innerHTML=list.map(','function facts(list){const _f=floodByName(document.getElementById("q").value);if(_f)list=list.concat([["Flood risk",fchip(_f)]]);document.getElementById("facts").innerHTML=list.map(')
# report evidence + limitation
M('if(v.isSub&&SUBP[v.place])ev.push(','{const f=floodInfo(r.slug,v.isSub?v.place:null);if(f)ev.push([`Flood risk, ${v.isSub&&FL.places[v.place]?v.place:v.hood}`,f.lvl+" ("+floodWhy(f).join("; ")+")"])}if(v.isSub&&SUBP[v.place])ev.push(')
M("land prices outside the named surveys are estimates from house prices.","land prices outside the named surveys are estimates from house prices. Flood risk is a desk score from ground height, distance to water and 2026 official and reported flood lists; it is not a flood survey.")
