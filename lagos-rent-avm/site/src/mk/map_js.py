M('''<section><h2>On the map</h2><p class="small" style="margin-top:4px">The pin is where Google Maps places ${locSel.name}. For a district or estate that is roughly its centre, not a street address.</p>
  <div class="mapbox"><iframe title="Map of ${locSel.name}, Lagos" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="https://www.google.com/maps?q=${encodeURIComponent(mapQ)}&z=${isSub?15:13}&output=embed"></iframe></div>
  <p class="small" style="margin-top:8px"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQ)}" target="_blank" rel="noopener">Open ${locSel.name} in Google Maps</a></p></section>''',
'''<section><h2>On the map</h2><p class="small" style="margin-top:4px">${locSel.name} is the gold pin. Each dot is an area, shaded by its median rent${isSub?", and the small white dots are places within areas":""}. Hover a dot to read it, click one to analyse it, drag to move and double-click to zoom.</p>
  <div class="lmap" id="lmap"></div>
  <p class="small lmhint">Positions are district centres from OpenStreetMap, not street addresses. Coastline and lagoons © OpenStreetMap contributors (ODbL).</p></section>''')
M('document.getElementById("locVal").addEventListener("click",()=>{window.pickArea&&window.pickArea(locSel.name)})}','document.getElementById("locVal").addEventListener("click",()=>{window.pickArea&&window.pickArea(locSel.name)});drawLagosMap(locSel,isSub,mapQ)}')
i=s.index('route();let rt;')
s=s[:i]+open('mk/map.js').read().replace('__LMAP__',open('geo/lmap.json').read())+'\n'+s[i:]
