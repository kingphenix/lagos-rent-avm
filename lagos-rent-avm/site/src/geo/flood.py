import json,math
P=json.load(open('geo/lmap.json'))['pts'];G=json.load(open('geo/G.json'))
names=list(P)  # same order as elevation query
EL=[int(x) for x in "2,6,5,4,32,7,7,8,32,24,43,14,32,4,18,13,2,28,11,5,7,33,16,5,4,6,9,6,29,25,40,41,27,27,50,40,35,24,51,46,37,20,5,8,8,2,5,9,4,4,5,0,5,4,7,2,6,4,2,3,4,3,5,2,2,4,8,5,4,6,4,2,8,7,4,5,4,5,6,35,30,34,31,29,39,41,29,6,43,42,39,24,37,4,11,2,22,8,2,8,9,9,6,10,4,8,8,11,20,4,5,12,10,5,6,41,45,36,45,47,42,20,11,26,10,17,3,9,19,47,4,4,2,5,3,8,3,6,4".split(",")]
assert len(EL)==len(names),(len(EL),len(names))
elev=dict(zip(names,EL))
# water edges: lagoons + coastline
segs=[]
for k in ["Lagos Lagoon","Lekki Lagoon"]:
    r=G['poly'][k]['coordinates'][0];segs+=list(zip(r,r[1:]))
co=json.load(open('geo/coast.geojson'))
for f in co['features']:
    g=f['geometry'];ls=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
    for l in ls:
        q=[p for p in l if 2.5<p[0]<4.6 and 6.2<p[1]<6.435]
        if len(q)>10:segs+=list(zip(q,q[1:]))
C=math.cos(6.5*math.pi/180)
def km(p,a,b):
    px,py=p[0]*C*111.32,p[1]*110.57;ax,ay=a[0]*C*111.32,a[1]*110.57;bx,by=b[0]*C*111.32,b[1]*110.57
    dx,dy=bx-ax,by-ay;t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/((dx*dx+dy*dy) or 1)));return math.hypot(px-ax-t*dx,py-ay-t*dy)
dist={n:min(km(P[n],a,b) for a,b in segs) for n in names}
# 15 "Critical Risk Areas" (Lagos State Govt, 15 Jun 2026) -> our areas/places
CRIT={"Eti-Osa":["Lekki","Ajah","Ikoyi","Victoria Island","Eko Atlantic City"],"Lekki":["Lekki","Ibeju Lekki","Ibeju"],"Ikoyi":["Ikoyi"],"Lagos Island":["Lagos Island"],"Epe":["Epe"],"Apapa":["Apapa"],"Badagry":["Badagry","Agbara-Igbesa"],
 "Ikeja":["Ikeja","Maryland","Ojodu","Isheri North"],"Ikorodu":["Ikorodu","Ijede"],"Ojo":["Ojo"],"Surulere":["Surulere","Ijesha"],"Agege":["Agege"],"Orile-Agege":["Agege"],
 "Alimosho":["Alimosho","Ipaja","Ikotun","Ayobo","Idimu","Egbe","Ifako-Ijaiye","Ijaiye","Oke-Odo"],"Kosofe":["Kosofe","Ketu","Ojota","Ogudu","Gbagada","Magodo","Isheri"]}
crit_area={}
for lga,arr in CRIT.items():
    for a in arr:crit_area.setdefault(a,[]).append(lga)
# hotspots named in Pulse (27 Apr 2026, citing NIHSA 2026 AFO + Lagos MoE)
HOT={"Lekki Phase 1":"Lekki Phase 1 & 2","Lekki Phase 2":"Lekki Phase 1 & 2","Ajah":"Ajah (especially Addo Road)","Addo":"Ajah (especially Addo Road)","Victoria Island":"Victoria Island","Surulere":"Surulere (Aguda & Adeniran Ogunsanya)","Aguda":"Surulere (Aguda & Adeniran Ogunsanya)","Mushin":"Mushin & Itire","Ikorodu":"Ikorodu","Ketu":"Ketu","Mile 12":"Isheri North and Mile 12","Isheri North":"Isheri North and Mile 12","Alimosho":"Alimosho (Ipaja/Ayobo)","Ipaja":"Alimosho (Ipaja/Ayobo)","Ayobo":"Alimosho (Ipaja/Ayobo)","Ikeja":"Ikeja (Allen Avenue and Toyin Street)","Allen Avenue":"Ikeja (Allen Avenue and Toyin Street)","Badagry":"Badagry","Epe":"Epe","Jakande":"Chisco, Elf, and Jakande","Apapa":"Apapa","Lekki":"Lekki Phase 1 & 2"}
D=json.load(open('sitedata8.json'));SUBS=json.load(open('geo/subs.json'))
slug2name={l['slug']:l['name'] for l in D['locs']}
def score(n,parent=None):
    e=elev[n];d=dist[n]
    se=3 if e<=5 else 2 if e<=10 else 1 if e<=20 else 0
    sd=2 if d<1 else 1 if d<3 else 0
    cr=crit_area.get(n) or (crit_area.get(parent) if parent else None)
    hot=HOT.get(n)
    s=se+sd+(1 if cr else 0)+(2 if hot else 0)
    lvl="High" if s>=5 else "Medium" if s>=3 else "Low"
    return {"lvl":lvl,"s":s,"e":e,"d":round(d,1),"crit":cr or [],"hot":hot}
areas={l['slug']:score(l['name']) for l in D['locs'] if l['name'] in elev}
places={}
for nm,sl in SUBS:
    key="Victoria Garden City (VGC)" if nm.startswith("Victoria Garden") else nm
    if key in elev:places[nm]=score(key,slug2name[sl])
D['flood']={"areas":areas,"places":places,"asof":"Dec 2026",
 "src":[{"n":"Lagos State Government, Critical Risk Areas (14–21 Jun 2026), citing the Federal Ministry of Environment flood prediction","u":"https://www.channelstv.com/2026/06/15/lagos-alerts-residents-to-heavy-rainfall-flash-floods-rising-water-levels/"},
        {"n":"Pulse Nigeria, Lagos high-risk neighbourhoods, 27 Apr 2026 (citing NIHSA 2026 Annual Flood Outlook and Lagos Ministry of Environment)","u":"https://www.pulse.ng/story/worst-areas-lagos-flood-2026-list-2026042711193865618"},
        {"n":"NIHSA 2026 Annual Flood Outlook: Lagos among 33 states at high flood risk","u":"https://www.thisdaylive.com/2026/04/16/fg-unveils-2026-outlook-14000-communities-across-266-lgas-in-33-states-face-high-flood-risk/"},
        {"n":"Ground height: Copernicus DEM 90 m via Open-Meteo","u":"https://open-meteo.com/en/docs/elevation-api"},
        {"n":"Distance to lagoon or sea: OpenStreetMap lagoons and Natural Earth coastline","u":"https://www.openstreetmap.org/"}]}
json.dump(D,open('sitedata8.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(Counter(v['lvl'] for v in areas.values()),Counter(v['lvl'] for v in places.values()))
for n in ["Lekki","Ikoyi","Victoria Island","Ikeja","Ikorodu","Yaba","Magodo","Surulere","Mushin","Ajah","Epe","Badagry","Isolo","Agege"]:
    sl=[l['slug'] for l in D['locs'] if l['name']==n][0];print(n,areas[sl])
for n in ["Banana Island","Lekki Phase 1","Allen Avenue","Omole Phase 1","Festac Town","Ikota"]:print(n,places[n])
