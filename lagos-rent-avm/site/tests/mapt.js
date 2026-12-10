const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const html=fs.readFileSync('lagos-rent-avm.html','utf8');const model=fs.readFileSync('avm_model.json','utf8');
for(const [w,tag] of [[1280,'d'],[390,'m']]){
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/avm_model.json'))return r.fulfill({body:model,contentType:'application/json'});if(u.startsWith('http://x.test/'))return r.fulfill({body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+html+'</body></html>',contentType:'text/html'});if(/fonts\.(googleapis|gstatic)\.com/.test(u))return r.continue();r.abort()});
await p.goto('http://x.test/#location');await p.waitForTimeout(2500);
const m=await p.$('#lmap');await m.scrollIntoViewIfNeeded();await p.waitForTimeout(400);await m.screenshot({path:`map-${tag}-1.png`});
await p.click('#lmap .lmb[data-z="all"]');await p.waitForTimeout(1200);await m.screenshot({path:`map-${tag}-all.png`});
const c=await p.$('#lmap circle.lma[data-n="Ikoyi"]');await p.click("#lmap .lmb[data-z=\"sel\"]");await p.waitForTimeout(1300);const c2=await p.$("#lmap circle.lma[data-n=\"Ikoyi\"]");await c2.hover({force:true});await p.waitForTimeout(200);await m.screenshot({path:`map-${tag}-hov.png`});
await c2.click({force:true});await p.waitForTimeout(1600);const t=await p.textContent('#locTitle');const m2=await p.$('#lmap');await m2.screenshot({path:`map-${tag}-ikoyi.png`});
await p.fill('#lq','banana');await p.keyboard.press('Enter');await p.waitForTimeout(1600);await (await p.$('#lmap')).screenshot({path:`map-${tag}-banana.png`});
const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
console.log(tag,errs,t,ov);await p.close()}
await b.close()})();
