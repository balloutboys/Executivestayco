# Executive Stay Co website

The new executivestayco.com lives in the [`website/`](website/) folder. It's a plain static
site (HTML, CSS and a little JavaScript), so there's no WordPress and no plugins to update.
It's hosted on Vercel, and the domain's DNS is on Cloudflare.

| Page | File |
| --- | --- |
| Home (hero, stays, about, for homeowners, how it works, contact) | `website/index.html` |
| Stay With Us (all listings, with date, guest, bedroom and type filters) | `website/stays.html` |
| Listing page (gallery, details, booking request) | `website/listing.html?id=…` |
| Settings: phone, email, form address | `website/assets/js/config.js` |
| **Listings** | `website/assets/js/listings.js` |

Links from the old WordPress site (`/accommodations/`, `/listing/chic-apartment/` and so on)
redirect to the new pages through `website/vercel.json`, so old links and Google results keep
working.

---

## 1. Hosting on Vercel

The Vercel project `executivestayco` publishes only the `website/` folder. Every change on
`main` goes live by itself. This is a business site, so the Vercel team needs a paid plan: the
Hobby plan is for personal, non-commercial use.

## 2. Switch executivestayco.com to the new site

`executivestayco.com` and `www.executivestayco.com` are set under the Vercel project's
**Settings** → **Domains**. In Cloudflare, open executivestayco.com → **DNS** → **Records**:

1. Edit the `A` record for `executivestayco.com` (`@`): change `74.208.100.61` to
   `216.198.79.1`, and set the proxy to **DNS only** (grey cloud).
2. Leave the `www` `CNAME` pointing to `executivestayco.com`, also **DNS only**.

Leave the `MX`, `TXT` and `mail` records alone. They run your email.

**To undo the switch:** set that `A` record back to `74.208.100.61`. Keep the WordPress hosting
until you're happy with the new site.

## 3. Turn on the contact and booking forms

The forms already work without any setup. When someone submits one, it gives them a
ready-to-send text message addressed to (470) 740-9163. To get submissions by email instead:

1. Create a free account at [formspree.io](https://formspree.io) and add a new form.
2. Copy its address. It looks like `https://formspree.io/f/abcdwxyz`.
3. Paste it into `formEndpoint` in `website/assets/js/config.js` and commit.

Every message then lands in your inbox, with the guest's dates, guest count and estimated
total for booking requests. If you also put an email address in `email` there, it shows on the
site.

## 4. Add, change or remove listings

Everything about a stay is in `website/assets/js/listings.js`: title, city, price, beds,
amenities, rules and photos.

- **Add a real listing:** copy one of the blocks, give it a new `id`, and upload its photos
  to `website/assets/img/listings/`. The first photo is the cover. Landscape photos about
  1500–2000 px wide work best. JPG or WebP are both fine.
- `city` is empty on the samples, which hides the location. Fill it in for real homes.
- **The two sample listings** are marked `sample: true`, so they show a small "Sample listing"
  tag and a note telling guests to send dates so you can say what's available. Set it to `false`, or
  delete those blocks once your real homes are up.
- Booking requests don't take payment. You confirm availability and send the guest a payment
  link yourself.

## 5. Preview on your computer

From the `website` folder, run this and open <http://localhost:8788>:

```
python3 -m http.server 8788
```
