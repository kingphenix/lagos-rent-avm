"""
Export a compact AVM (median + conformal 80% range) as JSON that a browser can run.
Usage: python export_model.py --data data/SYNTHETIC_lagos_rent_listings.csv --out site/avm_model.json
"""
import argparse, json
import numpy as np, pandas as pd, lightgbm as lgb
from avm import clean, NUM, CAT, to_lgb

P = dict(n_estimators=300, learning_rate=.07, num_leaves=31, min_child_samples=15, subsample=.8,
         subsample_freq=1, colsample_bytree=.8, reg_lambda=1.0, verbose=-1)

def fit(X, y, alpha=None, seed=0):
    p = dict(P, random_state=seed)
    if alpha: p.update(objective="quantile", alpha=alpha)
    return lgb.LGBMRegressor(**p).fit(X, y, categorical_feature=CAT)

def compact(model):
    """Each tree -> flat node list. Node: [feature, threshold|category list, left, right, default_left, nan_mode].
    Children >= 0 are node indexes; children < 0 are ~leaf index into the leaf list."""
    trees = []
    for t in model.booster_.dump_model()["tree_info"]:
        nodes, leaves = [], []
        def walk(n):
            if "leaf_value" in n:
                leaves.append(round(n["leaf_value"], 6)); return ~(len(leaves) - 1)
            i = len(nodes); nodes.append(None)
            thr = n["threshold"]
            thr = [int(c) for c in thr.split("||")] if n["decision_type"] == "==" else round(thr, 6)
            l, r = walk(n["left_child"]), walk(n["right_child"])
            nodes[i] = [n["split_feature"], thr, l, r, int(n["default_left"]), n["missing_type"]]
            return i
        root = walk(t["tree_structure"])
        trees.append({"n": nodes, "l": leaves, "r": root})
    return trees

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="data/SYNTHETIC_lagos_rent_listings.csv")
    ap.add_argument("--out", default="site/avm_model.json")
    a = ap.parse_args()
    d = clean(pd.read_csv(a.data))
    cats = {c: sorted(d[c].dropna().unique().tolist()) for c in CAT}
    X = to_lgb(d, cats)
    med = fit(X, d.log_rent)
    cal = d.sample(frac=.2, random_state=1); fitd = d.drop(cal.index)
    Xf, Xc = to_lgb(fitd, cats), to_lgb(cal, cats)
    ql, qh = fit(Xf, fitd.log_rent, .1), fit(Xf, fitd.log_rent, .9)
    s = np.maximum(ql.predict(Xc) - cal.log_rent, cal.log_rent - qh.predict(Xc))
    w = float(np.quantile(s, min(1, .8 * (1 + 1 / len(cal)))))
    # localities with their zone, so the page can fill the zone automatically
    zones = d.groupby("hood")["district"].agg(lambda s: s.mode()[0]).to_dict()
    sample = d.sample(25, random_state=5)
    out = dict(features=NUM + CAT, cats=cats, zones=zones, conformal_width=round(w, 5),
               models={"p50": compact(med), "p10": compact(ql), "p90": compact(qh)},
               check=dict(rows=sample[NUM + CAT].astype(object).where(sample[NUM + CAT].notna(), None).values.tolist(),
                          p50=med.predict(to_lgb(sample, cats)).round(6).tolist()))
    json.dump(out, open(a.out, "w"), separators=(",", ":"))
    from sklearn.model_selection import cross_val_score
    print("trees", len(out["models"]["p50"]), "bytes", len(json.dumps(out, separators=(",", ":"))), "conformal w", w)
