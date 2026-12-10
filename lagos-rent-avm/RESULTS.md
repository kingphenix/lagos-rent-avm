# Lagos rent AVM: results (v3, all 48 Lagos areas)

> **Warning: the training listings are SYNTHETIC.** NPC's terms of use ban automated copying of individual listings.
> Version 3 calibrates 19,988 synthetic listings to the **NPC Rent Index and House Price Index, Oct 2026** (CC BY 4.0)
> for all 48 Lagos areas NPC tracks: 480 cells (area × flat/house × 1–5 beds).
> 114 cells are NPC-published figures, 176 are derived from the area's own figures, and 190 are imputed for the 19 areas with no NPC rent figure.
> Amenity premiums, type multipliers and noise are our assumptions.

## Data
* `data/npc_lagos_index_2026-10.csv`: NPC median rent and price, typical range, listings and bedroom breakdown, for flats and houses, for every Lagos area (source pages: nigeriapropertycentre.com/market-trends/average-prices/…/lagos/<area>).
* `build_cells.py` → `data/npc_lagos_cells.csv` (rent, price and gross yield per cell, each with its source) and `data/npc_lagos_localities.json`.
* Areas without an NPC rent figure get one from their sale price × zone yield, or from the zone median. They're tagged "imputed" everywhere.

## Accuracy (5-fold cross-validation)
| Method | MAE | MAPE | Median APE | R² | Within 20% | Island MAPE | Mainland MAPE |
|---|---|---|---|---|---|---|---|
| Area index (desk) | 4.52m | 24.5% | 19.2% | 0.84 | 51.8% | 24.9% | 22.0% |
| Comparables | 3.98m | 21.9% | 16.8% | 0.87 | 57.6% | 20.7% | 28.4% |
| Hedonic | 3.66m | 20.7% | 16.7% | 0.89 | 58.1% | 19.6% | 26.4% |
| AVM (LightGBM) | 3.00m | 15.8% | 13.0% | 0.92 | 70.2% | 15.3% | 18.7% |

* The **area index (desk)** method now uses the NPC median for the same area, class and bedroom count. That's a fairer stand-in for a desk valuer than the v2 area-wide median.
* The AVM's 80% range covered 80.2% of listings.
* Comparables are weakest on the Mainland, where areas are thin.

## Valuation purposes (site)
| Purpose | Basis of value | Method |
|---|---|---|
| Rent | Market rent | AVM estimate with 80% range |
| Sale / purchase | Market value | Market rent ÷ gross yield for the same area, class and bedrooms (NPC rent ÷ NPC price, with area, zone and Lagos fallbacks) |
| Mortgage | Market value and forced-sale value | FSV = 70% of MV by default (assumption); indicative loan = LTV × FSV |
| Insurance | Reinstatement cost | Floor area × build cost/sqm (₦450k / 650k / 950k by specification: assumptions) + 12.5% fees + 5% debris; land excluded |
| Investment | Investment value | Gross and net yield on market value or asking price, after outgoings and voids |

A formal valuation for lending, insurance or court needs an ESVARBON-registered valuer.

## Run
```
pip install -r requirements.txt
python build_cells.py && python make_synthetic_data.py --n 20000
python avm.py && python export_model.py      # writes outputs/ and site/avm_model.json
```
The site is `site/lagos-rent-avm.html` plus `site/avm_model.json`.

## Location and market analysis (added 27 Nov 2026)

The site now has a **Location** page for every area and named place, and a **Market** page for Lagos.
They use NPC Market Data only (CC BY 4.0), saved in `data/npc_lagos_market_2026-11.json`:
- Demand vs Supply, 28 Oct to 26 Nov 2026: searches per listing, the pressure index, searches that found nothing, budgets vs asking, enquiries, the bedroom mismatch, and furnished and serviced homes.
- Rent Index and House Price Index: month-on-month changes, Oct 2026.
- Diaspora Demand Index, Affordability Gap and Time to Let and Sell, all Q3 2026.

Places within an area (e.g. Banana Island) show their parent area's figures, because NPC publishes none for them.
The written "reading" on each Location page is produced by simple rules (e.g. a pressure index under 90 means stock outruns searches). It is not a valuer's opinion.

## Land prices and Banana Island premium (2 Dec 2026)
- Every area now shows land price per sqm and per 600 sqm plot (Areas table, with a Land sort; area detail; Location page; valuation reports).
- Published figures: Ikoyi ₦2.45m/sqm and Victoria Island ₦2.10m (Lagos Realty 2026, via Africa Housing News); places such as Banana Island ₦3.2m, Old Ikoyi ₦1.8m, Lekki Phase 1 ₦1.5m, Ikate ₦0.955m and VGC ₦0.35m, plus a few mainland areas (Nigeria Housing Market, Jan 2026).
- All other areas are estimates: log(land ₦m/sqm) = −7.87 + 1.21·log(NPC median house price), fit on 6 published areas, shown with a ×0.6 to ×1.65 range and an "est." tag. NPC publishes no land index.
- Banana Island now defaults to +25% over Ikoyi in valuations (Mushrooms Ikoyi renting guide, 30 Nov 2026), shown with its source. Other places default to 0%.
- Data: data/lagos_land_prices_2026-12.json

## 7 Dec 2026: commercial rents
Shop and office rent per sqm a year for every area (site/src/geo/comm.py, data/lagos_commercial_rents_2026-12.json). Published anchors: Ownkey (Jun 2026) for Victoria Island, Lekki and Ikeja; Fortren via Nigeria Housing Market (Dec 2026) for Ikoyi Grade A+ offices. Other areas: log-log fit of office rent on residential rent (b = 0.572), range ×0.6 to ×1.65. Dollars converted at ₦1,387.89. Valuation page has a Commercial purpose (shop or office, side street / plaza / main road ×0.7 / 1.0 / 1.3).
