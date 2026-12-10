const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const html=fs.readFileSync('lagos-rent-avm.html','utf8');const model=fs.readFileSync('avm_model.json','utf8');
for(const [w,tag] of [[1280,'d'],[390,'m']]){
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/avm_model.json'))return r.fulfill({body:model,contentType:'application/json'});if(u.startsWith('http://x.test/'))return r.fulfill({body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+html+'</body></html>',contentType:'text/html'});r.abort()});
await p.goto('http://x.test/#areas');await p.waitForTimeout(900);
const ov=async()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
await p.click('#aSort [data-o="land"]');await p.waitForTimeout(200);const o1=await ov();
const top=await p.evaluate(()=>[...document.querySelectorAll('table tbody tr')].slice(0,4).map(t=>t.innerText.replace(/\s+/g,' ')));
await p.screenshot({path:`land-${tag}-areas.png`,fullPage:false});
await p.evaluate(()=>location.hash='value');await p.waitForTimeout(300);await p.fill('#q','banana');await p.waitForTimeout(100);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const adj=await p.inputValue('#adj');const note=await p.textContent('#adjNote');const o2=await ov();
await p.click('#go');await p.waitForTimeout(500);
const rm=await p.evaluate(()=>{try{const m=reportModel(window.lastVal,{who:'',addr:'',ref:'X'});return m.S.find(s=>/Market evidence/.test(s.h)).t.filter(x=>/Land|premium/.test(x[0]))}catch(e){return 'ERR '+e.message}});
await p.evaluate(()=>location.hash='location');await p.waitForTimeout(400);const loc=await p.evaluate(()=>[...document.querySelectorAll('.facts div')].filter(d=>/Land/.test(d.innerText)).map(d=>d.innerText.replace(/\s+/g,' ')));const o3=await ov();
console.log(tag,errs,{o1,o2,o3,adj,note},top,rm,loc);await p.close()}
await b.close()})();
