# Executive Stay Co website

The new executivestayco.com lives in the [`website/`](website/) folder. It's a plain static
site (HTML, CSS and a little JavaScript), so there's no WordPress and no plugins to update.
It's built for Cloudflare Pages: the domain's DNS is already on Cloudflare, and the free plan
covers a business site this size.

| Page | File |
| --- | --- |
| Home (hero, stays, about, for homeowners, how it works, contact) | `website/index.html` |
| Stay With Us (all listings, with date, guest, bedroom and type filters) | `website/stays.html` |
| Listing page (gallery, details, booking request) | `website/listing.html?id=…` |
| Settings: phone, email, form address | `website/assets/js/config.js` |
| **Listings** | `website/assets/js/listings.js` |

Links from the old WordPress site (`/accommodations/`, `/listing/chic-apartment/` and so on)
redirect to the new pages through `website/_redirects`, so old links and Google results keep
working.

---

## 1. Put the site on Cloudflare Pages

In the Cloudflare account that holds executivestayco.com:

1. **Workers & Pages** → **Create** → **Pages** → **Connect to Git**, and pick this repo.
2. Production branch: `main`. Build command: leave empty. Build output directory: `website`.
3. **Save and Deploy**, then check the site at the `.pages.dev` address it gives you.

Only the `website/` folder is published. Every later change on `main` goes live by itself.

## 2. Switch executivestayco.com to the new site

**First, save what you need from WordPress:** contact form messages, guest accounts and any
bookings in the Homey plugin. The new site has no logins and can't show old bookings.

1. Open the Pages project → **Custom domains** → **Set up a custom domain**.
2. Add `executivestayco.com`, and let Cloudflare replace the old `A` record (`74.208.100.61`).
3. Do the same for `www.executivestayco.com`.

Leave the `MX` and `TXT` records alone. They run your email. Leave `mail` alone too.

**To undo the switch:** remove the custom domain, then add back an `A` record for `@` pointing
to `74.208.100.61`, and a `CNAME` for `www` pointing to `executivestayco.com`. Keep the
WordPress hosting until you're happy with the new site.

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
npx wrangler pages dev .
```
