#!/usr/bin/env python3
"""Pull long-term rentals for one city from RentCast into Deal Finder deal records.

Usage: python3 tools/rentcast_pull.py "<City>" <ST> <bedrooms> <max_rent> <existing_deals_dir> <out_dir> [count=12]

One run = one RentCast request. The API key is added by the cloud environment's network
proxy for api.rentcast.io; this script only sends the placeholder "proxy-injected".
Writes <out_dir>/<deal id>.json for each new rental (ids already in existing_deals_dir are skipped),
in the same shape as the deals loaded earlier (source "RentCast", status "Found").
Single-family homes are picked first, then townhouses, then anything else, cheapest first.
"""
import json, os, re, sys, time, urllib.parse, urllib.request

city, state, br, max_rent, existing_dir, out = sys.argv[1:7]
br, max_rent = int(br), float(max_rent)
count = int(sys.argv[7]) if len(sys.argv) > 7 else 12

q = urllib.parse.urlencode({"city": city, "state": state, "bedrooms": br, "status": "Active", "limit": 500})
req = urllib.request.Request("https://api.rentcast.io/v1/listings/rental/long-term?" + q,
                             headers={"X-Api-Key": "proxy-injected", "Accept": "application/json"})
with urllib.request.urlopen(req, timeout=60) as r:
    rows = json.load(r)
print(f"RentCast returned {len(rows)} active {br} BR rentals in {city}, {state}")

existing = {f[:-5] for f in os.listdir(existing_dir) if f.endswith(".json")} if os.path.isdir(existing_dir) else set()
slug = lambda s: "rc-" + re.sub(r"-+", "-", re.sub(r"[^A-Za-z0-9]+", "-", s)).strip("-")
rank = {"Single Family": 0, "Townhouse": 1}

picked = []
for x in sorted(rows, key=lambda x: (rank.get(x.get("propertyType"), 2), x.get("price") or 1e9)):
    rent = x.get("price") or 0
    addr = x.get("formattedAddress") or ""
    if not addr or not rent or rent > max_rent or int(x.get("bedrooms") or 0) != br:
        continue
    did = slug(addr)
    if did in existing or any(p["_id"] == did for p in picked):
        continue
    now = int(time.time() * 1000)
    furniture = {1: 8000, 2: 11000, 3: 14000, 4: 17000}.get(br, 14000)
    picked.append({"_id": did,
        "adr": 0, "amenities": "", "baths": str(x.get("bathrooms") or ""), "br": br, "checks": {},
        "cleanCost": 170, "cleanFee": 170, "createdAt": now, "updatedAt": now, "deposit": rent, "elig": {},
        "feePct": 15.5, "furniture": furniture, "insurance": 100, "internet": 50, "landlord": "",
        "lat": x.get("latitude") or "", "lng": x.get("longitude") or "", "link": "",
        "listedDate": (x.get("listedDate") or "")[:10], "market": f"{city}, {state}", "name": addr,
        "nextStep": f"Add {br} BR comps and confirm STR rules", "nights": 24, "notes": "", "nps": 3,
        "otherMonthly": 0, "otherStartup": 0, "photoId": "", "pool": "No",
        "propertyType": x.get("propertyType") or "", "rcId": x.get("id") or "", "rent": rent,
        "revMode": "comps", "slowNotes": "", "software": 0, "source": "RentCast",
        "sqft": x.get("squareFootage") or "", "status": "Found", "supplies": 15, "thoughts": "",
        "utilities": 500, "zip": x.get("zipCode") or ""})
    if len(picked) >= count:
        break

os.makedirs(out, exist_ok=True)
for p in picked:
    did = p.pop("_id")
    with open(os.path.join(out, did + ".json"), "w") as f:
        json.dump(p, f, indent=1)
    print(f"{did}: {p['name']} · ${p['rent']:,.0f}/mo · {p['propertyType']}")
print(f"{len(picked)} new rentals written to {out}")
