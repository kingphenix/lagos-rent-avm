const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const html=fs.readFileSync('lagos-rent-avm.html','utf8');const model=fs.readFileSync('avm_model.json','utf8');
const LIBS={'jspdf@2.5.1/dist/jspdf.umd.min.js':'libs/jspdf-2.5.1/package/dist/jspdf.umd.min.js','jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js':'libs/jspdf-autotable-3.8.2/package/dist/jspdf.plugin.autotable.min.js','docx@8.5.0/build/index.umd.js':'libs/docx-8.5.0/package/build/index.umd.js'};
const mock=`<script>(function(){const store={};let subs=[];const snap=()=>({docs:Object.entries(store).sort((a,b)=>b[1].createdAt.localeCompare(a[1].createdAt)).map(([id,d])=>({id,exists:true,data:()=>d}))});const fire=()=>subs.forEach(f=>f(snap()));
const col={orderBy(){return col},limit(){return col},onSnapshot(f){subs.push(f);setTimeout(()=>f(snap()),50);return()=>{}},add(d){const id='x'+Math.random().toString(36).slice(2,8);store[id]=d;setTimeout(fire,10);return Promise.resolve({id})},doc(id){return{delete(){delete store[id];setTimeout(fire,10);return Promise.resolve()},onSnapshot(f){f({exists:false});return()=>{}}}}};
const db={collection(){return col},doc(p){return{onSnapshot(f){f({exists:false});return()=>{}}}}};
window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'u_me',canEdit:async()=>true}:null}})()</script>`;
for(const [w,tag] of [[1280,'d'],[390,'m']]){
const ctx=await b.newContext({viewport:{width:w,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/avm_model.json'))return r.fulfill({body:model,contentType:'application/json'});
 for(const k in LIBS)if(u.includes(k))return r.fulfill({body:fs.readFileSync(LIBS[k]),contentType:'application/javascript'});
 if(u.startsWith('http://x.test/'))return r.fulfill({body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+mock+html+'</body></html>',contentType:'text/html'});r.abort()});
await p.goto('http://x.test/#value');await p.waitForTimeout(1200);
await p.fill('#q','banana');await p.keyboard.press('Enter');await p.fill('#repAddr','5 Banana Island Rd');await p.fill('#repFor','Test Client');
const [d1]=await Promise.all([p.waitForEvent('download'),p.click('#repPdf')]);await d1.saveAs(`rep-${tag}.pdf`);
await p.click('#purpose [data-v="mortgage"]');const [d2]=await Promise.all([p.waitForEvent('download'),p.click('#repDoc')]);await d2.saveAs(`rep-${tag}.docx`);
console.log(tag,'msg',await p.textContent('#repMsg'),d1.suggestedFilename());
await p.evaluate(()=>location.hash='listings');await p.waitForTimeout(400);const st0=await p.textContent('#lsState');
await p.click('#lsAdd');await p.fill('#lsTitle','3-bed flat off Admiralty Way');await p.fill('#lsPlace','Lekki Phase 1');await p.fill('#lsPrice','9');await p.click('#lsAm [data-k="serviced"]');await p.click('#lsSave');await p.waitForTimeout(300);
await p.click('#lsAdd');await p.fill('#lsTitle','Duplex in Yaba');await p.click('#lsFor [data-m="sale"]');await p.fill('#lsPlace','Yaba');await p.fill('#lsPrice','400');await p.selectOption('#lsType','Detached Duplex');await p.selectOption('#lsBedN','4');await p.click('#lsSave');await p.waitForTimeout(300);
await p.click('#lsAdd');await p.click('#lsSave');const er=await p.textContent('#lsErr');await p.click('#lsCancel');
const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);await p.screenshot({path:`v8-${tag}-list.png`,fullPage:true});
await p.click('[data-val]');await p.waitForTimeout(300);const hv=[await p.evaluate(()=>location.hash),await p.inputValue('#q'),await p.textContent('#rSub')];
await p.evaluate(()=>location.hash='listings');await p.waitForTimeout(200);await p.click('[data-del]');await p.click('[data-del]');await p.waitForTimeout(200);const n=await p.locator('.lcard').count();
await p.evaluate(()=>location.hash='value');await p.waitForTimeout(200);await p.screenshot({path:`v8-${tag}-value.png`,fullPage:true});
console.log(tag,errs,{st0,er,ov,hv,n});await ctx.close()}
await b.close()})();
