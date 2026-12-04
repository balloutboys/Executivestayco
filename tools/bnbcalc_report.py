#!/usr/bin/env python3
"""Run BNBCalc arbitrage reports for deals flagged needsReport in the Deal Finder.

Usage: python3 tools/bnbcalc_report.py <deals_dir> <comps_dir> <out_dir> [max_reports]
  deals_dir  folder of deal JSON files (ArtifactData query out_dir: .../deals/<id>.json)
  comps_dir  folder of existing comp JSON files (to skip comps already saved)
  out_dir    receives comps/bnb-<id>.json (new comps) and deals/<id>.json (deal updates)
The BNBCalc key is injected by the environment's network proxy; this script never holds it.
"""
import json, glob, os, sys, time, urllib.request, urllib.error

deals_dir, comps_dir, out = sys.argv[1:4]
cap = int(sys.argv[4]) if len(sys.argv) > 4 else 5
os.makedirs(out + "/comps", exist_ok=True); os.makedirs(out + "/deals", exist_ok=True)
now = int(time.time() * 1000); today = time.strftime("%Y-%m-%d")
seen = {os.path.basename(f)[4:-5] for f in glob.glob(comps_dir + "/bnb-*.json")}

def load(f):
    d = json.load(open(f)); d = d.get("data", d) if isinstance(d.get("data"), dict) else d
    d["_id"] = os.path.basename(f)[:-5]; return d

deals = [load(f) for f in glob.glob(deals_dir + "/*.json")]
todo = [d for d in deals if d.get("needsReport")]
todo.sort(key=lambda d: d.get("reportRequestedAt") or d.get("reviewedAt") or 0, reverse=True)
results = []
for d in todo[:cap]:
    city = (d.get("market") or "").split(",")[0].strip()
    body = {"monthlyRentUSD": d.get("rent"), "bedrooms": d.get("br") or 3,
            "bathrooms": float(d.get("baths") or 2), "accomodates": max(2, 2 * int(d.get("br") or 3)),
            "state": "Florida", "city": city, "country": "United States"}
    if d.get("lat") and d.get("lng"): body["lat"], body["lng"] = d["lat"], d["lng"]
    addr = d.get("name") or ""
    if city and city.lower() not in addr.lower(): addr += ", " + city + ", FL"
    if d.get("zip") and str(d["zip"]) not in addr: addr += " " + str(d["zip"])
    body["fullAddress"] = addr
    if d.get("zip"): body["postalCode"] = str(d["zip"])
    if d.get("sqft"): body["squareFeet"] = d["sqft"]
    if not body["monthlyRentUSD"]:
        json.dump({"needsReport": False, "reportError": "No rent entered", "reportAt": now, "updatedAt": now},
                  open(f"{out}/deals/{d['_id']}.json", "w")); results.append((d["_id"], "no rent")); continue
    req = urllib.request.Request("https://atlas.bnbcalc.com/v1/external/analysis/create/arb",
        data=json.dumps(body).encode(), method="POST",
        headers={"Content-Type": "application/json", "x-bnbcalc-api-key": "proxy-injected"})
    try:
        R = json.loads(urllib.request.urlopen(req, timeout=240).read())["data"]
    except urllib.error.HTTPError as e:
        msg = f"BNBCalc error {e.code}: {e.read()[:200].decode(errors='replace')}"
        json.dump({"needsReport": False, "reportError": msg, "reportAt": now, "updatedAt": now},
                  open(f"{out}/deals/{d['_id']}.json", "w")); results.append((d["_id"], msg)); continue
    dist = R.get("monthly_revenue_distribution") or []
    u = {"needsReport": False, "reportError": {"__delete__": True}, "reportAt": now, "updatedAt": now,
         "bnb": {"revenue": round(R["monthlyRevenueUSD"]), "occ": round(R["occupancyRatePercentage"], 1),
                 "adr": round(R["ratePerNightUSD"]), "url": R.get("url", ""),
                 "cashflowYear1": round(R.get("yearOneCashFlowUSD") or 0), "date": today}}
    if len(dist) == 12: u["season"] = [round(v * 1200) for v in dist]
    co = (R.get("location") or {}).get("coordinates")
    if co and not d.get("lat"): u["lng"], u["lat"] = co[0], co[1]
    json.dump(u, open(f"{out}/deals/{d['_id']}.json", "w"))
    n = 0
    for c in R.get("comparables") or []:
        lid = str(c["listing_id"])
        if lid in seen: continue
        seen.add(lid); n += 1
        doc = {"market": d.get("market"), "title": c.get("name") or "", "link": c.get("url") or "", "address": "",
               "br": c.get("bedrooms"), "baths": str(c.get("bathrooms") or ""), "dist": "",
               "adr": round(c.get("average_daily_rate_ltm") or 0), "rating": round(c.get("rating") or 0, 1),
               "reviews": c.get("visible_review_count") or c.get("reviews") or 0, "next30": "", "d3160": "",
               "recent": "", "lastReview": "", "offSeason": "",
               "pool": "Yes" if (c.get("amenities") or {}).get("pool") else "No",
               "lat": c.get("latitude"), "lng": c.get("longitude"),
               "occLtm": round(c.get("average_occupancy_rate_ltm") or 0, 1),
               "revLtm": round(c.get("annual_revenue_ltm") or 0), "airbnbId": lid,
               "dataDate": (c.get("last_scraped_at") or "")[:10], "source": "BNBCalc",
               "createdAt": now, "updatedAt": now}
        json.dump(doc, open(f"{out}/comps/bnb-{lid}.json", "w"))
    results.append((d["_id"], f"ok ${u['bnb']['revenue']}/mo, {u['bnb']['occ']}% occ, {n} new comps"))
print(json.dumps({"flagged": len(todo), "ran": len(results), "left": max(0, len(todo) - cap), "results": results}, indent=1))
