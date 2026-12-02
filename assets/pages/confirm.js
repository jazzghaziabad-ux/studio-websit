// Landing page for emailed links: /auth/confirm/?token_hash=…&type=…
//   type=signup      → confirms the email address, signs the person in
//   type=recovery    → signs in, then asks for a new password
//   type=email/magiclink/invite/email_change → signs in
import { html, mount, sb, homeFor, $ } from "../core.js";

const TYPES = ["email", "magiclink", "signup", "invite", "recovery", "email_change"];
const MIN_PASSWORD = 8;
const q = new URLSearchParams(location.search);
const tokenHash = q.get("token_hash");
const type = q.get("type");
const root = new URL("../../", location.href).href;

async function goHome() {
  const { data: { user } } = await sb.auth.getUser();
  const { data: profile } = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
  mount("#msg", html`<p>Signed in. Taking you to your account…</p>`);
  location.replace(root + homeFor(profile?.role ?? "customer"));
}

function askNewPassword() {
  document.querySelector("h1").textContent = "Choose a new password";
  mount("#msg", html`<form id="pw" class="form-grid" style="max-width:28rem" novalidate>
    <label class="field"><span>New password</span><input class="input" type="password" name="password" required minlength="${MIN_PASSWORD}" autocomplete="new-password">
      <small>At least ${MIN_PASSWORD} characters.</small></label>
    <label class="field"><span>Confirm new password</span><input class="input" type="password" name="password2" required autocomplete="new-password"></label>
    <p id="err" class="alert" role="alert" hidden></p>
    <button class="btn btn-solid" id="b">Save password</button>
  </form>`);
  $("#pw").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const err = $("#err");
    const show = (t) => { err.hidden = false; err.textContent = t; };
    const password = f.namedItem("password").value;
    if (password.length < MIN_PASSWORD) return show(`Password must be at least ${MIN_PASSWORD} characters.`);
    if (password !== f.namedItem("password2").value) return show("The two passwords don't match.");
    const b = $("#b"); b.disabled = true; b.textContent = "Saving…";
    const { error } = await sb.auth.updateUser({ password });
    if (error) {
      b.disabled = false; b.textContent = "Save password";
      return show(error.code === "same_password" ? "Choose a password different from your old one."
        : error.code === "weak_password" ? "Choose a stronger password." : "We could not save the password. Try again.");
    }
    await goHome();
  });
  $("#pw").querySelector("input").focus();
}

if (!tokenHash || !TYPES.includes(type)) {
  location.replace(`${root}login.html?error=invalid`);
} else {
  const { error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) {
    location.replace(`${root}login.html?error=expired${type === "recovery" ? "&mode=forgot" : ""}`);
  } else {
    try { await sb.rpc("record_auth_event", { p_event: "login" }); } catch { /* audit is best effort */ }
    if (type === "recovery") askNewPassword();
    else await goHome();
  }
}
