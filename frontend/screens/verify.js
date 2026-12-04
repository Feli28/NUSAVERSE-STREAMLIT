import { app, primary, submit, notify } from "../ui.js";
import { auth, callback } from "../session.js";

export const html = `<section class="screen">
      <h1>Check Your Email</h1>
      <div id="verification-details">
        <p>Look for a verification link at this address:</p>
        <p><strong id="pending-email"></strong></p>
        <p class="small">Check that the address is spelled correctly and that you can access its inbox. If it is wrong or you no longer use it, choose Change Email now.</p>
      </div>
      <hr class="rule">
      <form>
        <p>Haven't received an email? Check your spam folder or request another link.</p>
        ${primary("Resend Verification")}
      </form>
      <p class="center small"><a href="#signup">Change Email</a></p>
      </section>`;

export function mount() {
  const pendingEmail = sessionStorage.getItem("nusaverse-email");
  app.querySelector("#pending-email").textContent = pendingEmail || "";
  const status = app.querySelector(".notice");

  if (!pendingEmail) {
    app.querySelector("#verification-details").hidden = true;
    app.querySelector("form").hidden = true;
    notify("Choose Change Email to enter an address for verification.", true, status);
    return;
  }

  submit(async () => {
    notify("", false, status);
    const {error} = await auth.resend({
      type: "signup", email: pendingEmail, options: {emailRedirectTo: callback("confirm")},
    });
    if (error?.code === "email_address_invalid" || error?.code === "validation_failed") {
      throw new Error("This email address could not be accepted. Choose Change Email and enter an address you can access.");
    }
    if (error?.code === "over_email_send_rate_limit" || error?.status === 429) {
      throw new Error("Please wait before requesting another link. If the address is wrong, choose Change Email now.");
    }
    if (error) {
      throw new Error("We could not resend the verification link. Check the address or try again shortly.");
    }
    notify("Verification requested again. Check your inbox and spam folder.", false, status);
  });
}
