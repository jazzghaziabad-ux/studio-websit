// City / service landing pages: the text is in the HTML (for Google); this adds
// the shared header and footer, plus the live "packages from ₹…" price.
import { renderShell, getServices, getPackages, startingPrice, inr, pageError, $ } from "../core.js";

try {
  await renderShell();
  const el = $("#area-price");
  if (el) {
    const [services, packages] = await Promise.all([getServices(), getPackages()]);
    const prices = services.filter((s) => s.category === el.dataset.cat).map((s) => startingPrice(s, packages)).filter((x) => x != null);
    if (prices.length) el.textContent = `Packages from ${inr(Math.min(...prices))} — your exact price is confirmed in a written quotation.`;
  }
} catch (err) {
  // The page text is already visible; only log problems with the extras.
  console.warn(err);
}
