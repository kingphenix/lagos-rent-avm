# Lagos Rent AVM

An automated valuation model (AVM) for Lagos residential rents, and the website that runs it in the browser.

Live site: https://claude.ai/artifact/EWDGGseE5YsmEgJS8ep9nE

## Folder layout

```
lagos-rent-avm/
├─ avm.py                  Model training and cross-validation (AVM vs hedonic, comparables, area index)
├─ build_cells.py          Builds area × class × bedroom cells from the NPC index
├─ make_synthetic_data.py  Synthetic listings calibrated to the NPC cells
├─ export_model.py         Exports the trained model to site/dist/avm_model.json
├─ npc_localities.py       NPC locality helpers
├─ requirements.txt        Python dependencies
├─ RESULTS.md              Results and notes for each version
├─ data/                   NPC index, market, land price and macro data (CC BY 4.0 sources noted inside)
├─ outputs/                Cross-validation predictions and results.json
└─ site/
   ├─ src/                 Website source
   │  ├─ build.py          Assembles everything into site/dist/lagos-rent-avm.html
   │  ├─ body_v6.html      Page markup (base)
   │  ├─ app_v5.js         App logic (base)
   │  ├─ style_v2.css.part, extra_v3.css   Base styles
   │  ├─ sitedata8.json    Area, cell, market and land data embedded in the page
   │  ├─ mk/               Add-ons applied by build.py: reports, listings, macro, land prices,
   │  │                    modern layer, Lagoon & Brass theme (theme.css), motion, the Lagos map
   │  └─ geo/              Map data (lmap.json) and the script that builds it (mk.py)
   ├─ dist/                Built site: lagos-rent-avm.html + avm_model.json + sample reports
   └─ tests/               Playwright checks (screenshots, overflow, reports, map, switches)
```

## Run the model

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
python avm.py                   # trains, cross-validates, writes outputs/
```

## Build the website

```bash
cd site/src
python build.py                 # writes site/dist/lagos-rent-avm.html
```

`build.py` starts from the base files and applies each add-on in `mk/` with exact text replacements that assert they match once, so a failed patch stops the build with the text it could not find.

To view it locally, serve `site/dist/` (the page fetches `avm_model.json` beside it):

```bash
cd site/dist
python -m http.server 8000      # then open http://localhost:8000/lagos-rent-avm.html
```

Some features only work on the published artifact because they use its runtime: the live "Nigeria today" figures, shared listings and photos, and report downloads. Locally the page falls back to the embedded figures.

## Tests

The scripts in `site/tests/` use Playwright (`npm i playwright`). Run them from `site/dist`, for example `node ../tests/look.js`.

## Data notes

- Listings are synthetic, calibrated to the Nigeria Property Centre Rent Index and House Price Index (October 2026, CC BY 4.0). NPC terms do not allow automated copying of individual listings.
- Land prices are published figures where a 2026 survey exists; other areas are estimates from house prices.
- Commercial (shop and office) rents per sqm: published 2026 figures for Victoria Island, Ikoyi, Lekki and Ikeja (sources in data/lagos_commercial_rents_2026-12.json); other areas are estimates from residential rents.
- Map positions come from OpenStreetMap (ODbL); about 20 were placed by hand and are approximate.
