const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const html=fs.readFileSync('lagos-rent-avm.html','utf8');const model=fs.readFileSync('avm_model.json','utf8');
const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/avm_model.json'))return r.fulfill({body:model,contentType:'application/json'});if(u.startsWith('http://x.test/'))return r.fulfill({body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+html+'</body></html>',contentType:'text/html'});r.abort()});
await p.goto('http://x.test/#drivers');await p.waitForTimeout(1500);
const r=await p.$('#prem rect:nth-of-type(3)');await r.hover();await p.waitForTimeout(250);
console.log(await p.textContent('.ctip'),errs);await p.screenshot({path:'tip-d.png'});
await p.goto('http://x.test/#accuracy');await p.waitForTimeout(1200);const r2=await p.$('#spread rect:nth-of-type(4)');if(r2){await r2.hover();await p.waitForTimeout(250);console.log(await p.textContent('.ctip'))}
await p.emulateMedia({reducedMotion:'reduce'});await p.goto('http://x.test/#areas');await p.waitForTimeout(800);console.log('rm',errs,await p.evaluate(()=>document.querySelectorAll('.rv').length));
await b.close()})();
