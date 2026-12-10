
/* ---------------- theme motion: word reveals, sliding caps, ripples, tilt, magnet, ticker ---------------- */
/* headings: split into words that rise out of a mask */
document.querySelectorAll(".ph h1").forEach(h=>{const words=h.textContent.trim().split(/\s+/);h.setAttribute("aria-label",h.textContent.trim());
  h.innerHTML=words.map((w,i)=>`<span class="w" aria-hidden="true"><span style="--i:${i}">${escH(w)}</span></span>`).join(" ")});
/* sliding caps on every segmented control and the purpose picker */
const capSets=[];
function placeCap(g,anim){const on=g.querySelector(':scope > button[aria-pressed="true"]');const c=g.__cap;if(!on||!on.offsetWidth){c.style.opacity=0;return}
  c.style.transition=anim&&motionOK()?"transform 360ms var(--ease-out),width 360ms var(--ease-out),height 360ms var(--ease-out),opacity 200ms":"none";
  c.style.opacity=1;c.style.width=on.offsetWidth+"px";c.style.height=on.offsetHeight+"px";c.style.transform=`translate(${on.offsetLeft}px,${on.offsetTop}px)`}
document.querySelectorAll(".seg,.purpose").forEach(g=>{if(g.classList.contains("nav"))return;g.classList.add("slide");const c=document.createElement("span");c.className="cap";c.setAttribute("aria-hidden","true");g.prepend(c);g.__cap=c;capSets.push(g);
  new MutationObserver(()=>placeCap(g,true)).observe(g,{subtree:true,attributes:true,attributeFilter:["aria-pressed"]});placeCap(g,false)});
function placeAllCaps(){capSets.forEach(g=>placeCap(g,false))}
addEventListener("resize",placeAllCaps);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(placeAllCaps);
/* chips: ink ripple from the touch point */
document.addEventListener("pointerdown",e=>{const c=e.target.closest&&e.target.closest(".chip,.seg button,.lbtn");if(!c||!motionOK())return;const r=c.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2;
  const s=document.createElement("span");s.className="rip";s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
  if(getComputedStyle(c).position==="static")c.style.position="relative";c.style.overflow="hidden";c.appendChild(s);setTimeout(()=>s.remove(),560)});
/* primary buttons lean towards the pointer */
document.querySelectorAll(".go").forEach(b=>{b.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||!motionOK()||b.disabled)return;const r=b.getBoundingClientRect();
  b.style.transform=`translate(${((e.clientX-r.left)/r.width-.5)*8}px,${((e.clientY-r.top)/r.height-.5)*6}px)`});b.addEventListener("pointerleave",()=>{b.style.transform=""})});
/* tiles and listing cards tilt a little under the pointer */
function armTilt(root){root.querySelectorAll(".kv > div,.lcard").forEach(t=>{if(t.__tilt)return;t.__tilt=1;t.classList.add("tilt");
  t.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||!motionOK())return;const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    t.style.transition="transform 80ms linear,box-shadow 240ms";t.style.transform=`perspective(700px) rotateX(${(-y*5).toFixed(2)}deg) rotateY(${(x*6).toFixed(2)}deg) translateY(-2px)`});
  t.addEventListener("pointerleave",()=>{t.style.transition="transform 500ms var(--ease-out),box-shadow 240ms";t.style.transform=""})})}
/* area ticker on the valuation page: click an area to value a home there */
(function(){const pv=document.getElementById("p-value"),ph=pv&&pv.querySelector(".ph");if(!ph)return;
  const rows=D.locs.slice().sort((a,b)=>b.rent-a.rent),fmtM=v=>v>=100?v.toFixed(0)+"m":v>=10?v.toFixed(1)+"m":v.toFixed(2)+"m";
  const item=(r,dup)=>{const L=D.land.areas[r.slug];return `<a href="#value" data-n="${escH(r.name)}"${dup?' tabindex="-1" aria-hidden="true"':""}>${escH(r.name)} <b>₦${fmtM(r.rent)}</b><s>rent / yr${L?" · land "+landTxt(L)+"/sqm":""}</s></a>`};
  const t=document.createElement("div");t.className="tick";t.setAttribute("role","region");t.setAttribute("aria-label","Median rent by area. Select one to value a home there.");
  t.innerHTML=`<span class="lead" aria-hidden="true">Lagos rents</span><div class="vp"><div class="rail">${rows.map(r=>item(r,0)).join("")}${rows.map(r=>item(r,1)).join("")}</div></div>`;
  ph.appendChild(t);
  t.addEventListener("click",e=>{const a=e.target.closest("a[data-n]");if(!a)return;e.preventDefault();const q=document.getElementById("q");q.value=a.dataset.n;q.dispatchEvent(new Event("input",{bubbles:true}));
    q.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));const res=document.getElementById("result");if(res)res.scrollIntoView({behavior:motionOK()?"smooth":"auto",block:"nearest"})})})();
/* hook into page changes */
const _pe=pageEnter;pageEnter=function(p){_pe(p);requestAnimationFrame(()=>{placeAllCaps();const pg=document.getElementById("p-"+p);if(pg)armTilt(pg)})};
(function(){const g=document.getElementById("lsGrid");if(g)new MutationObserver(()=>armTilt(g)).observe(g,{childList:true})})();
