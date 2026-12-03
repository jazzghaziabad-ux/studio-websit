import { html, raw, accent, plain, mount, renderShell, getServices, getPackages, getPublicReviews, getReviewStats, sText, sArr, safeUrl, setMeta, addJsonLd, pageError, CONFIG } from "../core.js";
import { serviceCards, planCards, mapInfo, mapCard, reviewList, faqList, videoEmbed, gallery, stars } from "../components.js";
import { icon } from "../icons.js";

const STEPS = [
  ["Tell us about your event", "Pick services, a package and your date. You see an estimate immediately."],
  ["Receive your quotation", "We send an itemised quotation. Ask for changes or accept it online."],
  ["Confirm and pay", "Pay the advance by UPI, bank transfer or cash. Every payment shows in your account."],
  ["We shoot", "Your assigned photographer and videographer arrive with the brief you approved."],
  ["Your private gallery", "View, download and choose album photos in a gallery only you can open."],
];

try {
  const [{ settings: s }, services, packages, reviews, stats] = await Promise.all([
    renderShell(), getServices(), getPackages(), getPublicReviews(4), getReviewStats(),
  ]);
  const name = sText(s, "business_name", "Studio");
  const city = sText(s, "business_city");
  setMeta(`${name} — Wedding Photographer & Videographer${city ? ` in ${city}` : ""}`, sText(s, "hero_subheading"));
  const site = location.origin + location.pathname.replace(/[^/]*$/, "");
  addJsonLd({ "@context": "https://schema.org", "@type": "Organization", name, url: site, logo: `${site}assets/icon-512.png` });
  addJsonLd({ "@context": "https://schema.org", "@type": "LocalBusiness", "@id": `${site}#business`, name, image: `${site}assets/og-image.jpg`, url: site, telephone: sText(s, "business_phone") || undefined,
    email: sText(s, "business_email") || undefined, address: sText(s, "business_address") ? { "@type": "PostalAddress", streetAddress: sText(s, "business_address"), addressCountry: "IN" } : undefined });

  const hero = safeUrl(sText(s, "hero_image_url"));
  const featured = packages.filter((p) => p.is_featured);
  const videos = sArr(s, "featured_videos").slice(0, 2);
  const photos = sArr(s, "portfolio_images").slice(0, 6);
  const why = sArr(s, "why_choose_us");
  const faq = sArr(s, "faq").slice(0, 5);
  const phone = sText(s, "business_phone");

  const email = sText(s, "business_email");
  const wa = (sText(s, "business_whatsapp") || phone).replace(/\D/g, "");
  const waLink = wa ? `https://wa.me/${wa.length === 10 ? `91${wa}` : wa}` : "";
  const logo = safeUrl(sText(s, "logo_url")) || "assets/logo.png";
  const rated = stats.review_count > 0 && stats.average_rating != null;
  const WHY_ICONS = ["camera", "receipt", "clock", "film", "lock", "calendar", "heart", "users"];
  const stories = sArr(s, "featured_stories").filter((x) => x && x.title).slice(0, 6);
  const areas = sArr(s, "service_areas").length ? sArr(s, "service_areas") : ["Ghaziabad", "Noida", "Delhi", "Gurugram", "Meerut", "Destination weddings"];
  const press = sArr(s, "press_mentions").filter((x) => x && (x.name || typeof x === "string"));
  const ig = safeUrl(sText(s, "social_instagram"));
  const igHandle = ig ? (ig.replace(/\/+$/, "").split("/").pop() || "") : "";
  const mosaic = !hero && photos.length >= 3 ? photos.slice(0, 4) : [];
  const photoSvc = services.filter((x) => x.category === "photography");
  const videoSvc = services.filter((x) => x.category === "videography");

  mount("#main", html`
    <section class="hero ${mosaic.length ? "has-mosaic" : ""}">
      <div class="hero-bg">${hero ? html`<img src="${hero}" alt="" fetchpriority="high">` : html`<div class="grain"></div>`}</div>
      ${hero || mosaic.length ? "" : html`<img class="hero-mark" src="${logo}" alt="">`}
      ${mosaic.length ? html`<div class="mosaic" aria-hidden="true">${mosaic.map((p, i) => html`<img src="${safeUrl(p.url)}" alt="" ${i === 0 ? raw('fetchpriority="high"') : raw('loading="lazy"')}>`)}</div>` : ""}
      <div class="wrap hero-inner">
        <p class="eyebrow">Wedding photography & films${city ? ` · ${city}` : ""}</p>
        <h1 class="hero-title">${accent(sText(s, "hero_heading"))}</h1>
        <p class="lead">${plain(sText(s, "hero_subheading"))}</p>
        <div class="btn-row">
          <a class="btn btn-gold" href="book.html">Book your date ${icon("arrow")}</a>
          <a class="btn btn-ghost-light" href="availability.html">${icon("calendar")} Check availability</a>
          ${photos.length ? html`<a class="btn btn-ghost-light" href="portfolio.html">View portfolio</a>` : ""}
          ${videos.length ? html`<a class="btn btn-ghost-light" href="#films">Watch films</a>` : ""}
        </div>
        <div class="trust">
          ${rated ? html`<span>${icon("star")} <b>${Number(stats.average_rating).toFixed(1)}/5</b> from ${stats.review_count} reviews</span>` : ""}
          <span>${icon("receipt")} Written quotation before you pay</span>
          <span>${icon("pin")} Delhi NCR & destination weddings</span>
        </div>
      </div>
    </section>

    <div class="areas" aria-label="Cities we cover"><div class="areas-track">${[...areas, ...areas].map((a, i) => html`<span ${i >= areas.length ? raw('aria-hidden="true"') : ""}>${icon("pin")} ${a}</span>`)}</div></div>

    <section class="wrap section about reveal">
      <div>
        <p class="eyebrow">About us</p>
        <h2>${accent(sText(s, "about_heading"))}</h2>
        <div class="stats">
          ${rated ? html`<div class="stat"><b>${Number(stats.average_rating).toFixed(1)}★</b><span>client rating</span></div>` : html`<div class="stat"><b>NCR</b><span>& destination</span></div>`}
          <div class="stat"><b>${services.length || "—"}</b><span>services</span></div>
          <div class="stat"><b>100%</b><span>written pricing</span></div>
        </div>
      </div>
      <p class="about-text">${sText(s, "about_text")}</p>
    </section>

    <section class="paper section"><div class="wrap">
      <div class="sec-head reveal"><div><p class="eyebrow">What we do</p><h2>Photography & films</h2>
        <p>From the first haldi to the last dance — choose what you need and see an estimate instantly.</p></div>
        <a class="btn btn-line" href="services.html">All services ${icon("arrow")}</a></div>
      <div class="cat-tabs">
        ${photoSvc.length ? html`<div class="reveal"><p class="cat-title">${icon("camera")} Photography</p>${serviceCards(photoSvc.slice(0, 6), packages)}</div>` : ""}
        ${videoSvc.length ? html`<div class="reveal"><p class="cat-title">${icon("film")} Videography</p>${serviceCards(videoSvc.slice(0, 6), packages)}</div>` : ""}
        ${services.length ? "" : html`<p class="muted">Services will appear here once they are published.</p>`}
      </div>
    </div></section>

    ${stories.length ? html`<section class="section"><div class="wrap">
      <div class="sec-head reveal"><div><p class="eyebrow">Wedding stories</p><h2>Real couples, real ${raw('<span class="script">celebrations</span>')}</h2>
        <p>A few of the weddings we have had the joy of telling — every one different, every one theirs.</p></div>
        <a class="btn btn-line" href="portfolio.html">See more work ${icon("arrow")}</a></div>
      <div class="stories">${stories.map((st, i) => {
        const cover = safeUrl(st.cover);
        const link = safeUrl(st.link);
        const inner = html`<div class="cover ${cover ? "" : `ph ph${i % 3}`}">${cover ? html`<img src="${cover}" alt="${st.title}" loading="lazy">` : html`<span>${String(st.title).slice(0, 1)}</span>`}</div>
          <div class="body"><p class="meta">${[st.place, st.year].filter(Boolean).join(" · ")}</p><h3>${st.title}</h3>${st.text ? html`<p class="muted">${st.text}</p>` : ""}
          ${link ? html`<span class="more">View story ${icon("arrow")}</span>` : ""}</div>`;
        return link ? html`<a class="story reveal" href="${link}" ${raw(/^https?:/.test(link) ? 'target="_blank" rel="noopener"' : "")}>${inner}</a>` : html`<article class="story reveal">${inner}</article>`;
      })}</div></div></section>` : ""}

    ${press.length ? html`<section class="press wrap reveal"><p class="eyebrow">Featured in & awards</p><ul>${press.map((x) => {
      const n = typeof x === "string" ? x : x.name; const u = typeof x === "string" ? "" : safeUrl(x.url);
      return html`<li>${u ? html`<a href="${u}" target="_blank" rel="noopener">${n}</a>` : n}</li>`; })}</ul></section>` : ""}

    ${featured.length ? html`<section class="section"><div class="wrap">
      <div class="sec-head center reveal" style="justify-content:center"><div><p class="eyebrow">Packages</p><h2>Simple, honest ${raw('<span class="script">pricing</span>')}</h2>
        <p style="margin-inline:auto">Starting prices for our most-booked packages. Your final price is confirmed in a written quotation — no surprises on the day.</p></div></div>
      <div class="reveal">${planCards(featured.slice(0, 3), services)}</div>
      <p class="center" style="margin-top:2.5rem"><a class="link" href="packages.html">See every package and add-on</a></p></div></section>` : ""}

    ${why.length ? html`<section class="dark section"><div class="wrap">
      <div class="sec-head reveal"><div><p class="eyebrow">Why ${name}</p><h2>Why couples & families choose us</h2></div></div>
      <div class="why">${why.map((w, i) => html`<div class="tile reveal"><span class="ico">${icon(WHY_ICONS[i % WHY_ICONS.length])}</span><h3>${w.title}</h3><p>${w.text}</p></div>`)}</div>
    </div></section>` : ""}

    ${photos.length ? html`<section class="wrap section"><div class="sec-head reveal"><div><p class="eyebrow">Portfolio</p><h2>Recent work</h2></div>
      <a class="btn btn-line" href="portfolio.html">Open the portfolio ${icon("arrow")}</a></div><div class="reveal">${gallery(photos)}</div></section>` : ""}

    ${ig ? html`<section class="wrap" style="padding-bottom:clamp(3rem,6vw,5rem)"><a class="insta reveal" href="${ig}" target="_blank" rel="noopener">
      <span class="insta-ico">${icon("instagram")}</span><span><b>Follow our latest weddings on Instagram</b><span class="muted">${igHandle ? `@${igHandle}` : "See new stories every week"}</span></span><span class="arrow">${icon("arrow")}</span></a></section>` : ""}

    ${videos.length ? html`<section id="films" class="dark section"><div class="wrap"><div class="sec-head reveal"><div><p class="eyebrow">Films</p><h2>Watch our stories</h2></div></div>
      <div class="grid2 reveal">${videos.map(videoEmbed)}</div></div></section>` : ""}

    <section class="section"><div class="wrap">
      <div class="sec-head reveal"><div><p class="eyebrow">How it works</p><h2>Booking in five easy steps</h2></div>
        <a class="btn btn-gold" href="book.html">Start booking ${icon("arrow")}</a></div>
      <ol class="steps2 reveal">${STEPS.map(([t, d], i) => html`<li><span class="n">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`)}</ol>
    </div></section>

    <section class="paper section"><div class="wrap">
      <div class="sec-head reveal"><div><p class="eyebrow">Testimonials</p><h2>What our clients say</h2></div>
        ${rated ? html`<div class="rating-big"><span class="display">${Number(stats.average_rating).toFixed(1)}</span><div>${stars(stats.average_rating)}<p class="small" style="color:rgba(237,230,217,.75)">${stats.review_count} verified review${stats.review_count === 1 ? "" : "s"}</p></div></div>` : ""}</div>
      <div class="reveal">${reviewList(reviews)}</div>
      <p style="margin-top:2rem"><a class="link" href="testimonials.html">Read all reviews</a></p>
    </div></section>

    <section class="wrap section faq-wrap">
      <div class="reveal"><p class="eyebrow">Good to know</p><h2>Questions, answered</h2><div style="margin-top:2rem">${faqList(faq)}</div>
        <a class="link" style="display:inline-block;margin-top:1.5rem" href="faq.html">All questions</a></div>
      <aside class="contact-card reveal"><p class="eyebrow" style="margin:0">Talk to us</p><h3>Planning a wedding or event?</h3>
        <p style="color:rgba(237,230,217,.75)">Share your date and we will reply with availability and a quotation.</p>
        <form id="quick" class="quick" novalidate>
          <input class="input" name="name" placeholder="Your name" autocomplete="name" required aria-label="Your name">
          <input class="input" name="phone" type="tel" inputmode="tel" placeholder="Mobile number" autocomplete="tel" required aria-label="Mobile number">
          <div class="two"><input class="input" name="date" type="date" aria-label="Event date"><select class="input" name="event" aria-label="Event type">
            ${["Wedding", "Pre-wedding shoot", "Engagement", "Birthday / family", "Corporate event", "Other"].map((o) => html`<option>${o}</option>`)}</select></div>
          <input class="input" name="city" placeholder="City / venue" aria-label="City or venue">
          <p class="qerr" role="alert" hidden></p>
          <button class="btn btn-gold">${waLink ? html`${icon("whatsapp")} Send on WhatsApp` : html`Continue to booking ${icon("arrow")}`}</button>
        </form>
        <p class="small" style="color:rgba(255,244,230,.6);text-align:center">or reach us directly</p>
        ${waLink ? html`<a class="c" href="${waLink}" target="_blank" rel="noopener">${icon("whatsapp")}<span><small>WhatsApp</small>Chat with us</span></a>` : ""}
        ${phone ? html`<a class="c" href="tel:${phone.replace(/\s/g, "")}">${icon("phone")}<span><small>Call</small>${phone}</span></a>` : ""}
        ${email ? html`<a class="c" href="mailto:${email}">${icon("mail")}<span><small>Email</small>${email}</span></a>` : ""}
        ${sText(s, "business_address") ? html`<p style="display:flex;gap:.6rem;color:rgba(237,230,217,.7);font-size:.95rem">${icon("pin")}${sText(s, "business_address")}</p>` : ""}
      </aside>
    </section>

    ${mapInfo(s, sText, safeUrl) ? html`<section class="wrap" style="padding-bottom:clamp(3rem,6vw,5rem)">
      <div class="sec-head reveal"><div><p class="eyebrow">Visit us</p><h2>Find our studio</h2></div></div>
      <div class="reveal">${mapCard(mapInfo(s, sText, safeUrl), sText(s, "business_address"))}</div></section>` : ""}

    <section class="wrap" style="padding-bottom:clamp(4rem,8vw,6rem)"><div class="cta reveal">
      <div><p class="eyebrow">Your date is waiting</p><h2>Tell us the date. We will hold the ${raw('<span class="script">light</span>')}.</h2></div>
      <div class="btn-row"><a class="btn btn-gold" href="book.html">Book now ${icon("arrow")}</a><a class="btn btn-ghost-light" href="availability.html">Check availability</a></div>
    </div></section>`);
  const quick = document.getElementById("quick");
  quick?.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = quick.elements; const v = (n) => f.namedItem(n).value.trim();
    const err = quick.querySelector(".qerr");
    if (v("name").length < 2 || v("phone").replace(/\D/g, "").length < 10) { err.hidden = false; err.textContent = "Please enter your name and a 10-digit mobile number."; return; }
    err.hidden = true;
    const date = v("date") ? new Date(`${v("date")}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "not fixed yet";
    if (waLink) {
      const text = `Hi ${name}! I'm ${v("name")} (${v("phone")}).\nEvent: ${v("event")}\nDate: ${date}\nCity/venue: ${v("city") || "—"}\nPlease share availability and packages.`;
      window.open(`${waLink}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    } else {
      location.href = `book.html${v("date") ? `?date=${encodeURIComponent(v("date"))}` : ""}`;
    }
  });
  if (CONFIG.supabaseAnonKey.startsWith("PASTE")) console.warn("Set supabaseAnonKey in assets/config.js");
} catch (err) { pageError("#main", err); }
