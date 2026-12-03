// Sign in page: email + password (with email verification), forgot password,
// and the emailed one-time link as a fallback.
//
// Flows
//   Create account → Supabase emails a confirmation link (auth/confirm/?type=signup)
//                  → after clicking it the person can sign in with the password.
//   Sign in        → email + password. Unconfirmed emails get a "resend" button.
//   Forgot         → emails a reset link (auth/confirm/?type=recovery) → new password.
//   Email link     → one-time sign-in link, no password (kept for convenience).
import { html, mount, renderShell, sb, getProfile, homeFor, params, setMeta, $ } from "../core.js";

await renderShell();
setMeta("Sign in");

const MIN_PASSWORD = 8;
const confirmUrl = new URL("auth/confirm/", location.href).href;
// The type in the redirect lets the confirm page know what the link was for, whatever email template Supabase uses.
const confirmFor = (type) => `${confirmUrl}?type=${type}`;

/** Only follow ?next= to a page of this site (no other hosts, no protocols). */
function safeNext() {
  const next = params().get("next") ?? "";
  return /^[a-z0-9-]+\.html([?#][^:]*)?$/i.test(next) ? next : "";
}
function goHome(role) { location.replace(safeNext() || homeFor(role ?? "customer")); }

const profile = await getProfile();
if (profile) goHome(profile.role);

const startError = params().get("error");
const startMode = ["signup", "forgot", "link"].includes(params().get("mode")) ? params().get("mode") : "signin";

mount("#main", html`<div class="wrap section grid2">
  <div><h1>Sign in</h1><p class="measure muted" style="margin-top:1.5rem;font-size:1.125rem">Track your booking, review quotations, see payments and open your private gallery.</p></div>
  <div id="box" style="max-width:28rem"></div></div>`);

function show(mode, banner) {
  const views = {
    signin: () => html`
      <div class="auth-tabs" role="tablist">
        <button type="button" class="auth-tab is-active" role="tab" aria-selected="true">Sign in</button>
        <button type="button" class="auth-tab" role="tab" aria-selected="false" data-mode="signup">Create account</button>
      </div>
      <form id="f" class="form-grid" data-form="signin" novalidate>
        <label class="field"><span>Email</span><input class="input" type="email" name="email" required autocomplete="email"></label>
        <label class="field"><span>Password</span><input class="input" type="password" name="password" required autocomplete="current-password"></label>
        <p id="err" class="alert" role="alert" hidden></p>
        <button class="btn btn-solid" id="b">Sign in</button>
        <p class="auth-links">
          <button type="button" class="linkish" data-mode="forgot">Forgot password?</button>
          <button type="button" class="linkish" data-mode="link">Email me a sign-in link instead</button>
        </p>
      </form>`,
    signup: () => html`
      <div class="auth-tabs" role="tablist">
        <button type="button" class="auth-tab" role="tab" aria-selected="false" data-mode="signin">Sign in</button>
        <button type="button" class="auth-tab is-active" role="tab" aria-selected="true">Create account</button>
      </div>
      <form id="f" class="form-grid" data-form="signup" novalidate>
        <label class="field"><span>Full name</span><input class="input" name="full_name" required autocomplete="name" maxlength="120"></label>
        <label class="field"><span>Email</span><input class="input" type="email" name="email" required autocomplete="email">
          <small>Use the email address from your booking to see it in your account.</small></label>
        <label class="field"><span>Password</span><input class="input" type="password" name="password" required minlength="${MIN_PASSWORD}" autocomplete="new-password">
          <small>At least ${MIN_PASSWORD} characters.</small></label>
        <label class="field"><span>Confirm password</span><input class="input" type="password" name="password2" required autocomplete="new-password"></label>
        <p id="err" class="alert" role="alert" hidden></p>
        <button class="btn btn-solid" id="b">Create account</button>
        <p class="auth-links"><small class="muted">We'll email you a link to confirm your address. After that you can sign in with your password.</small></p>
      </form>`,
    forgot: () => html`
      <h2 style="font-size:1.5rem;margin-bottom:1rem">Reset your password</h2>
      <form id="f" class="form-grid" data-form="forgot" novalidate>
        <label class="field"><span>Email</span><input class="input" type="email" name="email" required autocomplete="email">
          <small>We'll email you a link to choose a new password. Also use this if you used to sign in by email link and want a password.</small></label>
        <p id="err" class="alert" role="alert" hidden></p>
        <button class="btn btn-solid" id="b">Email me a reset link</button>
        <p class="auth-links"><button type="button" class="linkish" data-mode="signin">← Back to sign in</button></p>
      </form>`,
    link: () => html`
      <h2 style="font-size:1.5rem;margin-bottom:1rem">Sign in with an email link</h2>
      <form id="f" class="form-grid" data-form="link" novalidate>
        <label class="field"><span>Email</span><input class="input" type="email" name="email" required autocomplete="email">
          <small>No password needed — we email you a one-time link.</small></label>
        <p id="err" class="alert" role="alert" hidden></p>
        <button class="btn btn-solid" id="b">Email me a sign-in link</button>
        <p class="auth-links"><button type="button" class="linkish" data-mode="signin">← Sign in with password</button></p>
      </form>`,
  };
  mount("#box", html`${banner ? html`<p class="${banner.kind}" role="${banner.kind === "alert" ? "alert" : "status"}" style="margin-bottom:1.5rem">${banner.text}</p>` : ""}${views[mode]()}`);
  $("#box").querySelector("input")?.focus();
}

function done(title, body) {
  mount("#box", html`<div class="notice" role="status"><p style="font-size:1.125rem;font-weight:500">${title}</p>
    <p class="muted" style="margin-top:.5rem">${body}</p>
    <p style="margin-top:1rem"><button type="button" class="linkish" data-mode="signin">← Back to sign in</button></p></div>`);
}

function fail(message, extra) {
  const el = $("#err");
  el.hidden = false;
  mount(el, html`${message}${extra ?? ""}`);
}

function busy(on, label) {
  const b = $("#b");
  if (!b) return;
  if (on) { b.dataset.label = b.textContent; b.textContent = label; } else b.textContent = b.dataset.label ?? b.textContent;
  b.disabled = on;
}

function friendly(error, fallback) {
  const code = error?.code ?? "";
  if (error?.status === 429 || code.includes("rate_limit")) return "Too many attempts. Wait a minute and try again.";
  if (code === "weak_password") return `Choose a stronger password (at least ${MIN_PASSWORD} characters, not a common word).`;
  return fallback;
}

const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

async function resendConfirmation(email) {
  const { error } = await sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: confirmFor("signup") } });
  if (error) fail(friendly(error, "We could not resend the email. Try again in a minute."));
  else done("Check your email", `We sent a new confirmation link to ${email}. Click it, then sign in with your password.`);
}

const handlers = {
  async signin(f) {
    const email = f.email.value.trim().toLowerCase();
    const password = f.password.value;
    if (!validEmail(email) || !password) return fail("Enter your email and password.");
    busy(true, "Signing in…");
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    busy(false);
    if (error) {
      if (error.code === "email_not_confirmed" || /not confirmed/i.test(error.message ?? "")) {
        fail("Please confirm your email first — open the link we emailed you. ",
          html`<button type="button" class="linkish" data-resend="${email}">Send the link again</button>`);
        return;
      }
      return fail(friendly(error, "Wrong email or password. If you haven't set a password yet, use “Forgot password?”."));
    }
    try { await sb.rpc("record_auth_event", { p_event: "login" }); } catch { /* audit is best effort */ }
    const { data: p } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    goHome(p?.role);
  },

  async signup(f) {
    const fullName = f.full_name.value.trim();
    const email = f.email.value.trim().toLowerCase();
    const password = f.password.value;
    if (fullName.length < 2) return fail("Enter your full name.");
    if (!validEmail(email)) return fail("Enter a valid email address.");
    if (password.length < MIN_PASSWORD) return fail(`Password must be at least ${MIN_PASSWORD} characters.`);
    if (password !== f.password2.value) return fail("The two passwords don't match.");
    busy(true, "Creating account…");
    const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: confirmFor("signup"), data: { full_name: fullName } } });
    busy(false);
    if (error) {
      if (error.code === "user_already_exists" || /already registered/i.test(error.message ?? ""))
        return fail("An account with this email already exists. Sign in, or use “Forgot password?” to set a password.");
      return fail(friendly(error, "We could not create the account. Check the details and try again."));
    }
    // With email confirmation on, an existing address comes back with no identities (no error, no email sent).
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0)
      return fail("An account with this email already exists. Sign in, or use “Forgot password?” to set a password.");
    if (data?.session) return goHome("customer"); // email confirmation switched off in Supabase
    done("Confirm your email", `We sent a confirmation link to ${email}. Click it (within 24 hours), then sign in with your email and password.`);
  },

  async forgot(f) {
    const email = f.email.value.trim().toLowerCase();
    if (!validEmail(email)) return fail("Enter a valid email address.");
    busy(true, "Sending…");
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: confirmFor("recovery") });
    busy(false);
    if (error) return fail(friendly(error, "We could not send the email. Try again in a minute."));
    done("Check your email", `If ${email} has an account, we sent a link to choose a new password. It expires in one hour.`);
  },

  async link(f) {
    const email = f.email.value.trim().toLowerCase();
    if (!validEmail(email)) return fail("Enter a valid email address.");
    busy(true, "Sending…");
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: confirmFor("magiclink"), shouldCreateUser: true } });
    busy(false);
    if (error) return fail(friendly(error, "We could not send the sign-in link. Check the email address and try again."));
    done("Check your email", `We sent a sign-in link to ${email}. It expires in one hour. You can close this tab.`);
  },
};

// One delegated listener for every view (views are re-rendered).
$("#box").addEventListener("click", (e) => {
  const resend = e.target.closest("[data-resend]");
  if (resend) { resendConfirmation(resend.dataset.resend); return; }
  const m = e.target.closest("[data-mode]");
  if (m) show(m.dataset.mode);
});
$("#box").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const f = new Proxy({}, { get: (_, n) => form.elements.namedItem(n) });
  $("#err").hidden = true;
  try { await handlers[form.dataset.form](f); } catch { busy(false); fail("Something went wrong. Check your connection and try again."); }
});

const BANNERS = {
  expired: { kind: "alert", text: "That link has expired or was already used. Request a new one." },
  invalid: { kind: "alert", text: "That link is not valid. Request a new one." },
  confirmed: { kind: "notice", text: "Your email is confirmed. Sign in with your email and password." },
  password_set: { kind: "notice", text: "Your new password is saved. Sign in with it." },
};
show(startMode, BANNERS[startError] ?? (startError ? BANNERS.expired : null));
