import json,math,sys
G=json.load(open('geo/G.json'))
K=1000;C=math.cos(6.5*math.pi/180);LON0=2.68;LAT0=6.76
px=lambda p:((p[0]-LON0)*C*K,(LAT0-p[1])*K)
def rings(g,holes=True):
    if not g:return []
    polys=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'] if g['type']=='MultiPolygon' else []
    out=[]
    for P in polys: out+= (P if holes else P[:1])
    return out
def d(rs):return ''.join('M'+'L'.join('%.1f,%.1f'%px(p) for p in r)+'Z' for r in rs if len(r)>3)
man={"Eko Atlantic City":[3.4085,6.4105],"Victoria Island Extension":[3.4380,6.4280],"Isheri North":[3.3800,6.6560],"Agbara-Igbesa":[3.1000,6.5100],"Idado":[3.5150,6.4500],"Apapa GRA":[3.3650,6.4480]}
fix={"Lekki":[3.5050,6.4510],"Oke-Odo":[3.2970,6.6380],"Ijaiye":[3.3000,6.6520],"Addo":[3.5900,6.4720],"Ado":[3.5780,6.4770],"Ikosi":[3.4000,6.5980],"Sabo":[3.3790,6.5080],"Aguda":[3.3420,6.4900],"Ebute":[3.4920,6.6000],"Alaba":[3.1900,6.4620],"Lekki Phase 1":[3.4720,6.4460],"Lekki Phase 2":[3.4930,6.4520],"Gbagada Phase 2":[3.3900,6.5520],"Magodo Phase 1":[3.3830,6.6230]}
pts={k:[round(v[0],5),round(v[1],5)] for k,v in G['pts'].items() if v}
for k,v in man.items():
    if k not in pts:pts[k]=v
pts.update(fix)
pts["Victoria Garden City (VGC)"]=pts.pop("Victoria Garden City",None) or [3.5600,6.4560]
out={'pts':pts,'landD':d(rings(G['poly'].get('Lagos State'))),'waterD':d(rings(G['poly'].get('Lagos Lagoon'))+rings(G['poly'].get('Lekki Lagoon')))}
co=json.load(open('geo/coast.geojson'))
line=[]
for f in co['features']:
    g=f['geometry'];ls=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
    for l in ls:
        q=[p for p in l if 2.5<p[0]<4.6 and 6.2<p[1]<6.435]
        if len(q)>10: line=q
pass
out['seaD']=d([line+[[4.6,6.0],[2.5,6.0]]])
json.dump(out,open('geo/lmap.json','w'),separators=(',',':'))
print(len(pts),len(out['landD']),len(out['waterD']))
