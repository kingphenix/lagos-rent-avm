
  /* --- shared estimator, programmatic loading, report state --- */
  function estimate(o){const it=byItem[o.place];if(!it||!Mo)return null;const h=it.area,r=byName[h];
    const row={bedrooms:o.beds,bathrooms:o.baths,toilets:o.baths+1,size_sqm:o.size>0?o.size:NaN,hood:h,district:r.zone,ptype:o.ptype,power:o.power};
    AM.forEach(([k])=>row[k]=(o.am||[]).includes(k)?1:0);
    const x=encode(Mo,row),w=Mo.conformal_width,mid=Math.exp(predictLog(Mo.models.p50,x));
    const lo=Math.min(mid,Math.exp(predictLog(Mo.models.p10,x)-w)),hi=Math.max(mid,Math.exp(predictLog(Mo.models.p90,x)+w));
    const cls=HOUSE.includes(o.ptype)?"house":"flat",cell=D.cells[r.slug][cls][Math.min(5,o.beds)-1],y=cell[3];
    return {mid,lo,hi,yld:y,mv:mid/y,mvLo:lo/y,mvHi:hi/y,cell,cls,hood:h,area:r,sub:!!it.sub}}
  const readyQ=[];
  window.AVM={estimate,AM,ITEMS,byItem,ready:()=>!!Mo,onReady:f=>{if(Mo)f();else readyQ.push(f)}};
  window.loadVal=function(o){if(!byItem[o.place])return;pt.value=o.ptype||"Flat";beds=Math.max(1,Math.min(5,o.beds||3));baths=Math.max(1,o.baths||beds+1);steppers();
    document.getElementById("size").value=o.size>0?o.size:"";power=o.power||"24h";[...document.getElementById("power").children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===power?"true":"false"));
    chips.querySelectorAll(".chip").forEach(b=>b.setAttribute("aria-pressed",(o.am||[]).includes(b.dataset.k)?"true":"false"));
    if(o.purpose){const b=pg.querySelector('[data-v="'+o.purpose+'"]');if(b)b.click()}
    if(o.purpose==="investment"&&o.price>0)document.getElementById("price").value=(o.price/1e6).toFixed(1);
    adjEl.dataset.for="";pick(o.place)};
