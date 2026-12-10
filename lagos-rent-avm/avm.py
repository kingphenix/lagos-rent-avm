"""
Lagos residential rent AVM: cleaning -> features -> models -> benchmark.

Input: a CSV of rent listings with columns (names configurable in COLS):
  title, location ("Hood, District, Lagos"), bedrooms, bathrooms, toilets,
  size_sqm (optional, may be blank), description (free text), price (string or number)

Models compared on the same held-out listings:
  1. Comparables (valuer-style sales-comparison approach): median rent of the most
     similar recent listings, same neighbourhood + type + bedrooms, widening the
     search when there are too few comparables.
  2. Hedonic regression: ridge regression on log rent with neighbourhood fixed effects.
  3. Area index (desk valuation): published NPC Rent Index median for the locality,
     scaled by the NPC Lagos bedroom ratio. Uses no listing data at all.
  4. AVM: LightGBM gradient boosting on log rent, plus 10%/90% quantile models
     that give each estimate a confidence range.

Usage: python avm.py --data data/your_listings.csv --out outputs
"""
import argparse, json, re, warnings
warnings.filterwarnings("ignore", message="This pattern")
import numpy as np, pandas as pd
import lightgbm as lgb
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import KFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer

# ---------------------------------------------------------------- cleaning
def parse_price(s):
    """'₦ 3,500,000 per annum' | 'N3.5m/year' | '₦290,000 per month' -> annual NGN."""
    if pd.isna(s): return np.nan
    if isinstance(s, (int, float)): return float(s)
    t = str(s).lower().replace(",", "").replace("₦", "").replace("ngn", "")
    m = re.search(r"(\d+(?:\.\d+)?)\s*(m|million|k)?", t.replace("n", " ", 1) if t.startswith("n") else t)
    if not m: return np.nan
    v = float(m.group(1)) * {"m": 1e6, "million": 1e6, "k": 1e3, None: 1}[m.group(2)]
    if re.search(r"per\s*month|/\s*month|monthly|p\.?m\b", t): v *= 12
    if re.search(r"per\s*(day|night)|sqm", t): return np.nan  # short-let / per-sqm: out of scope
    return v

TYPE_PATTERNS = [("Detached Duplex", r"(?<!semi-)(?<!semi )detached duplex"),
                 ("Semi-detached Duplex", r"semi[- ]?detached"), ("Terraced Duplex", r"terrace"),
                 ("Bungalow", r"bungalow"), ("Self Contain", r"self[- ]?contain"), ("Mini Flat", r"mini[- ]?flat"),
                 ("Flat", r"flat|apartment")]

AMENITY_PATTERNS = {
    "serviced": r"\bserviced\b", "estate": r"estate|gated",
    "power_24h": r"24\s*(hours?|hrs?|/7)\s*(power|light|electricity)|constant (power|light)",
    "generator": r"generator|\bgen\b", "inverter_solar": r"inverter|solar",
    "prepaid_meter": r"prepaid", "pool": r"pool", "gym": r"\bgym",
    "fitted_kitchen": r"fitted kitchen", "furnished": r"(?<!un)furnished",
    "new_build": r"newly built|brand new|new build", "bq": r"\bbq\b|boys? quarters?",
    "security": r"security|cctv", "parking": r"parking|car park",
}

def clean(df):
    d = df.copy()
    n0 = len(d)
    d["rent"] = d["price"].map(parse_price)
    d = d.drop_duplicates(subset=["title", "location", "description", "rent"])
    d = d[d["rent"].between(1.5e5, 5e8)]  # drop junk / sale prices mislabeled as rent
    loc = d["location"].str.split(",").apply(lambda p: [x.strip() for x in p])
    d["hood"] = loc.str[0]
    d["district"] = loc.apply(lambda p: p[1] if len(p) > 2 else p[0])
    text = (d["title"].fillna("") + " " + d["description"].fillna("")).str.lower()
    d["ptype"] = "Other"
    for name, pat in reversed(TYPE_PATTERNS):  # most specific last wins
        d.loc[text.str.contains(pat, regex=True), "ptype"] = name
    for k, pat in AMENITY_PATTERNS.items():
        d[k] = text.str.contains(pat, regex=True).astype(int).values
    # one power-supply category, best source wins
    d["power"] = np.select([d.power_24h == 1, d.inverter_solar == 1, d.generator == 1],
                           ["24h", "inverter_solar", "generator"], "public_only")
    for c in ["bedrooms", "bathrooms", "toilets", "size_sqm"]:
        d[c] = pd.to_numeric(d.get(c), errors="coerce")
    d = d[d.bedrooms.between(0, 10) | d.bedrooms.isna()]
    d["log_rent"] = np.log(d["rent"])
    # remove extreme price outliers within neighbourhood x type (likely typos)
    g = d.groupby(["hood", "ptype"])["log_rent"]
    z = (d.log_rent - g.transform("median")) / (g.transform(lambda s: (s.quantile(.75) - s.quantile(.25)) or 1))
    d = d[(z.abs() < 4) | z.isna()]
    print(f"cleaning: {n0} raw rows -> {len(d)} usable listings")
    return d.reset_index(drop=True)

AMEN = [k for k in AMENITY_PATTERNS if k not in ("power_24h", "generator", "inverter_solar")]
NUM = ["bedrooms", "bathrooms", "toilets", "size_sqm"] + AMEN
CAT = ["hood", "district", "ptype", "power"]

# ---------------------------------------------------------------- models
def comparables_predict(train, test, k=5, min_comps=3):
    """Valuer-style comparison: median of the k most similar comparables.
    Search widens: hood+type+beds -> hood+type -> district+type+beds -> district -> all.
    When fewer bedrooms match, adjust by a rent-per-bedroom ratio from the comps."""
    tiers = [["hood", "ptype", "bedrooms"], ["hood", "ptype"], ["district", "ptype", "bedrooms"],
             ["district", "ptype"], ["ptype", "bedrooms"]]
    groups = [train.groupby(t) for t in tiers]
    out, used = [], []
    for _, r in test.iterrows():
        pred = None
        for t, g in zip(tiers, groups):
            key = tuple(r[c] for c in t)
            if key not in g.groups: continue
            c = train.loc[g.groups[key]]
            if len(c) < min_comps: continue
            # closest comps: same amenities count/power and size if known
            sim = (c["power"] != r["power"]).astype(int) + (c["serviced"] != r["serviced"]) \
                + (c["bedrooms"] - r["bedrooms"]).abs()
            c = c.assign(sim=sim).nsmallest(k, "sim")
            rent = c["rent"].values
            if "bedrooms" not in t and r["bedrooms"] > 0:  # simple bedroom adjustment
                rent = rent * (r["bedrooms"] / c["bedrooms"].clip(lower=1).values) ** .6
            pred = np.median(rent); used.append(" + ".join(t)); break
        if pred is None: pred = train["rent"].median(); used.append("city median")
        out.append(pred)
    return np.array(out), pd.Series(used).value_counts(normalize=True).round(3).to_dict()

HOUSE_TYPES = ("Bungalow", "Terraced Duplex", "Semi-detached Duplex", "Detached Duplex")

def area_index_predict(test, cells, names):
    """Desk-valuer estimate from published statistics only: the NPC median for the same
    locality, class (flat or house) and bedroom count. No listing-level information."""
    T = {(r.slug, r.cls, r.beds): r.rent for r in cells.itertuples()}
    slug = test.hood.map(names)
    cls = np.where(test.ptype.isin(HOUSE_TYPES), "house", "flat")
    b = test.bedrooms.clip(1, 5).fillna(2).round().astype(int)
    return np.array([T.get((s, c, k), 13.1) for s, c, k in zip(slug, cls, b)]) * 1e6

def hedonic_model():
    pre = ColumnTransformer([
        ("num", make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), NUM),
        ("cat", OneHotEncoder(handle_unknown="ignore", min_frequency=5), CAT)])
    return make_pipeline(pre, RidgeCV(alphas=np.logspace(-2, 3, 20)))

def lgb_fit(X, y, alpha=None, seed=0):
    p = dict(n_estimators=900, learning_rate=.03, num_leaves=31, min_child_samples=15,
             subsample=.8, subsample_freq=1, colsample_bytree=.8, reg_lambda=1.0,
             random_state=seed, verbose=-1)
    if alpha: p.update(objective="quantile", alpha=alpha)
    return lgb.LGBMRegressor(**p).fit(X, y, categorical_feature=CAT)

def to_lgb(df, cats=None):
    X = df[NUM + CAT].copy()
    for c in CAT:
        X[c] = pd.Categorical(X[c], categories=cats[c] if cats else sorted(X[c].dropna().unique()))
    return X

# ---------------------------------------------------------------- metrics
def metrics(y, p):
    e = np.abs(p - y) / y
    return dict(MAE_NGN=float(np.mean(np.abs(p - y))), MedAE_NGN=float(np.median(np.abs(p - y))),
                MAPE_pct=float(100 * e.mean()), MdAPE_pct=float(100 * np.median(e)),
                R2_log=float(1 - np.sum((np.log(y) - np.log(p))**2) / np.sum((np.log(y) - np.log(y).mean())**2)),
                R2=float(1 - np.sum((y - p)**2) / np.sum((y - y.mean())**2)),
                within_10pct=float(100 * (e <= .10).mean()), within_20pct=float(100 * (e <= .20).mean()))

ISLAND = ["Ikoyi", "Victoria Island", "Lekki", "Ajah", "Banana", "Oniru", "Eko Atlantic", "Ibeju", "Lagos Island", "Epe"]

def run(data, out, folds=5, seed=42, cells="data/npc_lagos_cells.csv", locs="data/npc_lagos_localities.json"):
    import os
    d = clean(pd.read_csv(data))
    d["side"] = np.where(d["location"].str.contains("|".join(ISLAND)), "Island", "Mainland")
    models = ["Area index (desk)", "Comparables", "Hedonic", "AVM (LightGBM)"]
    preds = {m: np.zeros(len(d)) for m in models}
    if os.path.exists(cells) and os.path.exists(locs):
        L = pd.read_json(locs)
        preds["Area index (desk)"] = area_index_predict(d, pd.read_csv(cells), dict(zip(L.name, L.slug)))
    else:
        del preds["Area index (desk)"]
    lo, hi = np.zeros(len(d)), np.zeros(len(d)); tiers = []
    cats = {c: sorted(d[c].dropna().unique()) for c in CAT}
    for f, (tr, te) in enumerate(KFold(folds, shuffle=True, random_state=seed).split(d)):
        a, b = d.iloc[tr], d.iloc[te]
        preds["Comparables"][te], t = comparables_predict(a, b); tiers.append(t)
        preds["Hedonic"][te] = np.exp(hedonic_model().fit(a[NUM + CAT], a.log_rent).predict(b[NUM + CAT]))
        Xa, Xb = to_lgb(a, cats), to_lgb(b, cats)
        preds["AVM (LightGBM)"][te] = np.exp(lgb_fit(Xa, a.log_rent, seed=f).predict(Xb))
        # conformalised quantile regression: fit p10/p90 on 80% of the training fold,
        # widen by the calibration error on the other 20% so ~80% of rents fall inside
        cal = a.sample(frac=.2, random_state=f); fit = a.drop(cal.index)
        Xf, Xc = to_lgb(fit, cats), to_lgb(cal, cats)
        ql, qh = lgb_fit(Xf, fit.log_rent, .1, f), lgb_fit(Xf, fit.log_rent, .9, f)
        s = np.maximum(ql.predict(Xc) - cal.log_rent, cal.log_rent - qh.predict(Xc))
        w = np.quantile(s, min(1, .8 * (1 + 1 / len(cal))))
        lo[te], hi[te] = np.exp(ql.predict(Xb) - w), np.exp(qh.predict(Xb) + w)
        print(f"fold {f+1}/{folds} done")
    y = d.rent.values
    res = {m: metrics(y, p) for m, p in preds.items()}
    seg = {s: {m: metrics(y[d.side == s], p[d.side == s]) for m, p in preds.items()} for s in ["Island", "Mainland"]}
    cover = float(100 * ((y >= lo) & (y <= hi)).mean())
    # feature importance from a full-data fit
    full = lgb_fit(to_lgb(d, cats), d.log_rent)
    imp = pd.Series(full.booster_.feature_importance("gain"), index=NUM + CAT)
    imp = (100 * imp / imp.sum()).sort_values(ascending=False).round(1)
    # amenity premiums from the hedonic model's log coefficients
    hm = hedonic_model().fit(d[NUM + CAT], d.log_rent)
    names = hm[0].get_feature_names_out(); coefs = hm[-1].coef_
    sc = hm[0].named_transformers_["num"][-1].scale_
    prem = {}
    for k in AMEN:
        i = list(names).index(f"num__{k}")
        prem[k] = round(100 * (np.exp(coefs[i] / sc[i]) - 1), 1)
    for p in ["24h", "inverter_solar", "generator"]:
        n = f"cat__power_{p}"; base = "cat__power_public_only"
        if n in names and base in names:
            prem[f"power_{p}_vs_public"] = round(100 * (np.exp(coefs[list(names).index(n)] - coefs[list(names).index(base)]) - 1), 1)
    pd.DataFrame({"rent": y, **{m: p for m, p in preds.items()}, "avm_p10": lo, "avm_p90": hi,
                  "hood": d.hood, "ptype": d.ptype, "bedrooms": d.bedrooms, "side": d.side}
                 ).to_csv(f"{out}/cv_predictions.csv", index=False)
    report = dict(n_listings=len(d), folds=folds, overall=res, by_side=seg,
                  avm_80pct_interval_coverage=cover, comparable_search_tiers_fold1=tiers[0],
                  lgb_feature_importance_gain_pct=imp.to_dict(), hedonic_premiums_pct=prem)
    json.dump(report, open(f"{out}/results.json", "w"), indent=2)
    tbl = pd.DataFrame(res).T[["MAE_NGN", "MAPE_pct", "MdAPE_pct", "R2", "R2_log", "within_10pct", "within_20pct"]]
    print(tbl.round(3).to_string()); print("AVM 80% interval coverage:", round(cover, 1))
    return report, d, preds

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="data/SYNTHETIC_lagos_rent_listings.csv")
    ap.add_argument("--out", default="outputs"); ap.add_argument("--folds", type=int, default=5)
    a = ap.parse_args(); run(a.data, a.out, a.folds)
