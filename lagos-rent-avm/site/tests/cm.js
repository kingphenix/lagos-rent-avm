const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const html=fs.readFileSync('lagos-rent-avm.html','utf8');const model=fs.readFileSync('avm_model.json','utf8');
for(const [w,tag] of [[1280,'d'],[390,'m']]){
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/avm_model.json'))return r.fulfill({body:model,contentType:'application/json'});if(u.startsWith('http://x.test/'))return r.fulfill({body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+html+'</body></html>',contentType:'text/html'});if(/fonts\.(googleapis|gstatic)\.com/.test(u))return r.continue();r.abort()});
await p.goto('http://x.test/#value');await p.waitForTimeout(1500);
await p.click('#purpose button[data-v="commercial"]');await p.waitForTimeout(300);
await p.fill('#q','ikeja');await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.fill('#size','40');await p.click('#go').catch(()=>{});await p.waitForTimeout(1200);
const r1=await p.evaluate(()=>({head:rHead.textContent,big:rBig.textContent,sub:rSub.textContent,hidPt:ptype.closest('.frow').hidden,rep:document.getElementById('rep').hidden,ov:document.documentElement.scrollWidth-innerWidth}));
await p.selectOption('#cfront','1.3');await p.selectOption('#ctype','office');await p.waitForTimeout(600);
const r2=await p.evaluate(()=>({head:rHead.textContent,big:rBig.textContent,basis:basis.innerText.slice(0,200)}));
await (await p.$('#estForm')).screenshot({path:`cm-${tag}-form.png`});await (await p.$('#result')).screenshot({path:`cm-${tag}-res.png`});
await p.click('#purpose button[data-v="rent"]');await p.waitForTimeout(800);
const r3=await p.evaluate(()=>({head:rHead.textContent,hidPt:ptype.closest('.frow').hidden}));
await p.goto('http://x.test/#areas');await p.waitForTimeout(1000);
console.log(tag,JSON.stringify({r1,r2,r3,errs}));await p.close()}
await b.close()})();
