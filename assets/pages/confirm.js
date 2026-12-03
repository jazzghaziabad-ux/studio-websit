// Landing page for every emailed link. Supabase can send three shapes:
//   1. ?token_hash=…&type=…            (our email templates — preferred, safe from email link scanners)
//   2. #access_token=…&refresh_token=…&type=…   (Supabase's default templates)
//   3. ?code=…                          (PKCE flow)
// plus errors as #error=…&error_code=otp_expired (or in the query string).
// type: signup → email confirmed, signed in · recovery → choose a new password · email/magiclink/invite → signed in
import { html, mount, sb, homeFor, $ } from "../core.js";

const TYPES = ["email", "magiclink", "signup", "invite", "recovery", "email_change"];
const MIN_PASSWORD = 8;
const q = new URLSearchParams(location.search);
const h = new URLSearchParams(location.hash.replace(/^#/, ""));
const root = new URL("../../", location.href).href;
// Our login page adds ?type=… to the redirect, so the type is known in every flow.
const type = TYPES.find((t) => t === (q.get("type") || h.get("type"))) ?? "email";

// Remove tokens from the address bar straight away (they should not stay in history).
if (location.hash || q.has("code") || q.has("token_hash")) { try { globalThis.history?.replaceState(null, "", location.pathname); } catch { /* not critical */ } }

function goLogin(reason) {
  location.replace(`${root}login.html?error=${reason}${type === "recovery" ? "&mode=forgot" : ""}`);
}

async function goHome() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return goLogin("expired");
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
    <button class="btn btn-gold" id="b">Save password</button>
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
        : error.code === "weak_password" ? "Choose a stronger password." : "We could not save the password. Request a new reset link and try again.");
    }
    await goHome();
  });
  $("#pw").querySelector("input").focus();
}

async function signIn() {
  // Supabase reported a problem (expired or already-used link).
  if (h.get("error") || q.get("error")) return { error: true };
  const tokenHash = q.get("token_hash");
  if (tokenHash) return sb.auth.verifyOtp({ token_hash: tokenHash, type });
  const code = q.get("code");
  if (code) return sb.auth.exchangeCodeForSession(code);
  const accessToken = h.get("access_token");
  const refreshToken = h.get("refresh_token");
  if (accessToken && refreshToken) return sb.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  return { invalid: true };
}

const result = await signIn();
if (result.invalid) {
  goLogin("invalid");
} else if (result.error) {
  goLogin("expired");
} else {
  try { await sb.rpc("record_auth_event", { p_event: "login" }); } catch { /* audit is best effort */ }
  if (type === "recovery") askNewPassword();
  else if (type === "signup") { mount("#msg", html`<p>Your email is confirmed. Signing you in…</p>`); await goHome(); }
  else await goHome();
}
