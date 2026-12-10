"""
SYNTHETIC LISTINGS. Not real listings.

v3: covers all 48 Lagos localities that the Nigeria Property Centre index tracks. Every
locality x class (flat/house) x bedroom cell is calibrated so its median rent equals the
NPC Rent Index figure, Oct 2026 (CC BY 4.0), or a derived/imputed figure where NPC has
none (see build_cells.py). The listing mix follows NPC listing counts.
Amenity premiums, type multipliers and noise are still our assumptions.

Messy, listing-site-style rows (price strings, free text, missing sizes, duplicates)
exercise the cleaning step. Replace with real listings before trusting results.
"""
import argparse, numpy as np, pandas as pd
from build_cells import build

FLAT_TYPES = {"Flat": 1.0, "Mini Flat": .85, "Self Contain": .5}           # assumption
HOUSE_TYPES = {"Bungalow": .8, "Terraced Duplex": 1.0, "Semi-detached Duplex": 1.15, "Detached Duplex": 1.4}
FLAT_BEDS = [.15, .33, .37, .12, .03]; HOUSE_BEDS = [.03, .12, .30, .38, .17]  # assumption (1..5 beds)

def gen(n, seed=7):
    rng = np.random.default_rng(seed)
    L, C, _ = build()
    T = {(r.slug, r.cls, r.beds): r.rent for r in C.itertuples()}
    w = L.rent_listings.clip(lower=15).astype(float).values
    house_share = (L.rent_houses_listings / L.rent_listings.replace(0, np.nan)).fillna(.35).clip(.1, .7).values
    rows = []
    for _ in range(n):
        i = rng.choice(len(L), p=w / w.sum()); x = L.iloc[i]
        cls = "house" if rng.random() < house_share[i] else "flat"
        beds = int(rng.choice([1, 2, 3, 4, 5], p=FLAT_BEDS if cls == "flat" else HOUSE_BEDS))
        if cls == "flat":
            ptype = rng.choice(list(FLAT_TYPES), p=[.6, .25, .15]) if beds == 1 else "Flat"
            tf = FLAT_TYPES[ptype]
        else:
            ptype = rng.choice(list(HOUSE_TYPES), p=[.25, .35, .2, .2] if beds <= 3 else [.08, .37, .27, .28])
            tf = HOUSE_TYPES[ptype]
        if beds == 6: beds = 5
        baths = 1 if ptype == "Self Contain" else beds + int(rng.choice([0, 1]))
        base_size = 28 + 38 * beds
        size = max(18, rng.normal(base_size, 12) * (1.25 if cls == "house" else 1) * (.6 if ptype == "Self Contain" else 1))
        posh = x.rent_median / 12
        serviced = rng.random() < min(.85, .12 + .35 * posh)
        estate = rng.random() < min(.9, .3 + .3 * posh)
        power = rng.choice(["24hr estate power", "generator", "inverter/solar", "public supply only"],
                           p=([.4, .3, .15, .15] if posh > .6 else [.12, .35, .13, .40]))
        prepaid = rng.random() < .55; pool = serviced and rng.random() < .35; gym = serviced and rng.random() < .3
        fitted = rng.random() < .55; furnished = rng.random() < .08; new = rng.random() < .3
        bq = cls == "house" and rng.random() < .55
        security = rng.random() < .4; parking = rng.random() < .5
        r = tf * (size / (base_size * (1.25 if cls == "house" else 1))) ** .35
        r *= 1 + {"24hr estate power": .18, "generator": .06, "inverter/solar": .09, "public supply only": 0}[power] * (1.5 if x.side == "Island" else 1)
        r *= 1 + (.22 if serviced else 0) * (1.4 if posh > 1 else 1) + (.06 if prepaid else 0)
        r *= (1.08 if estate else 1) * (1.10 if pool else 1) * (1.04 if gym else 1) * (1.05 if fitted else 1)
        r *= (1.35 if furnished else 1) * (1.12 if new else 1) * (1.06 if bq else 1)
        r *= np.exp(rng.normal(0, .18))
        amen = [a for a, f in [("serviced", serviced), ("in a gated estate", estate), ("swimming pool", pool), ("gym", gym),
                ("fitted kitchen", fitted), ("fully furnished", furnished), ("newly built", new), ("with BQ", bq),
                ("prepaid meter", prepaid), ("24/7 security", security), ("ample parking", parking)] if f]
        ptxt = {"24hr estate power": "24 hours power supply", "generator": "standby generator",
                "inverter/solar": "inverter and solar backup", "public supply only": ""}[power]
        desc = ", ".join(rng.permutation(amen + ([ptxt] if ptxt else [])))
        rows.append(dict(title=f"{beds} Bedroom {ptype}", location=f"{x['name']}, {x.zone}, Lagos",
                         bedrooms=beds, bathrooms=baths, toilets=baths + 1,
                         size_sqm=round(size) if rng.random() < .4 else np.nan,
                         description=f"{beds} bedroom {ptype.lower()} {desc}".strip(),
                         _cell=(x.slug, cls, beds), _r=r))
    df = pd.DataFrame(rows)
    # calibrate: each cell's median rent equals its NPC target
    key = df._cell.astype(str)
    med = df.groupby(key)._r.transform("median")
    df["_rent"] = (df._r / med * df._cell.map(T) * 1e6).round(-4)
    def fmt(v, f):
        if f < .7: return f"₦ {v:,.0f} per annum"
        if f < .85: return f"N{v/1e6:g}m/year"
        return f"₦{v/12:,.0f} per month"
    df["price"] = [fmt(v, f) for v, f in zip(df._rent, rng.random(len(df)))]
    df = df.drop(columns=["_cell", "_r", "_rent"])
    df = pd.concat([df, df.sample(frac=.04, random_state=seed)])
    junk = df.sample(5, random_state=1).copy(); junk["price"] = "Price on request"
    return pd.concat([df, junk]).sample(frac=1, random_state=seed).reset_index(drop=True)

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--n", type=int, default=20000)
    ap.add_argument("--out", default="data/SYNTHETIC_lagos_rent_listings.csv")
    a = ap.parse_args(); d = gen(a.n); d.to_csv(a.out, index=False); print(d.shape, a.out)
