# Executive Stay Co website

The new executivestayco.com lives in the [`website/`](website/) folder. It's a plain static
site (HTML, CSS and a little JavaScript), so there's no WordPress, no plugins and no monthly
hosting bill. GitHub Pages hosts it for free.

| Page | File |
| --- | --- |
| Home (hero, stays, about, for homeowners, how it works, contact) | `website/index.html` |
| Stay With Us (all listings, with date, guest, bedroom and type filters) | `website/stays.html` |
| Listing page (gallery, details, booking request) | `website/listing.html?id=…` |
| Settings: phone, email, form address | `website/assets/js/config.js` |
| **Listings** | `website/assets/js/listings.js` |

Links from the old WordPress site (`/accommodations/`, `/listing/chic-apartment/`,
`/listing/modern-studio-stay-in-honolulu-oahu/`) redirect to the new pages, so old links and
Google results keep working.

---

## 1. Put the site live on GitHub Pages

1. Merge the branch with the website into `main`.
2. On GitHub, open the repo → **Settings** → **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab. The **Deploy website** run starts on every change to `website/`.
   You can also start it by hand with **Run workflow**.
5. When it goes green, the site is at `https://balloutboys.github.io/executivestayco/`. Check it
   before you move the domain.

## 2. Switch executivestayco.com to the new site

Your domain currently points at `74.208.100.61`, an IONOS server (where the WordPress site
runs). If you bought the domain somewhere else, the steps are the same in that company's DNS
settings.

**On GitHub first:**

1. **Settings** → **Pages** → **Custom domain**: type `executivestayco.com` and press **Save**.

**Then at IONOS** (Domains & SSL → executivestayco.com → **DNS**):

| Type | Host name | Points to |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `balloutboys.github.io` |

- Delete the old `A @ → 74.208.100.61` record, and any `AAAA` record on `@`.
- If IONOS says the domain is connected to your webspace/WordPress, change it to custom DNS
  (sometimes called "Use your own DNS records" or disconnect it from the webspace).
- **Leave MX and TXT records alone.** They run your email.

**Finish on GitHub:**

1. Wait for the DNS check on the Pages settings screen to pass. That's usually under an hour,
   and can take up to 24 hours.
2. Tick **Enforce HTTPS** once it's available.
3. Recommended: verify the domain (your GitHub profile → **Settings** → **Pages** →
   **Add a domain**, then add the TXT record it gives you at IONOS). That way nobody else can
   claim your domain on GitHub.

**Before you cancel WordPress hosting:** check the new site works at executivestayco.com and
save anything you need from WordPress (messages from the old contact form, any guest
accounts or bookings in the Homey plugin). The new site doesn't have logins.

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
- **The two sample listings** are marked `sample: true`, so they show a small "Sample listing"
  tag and a note telling guests you'll match them with a current stay. Set it to `false`, or
  delete those blocks once your real homes are up.
- Booking requests don't take payment. You confirm availability and send the guest a payment
  link yourself.

## 5. Preview on your computer

Open `website/index.html` in a browser, or run this from the `website` folder and visit
<http://localhost:8000>:

```
python3 -m http.server 8000
```
