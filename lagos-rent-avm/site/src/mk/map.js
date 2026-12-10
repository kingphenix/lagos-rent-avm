
/* ---------------- our own Lagos map (no third-party embed) ---------------- */
const LMAP=__LMAP__;
const MAPK=1000,COSL=Math.cos(6.5*Math.PI/180),MLON0=2.68,MLAT0=6.76;
const mpx=([lo,la])=>[(lo-MLON0)*COSL*MAPK,(MLAT0-la)*MAPK];
const mapPath=rings=>rings.map(r=>"M"+r.map(p=>mpx(p).map(v=>v.toFixed(1)).join(",")).join("L")+"Z").join("");
let mapView=null,mapRaf=0,mapMode="rent";
const FLC={High:"oklch(57% 0.13 38)",Medium:"oklch(74% 0.115 75)",Low:"oklch(62% 0.085 168)"};
const MAPFULL=(()=>{const a=mpx([2.70,6.72]),b=mpx([4.36,6.36]);return {x:a[0],y:a[1]-6,w:b[0]-a[0],h:b[1]-a[1]+12}})();
function mapRentScale(){const v=D.locs.map(l=>l.rent).sort((a,b)=>a-b),q=k=>v[Math.floor(k*(v.length-1))];return [q(.2),q(.4),q(.6),q(.8)]}
const MAPQ5=["oklch(88% 0.04 168)","oklch(76% 0.07 168)","oklch(62% 0.085 168)","oklch(48% 0.08 168)","oklch(34% 0.06 168)"];
function mapCol(rent,br){let i=0;while(i<4&&rent>br[i])i++;return MAPQ5[i]}
function drawLagosMap(sel,isSub,gq){const box=document.getElementById("lmap");if(!box)return;
  const br=mapRentScale(),selP=LMAP.pts[sel.name]||LMAP.pts[bySlug[sel.slug].name];
  const areaDots=D.locs.filter(l=>LMAP.pts[l.name]).map(l=>{const [x,y]=mpx(LMAP.pts[l.name]);return {n:l.name,x,y,a:1,l}});
  const placeDots=SUBS.filter(s=>LMAP.pts[s[0]]).map(s=>{const [x,y]=mpx(LMAP.pts[s[0]]);return {n:s[0],x,y,a:0,par:bySlug[s[1]]}});
  const major=new Set(["Ikeja","Ikoyi","Lekki","Ikorodu","Badagry","Epe","Yaba","Apapa","Ajah","Victoria Island","Ojo","Alimosho","Surulere","Ibeju Lekki"]);
  box.innerHTML=`<svg class="lmsvg" role="img" aria-label="Map of Lagos with ${escH(sel.name)} highlighted" preserveAspectRatio="xMidYMid meet">
    <defs><pattern id="lmg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="var(--map-grid)" stroke-width=".4"/></pattern></defs>
    <rect class="lmout" x="-400" y="-400" width="3000" height="1400"/>
    <path class="lmland" d="${LMAP.landD}"/>
    <path class="lmsea2" d="${LMAP.seaD}"/>
    <path class="lmwater" d="${LMAP.waterD}"/>
    <rect x="-400" y="-400" width="3000" height="1400" fill="url(#lmg)" pointer-events="none"/>
    <g class="lmplaces">${placeDots.map(d=>`<circle class="lmp${d.n===sel.name?" on":""}" cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" data-n="${escH(d.n)}" data-a="0"/>`).join("")}</g>
    <g class="lmareas">${areaDots.map(d=>`<circle class="lma${d.l.slug===sel.slug?" par":""}" cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" fill="${mapCol(d.l.rent,br)}" data-n="${escH(d.n)}" data-a="1"/>`).join("")}</g>
    <g class="lmlabels">${areaDots.map(d=>`<text class="lml${major.has(d.n)?" maj":""}" x="${d.x.toFixed(1)}" y="${d.y.toFixed(1)}" data-n="${escH(d.n)}">${escH(d.n)}</text>`).join("")}${placeDots.map(d=>`<text class="lml pl" x="${d.x.toFixed(1)}" y="${d.y.toFixed(1)}" data-n="${escH(d.n)}">${escH(d.n)}</text>`).join("")}</g>
    ${selP?(()=>{const [x,y]=mpx(selP);return `<g class="lmsel" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle class="lmpulse" r="1"/><circle class="lmpin" r="1"/><text class="lmselt" y="0">${escH(sel.name)}</text></g>`})():""}
  </svg>
  <div class="lmctl"><button type="button" class="lmb" data-z="in" aria-label="Zoom in" title="Zoom in">+</button><button type="button" class="lmb" data-z="out" aria-label="Zoom out" title="Zoom out">−</button><button type="button" class="lmb wide" data-z="mode" aria-pressed="false" title="Colour the dots by flood risk">Flood risk</button><button type="button" class="lmb wide" data-z="all" title="Show all of Lagos">All Lagos</button><button type="button" class="lmb wide" data-z="sel" title="Back to ${escH(sel.name)}">${escH(sel.name)}</button></div>
  <div class="lmscale"><span class="bar"></span><span class="t"></span></div>
  <div class="lmleg"></div>
  <div class="lmtip" role="status"></div>
  <a class="lmopen" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gq)}" target="_blank" rel="noopener">Open in Google Maps ↗</a>`;
  const sv=box.querySelector("svg"),tip=box.querySelector(".lmtip");
  const target=()=>{if(!selP)return MAPFULL;const [x,y]=mpx(selP),w=isSub?110:230;return {x:x-w/2,y:y-w*.3,w,h:w*.6}};
  const fit=v=>{const r=box.getBoundingClientRect(),asp=(r.height||1)/(r.width||1);let {x,y,w,h}=v;const cx=x+w/2,cy=y+h/2;if(h/w<asp)h=w*asp;else w=h/asp;return {x:cx-w/2,y:cy-h/2,w,h}};
  function apply(v){mapView=v;sv.setAttribute("viewBox",`${v.x} ${v.y} ${v.w} ${v.h}`);const r=box.getBoundingClientRect(),u=v.w/(r.width||600);
    sv.style.setProperty("--u",u);
    sv.querySelectorAll(".lma").forEach(c=>c.setAttribute("r",(c.classList.contains("par")?7.5:5.5)*u));
    const showP=v.w<160;sv.querySelectorAll(".lmp").forEach(c=>{c.setAttribute("r",(c.classList.contains("on")?5:3.4)*u);c.style.display=showP?"":"none"});
    const fs=11.5*u,showAll=v.w<420;sv.querySelectorAll(".lml").forEach(t=>{const pl=t.classList.contains("pl");t.style.fontSize=((pl?10:11.5)*u)+"px";t.setAttribute("dx",(pl?6:9)*u);t.setAttribute("dy",4*u);t.style.display=(pl?showP:(showAll||t.classList.contains("maj")))&&t.dataset.n!==sel.name?"":"none"});
    const g=sv.querySelector(".lmsel");if(g){g.querySelector(".lmpin").setAttribute("r",8*u);g.querySelector(".lmpulse").setAttribute("r",8*u);const st=g.querySelector(".lmselt");st.style.fontSize=(14*u)+"px";st.setAttribute("x",13*u);st.setAttribute("y",5*u)}
    const km=v.w/MAPK*111.32*COSL,tgt=[1,2,5,10,20,50].find(k=>k/km*(r.width||600)>70)||50;box.querySelector(".lmscale .bar").style.width=(tgt/km*(r.width||600))+"px";box.querySelector(".lmscale .t").textContent=tgt+" km"}
  function fly(to,dur){cancelAnimationFrame(mapRaf);to=fit(to);const from=mapView?fit(mapView):to;if(!motionOK()||!dur){apply(to);return}
    const t0=performance.now(),e=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,L=(a,b,k)=>a+(b-a)*k;
    const zoomOut=Math.max(from.w,to.w)*1.15,mid=Math.hypot(to.x-from.x,to.y-from.y)>from.w*.6;
    const step=t=>{const k=Math.min(1,(t-t0)/dur),q=e(k);let w=L(from.w,to.w,q);if(mid)w=Math.max(w,zoomOut*Math.sin(Math.PI*k)*.9+L(from.w,to.w,q)*(1-Math.sin(Math.PI*k)*.9));
      const cx=L(from.x+from.w/2,to.x+to.w/2,q),cy=L(from.y+from.h/2,to.y+to.h/2,q),h=w*(to.h/to.w);apply({x:cx-w/2,y:cy-h/2,w,h});if(k<1)mapRaf=requestAnimationFrame(step)};
    mapRaf=requestAnimationFrame(step)}
  const zoom=(f,cx,cy)=>{const v=mapView;if(cx===undefined){cx=v.x+v.w/2;cy=v.y+v.h/2}const w=Math.max(60,Math.min(MAPFULL.w*1.3,v.w*f)),h=w*v.h/v.w;fly({x:cx-(cx-v.x)*w/v.w,y:cy-(cy-v.y)*h/v.h,w,h},320)};
  box.querySelector(".lmctl").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const z=b.dataset.z;if(z==="in")zoom(.6);else if(z==="out")zoom(1.6);else if(z==="mode"){mapMode=mapMode==="rent"?"flood":"rent";paint()}else if(z==="all")fly(MAPFULL,900);else fly(target(),900)});
  /* drag to pan, double-click or ctrl+wheel to zoom */
  let drag=null;
  sv.addEventListener("pointerdown",e=>{if(e.button)return;const hit=e.target.closest&&e.target.closest("circle[data-n]");drag={x:e.clientX,y:e.clientY,v:{...mapView},moved:false,hit};sv.setPointerCapture(e.pointerId)});
  sv.addEventListener("pointermove",e=>{if(drag){const r=box.getBoundingClientRect(),dx=(e.clientX-drag.x)*drag.v.w/r.width,dy=(e.clientY-drag.y)*drag.v.h/r.height;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>4)drag.moved=true;if(drag.moved){box.classList.add("dragging");cancelAnimationFrame(mapRaf);apply({...drag.v,x:drag.v.x-dx,y:drag.v.y-dy})}return}
    const c=e.target.closest&&e.target.closest("circle[data-n]");if(!c){tip.classList.remove("on");return}showTip(c,e)});
  const endDrag=e=>{if(!drag)return;const was=drag.moved;box.classList.remove("dragging");const hit=drag.hit;drag=null;if(!was&&hit&&hit.dataset.n!==sel.name)setLoc(hit.dataset.n)};
  sv.addEventListener("pointerup",endDrag);sv.addEventListener("pointercancel",()=>{drag=null;box.classList.remove("dragging")});
  sv.addEventListener("pointerleave",()=>tip.classList.remove("on"));
  sv.addEventListener("dblclick",e=>{const r=box.getBoundingClientRect(),v=mapView;zoom(.5,v.x+(e.clientX-r.left)/r.width*v.w,v.y+(e.clientY-r.top)/r.height*v.h)});
  sv.addEventListener("wheel",e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();const r=box.getBoundingClientRect(),v=mapView;zoom(e.deltaY>0?1.25:.8,v.x+(e.clientX-r.left)/r.width*v.w,v.y+(e.clientY-r.top)/r.height*v.h)},{passive:false});
  function showTip(c,e){const n=c.dataset.n,a=c.dataset.a==="1",it=a?D.locs.find(l=>l.name===n):null,s=a?null:SUBS.find(x=>x[0]===n),par=s?bySlug[s[1]]:it;
    const L=landInfo(par.slug,a?null:n);tip.innerHTML=`<b>${escH(n)}</b>${a?"":`<span>in ${escH(par.name)}</span>`}<span>Median rent ₦${par.rent}m${a?"":" (area)"} · land ${landTxt(L)}/sqm</span>${(()=>{const f=a?FL.areas[par.slug]:FL.places[n];return f?`<span>Flood risk: ${f.lvl}</span>`:""})()}<em>${n===sel.name?"Selected":"Click to analyse"}</em>`;
    const r=box.getBoundingClientRect();tip.style.left=Math.max(90,Math.min(r.width-90,e.clientX-r.left))+"px";tip.style.top=(e.clientY-r.top)+"px";tip.classList.add("on")}
  /* keyboard: arrows pan, +/- zoom */
  sv.setAttribute("tabindex","0");sv.addEventListener("keydown",e=>{const v=mapView,s=v.w*.15,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];
    if(m){e.preventDefault();fly({...v,x:v.x+m[0],y:v.y+m[1]},200)}else if(e.key==="+"||e.key==="="){zoom(.7)}else if(e.key==="-"){zoom(1.4)}});
  new ResizeObserver(()=>{if(mapView)apply(fit(mapView))}).observe(box);
  function paint(){const fl=mapMode==="flood";const mb=box.querySelector('[data-z="mode"]');mb.setAttribute("aria-pressed",fl);mb.textContent=fl?"Rent":"Flood risk";mb.title=fl?"Colour the dots by median rent":"Colour the dots by flood risk";
    sv.querySelectorAll(".lma").forEach(c=>{const l=D.locs.find(x=>x.name===c.dataset.n),f=FL.areas[l.slug];c.setAttribute("fill",fl&&f?FLC[f.lvl]:mapCol(l.rent,br))});
    sv.querySelectorAll(".lmp").forEach(c=>{const f=FL.places[c.dataset.n];c.style.fill=fl&&f?FLC[f.lvl]:""});
    box.querySelector(".lmleg").innerHTML=fl?`<span>Flood risk</span>${["Low","Medium","High"].map(k=>`<i style="background:${FLC[k]}"></i><span class="lk">${k}</span>`).join("")}`:`<span>Median rent</span>${MAPQ5.map((c,i)=>`<i style="background:${c}" title="${i?"over ₦"+br[i-1]+"m":"under ₦"+br[0]+"m"}"></i>`).join("")}<span>₦${br[0]}m → ₦${br[3]}m+</span>`}
  paint();const first=!mapView;if(first)apply(fit(MAPFULL));requestAnimationFrame(()=>fly(target(),first?1400:1100))}
