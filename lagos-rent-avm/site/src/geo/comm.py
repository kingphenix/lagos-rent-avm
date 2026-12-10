import json,math
D=json.load(open('sitedata8.json'));FX=1387.89
res={l['slug']:l['rent'] for l in D['locs']}
S1={"n":"Ownkey, Lagos commercial districts guide, Q2 2026 (USD per sqm per month)","u":"https://ownkey.com/ng/blog/lagos-commercial-districts-guide","d":"Jun 2026"}
S2={"n":"Fortren & Company via Nigeria Housing Market, Lagos office rents 2026 (USD per sqm per year)","u":"https://www.nigeriahousingmarket.com/news/lagos-grade-a-plus-office-rents-hit-800-per-sqm-2026","d":"Dec 2026"}
S3={"n":"Within Nigeria, shop and office rent 2026, from Nigeria Property Centre listings","u":"https://www.withinnigeria.com/2026/10/24/shop-and-office-rent-in-nigeria-2026-prices-by-city/","d":"Oct 2026"}
# USD per sqm per YEAR ranges
A={"office":{"victoria-island":(420,720,S1,"Grade A offices"),"ikoyi":(600,800,S2,"Grade A+ offices, Ikoyi and Victoria Island"),"lekki":(240,480,S1,"Lekki Phase 1, side street to prime frontage"),"ikeja":(180,336,S1,"Allen Avenue and GRA")},
   "shop":{"lekki":(240,480,S1,"Lekki Phase 1 boutique retail, side street to prime frontage"),"ikeja":(180,336,S1,"Allen Avenue and GRA retail")}}
pts=[(math.log(res[s]),math.log((lo+hi)/2)) for s,(lo,hi,_,_) in A["office"].items()]
n=len(pts);mx=sum(p[0] for p in pts)/n;my=sum(p[1] for p in pts)/n
b=sum((x-mx)*(y-my) for x,y in pts)/sum((x-mx)**2 for x,y in pts);a=my-b*mx
sd=(sum((y-(a+b*x))**2 for x,y in pts)/(n-2))**.5
print("fit a=%.3f b=%.3f sd=%.2f"%(a,b,sd))
k=lambda usd:round(usd*FX/1000)  # ₦ thousand per sqm per year
out={}
for s,r in res.items():
    est=math.exp(a+b*math.log(r));o={}
    for t in ("shop","office"):
        if s in A[t]:
            lo,hi,src,note=A[t][s];o[t]={"v":k((lo+hi)/2),"lo":k(lo),"hi":k(hi),"src":"published","by":src["n"],"u":src["u"],"d":src["d"],"note":note}
        else:
            o[t]={"v":k(est),"lo":k(est*.6),"hi":k(est*1.65),"src":"estimated"}
    out[s]=o
D['comm']={"areas":out,"fx":FX,"fxd":"26 Nov 2026 (NFEM)","fit":[round(a,4),round(b,4),round(sd,2)],"src":[S1,S2,S3],
 "lagos":{"allMedian":17,"ikejaShopAvg":10.4,"lekkiShopAvg":8.0,"officeAvg":18}}
json.dump(D,open('sitedata8.json','w'),ensure_ascii=False,separators=(',',':'))
for s in ["ikoyi","victoria-island","lekki","ikeja","yaba","surulere","ikorodu","badagry","ajah","maryland"]:print(s,res[s],out[s]["shop"],out[s]["office"]["v"])
