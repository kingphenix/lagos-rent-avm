
/* ---------------- property listings (shared db) ---------------- */
(function(){const $=id=>document.getElementById(id);const grid=$("lsGrid"),state=$("lsState"),form=$("lsForm"),err=$("lsErr");
  let rows=[],me=null,canEdit=false,dbRef=null,assets=null,mode="all",fMode="rent",fPower="24h",pics=[];const MAXP=8;
  const AMN=[["serviced","Serviced"],["estate","Gated estate"],["furnished","Furnished"],["new_build","New build"],["pool","Pool"],["gym","Gym"],["bq","BQ"],["fitted_kitchen","Fitted kitchen"],["prepaid_meter","Prepaid meter"],["security","Security"],["parking","Parking"]];
  const amBox=$("lsAm");AMN.forEach(([k,n])=>{const b=document.createElement("button");b.type="button";b.className="chip";b.dataset.k=k;b.setAttribute("aria-pressed","false");b.innerHTML="<i></i>"+n;amBox.appendChild(b)});
  amBox.addEventListener("click",e=>{const b=e.target.closest(".chip");if(b)b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true")});
  const pin=$("lsPics"),pv=$("lsPrev");
  function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error("encode")),"image/jpeg",.84)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("decode"))};im.src=u})}
  function drawPrev(){pv.innerHTML=pics.map((p,i)=>`<figure class="pth"><img src="${p.u}" alt="Photo ${i+1}"><button type="button" class="pdel" data-pi="${i}" aria-label="Remove photo ${i+1}">×</button>${i===0?'<span class="pcov">Cover</span>':""}</figure>`).join("");$("lsPicN").textContent=pics.length?pics.length+" of "+MAXP+" photos. The first is the cover.":"Up to "+MAXP+" photos, JPEG, PNG or WebP."}
  pin.addEventListener("change",async()=>{const fs=[...pin.files];pin.value="";for(const f of fs){if(pics.length>=MAXP){err.textContent="That's the most photos one listing can hold ("+MAXP+").";break}
      if(!/^image\/(jpeg|png|webp|gif|heic|heif)$/.test(f.type)&&!/\.(jpe?g|png|webp|heic)$/i.test(f.name)){err.textContent=f.name+" isn't a photo. Use JPEG, PNG or WebP.";continue}
      try{const b=await shrink(f);pics.push({b,u:URL.createObjectURL(b)})}catch(x){err.textContent="Couldn't read "+f.name+". Try saving it as a JPEG first."}}drawPrev()});
  pv.addEventListener("click",e=>{const b=e.target.closest("[data-pi]");if(!b)return;const i=+b.dataset.pi;URL.revokeObjectURL(pics[i].u);pics.splice(i,1);drawPrev()});
  const clearPics=()=>{pics.forEach(p=>URL.revokeObjectURL(p.u));pics=[];drawPrev()};drawPrev();
  const dl=$("lsPlaces");const names=[...D.locs.map(r=>r.name),...SUBS.map(s=>s[0])];dl.innerHTML=names.map(n=>`<option value="${escH(n)}"></option>`).join("");
  seg("lsMode",b=>{mode=b.dataset.m;draw()});seg("lsFor",b=>{fMode=b.dataset.m;$("lsPriceL").textContent=fMode==="rent"?"Asking rent, ₦m a year":"Asking price, ₦m"});seg("lsPow",b=>{fPower=b.dataset.v});
  ["lsQ","lsBeds","lsSort"].forEach(id=>$(id).addEventListener("input",draw));
  const show=v=>{form.hidden=!v;$("lsAdd").setAttribute("aria-expanded",v?"true":"false");if(v){err.textContent="";$("lsTitle").focus()}};
  $("lsAdd").addEventListener("click",()=>show(form.hidden));$("lsCancel").addEventListener("click",()=>{show(false);form.reset();clearPics()});
  function est(L){const A=window.AVM;if(!A||!A.ready())return null;const e=A.estimate({place:L.place,ptype:L.ptype,beds:L.beds,baths:L.baths,size:L.size,power:L.power,am:L.am});if(!e)return null;
    const sub=A.byItem[L.place]&&A.byItem[L.place].sub;return L.mode==="rent"?{v:e.mid,lo:e.lo,hi:e.hi,sub}:{v:e.mv,lo:e.mvLo,hi:e.mvHi,sub}}
  function verdict(p,e){if(!e)return ["",""];const g=(p/e.v-1)*100,a=Math.abs(g).toFixed(0);
    if(p<e.lo)return ["good",a+"% below the model: looks like good value"];if(p>e.hi)return ["high",a+"% above the model: looks expensive"];return ["fair",(g>=0?a+"% above":a+"% below")+" the model: within the normal range"]}
  function draw(){const q=$("lsQ").value.trim().toLowerCase(),bd=+$("lsBeds").value||0,so=$("lsSort").value;
    let L=rows.filter(r=>(mode==="all"||r.mode===mode)&&(!bd||(bd===5?r.beds>=5:r.beds===bd))&&(!q||(r.title+" "+r.place+" "+(window.AVM&&window.AVM.byItem[r.place]?window.AVM.byItem[r.place].area:"")).toLowerCase().includes(q)));
    L=L.map(r=>({r,e:est(r)}));
    if(so==="cheap")L.sort((a,b)=>a.r.price-b.r.price);else if(so==="dear")L.sort((a,b)=>b.r.price-a.r.price);else if(so==="value")L.sort((a,b)=>(a.e?a.r.price/a.e.v:9)-(b.e?b.r.price/b.e.v:9));else L.sort((a,b)=>String(b.r.createdAt).localeCompare(String(a.r.createdAt)));
    $("lsCount").textContent=rows.length?L.length+" of "+rows.length+" listing"+(rows.length>1?"s":""):"";
    if(!rows.length){grid.innerHTML="";if(dbRef)state.innerHTML="No listings yet. Use <b>Add a listing</b> to put the first home on the board, and the model will check its price.";return}
    if(!L.length){grid.innerHTML="";state.textContent="No listings match these filters.";return}state.textContent="";
    grid.innerHTML=L.map(({r,e})=>{const [vc,vt]=verdict(r.price,e),it=window.AVM&&window.AVM.byItem[r.place],u=safeUrl(r.url),mine=(me&&r.by===me)||canEdit;
      const ph=(r.photos||[]).filter(x=>typeof x==="string"&&/^[0-9a-f]{32}$/.test(x));
      const gal=ph.length?`<div class="lgal"><img class="lmain" src="/_blob/${ph[0]}" alt="${escH(r.title)}" loading="lazy">${ph.length>1?`<span class="lnum">${ph.length} photos</span><div class="lths">${ph.map((p,i)=>`<button type="button" class="lth${i?"":" on"}" data-ph="${p}" aria-label="Show photo ${i+1}"><img src="/_blob/${p}" alt="" loading="lazy"></button>`).join("")}</div>`:""}</div>`:"";
      return `<article class="lcard${ph.length?" hasph":""}">${gal}<div class="ltop"><span class="tag ${r.mode==="rent"?"q":""}">${r.mode==="rent"?"For rent":"For sale"}</span><span class="small">${escH(r.place)}${it&&it.sub?" · "+escH(it.area):""}</span></div>
      <h3>${escH(r.title)}</h3><div class="small">${escH(r.beds+"-bed "+String(r.ptype).toLowerCase())} · ${escH(r.baths)} bath${r.baths>1?"s":""}${r.size?" · "+escH(r.size)+" sqm":""} · ${escH(POWER_N[r.power]||"")}</div>
      <div class="lprice"><span class="big2 num">${escH(ng(r.price))}</span><span class="small">${r.mode==="rent"?"a year, asking":"asking"}</span></div>
      ${e?`<div class="lest"><span>Model estimate</span><b>${escH(ng(e.v))}</b><span class="small">80% range ${escH(ng(e.lo))} – ${escH(ng(e.hi))}${e.sub?" · area figures":""}</span></div><div class="lver ${vc}">${escH(vt)}</div>`:`<div class="small">Model loading…</div>`}
      ${(r.am||[]).length?`<div class="small">${escH((r.am||[]).map(k=>(AMN.find(a=>a[0]===k)||[k,k])[1]).join(" · "))}</div>`:""}
      ${r.note?`<p class="small lnote">${escH(r.note)}</p>`:""}
      <div class="lact"><button type="button" class="lbtn" data-val="${escH(r.id)}">Value this home</button>${u?`<a class="lbtn" href="${escH(u)}" target="_blank" rel="noopener">View listing</a>`:""}${mine?`<button type="button" class="lbtn lx" data-del="${escH(r.id)}">Remove</button>`:""}</div></article>`}).join("")}
  grid.addEventListener("error",e=>{const t=e.target;if(t.tagName==="IMG"){const g=t.closest(".lgal");if(t.classList.contains("lmain")&&g){g.classList.add("nopic");t.removeAttribute("src")}else t.style.visibility="hidden"}},true);
  grid.addEventListener("click",async e=>{const th=e.target.closest("[data-ph]");if(th){const g=th.closest(".lgal");g.classList.remove("nopic");g.querySelector(".lmain").src="/_blob/"+th.dataset.ph;g.querySelectorAll(".lth").forEach(x=>x.classList.toggle("on",x===th));return}
    const v=e.target.closest("[data-val]"),d=e.target.closest("[data-del]");
    if(v){const r=rows.find(x=>x.id===v.dataset.val);if(r&&window.loadVal){window.loadVal({place:r.place,ptype:r.ptype,beds:r.beds,baths:r.baths,size:r.size,power:r.power,am:r.am,purpose:r.mode==="rent"?"rent":"sale"});location.hash="value";window.scrollTo(0,0)}}
    if(d&&dbRef){const r=rows.find(x=>x.id===d.dataset.del);if(!r)return;if(d.dataset.sure!=="1"){d.dataset.sure="1";d.textContent="Remove “"+r.title.slice(0,24)+"”?";setTimeout(()=>{if(d.isConnected){d.dataset.sure="";d.textContent="Remove"}},4000);return}
      d.disabled=true;try{await dbRef.doc(r.id).delete();if(assets)(r.photos||[]).forEach(p=>assets.delete(p).catch(()=>{}))}catch(x){d.disabled=false;d.textContent="Couldn't remove"}}});
  form.addEventListener("submit",async e=>{e.preventDefault();err.textContent="";const g=id=>$(id).value.trim();
    const place=g("lsPlace"),it=window.AVM&&window.AVM.byItem[place];const price=parseFloat(g("lsPrice"))*1e6,beds=+g("lsBedN"),baths=+g("lsBathN"),size=parseFloat(g("lsSize")),url=g("lsUrl");
    if(!g("lsTitle")){err.textContent="Add a short title, such as “3-bed flat off Admiralty Way”.";$("lsTitle").focus();return}
    if(!it){err.textContent="Pick the area or place from the list, so the model can check the price.";$("lsPlace").focus();return}
    if(!(price>0)){err.textContent="Enter the asking "+(fMode==="rent"?"rent":"price")+" in millions of naira, for example 8.5.";$("lsPrice").focus();return}
    if(url&&!/^https:\/\//.test(url)){err.textContent="Links need to start with https://.";$("lsUrl").focus();return}
    if(!dbRef){err.textContent="Listings can't be saved in this view. Open the site in claude.ai while signed in.";return}
    const one=/Mini Flat|Self Contain/.test($("lsType").value);const doc={title:g("lsTitle").slice(0,120),place,mode:fMode,price,ptype:$("lsType").value,beds:one?1:beds,baths,size:size>0?Math.round(size):null,power:fPower,am:[...amBox.querySelectorAll('[aria-pressed="true"]')].map(b=>b.dataset.k),url:url||null,note:g("lsNote").slice(0,400)||null,createdAt:new Date().toISOString(),by:me};
    const b=$("lsSave");b.disabled=true;b.textContent="Saving…";const up=[];
    try{if(pics.length){if(!assets){err.textContent="Photos can't be uploaded in this view. Remove them or open the site in claude.ai.";return}
        for(let i=0;i<pics.length;i++){b.textContent="Uploading photo "+(i+1)+" of "+pics.length+"…";let res;try{res=await assets.upload(pics[i].b,{type:"image/jpeg"})}catch(x){if(x&&x.code==="store_unavailable")res=await assets.upload(pics[i].b,{type:"image/jpeg"});else throw Object.assign(x||{},{photo:true})}up.push(res.id)}}
      doc.photos=up;b.textContent="Saving…";await dbRef.add(doc);clearPics();form.reset();amBox.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed","false"));show(false)}
    catch(x){up.forEach(p=>assets&&assets.delete(p).catch(()=>{}));err.textContent=x&&x.photo?(x.code==="too_large"?"A photo is too large. Try a smaller one.":x.code==="quota_or_state"?"Photo storage is full. Remove old listings first.":x.code==="rate_limited"?"Too many uploads at once. Wait a moment and save again.":x.code==="not_granted"?"You don't have permission to upload photos here.":"A photo didn't upload. Try again in a moment."):x&&x.code==="permission_denied"?"You can view listings but not add them. Ask the site owner for edit access.":x&&x.code==="quota_exceeded"?"The listings board is full. Remove old listings first.":"The listing wasn't saved. Try again in a moment."}
    finally{b.disabled=false;b.textContent="Save listing"}});
  state.textContent="Loading listings…";window.AVM&&window.AVM.onReady(draw);
  (async()=>{let db=null;try{db=window.claude&&window.claude.use?await window.claude.use("db"):null}catch(e){}
    if(!db){state.textContent="Listings are shared through claude.ai. Open the site there while signed in to see and add them.";$("lsAdd").disabled=true;return}
    try{assets=await window.claude.use("assets")}catch(e){}if(!assets){$("lsPicF").hidden=true}
    try{const u=await window.claude.use("user");if(u){me=await u.id();canEdit=!!(await u.canEdit())}}catch(e){}
    dbRef=db.collection("listings");const t=setTimeout(()=>{if(!rows.length&&state.textContent==="Loading listings…")state.textContent="Listings are taking a while to load."},10000);
    dbRef.orderBy("createdAt","desc").limit(500).onSnapshot(s=>{clearTimeout(t);rows=s.docs.map(d=>Object.assign({id:d.id},d.data()));draw()},()=>{clearTimeout(t);state.textContent="Listings couldn't load. Reload the page to try again."})})();
})();
