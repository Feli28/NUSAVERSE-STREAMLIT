import { app, notify, passwordField, primary, submit } from "../ui.js";
import { auth, client, callback, openAccount, setSession } from "../session.js";

export const html = `<section class="screen"><h1>Sign Up</h1><form><label>Email<input name="email" type="email" autocomplete="email" aria-describedby="signup-email-status" required></label>
      <small id="signup-email-status" class="notice" role="status" aria-live="polite"></small>
      <label>Username<input name="username" autocomplete="username" minlength="3" maxlength="30" pattern="[A-Za-z0-9_.]{3,30}" required></label>
      <small>3–30 characters. Use letters, numbers, periods, or underscores.</small>
      ${passwordField("Password", "password", true)}<small>Minimum 8 characters</small>
      ${primary("Sign Up")}</form><p class="center small">Already have an account?<br><a href="#signin">Back to Log In</a></p></section>`;

async function domainCanReceiveEmail(domain) {
  const signal = AbortSignal.timeout(3500);
  async function lookup(type) {
    // Send only the domain to the DNS resolver.
    const params = new URLSearchParams({name: domain, type});
    const response = await fetch(`https://dns.google/resolve?${params}`, {signal});
    if (!response.ok) throw new Error("DNS lookup failed.");
    const answer = await response.json();
    if (answer.TC || ![0, 3].includes(answer.Status)) throw new Error("DNS answer unavailable.");
    return answer;
  }

  try {
    const mx = await lookup("MX");
    if (mx.Status === 3) return false;
    const records = (mx.Answer ?? []).filter(record => record.type === 15);
    if (records.length) return records.some(record => !/^\s*0\s+\.\s*$/.test(record.data));

    // SMTP can use the domain's address records when it publishes no MX.
    const addresses = await Promise.all([lookup("A"), lookup("AAAA")]);
    return addresses.some(result => (result.Answer ?? []).some(record => record.type === 1 || record.type === 28));
  } catch {
    // A temporary DNS failure should not prevent Supabase from handling signup.
    return null;
  }
}

export function mount(go) {
  const input = app.querySelector('input[name="email"]');
  const status = app.querySelector("#signup-email-status");
  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    notify("", false, status);
  });

  submit(async ({email, username, password}) => {
    const cleanEmail = email.trim();
    const domain = cleanEmail.slice(cleanEmail.lastIndexOf("@") + 1).toLowerCase();
    notify("Checking email domain…", false, status);
    const canReceiveEmail = await domainCanReceiveEmail(domain);
    if (!input.isConnected || input.value.trim() !== cleanEmail) return;
    if (canReceiveEmail === false) {
      input.setAttribute("aria-invalid", "true");
      notify("This email domain could not be found or does not accept email. Check the address and try again.", true, status);
      input.focus();
      return;
    }
    input.removeAttribute("aria-invalid");
    notify("", false, status);
    const cleanUsername = username.trim();
    if (!/^[A-Za-z0-9_.]{3,30}$/.test(cleanUsername)) {
      throw new Error("Usernames must be 3–30 characters and use only letters, numbers, periods, or underscores.");
    }
    const {data: available, error: checkError} = await client.rpc("username_available", {
      p_username: cleanUsername,
    });
    if (checkError) throw new Error("Could not check the username. Please try again.");
    if (!available) throw new Error("That username is taken. Choose another one.");

    const {data, error} = await auth.signUp({
      email: cleanEmail, password,
      options: { data: { username: cleanUsername }, emailRedirectTo: callback("confirm") },
    });
    if (error) throw error;
    sessionStorage.setItem("nusaverse-email", cleanEmail);
    if (data.session) {
      setSession(data.session);
      await openAccount({recordLogin: true});
    } else {
      go("verify");
    }
  });
}
