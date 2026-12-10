
/* ---------------- modern layer: motion and interaction ---------------- */
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const motionOK=()=>!RM.matches;
document.documentElement.classList.add("js");
/* count-up: tween the first number in an element's text to its new value */
function tweenNum(elm,html,from,dur){const m=/-?[\d,]*\.?\d+/.exec(html.replace(/<[^>]*>/g,""));
  if(!m||!motionOK()){elm.innerHTML=html;elm.__mo&&elm.__mo.takeRecords();return}
  const to=parseFloat(m[0].replace(/,/g,"")),dp=(m[0].split(".")[1]||"").length,comma=m[0].includes(",");
  if(!isFinite(from)||from===to){elm.innerHTML=html;elm.__mo&&elm.__mo.takeRecords();return}
  const t0=performance.now(),fmt=v=>comma?v.toLocaleString("en-GB",{minimumFractionDigits:dp,maximumFractionDigits:dp}):v.toFixed(dp);
  cancelAnimationFrame(elm.__raf);
  const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3),v=from+(to-from)*e;
    elm.innerHTML=k<1?html.replace(m[0],fmt(v)):html;elm.__mo&&elm.__mo.takeRecords();if(k<1)elm.__raf=requestAnimationFrame(step)};
  elm.__raf=requestAnimationFrame(step)}
const numOf=s=>{const m=/-?[\d,]*\.?\d+/.exec(s||"");return m?parseFloat(m[0].replace(/,/g,"")):NaN};
(function(){const rb=document.getElementById("rBig");if(!rb)return;let last=rb.textContent;
  rb.__mo=new MutationObserver(()=>{const html=rb.innerHTML,prevTxt=last;last=rb.textContent;
    const pu=(prevTxt.match(/[a-z%]+$/i)||[""])[0],nu=(last.match(/[a-z%]+$/i)||[""])[0];
    tweenNum(rb,html,pu===nu?numOf(prevTxt):NaN,520);
    const res=rb.closest(".result");if(res&&motionOK()){res.classList.remove("upd");void res.offsetWidth;res.classList.add("upd")}});rb.__mo.observe(rb,{childList:true,characterData:true,subtree:true})})();
/* big figures count up the first time they scroll into view */
const ioNum=("IntersectionObserver" in window)?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;ioNum.unobserve(e.target);
  const elm=e.target,html=elm.innerHTML,to=numOf(elm.textContent);if(!isFinite(to))return;if(to!==0)tweenNum(elm,html,0,900)}),{threshold:.4}):null;
function armNums(root){if(!ioNum)return;root.querySelectorAll(".kv .big2,.big:not(#rBig),.mxc .big2").forEach(x=>{if(!x.__armed){x.__armed=1;ioNum.observe(x)}})}
/* reveal sections as they scroll in */
const ioRv=("IntersectionObserver" in window)?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");ioRv.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px",threshold:.06}):null;
function armReveal(root){if(!ioRv||!motionOK())return;root.querySelectorAll(":scope > section, .mxgrid").forEach(x=>{if(x.__rv)return;x.__rv=1;
  const r=x.getBoundingClientRect();if(r.top<innerHeight*.92)return;x.classList.add("rv");ioRv.observe(x)})}
/* chart grow-in after each draw */
function growCharts(root){if(!motionOK())return;root.querySelectorAll("svg.chart").forEach(sv=>{sv.classList.remove("grow");void sv.getBoundingClientRect();sv.classList.add("grow")})}
/* page enter */
function pageEnter(p){const pg=document.getElementById("p-"+p);if(!pg)return;moveInd();
  if(motionOK()){pg.classList.remove("enter");void pg.offsetWidth;pg.classList.add("enter");setTimeout(()=>pg.classList.remove("enter"),900)}
  requestAnimationFrame(()=>{armReveal(pg);armNums(pg);growCharts(pg);armSpots(pg)})}
/* nav: a sliding cap follows the current page */
const navEl=document.querySelector(".nav"),ind=document.createElement("span");ind.className="ind";ind.setAttribute("aria-hidden","true");navEl.prepend(ind);
let indOn=false;
function moveInd(){const a=navEl.querySelector('a[aria-current="page"]');if(!a)return;
  ind.style.transition=indOn&&motionOK()?"transform 380ms var(--ease-out),width 380ms var(--ease-out)":"none";
  ind.style.width=a.offsetWidth+"px";ind.style.transform=`translateX(${a.offsetLeft}px)`;indOn=true;
  const nl=navEl.scrollLeft,nw=navEl.clientWidth;if(a.offsetLeft<nl||a.offsetLeft+a.offsetWidth>nl+nw)navEl.scrollTo({left:a.offsetLeft-nw/2+a.offsetWidth/2,behavior:motionOK()?"smooth":"auto"})}
addEventListener("resize",()=>{indOn=false;moveInd()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{indOn=false;moveInd()});
/* header: shrink on scroll, gold reading-progress hairline, back-to-top */
const topEl=document.querySelector(".top"),prog=document.createElement("span");prog.className="prog";prog.setAttribute("aria-hidden","true");topEl.appendChild(prog);
const tt=document.createElement("button");tt.className="totop";tt.type="button";tt.setAttribute("aria-label","Back to top");tt.title="Back to top";
tt.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
document.body.appendChild(tt);tt.addEventListener("click",()=>scrollTo({top:0,behavior:motionOK()?"smooth":"auto"}));
let ticking=false;function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
  topEl.classList.toggle("scrolled",y>8);prog.style.setProperty("--p",h>40?Math.min(1,y/h).toFixed(4):0);tt.classList.toggle("on",y>innerHeight*1.2)})}
addEventListener("scroll",onScroll,{passive:true});onScroll();
/* spotlight on cards */
function armSpots(root){root.querySelectorAll(".result,.detail,.lcard,.lform").forEach(c=>{if(c.__spot)return;c.__spot=1;c.classList.add("spot");
  c.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")})})}
/* area detail: cross-fade when a new area is picked */
(function(){const d=document.getElementById("areaDetail");if(!d)return;let lastH="";
  new MutationObserver(()=>{const h=(d.querySelector("h2")||{}).textContent||"";if(h===lastH)return;lastH=h;if(!motionOK())return;d.classList.remove("swap");void d.offsetWidth;d.classList.add("swap");armNums(d)}).observe(d,{childList:true})})();
/* listing cards: new ones rise in; spotlight */
(function(){const g=document.getElementById("lsGrid");if(!g)return;let seen=new Set();
  new MutationObserver(()=>{g.querySelectorAll(".lcard").forEach(c=>{const k=c.querySelector("h3")?c.querySelector("h3").textContent:"";if(seen.size&&!seen.has(k)&&motionOK())c.classList.add("newin")});
    seen=new Set([...g.querySelectorAll(".lcard h3")].map(h=>h.textContent));armSpots(g)}).observe(g,{childList:true})})();
/* charts re-drawn by controls grow again */
document.querySelectorAll("svg.chart").forEach(sv=>{let tm;new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{if(!motionOK()||sv.closest("[hidden]"))return;sv.classList.remove("grow");void sv.getBoundingClientRect();sv.classList.add("grow")},0)}).observe(sv,{childList:true})});
/* range bar: hover or drag to read any value on the scale */
(function(){const rb=document.querySelector(".rbar");if(!rb)return;const sc=document.createElement("div");sc.className="scrub";const tp=document.createElement("div");tp.className="tip";rb.append(sc,tp);
  const lab=v=>(window.__rScale.fm||ng)(v);
  function at(e){const S=window.__rScale;if(!S)return;const r=rb.getBoundingClientRect(),k=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),v=Math.exp(Math.log(S.a)+k*(Math.log(S.b)-Math.log(S.a)));
    let t=lab(v);if(v>=S.lo&&v<=S.hi)t+=" · inside the 80% range";else t+=v<S.lo?" · below the range":" · above the range";
    sc.style.left=(k*100)+"%";tp.style.left=Math.max(14,Math.min(86,k*100))+"%";tp.textContent=t;rb.classList.add("hov")}
  rb.addEventListener("pointermove",at);rb.addEventListener("pointerdown",at);rb.addEventListener("pointerleave",()=>rb.classList.remove("hov"));rb.addEventListener("pointerup",e=>{if(e.pointerType!=="mouse")setTimeout(()=>rb.classList.remove("hov"),1400)})})();
/* charts: hover a bar or dot to read it, the rest dim */
(function(){const tip=document.createElement("div");tip.className="ctip";tip.setAttribute("role","status");document.body.appendChild(tip);let hot=null,hsv=null;
  function rowText(sv,elm){const t=elm.querySelector&&elm.querySelector("title");if(t)return t.textContent;if(elm.dataset&&elm.dataset.tip)return elm.dataset.tip;
    let bb;try{bb=elm.getBBox()}catch(e){return ""}if(bb.width<2&&bb.height<2)return "";const cy=bb.y+bb.height/2;
    const ts=[...sv.querySelectorAll("text")].filter(x=>{try{const b=x.getBBox();return Math.abs(b.y+b.height/2-cy)<=Math.max(8,bb.height/2+2)}catch(e){return false}});
    if(ts.length<2)return "";return ts.sort((a,b)=>a.getBBox().x-b.getBBox().x).map(x=>x.textContent.trim()).filter(Boolean).join(" · ")}
  function off(){tip.classList.remove("on");if(hot)hot.classList.remove("hot");if(hsv)hsv.classList.remove("dim");hot=hsv=null}
  document.addEventListener("pointermove",e=>{const elm=e.target;if(!(elm instanceof SVGElement)||!/^(rect|circle)$/.test(elm.tagName)){if(hot)off();return}
    const sv=elm.closest("svg.chart");if(!sv){if(hot)off();return}
    if(elm!==hot){off();const txt=rowText(sv,elm);if(!txt)return;hot=elm;hsv=sv;elm.classList.add("hot");sv.classList.add("dim");tip.textContent=txt}
    tip.style.left=e.clientX+"px";tip.style.top=e.clientY+"px";tip.classList.add("on")},{passive:true});
  addEventListener("scroll",off,{passive:true})})();
/* the synthetic tag gives a small pulse on first view of a page */
