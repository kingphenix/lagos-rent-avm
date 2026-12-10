import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import json
b=open('body_v6.html').read()
def rep(old,new,cnt=1):
    global b
    assert b.count(old)==cnt,(old,b.count(old)); b=b.replace(old,new)
rep('<a href="#location" data-p="location">Location</a>','<a href="#listings" data-p="listings">Listings</a>\n      <a href="#location" data-p="location">Location</a>')
rep('''        <div class="basis" id="basis"></div>
      </div>''','''        <div class="basis" id="basis"></div>
        <div class="rep" id="rep"><div class="lbl">Valuation report</div>
          <p class="small" style="margin:6px 0 12px">Download this valuation as a report with the property details, method, market evidence and limitations.</p>
          <div class="f"><label class="lbl" for="repAddr">Property address</label><input id="repAddr" type="text" placeholder="Optional, e.g. 12 Admiralty Way, Lekki" maxlength="140"></div>
          <div class="f" style="margin-top:10px"><label class="lbl" for="repFor">Prepared for</label><input id="repFor" type="text" placeholder="Optional" maxlength="100"></div>
          <div class="repb"><button type="button" class="go" id="repPdf">Download PDF</button><button type="button" class="btn2" id="repDoc">Download Word</button></div>
          <p class="small" id="repMsg" aria-live="polite"></p></div>
      </div>''')
listing='''
  <!-- ============ LISTINGS ============ -->
  <main class="page" id="p-listings" hidden>
    <div class="ph"><div class="lbl">Property listings</div><h1>Homes on the market</h1><p>Listings added by you and the people you share this site with. The model checks each asking price, so you can see at a glance which homes look like good value.</p></div>
    <div class="lbar">
      <div class="f lsq"><label class="lbl" for="lsQ">Search</label><input id="lsQ" type="text" placeholder="Area, place or title"></div>
      <div class="f"><span class="lbl">Show</span><div class="seg" id="lsMode" role="group" aria-label="Show"><button type="button" aria-pressed="true" data-m="all"><i></i>All</button><button type="button" aria-pressed="false" data-m="rent"><i></i>Rent</button><button type="button" aria-pressed="false" data-m="sale"><i></i>Sale</button></div></div>
      <div class="f"><label class="lbl" for="lsBeds">Bedrooms</label><select id="lsBeds"><option value="0">Any</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5+</option></select></div>
      <div class="f"><label class="lbl" for="lsSort">Sort</label><select id="lsSort"><option value="new">Newest</option><option value="value">Best value</option><option value="cheap">Price, low to high</option><option value="dear">Price, high to low</option></select></div>
      <div class="f lsadd"><button type="button" class="go" id="lsAdd" aria-expanded="false" aria-controls="lsForm">Add a listing</button></div>
    </div>
    <form class="lform" id="lsForm" hidden novalidate autocomplete="off">
      <h2>Add a listing</h2>
      <div class="frow" style="margin-top:12px">
        <div class="f" style="grid-column:span 2"><label class="lbl" for="lsTitle">Title</label><input id="lsTitle" type="text" maxlength="120" placeholder="e.g. 3-bed flat off Admiralty Way"></div>
        <div class="f"><span class="lbl">Listed for</span><div class="seg" id="lsFor" role="group" aria-label="Listed for"><button type="button" aria-pressed="true" data-m="rent"><i></i>Rent</button><button type="button" aria-pressed="false" data-m="sale"><i></i>Sale</button></div></div>
      </div>
      <div class="frow" style="margin-top:12px">
        <div class="f"><label class="lbl" for="lsPlace">Area or place</label><input id="lsPlace" type="text" list="lsPlaces" placeholder="Start typing, e.g. Lekki Phase 1"><datalist id="lsPlaces"></datalist></div>
        <div class="f"><label class="lbl" for="lsPrice" id="lsPriceL">Asking rent, ₦m a year</label><input id="lsPrice" type="number" min="0.1" step="0.1" inputmode="decimal" placeholder="e.g. 8.5"></div>
        <div class="f"><label class="lbl" for="lsType">Property type</label><select id="lsType"><option>Flat</option><option>Mini Flat</option><option>Self Contain</option><option>Bungalow</option><option>Terraced Duplex</option><option>Semi-detached Duplex</option><option>Detached Duplex</option></select></div>
      </div>
      <div class="frow" style="margin-top:12px">
        <div class="f"><label class="lbl" for="lsBedN">Bedrooms</label><select id="lsBedN"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option></select></div>
        <div class="f"><label class="lbl" for="lsBathN">Bathrooms</label><select id="lsBathN"><option>1</option><option>2</option><option>3</option><option selected>4</option><option>5</option><option>6</option><option>7</option></select></div>
        <div class="f"><label class="lbl" for="lsSize">Floor area, sqm</label><input id="lsSize" type="number" min="15" max="3000" inputmode="numeric" placeholder="Optional"></div>
      </div>
      <div class="f" style="margin-top:12px"><span class="lbl">Power supply</span><div class="seg wide" id="lsPow" role="group" aria-label="Power supply"><button type="button" aria-pressed="true" data-v="24h"><i></i>24h power</button><button type="button" aria-pressed="false" data-v="inverter_solar"><i></i>Inverter / solar</button><button type="button" aria-pressed="false" data-v="generator"><i></i>Generator</button><button type="button" aria-pressed="false" data-v="public_only"><i></i>Public only</button></div></div>
      <div class="f" style="margin-top:12px"><span class="lbl">Amenities</span><div class="chips" id="lsAm"></div></div>
      <div class="f" id="lsPicF" style="margin-top:14px"><span class="lbl">Photos</span>
        <div class="pzone"><label class="btn2 pbtn" for="lsPics">Add photos</label><input id="lsPics" type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple class="vh"><span class="small" id="lsPicN"></span></div>
        <div class="pgrid" id="lsPrev"></div></div>
      <div class="frow" style="margin-top:12px">
        <div class="f" style="grid-column:span 2"><label class="lbl" for="lsUrl">Link to the listing</label><input id="lsUrl" type="url" placeholder="Optional, https://…"></div>
        <div class="f"><label class="lbl" for="lsNote">Note</label><input id="lsNote" type="text" maxlength="400" placeholder="Optional"></div>
      </div>
      <p class="small lerr" id="lsErr" role="alert"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px"><button type="submit" class="go" id="lsSave">Save listing</button><button type="button" class="btn2" id="lsCancel">Cancel</button></div>
    </form>
    <div class="lmeta"><span class="small" id="lsCount"></span></div>
    <p class="small" id="lsState" style="margin-top:6px"></p>
    <div class="lgrid" id="lsGrid"></div>
  </main>
'''
rep('\n  <!-- ============ LOCATION ============ -->',listing+'\n  <!-- ============ LOCATION ============ -->')
exec(open('mk/land_body.py').read())
exec(open('mk/comm_body.py').read())
open('body_v7.html','w').write(b)

s=open('app_v5.js').read()
def srep(old,new):
    global s
    assert s.count(old)==1,old; s=s.replace(old,new)
srep('const PAGES=["value","location",','const PAGES=["value","listings","location",')
srep('''B.innerHTML="<b>Basis: investment value.</b> Market rent against the price, after the outgoings and voids you set. The patina line marks the area's gross yield."}
  }''','''B.innerHTML="<b>Basis: investment value.</b> Market rent against the price, after the outgoings and voids you set. The patina line marks the area's gross yield."}
    window.lastVal={amKeys:AM.filter(([k])=>row[k]).map(([k])=>k),af,mid0:mid/af,lo0:lo/af,hi0:hi/af,cellYsrc:cell[4],inp:{f:num("fsv",70)/100,l:num("ltv",60)/100,gfa:hasSz?sz:defaultArea(),gfaGiven:hasSz,rate:num("rate",650000),o:num("outg",15)/100,pr:num("price",NaN)*1e6},purpose,place,hood,isSub,adjPct:Math.round((af-1)*100),ptype:pt.value,beds,baths,size:hasSz?sz:null,power,am:AM.filter(([k])=>row[k]).map(([,n])=>n),mid,lo,hi,mv,mvLo,mvHi,yld,cls,cellRent,cellSale,area:r,desc,head:H.textContent,big:document.getElementById("rBig").textContent,facts:[...document.querySelectorAll("#facts > div")].map(d=>[d.children[0].textContent,d.children[1].textContent]),basis:B.textContent};
  }'''+open('mk/val_expose.js').read())
srep('Mo=j;go.disabled=false;go.textContent="Value this home";run()','Mo=j;go.disabled=false;go.textContent="Value this home";run();readyQ.splice(0).forEach(f=>{try{f()}catch(e){}})')
macro=open('mk/macro_add.js').read().replace('__MACRO__',json.dumps(json.load(open('mk/macro.json')),ensure_ascii=False).replace('<','\\u003c'))
macro=macro.replace('function drawMacro(mx,live){if(!mx||!Array.isArray(mx.items))return;','function drawMacro(mx,live){if(!mx||!Array.isArray(mx.items))return;if(live)MXcur=mx;')
i=s.index('route();let rt;')
s=s[:i]+open('mk/report.js').read()+macro+open('mk/listings.js').read()+'\n'+s[i:]
css='''
a.chip{text-decoration:none}
ul.plain li{margin:0 0 10px;line-height:1.55}
.mapbox{margin-top:14px;border:1px solid var(--edge);border-radius:4px;overflow:hidden;background:var(--rule);aspect-ratio:16/9;max-height:440px;width:100%}
.mapbox iframe{display:block;width:100%;height:100%;border:0}
@media(max-width:600px){.mapbox{aspect-ratio:4/3}}
.mxgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin-top:14px;border-top:1px solid var(--edge)}
.mxc{display:flex;flex-direction:column;gap:4px;padding:14px 16px 16px 0;border-bottom:1px solid var(--rule)}
.mxc .big2{font-size:38px;line-height:1.1;margin:2px 0}
.mxc .big2 small{font-size:.42em;margin-left:4px;color:var(--mute-deep)}
.mxch{font-family:var(--f-mono);font-size:12px;color:var(--mute-deep)}
.mxch.up{color:var(--patina-deep)}
.mxsrc{font-family:var(--f-mono);font-size:11px;color:var(--faint);letter-spacing:.02em}
@media(max-width:700px){.mxgrid{grid-template-columns:1fr 1fr}.mxc .big2{font-size:30px}}
.f input[type=text],.f input[type=url]{appearance:none;-webkit-appearance:none;height:38px;padding:0 10px;border:1px solid var(--gray-2);border-radius:3px;background:var(--paper-raised);font-family:var(--f-body);font-size:14.5px;color:var(--ink);width:100%;min-width:0;box-sizing:border-box}
.f select{height:38px;width:100%;min-width:0}
.btn2{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;height:42px;padding:0 18px;border-radius:10px;border:1px solid var(--gray-2);background:var(--paper-raised);color:var(--ink);font-weight:600;font-size:14.5px}
.btn2:hover{border-color:var(--ink)}
.btn2:focus-visible,.lbtn:focus-visible{outline:2px solid var(--patina);outline-offset:2px}
.go:disabled,.btn2:disabled{opacity:.55;cursor:default}
.rep{border-top:1px solid var(--rule);padding-top:16px}
.repb{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 6px}
.lbar{display:grid;grid-template-columns:minmax(0,1.6fr) auto minmax(0,.7fr) minmax(0,1fr) auto;gap:14px;align-items:end;margin-bottom:18px}
.lform{border:1px solid var(--rule);border-radius:12px;background:var(--paper-raised);padding:20px;margin:0 0 22px}
.lform h2{margin:0}
.lerr{color:#a1361f;min-height:1em;margin:10px 0 4px}
.lmeta{display:flex;justify-content:space-between;margin-top:4px}
.lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;margin-top:10px}
.lcard{border:1px solid var(--rule);border-radius:12px;background:var(--paper-raised);padding:18px;display:flex;flex-direction:column;gap:8px;min-width:0}
.lcard h3{margin:2px 0 0;font-size:17px;line-height:1.3;overflow-wrap:anywhere}
.ltop{display:flex;justify-content:space-between;gap:8px;align-items:center}
.lprice{display:flex;align-items:baseline;gap:8px;margin-top:4px}
.lprice .big2{font-size:30px}
.lest{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:baseline;border-top:1px solid var(--rule);padding-top:8px;font-size:13.5px}
.lest b{text-align:right}
.lest .small{grid-column:1/-1}
#adjNote{display:block;margin-top:6px;line-height:1.4}
.lver{font-size:13px;padding:6px 10px;border-radius:6px;background:var(--paper-deep);color:var(--text)}
.lver.good{background:var(--patina-pale);color:var(--patina-deep)}
.lver.high{background:#f6e8e1;color:#8a3a20}
.lnote{margin:0;overflow-wrap:anywhere}
.lact{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:6px}
.lbtn{all:unset;box-sizing:border-box;cursor:pointer;font-size:13px;font-weight:600;padding:7px 12px;border-radius:8px;border:1px solid var(--gray-2);color:var(--ink);text-decoration:none}
.lbtn:hover{border-color:var(--ink)}
.lbtn.lx{color:#8a3a20}

.vh{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.pzone{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:2px}
.pbtn{height:38px;font-size:13.5px}
.pzone:focus-within .pbtn{outline:2px solid var(--patina);outline-offset:2px}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:10px}
.pth{position:relative;margin:0;aspect-ratio:4/3;border-radius:6px;overflow:hidden;background:var(--paper-deep)}
.pth img{width:100%;height:100%;object-fit:cover;display:block}
.pdel{all:unset;cursor:pointer;position:absolute;top:4px;right:4px;width:22px;height:22px;border-radius:50%;background:rgba(24,24,23,.75);color:#fff;text-align:center;line-height:21px;font-size:15px}
.pcov{position:absolute;left:4px;bottom:4px;font-family:var(--f-mono);font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;background:var(--kinpaku);color:var(--on-gold);padding:2px 5px;border-radius:3px}
.lcard.hasph{padding-top:0;overflow:hidden}
.lgal{position:relative;margin:0 -18px 6px}
.lmain{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:var(--paper-deep)}
.lgal.nopic .lmain{min-height:120px}
.lgal.nopic::after{content:"Photo unavailable";position:absolute;inset:0 0 auto 0;height:120px;display:flex;align-items:center;justify-content:center;font-size:12.5px;color:var(--muted)}
.lnum{position:absolute;top:10px;right:10px;font-family:var(--f-mono);font-size:10.5px;background:rgba(24,24,23,.7);color:#fff;padding:3px 7px;border-radius:4px}
.lths{display:flex;gap:6px;padding:8px 18px 0;overflow-x:auto}
.lth{all:unset;cursor:pointer;flex:0 0 52px;height:40px;border-radius:4px;overflow:hidden;opacity:.6;outline-offset:1px}
.lth.on{opacity:1;outline:2px solid var(--kinpaku)}
.lth:focus-visible{outline:2px solid var(--patina)}
.lth img{width:100%;height:100%;object-fit:cover;display:block}
@media(max-width:900px){.lbar{grid-template-columns:1fr 1fr}.lbar .lsq{grid-column:1/-1}.lbar .lsadd{grid-column:1/-1}.lbar .lsadd .go{width:100%;box-sizing:border-box}}
@media(max-width:600px){.lform .frow{grid-template-columns:1fr}.lform .frow .f{grid-column:auto!important}.lgrid{grid-template-columns:1fr}}
'''
style=open('style_v2.css.part').read().replace('</style>',open('extra_v3.css').read()+css+open('mk/modern.css').read()+open('mk/theme.css').read()+open('mk/map.css').read()+'</style>')
head='<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>Lagos Rent AVM</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,400&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap">\n'
exec(open('mk/land_js.py').read())
exec(open('mk/modern_js.py').read())
M=srep
exec(open('mk/map_js.py').read())
exec(open('mk/flood_js.py').read())
exec(open('mk/comm_js.py').read())
open('app_v7.js','w').write(s)
open('../dist/lagos-rent-avm.html','w').write(head+style+'</head>\n<body>\n'+open('body_v7.html').read()+'<script>\n'+s.replace('__DATA__',open('sitedata8.json').read())+'\n</script>\n</body>\n</html>\n')
print('built')
