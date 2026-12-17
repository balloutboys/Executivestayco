# Executive Stay Co

Airbnb rental arbitrage tools for Executive Stay Co, and the company website.

## Website (`website/`)

The executivestayco.com site: home page, stays page and listing pages with booking requests.
It's static, so GitHub Pages publishes it for free (`.github/workflows/deploy-website.yml`,
which publishes only the `website/` folder). Listings live in `website/assets/js/listings.js`
and settings in `website/assets/js/config.js`. See [WEBSITE.md](WEBSITE.md) for going live,
switching the domain, turning on form emails and editing listings.

## Deal Finder (`deal-finder.html`)

Finds the most profitable long-term rentals to lease and run on Airbnb in the South Florida
territory (Port St. Lucie down to Miami), using the HPH 75/55 rule and the HPH Airbnb Profit
Calculator math.

- **75/55 rule:** a comp passes with 22+ nights booked in the next 30 days and 15+ in days 31–60.
- **Revenue:** average nightly rate of passing comps with the same bedrooms (and pool match)
  within 3 miles, undercut 5%, × 28 nights.
- **Ratings:** BANGER $5K+/mo, GREAT $3K+, DECENT $2K+, Small money $1K+, else Nope.
- **Territory ranking:** every open rental scored 0–100 on profit, break-even speed,
  occupancy cushion, 75/55 evidence, slow season and startup cost.
- Distance chart and Google Maps links for comps.

Live version: published as a claude.ai artifact (it uses the artifact's shared database,
file storage and Claude reading of screenshots, so this copy is the source, not a standalone app).

## Data sources

- **Now (free):** rentals and comps entered by hand, pasted, or read from screenshots.
  RentCast API Developer plan (free, 50 requests/month) for rental listings.
- **Later:** RentCast Foundation API plan ($74/mo, 1,000 requests) and AirDNA or BNBCalc
  for Airbnb comps.
