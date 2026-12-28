/* Executive Stay Co — site behaviour. Settings live in config.js, stays in listings.js. */
(function () {
  "use strict";

  var SITE = window.SITE || {};
  var LISTINGS = window.LISTINGS || [];

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function icon(name, cls) { return '<svg class="icon' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>'; }
  function money(n) { return "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 }); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN;
  }
  function addDays(iso, n) {
    var t = parseISO(iso); if (isNaN(t)) return "";
    var d = new Date(t + n * 86400000);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function nightsBetween(a, b) {
    var x = parseISO(a), y = parseISO(b);
    return isNaN(x) || isNaN(y) ? 0 : Math.round((y - x) / 86400000);
  }
  function niceDate(iso) {
    var t = parseISO(iso); if (isNaN(t)) return "";
    return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  }
  function params() { return new URLSearchParams(window.location.search); }
  function findListing(id) { for (var i = 0; i < LISTINGS.length; i++) if (LISTINGS[i].id === id) return LISTINGS[i]; return null; }
  function listingUrl(l, q) {
    var p = new URLSearchParams({ id: l.id });
    if (q) ["checkin", "checkout", "guests"].forEach(function (k) { if (q[k]) p.set(k, q[k]); });
    return "listing.html?" + p.toString();
  }
  function bedroomsLabel(l) { return l.bedrooms === 0 ? "Studio" : plural(l.bedrooms, "bedroom"); }

  function placeLabel(l) { return (l.city ? esc(l.city) + " · " : "") + esc(l.type); }

  /* ---------- settings into the page ---------- */
  function applySettings() {
    if (SITE.phone) $$("[data-phone-link]").forEach(function (a) { a.href = "tel:" + SITE.phone; });
    if (SITE.phone) $$("[data-sms-link]").forEach(function (a) { a.href = "sms:" + SITE.phone; });
    if (SITE.phoneDisplay) $$("[data-phone-text]").forEach(function (el) { el.textContent = SITE.phoneDisplay; });
    $$("[data-email-block]").forEach(function (el) { el.hidden = !SITE.email; });
    if (SITE.email) {
      $$("[data-email-link]").forEach(function (a) { a.href = "mailto:" + SITE.email; });
      $$("[data-email-text]").forEach(function (el) { el.textContent = SITE.email; });
    }
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- header & mobile nav ---------- */
  function initHeader() {
    var header = $(".site-header");
    if (header) {
      var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
      onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    }
    var toggle = $(".nav-toggle"), panel = $("#mobile-nav");
    if (!toggle || !panel) return;
    function setOpen(open) {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    toggle.addEventListener("click", function () { setOpen(!document.body.classList.contains("nav-open")); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1024) setOpen(false); });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- date pairs ---------- */
  // Keeps check-out after check-in and both on or after today.
  function linkDates(inEl, outEl, minNights, onChange) {
    var today = todayISO();
    inEl.min = today;
    function sync(changed) {
      var gap = Math.max(1, minNights || 1);
      if (inEl.value && inEl.value < today) inEl.value = today;
      outEl.min = inEl.value ? addDays(inEl.value, gap) : addDays(today, gap);
      if (changed === "in" && inEl.value && (!outEl.value || nightsBetween(inEl.value, outEl.value) < gap)) {
        outEl.value = addDays(inEl.value, gap);
      }
      if (onChange) onChange();
    }
    inEl.addEventListener("change", function () { sync("in"); });
    outEl.addEventListener("change", function () { sync("out"); });
    sync();
  }

  /* ---------- listing cards ---------- */
  function cardHTML(l, q) {
    var nights = q && q.checkin && q.checkout ? nightsBetween(q.checkin, q.checkout) : 0;
    var cover = l.photos[0] || {};
    var url = listingUrl(l, q);
    return '<article class="card reveal">' +
      '<div class="card-media">' +
        '<img src="' + esc(cover.thumb || cover.src) + '" alt="' + esc(cover.alt || l.title) + '" loading="lazy" width="800" height="533">' +
        (l.sample ? '<span class="tag">Sample listing</span>' : "") +
        '<span class="price-chip"><strong>' + money(l.price) + "</strong> / night</span>" +
      "</div>" +
      '<div class="card-body">' +
        '<div class="card-kicker">' + icon(l.city ? "pin" : "home") + placeLabel(l) + "</div>" +
        '<h3 class="card-title"><a href="' + esc(url) + '">' + esc(l.title) + "</a></h3>" +
        '<p class="card-tagline">' + esc(l.tagline) + "</p>" +
        (nights > 0 ? '<p class="card-total"><strong>' + money(l.price * nights) + "</strong> for " + plural(nights, "night") + " · before any fees</p>" : "") +
        '<ul class="specs">' +
          "<li>" + icon("guests") + plural(l.guests, "guest") + "</li>" +
          "<li>" + icon("door") + bedroomsLabel(l) + "</li>" +
          "<li>" + icon("bed") + plural(l.beds, "bed") + "</li>" +
          "<li>" + icon("bath") + plural(l.baths, "bath") + "</li>" +
        "</ul>" +
      "</div>" +
    "</article>";
  }

  /* ---------- home ---------- */
  function initHome() {
    var featured = $("#featured-listings");
    if (featured) { featured.innerHTML = LISTINGS.slice(0, 3).map(function (l) { return cardHTML(l); }).join(""); }
    var form = $("#hero-search");
    if (form) {
      linkDates(form.checkin, form.checkout, 1);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var p = new URLSearchParams();
        if (form.checkin.value) p.set("checkin", form.checkin.value);
        if (form.checkout.value) p.set("checkout", form.checkout.value);
        if (form.guests.value) p.set("guests", form.guests.value);
        var qs = p.toString();
        window.location.href = "stays.html" + (qs ? "?" + qs : "");
      });
    }
  }

  /* ---------- stays ---------- */
  function initStays() {
    var form = $("#stay-filters"), out = $("#stay-results"), count = $("#results-count"), note = $("#results-note");
    if (!form || !out) return;
    var p = params();
    ["checkin", "checkout", "guests", "bedrooms", "type", "sort"].forEach(function (k) {
      if (p.get(k) && form[k]) form[k].value = p.get(k);
    });
    function render() {
      var q = {
        checkin: form.checkin.value, checkout: form.checkout.value, guests: form.guests.value,
        bedrooms: form.bedrooms.value, type: form.type.value, sort: form.sort.value
      };
      if (q.checkin && q.checkout && nightsBetween(q.checkin, q.checkout) < 1) q.checkout = "";
      var list = LISTINGS.filter(function (l) {
        return (!q.guests || l.guests >= +q.guests) &&
               (!q.bedrooms || l.bedrooms >= +q.bedrooms) &&
               (!q.type || l.type === q.type);
      });
      if (q.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
      if (q.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
      count.textContent = plural(list.length, "stay");
      var nights = q.checkin && q.checkout ? nightsBetween(q.checkin, q.checkout) : 0;
      note.textContent = nights > 0 ? niceDate(q.checkin) + " – " + niceDate(q.checkout) + " · " + plural(nights, "night") : "Add dates to see trip totals.";
      out.innerHTML = list.length ? list.map(function (l) { return cardHTML(l, q); }).join("") :
        '<div class="empty-state" style="grid-column:1/-1"><h3>No stays match those filters</h3><p>Try fewer guests or bedrooms, or <a href="index.html#contact">tell us what you need</a> and we will find you a place.</p></div>';
      initReveal();
      var u = new URLSearchParams();
      Object.keys(q).forEach(function (k) { if (q[k]) u.set(k, q[k]); });
      var qs = u.toString();
      history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
    }
    linkDates(form.checkin, form.checkout, 1, render);
    form.addEventListener("change", render);
    // The sort menu sits outside the form element, so its change event does not bubble to it.
    if (form.sort && !form.contains(form.sort)) form.sort.addEventListener("change", render);
    form.addEventListener("submit", function (e) { e.preventDefault(); render(); });
    $("#reset-filters").addEventListener("click", function () { form.reset(); render(); });
    render();
  }

  /* ---------- listing page ---------- */
  var AMENITY = {
    wifi: ["wifi", "Fast Wi-Fi"], ac: ["ac", "Air conditioning"], tv: ["tv", "Smart TV with cable"],
    kitchen: ["kitchen", "Full kitchen"], kitchenette: ["kitchen", "Kitchenette"], coffee: ["coffee", "Coffee maker"],
    microwave: ["microwave", "Microwave"], dishwasher: ["dishwasher", "Dishwasher"], washer: ["washer", "Washer"],
    dryer: ["dryer", "Dryer"], parking: ["parking", "Free parking on premises"], workspace: ["workspace", "Dedicated workspace"],
    balcony: ["balcony", "Private balcony"], patio: ["patio", "Private patio"], smartlock: ["smartlock", "Smart lock self check-in"],
    noise: ["noise", "Noise monitoring"], security: ["security", "24/7 security monitoring"], shops: ["shops", "Shops nearby"]
  };

  function initListing() {
    var root = $("#listing");
    if (!root) return;
    var p = params();
    var l = findListing(p.get("id")) || (!p.get("id") && LISTINGS[0]) || null;
    if (!l) {
      root.innerHTML = '<div class="container not-found"><div><span class="eyebrow">Stay not found</span><h1>That stay is no longer listed</h1><p class="lead">It may have been renamed or booked out. Browse our current homes instead.</p><p><a class="btn btn-primary" href="stays.html">See all stays</a></p></div></div>';
      document.title = "Stay not found – " + SITE.name;
      return;
    }
    document.title = l.title + " – " + SITE.name;
    var md = $('meta[name="description"]'); if (md) md.setAttribute("content", l.tagline + ". " + (l.city ? l.city + ". " : "") + "Book direct with " + SITE.name + ".");

    var photos = l.photos;
    var r = l.rules || {};
    var gallery = photos.slice(0, 5).map(function (ph, i) {
      return '<button type="button" class="' + (i === 0 ? "g-main" : "g-thumb") + '" data-photo="' + i + '" aria-label="Open photo ' + (i + 1) + " of " + photos.length + '">' +
        '<img src="' + esc(i === 0 ? ph.src : (ph.thumb || ph.src)) + '" alt="' + esc(ph.alt) + '"' + (i === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + "></button>";
    }).join("");
    var rule = function (ok, yes, no) { return '<li class="' + (ok ? "yes" : "no") + '">' + icon(ok ? "check" : "x") + (ok ? yes : no) + "</li>"; };

    root.innerHTML =
      '<div class="container">' +
        '<header class="listing-head">' +
          '<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a href="index.html">Home</a></li><li><a href="stays.html">Stays</a></li><li aria-current="page">' + esc(l.title) + "</li></ol></nav>" +
          "<h1>" + esc(l.title) + "</h1>" +
          '<div class="listing-meta">' + (l.city ? "<span>" + icon("pin") + esc(l.city) + "</span>" : "") + "<span>" + icon("home") + esc(l.place) + " · " + esc(l.type) + "</span>" +
            (l.sample ? '<span class="tag-inline">Sample listing</span>' : "") + "</div>" +
        "</header>" +
        '<div class="gallery">' + gallery +
          (photos.length > 1 ? '<button type="button" class="btn btn-light btn-sm gallery-all" data-photo="0">' + icon("grid") + "Show all " + photos.length + " photos</button>" : "") +
        "</div>" +
        '<div class="listing-layout">' +
          '<div class="listing-main">' +
            "<section>" +
              '<div class="facts">' +
                '<div class="fact">' + icon("guests") + "<strong>" + l.guests + "</strong><span>Guests</span></div>" +
                '<div class="fact">' + icon("door") + "<strong>" + (l.bedrooms === 0 ? "Studio" : l.bedrooms) + "</strong><span>" + (l.bedrooms === 1 ? "Bedroom" : "Bedrooms") + "</span></div>" +
                '<div class="fact">' + icon("bed") + "<strong>" + l.beds + "</strong><span>" + (l.beds === 1 ? "Bed" : "Beds") + "</span></div>" +
                '<div class="fact">' + icon("bath") + "<strong>" + l.baths + "</strong><span>" + (l.baths === 1 ? "Bathroom" : "Bathrooms") + "</span></div>" +
              "</div>" +
            "</section>" +
            (l.sample ? '<section><div class="note-box">' + icon("info") + "<p><strong>This is a sample listing.</strong> The photos and details show the style of our homes. Send your dates and we will tell you what is available.</p></div></section>" : "") +
            "<section><h2>About this stay</h2>" + l.description.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</section>" +
            (l.highlights && l.highlights.length ? '<section><h2>Highlights</h2><div class="highlights">' + l.highlights.map(function (h) {
              return '<div class="highlight">' + icon(h.icon) + "<div><strong>" + esc(h.title) + "</strong><span>" + esc(h.text) + "</span></div></div>";
            }).join("") + "</div></section>" : "") +
            '<section><h2>What this place offers</h2><ul class="amenities">' + l.amenities.map(function (k) {
              var a = AMENITY[k] || ["check", k]; return "<li>" + icon(a[0]) + esc(a[1]) + "</li>";
            }).join("") + "</ul></section>" +
            '<section><h2>House rules</h2><ul class="rules">' +
              (r.checkIn ? "<li>" + icon("clock") + "Check-in after " + esc(r.checkIn) + "</li>" : "") +
              (r.checkOut ? "<li>" + icon("clock") + "Checkout before " + esc(r.checkOut) + "</li>" : "") +
              rule(r.children !== false, "Children welcome", "Not suitable for children") +
              rule(!!r.pets, "Pets allowed", "No pets") +
              rule(!!r.smoking, "Smoking allowed", "No smoking") +
              rule(!!r.parties, "Events allowed", "No parties or events") +
              "<li>" + icon("calendar") + (l.minNights > 1 ? l.minNights + "-night minimum" : "1-night minimum") + (l.maxNights ? ", up to " + l.maxNights + " nights" : "") + "</li>" +
              "<li>" + icon("guests") + "Up to " + plural(l.guests, "guest") + "</li>" +
            "</ul></section>" +
            (l.city ? '<section><h2>Location</h2><p>' + icon("pin") + " " + esc(l.city) + ". The exact address is sent once your stay is confirmed.</p></section>" : "") +
          "</div>" +
          '<aside class="booking" aria-label="Request to book">' +
            '<form class="booking-card" id="booking-form" novalidate>' +
              '<div class="booking-price"><strong>' + money(l.price) + "</strong> / night</div>" +
              '<div class="booking-dates">' +
                '<div class="field"><label for="b-in">Check-in</label><input class="input" type="date" id="b-in" name="checkin" required></div>' +
                '<div class="field"><label for="b-out">Checkout</label><input class="input" type="date" id="b-out" name="checkout" required></div>' +
              "</div>" +
              '<div class="field"><label for="b-guests">Guests</label><select class="select" id="b-guests" name="guests">' +
                Array.from({ length: l.guests }, function (_, i) { return '<option value="' + (i + 1) + '">' + plural(i + 1, "guest") + "</option>"; }).join("") +
              "</select></div>" +
              '<div class="booking-summary" id="b-summary" aria-live="polite"></div>' +
              '<p class="booking-msg" id="b-msg" role="alert"></p>' +
              '<button class="btn btn-primary btn-block" type="submit">Request to book</button>' +
              '<p class="booking-fine">You won\'t be charged yet</p>' +
              '<div class="booking-help">Questions? Call or text <a data-phone-link href="tel:' + esc(SITE.phone) + '">' + esc(SITE.phoneDisplay) + "</a></div>" +
            "</form>" +
          "</aside>" +
        "</div>" +
      "</div>" +
      '<div class="booking-bar"><div><strong>' + money(l.price) + "</strong> <span>/ night</span></div><button type=\"button\" class=\"btn btn-primary\" id=\"bar-book\">Check dates</button></div>";
    document.body.classList.add("has-booking-bar");

    initBooking(l);
    initLightbox(photos);
  }

  function initBooking(l) {
    var form = $("#booking-form"), sum = $("#b-summary"), msg = $("#b-msg");
    var p = params();
    if (p.get("checkin")) form.checkin.value = p.get("checkin");
    if (p.get("checkout")) form.checkout.value = p.get("checkout");
    if (p.get("guests")) form.guests.value = String(Math.min(+p.get("guests") || 1, l.guests));

    function trip() {
      var n = nightsBetween(form.checkin.value, form.checkout.value);
      return { checkin: form.checkin.value, checkout: form.checkout.value, guests: +form.guests.value, nights: n, total: n > 0 ? n * l.price : 0 };
    }
    function problem(t) {
      if (!t.checkin || !t.checkout) return "Choose your check-in and checkout dates.";
      if (t.nights < 1) return "Checkout must be after check-in.";
      if (l.minNights && t.nights < l.minNights) return "This stay has a " + l.minNights + "-night minimum.";
      if (l.maxNights && t.nights > l.maxNights) return "This stay books up to " + l.maxNights + " nights. Contact us about longer stays.";
      return "";
    }
    function update() {
      var t = trip();
      msg.textContent = "";
      sum.innerHTML = t.nights > 0 ?
        "<div><span>" + money(l.price) + " × " + plural(t.nights, "night") + "</span><span>" + money(t.total) + "</span></div>" +
        '<div class="total"><span>Estimated total</span><span>' + money(t.total) + "</span></div>" : "";
    }
    linkDates(form.checkin, form.checkout, l.minNights, update);
    form.guests.addEventListener("change", update);
    update();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = trip(), err = problem(t);
      if (err) {
        msg.textContent = err;
        (!t.checkin ? form.checkin : form.checkout).focus();
        return;
      }
      openRequest(l, t);
    });

    var bar = $("#bar-book");
    if (bar) bar.addEventListener("click", function () {
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(function () { form.checkin.focus({ preventScroll: true }); }, 400);
    });
  }

  function openRequest(l, t) {
    var dlg = $("#request-dialog");
    if (!dlg) return;
    var f = $("#request-form", dlg);
    $("#request-title", dlg).textContent = l.title;
    $("#request-trip", dlg).innerHTML =
      "<div><small>Check-in</small><strong>" + esc(niceDate(t.checkin)) + "</strong></div>" +
      "<div><small>Checkout</small><strong>" + esc(niceDate(t.checkout)) + "</strong></div>" +
      "<div><small>" + esc(plural(t.guests, "guest")) + "</small><strong>" + money(t.total) + "</strong></div>";
    f.listing.value = l.title + (l.city ? " (" + l.city + ")" : "");
    f.check_in.value = t.checkin;
    f.check_out.value = t.checkout;
    f.guests.value = t.guests;
    f.nights.value = t.nights;
    f.estimate.value = money(t.total) + " (" + money(l.price) + " × " + plural(t.nights, "night") + ")";
    f._subject.value = "Booking request: " + l.title + ", " + niceDate(t.checkin) + " – " + niceDate(t.checkout);
    $(".form-status", f).innerHTML = "";
    $(".form-status", f).className = "form-status";
    f.hidden = false;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    setTimeout(function () { f.elements.namedItem("name").focus(); }, 50);
  }

  /* ---------- lightbox ---------- */
  function initLightbox(photos) {
    var dlg = $("#lightbox");
    if (!dlg || !photos.length) return;
    var img = $("img", dlg), cap = $("figcaption", dlg), count = $(".lightbox-count", dlg), i = 0, opener = null;
    function show(n) {
      i = (n + photos.length) % photos.length;
      img.src = photos[i].src; img.alt = photos[i].alt || "";
      cap.textContent = photos[i].alt || "";
      count.textContent = (i + 1) + " / " + photos.length;
    }
    $$("[data-photo]").forEach(function (b) {
      b.addEventListener("click", function () { opener = b; show(+b.getAttribute("data-photo")); dlg.showModal(); });
    });
    $(".lightbox-nav.prev", dlg).addEventListener("click", function () { show(i - 1); });
    $(".lightbox-nav.next", dlg).addEventListener("click", function () { show(i + 1); });
    $("[data-close]", dlg).addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
    dlg.addEventListener("close", function () { if (opener) opener.focus(); });
    var x0 = null;
    dlg.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(dx > 0 ? i - 1 : i + 1);
    });
  }

  /* ---------- dialogs: close buttons & backdrop ---------- */
  function initDialogs() {
    $$("dialog.modal").forEach(function (d) {
      $$("[data-close]", d).forEach(function (b) { b.addEventListener("click", function () { d.close(); }); });
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    });
  }

  /* ---------- forms ---------- */
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }

  function composeMessage(fd) {
    var lines = [];
    var name = (fd.get("name") || "").trim();
    lines.push("Hi " + SITE.name + ", this is " + (name || "a website visitor") + ".");
    if (fd.get("listing")) {
      lines.push("I'd like to book " + fd.get("listing") + ": " + niceDate(fd.get("check_in")) + " to " + niceDate(fd.get("check_out")) + ", " + plural(+fd.get("guests"), "guest") + ". Estimate " + fd.get("estimate") + ".");
    } else if (fd.get("topic")) {
      lines.push("I'm reaching out as a " + String(fd.get("topic")).toLowerCase() + ".");
    }
    if ((fd.get("message") || "").trim()) lines.push(fd.get("message").trim());
    var contact = [fd.get("email"), fd.get("phone")].filter(function (v) { return v && String(v).trim(); }).join(" · ");
    if (contact) lines.push("Reach me at: " + contact);
    return lines.join("\n\n");
  }

  function validate(form) {
    var first = null;
    $$("[required]", form).forEach(function (el) {
      var bad = !el.value.trim() || (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && !first) first = el;
    });
    if (first) first.focus();
    return !first;
  }

  function fallbackHTML(text, intro) {
    var smsHref = "sms:" + SITE.phone + (isIOS() ? "&" : "?") + "body=" + encodeURIComponent(text);
    var actions = '<a class="btn btn-primary btn-sm" href="' + esc(smsHref) + '">' + icon("message") + "Send as text</a>";
    if (SITE.email) actions += '<a class="btn btn-outline btn-sm" href="mailto:' + esc(SITE.email) + "?subject=" + encodeURIComponent("Website inquiry") + "&body=" + encodeURIComponent(text) + '">' + icon("mail") + "Send by email</a>";
    actions += '<a class="btn btn-outline btn-sm" href="tel:' + esc(SITE.phone) + '">' + icon("phone") + "Call " + esc(SITE.phoneDisplay) + "</a>";
    return "<strong>" + intro + "</strong>Your message is ready. Tap below to send it to us, or call us directly.<div class=\"status-actions\">" + actions + "</div>";
  }

  function initForms() {
    $$("form[data-inquiry]").forEach(function (form) {
      $$("[required]", form).forEach(function (el) {
        el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") el.setAttribute("aria-invalid", "false"); });
      });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var status = $(".form-status", form), btn = $('button[type="submit"]', form);
        var fd = new FormData(form);
        if (fd.get("_gotcha")) return; // spam bot
        if (!validate(form)) {
          status.className = "form-status is-error";
          status.innerHTML = "<strong>Please check the highlighted fields.</strong>We need your name, a valid email and a short message.";
          return;
        }
        var first = String(fd.get("name") || "").trim().split(/\s+/)[0];
        var thanks = "Thanks" + (first ? ", " + esc(first) : "") + "!";

        if (!SITE.formEndpoint) {
          status.className = "form-status is-info";
          status.innerHTML = fallbackHTML(composeMessage(fd), "Almost done.");
          return;
        }
        var label = btn.innerHTML;
        btn.disabled = true; btn.textContent = "Sending…";
        fetch(SITE.formEndpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); })
          .then(function () {
            status.className = "form-status is-ok";
            status.innerHTML = "<strong>" + thanks + " Your message is on its way.</strong>We'll get back to you shortly.";
            form.reset();
          })
          .catch(function () {
            status.className = "form-status is-error";
            status.innerHTML = fallbackHTML(composeMessage(fd), "We couldn't send that just now.");
          })
          .then(function () { btn.disabled = false; btn.innerHTML = label; });
      });
    });

    // "Homeowner" buttons preselect the topic on the contact form.
    $$("[data-topic]").forEach(function (a) {
      a.addEventListener("click", function () {
        var input = $('#contact-form input[name="topic"][value="' + a.getAttribute("data-topic") + '"]');
        if (input) input.checked = true;
      });
    });
  }

  /* ---------- boot ---------- */
  applySettings();
  initHeader();
  initDialogs();
  initForms();
  var page = document.body.getAttribute("data-page");
  if (page === "home") initHome();
  if (page === "stays") initStays();
  if (page === "listing") initListing();
  applySettings();
  initReveal();
})();
