const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const html=fs.readFileSync('lagos-rent-avm.html','utf8');const model=fs.readFileSync('avm_model.json','utf8');
for(const [w,tag] of [[1280,'d'],[390,'m']]){
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/avm_model.json'))return r.fulfill({body:model,contentType:'application/json'});if(u.startsWith('http://x.test/'))return r.fulfill({body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+html+'</body></html>',contentType:'text/html'});if(/fonts\.(googleapis|gstatic)\.com/.test(u))return r.continue();r.abort()});
await p.goto('http://x.test/#location');await p.waitForTimeout(1500);
await p.fill('#lq','banana');await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const sec=await p.evaluate(()=>{const h=[...document.querySelectorAll('#p-location h2')].find(x=>x.textContent==='Flood risk');return h?h.parentElement.innerText.slice(0,400):null});
await p.click('#lmap .lmb[data-z="mode"]');await p.waitForTimeout(300);await p.click('#lmap .lmb[data-z="all"]');await p.waitForTimeout(1200);await (await p.$('#lmap')).screenshot({path:`fl-${tag}-map.png`});
const h=await p.evaluateHandle(()=>[...document.querySelectorAll('#p-location h2')].find(x=>x.textContent==='Flood risk').parentElement);await h.screenshot({path:`fl-${tag}-sec.png`});
await p.evaluate(()=>location.hash='areas');await p.waitForTimeout(800);await p.screenshot({path:`fl-${tag}-areas.png`});
await p.evaluate(()=>location.hash='value');await p.waitForTimeout(500);await p.fill('#q','lekki phase 1');await p.keyboard.press('Enter');await p.waitForTimeout(500);
const fx=await p.evaluate(()=>[...document.querySelectorAll('#facts > div')].map(d=>d.innerText.replace(/\s+/g,' ')).slice(-2));
const rm=await p.evaluate(()=>{try{const m=reportModel(window.lastVal,{who:'',addr:'',ref:'X'});return m.S.find(s=>/Market evidence/.test(s.h)).t.filter(x=>/Flood/.test(x[0]))}catch(e){return 'ERR '+e.message}});
const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
console.log(tag,errs,ov,sec,fx,JSON.stringify(rm));await p.close()}
await b.close()})();
