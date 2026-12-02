import {imageAsset} from "./image-assets.js";
import { auth, configError } from "./session.js";

export const app = document.querySelector("#app");
export const brand = `<img class="brand" src="${imageAsset("logo.png")}" alt="NUSAVERSE">`;
export const emailField = '<label>Email<input name="email" type="email" autocomplete="email" required></label>';
export const passwordField = (label, name, signup = false) =>
  `<label>${label}<input name="${name}" type="password" autocomplete="${signup ? "new-password" : "current-password"}" ${signup ? 'minlength="8"' : ""} required></label>`;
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
