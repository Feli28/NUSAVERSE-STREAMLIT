import {logoSrc} from "./logo-asset.js";
import { auth, configError } from "./session.js";

export const app = document.querySelector("#app");
export const brand = `<img class="brand" src="${logoSrc}" alt="NUSAQUEST">`;
export const emailField = '<label>Email<input name="email" type="email" autocomplete="email" required></label>';
const eyeIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const eyeOffIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/></svg>';

// The eye button sits beside the label, not inside it, so the input keeps the plain accessible name "Password".
export const passwordField = (label, name, signup = false) =>
  `<div class="password-field"><label>${label}<input name="${name}" type="password" autocomplete="${signup ? "new-password" : "current-password"}" autocapitalize="off" spellcheck="false" ${signup ? 'minlength="8"' : ""} required></label><button class="password-toggle" type="button" data-password-toggle aria-label="Show password" aria-pressed="false">${eyeIcon}</button></div>`;

// One delegated handler covers every password field on every screen (log in, sign up, new password, confirm).
document.addEventListener("mousedown", event => {
  if (event.target.closest?.("[data-password-toggle]")) event.preventDefault(); // keep focus (and the phone keyboard) on the input
});
document.addEventListener("click", event => {
  const button = event.target.closest?.("[data-password-toggle]");
  const input = button?.closest(".password-field")?.querySelector("input");
  if (!input) return;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  button.setAttribute("aria-pressed", String(show));
  button.setAttribute("aria-label", show ? "Hide password" : "Show password");
  button.innerHTML = show ? eyeOffIcon : eyeIcon;
});
export const primary = label => `<button class="primary" type="submit">${label}</button>`;
export function notify(message, error = false, target = app.querySelector(".notice")) {
  if (!target) return;
  target.textContent = message;
  target.classList.toggle("error", error);
}

export function submit(handler) {
  const form = app.querySelector("form");
  const button = form.querySelector("button[type=submit]");
  const status = app.querySelector(".notice");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    button.disabled = true;
    try {
      if (!auth) throw new Error(configError || "Configure Supabase in Streamlit Secrets.");
      await handler(Object.fromEntries(new FormData(form)));
    } catch (error) {
      notify(error.message, true, status);
    } finally {
      button.disabled = false;
    }
  });
}
