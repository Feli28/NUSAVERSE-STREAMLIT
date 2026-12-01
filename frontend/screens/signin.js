import { brand, emailField, passwordField, primary, submit } from "../ui.js";
import { auth, openAccount, setSession } from "../session.js";

export const html = `<section class="screen signin">${brand}<form>${emailField}
      ${passwordField("Password", "password")}${primary("Log In")}</form>
      <p class="center small"><a href="#forgot">Forgot Password?</a></p>
      <p class="small">Belum punya akun?<br><a href="#signup">Sign Up</a></p></section>`;

export function mount() {
  submit(async ({email, password}) => {
    const {data, error} = await auth.signInWithPassword({email: email.trim(), password});
    if (error) throw error;
    setSession(data.session);
    await openAccount({recordLogin: true});
  });
}
