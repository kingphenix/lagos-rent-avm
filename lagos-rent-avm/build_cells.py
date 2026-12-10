"""
Build calibration cells from the NPC index figures (data/npc_lagos_index_2026-10.csv, copied from
the CC BY 4.0 Rent Index and House Price Index pages for each Lagos area, Oct 2026 release):
target median yearly rent and sale price for every locality x class (flat/house) x bedrooms (1-5).

Each cell records where its figure came from:
  index    - NPC published that exact figure
  derived  - locality figure scaled by the Lagos-wide bedroom ratio
  imputed  - no NPC rent figure for the locality; taken from its sale price x zone yield, or the zone median
"""
import json, numpy as np, pandas as pd
from npc_localities import LOCALITIES

_raw = pd.read_csv("data/npc_lagos_index_2026-10.csv")
RAW = {}
for _r in _raw.itertuples():
    RAW.setdefault(_r.slug, {})[_r.kind] = dict(median=_r.median, p25=_r.p25, p75=_r.p75, listings=int(_r.listings),
        all=None if pd.isna(_r.all) else _r.all,
        beds={b: {"v": getattr(_r, f"b{b}")} for b in range(1, 6) if not pd.isna(getattr(_r, f"b{b}"))})
# Relative rent by bedrooms used only to fill sizes NPC doesn't publish for an area. Based on NPC Lagos-wide
# medians (flats 3.6/9.3/18.1/49.5/85.9m, houses 3.5/8.0/10.2/17.5/39.6m) with the 4-5 bed flat figures
# tempered because they mix in luxury stock (assumption).
REL = {"flat": {1: 3.6, 2: 9.3, 3: 15.0, 4: 22.0, 5: 30.0}, "house": {1: 3.5, 2: 8.0, 3: 10.2, 4: 17.5, 5: 28.0}}
LAGOS = {  # NPC Lagos-wide medians, Oct 2026 (₦m)
    "rent": {"flat": {1: 3.6, 2: 9.3, 3: 18.1, 4: 49.5, 5: 85.9, "all": 9.8},
             "house": {1: 3.5, 2: 8.0, 3: 10.2, 4: 17.5, 5: 39.6, "all": 18.1}, "all": 13.1},
}

def page(loc, k):
    p = RAW.get(loc, {}).get(k) or {}
    return p or None

def build():
    rows = []
    for slug, (name, side, zone) in LOCALITIES.items():
        r, rh, s, sh = (page(slug, k) for k in ("rent", "rent_houses", "sale", "sale_houses"))
        rows.append(dict(slug=slug, name=name, side=side, zone=zone,
            rent_median=r and r["median"], rent_p25=r and r["p25"], rent_p75=r and r["p75"], rent_listings=(r or {}).get("listings") or 0,
            rent_flats_all=r and r.get("all"), rent_houses_all=rh and rh["median"], rent_houses_listings=(rh or {}).get("listings") or 0,
            sale_median=s and s["median"], sale_p25=s and s["p25"], sale_p75=s and s["p75"], sale_listings=(s or {}).get("listings") or 0,
            sale_flats_all=s and s.get("all"), sale_houses_all=sh and sh["median"],
            rent_beds_flat={int(b): v["v"] for b, v in ((r or {}).get("beds") or {}).items() if v.get("v")},
            rent_beds_house={int(b): v["v"] for b, v in ((rh or {}).get("beds") or {}).items() if v.get("v")},
            sale_beds_flat={int(b): v["v"] for b, v in ((s or {}).get("beds") or {}).items() if v.get("v")},
            sale_beds_house={int(b): v["v"] for b, v in ((sh or {}).get("beds") or {}).items() if v.get("v")}))
    L = pd.DataFrame(rows)
    both = L.dropna(subset=["rent_median", "sale_median"])
    zone_yield = (both.rent_median / both.sale_median).groupby(both.zone).median()
    lagos_yield = float((both.rent_median / both.sale_median).median())
    zone_rent = L.groupby("zone").rent_median.median()
    L["rent_source"] = np.where(L.rent_median.notna(), "index", "imputed")
    for i, x in L[L.rent_median.isna()].iterrows():
        y = zone_yield.get(x.zone, lagos_yield)
        if pd.notna(y) and pd.notna(x.sale_median):
            L.at[i, "rent_median"] = round(x.sale_median * y, 2); L.at[i, "rent_source"] = "imputed from sale price"
        else:
            L.at[i, "rent_median"] = float(zone_rent.get(x.zone, LAGOS["rent"]["all"])); L.at[i, "rent_source"] = "imputed from zone"
    cells = []
    for _, x in L.iterrows():
        for cls in ("flat", "house"):
            pub = x[f"rent_beds_{cls}"]
            cls_all = x[f"rent_{cls}s_all"] if pd.notna(x[f"rent_{cls}s_all"]) else None
            for b in range(1, 6):
                if pub.get(b): v, src = pub[b], "index"
                elif pub:  # scale from the nearest published size in the same area and class
                    nb = min(pub, key=lambda k: (abs(k - b), -k))
                    v, src = pub[nb] * REL[cls][b] / REL[cls][nb], "derived"
                elif cls_all: v, src = cls_all * REL[cls][b] / LAGOS["rent"][cls]["all"], "derived"
                else:
                    v = x.rent_median * REL[cls][b] / LAGOS["rent"]["all"]
                    src = "derived" if x.rent_source == "index" else "imputed"
                sv = x[f"sale_beds_{cls}"].get(b)
                cells.append(dict(slug=x.slug, cls=cls, beds=b, rent=round(float(v), 3), rent_src=src,
                                  sale=round(float(sv), 2) if sv else None))
    C = pd.DataFrame(cells)
    # gross yield per cell: NPC rent / NPC price where both are published for the cell, else the median
    # of such cells in the same locality and class, then zone and class, then Lagos and class
    C["zone"] = C.slug.map(lambda s: LOCALITIES[s][2])
    ok = C.sale.notna() & (C.rent_src == "index")
    C["yraw"] = np.where(ok, C.rent / C.sale, np.nan)
    by_loc = C[ok].groupby(["slug", "cls"]).yraw.median(); by_zone = C[ok].groupby(["zone", "cls"]).yraw.median()
    by_lag = C[ok].groupby("cls").yraw.median()
    ys, src = [], []
    for i in C.index:
        sl, cl, zn = C.at[i, "slug"], C.at[i, "cls"], C.at[i, "zone"]
        if ok[i]: v, s_ = C.at[i, "yraw"], "index"
        elif (sl, cl) in by_loc.index: v, s_ = by_loc[(sl, cl)], "area"
        elif (zn, cl) in by_zone.index: v, s_ = by_zone[(zn, cl)], "zone"
        else: v, s_ = by_lag[cl], "Lagos"
        ys.append(round(float(min(max(v, .02), .15)), 4)); src.append(s_)
    C["yield"], C["yield_src"] = ys, src
    C = C.drop(columns=["yraw", "zone"])
    # area-level yield for display: median of its cells' yields where NPC published both figures
    L["yield"] = L.slug.map(C[ok.values].groupby("slug")["yield"].median())
    return L, C, dict(zone_yield=zone_yield.round(4).to_dict(), lagos_yield=round(lagos_yield, 4))

if __name__ == "__main__":
    L, C, meta = build()
    L.to_json("data/npc_lagos_localities.json", orient="records", indent=1)
    C.to_csv("data/npc_lagos_cells.csv", index=False)
    json.dump(meta, open("data/npc_lagos_yields.json", "w"), indent=1)
    print(L[["name", "rent_median", "rent_source", "sale_median", "rent_listings"]].to_string())
    print(C.rent_src.value_counts().to_dict(), C.yield_src.value_counts().to_dict(), meta)
