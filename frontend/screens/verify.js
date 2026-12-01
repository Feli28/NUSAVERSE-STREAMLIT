import { app, primary, submit, notify } from "../ui.js";
import { auth, callback } from "../session.js";

export const html = `<section class="screen"><h1>Check Your Email</h1><p>A verification link has been sent to:</p>
      <p><strong id="pending-email"></strong></p><p>Please check your inbox or spam folder.</p>
      <hr class="rule"><form><p>Haven't received an email?</p>${primary("Resend Verification")}</form>
      <p class="center small"><a href="#signup">Back to Sign Up</a></p></section>`;

export function mount() {
  const pendingEmail = sessionStorage.getItem("nusaverse-email");
  app.querySelector("#pending-email").textContent = pendingEmail || "";
  submit(async () => {
    if (!pendingEmail) throw new Error("Kembali ke Sign Up untuk memasukkan email.");
    const {error} = await auth.resend({
      type: "signup", email: pendingEmail, options: {emailRedirectTo: callback("confirm")},
    });
    if (error) throw error;
    notify("Tautan verifikasi dikirim ulang.");
  });}
