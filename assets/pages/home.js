import { html, mount, renderShell, getServices, getPackages, getPublicReviews, getReviewStats, sText, sArr, safeUrl, setMeta, addJsonLd, pageError, CONFIG } from "../core.js";
import { serviceCards, planCards, reviewList, faqList, videoEmbed, gallery, stars } from "../components.js";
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
  addJsonLd({ "@context": "https://schema.org", "@type": "LocalBusiness", name, image: `${site}assets/og-image.jpg`, url: site, telephone: sText(s, "business_phone") || undefined,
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
  const photoSvc = services.filter((x) => x.category === "photography");
  const videoSvc = services.filter((x) => x.category === "videography");

  mount("#main", html`
    <section class="hero">
      <div class="hero-bg">${hero ? html`<img src="${hero}" alt="" fetchpriority="high">` : html`<div class="grain"></div>`}</div>
      ${hero ? "" : html`<img class="hero-mark" src="${logo}" alt="">`}
      <div class="wrap hero-inner">
        <p class="eyebrow">Wedding photography & films${city ? ` · ${city}` : ""}</p>
        <h1 class="hero-title">${sText(s, "hero_heading")}</h1>
        <p class="lead">${sText(s, "hero_subheading")}</p>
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

    <section class="wrap section about reveal">
      <div>
        <p class="eyebrow">About us</p>
        <h2>${sText(s, "about_heading")}</h2>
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

    ${featured.length ? html`<section class="section"><div class="wrap">
      <div class="sec-head center reveal" style="justify-content:center"><div><p class="eyebrow">Packages</p><h2>Simple, honest pricing</h2>
        <p style="margin-inline:auto">Starting prices for our most-booked packages. Your final price is confirmed in a written quotation — no surprises on the day.</p></div></div>
      <div class="reveal">${planCards(featured.slice(0, 3), services)}</div>
      <p class="center" style="margin-top:2.5rem"><a class="link" href="packages.html">See every package and add-on</a></p></div></section>` : ""}

    ${why.length ? html`<section class="dark section"><div class="wrap">
      <div class="sec-head reveal"><div><p class="eyebrow">Why ${name}</p><h2>Why couples & families choose us</h2></div></div>
      <div class="why">${why.map((w, i) => html`<div class="tile reveal"><span class="ico">${icon(WHY_ICONS[i % WHY_ICONS.length])}</span><h3>${w.title}</h3><p>${w.text}</p></div>`)}</div>
    </div></section>` : ""}

    ${photos.length ? html`<section class="wrap section"><div class="sec-head reveal"><div><p class="eyebrow">Portfolio</p><h2>Recent work</h2></div>
      <a class="btn btn-line" href="portfolio.html">Open the portfolio ${icon("arrow")}</a></div><div class="reveal">${gallery(photos)}</div></section>` : ""}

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
      <div class="reveal"><p class="eyebrow">FAQ</p><h2>Questions, answered</h2><div style="margin-top:2rem">${faqList(faq)}</div>
        <a class="link" style="display:inline-block;margin-top:1.5rem" href="faq.html">All questions</a></div>
      <aside class="contact-card reveal"><p class="eyebrow" style="margin:0">Talk to us</p><h3>Planning a wedding or event?</h3>
        <p style="color:rgba(237,230,217,.75)">Call or message us with your date and we will help you plan the coverage.</p>
        ${waLink ? html`<a class="c" href="${waLink}" target="_blank" rel="noopener">${icon("whatsapp")}<span><small>WhatsApp</small>Chat with us</span></a>` : ""}
        ${phone ? html`<a class="c" href="tel:${phone.replace(/\s/g, "")}">${icon("phone")}<span><small>Call</small>${phone}</span></a>` : ""}
        ${email ? html`<a class="c" href="mailto:${email}">${icon("mail")}<span><small>Email</small>${email}</span></a>` : ""}
        ${sText(s, "business_address") ? html`<p style="display:flex;gap:.6rem;color:rgba(237,230,217,.7);font-size:.95rem">${icon("pin")}${sText(s, "business_address")}</p>` : ""}
      </aside>
    </section>

    <section class="wrap" style="padding-bottom:clamp(4rem,8vw,6rem)"><div class="cta reveal">
      <div><p class="eyebrow">Your date is waiting</p><h2>Tell us the date. We will hold the light.</h2></div>
      <div class="btn-row"><a class="btn btn-gold" href="book.html">Book now ${icon("arrow")}</a><a class="btn btn-ghost-light" href="availability.html">Check availability</a></div>
    </div></section>`);
  if (CONFIG.supabaseAnonKey.startsWith("PASTE")) console.warn("Set supabaseAnonKey in assets/config.js");
} catch (err) { pageError("#main", err); }
