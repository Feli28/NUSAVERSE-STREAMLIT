import { emailField, primary, submit, notify } from "../ui.js";
import { auth, callback } from "../session.js";

export const html = `<section class="screen"><h1>Forgot Password</h1><p>Enter the email address you used when registering.</p>
      <form>${emailField}${primary("Send Reset Link")}</form><p class="center small"><a href="#signin">Back to Log In</a></p></section>`;

export function mount() {
  submit(async ({email}) => {
    const {error} = await auth.resetPasswordForEmail(email.trim(), {redirectTo: callback("recovery")});
    if (error) throw error;
    notify("If the email is registered, you will receive a reset link.");
  });
}
