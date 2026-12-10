const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const html=fs.readFileSync('lagos-rent-avm.html','utf8');const model=fs.readFileSync('avm_model.json','utf8');
for(const [w,tag] of [[1280,'d'],[390,'m']]){
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/avm_model.json'))return r.fulfill({body:model,contentType:'application/json'});if(u.startsWith('http://x.test/'))return r.fulfill({body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+html+'</body></html>',contentType:'text/html'});if(/fonts\.(googleapis|gstatic)\.com/.test(u))return r.continue();r.abort()});
await p.goto('http://x.test/#value');await p.waitForTimeout(1500);
const pw=await p.$('#power');await pw.scrollIntoViewIfNeeded();
for(const v of ['generator','public_only','inverter_solar']){await p.click(`#power [data-v="${v}"]`);await p.waitForTimeout(500);
 const st=await p.evaluate(()=>{const g=document.getElementById('power');const c=g.querySelector('.cap');const on=g.querySelector('[aria-pressed=true]');return {cap:!!c,t:c&&c.style.transform,w:c&&c.style.width,on:on&&on.dataset.v,ol:on&&on.offsetLeft,ot:on&&on.offsetTop,ow:on&&on.offsetWidth,html:g.innerHTML.slice(0,200)}});console.log(tag,v,JSON.stringify(st))}
await pw.screenshot({path:`pw-${tag}.png`});console.log(errs);await p.close()}
await b.close()})();
