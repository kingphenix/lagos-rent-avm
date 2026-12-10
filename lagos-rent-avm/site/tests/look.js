const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const html=fs.readFileSync(process.argv[2]||'lagos-rent-avm.html','utf8');const model=fs.readFileSync('avm_model.json','utf8');const pre=process.argv[3]||'look';
for(const [w,tag] of [[1280,'d'],[390,'m']]){
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/avm_model.json'))return r.fulfill({body:model,contentType:'application/json'});if(u.startsWith('http://x.test/'))return r.fulfill({body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+html.slice(0,html.indexOf('<style>'))+'</head><body>'+html+'</body></html>',contentType:'text/html'});if(/fonts.(googleapis|gstatic).com/.test(u))return r.continue();r.abort()});
await p.goto('http://x.test/#value');await p.waitForTimeout(1200);
await p.fill('#q','lekki phase 1');await p.keyboard.press('Enter');await p.waitForTimeout(200);await p.click('#go');await p.waitForTimeout(1500);
const sc=async()=>{const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=400){await p.evaluate(v=>scrollTo(0,v),y);await p.waitForTimeout(60)}await p.waitForTimeout(800);await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300)};await sc();await p.screenshot({path:`${pre}-${tag}-value.png`,fullPage:true});await p.hover('#rBand');await p.waitForTimeout(250);await p.screenshot({path:`${pre}-${tag}-hover.png`});
for(const pg of ['areas','market','listings']){await p.evaluate(x=>location.hash=x,pg);await p.waitForTimeout(1500);await p.screenshot({path:`${pre}-${tag}-${pg}.png`,fullPage:false})}
const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
console.log(tag,errs,ov);await p.close()}
await b.close()})();
