import { html, mount, renderShell, sText, safeUrl, setMeta, pageError } from "../core.js";
import { intro, mapInfo, mapCard } from "../components.js";
import { icon } from "../icons.js";

try {
  const { settings: s } = await renderShell("contact");
  setMeta("Contact", "Phone, WhatsApp, email and studio address.");
  const phone = sText(s, "business_phone");
  let wa = (sText(s, "business_whatsapp") || phone).replace(/[^0-9]/g, "");
  if (wa.length === 10) wa = `91${wa}`;
  const email = sText(s, "business_email");
  const address = sText(s, "business_address");
  const map = mapInfo(s, sText, safeUrl);
  mount("#main", html`${intro("Contact us", "Tell us your date and city — we will reply with availability and a written quotation. For an instant estimate, use the booking page.")}
    <div class="wrap contact-grid">
      <div class="contact-list">
        ${phone ? html`<a class="tile" href="tel:${phone.replace(/\s/g, "")}"><span class="ico">${icon("phone")}</span><span><small>Call us</small><b>${phone}</b></span></a>` : ""}
        ${wa.length >= 11 ? html`<a class="tile" href="https://wa.me/${wa}" target="_blank" rel="noopener"><span class="ico">${icon("whatsapp")}</span><span><small>WhatsApp</small><b>Chat with us</b></span></a>` : ""}
        ${email ? html`<a class="tile" href="mailto:${email}"><span class="ico">${icon("mail")}</span><span><small>Email</small><b>${email}</b></span></a>` : ""}
        ${address ? html`<a class="tile" href="${map ? map.directions : "#"}" target="_blank" rel="noopener"><span class="ico">${icon("pin")}</span><span><small>Studio</small><b>${address}</b></span></a>` : ""}
        <a class="btn btn-gold" href="book.html" style="margin-top:.5rem">Start a booking ${icon("arrow")}</a>
      </div>
      <div>${mapCard(map, address)}</div>
    </div>`);
} catch (err) { pageError("#main", err); }
